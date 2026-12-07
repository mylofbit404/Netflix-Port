// Zero-dependency browser audit via Chrome DevTools Protocol (CDP) + native WebSocket.
// Finds concrete UI/UX issues: console errors, failed requests, horizontal overflow,
// broken images, missing accessible names, unlabeled inputs, dead links. Writes screenshots.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = process.env.BASE_URL || 'http://localhost:4173';
const SHOTS = process.env.SHOTS_DIR || 'Docs/screenshots';
const PORT = Number(process.env.CDP_PORT || 9222);

const PAGES = (process.env.PAGES || '/,/login,/signup,/kids,/watch,/only-on-netflix,/faq,/help,/youraccount,/terms,/privacy,/cookies,/speedtest,/contactus,/not-found')
  .split(',').map((s) => s.trim()).filter(Boolean);

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'mobile', width: 390, height: 844, mobile: true },
];

async function waitFor(fn, tries = 50, delay = 100) {
  for (let i = 0; i < tries; i++) {
    try { const v = await fn(); if (v) return v; } catch { /* retry */ }
    await sleep(delay);
  }
  throw new Error('waitFor timed out');
}

let msgId = 0;
class CDP {
  constructor(ws) { this.ws = ws; this.pending = new Map(); this.handlers = []; ws.addEventListener('message', (e) => this._on(e)); }
  _on(e) {
    const data = JSON.parse(e.data);
    if (data.id != null && this.pending.has(data.id)) {
      const { resolve, reject } = this.pending.get(data.id);
      this.pending.delete(data.id);
      data.error ? reject(new Error(data.error.message)) : resolve(data.result);
    } else if (data.method) { for (const h of this.handlers) h(data); }
  }
  on(fn) { this.handlers.push(fn); }
  send(method, params = {}, sessionId) {
    const id = ++msgId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
}

async function main() {
  await mkdir(SHOTS, { recursive: true });

  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    `--remote-debugging-port=${PORT}`, '--remote-allow-origins=*', 'about:blank',
  ], { stdio: 'ignore' });

  try {
    const version = await waitFor(async () => (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json());
    const browser = new CDP(new WebSocket(version.webSocketDebuggerUrl));
    await new Promise((r) => browser.ws.addEventListener('open', r, { once: true }));

    const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params) => browser.send(method, params, sessionId);

    const consoleErrors = [];
    const failedRequests = [];
    browser.on((msg) => {
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
      }
      if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push(msg.params.exceptionDetails.text || 'exception');
      if (msg.method === 'Network.loadingFailed') failedRequests.push(msg.params.errorText || 'failed');
      if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
        failedRequests.push(`${msg.params.response.status} ${msg.params.response.url}`);
      }
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');

    const report = { base: BASE, pages: [], consoleErrors, failedRequests, screenshots: [] };

    for (const page of PAGES) {
      for (const vp of VIEWPORTS) {
        consoleErrors.length = 0; failedRequests.length = 0;
        await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: vp.mobile ? 2 : 1, mobile: vp.mobile });
        await send('Page.navigate', { url: BASE + page });
        await sleep(700);
        await send('Runtime.evaluate', { expression: 'window.scrollTo(0, document.body.scrollHeight)' });
        await sleep(500);
        await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
        await sleep(300);

        const checks = await send('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            const doc = document.documentElement;
            const scrollW = Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0);
            const overflow = scrollW - window.innerWidth;
            const imgs = [...document.images].map(i => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0 }));
            const brokenImgs = imgs.filter(i => !i.ok && !(i.src||'').toLowerCase().endsWith('.svg'));
            const unnamedLinks = [...document.querySelectorAll('a[href]')].filter(a => !(a.textContent.trim() || a.getAttribute('aria-label') || a.querySelector('img[alt]:not([alt=""])') || a.getAttribute('title'))).map(a => a.getAttribute('href'));
            const unnamedButtons = [...document.querySelectorAll('button')].filter(b => !(b.textContent.trim() || b.getAttribute('aria-label') || b.getAttribute('title'))).length;
            const inputs = [...document.querySelectorAll('input,select,textarea')];
            const unlabeled = inputs.filter(el => {
              if (el.type === 'hidden') return false;
              if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return false;
              if (el.id && document.querySelector('label[for="' + el.id + '"]')) return false;
              if (el.closest('label')) return false;
              return true;
            }).map(el => el.name || el.id || el.type);
            const imgsNoAlt = [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length;
            const h1 = document.querySelectorAll('h1').length;
            return { title: document.title, h1, overflowPx: Math.max(0, Math.round(overflow)), scrollWidth: scrollW, innerWidth: window.innerWidth, brokenImgs, unnamedLinks, unnamedButtons, unlabeledInputs: unlabeled, imgsNoAlt, interactive: document.querySelectorAll('a,button,input,select,textarea,summary').length, lang: doc.lang };
          })()`,
        });

        const value = checks.result.value || {};
        const shotName = `${page.split('/').join('_') || '_root'}.${vp.name}.png`.replace(/^_/, 'root_');
        const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        await writeFile(`${SHOTS}/${shotName}`, Buffer.from(shot.data, 'base64'));
        report.screenshots.push(`${SHOTS}/${shotName}`);

        report.pages.push({ page, viewport: vp.name, ...value, consoleErrors: [...consoleErrors], failedRequests: [...failedRequests], screenshot: `${SHOTS}/${shotName}` });
      }
    }

    await writeFile('Docs/ui-audit.json', JSON.stringify(report, null, 2));

    const overflow = report.pages.filter((p) => p.overflowPx > 1);
    const broken = report.pages.flatMap((p) => p.brokenImgs.map((b) => `${p.page} ${p.viewport}: ${b.src}`));
    const unlabeled = report.pages.flatMap((p) => p.unlabeledInputs.map((u) => `${p.page} ${p.viewport}: input ${u}`));
    const unnamed = report.pages.flatMap((p) => p.unnamedLinks.map((u) => `${p.page} ${p.viewport}: link ${u}`));
    const noH1 = report.pages.filter((p) => p.viewport === 'desktop' && p.h1 !== 1).map((p) => `${p.page} h1=${p.h1}`);

    console.log('[OK] screenshots:', report.screenshots.length, '->', SHOTS);
    console.log('[OK] report -> Docs/ui-audit.json');
    console.log('console errors:', consoleErrors.length, '(see report)');
    console.log('horizontal overflow pages:', overflow.length, overflow.map((p) => `${p.page}@${p.viewport}=${p.overflowPx}px`));
    console.log('broken images:', broken.length, broken.slice(0, 10));
    console.log('unlabeled inputs:', unlabeled.length, unlabeled.slice(0, 10));
    console.log('unnamed links:', unnamed.length, unnamed.slice(0, 10));
    console.log('unnamed buttons total:', report.pages.reduce((n, p) => n + p.unnamedButtons, 0));
    console.log('imgs without alt:', report.pages.reduce((n, p) => n + p.imgsNoAlt, 0));
    console.log('pages without exactly 1 h1:', noH1.length, noH1);
    console.log('failed requests sample:', report.pages.flatMap((p) => p.failedRequests).slice(0, 10));
  } finally {
    chrome.kill('SIGKILL');
  }
}

main().catch((e) => { console.error('[ERROR]', e); process.exit(1); });
