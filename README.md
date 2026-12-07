# Netflix Port

![Netflix Port homepage, desktop](Docs/screenshots/root_.desktop.png)

## Badges

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Stack](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20vanilla%20JS-lightgrey)
![Build](https://img.shields.io/badge/build-zero--dependency-brightgreen)
![Platform](https://img.shields.io/badge/platform-Vercel%20Free%20Tier-black)
![License](https://img.shields.io/badge/license-MIT-green)

## Description

A zero-dependency static recreation of the Netflix.com public marketing site. It reproduces the logged-out homepage, sign-in, sign-up, Kids, Ways to Watch, Only on Netflix, Help Center, and footer pages with pixel-faithful Netflix dark UI, Netflix Sans typography, and real Netflix artwork, fully responsive on mobile and desktop, with every link resolving to a real internal page. It is a UI recreation, not a streaming service: there is no account system, no payment processing, no video playback, and no backend. This project is not affiliated with, endorsed by, or sponsored by Netflix.

## Features

- **Pixel-faithful dark UI**: Netflix palette (#E50914 on black), Netflix Sans Variable self-hosted font, hero gradient, card system, separators.
- **100% clickable**: every nav item, footer link, trending card, feature card, FAQ toggle, and form control has real behavior; zero dead links (verified); real internal pages for every route. `footer.questions` renders a real `tel:` link (not raw HTML).
- **Responsive mobile + desktop**: mobile-first CSS, fluid type with `clamp()`, reflowing grids, horizontal-scroll trending row, no horizontal overflow (verified 320-1440px), 44px touch targets, reduced-motion, working signup/email + Get Started on mobile.
- **Fully static, zero runtime dependencies**: no framework, no CDN, no serverless functions; instant on Vercel free tier with no cold starts and nothing to keep alive.
- **Bilingual UI**: English / Español language selector with persistence (`localStorage`), matching Netflix's language toggle; legal pages in English.
- **Real Netflix content**: exact copy, real hero artwork, self-hosted logo/favicon, real inline SVG feature icons (inlined, `aria-hidden`), real "Trending Now" titles + posters captured from netflix.com, full reproduced Terms / Privacy / Corporate / Legal pages.
- **Working interactions**: email validation + signup routing, honest non-auth sign-in, native accessible FAQ `<details>`, speed test, cookie preferences, language switching.
- **Accessible**: semantic landmarks, clipped-until-focus skip link, `#main` not outlined, visible focus, WCAG AA contrast, keyboard support, `aria-*`, reduced-motion.
- **Security hardened**: strict Content-Security-Policy, no inline scripts, no external runtime requests, security headers, no data collection. `npm audit` reports 0 vulnerabilities.
- **Stable**: zero dependencies, pinned Node engine, no em dash, no emoji, deterministic no-dependency build.

## Tech Stack

- **Markup**: semantic HTML5, no framework.
- **Styles**: hand-written CSS3, custom properties, CSS Grid + Flexbox, `clamp()` fluid typography.
- **Scripts**: vanilla JavaScript ES modules (no libraries).
- **Fonts**: self-hosted Netflix Sans Variable + Netflix Sans Mono (WOFF2).
- **Assets**: self-hosted images (real Netflix artwork), inline SVG icons.
- **Build**: zero-dependency Node script (`node scripts/build.mjs`); Node >= 18.
- **Hosting**: Vercel (free tier), fully static output `dist/`.

## Requirements

- Node.js >= 18 (tested on Node 26)
- npm >= 9
- No runtime dependencies, no API keys, no environment variables required
- No external services at runtime

## Getting Started

```bash
git clone <your-repo-url>
cd netflix-port
npm ci
npm run build
npm run preview      # serves dist/ at http://localhost:4173
```

Or run build + preview together:

```bash
npm run dev
```

Optional one-shot audit:

```bash
npm audit           # reports 0 vulnerabilities
```

## Usage

- `npm run build`: compile `src/pages/*.html` + shared partials into `dist/`, copy `public/`, emit aliases + `404.html` + manifest + robots.
- `npm run preview`: zero-dependency static server for `dist/` (default port 4173, `PORT` env override).
- `npm run dev`: build then preview.
- `npm run clean`: remove `dist/`.
- `npm run audit`: `npm audit`.
- `npm test`: zero-dependency Node test runner (42 tests). See `Docs/TESTING.md`.
- `npm run screenshots` / `npm run audit:browser`: rendered screenshots + CDP accessibility audit via headless Chrome; output `Docs/screenshots/` + `Docs/ui-audit.json`. See `Docs/SCREENSHOTS.md`.

Every page is a real static HTML file; unknown routes serve `404.html`. Language is remembered across visits; no cookies are set. Open `http://localhost:4173`.

## Configuration

This project has no runtime configuration, no secrets, and no environment variables. All settings live in source.

| Setting | Location | Purpose | Default |
|---------|----------|---------|---------|
| `PORT` | preview server env | local preview port | `4173` |
| Output dir | `scripts/build.mjs` | build output | `dist` |
| `cleanUrls` | `vercel.json` | extensionless URLs | `true` |
| `trailingSlash` | `vercel.json` | URL style | `false` |
| Security headers | `vercel.json` | CSP + hardening | strict (see `Docs/SECURITY.md`) |
| Language default | `public/assets/js/site.js` | UI language | browser detect, `en` fallback |
| Theme | `public/assets/css/site.css` `:root` | colors, spacing | Netflix dark |

## Deployment

Target: **Vercel, free (Hobby) tier**. Static output, no serverless functions, no database. "Will not die when no one visited": there is no server process, no cold start, no scale-to-zero backend; Vercel serves cached static files from its CDN. Content stays up regardless of traffic. `installCommand` uses `npm ci`.

```bash
# One click: import the repo on Vercel. It auto-detects output, or use:
npx vercel --prod
```

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Install command**: `npm ci`
- **Framework preset**: None / Other
- **Node**: 18+ (set in `engines`; Vercel reads it)

`vercel.json` applies strict security headers, `cleanUrls`, route rewrites, and immutable caching for `/assets/*`. See `Docs/DEPLOYMENT.md`.

## License

MIT License. Netflix, the Netflix logo, Netflix Sans, and all reproduced artwork, titles, and copy are trademarks/copyrights of Netflix, Inc. This is an independent, non-commercial UI recreation for demonstration and is not affiliated with Netflix. Reproduced legal text remains the property of Netflix; verify current official text at help.netflix.com.
