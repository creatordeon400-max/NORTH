# NORTH Brand Identity (Nova)

## Decision

NORTH’s primary logo is **Nova**: an original character mark (young Black female mascot, dark flowing hair, NORTH-red ribbon, subtle red-framed glasses, cream collar, calm intelligent expression) set in a NORTH-red rounded tile. The mark is flat vector SVG so it stays recognisable at favicon size and scales cleanly to app icons and navigation.

The full Nova mascot illustration (`public/brand/nova-mascot.png`) remains the editorial/onboarding character asset. The compact Nova mark is the logo used where legibility matters (nav, favicon, PWA icon, chips).

## Nova character rules

- Nova only (no Atlas/Terra). Nova is not a robot.
- Young Black female; dark flowing hair; NORTH-red ribbon.
- Glasses with subtle red accents.
- Cream academic outfit / collar detail; friendly, intelligent, expressive.
- Represents growth, discovery, curiosity, transformation.
- Nova is distinct from **Terry** (male 3D AI subject tutor; planned, not an implemented 3D/runtime feature).

## Asset variants

| Asset | Path | Use |
|---|---|---|
| Nova mark (primary, SVG) | `public/brand/nova-mark.svg` | Primary logo source (nav, brand surfaces) |
| Nova mark dark (SVG) | `public/brand/nova-mark-dark.svg` | Dark surfaces |
| Nova mark mono (SVG) | `public/brand/nova-mark-mono.svg` | Monochrome/ink contexts |
| Nova wordmark (SVG) | `public/brand/nova-wordmark.svg` | Logo + NORTH wordmark + tagline (light) |
| Nova wordmark dark (SVG) | `public/brand/nova-wordmark-dark.svg` | Wordmark on dark surfaces |
| App icon 512 | `public/icon-512.png` | PWA/install icon |
| App icon 192 | `public/icon-192.png` | PWA/install icon |
| Apple touch icon | `public/apple-touch-icon.png` | iOS touch icon (180px) |
| Favicon 32/16 | `public/favicon-32x32.png`, `public/favicon-16x16.png` | Browser tabs |
| Favicon SVG | `public/icon.svg`, `src/app/icon.svg` | Vector favicon/app icon |
| Nova mascot illustration | `public/brand/nova-mascot.png` | Editorial/hero/onboarding only (not small logo) |

Secondary system mark (kept): ascending-N `NorthMark` component (`src/components/ui/north-mark.tsx`) and `public/brand/north-symbol*.svg` / `north-wordmark*.svg`.

## Colour tokens

- NORTH Red `#C81E2A` (primary), Deep Red `#A51720` (depth/hover)
- Ink `#1D1D1F`, White `#FFFFFF`, Studio Mist `#F5F5F7`, Hairline `#D6D6D6`
- Cream accent `#F7F1EA` (character/collar detail)

## Integration

- `src/components/layout/logo.tsx` — `NovaMark` (primary) / `Logo` alias.
- `src/components/layout/site-header.tsx` — nav brand lockup uses NovaMark.
- `src/components/layout/mobile-nav-drawer.tsx` — mobile drawer brand uses NovaMark.
- `src/components/layout/site-footer.tsx` — footer brand uses NovaMark.
- `src/app/layout.tsx` metadata icons + `src/app/manifest.ts` — favicon/PWA icons.
- `src/app/brand/page.tsx` — brand showcase.
- `src/app/download/page.tsx` — install icon.

## Notes

- No paid assets/services used. Icons rendered from original SVG via local Playwright.
- Do not present Nova as a 3D/runtime character; she is a 2D brand mark/illustration. Terry 3D remains planned.
