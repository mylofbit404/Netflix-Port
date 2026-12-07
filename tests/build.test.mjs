import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = 'dist';
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;

async function exists(p) { try { await stat(p); return true; } catch { return false; } }

const PAGES = [
  'index', 'login', 'signin', 'signup', 'kids', 'watch', 'only-on-netflix',
  'faq', 'help', 'youraccount', 'account', 'netflix-house', 'media', 'investors',
  'jobs', 'shop', 'redeem', 'gift-cards', 'contactus', 'contact', 'speedtest',
  'cookies', 'dnsspi', 'adchoices', 'terms', 'privacy', 'corporate', 'legal', 'not-found',
];

test('dist/ exists and was built', async () => assert.ok(await exists(DIST)));

test('all expected pages are built', async () => {
  for (const p of PAGES) {
    const a = await exists(join(DIST, `${p}.html`));
    const b = await exists(join(DIST, p, 'index.html'));
    assert.ok(a || b, `missing page ${p}`);
  }
});

test('404.html exists', async () => assert.ok(await exists(join(DIST, '404.html'))));
test('robots.txt exists', async () => assert.ok(await exists(join(DIST, 'robots.txt'))));
test('manifest.webmanifest is valid JSON', async () => {
  const m = JSON.parse(await readFile(join(DIST, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, '/');
});

test('required assets are self-hosted', async () => {
  const assets = [
    'assets/css/site.css', 'assets/js/site.js', 'assets/js/i18n.js',
    'assets/fonts/netflix-sans-variable.woff2', 'assets/fonts/netflix-sans-mono.woff2',
    'assets/img/netflix-logo.png', 'favicon.ico', 'assets/img/app-icon-152.jpg',
    'assets/img/hero-small.jpg', 'assets/img/hero-medium.jpg', 'assets/img/hero-large.jpg',
    'assets/img/icon-tv.svg', 'assets/img/icon-download.svg',
    'assets/img/icon-watch-everywhere.svg', 'assets/img/icon-kids.svg',
  ];
  for (const a of assets) assert.ok(await exists(join(DIST, a)), `missing asset ${a}`);
  for (let i = 1; i <= 10; i++) {
    assert.ok(await exists(join(DIST, 'assets/img/trending', `${String(i).padStart(2, '0')}.jpg`)), `missing trending ${i}`);
  }
});

async function allHtml(dir) {
  const out = [];
  for (const name of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) out.push(...await allHtml(p));
    else if (name.name.endsWith('.html')) out.push(p);
  }
  return out;
}

test('no leftover build tokens', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    assert.ok(!/\{\{[^}]*\}\}/.test(s), `leftover token in ${f}`);
  }
});

test('no em dash in output', async () => {
  for (const f of await allHtml(DIST)) assert.ok(!(await readFile(f, 'utf8')).includes('\u2014'), `em dash in ${f}`);
});

test('no emoji in output', async () => {
  for (const f of await allHtml(DIST)) assert.ok(!EMOJI.test(await readFile(f, 'utf8')), `emoji in ${f}`);
});

test('no inline event handlers', async () => {
  for (const f of await allHtml(DIST)) assert.ok(!/\son[a-z]+=/i.test(await readFile(f, 'utf8')), `inline handler in ${f}`);
});

test('no inline <script> (CSP script-src self)', async () => {
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    const scripts = [...s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attrs, body] of scripts) {
      assert.ok(/\bsrc=/.test(attrs), `inline script in ${f}`);
      assert.equal(body.trim(), '', `inline script body in ${f}`);
    }
  }
});
