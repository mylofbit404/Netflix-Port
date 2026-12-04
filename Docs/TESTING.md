# Testing

Zero-dependency. Uses Node's built-in test runner (`node --test`); no Jest/Vitest, no extra packages, `npm audit` stays clean.

## Run

```bash
npm test            # builds, then runs all tests in tests/
node --test tests/  # run tests only (needs dist/ built)
npm run audit:browser   # live Chrome DevTools Protocol audit + screenshots (needs a local preview + Chrome)
```

## Suites (`tests/`, 42 tests)

- **build.test.mjs**: `dist/` built; all pages; 404; manifest; `robots.txt`; self-hosted assets (logo, favicon, fonts, hero x3, 4 SVGs, 10 trending posters); no `{{}}` leftovers; no em dash; no emoji; no inline event handlers; no inline `<script>` (CSP `script-src 'self'`).
- **links.test.mjs**: zero broken internal links across every page; all footer links resolve; aliases (`/signin`, `/account`, `/contact`, `/browse/genre/839338`); no empty hrefs.
- **a11y.test.mjs**: `<html lang>`, viewport, charset, `<title>`, skip link, `<main id=main>`; every `<img>` has `alt`; exactly one `<h1>`; every input/select/textarea has an accessible name; buttons named; no positive `tabindex`; visible `:focus-visible`; `prefers-reduced-motion`; native `<details>/<summary>` FAQ.
- **security.test.mjs**: zero dependencies; vercel static output + `npm ci` + `npm run build`; strict CSP (`default-src 'self'`, `script-src 'self'`, no `unsafe-eval`, no `unsafe-inline` script, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri`, `form-action 'self'`); `nosniff`, `DENY`, `Referrer-Policy`, HSTS, `Permissions-Policy`; no `eval`/`new Function`/`document.write`; no external runtime assets.
- **i18n.test.mjs**: `en` + `es`; key parity; no em dash; every `data-i18n*` key present in `en`; language selector + persistence.
- **content.test.mjs**: exact hero copy; 4 reasons; 6 FAQ; 10 trending; footer call + all links; sign-in copy; full legal text; honest notices.

## Browser audit (`scripts/audit-browser.mjs`)

Zero-dependency CDP over native `WebSocket` + spawned Chrome. Per page x viewport (desktop 1440x900, mobile 390x844): captures console errors, failed requests, JS exceptions; checks horizontal overflow, broken images, unnamed links/buttons, unlabeled inputs, missing `alt`, `<h1>` count; writes `Docs/ui-audit.json` + `Docs/screenshots/*.png`. Current result: 0 issues. `CHROME_PATH`, `BASE_URL`, `PAGES`, `SHOTS_DIR`, `CDP_PORT` env overrides.

## npm audit

```bash
npm audit   # found 0 vulnerabilities
```
