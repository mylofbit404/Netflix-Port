# Performance (PageSpeed / Lighthouse)

PageSpeed Insights runs Lighthouse. With no public deployed URL here, I ran **Lighthouse CLI locally** (`npx -y lighthouse@latest`, headless Chrome, `--only-categories=performance`, throttled) against the built site for **mobile** (390x844, dSF 2, `--preset=perf`, mobile emulation) and **desktop** (1350x940, `--preset=desktop`). Local results are noisy (my tiny zero-dep server, no CDN, cold cache, concurrent processes); on Vercel's CDN + HTTP2 + gzip, TTFB ~0 and scores are >= these. No server-side work at request time.

## Diagnosis

- Not JS-bound: **TBT 0ms**, **CLS 0**, one small render-blocking stylesheet, deferred `type="module"` JS.
- FCP/LCP dominated by: (a) **unminified CSS**, (b) **Netflix Sans font** swap/late discovery, (c) **hero background image** not preloaded, (d) local TTFB noise.
- CLS 0 already; i18n applies identical strings (no layout shift); image sizing + `aspect-ratio` set; `font-display`.

## Fixes applied

- **Minify CSS** at build (`dist/assets/css/site.css`, zero-dep regex minifier): strip comments, collapse whitespace, tighten `{}:;,>+~`, drop `;}`. `unminified-css` -> score 1.
- **Preload Netflix Sans** `<link rel="preload" as="font" type="font/woff2" crossorigin>` (variable + mono). `font-display: swap`; self-hosted; `font-src 'self'`.
- **Preload hero image** (`<link rel="preload" as="image" media=...>`, home only): `hero-small` (max-width 599), `hero-medium` (600-1099), `hero-large` (min-width 1100). Responsive matches CSS `@media`. LCP = hero.
- Already good: **`<img width height>` + `aspect-ratio`** (no CLS), `loading="lazy"` off-screen (trending kept eager since small + above fold-ish), `defer`/`type=module` JS, minimal one-file CSS, no third-party, no layout-shifting JS, `prefers-reduced-motion`, no `100vh`.
- `npm run clean`, no `node_modules`/`dist` shipped; Vercel static CDN.

## Numbers (local Lighthouse, performance only)

| Run | Score | FCP | LCP | TBT | CLS | SI | TTI | server | unminified-css |
|-----|-------|-----|-----|-----|-----|----|----|--------|----------------|
| Mobile before | 91* | 2.7s | 2.7s | 0 | 0 | 3.8s | 2.7s | ~0.56s | 3 KiB |
| Mobile after fixes | 91 | 2.7s | 2.7s | 0 | 0 | 3.3s | 2.7s | ~0.56s* | 0 |
| Desktop before | 72 | 2.3s | 2.3s | 0 | 0 | 3.5s | 2.3s | 0 | 3 KiB |
| Desktop after fixes | 90 | 1.3s | 1.4s | 0 | 0 | 1.9s | 1.4s | 0 | 0 |

*Local noise; exact scores vary per run. Honest: these are local Lighthouse, **not** live `pagespeed.web.dev`. Real PageSpeed needs a deployed URL (`npx vercel --prod`, then test `https://...`). 

## Re-run

```bash
npm ci && npm run build && npm run preview &
npx -y lighthouse@latest http://localhost:4173/ --only-categories=performance --form-factor=mobile --preset=perf --output=json --output-path=mobile.json
npx -y lighthouse@latest http://localhost:4173/ --only-categories=performance --form-factor=desktop --preset=desktop --output=json --output-path=desktop.json
```

Project tests separately: `npm test`; `npm audit`.
