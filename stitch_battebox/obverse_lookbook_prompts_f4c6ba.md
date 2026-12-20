# OBVERSE — Interactive Techwear Lookbook &amp; Stitch Prompts

This document combines the complete **OBVERSE** interactive lookbook specification, hero image motion integration, and ready-to-use **Stitch / AI-UI generation prompts** in a single Markdown file.

---

## Part 1: Stitch &amp; AI-UI Frontend Prompts

### Prompt 1 — Hero &amp; Lookbook Stage

```text
Design a full-viewport, non-scrolling (100dvh, overflow: hidden) luxury techwear lookbook for "OBVERSE" on a #e4e4e4 studio radial gradient with subtle SVG film grain and Inter Tight typography (200–600). Top fixed nav: OBVERSE logo, 3x3 grid index button, search icon, Fullscreen, and right-aligned USD dropdown, Account, Bag (0). Giant #dadada background wordmark behind the model with a #d2d2d2 weight-200 "×". Top-left thin digit-reel counter "01/05" with progress hairline. Bottom-left info block ("Asker × KODA", "Season: AW26", "This look 2 positions", "Size: S-M-L-XL", "Total: $1,800.00" + circular "+" button). Bottom-right stacked collab mark. Bottom-center hint: "DRAG TO BROWSE", 5 hairline dots, "HOLD TO ZOOM". Frosted #1747e6-priced garment hotspots with S/M/L/XL hover chips. Use the attached studio image as Look 01 hero figure.
```

### Prompt 2 — Drawers, Overlays &amp; Motion States

```text
Extend OBVERSE with: (a) right-side Quick View drawer (#f2f2f2, 440px max) with DETAIL 300% crop, color swatches, S/M/L/XL selector with shake validation, sweeping #1747e6 Add-to-Bag fill, and accordions; (b) Bag drawer with 76x96 crops, quantity controls, free shipping over $500, and slide-out removal; (c) top #efefef Search overlay with 72px underline input and live 4:5 grid; (d) full-screen #e9e9e9 5-column Index overlay; (e) 230px circular hold-to-zoom 2.4x lens and clip-path wipe seam ("02 — VESPER").
```

### Prompt 3 — Stitch CLI / Agentic Handoff Command

```bash
stitch generate --name "obverse-lookbook" --viewport "1440x900" --no-scroll --font "Inter Tight" --palette "bg:#e4e4e4,ink:#0d0d0d,mute:#8b8b8b,blue:#1747e6,tag:rgba(250,250,250,.78)" --hero-image "./WhatsApp Image 2026-12-14 at 9.49.01 PM.jpeg" --motion "clip-wipe-1150ms,counter-reels,hold-zoom-2.4x,fly-to-bag"
```

### Prompt 4 — Unified Master Prompt (All-in-One)

```text
Build a single-file, full-viewport, fully responsive fashion e-commerce lookbook slider for "OBVERSE" (100dvh, overflow: hidden, zero scrolling) using Inter Tight (weights 200, 300, 400, 500, 600) on a radial-gradient studio floor (#ececec to #d9d9d9) with inline SVG fractalNoise grain (multiply blend, 0.35 opacity). Feature the uploaded studio pair image as Look 01 hero figure (with mix-blend-mode: multiply studio integration and bottom-up clip-path intro reveal) alongside 5 collaboration looks (Asker × KODA, Vesper × RUNE, Morrow × TEKTON, Lumen × AISO, Nord × HALE). Include: 1150ms clip-path wipe transitions with a moving vertical seam label ("02 — VESPER"), rolling two-digit counter reels + progress bar, character-masked giant #dadada background wordmark with opposite-direction mouse parallax, frosted #1747e6-priced garment hotspots that expand into S/M/L/XL quick-add chips on hover, Quick View drawer with 300% zoomed crop and sweeping blue Add-to-Bag fill, parabolic fly-to-bag thumbnail animation with toast notifications, Bag drawer with free shipping over $500, top Search overlay with live 4:5 crop grid, 5-column full-screen Index overlay, 230px press-and-hold 2.4x circular magnifier lens, animated USD/EUR/GBP/JPY currency conversion, Fullscreen focus mode (F key), drag/wheel/keyboard navigation, and a custom pointer-fine labelled cursor.
```

---

## Part 2: Complete OBVERSE Functional &amp; Visual Specification

### 1. Global Look &amp; Tokens

- **Font:** **Inter Tight** (Google Fonts, weights `200`, `300`, `400`, `500`, `600`), fallback `"Helvetica Neue", Helvetica, Arial, sans-serif`, antialiased.
- **Colour Tokens:**
  - `--bg: #e4e4e4`
  - `--ink: #0d0d0d`
  - `--mute: #8b8b8b`
  - `--line: rgba(0,0,0,.12)`
  - `--blue: #1747e6` (all prices)
  - `--tag: rgba(250,250,250,.78)`
- **Easings:**
  - `--ease: cubic-bezier(.77,0,.18,1)` (slides, wipes, drawers)
  - `--out: cubic-bezier(.16,1,.3,1)` (reveals)
  - Exit curve: `cubic-bezier(.7,0,.84,0)`
