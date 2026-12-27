import { createRequire } from "node:module";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("/workspace/site10-research/enc/node_modules/playwright");

const ORIGIN = "https://pigmentfan.vercel.app";
const QA_DIR = "/workspace/tier1-portfolio/visual-qa/self/pigmentfan-v1";
const INDEXNOW_KEY = "f6e27286b141d27359d9509d1b156ad1";
const CHROME = "/opt/google/chrome/chrome";

mkdirSync(QA_DIR, { recursive: true });

const TOOL_ROUTES = [
  "/",
  "/color-palette-generator",
  "/image-color-picker",
  "/hex-color-picker",
  "/rgb-color-picker",
  "/color-contrast-checker",
  "/color-wheel",
  "/gradient-generator",
  "/pastel-color-palette",
  "/shades-and-tints",
];

const INFO_ROUTES = ["/about", "/privacy"];
const ALL_ROUTES = [...TOOL_ROUTES, ...INFO_ROUTES];

// 1. HTTP checks
const httpUrls = [
  ...ALL_ROUTES,
  "/robots.txt",
  "/sitemap.xml",
  "/googled280c06165bba41b.html",
  "/og.jpg",
  "/favicon.svg",
  "/manifest.webmanifest",
  "/sw.js",
  `/${INDEXNOW_KEY}.txt`,
  "/_vercel/insights/script.js",
];

const httpResults = {};
for (const path of httpUrls) {
  const res = await fetch(ORIGIN + path);
  httpResults[path] = res.status;
}
const design404 = (await fetch(ORIGIN + "/DESIGN.md")).status;
const missing404 = (await fetch(ORIGIN + "/no-such-page-404")).status;

const failedHttp = Object.entries(httpResults).filter(([, st]) => st !== 200);
console.log("HTTP_200_CHECK:", failedHttp.length === 0 ? "ALL 21 PASS (200)" : failedHttp);
console.log("HTTP_404_CHECK:", { designMd: design404, missingPage: missing404 });

const browser = await chromium.launch({ executablePath: CHROME });
const errors = { console: [], page: [], network: [], external: [] };

