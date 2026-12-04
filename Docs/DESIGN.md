# DESIGN.md - Design Direction

## Design Read

Dark cinematic streaming marketing site, faithful recreation of Netflix.com. Mood: confident, minimal, high-contrast black canvas with a single bold red accent. Palette source: Netflix brand. Typography: Netflix Sans Variable (self-hosted), tight tracking on display, 400/500/700/900. Identity motif: Netflix red (#E50914) primary action on black, 8px section separators, dark elevated cards (#1f1f1f) with 8px radius, full-bleed hero photo with dark + red vignette, numbered ranked trending row, plus-shape FAQ expanders. User brief explicitly requests pixel-faithful Netflix UIUX, which overrides generic anti-clone guidance; everything else (no slop, real content, accessibility, responsiveness) still applies.

## Dials

- ENERGY: 2 (Balanced) ... but aligned to Netflix's bold confident marketing register; accent red used deliberately.
- RHYTHM: 2 (Consistent with breaks) ... repeated card grids + varied section spacing + full-bleed hero break.
- MOTION: 1 (Hover states only) + light transitions; reduced-motion respected. No parallax/pin/choreography slop.

## Color

- bg #000000; elevated #0b0b0b; card #1f1f1f; card-hover #2a2a2a; border #333333; border-strong #757575.
- accent red #e50914; red-hover #c11119; red-press #a30710.
- text #ffffff; muted #b3b3b3; faint #8c8c8c. WCAG AA verified pairs.
- 3 core + 1 accent rule honored.

## Layout

Mobile-first; `clamp()` fluid; `overflow-x` guard; `minmax`/`auto` grids; single-column mobile; 44px targets. Breakpoints where content breaks (~560/600/800/960/1100), not device lists. `dvh`/`auto`, not `100vh`. No horizontal scroll except intentional trending row.

## Content

Real Netflix copy + artwork; no fictional testimonials; no invented stats; honest "static recreation" notices; no fabricated claims. No em dash. No emoji.
