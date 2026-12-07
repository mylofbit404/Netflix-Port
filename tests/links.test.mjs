import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = 'dist';

async function exists(p) { try { await stat(p); return true; } catch { return false; } }
async function allHtml(dir) {
  const out = [];
  for (const name of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) out.push(...await allHtml(p));
    else if (name.name.endsWith('.html')) out.push(p);
  }
  return out;
}
async function resolves(link) {
  const p = link.split('#')[0].split('?')[0];
  if (p === '' || p === '/') return exists(join(DIST, 'index.html'));
  const rel = p.replace(/^\//, '');
  return (await exists(join(DIST, rel))) || (await exists(join(DIST, `${rel}.html`))) || (await exists(join(DIST, rel, 'index.html')));
}

test('no broken internal links across all pages', async () => {
  const broken = [];
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const href = m[1];
      if (/^(https?:|\/\/|tel:|mailto:|#|data:)/.test(href)) continue;
      if (href.startsWith('/') && !(await resolves(href))) broken.push(`${f} -> ${href}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('footer links all resolve', async () => {
  const home = await readFile(join(DIST, 'index.html'), 'utf8');
  const footer = home.slice(home.indexOf('<footer'));
  const links = [...footer.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length >= 15);
  for (const l of links) assert.ok(await resolves(l), `footer link broken: ${l}`);
});

test('aliases emitted', async () => {
  for (const a of ['signin', 'account', 'contact', 'browse/genre/839338']) {
    assert.ok(await exists(join(DIST, a, 'index.html')), `alias ${a}`);
  }
});

test('every internal href target is non-empty', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    for (const m of s.matchAll(/href="([^"]*)"/g)) assert.notEqual(m[1].trim(), '', `empty href in ${f}`);
  }
});
