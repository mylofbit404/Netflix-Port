# Content

Faithful reproduction of netflix.com logged-out public marketing copy + real assets, captured at build time. No fabricated claims, no fictional testimonials, no invented stats. No em dash. No emoji.

## Copy

- Hero: "Unlimited movies, TV shows, and more", "Starts at $6.99. Cancel anytime.", "", "Email address", "Get Started".
- Trending Now: real captured titles + ranks 1-10.
- More Reasons to Join: 4 exact cards.
- FAQ: 6 exact questions + answers; native `<details>`.
- Sign-in: "Enter your info to sign in", "Or get started with a new account.", "Email or mobile number", "Password", "Continue", "Get Help", reCAPTCHA notice, footer.
- Footer: exact "Questions? Call 007-803-321-8275" + all links + language.
- Legal: full verbatim Terms of Use, Privacy Notice, Corporate Information, Legal Notices reproduced (em dash normalized to hyphen; classes/styles stripped; structure kept; official source linked).

## Assets (self-hosted, real)

- **Netflix wordmark `.brand-name`** (self-hosted Netflix Sans, red `#E50914`, full `Netflix`, not just `N`); `nficon2016`-style `netflix-logo.png` retained only for favicon + app-touch icon; real Netflix `nficon2023.ico` favicon; app icon.
- Hero `hero-small/medium/large.jpg` (responsive), scrim via CSS.
- Trending posters `assets/img/trending/01-10.jpg`.
- Feature icons `icon-tv/download/watch-everywhere/kids.svg` (original inline SVG captured; inlined into HTML at build via `{{icon:name}}`, `aria-hidden`, no separate request).
- Netflix Sans Variable + Mono WOFF2.

## Regional note

Real Netflix localizes copy/pricing/trending by region and rotates trending. This snapshot is US English; pricing reflects a US snapshot and is labeled as such. The original page in this environment served region-localized variants; structure is identical.

## Honesty

Static recreation; not affiliated with Netflix; no streaming/auth/payment; sign-up/sign-in forms show a notice and send nothing; speed test labeled; "Only on Netflix" titles are examples, not a live feed. Netflix brand + artwork property of Netflix.

## Forms

Homepage email signup is a plain (non-floating-label) field with `placeholder="Email address"` + `aria-label`, matching netflix.com; `.field-error` is outside the field and hidden when empty; **Get Started** sized to match input; mobile stacks + full width. Sign-in uses accessible labeled fields. `footer.questions` renders a real `tel:` link via `data-i18n-html`.
