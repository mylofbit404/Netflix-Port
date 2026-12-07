# PLAN.md - Netflix Port Build Plan

Status: complete. This document records the plan and what was built. No em dash, no emoji.

## 1. Goal

Port netflix.com (logged-out public marketing site) as a zero-dependency static site that is:

- 100% visually faithful (Netflix dark UI, Netflix Sans, real copy + artwork).
- 100% clickable; every link resolves to a real internal page; no dead ends.
- Fully responsive on mobile and desktop; improved touch + layout over the original.
- Deployable on Vercel free tier; fully static; no cold starts; "does not die when no one visited".
- Stable versions; `npm audit` = 0 vulnerabilities; security hardening.
- Ships README.md at root + all other .md in Docs/ (incl. PLAN).

## 2. Scope and honest boundaries

In scope: logged-out marketing pages, navigation, footer, FAQ, language toggle, responsive layout, real content, real assets, self-contained routing, 404.

Out of scope (no backend; would not be faithful without Netflix's private APIs/DRM and is unsafe to fake):

- No real account creation, authentication, or sign-in (sign-in/sign-up are faithful UI recreations; submitting shows an honest notice; nothing is sent).
- No payment processing or gift-card redemption.
- No actual streaming, video playback, DRM, or live catalog. "Only on Netflix" lists well-known originals as examples; live availability varies.
- No ad insertion. No analytics. No tracking. No cookies beyond `localStorage` for language + preference toggles.
- Exact pixel match to Netflix's compiled production CSS is approximated with a clean system; copy, structure, and assets are faithful. Regional pricing/trending on real Netflix varies; this snapshot uses US English + a captured Trending Now set.

Not affiliated with Netflix. Netflix brand + artwork are property of Netflix; used for a non-commercial recreation.

## 3. Architecture

- Source: `src/pages/*.html` (body only) + `src/partials/*.html` (header/header-minimal/footer/footer-minimal) + `src/legal/*.html` (verbatim legal fragments).
- Build: `scripts/build.mjs`, zero dependencies. Wraps body in a shell, injects partials, supports `{{include:path}}`, `@route` + `@alias`, emits `dist/`, copies `public/`, writes `404.html`, `robots.txt`, `manifest.webmanifest`.
- Assets: `public/assets/{css,js,img,fonts}`; self-hosted; `public/favicon.ico`.
- Runtime JS: `public/assets/js/site.js` + `i18n.js`, ES modules, no deps; strict CSP (`script-src 'self'`, no inline handlers).
- CSS: single `site.css`, custom properties, mobile-first.
- Serve: `scripts/serve.mjs` zero-dep preview; `scripts/clean.mjs`.
- Hosting: `vercel.json` (cleanUrls, rewrites, security headers, cache, output `dist`, `npm ci`, `npm run build`).

## 4. Routes

Full map in `Docs/ROUTES.md`. 26 source pages + aliases. Real Netflix paths preserved where public (`/login`, `/signup`, `/kids`, `/watch`, `/redeem`, `/gift-cards`, `/youraccount`, `/dnsspi`, `/adchoices-us`->`/adchoices`, `/browse/genre/839338`, `/dnsspi`...). Footer external domains reproduced as internal pages (`/help`, `/media`, `/investors`, `/jobs`, `/shop`, `/netflix-house`, `/speedtest`, `/corporate`, `/legal`, `/terms`, `/privacy`, `/cookies`, `/contactus`, `/faq`, `/only-on-netflix`). Aliases `/signin`, `/account`, `/contact`, `/browse/genre/839338`. `/404` + `not-found`.

## 5. Content

Exact captured copy from netflix.com (hero, sections, FAQ answers, footer labels, sign-in). Real captured assets downloaded into `public/assets`. Full verbatim Terms of Use, Privacy Notice, Corporate Information, Legal Notices reproduced. `Docs/CONTENT.md`.

## 6. Accessibility

Semantic landmarks, skip link, `<details>` FAQ, labels, `aria-invalid`, `aria-live`, visible `:focus-visible`, WCAG AA contrast, keyboard, `prefers-reduced-motion`, 44px targets, responsive, no horizontal overflow. `Docs/ACCESSIBILITY.md`.

## 7. Security

Zero dependencies; `npm audit` clean; no secrets; no eval; no inline scripts; strict CSP; security headers; no data collection; no external runtime calls. `Docs/SECURITY.md`.

## 8. i18n

English + Espanol; `data-i18n`, `data-i18n-html`, `data-i18n-attr`; `localStorage`; `<html lang>`. `Docs/i18n.md`.

## 9. Verification performed

- `npm run build` -> 26 pages, no leftover tokens.
- Internal link crawl: 0 broken of all unique internal hrefs/srcs.
- `npm audit` -> 0 vulnerabilities.
- No em dash, no emoji in source.
- No inline event handlers (CSP-safe).
- Local preview returns 200 for all pages + assets + aliases; 404 otherwise.

## 10. Deploy (Vercel free tier)

`Docs/DEPLOYMENT.md`. Build `npm run build`, output `dist`, `npm ci`, Node 18+. No env vars. Static CDN; no serverless; no sleep.
