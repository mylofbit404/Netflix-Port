# Screenshots

Real rendered screenshots captured with headless Chrome (CDP), zero extra dependencies. Regenerate:

```bash
npm run build && npm run preview &   # serve dist/
npm run screenshots                  # node scripts/audit-browser.mjs
```

Output: `Docs/screenshots/*.png`. Two viewports per page: `*.desktop.png` (1440x900) and `*.mobile.png` (390x844). `Docs/ui-audit.json` holds the matching accessibility/network audit.

Pages captured: `/`, `/login`, `/signup`, `/kids`, `/watch`, `/only-on-netflix`, `/faq`, `/help`, `/youraccount`, `/terms`, `/privacy`, `/cookies`, `/speedtest`, `/contactus`, `/not-found`.

See `Docs/TESTING.md`. Note: screenshots are rendered artifacts; they are not required for the build.
