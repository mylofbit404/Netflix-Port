# CONTEXT.md - Active Session / Project State

## Project

- Name: Netflix Port (`netflix-port`)
- Root: this directory
- Type: non-CLI static website (web app / marketing site), zero-dependency
- Language: HTML + CSS + vanilla JavaScript ESM; build in Node
- OS: macOS (darwin); Node 26, npm 12
- Hosting target: Vercel free tier, fully static `dist/`

## Design record (antislop)

- DESIGN.md present.
- Dials: ENERGY=2, RHYTHM=2, MOTION=1. Declared in DESIGN.md.
- Identity motif: Netflix red on black + dark cards + 8px separators.
- R-30 (do not clone popular products) overridden by explicit user brief: faithful Netflix.com port.

## Built artifacts

- 26 source pages in `src/pages/`, partials in `src/partials/`, legal fragments in `src/legal/`.
- `dist/` built output (26 pages + aliases + 404 + manifest + robots + assets).
- Real captured Netflix assets self-hosted under `public/assets/`.
- `vercel.json`, `package.json`, `package-lock.json`, `.gitignore`.
- README.md root; all other .md in Docs/ (PLAN, DESIGN, CONTEXT, TESTING, SCREENSHOTS, PERFORMANCE, ...); screenshots/ + ui-audit.json.

## Constraints

- No emojis anywhere. No em dash. English + Spanish.
- No runtime dependencies; no secrets; strict CSP; no inline scripts; no external runtime calls.
- No dead links; every interactive element has real behavior.
- Not affiliated with Netflix; honest static-recreation notices; no fabricated claims.

## Verification

- Build OK; 0 broken internal links; `npm audit` 0 vulnerabilities; no leftover tokens; no inline handlers.
