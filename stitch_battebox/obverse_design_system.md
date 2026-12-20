---
name: "OBVERSE — Techwear Lookbook Design System"
description: "Minimalist industrial-luxury studio lookbook system built on #e4e4e4 studio light, Inter Tight typography, #1747e6 cobalt price accents, and kinetic clip-path transitions."
---

## Overview

OBVERSE is a full-viewport, zero-scroll luxury techwear lookbook and interactive e-commerce archive. Its aesthetic pairs clinical studio neutrality—cool `#e4e4e4` radial lighting and subtle analog film grain—with razor-sharp Swiss editorial typography and kinetic, tactile interactions. Every garment is staged like a gallery object: oversized `#dadada` background wordmarks, frosted cobalt-priced hotspots, a press-and-hold circular magnifier lens, and choreographed `1150ms` clip-path wipe transitions.

The design style is **Minimalism** infused with **Industrial Editorial** precision: hairline `1px` dividers, `0px`–`4px` architectural radii on drawers and tags, pill-shaped interactive chips, and zero decorative clutter.

## Colors

The palette is anchored in neutral studio light (`#e4e4e4`) with deep carbon ink (`#0d0d0d`) and a single electric cobalt accent (`#1747e6`) reserved strictly for prices, active progress, and primary purchase actions.

- **Studio Ground & Surfaces:** `#e4e4e4` stage floor (`#ececec` center to `#d9d9d9` vignette), `#f2f2f2` for side drawers (Quick View, Bag), `#efefef` for the Search archive overlay, and `#e9e9e9` for the 5-column Index overlay.
- **Cobalt Price Accent (`#1747e6`):** Used exclusively for garment prices, the sweeping Add-to-Bag fill, free-shipping progress, and active state indicators.
- **Background Wordmark (`#dadada` / `#d2d2d2`):** Low-contrast architectural typography seated behind the model figure.

```yaml
colors:
  primary: "#1747e6"
  on-primary: "#FFFFFF"
  primary-container: "#DDE1FF"
  on-primary-container: "#001257"
  surface: "#e4e4e4"
  on-surface: "#0d0d0d"
  surface-container-lowest: "#fafafa"
  surface-container-low: "#f2f2f2"
  surface-container: "#efefef"
  surface-container-high: "#e9e9e9"
  surface-variant: "#dadada"
  on-surface-variant: "#454747"
  outline: "#8b8b8b"
  outline-variant: "#c6c6c6"
  wordmark: "#dadada"
  wordmark-cross: "#d2d2d2"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

**Inter Tight** (`200`, `300`, `400`, `500`, `600`) drives the entire typographic hierarchy, paired with `"Helvetica Neue", Helvetica, Arial, sans-serif` fallback. Tabular numerals (`tabular-nums`) are enforced on all look counters (`01/05`), prices, and currency conversions.

```yaml
typography:
  wordmark-hero:
    fontFamily: "Inter Tight"
    fontSize: 180px
    fontWeight: 600
    lineHeight: 162px
    letterSpacing: -5.4px
  wordmark-hero-mobile:
    fontFamily: "Inter Tight"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.8px
  display-lg:
    fontFamily: "Inter Tight"
    fontSize: 72px
    fontWeight: 300
    lineHeight: 76px
    letterSpacing: -1.8px
  display-lg-mobile:
    fontFamily: "Inter Tight"
    fontSize: 32px
    fontWeight: 300
    lineHeight: 36px
    letterSpacing: -0.6px
  counter-reel:
    fontFamily: "Inter Tight"
    fontSize: 44px
    fontWeight: 200
    lineHeight: 44px
    letterSpacing: -1.32px
  counter-reel-mobile:
    fontFamily: "Inter Tight"
    fontSize: 28px
    fontWeight: 200
    lineHeight: 30px
    letterSpacing: -0.8px
  headline-md:
    fontFamily: "Inter Tight"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 29px
    letterSpacing: -0.4px
  title-md:
    fontFamily: "Inter Tight"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 21px
    letterSpacing: -0.16px
  body-md:
    fontFamily: "Inter Tight"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter Tight"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 17px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter Tight"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.6px
  label-sm:
    fontFamily: "Inter Tight"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.8px
```

## Layout & Spacing

The primary stage is a locked full-viewport (`100dvh`, `overflow: hidden`) composition with zero page scrolling. Peripheral chrome hugs the four corners using fluid side padding (`clamp(16px, 2.6vw, 38px)`), leaving the central studio axis unobstructed for the cut-out lookbook figure and interactive hotspots. Drawers slide in from the right edge (`min(440px, 100vw)`), while Search drops from the top and Index expands full-screen as a 5-column archive grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  stage-pad: 32px
  drawer-pad: 28px
```

## Elevation & Depth

Depth is achieved through **tonal surface stepping**, **frosted translucent tags** (`rgba(250, 250, 250, 0.78)` with `backdrop-filter: blur(12px)`), and **1px hairline borders** (`rgba(0, 0, 0, 0.12)`). Drop shadows are avoided on cards and nav chrome; only the circular 2.4× magnifier lens and floating toast notifications carry subtle ambient separation. Model figures sit above the `#dadada` wordmark and blend into the `#e4e4e4` studio floor.

## Shapes

Sharp architectural edges (`0px`–`4px`) govern drawers, garment cards, search inputs, and image crops, contrasted with full pill radii (`9999px`) on interactive hotspot tags, size quick-add chips, circular action buttons (`+`), and the `230px` circular hold-to-zoom lens.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 4px
  md: 8px
  full: 9999px
```

## Motion & Micro-interaction

Motion is mechanical, weighted, and continuous. Slide transitions use an opposing `1150ms` `clip-path: inset(...)` wipe (`cubic-bezier(0.77, 0, 0.18, 1)`) paired with a moving `1px` vertical seam badge, figure depth parallax (`translateX`, `scale`, subtle `blur`), and character-masked background wordmark rolls. Garment hotspots pop in with a `140ms` stagger and pulsing outer ring, expanding smoothly into `S / M / L / XL` chips on hover. Adding an item launches a `950ms` parabolic fly-to-bag arc and sweeps the `#1747e6` button fill across the Add-to-Bag CTA. Currency switches animate numbers over `900ms` with ease-out-quart interpolation.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  hotspot-pop:
    duration: 380ms
    delay: 140ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  drawer-slide:
    duration: 520ms
    delay: 0ms
    timingFunction: cubic-bezier(0.77, 0, 0.18, 1)
  surface-enter:
    duration: 420ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.7, 0, 0.84, 0)
  slide-wipe:
    duration: 1150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.77, 0, 0.18, 1)
  fly-to-bag:
    duration: 950ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  currency-roll:
    duration: 900ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
```

## Voice & Content Strategy

Copy is clinical, restrained, and technical. Collaboration titles use the `Brand × Partner` format (`Asker × KODA`). Metadata uses terse key-value pairs (`Season: AW26`, `This look 2 positions`, `Size: S-M-L-XL`, `Total: $1,800.00`). Navigation hints are uppercase micro-labels (`DRAG TO BROWSE`, `HOLD TO ZOOM`). Garment names carry numeric archive codes (`AK 07 Tech Trench`, `VR 03 Padded Parka`). Action labels are direct (`Add to Bag`, `Select Size`, `Free shipping over $500`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Drawer** → `@components/drawer.html` — `drawer-left`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
