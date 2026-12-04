# Accessibility

Target: WCAG 2.1 AA.

## Structure

- Semantic landmarks: `header`, `nav`-equivalent links, `main#main`, `footer`, `section`, `article`, `form`, `fieldset`.
- Skip link to `#main`, hidden (clipped) until keyboard focus, then shown; `#main` itself is not outlined; robust against `#main` URLs.
- Logical source order matches visual order.
- `<html lang>` updated by i18n; `dir=ltr`.

## Names and states

- Every control has a programmatic name: `<label>`, `aria-label`, or text.
- `aria-invalid` on validated inputs; `aria-live="polite"` status regions; `role="alert"` for field errors.
- `aria-hidden` on decorative ranks/icons; `alt=""` on decorative SVG; real `alt` on content images.
- `aria-pressed` on toggles; `aria-label` on icon buttons; `aria-controls`.
- `aria-disabled` for inert buttons.
- `scope` on table headers.

## Keyboard

- Native interactive elements; no `tabindex` traps; visible `:focus-visible` outline (3px, 3:1); no focus removal.
- FAQ `<details>/<summary>` keyboard-operable; language `<select>` native; buttons respond to Enter/Space.

## Visual

- Dark theme; contrast targets AA (white on black; muted #b3b3b3; red CTA white text; link underlines; non-color signaling; error text + `aria-invalid`).
- Fluid type `clamp()`; resize to 200% without clipping; no `overflow:hidden` clipping text; horizontal scroll only on intentional trending row; `overflow-x` guard; no horizontal overflow at 320-1440px.
- Touch targets >= 44px; spacing; `@media (pointer:coarse)` safe.
- `prefers-reduced-motion` disables animation/transitions.

## States

- Empty forms, inline validation errors, `aria-live` status, 404, no-JS baseline (content is static HTML; enhancements are progressive).

## Known limits

- No third-party embeds. Full screen-reader + automated axe audit recommended in CI before production; this build was not run through a live AT here.

- Password field has an accessible small transparent `Show`/`Hide` toggle (`data-toggle-password`, `aria-pressed`, `aria-label`, real `<button type="button">`, `min-height:0`, no square flash, `::before` hit area, `:focus-visible` ring, `transition:none`, `aria-controls`).
- Language selector: `:focus-visible` square removed; focus shown via `.lang-select:focus-within` border; `transition: none`; no `selected` residue; `aria-label`.
