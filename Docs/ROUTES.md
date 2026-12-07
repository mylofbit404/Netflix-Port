# Routes

All routes are real static pages. No dead links. Unknown routes serve `404.html`. `cleanUrls` + `trailingSlash:false` on Vercel.

## Core

| Route | Page | Real Netflix equivalent |
|-------|------|-------------------------|
| `/` | Home | netflix.com |
| `/login` | Sign In | /login (alias `/signin`) |
| `/signin` | alias -> /login | /login |
| `/signup` | Create account + plans | /signup |
| `/kids` | Netflix Kids | /kids |
| `/watch` | Ways to Watch | /watch |
| `/only-on-netflix` | Only on Netflix | /browse/genre/839338 |
| `/browse/genre/839338` | alias -> /only-on-netflix | /browse/genre/839338 |

## Help / FAQ

| Route | Page |
|-------|------|
| `/faq` | Frequently Asked Questions |
| `/help` | Help Center |

## Account / commerce

| Route | Page | Alias |
|-------|------|-------|
| `/youraccount` | Account | `/account` |
| `/redeem` | Redeem Gift Cards | |
| `/gift-cards` | Buy Gift Cards | |
| `/contactus` | Contact Us | `/contact` |

## Footer

| Route | Page |
|-------|------|
| `/netflix-house` | Netflix House |
| `/media` | Media Center |
| `/investors` | Investor Relations |
| `/jobs` | Jobs |
| `/shop` | Netflix Shop |
| `/terms` | Terms of Use |
| `/privacy` | Privacy |
| `/cookies` | Cookie Preferences |
| `/corporate` | Corporate Information |
| `/speedtest` | Speed Test |
| `/legal` | Legal Notices |
| `/dnsspi` | Do Not Sell or Share My Personal Information |
| `/adchoices` | Ad Choices |

Minimal-footer pages also link `/faq /help /terms /privacy /cookies /corporate`.

## Aliases

Emitted as real `index.html` copies AND Vercel rewrites: `/signin`->`/login`, `/account`->`/youraccount`, `/contact`->`/contactus`, `/browse/genre/839338`->`/only-on-netflix`.

## 404

`/404`, `dist/404.html`, `not-found.html`; unknown routes return 404 with a "Back to home" link. `noindex`.

## External

Footer real-Netflix external domains are reproduced as internal pages. Reproduced legal text may contain links to official Netflix (`help.netflix.com`); those are real external references. Contact uses `tel:`.
