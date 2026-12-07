import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = 'dist';
async function allHtml(dir) {
  const out = [];
  for (const name of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) out.push(...await allHtml(p));
    else if (name.name.endsWith('.html')) out.push(p);
  }
  return out;
}

test('shell: lang, viewport, charset, title, skip link, main', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    assert.ok(/<html lang="[a-z-]+"/i.test(s), `lang ${f}`);
    assert.ok(/<meta name="viewport"[^>]*width=device-width/i.test(s), `viewport ${f}`);
    assert.ok(/<meta charset="utf-8"/i.test(s), `charset ${f}`);
    assert.ok(/<title>[^<]+<\/title>/i.test(s), `title ${f}`);
    assert.ok(s.includes('class="skip-link"') && s.includes('href="#main"'), `skip ${f}`);
    assert.ok(s.includes('<main id="main">'), `main ${f}`);
  }
});

test('every img has alt attribute', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    for (const m of s.matchAll(/<img\b[^>]*>/gi)) assert.ok(/\balt=/.test(m[0]), `img no alt in ${f}: ${m[0]}`);
  }
});

test('exactly one h1 per page', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    assert.equal((s.match(/<h1[\s>]/gi) || []).length, 1, `h1 count ${f}`);
  }
});

test('inputs have accessible labels', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    for (const m of s.matchAll(/<(input|select|textarea)\b[^>]*>/gi)) {
      const tag = m[0];
      if (/\btype="hidden"/i.test(tag)) continue;
      const id = (tag.match(/\bid="([^"]+)"/) || [])[1];
      const hasAria = /\baria-label(ledby)?=/.test(tag);
      const hasLabel = id ? new RegExp(`<label[^>]*for="${id}"`).test(s) : false;
      assert.ok(hasAria || hasLabel, `unlabeled control in ${f}: ${tag}`);
    }
  }
});

test('buttons have accessible names', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    for (const m of s.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)) {
      const [, inner] = m;
      const named = inner.trim().length > 0 || /\baria-label=/.test(m[0]);
      assert.ok(named, `unnamed button in ${f}`);
    }
  }
});

test('no positive tabindex', async () => {
  for (const f of await allHtml(DIST)) assert.ok(!/tabindex="[1-9]/.test(await readFile(f, 'utf8')), `positive tabindex ${f}`);
});

test('CSS keeps visible focus and reduced motion', async () => {
  const css = await readFile(join(DIST, 'assets/css/site.css'), 'utf8');
  assert.ok(css.includes(':focus-visible'), 'focus-visible');
  assert.ok(!/(^|[;\s])outline:\s*none/.test(css) || css.includes(':focus-visible'), 'no outline removal without replacement');
  assert.ok(css.includes('prefers-reduced-motion'), 'reduced motion');
});

test('FAQ uses native details/summary', async () => {
  const home = await readFile(join(DIST, 'index.html'), 'utf8');
  assert.ok(home.includes('<details') && home.includes('<summary'), 'details/summary');
});
