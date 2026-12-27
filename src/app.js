// Pigmentfan — Interactive Color Studio Controller (Zero Native Controls, Zero Auto-Storage)
import {
  HARMONY_MODES,
  FORMAT_MODES,
  clamp,
  hexToRgb,
  rgbToHex,
  rgbToHsv,
  hsvToRgb,
  rgbToHsl,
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
} from "./color.js";
import {
  modeDisplayName,
  buildCssVariables,
  buildTailwindTheme,
  buildSwatchSvg,
  renderSpecimenPngCanvas,
} from "./card.js";

const TRAY_KEY = "pigmentfan_tray_v1";

// Mobile menu toggle (all pages including /about and /privacy)
const menuToggle = document.getElementById("menu-toggle");
const siteNav = document.getElementById("site-nav");
if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const open = siteNav.getAttribute("data-open") === "true";
    siteNav.setAttribute("data-open", open ? "false" : "true");
    menuToggle.setAttribute("aria-expanded", open ? "false" : "true");
  });
}

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

const root = document.getElementById("studio-root");
if (root) {
  initStudio(root);
}

function initStudio(rootEl) {
  const pageMode = rootEl.dataset.pageMode || "picker";
  const defaultHarmony = rootEl.dataset.defaultHarmony || "analogous";
  const defaultColors = (rootEl.dataset.defaultColors || "#264653,#2A9D8F,#E9C46A,#F4A261,#E76F51")
    .split(",")
    .map((s) => s.trim().toUpperCase());

  const state = {
    pageMode,
    harmony: defaultHarmony,
    format: rootEl.dataset.defaultFormat || "HEX",
    colors: [...defaultColors],
    locks: [false, false, false, false, false],
    activeIdx: 0,
    fgIdx: 0,
    bgIdx: 4,
    gradDir: "135deg",
    gradStops: 3,
    sourceLabel: null,
  };

  const noticeEl = document.getElementById("notice-bar");
  const showNotice = (msg, tone = "info") => {
    if (!noticeEl) return;
    noticeEl.textContent = msg;
    noticeEl.dataset.tone = tone;
    noticeEl.hidden = false;
  };

  // Parse #s= hash on load and hashchange (without writing to localStorage)
  function applyHashIfPresent(shouldRender = false) {
    if (window.location.hash && window.location.hash.startsWith("#s=")) {
      const parsed = decodePaletteHash(window.location.hash);
      if (parsed.ok) {
        state.colors = parsed.colors;
        state.harmony = parsed.mode;
        showNotice("Loaded shared 5-blade palette from link.", "info");
        if (shouldRender) renderAll();
      } else if (parsed.error === "damaged") {
        showNotice("That shared palette link could not be read — left as default.", "warn");
      }
    }
  }
  applyHashIfPresent(false);
  window.addEventListener("hashchange", () => applyHashIfPresent(true));

  // DOM references
  const fanGrid = document.getElementById("fan-deck-grid");
  const fanModeLabel = document.getElementById("fan-mode-label");
  const harmonyRow = document.getElementById("harmony-row");
  const formatRow = document.getElementById("format-row");
  const slWrap = document.getElementById("sl-canvas-wrap");
  const slCanvas = document.getElementById("sl-canvas");
  const slReticle = document.getElementById("picker-reticle");
  const hueWrap = document.getElementById("hue-rail-wrap");
  const hueCanvas = document.getElementById("hue-canvas");
  const hueThumb = document.getElementById("hue-thumb");
  const specInput = document.getElementById("specimen-input");
  const specDot = document.getElementById("swatch-dot-preview");
  const readoutGrid = document.getElementById("readout-grid");
  const contrastPreview = document.getElementById("contrast-preview");
  const contrastRatioEl = document.getElementById("contrast-ratio");
  const contrastBadgesEl = document.getElementById("contrast-badges");
  const contrastFgLabel = document.getElementById("contrast-fg-label");
  const contrastBgLabel = document.getElementById("contrast-bg-label");
  const trayList = document.getElementById("tray-list");
  const photoCanvas = document.getElementById("photo-canvas");
  const photoInput = document.getElementById("photo-file-input");
  const photoReadout = document.getElementById("photo-pixel-readout");
  const rgbRailsEl = document.getElementById("rgb-rails");
  const wheelCanvas = document.getElementById("wheel-canvas");
  const gradBox = document.getElementById("gradient-preview-box");
  const gradCode = document.getElementById("gradient-css-code");
  const scaleGrid = document.getElementById("scale-grid");

  // Helper: copy text with visual button feedback
  async function copyText(text, btn, doneLabel = "Copied") {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
    } catch {
      // Fallback silent
    }
    if (btn) {
      const orig = btn.dataset.origLabel || btn.textContent;
      btn.dataset.origLabel = orig;
      btn.textContent = doneLabel;
      setTimeout(() => {
        btn.textContent = orig;
      }, 1300);
    }
  }

  function currentPngHeading() {
    if (state.sourceLabel) return state.sourceLabel;
    if (state.pageMode === "image") return "Extracted Image Palette";
    if (state.pageMode === "contrast") return "WCAG 2.1 Contrast Palette";
    if (state.pageMode === "gradient") return "CSS Gradient Swatch Fan";
    if (state.pageMode === "scale") return "Shades & Tints Swatch Fan";
    return `${modeDisplayName(state.harmony)} Swatch Fan`;
  }

  // Render Harmony Chips
  function renderHarmonyChips() {
    if (!harmonyRow) return;
    harmonyRow.innerHTML = "";
    for (const m of HARMONY_MODES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-chip";
      btn.textContent = m.label;
      btn.setAttribute("aria-pressed", String(state.harmony === m.id));
      btn.dataset.harmony = m.id;
      btn.addEventListener("click", () => {
        state.harmony = m.id;
        state.sourceLabel = null;
        const activeRgb = hexToRgb(state.colors[state.activeIdx]);
        const anchorH = rgbToHsl(activeRgb.r, activeRgb.g, activeRgb.b).h;
        state.colors = generateHarmonyPalette(state.harmony, anchorH, state.colors, state.locks);
        renderAll();
      });
      harmonyRow.appendChild(btn);
    }
  }

  // Render Format Tabs
  function renderFormatTabs() {
    if (!formatRow) return;
    formatRow.innerHTML = "";
    for (const fmt of FORMAT_MODES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-chip";
      btn.textContent = fmt;
      btn.setAttribute("aria-pressed", String(state.format === fmt));
      btn.dataset.format = fmt;
      btn.addEventListener("click", () => {
        state.format = fmt;
        renderAll();
      });
      formatRow.appendChild(btn);
    }
  }

  // Render 5-Blade Riveted Swatch Fan Deck
  function renderFanDeck() {
    if (!fanGrid) return;
    if (fanModeLabel) {
      fanModeLabel.textContent = `${modeDisplayName(state.harmony)} · 5 blades`;
    }
    fanGrid.innerHTML = "";
    state.colors.forEach((hex, idx) => {
      const { ink, ratio, badge } = bestInkOn(hex);
      const locked = state.locks[idx];
      const active = state.activeIdx === idx;
      const blade = document.createElement("article");
      blade.className = "swatch-blade";
      blade.dataset.active = String(active);
      blade.dataset.index = String(idx);

      const pigBtn = document.createElement("button");
      pigBtn.type = "button";
      pigBtn.className = "blade-pigment";
      pigBtn.style.background = hex;
      pigBtn.style.color = ink;
      pigBtn.setAttribute("aria-label", `Select swatch ${idx + 1}: ${hex}`);
      pigBtn.setAttribute("aria-pressed", String(active));

      const pillBg = ink === "#FFFFFF" ? "rgba(23,23,23,0.42)" : "rgba(255,255,255,0.78)";
      const topSpan = document.createElement("span");
      topSpan.className = "blade-top";
      const wcagSpan = document.createElement("span");
      wcagSpan.className = "blade-wcag";
      wcagSpan.style.background = pillBg;
      wcagSpan.style.color = ink;
      wcagSpan.textContent = `${badge.label} ${ratio.toFixed(1)}:1`;
      const numSpan = document.createElement("span");
      numSpan.className = "blade-num";
      numSpan.textContent = `0${idx + 1}`;
      topSpan.append(wcagSpan, numSpan);
      const stateSpan = document.createElement("span");
      stateSpan.className = "blade-num";
      stateSpan.textContent = active ? "Active" : "Edit";
      pigBtn.append(topSpan, stateSpan);
      pigBtn.addEventListener("click", () => {
        state.activeIdx = idx;
        renderAll();
      });

      const foot = document.createElement("div");
      foot.className = "blade-foot";

      const codeEl = document.createElement("div");
      codeEl.className = "blade-code";
      codeEl.textContent = formatColor(hex, state.format);

      const subEl = document.createElement("div");
      subEl.className = "blade-subcode";
      subEl.textContent = state.format === "HEX" ? formatColor(hex, "RGB") : hex;

      const actions = document.createElement("div");
      actions.className = "blade-actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "blade-btn";
      copyBtn.textContent = "Copy";
      copyBtn.setAttribute("aria-label", `Copy swatch ${idx + 1} ${state.format}`);
      copyBtn.addEventListener("click", () => {
        copyText(formatColor(hex, state.format), copyBtn, "Copied");
      });

      const lockBtn = document.createElement("button");
      lockBtn.type = "button";
      lockBtn.className = "blade-btn";
      lockBtn.textContent = locked ? "Locked" : "Lock";
      lockBtn.setAttribute("aria-pressed", String(locked));
      lockBtn.setAttribute("aria-label", locked ? `Unlock swatch ${idx + 1}` : `Lock swatch ${idx + 1}`);
      lockBtn.addEventListener("click", () => {
        state.locks[idx] = !state.locks[idx];
        renderFanDeck();
      });

      actions.append(copyBtn, lockBtn);
      foot.append(codeEl, subEl, actions);
      blade.append(pigBtn, foot);
      fanGrid.appendChild(blade);
    });
  }

  // Render Custom 2D Saturation-Brightness Canvas + Hue Rail
  function render2DPicker() {
    const activeHex = state.colors[state.activeIdx];
    const { r, g, b } = hexToRgb(activeHex);
    const { h, s, v } = rgbToHsv(r, g, b);

    if (slCanvas && slReticle) {
      const w = slCanvas.width;
      const ht = slCanvas.height;
      const ctx = slCanvas.getContext("2d");
      const baseRgb = hsvToRgb(h, 100, 100);
      ctx.fillStyle = rgbToHex(baseRgb.r, baseRgb.g, baseRgb.b);
      ctx.fillRect(0, 0, w, ht);

      const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
      whiteGrad.addColorStop(0, "rgba(255,255,255,1)");
      whiteGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = whiteGrad;
      ctx.fillRect(0, 0, w, ht);

      const blackGrad = ctx.createLinearGradient(0, 0, 0, ht);
      blackGrad.addColorStop(0, "rgba(0,0,0,0)");
      blackGrad.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = blackGrad;
      ctx.fillRect(0, 0, w, ht);

      slReticle.style.left = `${s}%`;
      slReticle.style.top = `${100 - v}%`;
      if (slWrap) slWrap.setAttribute("aria-valuenow", String(s));
    }

    if (hueCanvas && hueThumb) {
      const w = hueCanvas.width;
      const ht = hueCanvas.height;
      const ctx = hueCanvas.getContext("2d");
      const gH = ctx.createLinearGradient(0, 0, w, 0);
      gH.addColorStop(0, "#FF0000");
      gH.addColorStop(1 / 6, "#FFFF00");
      gH.addColorStop(2 / 6, "#00FF00");
      gH.addColorStop(3 / 6, "#00FFFF");
      gH.addColorStop(4 / 6, "#0000FF");
      gH.addColorStop(5 / 6, "#FF00FF");
      gH.addColorStop(1, "#FF0000");
      ctx.fillStyle = gH;
      ctx.fillRect(0, 0, w, ht);

      hueThumb.style.left = `${(h / 360) * 100}%`;
      if (hueWrap) hueWrap.setAttribute("aria-valuenow", String(h));
    }

    if (specDot) specDot.style.background = activeHex;
    if (specInput && document.activeElement !== specInput) {
      specInput.value = formatColor(activeHex, state.format);
    }

    if (readoutGrid) {
      readoutGrid.innerHTML = "";
      for (const fmt of FORMAT_MODES) {
        const item = document.createElement("div");
        item.className = "readout-item";
        item.innerHTML = `<span class="readout-label">${fmt}</span><span class="readout-val">${formatColor(activeHex, fmt)}</span>`;
        readoutGrid.appendChild(item);
      }
    }
  }

  // Bind 2D SL Canvas & Hue Rail interactions
  if (slWrap) {
    let draggingSL = false;
    const updateFromSL = (clientX, clientY) => {
      const rect = slWrap.getBoundingClientRect();
      const s = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
      const v = clamp(100 - ((clientY - rect.top) / rect.height) * 100, 0, 100);
      const cur = hexToRgb(state.colors[state.activeIdx]);
      const { h } = rgbToHsv(cur.r, cur.g, cur.b);
      const next = hsvToRgb(h, s, v);
      state.colors[state.activeIdx] = rgbToHex(next.r, next.g, next.b);
      renderAll();
    };
    slWrap.addEventListener("pointerdown", (e) => {
      draggingSL = true;
      slWrap.setPointerCapture(e.pointerId);
      updateFromSL(e.clientX, e.clientY);
    });
    slWrap.addEventListener("pointermove", (e) => {
      if (draggingSL) updateFromSL(e.clientX, e.clientY);
    });
    slWrap.addEventListener("pointerup", () => { draggingSL = false; });
    slWrap.addEventListener("keydown", (e) => {
      const cur = hexToRgb(state.colors[state.activeIdx]);
      let { h, s, v } = rgbToHsv(cur.r, cur.g, cur.b);
      if (e.key === "ArrowRight") s = clamp(s + 3, 0, 100);
      else if (e.key === "ArrowLeft") s = clamp(s - 3, 0, 100);
      else if (e.key === "ArrowUp") v = clamp(v + 3, 0, 100);
      else if (e.key === "ArrowDown") v = clamp(v - 3, 0, 100);
      else return;
      e.preventDefault();
      const next = hsvToRgb(h, s, v);
      state.colors[state.activeIdx] = rgbToHex(next.r, next.g, next.b);
      renderAll();
    });
  }

  if (hueWrap) {
    let draggingHue = false;
    const updateFromHue = (clientX) => {
      const rect = hueWrap.getBoundingClientRect();
      const h = clamp(((clientX - rect.left) / rect.width) * 359, 0, 359);
      const cur = hexToRgb(state.colors[state.activeIdx]);
      const { s, v } = rgbToHsv(cur.r, cur.g, cur.b);
      const next = hsvToRgb(h, Math.max(s, 12), Math.max(v, 18));
      state.colors[state.activeIdx] = rgbToHex(next.r, next.g, next.b);
      renderAll();
    };
    hueWrap.addEventListener("pointerdown", (e) => {
      draggingHue = true;
      hueWrap.setPointerCapture(e.pointerId);
      updateFromHue(e.clientX);
    });
    hueWrap.addEventListener("pointermove", (e) => {
      if (draggingHue) updateFromHue(e.clientX);
    });
    hueWrap.addEventListener("pointerup", () => { draggingHue = false; });
    hueWrap.addEventListener("keydown", (e) => {
      const cur = hexToRgb(state.colors[state.activeIdx]);
      let { h, s, v } = rgbToHsv(cur.r, cur.g, cur.b);
      if (e.key === "ArrowRight" || e.key === "ArrowUp") h = (h + 5) % 360;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") h = (h + 355) % 360;
      else return;
      e.preventDefault();
      const next = hsvToRgb(h, Math.max(s, 12), Math.max(v, 18));
      state.colors[state.activeIdx] = rgbToHex(next.r, next.g, next.b);
      renderAll();
    });
  }

  if (specInput) {
    specInput.addEventListener("change", () => {
      const parsed = parseColorInput(specInput.value);
      if (parsed) {
        state.colors[state.activeIdx] = parsed;
        renderAll();
      } else {
        showNotice("Enter a valid HEX, RGB, HSL, OKLCH, or CMYK color value.", "warn");
      }
    });
  }

  // Render WCAG 2.1 Contrast Strip
  function renderContrastStrip() {
    if (!contrastPreview || !contrastRatioEl || !contrastBadgesEl) return;
    const fg = state.colors[state.fgIdx];
    const bg = state.colors[state.bgIdx];
    const ratio = contrastRatio(fg, bg);
    const b = wcagBadges(ratio);

    contrastPreview.style.background = bg;
    contrastPreview.style.color = fg;
    contrastRatioEl.textContent = `${ratio.toFixed(2)}:1`;
    if (contrastFgLabel) contrastFgLabel.textContent = `FG ${fg}`;
    if (contrastBgLabel) contrastBgLabel.textContent = `BG ${bg}`;

    contrastBadgesEl.innerHTML = `
      <span class="wcag-pill" data-pass="${b.aaNormal}">AA Normal ${b.aaNormal ? "Pass" : "Fail"}</span>
      <span class="wcag-pill" data-pass="${b.aaaNormal}">AAA Normal ${b.aaaNormal ? "Pass" : "Fail"}</span>
      <span class="wcag-pill" data-pass="${b.aaLarge}">AA Large ${b.aaLarge ? "Pass" : "Fail"}</span>
    `;
  }

  const swapBtn = document.getElementById("btn-swap-contrast");
  if (swapBtn) {
    swapBtn.addEventListener("click", () => {
      const tmp = state.fgIdx;
      state.fgIdx = state.bgIdx;
      state.bgIdx = tmp;
      renderContrastStrip();
    });
  }

  // Mode: RGB Custom Channel Rails
  function renderRgbRails() {
    if (!rgbRailsEl) return;
    const activeHex = state.colors[state.activeIdx];
    const rgb = hexToRgb(activeHex);
    const channels = [
      { key: "r", label: "R", val: rgb.r, grad: `linear-gradient(90deg, rgb(0,${rgb.g},${rgb.b}), rgb(255,${rgb.g},${rgb.b}))` },
      { key: "g", label: "G", val: rgb.g, grad: `linear-gradient(90deg, rgb(${rgb.r},0,${rgb.b}), rgb(${rgb.r},255,${rgb.b}))` },
      { key: "b", label: "B", val: rgb.b, grad: `linear-gradient(90deg, rgb(${rgb.r},${rgb.g},0), rgb(${rgb.r},${rgb.g},255))` },
    ];
    rgbRailsEl.innerHTML = "";
    for (const ch of channels) {
      const row = document.createElement("div");
      row.className = "channel-row";
      const lbl = document.createElement("span");
      lbl.className = "channel-label";
      lbl.textContent = ch.label;
      const track = document.createElement("div");
      track.className = "channel-track";
      track.style.background = ch.grad;
      track.tabIndex = 0;
      track.setAttribute("role", "slider");
      track.setAttribute("aria-label", `${ch.label} channel`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "255");
      track.setAttribute("aria-valuenow", String(ch.val));

      const thumb = document.createElement("span");
      thumb.className = "channel-thumb";
      thumb.style.left = `${(ch.val / 255) * 100}%`;
      track.appendChild(thumb);

      const updateCh = (clientX) => {
        const rect = track.getBoundingClientRect();
        const nextVal = Math.round(clamp(((clientX - rect.left) / rect.width) * 255, 0, 255));
        const cur = hexToRgb(state.colors[state.activeIdx]);
        cur[ch.key] = nextVal;
        state.colors[state.activeIdx] = rgbToHex(cur.r, cur.g, cur.b);
        renderAll();
      };
      let dragging = false;
      track.addEventListener("pointerdown", (e) => {
        dragging = true;
        track.setPointerCapture(e.pointerId);
        updateCh(e.clientX);
      });
      track.addEventListener("pointermove", (e) => { if (dragging) updateCh(e.clientX); });
      track.addEventListener("pointerup", () => { dragging = false; });
      track.addEventListener("keydown", (e) => {
        const cur = hexToRgb(state.colors[state.activeIdx]);
        if (e.key === "ArrowRight" || e.key === "ArrowUp") cur[ch.key] = clamp(cur[ch.key] + 4, 0, 255);
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") cur[ch.key] = clamp(cur[ch.key] - 4, 0, 255);
        else return;
        e.preventDefault();
        state.colors[state.activeIdx] = rgbToHex(cur.r, cur.g, cur.b);
        renderAll();
      });

      const valEl = document.createElement("span");
      valEl.className = "channel-val";
      valEl.textContent = String(ch.val);
      row.append(lbl, track, valEl);
      rgbRailsEl.appendChild(row);
    }
  }

  // Mode: Interactive 12-Hue Color Wheel
  function renderWheel() {
    if (!wheelCanvas) return;
    const ctx = wheelCanvas.getContext("2d");
    const size = wheelCanvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size * 0.46;
    const innerR = size * 0.16;
    ctx.clearRect(0, 0, size, size);

    for (let deg = 0; deg < 360; deg++) {
      const start = ((deg - 1) * Math.PI) / 180;
      const end = ((deg + 1) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(start) * innerR, cy + Math.sin(start) * innerR);
      ctx.arc(cx, cy, outerR, start, end);
      ctx.arc(cx, cy, innerR, end, start, true);
      ctx.closePath();
      ctx.fillStyle = `hsl(${deg}, 78%, 52%)`;
      ctx.fill();
    }

    // Center rivet
    ctx.beginPath();
    ctx.arc(cx, cy, innerR - 4, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#D6D1C7";
    ctx.stroke();

    // Plot all 5 blades on wheel
    state.colors.forEach((hex, idx) => {
      const { r, g, b } = hexToRgb(hex);
      const { h, s } = rgbToHsl(r, g, b);
      const rad = (h * Math.PI) / 180;
      const dist = innerR + (outerR - innerR) * clamp(s / 100, 0.25, 0.92);
      const mx = cx + Math.cos(rad) * dist;
      const my = cy + Math.sin(rad) * dist;
      ctx.beginPath();
      ctx.arc(mx, my, idx === state.activeIdx ? 11 : 8, 0, Math.PI * 2);
      ctx.fillStyle = hex;
      ctx.fill();
      ctx.lineWidth = idx === state.activeIdx ? 3 : 2;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#171717";
      ctx.stroke();
    });
  }

  if (wheelCanvas) {
    let draggingWheel = false;
    const pickWheel = (clientX, clientY) => {
      const rect = wheelCanvas.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      let deg = Math.atan2(dy, dx) * (180 / Math.PI);
      if (deg < 0) deg += 360;
      state.colors = generateHarmonyPalette(state.harmony, deg, state.colors, state.locks);
      renderAll();
    };
    wheelCanvas.addEventListener("pointerdown", (e) => {
      draggingWheel = true;
      wheelCanvas.setPointerCapture(e.pointerId);
      pickWheel(e.clientX, e.clientY);
    });
    wheelCanvas.addEventListener("pointermove", (e) => { if (draggingWheel) pickWheel(e.clientX, e.clientY); });
    wheelCanvas.addEventListener("pointerup", () => { draggingWheel = false; });
  }

  // Mode: Gradient Generator
  function currentGradientCss() {
    const c1 = state.colors[0];
    const c2 = state.colors[2];
    const c3 = state.colors[4];
    const stops = state.gradStops === 2 ? `${c1}, ${c3}` : `${c1} 0%, ${c2} 50%, ${c3} 100%`;
    if (state.gradDir === "radial") {
      return `background: radial-gradient(circle at center, ${stops});`;
    }
    return `background: linear-gradient(${state.gradDir}, ${stops});`;
  }

  function renderGradient() {
    if (!gradBox || !gradCode) return;
    const css = currentGradientCss();
    gradBox.style.background = css.replace(/^background:\s*/, "").replace(/;$/, "");
    gradCode.textContent = css;
  }

  document.querySelectorAll("[data-grad-dir]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.gradDir = btn.dataset.gradDir;
      document.querySelectorAll("[data-grad-dir]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.gradDir === state.gradDir))
      );
      renderGradient();
    });
  });

  document.querySelectorAll("[data-grad-stops]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.gradStops = Number(btn.dataset.gradStops);
      document.querySelectorAll("[data-grad-stops]").forEach((b) =>
        b.setAttribute("aria-pressed", String(Number(b.dataset.gradStops) === state.gradStops))
      );
      renderGradient();
    });
  });

  const copyGradBtn = document.getElementById("btn-copy-gradient");
  if (copyGradBtn) {
    copyGradBtn.addEventListener("click", () => copyText(currentGradientCss(), copyGradBtn, "Copied CSS"));
  }

  // Mode: 10-Step Shades & Tints Scale
  function renderScale() {
    if (!scaleGrid) return;
    const steps = generateTintShadeScale(state.colors[state.activeIdx]);
    scaleGrid.innerHTML = "";
    for (const s of steps) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "scale-cell";
      btn.style.background = s.hex;
      btn.style.color = s.ink;
      btn.innerHTML = `<span>${s.step}</span><span>${s.hex}</span>`;
      btn.setAttribute("aria-label", `Copy step ${s.step}: ${s.hex}`);
      btn.addEventListener("click", () => copyText(s.hex, btn, "Copied"));
      scaleGrid.appendChild(btn);
    }
  }

  // Mode: Local Image Color Extractor (/image-color-picker)
  function drawSampleArtwork() {
    if (!photoCanvas) return;
    const ctx = photoCanvas.getContext("2d");
    const w = photoCanvas.width;
    const h = photoCanvas.height;
    // Crisp architectural / mid-century geometric sample study
    ctx.fillStyle = "#264653";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#2A9D8F";
    ctx.fillRect(0, h * 0.48, w * 0.62, h * 0.52);
    ctx.fillStyle = "#E9C46A";
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.34, h * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F4A261";
    ctx.fillRect(w * 0.56, h * 0.62, w * 0.44, h * 0.38);
    ctx.fillStyle = "#E76F51";
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.86);
    ctx.lineTo(w * 0.42, h * 0.22);
    ctx.lineTo(w * 0.66, h * 0.86);
    ctx.closePath();
    ctx.fill();
  }

  function extractFromPhotoCanvas(label = "Extracted Image Palette") {
    if (!photoCanvas) return;
    const ctx = photoCanvas.getContext("2d");
    const imgData = ctx.getImageData(0, 0, photoCanvas.width, photoCanvas.height);
    const extracted = extractPaletteFromPixels(imgData.data, 5);
    state.colors = extracted.map((c, i) => (state.locks[i] ? state.colors[i] : c));
    state.sourceLabel = label;
    renderAll();
  }

  if (photoCanvas) {
    drawSampleArtwork();
    photoCanvas.addEventListener("click", (e) => {
      const rect = photoCanvas.getBoundingClientRect();
      const x = Math.floor(clamp(((e.clientX - rect.left) / rect.width) * photoCanvas.width, 0, photoCanvas.width - 1));
      const y = Math.floor(clamp(((e.clientY - rect.top) / rect.height) * photoCanvas.height, 0, photoCanvas.height - 1));
      const ctx = photoCanvas.getContext("2d");
      const px = ctx.getImageData(x, y, 1, 1).data;
      const picked = rgbToHex(px[0], px[1], px[2]);
      state.colors[state.activeIdx] = picked;
      if (photoReadout) {
        photoReadout.textContent = `Picked pixel (${x}, ${y}): ${picked} · ${formatColor(picked, "RGB")}`;
      }
      renderAll();
    });
  }

  const extractBtn = document.getElementById("btn-extract-photo");
  if (extractBtn) {
    extractBtn.addEventListener("click", () => {
      extractFromPhotoCanvas("Extracted Image Palette");
      showNotice("Extracted 5 dominant swatches locally in your browser.", "info");
    });
  }

  if (photoInput && photoCanvas) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        photoCanvas.width = Math.max(1, Math.round(img.width * scale));
        photoCanvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = photoCanvas.getContext("2d");
        ctx.drawImage(img, 0, 0, photoCanvas.width, photoCanvas.height);
        URL.revokeObjectURL(url);
        extractFromPhotoCanvas(`Extracted: ${file.name.slice(0, 26)}`);
        showNotice(`Extracted 5 colors from ${file.name} locally (zero upload).`, "info");
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showNotice("Could not decode that image file — try a PNG, JPG, or WebP.", "warn");
      };
      img.src = url;
    });
  }

  // Saved Swatch Tray (READ ONLY on load — 0 localStorage writes until explicit Save)
  function readTray() {
    try {
      const raw = window.localStorage.getItem(TRAY_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function writeTray(items) {
    try {
      window.localStorage.setItem(TRAY_KEY, JSON.stringify(items.slice(0, 12)));
    } catch {
      // Ignore storage quota errors
    }
  }

  function renderTray() {
    if (!trayList) return;
    const items = readTray();
    trayList.innerHTML = "";
    if (items.length === 0) {
      const p = document.createElement("p");
      p.className = "panel-meta";
      p.textContent = "No saved palettes yet. Click Save palette to bookmark this 5-blade fan locally.";
      trayList.appendChild(p);
      return;
    }
    items.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "tray-item";
      const dots = document.createElement("div");
      dots.className = "tray-dots";
      (item.colors || []).forEach((c) => {
        const d = document.createElement("span");
        d.className = "tray-dot";
        d.style.background = c;
        dots.appendChild(d);
      });
      const btns = document.createElement("div");
      btns.className = "chip-row";
      btns.style.marginBottom = "0";

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-sm";
      loadBtn.textContent = "Load";
      loadBtn.addEventListener("click", () => {
        state.colors = [...item.colors];
        state.harmony = item.mode || "analogous";
        renderAll();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm";
      delBtn.textContent = "Remove";
      delBtn.addEventListener("click", () => {
        const next = readTray().filter((_, i) => i !== idx);
        writeTray(next);
        renderTray();
      });

      btns.append(loadBtn, delBtn);
      row.append(dots, btns);
      trayList.appendChild(row);
    });
  }

  // Primary Action & Export Buttons
  const rollBtn = document.getElementById("btn-roll");
  const doRoll = () => {
    state.sourceLabel = null;
    state.colors = generateHarmonyPalette(state.harmony, null, state.colors, state.locks);
    renderAll();
  };
  if (rollBtn) rollBtn.addEventListener("click", doRoll);

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
      e.preventDefault();
      doRoll();
    }
  });

  const copyCssBtn = document.getElementById("btn-copy-css");
  if (copyCssBtn) {
    copyCssBtn.addEventListener("click", () =>
      copyText(buildCssVariables(state.colors, state.harmony), copyCssBtn, "Copied CSS")
    );
  }

  const copyTwBtn = document.getElementById("btn-copy-tailwind");
  if (copyTwBtn) {
    copyTwBtn.addEventListener("click", () =>
      copyText(buildTailwindTheme(state.colors, state.harmony), copyTwBtn, "Copied Tailwind")
    );
  }

  const shareBtn = document.getElementById("btn-share");
  if (shareBtn) {
    shareBtn.addEventListener("click", () => {
      const hash = encodePaletteHash(state.colors, state.harmony);
      window.history.replaceState(null, "", hash);
      const fullUrl = window.location.origin + window.location.pathname + hash;
      copyText(fullUrl, shareBtn, "Link copied");
      showNotice("Shareable palette link copied to clipboard.", "info");
    });
  }

  const saveBtn = document.getElementById("btn-save");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const items = readTray();
      items.unshift({ colors: [...state.colors], mode: state.harmony, savedAt: Date.now() });
      writeTray(items);
      renderTray();
      showNotice("Palette saved locally to My Swatch Tray.", "info");
    });
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  const svgBtn = document.getElementById("btn-download-svg");
  if (svgBtn) {
    svgBtn.addEventListener("click", () => {
      const svg = buildSwatchSvg(state.colors, state.harmony, currentPngHeading());
      triggerDownload(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), `pigmentfan-${state.harmony}.svg`);
    });
  }

  const pngBtn = document.getElementById("btn-download-png");
  if (pngBtn) {
    pngBtn.addEventListener("click", () => {
      const offscreen = document.createElement("canvas");
      renderSpecimenPngCanvas(offscreen, state.colors, state.harmony, currentPngHeading());
      offscreen.toBlob((blob) => {
        if (blob) triggerDownload(blob, `pigmentfan-${state.harmony}-1200x630.png`);
      }, "image/png");
    });
  }

  function renderAll() {
    renderHarmonyChips();
    renderFormatTabs();
    renderFanDeck();
    render2DPicker();
    renderContrastStrip();
    renderRgbRails();
    renderWheel();
    renderGradient();
    renderScale();
  }

  renderAll();
  renderTray();
}
