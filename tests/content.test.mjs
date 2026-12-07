import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = 'dist';
const home = await readFile(join(DIST, 'index.html'), 'utf8');

test('exact hero copy', () => {
  for (const s of ['Unlimited movies, TV shows, and more', 'Starts at $6.99. Cancel anytime.', 'Ready to watch? Enter your email to create or restart your membership.', 'Email address', 'Get Started']) {
    assert.ok(home.includes(s), `hero missing: ${s}`);
  }
});

test('More Reasons to Join: 4 exact cards', () => {
  assert.ok(home.includes('More Reasons to Join'));
  for (const s of ['Enjoy on your TV', 'Download your shows to watch offline', 'Watch everywhere', 'Create profiles for kids']) assert.ok(home.includes(s), s);
});

test('FAQ: 6 product-specific questions', () => {
  assert.ok(home.includes('Frequently Asked Questions'));
  for (const s of ['What is Netflix?', 'How much does Netflix cost?', 'Where can I watch?', 'How do I cancel?', 'What can I watch on Netflix?', 'Is Netflix good for kids?']) assert.ok(home.includes(s), s);
});

test('Trending Now: 10 ranked cards', () => {
  assert.ok(home.includes('Trending Now'));
  const items = (home.match(/class="trending-item"/g) || []).length;
  assert.equal(items, 10);
  for (let i = 1; i <= 10; i++) assert.ok(home.includes(`trending/${String(i).padStart(2, '0')}.jpg`), `trending ${i}`);
});

test('footer: call line + key links', async () => {
  assert.ok(home.includes('007-803-321-8275'));
  for (const s of ['FAQ', 'Help Center', 'Account', 'Media Center', 'Investor Relations', 'Jobs', 'Terms of Use', 'Privacy', 'Cookie Preferences', 'Corporate Information', 'Contact Us', 'Speed Test', 'Legal Notices', 'Only on Netflix', 'Do Not Sell or Share My Personal Information', 'Ad Choices', 'Ways to Watch', 'Buy Gift Cards', 'Redeem Gift Cards']) assert.ok(home.includes(s), `footer missing ${s}`);
});

test('sign-in page exact copy', async () => {
  const s = await readFile(join(DIST, 'login.html'), 'utf8');
  for (const t of ['Enter your info to sign in', 'Or get started with a new account.', 'Email or mobile number', 'Password', 'Continue', 'Get Help']) assert.ok(s.includes(t), t);
});

test('full legal text reproduced', async () => {
  const terms = await readFile(join(DIST, 'terms.html'), 'utf8');
  const privacy = await readFile(join(DIST, 'privacy.html'), 'utf8');
  const corp = await readFile(join(DIST, 'corporate.html'), 'utf8');
  assert.ok(terms.includes('Netflix Terms of Use') && terms.includes('Governing Law'), 'terms');
  assert.ok(privacy.length > 30000 && privacy.includes('Privacy'), 'privacy');
  assert.ok(corp.includes('Corporate Information') && corp.includes('Netflix Pte. Ltd.'), 'corp');
});

test('honest static-recreation notices present', async () => {
  assert.ok((await readFile(join(DIST, 'login.html'), 'utf8')).toLowerCase().includes('no authentication backend'));
  assert.ok((await readFile(join(DIST, 'signup.html'), 'utf8')).toLowerCase().includes('no account is created'));
});
