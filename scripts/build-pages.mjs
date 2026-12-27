import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ORIGIN = "https://pigmentfan.vercel.app";
const GSC_TOKEN = "tOJptyvaE9GlFDanRX7YAf15_Y9Ti-y9KfUM5iKymT0";
const TODAY = "2026-12-27";

const NAV_LINKS = [
  { href: "/", label: "Picker" },
  { href: "/color-palette-generator", label: "Palette" },
  { href: "/image-color-picker", label: "Image" },
  { href: "/color-contrast-checker", label: "Contrast" },
  { href: "/color-wheel", label: "Wheel" },
  { href: "/gradient-generator", label: "Gradient" },
];

const FOOTER_LINKS = [
  { href: "/", label: "Color Picker" },
  { href: "/color-palette-generator", label: "Palette Generator" },
  { href: "/image-color-picker", label: "Image Picker" },
  { href: "/hex-color-picker", label: "HEX Picker" },
  { href: "/rgb-color-picker", label: "RGB Picker" },
  { href: "/color-contrast-checker", label: "Contrast Checker" },
  { href: "/color-wheel", label: "Color Wheel" },
  { href: "/gradient-generator", label: "Gradient Studio" },
  { href: "/pastel-color-palette", label: "Pastel Palettes" },
  { href: "/shades-and-tints", label: "Shades & Tints" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
];

const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
  <rect width="64" height="64" rx="14" fill="#EFECE6"/>
  <rect x="8" y="28" width="44" height="22" rx="6" fill="#264653" transform="rotate(-24 18 46)"/>
  <rect x="10" y="28" width="44" height="22" rx="6" fill="#2A9D8F" transform="rotate(-10 18 46)"/>
  <rect x="12" y="28" width="44" height="22" rx="6" fill="#E9C46A" transform="rotate(4 18 46)"/>
  <rect x="12" y="30" width="44" height="22" rx="6" fill="#E76F51" transform="rotate(18 18 46)"/>
  <circle cx="19" cy="45" r="7" fill="#9E6B24" stroke="#171717" stroke-width="2"/>
  <circle cx="19" cy="45" r="2.5" fill="#EFECE6"/>
</svg>`;

const RIVET_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="10" fill="#9E6B24" stroke="#6E4812" stroke-width="2"/>
  <circle cx="12" cy="12" r="3.5" fill="#EFECE6"/>
</svg>`;

const TOOL_PAGES = [
  {
    file: "index.html",
    route: "/",
    title: "Color Picker & 5-Blade Swatch Fan — Pigmentfan",
    description: "Free browser-side color picker and 5-blade swatch fan deck. Convert HEX, RGB, HSL, OKLCH, and CMYK, check WCAG 2.1 contrast, and export CSS, Tailwind, SVG, or PNG.",
    h1: "Color Picker & 5-Blade Swatch Fan",
    sub: "Pick exact HEX, RGB, HSL, OKLCH, and CMYK pigments, lock harmonious blades, and export CSS, Tailwind, SVG, or PNG — 100% in your browser.",
    pageMode: "picker",
    defaultHarmony: "analogous",
    defaultFormat: "HEX",
    defaultColors: "#264653,#2A9D8F,#E9C46A,#F4A261,#E76F51",
    primaryCta: "Roll palette",
    aeoHeading: "How Pigmentfan picks and converts web & print colors",
    aeoAnswer: "Pigmentfan is a zero-upload browser color studio that pairs a custom 2D saturation-brightness canvas and hue rail with a 5-blade riveted swatch fan deck. Every adjustment computes exact HEX, RGB, HSL, CSS Color 4 OKLCH, CMYK, and WCAG 2.1 relative luminance contrast ratios locally on your device, with one-click CSS, Tailwind v4, SVG, and 1200×630 PNG specimen exports.",
    tableHeaders: ["Format", "Example", "Primary Use Case", "Precision"],
    tableRows: [
      ["HEX", "<code>#2A9D8F</code>", "CSS stylesheets, Figma, design tokens", "8-bit per sRGB channel"],
      ["RGB", "<code>rgb(42, 157, 143)</code>", "Canvas, WebGL, digital screens", "0–255 integer channels"],
      ["HSL", "<code>hsl(173, 58%, 39%)</code>", "Human-readable hue & lightness tuning", "360° hue, % sat/light"],
      ["OKLCH", "<code>oklch(63.5% 0.111 180)</code>", "Perceptually uniform CSS Color 4 ramps", "Uniform lightness & chroma"],
      ["CMYK", "<code>cmyk(73%, 0%, 9%, 38%)</code>", "Print proofs and brand guidelines", "0–100% ink separation"],
    ],
    faqs: [
      ["How do I lock a color while rolling new harmonies?", "Click Lock on any blade in the 5-blade swatch fan, then click Roll palette or press Spacebar. Locked blades stay pinned in place while unlocked blades regenerate harmoniously around your locked hue."],
      ["Does Pigmentfan upload my palettes or images to a server?", "No. All color conversions, WCAG 2.1 contrast calculations, image quantization, and PNG or SVG exports run 100% locally in your browser with zero server uploads and zero account required."],
      ["How do I share an exact 5-color palette with a teammate?", "Click Share palette to encode all five HEX codes and the active harmony mode into a compact #s= URL hash. Anyone opening that link loads the exact same 5-blade fan immediately."],
      ["Why does Pigmentfan use a neutral gallery-limestone background?", "Colored interface chrome shifts human color perception through simultaneous contrast. Keeping the studio frame strictly achromatic (#EFECE6 and #FFFFFF) lets you judge your pigments accurately."],
    ],
    related: [
      { href: "/color-palette-generator", label: "Color Palette Generator" },
      { href: "/image-color-picker", label: "Image Color Picker" },
      { href: "/color-contrast-checker", label: "WCAG Contrast Checker" },
      { href: "/shades-and-tints", label: "Shades & Tints Ramp" },
    ],
  },
  {
    file: "color-palette-generator.html",
    route: "/color-palette-generator",
    title: "Color Palette Generator — 5-Blade Fan | Pigmentfan",
    description: "Generate harmonious 5-color palettes with one tap or Spacebar. Lock favorite blades, switch Analogous, Triadic, Complementary, or Earthy modes, and export CSS, SVG, or PNG.",
    h1: "Color Palette Generator",
    sub: "Press Spacebar or tap Roll palette to generate balanced 5-blade harmonies, pin keepers with Lock, and export ready-to-use CSS or Tailwind tokens.",
    pageMode: "palette",
    defaultHarmony: "triadic",
    defaultFormat: "HEX",
    defaultColors: "#1D3557,#457B9D,#A8DADC,#F4A261,#E63946",
    primaryCta: "Roll palette",
    aeoHeading: "How 5-blade color harmony generation works",
    aeoAnswer: "A color palette generator builds coordinated five-swatch systems by spacing hues mathematically around a 360° wheel while balancing lightness from dark anchor inks to light background surfaces. Pigmentfan supports seven harmony modes—Analogous, Complementary, Triadic, Split, Monochrome, Earthy, and Pastel—while respecting any blades you lock so you can iterate without losing your brand anchor color.",
    tableHeaders: ["Harmony Mode", "Hue Geometry", "Best For"],
    tableRows: [
      ["Analogous", "±16° to ±36° neighbors", "Calm editorial sites and cohesive UI themes"],
      ["Complementary", "180° opposite pair + neutrals", "High-energy CTAs and clear focal hierarchy"],
      ["Triadic", "120° equilateral triad", "Playful illustrations, charts, and data categories"],
      ["Split", "150° & 210° split opposites", "Balanced contrast softer than direct complements"],
      ["Monochrome", "Single hue across 16%–86% lightness", "Minimalist SaaS dashboards and typographic systems"],
    ],
    faqs: [
      ["What is the fastest way to generate new palettes?", "Press the Spacebar anywhere outside a text field, or tap Roll palette. Every unlocked blade updates instantly while your locked anchor colors stay frozen."],
      ["Can I export my palette directly to Tailwind CSS v4?", "Yes. Click Copy Tailwind in the export strip to copy a ready-to-paste @theme block with --color-swatch-1 through --color-swatch-5 custom properties."],
      ["How do I save palettes to revisit later?", "Click Save palette to store the active 5-blade deck in your browser's local Swatch Tray. Nothing is written to storage until you explicitly save."],
      ["Can I edit the SVG export in Figma or Illustrator?", "Yes. Download SVG outputs a clean 1000×320 vector swatch strip with editable rectangles and specimen labels that drop straight into Figma, Illustrator, or Sketch."],
    ],
    related: [
      { href: "/pastel-color-palette", label: "Pastel Palette Generator" },
      { href: "/color-wheel", label: "Interactive Color Wheel" },
      { href: "/image-color-picker", label: "Extract From Photo" },
      { href: "/gradient-generator", label: "CSS Gradient Studio" },
    ],
  },
  {
    file: "image-color-picker.html",
    route: "/image-color-picker",
    title: "Image Color Picker — Extract Palette Locally | Pigmentfan",
    description: "Pick exact pixel HEX, RGB, and HSL colors from any photo or screenshot and extract a 5-color palette automatically. Runs 100% locally in your browser with zero uploads.",
    h1: "Image Color Picker & Palette Extractor",
    sub: "Click any pixel on the studio canvas or load a local PNG, JPG, or WebP photo to extract 5 dominant swatches — zero files ever leave your device.",
    pageMode: "image",
    defaultHarmony: "analogous",
    defaultFormat: "HEX",
    defaultColors: "#264653,#2A9D8F,#E9C46A,#F4A261,#E76F51",
    primaryCta: "Roll palette",
    aeoHeading: "Extracting dominant colors from an image without uploading",
    aeoAnswer: "Pigmentfan's image color picker draws your chosen PNG, JPG, or WebP file onto an in-browser HTML5 canvas and runs deterministic farthest-point k-means quantization directly on the pixel buffer. You get five well-separated dominant HEX, RGB, HSL, and OKLCH swatches in milliseconds, plus click-anywhere pixel sampling—without a single byte ever being uploaded to a server.",
    tableHeaders: ["Step", "What Happens Locally", "Output"],
    tableRows: [
      ["1. Load photo", "Browser decodes PNG/JPG/WebP via local Object URL", "Rendered onto private canvas"],
      ["2. Quantize", "Farthest-point seeding + 6 k-means passes", "5 distinct dominant pigments"],
      ["3. Pixel pick", "Click/tap any coordinate on the image", "Exact pixel HEX, RGB & HSL"],
      ["4. Export", "Copy CSS, Tailwind v4, SVG, or 1200×630 PNG", "Ready for design & code"],
    ],
    faqs: [
      ["Are my photos uploaded to a server when I extract colors?", "Never. Your image is decoded strictly inside your own browser tab using a local Object URL and immediately revoked once drawn onto the canvas."],
      ["Can I test pixel picking before uploading my own photo?", "Yes. A crisp geometric sample artwork is preloaded on the canvas so you can click any shape to sample exact pixels or press Extract 5 colors right away."],
      ["Can I lock a picked pixel color before re-extracting?", "Yes. Click Lock on any blade in the 5-blade fan to keep that exact sampled color while extracting or rolling the remaining unlocked blades."],
      ["What image formats are supported?", "Any image your browser can display, including PNG, JPEG, WebP, GIF, and AVIF files."],
    ],
    related: [
      { href: "/", label: "2D Color Picker" },
      { href: "/color-palette-generator", label: "Palette Generator" },
      { href: "/color-contrast-checker", label: "Check WCAG Contrast" },
      { href: "/shades-and-tints", label: "Generate Shades & Tints" },
    ],
  },
  {
    file: "hex-color-picker.html",
    route: "/hex-color-picker",
    title: "HEX Color Picker & Tint-Shade Ramp | Pigmentfan",
    description: "Pick exact 6-digit HEX color codes, convert HEX to RGB, HSL, OKLCH, and CMYK instantly, and copy a 10-step tint and shade scale from 50 to 900.",
    h1: "HEX Color Picker",
    sub: "Dial in exact 6-digit HEX codes with the 2D studio canvas, inspect live RGB/HSL/OKLCH/CMYK equivalents, and copy a 10-step tint-and-shade ramp.",
    pageMode: "scale",
    defaultHarmony: "monochrome",
    defaultFormat: "HEX",
    defaultColors: "#16302B,#245953,#3B8C82,#7BB8AF,#CBE6E1",
    primaryCta: "Roll palette",
    aeoHeading: "Understanding 6-digit HEX color codes",
    aeoAnswer: "A HEX color code (#RRGGBB) represents red, green, and blue sRGB light intensity as three two-digit base-16 pairs ranging from 00 (0) to FF (255), encoding 16,777,216 distinct screen colors. Pigmentfan lets you pick any HEX code visually or paste 3-digit (#ABC) and 6-digit (#AABBCC) strings to generate matching RGB, HSL, OKLCH, CMYK values and a 10-step 50–900 ramp.",
    tableHeaders: ["HEX Pair", "Decimal Range", "Channel", "Example (#2A9D8F)"],
    tableRows: [
      ["<code>RR</code> (1–2)", "0 – 255", "Red intensity", "<code>2A</code> = 42"],
      ["<code>GG</code> (3–4)", "0 – 255", "Green intensity", "<code>9D</code> = 157"],
      ["<code>BB</code> (5–6)", "0 – 255", "Blue intensity", "<code>8F</code> = 143"],
    ],
    faqs: [
      ["Can I paste a 3-digit shorthand HEX like #369?", "Yes. Typing or pasting #369 into the specimen box automatically expands and normalizes it to #336699 across the picker, fan deck, and 10-step ramp."],
      ["How is the 50–900 tint and shade scale calculated?", "Pigmentfan converts your active HEX code into perceptual OKLCH space and steps lightness smoothly from 0.96 (step 50) down to 0.21 (step 900) while tapering chroma so lights never look muddy."],
      ["Are HEX codes case-sensitive in CSS?", "No. #2a9d8f and #2A9D8F render identically in every browser. Pigmentfan formats uppercase HEX for crisp monospace legibility."],
      ["How do I check if my HEX color is readable on white?", "Every blade in the 5-blade fan displays its live WCAG 2.1 contrast badge (AAA, AA, or AA Large), and the contrast strip below tests any foreground/background pair."],
    ],
    related: [
      { href: "/rgb-color-picker", label: "RGB Color Picker" },
      { href: "/shades-and-tints", label: "Shades & Tints Studio" },
      { href: "/color-contrast-checker", label: "WCAG Contrast Checker" },
      { href: "/", label: "Full Color Studio" },
    ],
  },
  {
    file: "rgb-color-picker.html",
    route: "/rgb-color-picker",
    title: "RGB Color Picker & HSL / OKLCH Converter | Pigmentfan",
    description: "Adjust exact Red, Green, and Blue (0–255) channel rails with live HEX, HSL, OKLCH, and CMYK conversion. Zero native sliders, 100% browser-side.",
    h1: "RGB Color Picker & Converter",
    sub: "Fine-tune individual Red, Green, and Blue 0–255 channel rails and inspect exact HEX, HSL, OKLCH, and CMYK equivalents in real time.",
    pageMode: "rgb",
    defaultHarmony: "analogous",
    defaultFormat: "RGB",
    defaultColors: "#1D4E89,#00B2CA,#7DCFB6,#FBD1A2,#F79256",
    primaryCta: "Roll palette",
    aeoHeading: "How RGB additive color mixing maps to HEX, HSL, and OKLCH",
    aeoAnswer: "RGB is an additive screen color model where Red, Green, and Blue subpixels each vary from 0 to 255. Setting all three to 0 produces black (#000000), while 255, 255, 255 produces white (#FFFFFF). Pigmentfan provides tactile custom R, G, and B rails with full keyboard arrow support and converts every step live into HEX, HSL, OKLCH, and print CMYK.",
    tableHeaders: ["Channel", "Range", "Zero Value", "Max Value (255)"],
    tableRows: [
      ["Red (R)", "0 – 255", "No red light", "Pure Red <code>rgb(255, 0, 0)</code>"],
      ["Green (G)", "0 – 255", "No green light", "Pure Green <code>rgb(0, 255, 0)</code>"],
      ["Blue (B)", "0 – 255", "No blue light", "Pure Blue <code>rgb(0, 0, 255)</code>"],
    ],
    faqs: [
      ["Can I adjust R, G, and B rails with the keyboard?", "Yes. Tab onto any R, G, or B channel rail and use the Left/Right or Up/Down arrow keys to nudge that channel with precision."],
      ["Can I paste an rgb(...) string directly?", "Yes. Paste strings like rgb(42, 157, 143) into the specimen input box and press Enter to sync all rails, the 2D picker, and the active swatch blade."],
      ["How accurate is the OKLCH conversion?", "Pigmentfan implements the exact CSS Color Module Level 4 sRGB-to-linear-to-LMS-to-OKLab-to-OKLCH matrices, round-tripping 8-bit sRGB channels within ±1 step."],
      ["Why use RGB instead of HEX?", "RGB makes per-channel math and alpha compositing intuitive when working with HTML5 Canvas, WebGL shaders, or CSS rgba()/rgb(r g b / a) syntax."],
    ],
    related: [
      { href: "/hex-color-picker", label: "HEX Color Picker" },
      { href: "/color-wheel", label: "Interactive Color Wheel" },
      { href: "/color-contrast-checker", label: "Contrast Checker" },
      { href: "/", label: "Main Color Studio" },
    ],
  },
  {
    file: "color-contrast-checker.html",
    route: "/color-contrast-checker",
    title: "WCAG 2.1 Color Contrast Checker (AA/AAA) | Pigmentfan",
    description: "Check exact WCAG 2.1 foreground and background color contrast ratios for AA Normal (4.5:1), AAA Normal (7.0:1), and AA Large (3.0:1) accessibility compliance.",
    h1: "WCAG 2.1 Color Contrast Checker",
    sub: "Verify exact relative luminance contrast ratios between foreground ink and background surfaces for AA and AAA accessibility compliance.",
    pageMode: "contrast",
    defaultHarmony: "complementary",
    defaultFormat: "HEX",
    defaultColors: "#171717,#264653,#2A9D8F,#E9C46A,#FAF8F5",
    primaryCta: "Roll palette",
    aeoHeading: "WCAG 2.1 contrast ratio thresholds explained",
    aeoAnswer: "WCAG 2.1 calculates contrast ratio as (L1 + 0.05) / (L2 + 0.05), where L1 and L2 are the linearized sRGB relative luminances of the lighter and darker colors. Normal body text requires at least 4.5:1 for Level AA and 7.0:1 for Level AAA; large text (18pt regular or 14pt bold) and meaningful UI boundaries require at least 3.0:1 for Level AA.",
    tableHeaders: ["WCAG 2.1 Level", "Normal Text (< 18pt)", "Large Text (≥ 18pt / 14pt bold)", "Ratio Range"],
    tableRows: [
      ["Level AA", "≥ 4.5 : 1", "≥ 3.0 : 1", "Legal & product baseline"],
      ["Level AAA", "≥ 7.0 : 1", "≥ 4.5 : 1", "Enhanced reading comfort"],
      ["Fail", "< 4.5 : 1", "< 3.0 : 1", "Darken ink or lighten surface"],
    ],
    faqs: [
      ["How do I swap foreground and background colors?", "Click Swap FG / BG in the WCAG 2.1 Contrast Strip to invert text and background colors instantly without losing your swatch deck."],
      ["Does Pigmentfan use the exact WCAG 2.1 linearization formula?", "Yes. Each 8-bit sRGB channel is linearized using the IEC 61966-2-1 threshold (0.04045) and weighted by 0.2126 R + 0.7152 G + 0.0722 B."],
      ["What counts as large text under WCAG 2.1?", "Text that is at least 18pt (24px) regular weight or at least 14pt (about 18.67px) bold weight qualifies for the 3.0:1 AA Large threshold."],
      ["Why does every blade on the swatch fan show an AA or AAA badge?", "Each blade automatically tests both #171717 charcoal ink and #FFFFFF white ink against its pigment fill so you can see immediately which label ink is most legible."],
    ],
    related: [
      { href: "/", label: "Color Picker" },
      { href: "/hex-color-picker", label: "HEX Picker" },
      { href: "/shades-and-tints", label: "Darken or Lighten Scale" },
      { href: "/color-palette-generator", label: "Palette Generator" },
    ],
  },
  {
    file: "color-wheel.html",
    route: "/color-wheel",
    title: "Interactive Color Wheel & Harmony Finder | Pigmentfan",
    description: "Spin an interactive 360° color wheel to build Analogous, Complementary, Triadic, and Split-Complementary 5-swatch palettes with live HEX, RGB, HSL, and OKLCH.",
    h1: "Interactive Color Wheel",
    sub: "Click or drag anywhere on the 360° hue ring to rotate your 5-blade harmony live across Analogous, Complementary, Triadic, and Split geometries.",
    pageMode: "wheel",
    defaultHarmony: "triadic",
    defaultFormat: "HSL",
    defaultColors: "#2B2D42,#8D99AE,#EDF2F4,#EF233C,#D90429",
    primaryCta: "Roll palette",
    aeoHeading: "How an interactive color wheel builds balanced palettes",
    aeoAnswer: "A digital color wheel arranges all 360 degrees of hue in a continuous circle—from Red (0°) through Green (120°) and Blue (240°) back to Red. By plotting geometric intervals like 180° complements or 120° triads around the ring, Pigmentfan's interactive wheel lets you rotate an entire 5-blade palette with one drag while keeping locked swatches fixed.",
    tableHeaders: ["Angle on Wheel", "Hue Family", "Direct Complement (+180°)"],
    tableRows: [
      ["0°", "Red", "180° Cyan"],
      ["60°", "Yellow", "240° Blue"],
      ["120°", "Green", "300° Magenta"],
      ["210°", "Cobalt Blue", "30° Warm Amber"],
    ],
    faqs: [
      ["How do I rotate a harmony on the color wheel?", "Click or drag anywhere around the colored ring. All unlocked blades in the 5-blade swatch fan rotate together to preserve the selected harmony geometry."],
      ["Which harmony mode works best for UI design?", "Analogous or Split-Complementary palettes usually produce the cleanest UI hierarchies because they pair calm surface tones with one clear accent color."],
      ["What do the 5 dots inside the wheel represent?", "Each dot marks the hue angle and saturation radius of one blade on your 5-blade swatch fan, with the active editing blade highlighted by a larger ring."],
      ["Can I lock one hue on the wheel while rotating others?", "Yes. Click Lock on any blade in the fan deck before dragging the wheel so that swatch stays anchored."],
    ],
    related: [
      { href: "/color-palette-generator", label: "Palette Generator" },
      { href: "/pastel-color-palette", label: "Pastel Palettes" },
      { href: "/gradient-generator", label: "CSS Gradient Studio" },
      { href: "/", label: "2D Color Picker" },
    ],
  },
  {
    file: "gradient-generator.html",
    route: "/gradient-generator",
    title: "CSS Gradient Generator (Linear & Radial) | Pigmentfan",
    description: "Build smooth 2-stop and 3-stop linear and radial CSS gradients from your 5-blade swatch fan. Switch angles, roll harmonies, and copy clean CSS in one click.",
    h1: "CSS Gradient Generator",
    sub: "Preview 2-stop and 3-stop linear or radial gradients powered by your 5-blade swatch fan and copy production-ready CSS with one tap.",
    pageMode: "gradient",
    defaultHarmony: "analogous",
    defaultFormat: "HEX",
    defaultColors: "#1B4332,#2D6A4F,#52B788,#95D5B2,#D8F3DC",
    primaryCta: "Roll palette",
    aeoHeading: "Writing clean linear and radial CSS gradients",
    aeoAnswer: "CSS gradients generate resolution-independent color transitions directly in the browser without downloading image files. Pigmentfan connects your 5-blade swatch fan directly to a live 2-stop or 3-stop gradient stage, letting you toggle 90°, 135°, 180°, or radial geometry, fine-tune stop colors on the 2D picker, and copy valid CSS in one click.",
    tableHeaders: ["Gradient Type", "CSS Syntax", "Common Use"],
    tableRows: [
      ["Horizontal (90°)", "<code>linear-gradient(90deg, c1, c2)</code>", "Progress bars and header accents"],
      ["Diagonal (135°)", "<code>linear-gradient(135deg, c1, c2, c3)</code>", "Hero banners and feature cards"],
      ["Vertical (180°)", "<code>linear-gradient(180deg, c1, c2)</code>", "Subtle section fades and overlays"],
      ["Radial", "<code>radial-gradient(circle at center, c1, c2)</code>", "Spotlight backdrops and depth"],
    ],
    faqs: [
      ["Which blades from the fan deck control the gradient stops?", "In 2-stop mode, blades 01 and 05 set the start and end colors. In 3-stop mode, blades 01, 03, and 05 control 0%, 50%, and 100% stops."],
      ["How do I avoid muddy gray midpoints in a gradient?", "Choose Analogous mode or add a bright intermediate color on blade 03 in 3-stop mode so the transition stays saturated across the middle."],
      ["Is the copied CSS supported in all modern browsers?", "Yes. Standard linear-gradient() and radial-gradient() syntax works across Chrome, Safari, Firefox, and Edge without vendor prefixes."],
      ["Can I also export the underlying colors as Tailwind tokens?", "Yes. Click Copy Tailwind in the export strip to copy all five blade colors as Tailwind v4 @theme variables."],
    ],
    related: [
      { href: "/color-palette-generator", label: "Palette Generator" },
      { href: "/pastel-color-palette", label: "Pastel Gradients" },
      { href: "/color-contrast-checker", label: "Check Text Contrast" },
      { href: "/", label: "Color Picker" },
    ],
  },
  {
    file: "pastel-color-palette.html",
    route: "/pastel-color-palette",
    title: "Pastel Color Palette Generator — 5-Blade | Pigmentfan",
    description: "Generate soft, airy 5-color pastel palettes with high lightness and balanced chroma. Lock favorite pastels, check ink readability, and export CSS, SVG, or PNG.",
    h1: "Pastel Color Palette Generator",
    sub: "Roll soft, airy 5-blade pastel harmonies tuned for 80%–88% lightness, verify dark-ink WCAG legibility, and export CSS, Tailwind, SVG, or PNG.",
    pageMode: "pastel",
    defaultHarmony: "pastel",
    defaultFormat: "HEX",
    defaultColors: "#F7D6E0,#F2E2BA,#D4EFE0,#CBE4F9,#E3D7F7",
    primaryCta: "Roll palette",
    aeoHeading: "What defines a balanced pastel color palette",
    aeoAnswer: "Pastel colors pair high lightness (typically 78%–90% in HSL) with moderate saturation (40%–65%) so surfaces feel calm and sunlit without washing out into plain white. Pigmentfan's Pastel harmony mode spaces five soft pigments around the hue wheel while showing exact dark-ink WCAG contrast badges so headings and buttons remain crisp and accessible.",
    tableHeaders: ["Pastel Parameter", "Typical Range", "Design Role"],
    tableRows: [
      ["Lightness (HSL L)", "78% – 90%", "Soft, airy surface feel"],
      ["Saturation (HSL S)", "40% – 65%", "Clear hue identity without neon glare"],
      ["Recommended Ink", "<code>#171717</code> charcoal", "Delivers 12:1+ AAA contrast on pastels"],
    ],
    faqs: [
      ["Why does white text fail contrast on pastel backgrounds?", "Pastel fills have high relative luminance (often 0.65–0.85), leaving too little luminance difference against pure white (#FFFFFF). Pairing pastels with deep charcoal (#171717) easily passes WCAG AAA."],
      ["Can I mix one deep anchor color into a pastel palette?", "Yes. Click blade 01, darken it on the 2D saturation-brightness canvas, click Lock, and roll again to generate fresh pastels around your dark anchor."],
      ["Can I download a printable swatch sheet of my pastel palette?", "Yes. Click Download PNG for a crisp 1200×630 specimen card or Download SVG for an editable vector strip."],
      ["Are pastel palettes good for presentation slides and branding?", "Yes. Soft pastel surfaces reduce eye strain on large screens while letting dark typography and photography take focus."],
    ],
    related: [
      { href: "/color-palette-generator", label: "All Harmony Modes" },
      { href: "/shades-and-tints", label: "Shades & Tints Ramp" },
      { href: "/color-contrast-checker", label: "WCAG Contrast Checker" },
      { href: "/gradient-generator", label: "Pastel CSS Gradients" },
    ],
  },
  {
    file: "shades-and-tints.html",
    route: "/shades-and-tints",
    title: "Color Shades & Tints Generator (50–900) | Pigmentfan",
    description: "Generate a perceptually uniform 10-step color shades and tints scale (50 to 900) in OKLCH space for Tailwind CSS and design systems. Click any step to copy HEX.",
    h1: "Color Shades & Tints Generator",
    sub: "Turn any base pigment into a clean 10-step 50–900 tint and shade scale in perceptual OKLCH space — click any step to copy its HEX code.",
    pageMode: "scale",
    defaultHarmony: "monochrome",
    defaultFormat: "HEX",
    defaultColors: "#1D3557,#2B5982,#457B9D,#8AB4C9,#D9EBF2",
    primaryCta: "Roll palette",
    aeoHeading: "Tints vs. shades and why OKLCH makes cleaner 50–900 scales",
    aeoAnswer: "A tint lightens a base hue toward white for subtle backgrounds and hover states (steps 50–400), while a shade darkens it toward black for borders, active states, and readable text (steps 600–900). Pigmentfan computes every 50–900 step in perceptual OKLCH space so each jump looks evenly spaced to the human eye and stays vibrant without shifting hue.",
    tableHeaders: ["Scale Steps", "Term", "Typical UI Role"],
    tableRows: [
      ["<code>50 – 100</code>", "Light Tints", "Subtle page sections, callout fills, badge backgrounds"],
      ["<code>200 – 400</code>", "Mid Tints", "Hairline borders, soft accents, secondary fills"],
      ["<code>500</code>", "Base Pigment", "Primary brand swatch and focal highlights"],
      ["<code>600 – 900</code>", "Shades", "Hover states, accessible links, dark headings & ink"],
    ],
    faqs: [
      ["Which scale step is best for accessible text on a white background?", "Steps 700, 800, and 900 typically deliver ≥ 4.5:1 (AA) to ≥ 7.0:1 (AAA) contrast on pure white. Always confirm with the WCAG 2.1 Contrast Strip."],
      ["How do I generate a scale for a specific brand HEX code?", "Paste your brand HEX code into the specimen box on the left and press Enter. All 10 steps from 50 to 900 update immediately."],
      ["Why does OKLCH beat plain HSL for tint and shade ramps?", "In HSL, yellow at 50% lightness looks far brighter than blue at 50% lightness. OKLCH aligns lightness with human perception so step 700 has consistent visual weight across every hue."],
      ["How do I copy a single step from the 50–900 scale?", "Tap or click any cell in the 10-step scale grid to copy its 6-digit HEX code directly to your clipboard."],
    ],
    related: [
      { href: "/hex-color-picker", label: "HEX Color Picker" },
      { href: "/color-contrast-checker", label: "WCAG Contrast Checker" },
      { href: "/color-palette-generator", label: "5-Blade Palette Generator" },
      { href: "/", label: "Full Color Studio" },
    ],
  },
];

const INFO_PAGES = [
  {
    file: "about.html",
    route: "/about",
    title: "About Pigmentfan — Browser Color Studio & WCAG Math",
    description: "Learn how Pigmentfan computes exact HEX, RGB, HSL, OKLCH, CMYK, and WCAG 2.1 contrast ratios 100% locally in your browser with zero uploads or accounts.",
    h1: "About Pigmentfan",
    sub: "A quiet, achromatic, 100% browser-side color studio built for accurate pigment judgment and fast front-end exports.",
    bodyHtml: `
      <section class="read-section">
        <h2>Why we built Pigmentfan</h2>
        <p>Most online color pickers wrap your palette inside loud marketing banners, modal sign-up walls, or colored sidebars that skew how your eyes judge hue and saturation. Pigmentfan uses a strictly neutral warm gallery-limestone table (<code>#EFECE6</code>) and crisp white cardstock blades (<code>#FFFFFF</code>) anchored by a single brushed-brass grommet rivet (<code>#9E6B24</code>), so the only pigments competing for attention are yours.</p>
        <h3>Verified color math &amp; accessibility standards</h3>
        <p>Every conversion in Pigmentfan runs locally in pure JavaScript with zero external API calls:</p>
        <div class="table-wrap">
          <table class="ref-table">
            <thead><tr><th>Standard</th><th>Implementation</th></tr></thead>
            <tbody>
              <tr><td>WCAG 2.1 Contrast</td><td>IEC 61966-2-1 sRGB linearization (threshold <code>0.04045</code>), relative luminance <code>0.2126R + 0.7152G + 0.0722B</code>, ratio <code>(L1 + 0.05) / (L2 + 0.05)</code>.</td></tr>
              <tr><td>CSS Color 4 OKLCH</td><td>Björn Ottosson's exact linear-sRGB → LMS → cube-root → OKLab → polar OKLCH matrices.</td></tr>
              <tr><td>Local Image Extraction</td><td>HTML5 <code>&lt;canvas&gt;</code> pixel sampling with deterministic farthest-point k-means++ seeding and k-means refinement. Zero bytes uploaded.</td></tr>
              <tr><td>Offline PWA</td><td>Self-hosted Syne, Work Sans, and IBM Plex Mono WOFF2 fonts cached locally via Service Worker.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="related-row">
          <a class="btn btn-primary" href="/">Open Color Picker</a>
          <a class="btn" href="/image-color-picker">Try Image Extractor</a>
          <a class="btn" href="/color-contrast-checker">WCAG Contrast Checker</a>
          <a class="btn" href="/privacy">Read Privacy Policy</a>
        </div>
      </section>
    `,
  },
  {
    file: "privacy.html",
    route: "/privacy",
    title: "Privacy Policy — Zero-Upload Local Studio | Pigmentfan",
    description: "Pigmentfan runs 100% locally in your browser. Zero image uploads, zero accounts, zero ad trackers, and zero localStorage writes until you save a palette.",
    h1: "Privacy Policy",
    sub: "Everything you pick, extract, or export on Pigmentfan stays inside your own browser tab.",
    bodyHtml: `
      <section class="read-section">
        <h2>Zero-upload, local-first commitment</h2>
        <p>Pigmentfan is a static, client-side web application. When you open a photo in the <a href="/image-color-picker">Image Color Picker</a>, roll a palette, check WCAG 2.1 contrast, or download a <code>1200×630</code> PNG specimen card, 100% of that processing happens locally inside your browser's memory. No image files, color palettes, or personal data are ever transmitted to our servers.</p>
        <h3>Local browser storage</h3>
        <p>On a fresh visit, Pigmentfan writes <strong>zero</strong> keys to <code>localStorage</code> and sets zero tracking cookies. Only when you explicitly click <strong>Save palette</strong> does Pigmentfan store your bookmarked 5-color decks under the local key <code>pigmentfan_tray_v1</code> so you can reload them on your next visit. You can remove any saved palette at any time with one click.</p>
        <h3>Shareable URL hashes</h3>
        <p>Clicking <strong>Share palette</strong> encodes your five HEX codes and harmony mode into the URL fragment (for example, <code>#s=264653-2a9d8f-e9c46a-f4a261-e76f51~analogous</code>). URL fragments stay client-side and are never sent in HTTP requests.</p>
        <h3>Anonymous page-view analytics</h3>
        <p>We use privacy-focused, cookie-free Vercel Web Analytics solely to measure aggregate page views and keep the site fast. No personal profiles, cross-site ad trackers, or third-party font CDNs are loaded.</p>
        <div class="related-row">
          <a class="btn btn-primary" href="/">Back to Color Studio</a>
          <a class="btn" href="/about">About Pigmentfan</a>
        </div>
      </section>
    `,
  },
];

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function headerHtml(activeRoute) {
  const links = NAV_LINKS.map(
    (l) => `<a class="nav-link" href="${l.href}"${l.href === activeRoute ? ' aria-current="page"' : ""}>${l.label}</a>`
  ).join("");
  return `<a class="skip-link" href="#main-content">Skip to main content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/">${BRAND_SVG}<span>Pigmentfan</span></a>
    <button id="menu-toggle" class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav id="site-nav" class="site-nav" aria-label="Primary" data-open="false">${links}</nav>
  </div>
</header>`;
}

function footerHtml() {
  const links = FOOTER_LINKS.map((l) => `<a href="${l.href}">${l.label}</a>`).join("");
  return `<footer class="site-footer">
  <div class="wrap footer-inner">
    <div><strong>Pigmentfan</strong> — 100% browser-side color studio. Zero uploads, zero sign-up.</div>
    <nav class="footer-links" aria-label="Footer">${links}</nav>
  </div>
</footer>`;
}

function headHtml({ title, description, route, jsonLdList }) {
  const canonical = route === "/" ? `${ORIGIN}/` : `${ORIGIN}${route}`;
  const scripts = jsonLdList
    .map((obj) => `  <script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="google-site-verification" content="${GSC_TOKEN}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Pigmentfan" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${ORIGIN}/og.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${ORIGIN}/og.jpg" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="#171717" />
  <link rel="preload" href="/fonts/syne-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/work-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/assets/styles.css" />
${scripts}
  <script defer src="/_vercel/insights/script.js"></script>
</head>`;
}

function buildModeSpecialHtml(pageMode) {
  if (pageMode === "image") {
    return `<div class="panel">
      <div class="panel-head">
        <h2 class="panel-title">Local Photo &amp; Pixel Loupe</h2>
        <span class="panel-meta">Zero upload · stays on device</span>
      </div>
      <div class="action-row">
        <label class="btn btn-primary file-btn-wrap" for="photo-file-input">
          Upload photo
          <input id="photo-file-input" class="file-input-hidden" type="file" accept="image/*" />
        </label>
        <button id="btn-extract-photo" class="btn" type="button">Extract 5 colors</button>
      </div>
      <div class="photo-stage">
        <canvas id="photo-canvas" class="photo-canvas" width="520" height="260" aria-label="Click any pixel to sample its color"></canvas>
      </div>
      <div id="photo-pixel-readout" class="panel-meta" aria-live="polite">Click anywhere on the sample artwork or upload a photo to pick exact pixel HEX/RGB.</div>
    </div>`;
  }
  if (pageMode === "rgb") {
    return `<div class="panel">
      <div class="panel-head">
        <h2 class="panel-title">RGB Channel Rails</h2>
        <span class="panel-meta">0–255 per channel</span>
      </div>
      <div id="rgb-rails" class="rgb-rails"></div>
    </div>`;
  }
  if (pageMode === "wheel") {
    return `<div class="panel">
      <div class="panel-head">
        <h2 class="panel-title">360° Interactive Color Wheel</h2>
        <span class="panel-meta">Drag ring to rotate harmony</span>
      </div>
      <div class="wheel-stage">
        <canvas id="wheel-canvas" class="wheel-canvas" width="240" height="240" aria-label="Interactive 360 degree hue color wheel"></canvas>
      </div>
    </div>`;
  }
  if (pageMode === "gradient") {
    return `<div class="panel">
      <div class="panel-head">
        <h2 class="panel-title">Live CSS Gradient Stage</h2>
        <span class="panel-meta">Powered by blades 01 · 03 · 05</span>
      </div>
      <div id="gradient-preview-box" class="gradient-preview-box"></div>
      <div class="chip-row">
        <button class="btn btn-chip" type="button" data-grad-dir="90deg" aria-pressed="false">90°</button>
        <button class="btn btn-chip" type="button" data-grad-dir="135deg" aria-pressed="true">135°</button>
        <button class="btn btn-chip" type="button" data-grad-dir="180deg" aria-pressed="false">180°</button>
        <button class="btn btn-chip" type="button" data-grad-dir="radial" aria-pressed="false">Radial</button>
        <button class="btn btn-chip" type="button" data-grad-stops="2" aria-pressed="false">2 stops</button>
        <button class="btn btn-chip" type="button" data-grad-stops="3" aria-pressed="true">3 stops</button>
      </div>
      <div class="action-row">
        <button id="btn-copy-gradient" class="btn btn-primary" type="button">Copy gradient CSS</button>
      </div>
      <pre id="gradient-css-code"></pre>
    </div>`;
  }
  if (pageMode === "scale") {
    return `<div class="panel">
      <div class="panel-head">
        <h2 class="panel-title">10-Step Shades &amp; Tints (50–900)</h2>
        <span class="panel-meta">OKLCH perceptual ramp · click to copy</span>
      </div>
      <div id="scale-grid" class="scale-grid"></div>
    </div>`;
  }
  return "";
}

function buildToolPage(p) {
  const canonical = p.route === "/" ? `${ORIGIN}/` : `${ORIGIN}${p.route}`;
  const jsonLdList = [];
  if (p.route === "/") {
    jsonLdList.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Pigmentfan",
      url: `${ORIGIN}/`,
      description: p.description,
    });
  }
  jsonLdList.push({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: p.h1,
    url: canonical,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: p.description,
  });
  jsonLdList.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: p.route === "/"
      ? [{ "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` }]
      : [
          { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: p.h1, item: canonical },
        ],
  });
  jsonLdList.push({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faqs.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  });

  const tableHead = p.tableHeaders.map((h) => `<th>${h}</th>`).join("");
  const tableBody = p.tableRows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("");
  const faqHtml = p.faqs
    .map(([q, a]) => `<article class="faq-item"><h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p></article>`)
    .join("");
  const relatedHtml = p.related
    .map((r) => `<a class="btn" href="${r.href}">${escapeHtml(r.label)}</a>`)
    .join("");

  const specialPanel = buildModeSpecialHtml(p.pageMode);

  const html = `${headHtml({ title: p.title, description: p.description, route: p.route, jsonLdList })}
<body>
${headerHtml(p.route)}
<main id="main-content" class="site-main">
  <div class="wrap">
    <div class="hero-head">
      <h1>${escapeHtml(p.h1)}</h1>
      <p class="hero-sub">${escapeHtml(p.sub)}</p>
    </div>

    <div id="notice-bar" class="notice-bar" role="status" aria-live="polite" hidden></div>

    <div id="studio-root" class="studio-grid" data-page-mode="${p.pageMode}" data-default-harmony="${p.defaultHarmony}" data-default-format="${p.defaultFormat}" data-default-colors="${p.defaultColors}">
      <div class="studio-left">
        <div class="panel">
          <div class="action-row">
            <button id="btn-roll" class="btn btn-primary" type="button">${escapeHtml(p.primaryCta)}</button>
            <button id="btn-copy-css" class="btn" type="button">Copy CSS</button>
            <button id="btn-download-png" class="btn" type="button">Download PNG</button>
            <button id="btn-share" class="btn" type="button">Share palette</button>
          </div>
          <div id="harmony-row" class="chip-row" aria-label="Harmony mode"></div>
        </div>
        ${specialPanel}
        <div class="panel">
          <div class="picker-stage">
            <div id="sl-canvas-wrap" class="sl-canvas-wrap" role="slider" tabindex="0" aria-label="Saturation and brightness picker" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
              <canvas id="sl-canvas" class="sl-canvas" width="380" height="196"></canvas>
              <span id="picker-reticle" class="picker-reticle"></span>
            </div>
            <div id="hue-rail-wrap" class="hue-rail-wrap" role="slider" tabindex="0" aria-label="Hue spectrum rail" aria-valuemin="0" aria-valuemax="359" aria-valuenow="180">
              <canvas id="hue-canvas" class="hue-canvas" width="380" height="36"></canvas>
              <span id="hue-thumb" class="hue-thumb"></span>
            </div>
          </div>

          <div id="format-row" class="chip-row" aria-label="Specimen format"></div>

          <div class="specimen-input-row">
            <span id="swatch-dot-preview" class="swatch-dot-preview" aria-hidden="true"></span>
            <label class="sr-only" for="specimen-input">Active swatch color value</label>
            <input id="specimen-input" class="specimen-input" type="text" autocomplete="off" spellcheck="false" />
          </div>

          <div id="readout-grid" class="readout-grid" aria-live="polite"></div>
        </div>
      </div>

      <div class="studio-right">
        <section class="fan-deck-shell" aria-label="5-Blade Riveted Swatch Fan Deck">
          <div class="fan-deck-bar">
            <div class="fan-rivet-brand">
              ${RIVET_SVG}
              <div>
                <h2 class="panel-title">5-Blade Swatch Fan Deck</h2>
                <div id="fan-mode-label" class="panel-meta">Analogous · 5 blades</div>
              </div>
            </div>
            <div class="panel-meta">Press Space to roll unlocked</div>
          </div>
          <div id="fan-deck-grid" class="fan-deck-grid"></div>
        </section>

        <section class="panel" aria-label="Live WCAG 2.1 Contrast Strip">
          <div class="panel-head">
            <h2 class="panel-title">Live WCAG 2.1 Contrast</h2>
            <span class="panel-meta"><span id="contrast-fg-label">FG</span> on <span id="contrast-bg-label">BG</span></span>
          </div>
          <div class="contrast-strip">
            <div id="contrast-preview" class="contrast-preview">
              <p class="contrast-sample-lg">Aa Studio Specimen</p>
              <p class="contrast-sample-sm">Normal 16px body copy legibility check against surface.</p>
            </div>
            <button id="btn-swap-contrast" class="btn" type="button">Swap FG / BG</button>
          </div>
          <div class="contrast-metrics">
            <span id="contrast-ratio" class="ratio-pill">12.00:1</span>
            <div id="contrast-badges" class="chip-row" style="margin-bottom:0"></div>
          </div>
        </section>

        <section class="panel" aria-label="Export and Save Swatch Deck">
          <div class="panel-head">
            <h2 class="panel-title">Export &amp; Local Swatch Tray</h2>
            <span class="panel-meta">100% browser-side · zero uploads</span>
          </div>
          <div class="action-row">
            <button id="btn-copy-tailwind" class="btn" type="button">Copy Tailwind</button>
            <button id="btn-download-svg" class="btn" type="button">Download SVG</button>
            <button id="btn-save" class="btn btn-brass" type="button">Save palette</button>
          </div>
          <div id="tray-list" class="tray-list" aria-live="polite"></div>
        </section>
      </div>
    </div>

    <section class="read-section">
      <h2>${escapeHtml(p.aeoHeading)}</h2>
      <p>${escapeHtml(p.aeoAnswer)}</p>
      <div class="table-wrap">
        <table class="ref-table">
          <thead><tr>${tableHead}</tr></thead>
          <tbody>${tableBody}</tbody>
        </table>
      </div>
      <h3>Frequently asked questions</h3>
      <div class="faq-list">${faqHtml}</div>
      <h3>Explore related color tools</h3>
      <div class="related-row">${relatedHtml}</div>
    </section>
  </div>
</main>
${footerHtml()}
<script type="module" src="/src/app.js"></script>
</body>
</html>
`;

  // Ensure ZERO inline style="" attributes in generated HTML (strict CSP style-src 'self')
  const cleanHtml = html.replace(' style="margin-bottom:0"', "");
  writeFileSync(resolve(p.file), cleanHtml, "utf8");
}

