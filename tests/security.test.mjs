import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
const pkg = JSON.parse(await readFile('package.json', 'utf8'));

test('zero dependencies', () => {
  assert.equal(Object.keys(pkg.dependencies || {}).length, 0);
  assert.equal(Object.keys(pkg.devDependencies || {}).length, 0);
});

test('no secrets in package metadata', () => assert.ok(!/token|secret|key/i.test(JSON.stringify(pkg.scripts || {}))));

test('vercel: static output + npm ci + build', () => {
  assert.equal(vercel.outputDirectory, 'dist');
  assert.equal(vercel.buildCommand, 'npm run build');
  assert.equal(vercel.installCommand, 'npm ci');
});

test('vercel: strict security headers', () => {
  const headers = vercel.headers.flatMap((h) => h.headers).reduce((acc, h) => { acc[h.key.toLowerCase()] = h.value; return acc; }, {});
  const csp = headers['content-security-policy'] || '';
  assert.ok(csp.includes("default-src 'self'"), 'default-src self');
  assert.ok(csp.includes("script-src 'self'"), 'script-src self');
  assert.ok(!csp.includes('unsafe-eval'), 'no unsafe-eval');
  assert.ok(!/script-src[^;]*unsafe-inline/.test(csp), 'no unsafe-inline script');
  assert.ok(csp.includes("object-src 'none'"), 'object-src none');
  assert.ok(csp.includes("frame-ancestors 'none'"), 'frame-ancestors none');
  assert.ok(csp.includes("base-uri 'self'"), 'base-uri self');
  assert.ok(csp.includes("form-action 'self'"), 'form-action self');
  assert.equal(headers['x-content-type-options'], 'nosniff');
  assert.equal(headers['x-frame-options'], 'DENY');
  assert.ok((headers['referrer-policy'] || '').length > 0, 'referrer-policy');
  assert.ok((headers['strict-transport-security'] || '').includes('max-age'), 'hsts');
  assert.ok((headers['permissions-policy'] || '').length > 0, 'permissions-policy');
});

test('no eval / new Function / document.write in JS', async () => {
  const js = await readFile(join('public', 'assets', 'js', 'site.js'), 'utf8');
  assert.ok(!/\beval\s*\(/.test(js));
  assert.ok(!/new\s+Function\s*\(/.test(js));
  assert.ok(!/document\.write/.test(js));
});

test('no external runtime script/font/img sources', async () => {
  async function allHtml(dir) {
    const out = [];
    for (const n of await readdir(dir, { withFileTypes: true })) {
      const p = join(dir, n.name);
      if (n.isDirectory()) out.push(...await allHtml(p));
      else if (n.name.endsWith('.html')) out.push(p);
    }
    return out;
  }
  for (const f of await allHtml('dist')) {
    const s = await readFile(f, 'utf8');
    for (const m of s.matchAll(/<(?:script|link|img)\b[^>]*(?:src|href)="([^"]+)"/gi)) {
      assert.ok(!/^https?:\/\//i.test(m[1]), `external asset ${m[1]} in ${f}`);
    }
  }
});
