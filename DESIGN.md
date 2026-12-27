# Pigmentfan — Design Direction (`DESIGN.md`)

> Unpublished design document (excluded from production via `.vercelignore`).

## 1. Subject, Audience, and Single Job
- **Subject:** Pigmentfan (`https://pigmentfan.vercel.app`) — a 100% browser-side color picker, 5-blade Pantone/Munsell swatch fan deck, local image color extractor, WCAG 2.1 contrast checker, and CSS/Tailwind/SVG/PNG exporter.
- **Audience:** Worldwide web designers, front-end developers, brand/print designers, illustrators, and accessibility engineers who need exact HEX, RGB, HSL, OKLCH, and CMYK values, harmonious palettes, and fast exports without sign-ups, uploads, or ad clutter.
- **Single Job:** Pick, harmonize, extract, verify contrast for, and export exact color palettes in seconds—entirely inside the browser.

## 2. Peer Study & Differentiation
- **Coolors:** Strong spacebar palette rolling and blade locking, weak on mobile fold ergonomics (modals, upgrade banners, cramped controls) and lacks an integrated 2D picker + WCAG strip + local photo pixel loupe in one quiet workbench.
- **Adobe Color:** Deep harmony wheel and image extraction, but heavy login/CC chrome and cluttered multi-tab navigation slow down quick HEX/RGB/CSS copy workflows.
- **HTML Color Codes / Google Color Picker:** Instant 2D canvas picker, but utilitarian chrome with no 5-blade swatch fan deck, no Tailwind v4 / SVG / PNG specimen card export, and no local saved swatch tray.
- **How Pigmentfan beats all three:** Strictly achromatic gallery-limestone chrome (`#EFECE6`) so user pigments never fight colored UI chrome; tactile 5-blade riveted cardstock fan deck; zero native `<input type="color">` / `<input type="range">` / `<select>` controls; instant above-the-fold primary CTA on desktop (1440px) and phones (375px / 320px); zero uploads, zero accounts, zero ads.

## 3. Modes per Surface
- **Operate (Primary Workbench):** The 2D Saturation-Brightness canvas, Hue rail, 5-blade riveted swatch fan deck, WCAG 2.1 contrast strip, and export bar. Quiet, crisp hairline borders, tabular specimen codes, immediate feedback.
- **Read (Methodology, Reference Table & FAQs below the fold):** Comfortable 65ch measure, clear headings, concise 50–65 word direct AEO answer, structured comparison table, and 4 practical FAQs.

## 4. Token Plan

### Color System (Achromatic Gallery Chrome)
- `--surface-table`: `#EFECE6` (neutral warm gallery-limestone studio table)
- `--surface-card`: `#FFFFFF` (crisp cardstock deck frame & panels)
- `--surface-inset`: `#F7F5F0` (recessed studio tray & specimen strip)
- `--border-hairline`: `#D6D1C7` (subtle cardstock edge)
- `--border-strong`: `#B6AFA3` (active/hover control edge)
- `--ink-primary`: `#171717` (gallery-charcoal primary text & primary CTA fill; 17.9:1 on white)
- `--ink-secondary`: `#4F4B45` (warm slate secondary text; >= 7.5:1 on white & table)
- `--accent-brass`: `#9E6B24` (brushed-brass fan rivet & active lock pin; decorative/paired with text)
- `--accent-brass-ink`: `#6E4812` (accessible brass text on white/inset, >= 6.8:1)
- `--state-pass`: `#166534` (WCAG AA/AAA pass badge text on `#ECFDF3`)
- `--state-fail`: `#991B1B` (WCAG fail badge text on `#FEF2F2`)
- `--focus-ring`: `#171717` (3px offset focus ring)

### Typography (Self-Hosted WOFF2 Only)
- **Display & Headings:** `Syne` (700) — distinctive geometric-artistic studio voice for H1, brand mark, and section headings.
- **UI & Body:** `Work Sans` (400, 500, 600, 700) — crisp, neutral humanist sans for controls, labels, and reading copy.
- **Specimen Codes:** `IBM Plex Mono` (500, 600) — `font-variant-numeric: tabular-nums` for HEX, RGB, HSL, OKLCH, CMYK, and WCAG ratios.
- **Floor:** Strictly `>= 12px` rendered CSS px everywhere (HTML, SVG, Canvas, and 1200×630 PNG export). Body `16px` on mobile and desktop.

### Layout & Wireframes
Left-aligned tool layout, max container `1240px`, 4/8px spacing scale (`8 / 12 / 16 / 24 / 40 / 56`).

```
Desktop (1440×900):
+-----------------------------------------------------------------------+
| [Brass Rivet Mark] Pigmentfan     Picker  Palette  Image  Contrast ...|
+-----------------------------------------------------------------------+
| H1 + 1-line subtitle                                                  |
| +-------------------------------+  +--------------------------------+ |
| | Primary Actions:              |  | 5-BLADE RIVETED SWATCH FAN     | |
| | [Roll palette] [Copy CSS] ... |  |  [Blade 1] [Blade 2] ... [B5]  | |
| | Harmony chips (wrap)          |  |     (o) brushed-brass rivet    | |
| | Custom 2D Picker + Hue Rail   |  | Live WCAG 2.1 Contrast Strip   | |
| | Format tabs (HEX/RGB/HSL/     |  | Export Strip (CSS/TW/SVG/PNG)  | |
| | OKLCH/CMYK) + editable input  |  | My Swatch Tray (local)         | |
| +-------------------------------+  +--------------------------------+ |
| Below fold: Direct AEO answer, reference table, 4 FAQs, related tools |
+-----------------------------------------------------------------------+

Mobile (375×812 & 320×640):
+-------------------------------+
| [Mark] Pigmentfan      [Menu] |
+-------------------------------+
| H1 + 1-line subtitle          |
| [Roll palette] [Copy CSS] ... |  <-- Primary CTA bottom <= 340px
| Harmony chips (flex-wrap)     |  <-- maxRight <= 320px, >= 44px tall
| 5-Blade Riveted Swatch Fan    |
| Custom 2D Picker + Hue Rail   |
| Format tabs & Specimen Input  |
| Live WCAG Contrast Strip      |
| Export Strip & Swatch Tray    |
+-------------------------------+
```

### Signature Physical Object
The **5-Blade Riveted Paint Swatch Fan Deck** — five crisp cardstock pigment blades anchored by an authored SVG brushed-brass grommet rivet (`#9E6B24`), showing each pigment's live fill, auto-contrasting specimen code, WCAG legibility badge (`AAA` / `AA` / `AA Large`), one-tap `Copy`, and tactile brass `Lock` pin.

## 5. Uniqueness & Portfolio Sameness Review
- Checked against Sites #1–#15:
  - Palette: Neutral warm gallery-limestone (`#EFECE6`) + pure white cardstock + gallery-charcoal (`#171717`) + brushed brass (`#9E6B24`). No overlap with Keytumbler (gunmetal/pearl), Pomowedge (concrete/obsidian/vermilion), Clackdeck (powder blue/cobalt), Folioplaten (olive/manila/ribbon-red), Stubquill (periwinkle/indigo), or Trimjaw (alloy/plum/fuchsia).
  - Type pairing: `Syne 700` + `Work Sans` + `IBM Plex Mono` — completely unused across Sites #1–#15.
  - Signature object: 5-blade riveted cardstock paint swatch fan deck + custom 2D SL picker canvas.
  - Zero native controls (`<select>`, `<input type="range">`, `<input type="color">`), zero AI-slop cards/eyebrows/gradients.
