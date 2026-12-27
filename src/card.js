// Pigmentfan — CSS, Tailwind v4, SVG & 1200x630 PNG Specimen Card Exporter
import { bestInkOn, formatColor, HARMONY_MODES, hexToRgb, rgbToOklch } from "./color.js";

export function modeDisplayName(mode) {
  const found = HARMONY_MODES.find((m) => m.id === mode);
  return found ? found.label : "Custom";
}

export function buildCssVariables(colors, mode = "analogous") {
  const lines = [
    `/* Pigmentfan — ${modeDisplayName(mode)} 5-Swatch Palette */`,
    ":root {",
    ...colors.map((hex, i) => `  --swatch-${i + 1}: ${hex}; /* ${formatColor(hex, "OKLCH")} */`),
    "}",
  ];
  return lines.join("\n");
}

export function buildTailwindTheme(colors, mode = "analogous") {
  const lines = [
    `/* Pigmentfan — Tailwind v4 @theme (${modeDisplayName(mode)}) */`,
    "@theme {",
    ...colors.map((hex, i) => `  --color-swatch-${i + 1}: ${hex};`),
    "}",
  ];
  return lines.join("\n");
}

function escapeXml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function buildSwatchSvg(colors, mode = "analogous", title = null) {
  const heading = title || `${modeDisplayName(mode)} Swatch Fan`;
  const width = 1000;
  const height = 320;
  const pad = 28;
  const gap = 14;
  const bladeW = Math.floor((width - pad * 2 - gap * 4) / 5);
  const bladeY = 74;
  const bladeH = 204;

  const blades = colors.map((hex, i) => {
    const x = pad + i * (bladeW + gap);
    const { ink, badge } = bestInkOn(hex);
    const rgb = formatColor(hex, "RGB");
    const hsl = formatColor(hex, "HSL");
    return `  <g>
    <rect x="${x}" y="${bladeY}" width="${bladeW}" height="${bladeH}" rx="12" fill="${hex}" stroke="#D6D1C7" stroke-width="1"/>
    <rect x="${x + 12}" y="${bladeY + 12}" width="64" height="22" rx="11" fill="${ink === "#FFFFFF" ? "rgba(23,23,23,0.42)" : "rgba(255,255,255,0.72)"}"/>
    <text x="${x + 44}" y="${bladeY + 27}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="${ink}">${badge.label}</text>
    <rect x="${x}" y="${bladeY + bladeH - 72}" width="${bladeW}" height="72" rx="0" fill="#FFFFFF"/>
    <line x1="${x}" y1="${bladeY + bladeH - 72}" x2="${x + bladeW}" y2="${bladeY + bladeH - 72}" stroke="#D6D1C7" stroke-width="1"/>
    <text x="${x + 12}" y="${bladeY + bladeH - 48}" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="600" fill="#171717">${hex}</text>
    <text x="${x + 12}" y="${bladeY + bladeH - 29}" font-family="IBM Plex Mono, monospace" font-size="12" fill="#4F4B45">${escapeXml(rgb)}</text>
    <text x="${x + 12}" y="${bladeY + bladeH - 12}" font-family="IBM Plex Mono, monospace" font-size="12" fill="#4F4B45">${escapeXml(hsl)}</text>
  </g>`;
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(heading)}">
  <rect width="${width}" height="${height}" rx="18" fill="#EFECE6"/>
  <circle cx="44" cy="38" r="11" fill="#9E6B24" stroke="#6E4812" stroke-width="2"/>
  <circle cx="44" cy="38" r="4" fill="#EFECE6"/>
  <text x="66" y="44" font-family="Syne, Work Sans, sans-serif" font-size="20" font-weight="700" fill="#171717">${escapeXml(heading)}</text>
  <text x="${width - pad}" y="43" text-anchor="end" font-family="Work Sans, sans-serif" font-size="13" font-weight="500" fill="#4F4B45">pigmentfan.vercel.app</text>
${blades}
  <text x="${pad}" y="302" font-family="Work Sans, sans-serif" font-size="12" fill="#4F4B45">100% browser-side color studio · HEX, RGB, HSL, OKLCH &amp; WCAG 2.1</text>
</svg>`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderSpecimenPngCanvas(canvas, colors, mode = "analogous", dynamicTitle = null) {
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Studio table backdrop
  ctx.fillStyle = "#EFECE6";
  ctx.fillRect(0, 0, W, H);

  // Cardstock studio frame
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#D6D1C7";
  ctx.lineWidth = 2;
  roundRect(ctx, 36, 32, W - 72, H - 64, 22);
  ctx.fill();
  ctx.stroke();

  // Brushed-brass rivet mark
  const rx = 82;
  const ry = 84;
  ctx.beginPath();
  ctx.arc(rx, ry, 17, 0, Math.PI * 2);
  ctx.fillStyle = "#9E6B24";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#6E4812";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rx, ry, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#EFECE6";
  ctx.fill();

  // Dynamic heading reflecting active palette/mode
  const heading = dynamicTitle || `${modeDisplayName(mode)} Swatch Fan`;
  ctx.fillStyle = "#171717";
  ctx.font = '700 30px "Syne", "Work Sans", sans-serif';
  ctx.textBaseline = "middle";
  ctx.fillText(heading, 114, 80);

  ctx.fillStyle = "#4F4B45";
  ctx.font = '500 16px "Work Sans", sans-serif';
  ctx.fillText("5-Blade Specimen Card · HEX · RGB · OKLCH · WCAG 2.1", 114, 110);

  ctx.textAlign = "right";
  ctx.fillStyle = "#171717";
  ctx.font = '700 18px "Syne", "Work Sans", sans-serif';
  ctx.fillText("Pigmentfan", W - 72, 80);
  ctx.fillStyle = "#4F4B45";
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText("pigmentfan.vercel.app", W - 72, 106);
  ctx.textAlign = "left";

  // 5 Swatch Blades
  const padX = 68;
  const gap = 18;
  const bladeW = Math.floor((W - padX * 2 - gap * 4) / 5);
  const bladeY = 148;
  const bladeH = 382;
  const fillH = 232;

  colors.slice(0, 5).forEach((hex, idx) => {
    const x = padX + idx * (bladeW + gap);
    const { ink, ratio, badge } = bestInkOn(hex);
    const { r, g, b } = hexToRgb(hex);
    const ok = rgbToOklch(r, g, b);

    // Cardstock blade container
    ctx.save();
    roundRect(ctx, x, bladeY, bladeW, bladeH, 14);
    ctx.clip();

    // Pigment fill
    ctx.fillStyle = hex;
    ctx.fillRect(x, bladeY, bladeW, fillH);

    // Specimen white footer
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, bladeY + fillH, bladeW, bladeH - fillH);

    // Blade index & WCAG pill on pigment
    ctx.fillStyle = ink === "#FFFFFF" ? "rgba(23,23,23,0.45)" : "rgba(255,255,255,0.78)";
    roundRect(ctx, x + 14, bladeY + 14, 102, 28, 14);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(`${badge.label} ${ratio.toFixed(1)}:1`, x + 24, bladeY + 29);

    // Swatch number
    ctx.fillStyle = ink;
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}`, x + 16, bladeY + fillH - 22);

    // Divider line
    ctx.strokeStyle = "#D6D1C7";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, bladeY + fillH);
    ctx.lineTo(x + bladeW, bladeY + fillH);
    ctx.stroke();

    // Specimen codes (>= 13px)
    ctx.fillStyle = "#171717";
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    ctx.fillText(hex, x + 14, bladeY + fillH + 34);

    ctx.fillStyle = "#4F4B45";
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(`RGB ${r}, ${g}, ${b}`, x + 14, bladeY + fillH + 66);
    ctx.fillText(`OKLCH ${(ok.l * 100).toFixed(0)}% ${ok.c.toFixed(2)} ${Math.round(ok.h)}`, x + 14, bladeY + fillH + 92);
    ctx.fillText(`Best ink: ${ink === "#FFFFFF" ? "White" : "Charcoal"}`, x + 14, bladeY + fillH + 118);

    ctx.restore();

    // Blade border
    ctx.strokeStyle = "#D6D1C7";
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, bladeY, bladeW, bladeH, 14);
    ctx.stroke();
  });

  // Footer strip
  ctx.fillStyle = "#4F4B45";
  ctx.font = '500 14px "Work Sans", sans-serif';
  ctx.fillText("100% browser-side color studio · Zero uploads · Free CSS, Tailwind v4, SVG & PNG export", padX, H - 56);
}
