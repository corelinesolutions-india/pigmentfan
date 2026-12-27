import assert from "node:assert/strict";
import {
  normalizeHex,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  rgbToHsv,
  hsvToRgb,
  rgbToCmyk,
  cmykToRgb,
  rgbToOklch,
  oklchToRgb,
  relativeLuminance,
  contrastRatio,
  wcagBadges,
  bestInkOn,
  formatColor,
  parseColorInput,
  generateHarmonyPalette,
  generateTintShadeScale,
  extractPaletteFromPixels,
  encodePaletteHash,
  decodePaletteHash,
} from "../src/color.js";
import { buildCssVariables, buildTailwindTheme, buildSwatchSvg } from "../src/card.js";

// 1. HEX / RGB round-trip
assert.equal(normalizeHex("#abc"), "#AABBCC");
assert.equal(normalizeHex("264653"), "#264653");
assert.equal(normalizeHex("not-a-hex"), null);
assert.deepEqual(hexToRgb("#264653"), { r: 38, g: 70, b: 83 });
assert.equal(rgbToHex(38, 70, 83), "#264653");

// 2. HSL / HSV / CMYK / OKLCH conversions
assert.deepEqual(rgbToHsl(255, 0, 0), { h: 0, s: 100, l: 50 });
assert.deepEqual(hslToRgb(0, 100, 50), { r: 255, g: 0, b: 0 });
assert.deepEqual(rgbToHsv(0, 255, 0), { h: 120, s: 100, v: 100 });
assert.deepEqual(hsvToRgb(120, 100, 100), { r: 0, g: 255, b: 0 });
assert.deepEqual(rgbToCmyk(0, 0, 0), { c: 0, m: 0, y: 0, k: 100 });
assert.deepEqual(rgbToCmyk(0, 255, 255), { c: 100, m: 0, y: 0, k: 0 });
assert.deepEqual(cmykToRgb(100, 0, 0, 0), { r: 0, g: 255, b: 255 });

// OKLCH round-trip accuracy within +-1 channel
for (const sample of ["#264653", "#2A9D8F", "#E9C46A", "#F4A261", "#E76F51", "#171717", "#FFFFFF"]) {
  const rgb = hexToRgb(sample);
  const ok = rgbToOklch(rgb.r, rgb.g, rgb.b);
  const back = oklchToRgb(ok.l, ok.c, ok.h);
  assert.ok(Math.abs(back.r - rgb.r) <= 1, `OKLCH r drift for ${sample}`);
  assert.ok(Math.abs(back.g - rgb.g) <= 1, `OKLCH g drift for ${sample}`);
  assert.ok(Math.abs(back.b - rgb.b) <= 1, `OKLCH b drift for ${sample}`);
}

// 3. WCAG 2.1 Relative Luminance & Contrast Ratio
assert.equal(relativeLuminance("#000000"), 0);
assert.equal(relativeLuminance("#FFFFFF"), 1);
assert.equal(Number(contrastRatio("#000000", "#FFFFFF").toFixed(2)), 21.0);
assert.ok(contrastRatio("#171717", "#FFFFFF") > 17.8);
assert.equal(wcagBadges(7.5).label, "AAA");
assert.equal(wcagBadges(5.0).label, "AA");
assert.equal(wcagBadges(3.5).label, "AA Large");
assert.equal(wcagBadges(2.1).label, "Fail");
assert.equal(bestInkOn("#171717").ink, "#FFFFFF");
assert.equal(bestInkOn("#EFECE6").ink, "#171717");

// 4. Format & Parse
assert.equal(parseColorInput("#2a9d8f"), "#2A9D8F");
assert.equal(parseColorInput("rgb(42, 157, 143)"), "#2A9D8F");
assert.equal(parseColorInput("hsl(120, 100%, 50%)"), "#00FF00");
assert.equal(parseColorInput("hsl(173, 58%, 39%)"), "#2A9D90");
assert.equal(parseColorInput("cmyk(100%, 0%, 0%, 0%)"), "#00FFFF");
assert.ok(formatColor("#2A9D8F", "OKLCH").startsWith("oklch("));

// 5. Harmony Palette Rolling with Locked Blades
const seed = ["#112233", "#224466", "#336699", "#4488CC", "#55AAEE"];
const locks = [true, false, true, false, false];
const rolled = generateHarmonyPalette("triadic", 210, seed, locks, () => 0.42);
assert.equal(rolled.length, 5);
assert.equal(rolled[0], "#112233");
assert.equal(rolled[2], "#336699");
assert.notEqual(rolled[1], "#224466");

// 6. Tint/Shade 10-step scale
const scale = generateTintShadeScale("#2A9D8F");
assert.equal(scale.length, 10);
assert.equal(scale[0].step, 50);
assert.equal(scale[9].step, 900);
assert.ok(relativeLuminance(scale[0].hex) > relativeLuminance(scale[9].hex));

// 7. Image Pixel Quantizer (5 distinct synthetic blocks)
const blocks = [
  [20, 40, 80, 255],
  [220, 50, 40, 255],
  [40, 180, 120, 255],
  [240, 200, 70, 255],
  [140, 60, 190, 255],
];
const rgba = new Uint8ClampedArray(500 * 4);
for (let i = 0; i < 500; i++) {
  const b = blocks[i % 5];
  rgba[i * 4] = b[0];
  rgba[i * 4 + 1] = b[1];
  rgba[i * 4 + 2] = b[2];
  rgba[i * 4 + 3] = b[3];
}
const extracted = extractPaletteFromPixels(rgba, 5);
assert.equal(extracted.length, 5);
assert.ok(extracted.includes("#142850"));
assert.ok(extracted.includes("#DC3228"));

// 8. #s= Share Hash encode/decode + damaged fallback
const hash = encodePaletteHash(seed, "complementary");
assert.equal(hash, "#s=112233-224466-336699-4488cc-55aaee~complementary");
const decoded = decodePaletteHash(hash);
assert.equal(decoded.ok, true);
assert.deepEqual(decoded.colors, seed);
assert.equal(decoded.mode, "complementary");
assert.equal(decodePaletteHash("#s=not-valid-hex").ok, false);
assert.equal(decodePaletteHash("#s=not-valid-hex").error, "damaged");
assert.equal(decodePaletteHash("").empty, true);

// 9. CSS, Tailwind, SVG exports
const css = buildCssVariables(seed, "analogous");
assert.ok(css.includes("--swatch-1: #112233;"));
const tw = buildTailwindTheme(seed, "analogous");
assert.ok(tw.includes("--color-swatch-5: #55AAEE;"));
const svg = buildSwatchSvg(seed, "analogous");
assert.ok(svg.startsWith("<svg") && svg.includes("#112233") && svg.includes("#55AAEE"));

console.log("ALL 9 UNIT TEST GROUPS PASSED (100%)");
