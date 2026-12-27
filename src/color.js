// Pigmentfan — 100% browser-side color math, WCAG 2.1, harmony & quantization engine

export const HARMONY_MODES = [
  { id: "analogous", label: "Analogous" },
  { id: "complementary", label: "Complementary" },
  { id: "triadic", label: "Triadic" },
  { id: "split", label: "Split" },
  { id: "monochrome", label: "Monochrome" },
  { id: "earthy", label: "Earthy" },
  { id: "pastel", label: "Pastel" },
];

export const FORMAT_MODES = ["HEX", "RGB", "HSL", "OKLCH", "CMYK"];

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function normalizeHex(input) {
  if (typeof input !== "string") return null;
  const s = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(s)) {
    return "#" + s.split("").map((ch) => ch + ch).join("").toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(s)) {
    return "#" + s.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex) {
  const n = normalizeHex(hex);
  if (!n) return { r: 0, g: 0, b: 0 };
  const int = parseInt(n.slice(1), 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

export function rgbToHex(r, g, b) {
  const toByte = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return ("#" + toByte(r) + toByte(g) + toByte(b)).toUpperCase();
}

export function rgbToHsl(r, g, b) {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h, s, l) {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function rgbToHsv(r, g, b) {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    v: Math.round(max * 100),
  };
}

export function hsvToRgb(h, s, v) {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = vn - c;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function rgbToCmyk(r, g, b) {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = (1 - rn - k) / (1 - k);
  const m = (1 - gn - k) / (1 - k);
  const y = (1 - bn - k) / (1 - k);
  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function cmykToRgb(c, m, y, k) {
  const cn = clamp(c, 0, 100) / 100;
  const mn = clamp(m, 0, 100) / 100;
  const yn = clamp(y, 0, 100) / 100;
  const kn = clamp(k, 0, 100) / 100;
  return {
    r: Math.round(255 * (1 - cn) * (1 - kn)),
    g: Math.round(255 * (1 - mn) * (1 - kn)),
    b: Math.round(255 * (1 - yn) * (1 - kn)),
  };
}

function srgbToLinear(c8) {
  const v = clamp(c8, 0, 255) / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(lin) {
  const v = clamp(lin, 0, 1);
  const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.round(clamp(s, 0, 1) * 255);
}

export function rgbToOklch(r, g, b) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

  const C = Math.sqrt(A * A + B * B);
  let H = Math.atan2(B, A) * (180 / Math.PI);
  if (H < 0) H += 360;
  if (C < 1e-4) H = 0;

  return {
    l: Number(clamp(L, 0, 1).toFixed(3)),
    c: Number(Math.max(0, C).toFixed(3)),
    h: Number((H % 360).toFixed(1)),
  };
}

export function oklchToRgb(L, C, H) {
  const rad = (((H % 360) + 360) % 360) * (Math.PI / 180);
  const a = Math.max(0, C) * Math.cos(rad);
  const b = Math.max(0, C) * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  return {
    r: linearToSrgb(lr),
    g: linearToSrgb(lg),
    b: linearToSrgb(lb),
  };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function wcagBadges(ratio) {
  const r = Number(ratio);
  const aaLarge = r >= 3.0;
  const aaNormal = r >= 4.5;
  const aaaLarge = r >= 4.5;
  const aaaNormal = r >= 7.0;
  const label = aaaNormal ? "AAA" : aaNormal ? "AA" : aaLarge ? "AA Large" : "Fail";
  return { ratio: r, aaLarge, aaNormal, aaaLarge, aaaNormal, label };
}

export function bestInkOn(hex) {
  const darkInk = "#171717";
  const lightInk = "#FFFFFF";
  const rDark = contrastRatio(hex, darkInk);
  const rLight = contrastRatio(hex, lightInk);
  const ink = rDark >= rLight ? darkInk : lightInk;
  const ratio = Math.max(rDark, rLight);
  return { ink, ratio, badge: wcagBadges(ratio) };
}

export function formatColor(hex, fmt = "HEX") {
  const n = normalizeHex(hex) || "#171717";
  const { r, g, b } = hexToRgb(n);
  if (fmt === "RGB") return `rgb(${r}, ${g}, ${b})`;
  if (fmt === "HSL") {
    const { h, s, l } = rgbToHsl(r, g, b);
    return `hsl(${h}, ${s}%, ${l}%)`;
  }
  if (fmt === "OKLCH") {
    const { l, c, h } = rgbToOklch(r, g, b);
    return `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${Math.round(h)})`;
  }
  if (fmt === "CMYK") {
    const { c, m, y, k } = rgbToCmyk(r, g, b);
    return `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`;
  }
  return n;
}

export function parseColorInput(input) {
  if (typeof input !== "string") return null;
  const s = input.trim();
  const asHex = normalizeHex(s);
  if (asHex) return asHex;

  const rgbM = s.match(/^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/i);
  if (rgbM) {
    return rgbToHex(Number(rgbM[1]), Number(rgbM[2]), Number(rgbM[3]));
  }

  const hslM = s.match(/^hsla?\(\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)%?\s*[,\s]\s*(\d+(?:\.\d+)?)%?/i);
  if (hslM) {
    const { r, g, b } = hslToRgb(Number(hslM[1]), Number(hslM[2]), Number(hslM[3]));
    return rgbToHex(r, g, b);
  }

  const cmykM = s.match(/^cmyk\(\s*(\d+(?:\.\d+)?)%?\s*[,\s]\s*(\d+(?:\.\d+)?)%?\s*[,\s]\s*(\d+(?:\.\d+)?)%?\s*[,\s]\s*(\d+(?:\.\d+)?)%?/i);
  if (cmykM) {
    const { r, g, b } = cmykToRgb(Number(cmykM[1]), Number(cmykM[2]), Number(cmykM[3]), Number(cmykM[4]));
    return rgbToHex(r, g, b);
  }

  const okM = s.match(/^oklch\(\s*(\d+(?:\.\d+)?)(%?)\s+(\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/i);
  if (okM) {
    const L = okM[2] === "%" ? Number(okM[1]) / 100 : Number(okM[1]);
    const { r, g, b } = oklchToRgb(clamp(L, 0, 1), Number(okM[3]), Number(okM[4]));
    return rgbToHex(r, g, b);
  }

  return null;
}

function hslHex(h, s, l) {
  const { r, g, b } = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

export function generateHarmonyPalette(mode = "analogous", baseHue = null, currentColors = [], locks = [], rng = Math.random) {
  const lockedIdx = locks.findIndex(Boolean);
  let anchorHue;
  if (baseHue !== null && Number.isFinite(baseHue)) {
    anchorHue = ((baseHue % 360) + 360) % 360;
  } else if (lockedIdx >= 0 && currentColors[lockedIdx]) {
    const { r, g, b } = hexToRgb(currentColors[lockedIdx]);
    anchorHue = rgbToHsl(r, g, b).h;
  } else {
    anchorHue = Math.floor(rng() * 360);
  }

  const jitter = (span) => (rng() - 0.5) * span;
  let specs;

  switch (mode) {
    case "complementary": {
      const comp = (anchorHue + 180) % 360;
      specs = [
        [anchorHue, 58 + jitter(14), 24 + jitter(6)],
        [anchorHue + jitter(8), 64 + jitter(12), 44 + jitter(8)],
        [anchorHue + jitter(10), 42 + jitter(10), 76 + jitter(8)],
        [comp + jitter(8), 62 + jitter(14), 56 + jitter(8)],
        [comp, 68 + jitter(12), 34 + jitter(8)],
      ];
      break;
    }
    case "triadic": {
      const h2 = (anchorHue + 120) % 360;
      const h3 = (anchorHue + 240) % 360;
      specs = [
        [anchorHue, 56 + jitter(12), 26 + jitter(6)],
        [anchorHue + jitter(8), 62 + jitter(12), 48 + jitter(8)],
        [h2 + jitter(8), 58 + jitter(12), 46 + jitter(8)],
        [h2 + jitter(10), 50 + jitter(12), 74 + jitter(8)],
        [h3 + jitter(8), 60 + jitter(12), 40 + jitter(8)],
      ];
      break;
    }
    case "split": {
      const s1 = (anchorHue + 150) % 360;
      const s2 = (anchorHue + 210) % 360;
      specs = [
        [anchorHue, 60 + jitter(12), 24 + jitter(6)],
        [anchorHue + jitter(8), 58 + jitter(12), 46 + jitter(8)],
        [anchorHue + jitter(10), 34 + jitter(10), 82 + jitter(6)],
        [s1 + jitter(8), 62 + jitter(12), 48 + jitter(8)],
        [s2 + jitter(8), 60 + jitter(12), 38 + jitter(8)],
      ];
      break;
    }
    case "monochrome": {
      const sat = 46 + jitter(24);
      specs = [
        [anchorHue, sat + 8, 16 + jitter(4)],
        [anchorHue, sat + 4, 32 + jitter(5)],
        [anchorHue, sat, 48 + jitter(5)],
        [anchorHue, Math.max(18, sat - 8), 68 + jitter(5)],
        [anchorHue, Math.max(14, sat - 14), 86 + jitter(4)],
      ];
      break;
    }
    case "earthy": {
      const earthHues = [18, 32, 46, 92, 152];
      const shift = Math.floor(rng() * 36) - 18;
      specs = [
        [earthHues[0] + shift, 44 + jitter(12), 26 + jitter(6)],
        [earthHues[1] + shift, 48 + jitter(12), 42 + jitter(6)],
        [earthHues[2] + shift, 46 + jitter(12), 62 + jitter(6)],
        [earthHues[3] + shift, 28 + jitter(10), 48 + jitter(6)],
        [earthHues[4] + shift, 26 + jitter(10), 30 + jitter(6)],
      ];
      break;
    }
    case "pastel": {
      specs = [
        [anchorHue, 54 + jitter(14), 84 + jitter(6)],
        [anchorHue + 34, 52 + jitter(14), 82 + jitter(6)],
        [anchorHue + 72, 48 + jitter(14), 85 + jitter(6)],
        [anchorHue + 148, 50 + jitter(14), 82 + jitter(6)],
        [anchorHue + 210, 52 + jitter(14), 80 + jitter(6)],
      ];
      break;
    }
    case "analogous":
    default: {
      specs = [
        [anchorHue - 34, 54 + jitter(14), 26 + jitter(6)],
        [anchorHue - 16, 60 + jitter(14), 42 + jitter(6)],
        [anchorHue, 64 + jitter(14), 56 + jitter(6)],
        [anchorHue + 18, 58 + jitter(14), 68 + jitter(6)],
        [anchorHue + 36, 48 + jitter(14), 82 + jitter(6)],
      ];
      break;
    }
  }

  return specs.map(([h, s, l], i) => {
    if (locks[i] && normalizeHex(currentColors[i])) {
      return normalizeHex(currentColors[i]);
    }
    return hslHex(h, clamp(s, 10, 92), clamp(l, 12, 92));
  });
}

export function generateTintShadeScale(hex) {
  const n = normalizeHex(hex) || "#2A6F68";
  const { r, g, b } = hexToRgb(n);
  const { l, c, h } = rgbToOklch(r, g, b);
  const steps = [
    { step: 50, targetL: 0.96, cScale: 0.25 },
    { step: 100, targetL: 0.91, cScale: 0.42 },
    { step: 200, targetL: 0.83, cScale: 0.62 },
    { step: 300, targetL: 0.74, cScale: 0.80 },
    { step: 400, targetL: 0.64, cScale: 0.94 },
    { step: 500, targetL: clamp(l, 0.46, 0.62), cScale: 1.0 },
    { step: 600, targetL: 0.47, cScale: 0.96 },
    { step: 700, targetL: 0.38, cScale: 0.86 },
    { step: 800, targetL: 0.29, cScale: 0.72 },
    { step: 900, targetL: 0.21, cScale: 0.56 },
  ];
  return steps.map(({ step, targetL, cScale }) => {
    const rgb = oklchToRgb(targetL, c * cScale, h);
    const outHex = rgbToHex(rgb.r, rgb.g, rgb.b);
    return { step, hex: outHex, ink: bestInkOn(outHex).ink };
  });
}

// Fast deterministic farthest-point (k-means++) + k-means quantization for local image color extraction
export function extractPaletteFromPixels(rgba, count = 5) {
  const pixels = [];
  const totalPixels = Math.floor(rgba.length / 4);
  const stride = Math.max(1, Math.floor(totalPixels / 4000));
  for (let i = 0; i < totalPixels; i += stride) {
    const off = i * 4;
    if (rgba[off + 3] < 128) continue;
    pixels.push([rgba[off], rgba[off + 1], rgba[off + 2]]);
  }
  if (pixels.length === 0) {
    return ["#264653", "#2A9D8F", "#E9C46A", "#F4A261", "#E76F51"].slice(0, count);
  }

  // Deterministic farthest-point seeding (guarantees well-separated dominant clusters)
  const centroids = [[...pixels[0]]];
  while (centroids.length < count) {
    let bestPixel = null;
    let bestDist = -1;
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let minD = Infinity;
      for (let k = 0; k < centroids.length; k++) {
        const c = centroids[k];
        const dr = p[0] - c[0];
        const dg = p[1] - c[1];
        const db = p[2] - c[2];
        const d = dr * dr + dg * dg + db * db;
        if (d < minD) minD = d;
      }
      if (minD > bestDist) {
        bestDist = minD;
        bestPixel = p;
      }
    }
    if (!bestPixel || bestDist === 0) break;
    centroids.push([...bestPixel]);
  }

  // 6 iterations of k-means refinement
  for (let iter = 0; iter < 6; iter++) {
    const sums = centroids.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let near = 0;
      let minD = Infinity;
      for (let k = 0; k < centroids.length; k++) {
        const c = centroids[k];
        const dr = p[0] - c[0];
        const dg = p[1] - c[1];
        const db = p[2] - c[2];
        const d = dr * dr + dg * dg + db * db;
        if (d < minD) {
          minD = d;
          near = k;
        }
      }
      sums[near][0] += p[0];
      sums[near][1] += p[1];
      sums[near][2] += p[2];
      sums[near][3] += 1;
    }
    for (let k = 0; k < centroids.length; k++) {
      if (sums[k][3] > 0) {
        centroids[k] = [
          sums[k][0] / sums[k][3],
          sums[k][1] / sums[k][3],
          sums[k][2] / sums[k][3],
        ];
      }
    }
  }

  const hexes = [];
  for (const c of centroids) {
    const h = rgbToHex(c[0], c[1], c[2]);
    if (!hexes.includes(h)) hexes.push(h);
  }
  while (hexes.length < count) {
    const base = hexToRgb(hexes[hexes.length - 1] || "#264653");
    const hsl = rgbToHsl(base.r, base.g, base.b);
    const next = hslHex((hsl.h + 36 * hexes.length) % 360, clamp(hsl.s, 25, 70), clamp(25 + hexes.length * 14, 18, 86));
    hexes.push(next);
  }
  return hexes.slice(0, count).sort((a, b) => relativeLuminance(a) - relativeLuminance(b));
}

;

export function encodePaletteHash(colors, mode = "analogous") {
  const clean = colors.slice(0, 5).map((c) => (normalizeHex(c) || "#171717").slice(1).toLowerCase());
  const validMode = HARMONY_MODES.some((m) => m.id === mode) ? mode : "analogous";
  return `#s=${clean.join("-")}~${validMode}`;
}

export function decodePaletteHash(hash) {
  if (typeof hash !== "string" || !hash.startsWith("#s=")) {
    return { ok: false, empty: true };
  }
  const raw = hash.slice(3).trim();
  if (!raw) return { ok: false, error: "damaged" };
  const parts = raw.split("~");
  const hexParts = parts[0].split("-");
  if (hexParts.length !== 5) return { ok: false, error: "damaged" };
  const colors = [];
  for (const part of hexParts) {
    if (!/^[0-9a-fA-F]{6}$/.test(part)) return { ok: false, error: "damaged" };
    colors.push("#" + part.toUpperCase());
  }
  const modeRaw = (parts[1] || "analogous").toLowerCase();
  const mode = HARMONY_MODES.some((m) => m.id === modeRaw) ? modeRaw : "analogous";
  return { ok: true, colors, mode };
}
