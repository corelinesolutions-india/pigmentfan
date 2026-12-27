import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("/workspace/site10-research/enc/node_modules/playwright");

const syneB64 = readFileSync(resolve("fonts/syne-latin-700-normal.woff2")).toString("base64");
const work400B64 = readFileSync(resolve("fonts/work-sans-latin-400-normal.woff2")).toString("base64");
const work600B64 = readFileSync(resolve("fonts/work-sans-latin-600-normal.woff2")).toString("base64");
const mono600B64 = readFileSync(resolve("fonts/ibm-plex-mono-latin-600-normal.woff2")).toString("base64");

const ogHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
@font-face { font-family: "Syne"; src: url("data:font/woff2;base64,${syneB64}") format("woff2"); font-weight: 700; }
@font-face { font-family: "Work Sans"; src: url("data:font/woff2;base64,${work400B64}") format("woff2"); font-weight: 400; }
@font-face { font-family: "Work Sans"; src: url("data:font/woff2;base64,${work600B64}") format("woff2"); font-weight: 600; }
@font-face { font-family: "IBM Plex Mono"; src: url("data:font/woff2;base64,${mono600B64}") format("woff2"); font-weight: 600; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1200px; height: 630px; background: #EFECE6;
  font-family: "Work Sans", sans-serif; color: #171717;
  display: flex; align-items: center; justify-content: center;
}
.card {
  width: 1128px; height: 558px; background: #FFFFFF;
  border: 2px solid #D6D1C7; border-radius: 24px;
  padding: 40px 44px; display: flex; flex-direction: column; justify-content: space-between;
}
.top { display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 16px; }
.title { font-family: "Syne", sans-serif; font-size: 38px; font-weight: 700; letter-spacing: -0.02em; }
.sub { font-size: 20px; color: #4F4B45; margin-top: 6px; }
.url { font-family: "IBM Plex Mono", monospace; font-size: 16px; color: #4F4B45; }
.fan { display: grid; grid-template-columns: repeat(5, 1fr); gap: 18px; }
.blade { border: 1.5px solid #D6D1C7; border-radius: 14px; overflow: hidden; background: #FFFFFF; }
.fill { height: 210px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; font-family: "IBM Plex Mono", monospace; font-size: 13px; font-weight: 600; }
.foot { padding: 14px; border-top: 1px solid #D6D1C7; }
.hex { font-family: "IBM Plex Mono", monospace; font-size: 20px; font-weight: 600; }
.meta { font-family: "IBM Plex Mono", monospace; font-size: 13px; color: #4F4B45; margin-top: 4px; }
.bottom { display: flex; justify-content: space-between; align-items: center; font-size: 16px; color: #4F4B45; font-weight: 600; }
</style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div class="brand">
        <svg width="46" height="46" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="#9E6B24" stroke="#6E4812" stroke-width="2"/>
          <circle cx="12" cy="12" r="3.5" fill="#EFECE6"/>
        </svg>
        <div>
          <div class="title">Pigmentfan</div>
          <div class="sub">Color Picker, 5-Blade Swatch Fan &amp; Local Image Extractor</div>
        </div>
      </div>
      <div class="url">pigmentfan.vercel.app</div>
    </div>
    <div class="fan">
      <div class="blade"><div class="fill" style="background:#264653;color:#FFFFFF"><span>AAA 9.9:1</span><span>01</span></div><div class="foot"><div class="hex">#264653</div><div class="meta">RGB 38, 70, 83</div></div></div>
      <div class="blade"><div class="fill" style="background:#2A9D8F;color:#171717"><span>AA 5.5:1</span><span>02</span></div><div class="foot"><div class="hex">#2A9D8F</div><div class="meta">RGB 42, 157, 143</div></div></div>
      <div class="blade"><div class="fill" style="background:#E9C46A;color:#171717"><span>AAA 11.4:1</span><span>03</span></div><div class="foot"><div class="hex">#E9C46A</div><div class="meta">RGB 233, 196, 106</div></div></div>
      <div class="blade"><div class="fill" style="background:#F4A261;color:#171717"><span>AAA 8.6:1</span><span>04</span></div><div class="foot"><div class="hex">#F4A261</div><div class="meta">RGB 244, 162, 97</div></div></div>
      <div class="blade"><div class="fill" style="background:#E76F51;color:#171717"><span>AA 5.6:1</span><span>05</span></div><div class="foot"><div class="hex">#E76F51</div><div class="meta">RGB 231, 111, 81</div></div></div>
    </div>
    <div class="bottom">
      <span>HEX · RGB · HSL · OKLCH · CMYK · WCAG 2.1 Contrast</span>
      <span>100% Browser-Side · Zero Uploads</span>
    </div>
  </div>
</body>
</html>`;

const iconSvg = readFileSync(resolve("favicon.svg"), "utf8");

const browser = await chromium.launch({ executablePath: "/opt/google/chrome-157/chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(ogHtml, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve("og.jpg"), type: "jpeg", quality: 92 });

  for (const size of [192, 512]) {
    const p2 = await browser.newPage({ viewport: { width: size, height: size } });
    await p2.setContent(`<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;display:flex">${iconSvg.replace('width="64" height="64"', `width="${size}" height="${size}"`)}</body></html>`);
    await p2.screenshot({ path: resolve(`icon-${size}.png`), type: "png" });
    await p2.close();
  }
} finally {
  await browser.close();
}
console.log("Generated og.jpg (1200x630), icon-192.png, icon-512.png");