function buildInfoPage(p) {
  const canonical = `${ORIGIN}${p.route}`;
  const jsonLdList = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: p.h1, item: canonical },
      ],
    },
  ];
  const html = `${headHtml({ title: p.title, description: p.description, route: p.route, jsonLdList })}
<body>
${headerHtml(p.route)}
<main id="main-content" class="site-main">
  <div class="wrap">
    <div class="hero-head">
      <h1>${escapeHtml(p.h1)}</h1>
      <p class="hero-sub">${escapeHtml(p.sub)}</p>
    </div>
    ${p.bodyHtml}
  </div>
</main>
${footerHtml()}
<script type="module" src="/src/app.js"></script>
</body>
</html>
`;
  writeFileSync(resolve(p.file), html, "utf8");
}

function build404() {
  const html = `${headHtml({
    title: "Page Not Found — Pigmentfan",
    description: "The requested page was not found on Pigmentfan.",
    route: "/404",
    jsonLdList: [],
  })}
<body>
${headerHtml("")}
<main id="main-content" class="site-main">
  <div class="wrap">
    <section class="read-section">
      <h1>Page not found (404)</h1>
      <p>That swatch route does not exist on Pigmentfan. Head back to the 5-blade color studio below.</p>
      <div class="related-row">
        <a class="btn btn-primary" href="/">Open Color Picker</a>
        <a class="btn" href="/color-palette-generator">Palette Generator</a>
        <a class="btn" href="/image-color-picker">Image Color Picker</a>
      </div>
    </section>
  </div>
</main>
${footerHtml()}
<script type="module" src="/src/app.js"></script>
</body>
</html>
`;
  writeFileSync(resolve("404.html"), html, "utf8");
}

function buildSitemap() {
  const allRoutes = [...TOOL_PAGES.map((p) => p.route), ...INFO_PAGES.map((p) => p.route)];
  const urls = allRoutes
    .map((r) => {
      const loc = r === "/" ? `${ORIGIN}/` : `${ORIGIN}${r}`;
      const prio = r === "/" ? "1.0" : r === "/about" || r === "/privacy" ? "0.4" : "0.8";
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <priority>${prio}</priority>\n  </url>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  writeFileSync(resolve("sitemap.xml"), xml, "utf8");
}

for (const p of TOOL_PAGES) {
  if (p.title.length > 60) throw new Error(`Title too long (${p.title.length}): ${p.title}`);
  buildToolPage(p);
}
for (const p of INFO_PAGES) {
  if (p.title.length > 60) throw new Error(`Title too long (${p.title.length}): ${p.title}`);
  buildInfoPage(p);
}
build404();
buildSitemap();

console.log(`Generated ${TOOL_PAGES.length} tool pages, ${INFO_PAGES.length} info pages, 404.html, and sitemap.xml (12 URLs).`);