- **Side Padding:** `--pad: clamp(16px, 2.6vw, 38px)`
- **Stage:** Fixed, `inset: 0`, `overflow: hidden`, `radial-gradient(120% 90% at 50% 45%, #ececec 0%, #e4e4e4 55%, #d9d9d9 100%)`, plus `::after` SVG `feTurbulence` fractalNoise (`baseFrequency: .9`, `2` octaves, alpha `.18`, `opacity: .35`, `mix-blend-mode: multiply`).
- **Selection:** `::selection` with `--ink` background and light grey text.

### 2. Assets &amp; Hero Image Integration

- **Hero Image (Look 01):** `WhatsApp Image 2026-12-14 at 9.49.01 PM.jpeg` rendered with `mix-blend-mode: multiply` to blend seamlessly into the `#e4e4e4` studio floor, plus bottom-up `clip-path` entrance (`1.5s`) and parallax motion.
- **Cut-out Collaboration Assets (1744×2336 WebP with alpha):**
  1. **Look 01 (Asker × KODA):** `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045212_ac4848bb-f365-4841-af88-2aeed5407ae1.png&w=1400&q=85`
  2. **Look 02 (Vesper × RUNE):** `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045214_3657bb3f-99c0-4369-998c-8b5197604f41.png&w=1400&q=85`
  3. **Look 03 (Morrow × TEKTON):** `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045216_ac1176b8-e8d4-468d-88be-328498028c08.png&w=1400&q=85`
  4. **Look 04 (Lumen × AISO):** `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045217_f3be0027-62dd-4889-af3e-fc1181d1458f.png&w=1400&q=85`
  5. **Look 05 (Nord × HALE):** `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045219_ae6b1137-5e4b-4005-9c88-c7b2f22908b6.png&w=1400&q=85`

### 3. Collaboration Catalog Data

| # | Collab | Season | Subject Box `[x0, y0, x1, y1]` | Garments &amp; Hotspots |
| --- | --- | --- | --- | --- |
| 01 | Asker × KODA | AW26 | `.298, .196, .727, .822` | AK 07 Tech Trench `$1,240` (`x .44, y .38`, left, Carbon, `z 2.6`); AK 07 Strap Boot `$560` (`x .64, y .80`, right, Black, `z 3.4`) |
| 02 | Vesper × RUNE | SS27 | `.308, .134, .702, .882` | VR 03 Padded Parka `$980` (`.47, .27`, left, Slate); VR 03 Cargo Trouser `$340` (`.60, .62`, right, Black); VR 03 Track Runner `$290` (`.43, .85`, left, Black) |
| 03 | Morrow × TEKTON | AW26 | `.329, .118, .652, .908` | MT 11 Utility Jumpsuit `$1,120` (`.48, .29`, left, Olive Black); MT 11 Field Boot `$480` (`.56, .89`, right, Black) |
| 04 | Lumen × AISO | SS27 | `.335, .107, .680, .907` | LA 05 Layered Coat `$1,460` (`.44, .33`, left, Bone); LA 05 Wide Trouser `$380` (`.57, .70`, right, Chalk); LA 05 Cloud Boot `$420` (`.49, .90`, left, Cream) |
| 05 | Nord × HALE | AW26 | `.294, .181, .708, .871` | NH 09 Shell Cape `$1,340` (`.46, .36`, left, Deep Navy); NH 09 Pleat Trouser `$460` (`.58, .68`, right, Black) |

- **Currencies:** `USD` (`$`, `×1`), `EUR` (`€`, `×0.92`), `GBP` (`£`, `×0.79`), `JPY` (`¥`, `×151`, 0 decimals) with 900 ms ease-out-quart number counting on switch.

### 4. Interactive Motion &amp; Controls Checklist

- **Slide Wipe (`D = 1150ms`):** Opposing `clip-path: inset(...)` wipe with a 1 px seam and uppercase badge (`02 — VESPER`), paired with `translateX` + `scale` + `blur` figure depth and character-rolled background wordmark.
- **Navigation:** Left/Right arrow buttons, `ArrowLeft` / `ArrowRight` keys, mouse wheel (`|deltaY| > 18`, 1.3 s lock), bottom dot indicators, Index overlay, and horizontal pointer drag (`> 70px` commit threshold).
- **Hotspots:** Staggered pop-in (`140ms`), pulsing outer ring, auto-flipping side alignment within 12 px viewport margin, hover-revealed `S / M / L / XL` size chips, and Quick View trigger.
- **Hold-to-Zoom Lens:** `200ms` stationary press on `.hit` opens a `230px` circular `2.4×` magnifier lens tracking the cursor.
- **Drawers &amp; Overlays:** Quick View drawer (`min(440px, 100vw)`), Bag drawer with parabolic fly-to-bag WAAPI arc (`950ms`), Search archive overlay, 5-column Index overlay, Fullscreen focus mode (`F` key), and custom pointer-fine cursor (`?rec` recording mode supported).

