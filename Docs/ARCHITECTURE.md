# Architecture

## Overview

Zero-dependency static site. No framework, no bundler, no serverless functions. A tiny Node build assembles static HTML; Vercel serves it from a global CDN. Nothing runs at request time, so there is no cold start and no server to keep alive.

```
src/pages/*.html      body-only pages + @meta header comments
src/partials/*.html   header, header-minimal, footer, footer-minimal
src/legal/*.html      verbatim reproduced legal fragments (Terms/Privacy/Corp/Legal)
public/               static assets copied verbatim to dist/
  assets/css/site.css
  assets/js/site.js, i18n.js
  assets/img/*        self-hosted real Netflix artwork + inline SVG icons
  assets/fonts/*.woff2 self-hosted Netflix Sans + Mono
  favicon.ico
scripts/build.mjs     zero-dep builder
scripts/serve.mjs     zero-dep preview server
scripts/clean.mjs     remove dist/
dist/                 build output (deployed)
```

## Build pipeline (`scripts/build.mjs`)

1. Clean `dist/`.
2. Load partials.
3. For each `src/pages/*.html`:
   - Read leading `<!-- @key value -->` meta block.
   - `@title`, `@desc`, `@header` (default|minimal), `@footer` (default|minimal), `@bodyclass`, `@noindex`.
   - Resolve `{{include:relpath}}` fragments (e.g. `legal/terms-inner.html`).
   - Wrap in a full `<!doctype html>` shell: `<head>` (charset, viewport, title, description, theme-color, icons, manifest, stylesheet), header partial, `<main id="main">`, footer partial, `<script type="module" src="/assets/js/site.js">`.
   - Emit `dist/<name>.html`.
   - `@route` and `@alias` emit extra `dist/<route>/index.html` copies.
4. Copy `public/` into `dist/`.
5. Emit `dist/404.html` (from `not-found`), `robots.txt`, `manifest.webmanifest`.

No `{{...}}` tokens remain in output.

## Runtime

- `site.js` (ES module): language application, `data-i18n*`, language `<select>` sync + persistence, email validation, signup routing, honest non-auth sign-in, static-form feedback, signup email prefill from query, speed test, cookie preferences. No DOM-framework.
- FAQ uses native `<details>`; no JS.
- `i18n.js`: `en` + `es` dictionary.

## Why this shape

- Smallest attack surface and zero supply-chain risk -> `npm audit` clean.
- Fastest, most stable, cheapest on Vercel free tier.
- No runtime external requests -> strict CSP.
- Deterministic, no Node APIs in output.
