# Deployment (Vercel free tier)

Fully static. No serverless functions, no database, no environment variables, no secrets. Free Hobby tier is sufficient. There is no server process, no cold start, no scale-to-zero; Vercel serves cached static assets from its CDN, so the site does not go down when no one visits.

## One-click

1. Push this repo to GitHub/GitLab/Bitbucket.
2. Import it on Vercel.
3. Framework preset: **Other / None**.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Install command: `npm ci`
7. Node version: 18+ (repo sets `engines.node`; tested on Node 26).

No environment variables. Deploy.

## CLI

```bash
npm ci
npm run build
npx vercel --prod
```

## vercel.json

- `buildCommand`: `npm run build`
- `outputDirectory`: `dist`
- `installCommand`: `npm ci`
- `framework`: `null`
- `cleanUrls`: `true`, `trailingSlash`: `false`
- `rewrites`: `/signin`->`/login`, `/account`->`/youraccount`, `/contact`->`/contactus`, `/browse/genre/839338`->`/only-on-netflix` (also emitted as real files)
- `headers`: strict CSP + security headers on `/(.*)`; immutable `Cache-Control` on `/assets/*`
- SPA fallback not used; `dist/404.html` serves unknown routes.

## Local parity

```bash
npm ci && npm run build && npm run preview
```

`scripts/serve.mjs` mimics cleanUrls + `index.html` + `.html` + `404.html`. (Vercel applies `vercel.json` rewrites; aliases are also emitted as real files so it works either way.)

## Custom domain

Add in Vercel project settings; `upgrade-insecure-requests` + HSTS are emitted. No app changes needed; all asset paths are root-relative `/assets/...`.

## Free-tier constraints honored

No edge functions, no ISR, no image optimization service, no bandwidth-heavy external calls; images self-hosted; small static payload.
