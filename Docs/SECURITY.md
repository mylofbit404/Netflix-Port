# Security

## Supply chain

- **Zero runtime dependencies.** `package.json` has no `dependencies`; only a `scripts` table. No bundler, no CDN at runtime, no third-party JS.
- Lockfile `package-lock.json`; `npm ci` on Vercel; `npm audit` -> **0 vulnerabilities**.
- No postinstall scripts; no `eval`; no `new Function`; no dynamic `innerHTML` from untrusted input (i18n strings are a trusted static dictionary; legal fragments are build-time).
- Node `>=18`, pinned engine; package `version` 1.0.0.

## Content Security Policy (vercel.json)

`default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; manifest-src 'self'; upgrade-insecure-requests`

- No inline `<script>`, no inline event handlers, no `javascript:` URLs.
- `style-src 'unsafe-inline'` only for inline `style` attributes; no external stylesheets.
- `object-src 'none'`, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `base-uri 'self'`.

## Headers

`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `Permissions-Policy` (deny camera/mic/geo/usb/payment/sensors/FLoC), `Cross-Origin-Opener-Policy: same-origin`, immutable cache for `/assets/*`, `robots.txt`.

## Data

- **No data collection.** No analytics, no ads, no tracking, no cookies. Only `localStorage` keys `nf-lang`, `nf-cookie-prefs`. Nothing sent to any server; `connect-src 'self'`; forms `data-static-form`/`data-login-form` do not submit externally; sign-up does not transmit. No secrets in code. No real Netflix backend called.
- Sign-in/sign-up are faithful UI recreations; no credentials are stored, verified, or transmitted. reCAPTCHA on real Netflix noted; not used here.
- Speed test fetches only a local asset; honestly labeled as not measuring real internet.

## Honest boundaries

- Not affiliated with Netflix; no impersonation of a live Netflix service; clear static-recreation notices; no fabricated accounts/data.

## Vercel free tier

- Fully static; no serverless functions; no environment variables; no database. Secrets not required. Free tier has no always-on server cost. Recommend `npm audit` + dependency review in CI before production.