try {
  // 2. Viewport & DOM checks across all 10 tool pages + /about & /privacy at 320
  const ctaTable = [];
  const metaCheck = { titles: new Set(), descs: new Set(), h1s: new Set(), canonicals: new Set(), badJsonLd: [], fakeRatings: 0 };

  for (const route of TOOL_ROUTES) {
    const row = { route };
    for (const vp of [
      { key: "1440", width: 1440, height: 900 },
      { key: "375", width: 375, height: 812 },
      { key: "320", width: 320, height: 640 },
    ]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      page.on("console", (m) => { if (m.type() === "error") errors.console.push(`${route}@${vp.key}: ${m.text()}`); });
      page.on("pageerror", (e) => errors.page.push(`${route}@${vp.key}: ${e.message}`));
      page.on("response", (r) => {
        const u = r.url();
        if (!u.startsWith(ORIGIN) && !u.startsWith("data:") && !u.startsWith("blob:")) {
          errors.external.push(`${route}@${vp.key}: ${u}`);
        }
        if (r.status() >= 400) errors.network.push(`${route}@${vp.key}: ${r.status()} ${u}`);
      });

      await page.goto(ORIGIN + route, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);

      const m = await page.evaluate(() => {
        const vw = window.innerWidth;
        const cta = document.getElementById("btn-roll");
        const ctaBottom = cta ? Math.round(cta.getBoundingClientRect().bottom * 10) / 10 : null;
        const overflowClosed = document.documentElement.scrollWidth > vw;

        // Check chip/action/related buttons maxRight & minHeight
        let maxBtnRight = 0;
        let minTouchH = 999;
        document.querySelectorAll(".action-row .btn, .chip-row .btn, .related-row .btn, .blade-btn, .menu-toggle").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          if (r.right > maxBtnRight) maxBtnRight = r.right;
          if (r.height < minTouchH) minTouchH = r.height;
        });

        // Min rendered font size across visible HTML + SVG text
        let minFont = 999;
        document.querySelectorAll("body *").forEach((el) => {
          if (el.classList.contains("sr-only") || el.classList.contains("skip-link")) return;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") return;
          const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
          if (!hasText) return;
          const fs = parseFloat(style.fontSize);
          if (fs > 0 && fs < minFont) minFont = fs;
        });

        const nativeControls = document.querySelectorAll('select, input[type="range"], input[type="color"]').length;
        const lsCount = window.localStorage.length;

        const title = document.title;
        const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
        const h1 = document.querySelector("h1")?.textContent.trim() || "";
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
        const ldScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => s.textContent);

        return {
          ctaBottom,
          overflowClosed,
          maxBtnRight: Math.round(maxBtnRight * 10) / 10,
          minTouchH: Math.round(minTouchH * 10) / 10,
          minFont: Math.round(minFont * 10) / 10,
          nativeControls,
          lsCount,
          title,
          desc,
          h1,
          canonical,
          ldScripts,
        };
      });

      // Check 320px menu open overflow
      let overflowOpen = false;
      if (vp.key === "320") {
        const toggle = page.locator("#menu-toggle");
        if (await toggle.isVisible()) {
          await toggle.click();
          overflowOpen = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
          await toggle.click();
        }
      }

      row[vp.key] = {
        ctaBottom: m.ctaBottom,
        maxRight: m.maxBtnRight,
        minTouchH: m.minTouchH,
        minFont: m.minFont,
        overflowClosed: m.overflowClosed,
        overflowOpen,
        nativeControls: m.nativeControls,
        lsCount: m.lsCount,
      };

      if (vp.key === "1440") {
        metaCheck.titles.add(m.title);
        metaCheck.descs.add(m.desc);
        metaCheck.h1s.add(m.h1);
        metaCheck.canonicals.add(m.canonical);
        for (const raw of m.ldScripts) {
          try {
            const parsed = JSON.parse(raw);
            if (JSON.stringify(parsed).includes("aggregateRating") || JSON.stringify(parsed).includes('"review"')) {
              metaCheck.fakeRatings++;
            }
          } catch {
            metaCheck.badJsonLd.push(route);
          }
        }
      }

      // Capture screenshots
      if (route === "/" && vp.key === "1440") {
        await page.screenshot({ path: resolve(QA_DIR, "home-1440.png") });
        await page.screenshot({ path: resolve(QA_DIR, "home-1440-full.png"), fullPage: true });
      }
      if (route === "/" && vp.key === "375") {
        await page.screenshot({ path: resolve(QA_DIR, "home-375.png") });
      }
      if (route === "/" && vp.key === "320") {
        await page.screenshot({ path: resolve(QA_DIR, "home-320.png") });
      }
      if (route === "/image-color-picker" && vp.key === "1440") {
        await page.screenshot({ path: resolve(QA_DIR, "image-picker-1440.png") });
      }
      if (route === "/color-contrast-checker" && vp.key === "1440") {
        await page.screenshot({ path: resolve(QA_DIR, "contrast-1440.png") });
      }
      if (route === "/color-wheel" && vp.key === "1440") {
        await page.screenshot({ path: resolve(QA_DIR, "wheel-1440.png") });
      }

      await ctx.close();
    }
    ctaTable.push(row);
  }

  // Check /about and /privacy at 320px (menu closed & open) + meta uniqueness
  const info320 = [];
  for (const route of INFO_ROUTES) {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 640 } });
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") errors.console.push(`${route}@320: ${m.text()}`); });
    page.on("pageerror", (e) => errors.page.push(`${route}@320: ${e.message}`));
    await page.goto(ORIGIN + route, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const closedOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.locator("#menu-toggle").click();
    const openOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const title = await page.title();
    metaCheck.titles.add(title);
    info320.push({ route, closedOverflow, openOverflow, titleLen: title.length });
    await ctx.close();
  }

  // 3. Interactive Functional Tests
  const fnCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const fnPage = await fnCtx.newPage();

  // 3a. Untouched load -> 0 localStorage keys
  await fnPage.goto(ORIGIN + "/", { waitUntil: "networkidle" });
  const untouchedLs = await fnPage.evaluate(() => window.localStorage.length);

  // 3b. Harmony switch + Lock blade 01 + Roll palette
  await fnPage.locator('button[data-harmony="triadic"]').click();
  const blade1Before = await fnPage.locator('.swatch-blade[data-index="0"] .blade-code').textContent();
  await fnPage.locator('.swatch-blade[data-index="0"] button[aria-label*="Lock"]').click();
  await fnPage.locator("#btn-roll").click();
  const blade1After = await fnPage.locator('.swatch-blade[data-index="0"] .blade-code').textContent();
  const lockPreserved = blade1Before === blade1After;

  // 3c. Click 2D SL picker canvas -> active blade changes
  const activeBeforePick = await fnPage.locator('.swatch-blade[data-index="0"] .blade-code').textContent();
  const slBox = await fnPage.locator("#sl-canvas-wrap").boundingBox();
  await fnPage.mouse.click(slBox.x + slBox.width * 0.78, slBox.y + slBox.height * 0.28);
  const activeAfterPick = await fnPage.locator('.swatch-blade[data-index="0"] .blade-code').textContent();
  const pickerWorked = activeBeforePick !== activeAfterPick;

  // 3d. Download SVG + Download 1200x630 PNG specimen card
  const [svgDl] = await Promise.all([
    fnPage.waitForEvent("download"),
    fnPage.locator("#btn-download-svg").click(),
  ]);
  const svgPath = await svgDl.path();
  const svgContent = readFileSync(svgPath, "utf8");
  const allBladeCodes = await fnPage.locator(".swatch-blade .blade-code").allTextContents();
  const svgValid = svgContent.startsWith("<svg") && allBladeCodes.every((c) => svgContent.includes(c));

  const [pngDl] = await Promise.all([
    fnPage.waitForEvent("download"),
    fnPage.locator("#btn-download-png").click(),
  ]);
  const pngTarget = resolve(QA_DIR, "exported-card-1200x630.png");
  await pngDl.saveAs(pngTarget);

  // 3e. Contrast swap test on /color-contrast-checker
  await fnPage.goto(ORIGIN + "/color-contrast-checker", { waitUntil: "networkidle" });
  const fgBefore = await fnPage.locator("#contrast-fg-label").textContent();
  await fnPage.locator("#btn-swap-contrast").click();
  const fgAfter = await fnPage.locator("#contrast-fg-label").textContent();
  const contrastSwapWorked = fgBefore !== fgAfter;

  // 3f. Image color picker: pixel click + real PNG upload
  await fnPage.goto(ORIGIN + "/image-color-picker", { waitUntil: "networkidle" });
  const photoBox = await fnPage.locator("#photo-canvas").boundingBox();
  await fnPage.mouse.click(photoBox.x + photoBox.width * 0.72, photoBox.y + photoBox.height * 0.34);
  const pixelText = await fnPage.locator("#photo-pixel-readout").textContent();
  const pixelPickWorked = pixelText.includes("#E9C46A");

  // Generate a 5-stripe test PNG via canvas in browser and upload it
  const testPngB64 = await fnPage.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 250; c.height = 100;
    const x = c.getContext("2d");
    ["#112233", "#CC3344", "#22AA66", "#EECC33", "#8844CC"].forEach((col, i) => {
      x.fillStyle = col;
      x.fillRect(i * 50, 0, 50, 100);
    });
    return c.toDataURL("image/png").split(",")[1];
  });
  const tmpPng = "/tmp/pigmentfan-test-upload.png";
  writeFileSync(tmpPng, Buffer.from(testPngB64, "base64"));
  await fnPage.locator("#photo-file-input").setInputFiles(tmpPng);
  await fnPage.waitForTimeout(300);
  const extractedCodes = await fnPage.locator(".swatch-blade .blade-code").allTextContents();
  const uploadExtractWorked = extractedCodes.includes("#112233") && extractedCodes.includes("#CC3344");

  // 3g. #s= share link + damaged hash fallback (0 localStorage writes!)
  await fnPage.goto(ORIGIN + "/#s=112233-224466-336699-4488cc-55aaee~complementary", { waitUntil: "networkidle" });
  const sharedCodes = await fnPage.locator(".swatch-blade .blade-code").allTextContents();
  const sharedLs = await fnPage.evaluate(() => window.localStorage.length);
  const shareWorked = sharedCodes[0] === "#112233" && sharedCodes[4] === "#55AAEE" && sharedLs === 0;

  await fnPage.goto(ORIGIN + "/#s=damaged-hash-123", { waitUntil: "networkidle" });
  const damagedNotice = await fnPage.locator("#notice-bar").textContent();
  const damagedWorked = damagedNotice.includes("could not be read");

  await fnCtx.close();

  console.log("=== CTA & 320px TABLE (10 TOOL PAGES) ===");
  for (const r of ctaTable) {
    console.log(
      `${r.route.padEnd(26)} | 1440 CTA=${r["1440"].ctaBottom} | 375 CTA=${r["375"].ctaBottom} | 320 CTA=${r["320"].ctaBottom} maxR=${r["320"].maxRight} minH=${r["320"].minTouchH} minFont=${r["320"].minFont} ovC=${r["320"].overflowClosed} ovO=${r["320"].overflowOpen} nat=${r["320"].nativeControls}`
    );
  }
  console.log("=== INFO PAGES 320px ===", info320);
  console.log("=== META & JSON-LD ===", {
    uniqueTitles: metaCheck.titles.size,
    uniqueDescs: metaCheck.descs.size,
    uniqueH1s: metaCheck.h1s.size,
    uniqueCanonicals: metaCheck.canonicals.size,
    badJsonLd: metaCheck.badJsonLd.length,
    fakeRatings: metaCheck.fakeRatings,
  });
  console.log("=== INTERACTIVE TESTS ===", {
    untouchedLs,
    lockPreserved,
    pickerWorked,
    svgValid,
    contrastSwapWorked,
    pixelPickWorked,
    uploadExtractWorked,
    extractedCodes,
    shareWorked,
    damagedWorked,
  });
  console.log("=== ERRORS ===", {
    console: errors.console.length,
    page: errors.page.length,
    network: errors.network.length,
    external: errors.external.length,
    sample: [...errors.console, ...errors.page, ...errors.network, ...errors.external].slice(0, 5),
  });
} finally {
  await browser.close();
}
