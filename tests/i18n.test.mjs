import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { dictionary } from '../public/assets/js/i18n.js';

const DIST = 'dist';

test('dictionary has en + es', () => {
  assert.ok(dictionary.en && dictionary.es);
});

test('es mirrors en key set', () => {
  assert.deepEqual(Object.keys(dictionary.es).sort(), Object.keys(dictionary.en).sort());
});

test('no em dash in dictionary', () => {
  assert.ok(!JSON.stringify(dictionary).includes('\u2014'));
});

async function allHtml(dir) {
  const out = [];
  for (const n of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, n.name);
    if (n.isDirectory()) out.push(...await allHtml(p));
    else if (n.name.endsWith('.html')) out.push(p);
  }
  return out;
}

test('every data-i18n* key exists in dictionary.en', async () => {
  const keys = new Set();
  for (const f of await allHtml(DIST)) {
    const s = await readFile(f, 'utf8');
    for (const m of s.matchAll(/data-i18n="([^"]+)"/g)) keys.add(m[1]);
    for (const m of s.matchAll(/data-i18n-html="([^"]+)"/g)) keys.add(m[1]);
    for (const m of s.matchAll(/data-i18n-attr="[^:]+:([^"]+)"/g)) keys.add(m[1]);
  }
  const missing = [...keys].filter((k) => dictionary.en[k] == null);
  assert.deepEqual(missing, []);
});

test('language selector present + persists key', async () => {
  const home = await readFile(join(DIST, 'index.html'), 'utf8');
  assert.ok(home.includes('data-lang-select'));
  assert.ok(home.includes('value="en"') && home.includes('value="es"'));
  const js = await readFile(join('public', 'assets', 'js', 'site.js'), 'utf8');
  assert.ok(js.includes('nf-lang'));
});
