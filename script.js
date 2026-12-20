(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ */
  /* 1. THEME TOGGLE (Dark Default + Light Mode Persistence)            */
  /* ------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("bd_theme");
  if (savedTheme === "light") {
    root.setAttribute("data-theme", "light");
  }

  let onThemeChangeCallbacks = [];

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isLight = root.getAttribute("data-theme") === "light";
      if (isLight) {
        root.removeAttribute("data-theme");
        localStorage.setItem("bd_theme", "dark");
      } else {
        root.setAttribute("data-theme", "light");
        localStorage.setItem("bd_theme", "light");
      }
      onThemeChangeCallbacks.forEach((cb) => cb());
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. CUSTOM SEGMENTED GEOMETRIC MONOGRAM SVGs + SCRAMBLE REVEAL      */
  /* ------------------------------------------------------------------ */
  const MONOGRAM_SHAPES = {
    S: [
      "M 22 0 H 82 V 15 H 22 Z",
      "M 78 13 H 93 V 30 H 78 Z",
      "M 6 14 H 21 V 51 H 6 Z",
      "M 20 50 H 80 V 65 H 20 Z",
      "M 79 64 H 94 V 102 H 79 Z",
      "M 6 86 H 21 V 103 H 6 Z",
      "M 19 101 H 80 V 116 H 19 Z",
    ],
    E: [
      "M 20 0 H 88 V 15 H 20 Z",
      "M 6 14 H 21 V 51 H 6 Z",
      "M 20 50 H 75 V 65 H 20 Z",
      "M 6 64 H 21 V 102 H 6 Z",
      "M 20 101 H 88 V 116 H 20 Z",
    ],
    G: [
      "M 20 0 H 82 V 15 H 20 Z",
      "M 78 13 H 93 V 28 H 78 Z",
      "M 6 14 H 21 V 102 H 6 Z",
      "M 20 101 H 80 V 116 H 20 Z",
      "M 79 58 H 94 V 102 H 79 Z",
      "M 52 54 H 94 V 68 H 52 Z",
    ],
    D: [
      "M 6 10 H 21 V 106 H 6 Z",
      "M 16 0 H 72 V 15 H 16 Z",
      "M 71 13 H 85 V 26 H 71 Z",
      "M 81 24 H 96 V 92 H 81 Z",
      "M 71 90 H 85 V 103 H 71 Z",
      "M 16 101 H 72 V 116 H 16 Z",
    ],
    W: [
      "M 4 0 H 19 V 102 H 4 Z",
      "M 16 101 H 38 V 116 H 16 Z",
      "M 32 76 H 46 V 103 H 32 Z",
      "M 43 44 H 57 V 82 H 43 Z",
      "M 54 76 H 68 V 103 H 54 Z",
      "M 62 101 H 84 V 116 H 62 Z",
      "M 81 0 H 96 V 102 H 81 Z",
    ],
    B: [
      "M 6 10 H 21 V 106 H 6 Z",
      "M 16 0 H 74 V 15 H 16 Z",
      "M 72 13 H 87 V 51 H 72 Z",
      "M 20 50 H 78 V 65 H 20 Z",
      "M 78 63 H 93 V 102 H 78 Z",
      "M 16 101 H 79 V 116 H 16 Z",
    ],
  };

  function createMonogramSVG(letter, extraClass = "monogram-svg") {
    const paths = MONOGRAM_SHAPES[letter] || MONOGRAM_SHAPES.B;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 116");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("class", extraClass);
    svg.setAttribute("aria-hidden", "true");
    paths.forEach((d) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  const GLYPHS = "$#%&@*01X=+/";

  function mountMonogramSlot(slot, animate = true) {
    const letter = slot.getAttribute("data-monogram");
    if (!letter) return;
    if (prefersReducedMotion || !animate) {
      slot.innerHTML = "";
      slot.appendChild(createMonogramSVG(letter));
      return;
    }

    let step = 0;
    const totalSteps = 8 + Math.floor(Math.random() * 5);
    const span = document.createElement("span");
    span.className = "monogram-scramble";
    slot.innerHTML = "";
    slot.appendChild(span);

    const timer = setInterval(() => {
      span.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      step++;
      if (step >= totalSteps) {
        clearInterval(timer);
        slot.innerHTML = "";
        slot.appendChild(createMonogramSVG(letter));
      }
    }, 45);
  }

  document.querySelectorAll("[data-monogram]").forEach((slot) => {
    const inHero = Boolean(slot.closest(".hero"));
    mountMonogramSlot(slot, inHero);
  });

  document.querySelectorAll("[data-footer-monogram]").forEach((el) => {
    const letter = el.getAttribute("data-footer-monogram");
    if (letter) {
      el.appendChild(createMonogramSVG(letter, "footer-monogram"));
    }
  });

  /* Text scramble on navbar brand */
  function scrambleElement(el) {
    if (prefersReducedMotion) return;
    const finalStr = el.getAttribute("data-text") || el.textContent;
    let frame = 0;
    const maxFrames = finalStr.length * 2;
    clearInterval(el._scrambleTimer);
    el._scrambleTimer = setInterval(() => {
      const resolved = Math.floor(frame / 2);
      let out = "";
      for (let i = 0; i < finalStr.length; i++) {
        if (finalStr[i] === " ") {
          out += " ";
        } else if (i < resolved) {
          out += finalStr[i];
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      el.textContent = out;
      frame++;
      if (frame > maxFrames) {
        clearInterval(el._scrambleTimer);
        el.textContent = finalStr;
      }
    }, 32);
  }

  document.querySelectorAll(".scramble-text").forEach((el) => {
    scrambleElement(el);
    el.parentElement?.addEventListener("mouseenter", () => scrambleElement(el));
  });

  /* ------------------------------------------------------------------ */
  /* 3. LIVE TELEMETRY CLOCK + BARCODE                                  */
  /* ------------------------------------------------------------------ */
  const clockEl = document.getElementById("live-clock");
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    clockEl.textContent = `${dd} - ${mm} - ${yyyy}   ${hh}:${min}:${ss}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  const barcodeSvg = document.getElementById("telemetry-barcode");
  if (barcodeSvg) {
    const pattern = [2, 1, 3, 1, 1, 4, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 4, 1, 1, 2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 4, 2, 1, 2, 1];
    let x = 0;
    const totalUnits = pattern.reduce((a, b) => a + b + 1.4, 0);
    const scale = 260 / totalUnits;
    pattern.forEach((w, idx) => {
      if (idx % 2 === 0 || w >= 2) {
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", (x * scale).toFixed(2));
        rect.setAttribute("y", "0");
        rect.setAttribute("width", Math.max(1, w * scale * 0.78).toFixed(2));
        rect.setAttribute("height", "44");
        rect.setAttribute("fill", "currentColor");
        rect.setAttribute("opacity", w >= 3 ? "0.9" : "0.65");
        barcodeSvg.appendChild(rect);
      }
      x += w + 1.4;
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. COPY EMAIL ACTION                                               */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = "bhaskard461@gmail.com";
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(email).then(() => {
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1800);
      });
    });
  });

  /* ------------------------------------------------------------------ */
  /* 5. INTERACTIVE RGB-DITHERED ASCII PORTRAIT                         */
  /* ------------------------------------------------------------------ */
  const portraitCanvas = document.getElementById("ascii-portrait");
  if (portraitCanvas) {
    const ctx = portraitCanvas.getContext("2d");
    const img = new Image();
    img.src = "./assets/bhaskar-portrait-cutout.png";

    const RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/*tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
    const FRINGE_HUES_DARK = [
      [255, 62, 95],
      [42, 255, 118],
      [68, 138, 255],
      [0, 229, 255],
      [250, 204, 21],
      [192, 132, 252],
    ];
    const FRINGE_LEFT_LIGHT = [
      [245, 158, 11],
      [239, 68, 68],
      [234, 179, 8],
    ];
    const FRINGE_RIGHT_LIGHT = [
      [6, 182, 212],
      [59, 130, 246],
      [34, 197, 94],
    ];

    let cells = [];
    let cols = 92;
    let rows = 88;
    let cellW = 7;
    let cellH = 8.5;
    let pointer = { x: -9999, y: -9999, active: false };
    let imgLoaded = false;

    function buildGrid() {
      if (!imgLoaded) return;
      const frame = portraitCanvas.parentElement;
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(280, Math.round(rect.width));
      const height = Math.max(300, Math.round(rect.height));

      portraitCanvas.width = width * dpr;
      portraitCanvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Density proportional to size
      cols = width < 420 ? 74 : 108;
      rows = Math.round(cols * (height / width) * 0.94);
      cellW = width / cols;
      cellH = height / rows;

      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.clearRect(0, 0, cols, rows);

      // Fit portrait cleanly with square aspect and balanced vertical framing
      const drawSize = Math.min(cols, rows * 1.02);
      const dx = (cols - drawSize) * 0.5;
      const dy = (rows - drawSize) * 0.48;
      octx.drawImage(img, dx, dy, drawSize, drawSize);

      const data = octx.getImageData(0, 0, cols, rows).data;
      cells = [];

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3] / 255;
          if (a < 0.08) continue;

          // S-curve contrast boost so eyes, brows, nose, and cheekbones pop cleanly
          const rawLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const stretched = Math.max(0, Math.min(1, (rawLum - 0.05) / 0.85));
          const lum = stretched * stretched * (3 - 2 * stretched);

          // Sample neighbors for edge gradient
          const iR = (y * cols + Math.min(cols - 1, x + 1)) * 4;
          const aR = data[iR + 3] / 255;
          const lumR = (0.299 * data[iR] + 0.587 * data[iR + 1] + 0.114 * data[iR + 2]) / 255;
          const grad = Math.abs(lum - lumR) + Math.abs(a - aR) * 0.9;

          const normX = x / cols;
          const normY = y / rows;

          // Deterministic hash for subtle RGB pixel dither
          const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;

          // Map luminance to ramp index (keep hair dark enough to have texture!)
          const charLevel = Math.max(0.14, Math.min(0.98, lum * 0.85 + 0.14));
          const charIdx = Math.min(
            RAMP.length - 1,
            Math.max(2, Math.floor(charLevel * (RAMP.length - 1)))
          );

          cells.push({
            x,
            y,
            px: (x + 0.5) * cellW,
            py: (y + 0.5) * cellH,
            lum,
            a,
            grad,
            normX,
            normY,
            hash,
            baseIdx: charIdx,
            ch: RAMP[charIdx],
          });
        }
      }
      renderPortrait(0);
    }

    function renderPortrait(timeMs) {
      if (!cells.length) return;
      const isLight = root.getAttribute("data-theme") === "light";
      const width = portraitCanvas.clientWidth;
      const height = portraitCanvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const fontSize = Math.max(5.5, Math.min(cellW * 1.16, cellH * 0.95));
      ctx.font = `600 ${fontSize.toFixed(1)}px ${getComputedStyle(document.body).getPropertyValue("--font-mono")}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let k = 0; k < cells.length; k++) {
        const c = cells[k];
        let glyph = c.ch;

        // Subtle organic shimmer on ~2.5% of cells
        if (!prefersReducedMotion && ((k + Math.floor(timeMs / 95)) % 41 === 0)) {
          const offset = ((k * 7 + Math.floor(timeMs / 110)) % 5) - 2;
          const idx = Math.max(2, Math.min(RAMP.length - 1, c.baseIdx + offset));
          glyph = RAMP[idx];
        }

        // Interactive cursor dispersion
        let dx = 0;
        let dy = 0;
        let pointerBoost = 0;
        if (pointer.active) {
          const vx = c.px - pointer.x;
          const vy = c.py - pointer.y;
          const dist = Math.hypot(vx, vy);
          if (dist < 78 && dist > 0.1) {
            const force = (1 - dist / 78);
            dx = (vx / dist) * force * 4.5;
            dy = (vy / dist) * force * 4.5;
            pointerBoost = force;
            if (force > 0.35) {
              glyph = RAMP[Math.floor((c.hash * 17 + timeMs * 0.02) % (RAMP.length - 4)) + 3];
            }
          }
        }

        // Chromatic coloring matching Harsh Saini's RGB/CMY dither aesthetic
        let r, g, b;
        const isEdge = c.grad > 0.15 || c.a < 0.72 || c.normY < 0.18 || c.normX < 0.25 || c.normX > 0.75;
        const isChromatic = isEdge || (c.hash > 0.74 && c.lum < 0.48) || pointerBoost > 0.25;

        if (!isLight) {
          if (isChromatic) {
            const pal = FRINGE_HUES_DARK[Math.floor(c.hash * FRINGE_HUES_DARK.length) % FRINGE_HUES_DARK.length];
            const mix = c.lum > 0.60 ? 0.35 : 0.88;
            r = Math.round(pal[0] * mix + 235 * (1 - mix));
            g = Math.round(pal[1] * mix + 235 * (1 - mix));
            b = Math.round(pal[2] * mix + 242 * (1 - mix));
          } else {
            const val = Math.round(58 + c.lum * 195);
            r = val;
            g = val;
            b = Math.min(255, val + 5);
          }
          const alpha = Math.min(1, c.a * (0.42 + c.lum * 0.72));
          ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
        } else {
          // Light mode: dark charcoal ink with warm amber/red left & cyan/blue right fringe
          if (c.normX < 0.35 && (isEdge || c.hash > 0.62)) {
            const pal = FRINGE_LEFT_LIGHT[Math.floor(c.hash * FRINGE_LEFT_LIGHT.length) % FRINGE_LEFT_LIGHT.length];
            r = pal[0]; g = pal[1]; b = pal[2];
          } else if (c.normX > 0.65 && (isEdge || c.hash > 0.62)) {
            const pal = FRINGE_RIGHT_LIGHT[Math.floor(c.hash * FRINGE_RIGHT_LIGHT.length) % FRINGE_RIGHT_LIGHT.length];
            r = pal[0]; g = pal[1]; b = pal[2];
          } else if (isChromatic && c.hash > 0.76) {
            const pal = FRINGE_HUES_DARK[Math.floor(c.hash * FRINGE_HUES_DARK.length) % FRINGE_HUES_DARK.length];
            r = Math.round(pal[0] * 0.68);
            g = Math.round(pal[1] * 0.68);
            b = Math.round(pal[2] * 0.68);
          } else {
            const ink = Math.round(16 + c.lum * 76);
            r = ink; g = ink; b = ink + 4;
          }
          const alpha = Math.min(0.96, c.a * (0.98 - c.lum * 0.28));
          ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
        }

        ctx.fillText(glyph, c.px + dx, c.py + dy);
      }
    }

    img.onload = () => {
      imgLoaded = true;
      buildGrid();
    };
    if (img.complete && img.naturalWidth > 0) {
      imgLoaded = true;
      buildGrid();
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildGrid, 140);
    });

    onThemeChangeCallbacks.push(() => renderPortrait(performance.now()));

    portraitCanvas.addEventListener("mousemove", (e) => {
      const rect = portraitCanvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });
    portraitCanvas.addEventListener("mouseleave", () => {
      pointer.active = false;
    });

    if (!prefersReducedMotion) {
      let lastTick = 0;
      function loop(now) {
        if (now - lastTick > 90) {
          renderPortrait(now);
          lastTick = now;
        }
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    }
  }

  /* ------------------------------------------------------------------ */
  /* 6. EXPERIENCE ACCORDION TOGGLE                                     */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll(".exp-row__trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const row = trigger.closest(".exp-row");
      const hint = trigger.querySelector(".exp-row__hint");
      const isOpen = row.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(isOpen));
      if (hint) {
        hint.textContent = isOpen ? "− Collapse details" : "+ View architecture & impact";
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* 7. EXPERIMENTS INTERACTIVE CANVASES & WIDGETS                      */
  /* ------------------------------------------------------------------ */

  /* 7a. Neural Payment Horizon (Row 1 Full-Bleed Canvas) */
  const horizonCanvas = document.getElementById("exp-horizon-canvas");
  if (horizonCanvas) {
    const hctx = horizonCanvas.getContext("2d");
    let hMouse = { x: 0.5, y: 0.5 };
    horizonCanvas.addEventListener("mousemove", (e) => {
      const r = horizonCanvas.getBoundingClientRect();
      hMouse.x = (e.clientX - r.left) / r.width;
      hMouse.y = (e.clientY - r.top) / r.height;
    });

    function drawHorizon(t) {
      const rect = horizonCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (horizonCanvas.width !== Math.round(rect.width * dpr)) {
        horizonCanvas.width = Math.round(rect.width * dpr);
        horizonCanvas.height = Math.round(rect.height * dpr);
      }
      hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;

      // Sky backdrop
      const sky = hctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#120d1d");
      sky.addColorStop(0.55, "#2b1d28");
      sky.addColorStop(0.85, "#191520");
      sky.addColorStop(1, "#09090c");
      hctx.fillStyle = sky;
      hctx.fillRect(0, 0, w, h);

      // Stars
      for (let i = 0; i < 42; i++) {
        const sx = ((Math.sin(i * 91.7) * 0.5 + 0.5) * w);
        const sy = ((Math.cos(i * 47.3) * 0.5 + 0.5) * h * 0.72);
        const tw = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.001 + i));
        hctx.fillStyle = `rgba(255, 245, 230, ${tw.toFixed(2)})`;
        hctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // Striped Retro Horizon Sun
      const sunX = w * (0.38 + (hMouse.x - 0.5) * 0.04);
      const sunY = h * 0.68;
      const sunR = Math.min(w, h) * 0.55;
      hctx.save();
      hctx.beginPath();
      hctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      hctx.clip();
      const sunGrad = hctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR * 0.4);
      sunGrad.addColorStop(0, "#fef3c7");
      sunGrad.addColorStop(0.55, "#f59e0b");
      sunGrad.addColorStop(1, "#7c2d12");
      hctx.fillStyle = sunGrad;
      hctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);

      // Horizontal atmospheric cutouts
      hctx.fillStyle = "#1d1421";
      for (let s = 0; s < 5; s++) {
        const barY = sunY + sunR * (0.1 + s * 0.14);
        hctx.fillRect(sunX - sunR, barY, sunR * 2, 3 + s * 2.5);
      }
      hctx.restore();

      // Glowing neural payment arcs
      for (let a = 0; a < 5; a++) {
        hctx.beginPath();
        const phase = t * 0.0008 + a * 0.9;
        hctx.moveTo(0, h * (0.78 + a * 0.03));
        hctx.bezierCurveTo(
          w * 0.3,
          h * (0.48 + Math.sin(phase) * 0.12),
          w * 0.65,
          h * (0.88 + Math.cos(phase) * 0.08),
          w,
          h * (0.62 + (hMouse.y - 0.5) * 0.16)
        );
        hctx.strokeStyle = a % 2 === 0 ? "rgba(251, 191, 36, 0.28)" : "rgba(129, 140, 248, 0.25)";
        hctx.lineWidth = 1.4;
        hctx.stroke();
      }

      // Foreground dark ridge silhouette
      hctx.fillStyle = "#08080b";
      hctx.beginPath();
      hctx.moveTo(0, h);
      hctx.lineTo(0, h * 0.84);
      hctx.quadraticCurveTo(w * 0.28, h * 0.76, w * 0.55, h * 0.86);
      hctx.quadraticCurveTo(w * 0.82, h * 0.92, w, h * 0.80);
      hctx.lineTo(w, h);
      hctx.closePath();
      hctx.fill();
    }

    function animateHorizon(t) {
      drawHorizon(t);
      if (!prefersReducedMotion) requestAnimationFrame(animateHorizon);
    }
    requestAnimationFrame(animateHorizon);
  }

  /* 7b. ASCII Neural Cortex (Row 2a) */
  const cortexCanvas = document.getElementById("exp-cortex-canvas");
  if (cortexCanvas) {
    const cctx = cortexCanvas.getContext("2d");
    const GLYPH_SET = ".:-=+*#%@";
    let cMouse = { x: 0.5, y: 0.5, active: false };
    cortexCanvas.addEventListener("mousemove", (e) => {
      const r = cortexCanvas.getBoundingClientRect();
      cMouse.x = (e.clientX - r.left) / r.width;
      cMouse.y = (e.clientY - r.top) / r.height;
      cMouse.active = true;
    });
    cortexCanvas.addEventListener("mouseleave", () => { cMouse.active = false; });

    function drawCortex(t) {
      const rect = cortexCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cortexCanvas.width !== Math.round(rect.width * dpr)) {
        cortexCanvas.width = Math.round(rect.width * dpr);
        cortexCanvas.height = Math.round(rect.height * dpr);
      }
      cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;
      cctx.fillStyle = "#0e0e13";
      cctx.fillRect(0, 0, w, h);

      const cols = 38;
      const rows = 24;
      const cw = w / cols;
      const ch = h / rows;
      cctx.font = `600 ${Math.max(8, cw * 0.85).toFixed(1)}px monospace`;
      cctx.textAlign = "center";
      cctx.textBaseline = "middle";

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const nx = (x / cols - 0.5) * 2.1;
          const ny = (y / rows - 0.48) * 2.2;
          // Cortex dual-lobe silhouette
          const lobe1 = ((nx + 0.12) ** 2) / 0.62 + (ny ** 2) / 0.54;
          const lobe2 = ((nx - 0.28) ** 2) / 0.44 + ((ny - 0.14) ** 2) / 0.36;
          const dist = Math.min(lobe1, lobe2);
          if (dist > 1.0) continue;

          const wave = Math.sin(nx * 5.2 + t * 0.0025) * Math.cos(ny * 4.5 - t * 0.002);
          const prox = cMouse.active ? Math.max(0, 1 - Math.hypot(x / cols - cMouse.x, y / rows - cMouse.y) * 3.2) : 0;
          const val = Math.max(0.1, Math.min(1, (1 - dist * 0.65) * 0.6 + wave * 0.25 + prox * 0.5));
          const chChar = GLYPH_SET[Math.min(GLYPH_SET.length - 1, Math.floor(val * GLYPH_SET.length))];
          const bright = Math.round(115 + val * 140);
          cctx.fillStyle = prox > 0.25 ? `rgba(129, 140, 248, ${val.toFixed(2)})` : `rgba(${bright}, ${bright}, ${bright + 8}, ${val.toFixed(2)})`;
          cctx.fillText(chChar, (x + 0.5) * cw, (y + 0.5) * ch);
        }
      }
    }

    function loopCortex(t) {
      drawCortex(t);
      if (!prefersReducedMotion) requestAnimationFrame(loopCortex);
    }
    requestAnimationFrame(loopCortex);
  }

  /* 7c. Temporal DAG Live Stage Stepper (Row 2c) */
  const dagContainer = document.getElementById("tile-temporal-dag");
  if (dagContainer && !prefersReducedMotion) {
    const nodes = dagContainer.querySelectorAll(".dag-node");
    let activeStep = 0;
    setInterval(() => {
      activeStep = (activeStep + 1) % nodes.length;
      nodes.forEach((n, idx) => n.classList.toggle("is-active", idx === activeStep));
    }, 1100);
  }

  /* 7d. Interactive 7x7 Dot-Matrix Sequencer (Row 3a) */
  const dotGrid = document.getElementById("dot-matrix-grid");
  if (dotGrid) {
    const cells = [];
    for (let i = 0; i < 49; i++) {
      const dot = document.createElement("div");
      dot.className = "dot-cell";
      dot.dataset.idx = String(i);
      dotGrid.appendChild(dot);
      cells.push(dot);
    }

    function pulseFrom(centerIdx) {
      const cr = Math.floor(centerIdx / 7);
      const cc = centerIdx % 7;
      cells.forEach((cell, idx) => {
        const r = Math.floor(idx / 7);
        const c = idx % 7;
        const d = Math.hypot(r - cr, c - cc);
        cell.classList.remove("lit-1", "lit-2", "lit-3");
        if (d < 0.5) cell.classList.add("lit-3");
        else if (d < 1.8) cell.classList.add("lit-2");
        else if (d < 3.0) cell.classList.add("lit-1");
      });
    }

    dotGrid.addEventListener("mousemove", (e) => {
      const target = e.target.closest(".dot-cell");
      if (target) pulseFrom(Number(target.dataset.idx));
    });
    dotGrid.addEventListener("click", (e) => {
      const target = e.target.closest(".dot-cell");
      if (target) pulseFrom(Number(target.dataset.idx));
    });

    if (!prefersReducedMotion) {
      let step = 0;
      setInterval(() => {
        if (!dotGrid.matches(":hover")) {
          const waveCenters = [24, 17, 10, 18, 25, 32, 31, 30];
          pulseFrom(waveCenters[step % waveCenters.length]);
          step++;
        }
      }, 650);
    } else {
      pulseFrom(24);
    }
  }

  /* 7e. Emerald Aurora Procedural Grain Shader (Row 4a) */
  const auroraCanvas = document.getElementById("exp-aurora-canvas");
  if (auroraCanvas) {
    const actx = auroraCanvas.getContext("2d");
    function drawAurora(t) {
      const rect = auroraCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const w = 160;
      const h = 100;
      if (auroraCanvas.width !== w) {
        auroraCanvas.width = w;
        auroraCanvas.height = h;
      }
      const imgData = actx.createImageData(w, h);
      const d = imgData.data;
      const phase = t * 0.0005;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const ny = y / h;
          const glow = Math.exp(-(((nx - 0.52 + Math.sin(phase) * 0.08) ** 2) * 4.5 + ((ny - 0.25) ** 2) * 3.8));
          const mist = Math.sin(nx * 6 + phase * 1.4) * Math.cos(ny * 5 - phase) * 0.14;
          const grain = (Math.random() - 0.5) * 22;
          const val = Math.max(0, Math.min(1, glow + mist + (1 - ny) * 0.15));
          const i = (y * w + x) * 4;
          d[i] = Math.max(0, Math.min(255, val * 145 + grain));
          d[i + 1] = Math.max(0, Math.min(255, val * 175 + 14 + grain));
          d[i + 2] = Math.max(0, Math.min(255, val * 85 + grain));
          d[i + 3] = 255;
        }
      }
      actx.putImageData(imgData, 0, 0);
    }
    function loopAurora(t) {
      drawAurora(t);
      if (!prefersReducedMotion) requestAnimationFrame(loopAurora);
    }
    requestAnimationFrame(loopAurora);
  }

  /* 7f. Solar Reflection Canvas (Row 4d) */
  const solarCanvas = document.getElementById("exp-solar-canvas");
  if (solarCanvas) {
    const sctx = solarCanvas.getContext("2d");
    function drawSolar(t) {
      const rect = solarCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (solarCanvas.width !== Math.round(rect.width * dpr)) {
        solarCanvas.width = Math.round(rect.width * dpr);
        solarCanvas.height = Math.round(rect.height * dpr);
      }
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;

      const bg = sctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0b0a0d");
      bg.addColorStop(0.62, "#19130c");
      bg.addColorStop(1, "#351b08");
      sctx.fillStyle = bg;
      sctx.fillRect(0, 0, w, h);

      const horizonY = h * 0.62;
      const r = Math.min(w, h) * 0.34;

      sctx.save();
      sctx.beginPath();
      sctx.rect(0, 0, w, horizonY);
      sctx.clip();
      const sg = sctx.createRadialGradient(w * 0.5, horizonY - r * 0.25, r * 0.1, w * 0.5, horizonY - r * 0.25, r);
      sg.addColorStop(0, "#fef08a");
      sg.addColorStop(0.65, "#eab308");
      sg.addColorStop(1, "#a16207");
      sctx.fillStyle = sg;
      sctx.beginPath();
      sctx.arc(w * 0.5, horizonY, r, Math.PI, 0);
      sctx.fill();
      sctx.restore();

      // Shimmering water bands
      for (let i = 0; i < 8; i++) {
        const y = horizonY + 4 + i * ((h - horizonY) / 8);
        const waveW = r * (1.8 - i * 0.16) + Math.sin(t * 0.002 + i) * 12;
        sctx.fillStyle = `rgba(250, 204, 21, ${(0.55 - i * 0.055).toFixed(2)})`;
        sctx.fillRect(w * 0.5 - waveW * 0.5, y, waveW, 4);
      }
    }
    function loopSolar(t) {
      drawSolar(t);
      if (!prefersReducedMotion) requestAnimationFrame(loopSolar);
    }
    requestAnimationFrame(loopSolar);
  }

  /* ------------------------------------------------------------------ */
  /* 8. PROJECT CASE STUDY MODAL                                        */
  /* ------------------------------------------------------------------ */
  const PROJECTS = {
    "scam-shield": {
      eyebrow: "Flagship 2026 • BFS Hackathon Finalist",
      title: "AI Scam Shield",
      image: "./assets/work-scam-shield.jpg",
      metrics: [
        { value: "99.84%", label: "ROC-AUC Score" },
        { value: "6.3M", label: "PaySim Transactions" },
        { value: "SSE + RAG", label: "Live FinCEN Copilot" },
      ],
      desc: "Real-time instant payment fraud detection platform pairing a high-precision XGBoost + SMOTE ML scorer with a LangChain, ChromaDB & Google Gemini RAG copilot grounded in FinCEN regulations, served via async FastAPI Server-Sent Events and a Next.js analyst triage dashboard.",
      highlights: [
        "Trained an XGBoost classifier with SMOTE class balancing across 6.3M PaySim instant payment transactions reaching 99.84% ROC-AUC.",
        "Engineered a Retrieval-Augmented Generation pipeline (LangChain + ChromaDB + Gemini) retrieving FinCEN guidance for explainable SAR narratives.",
        "Delivered a real-time Next.js analyst cockpit streamed over async FastAPI SSE with dynamic risk gauges and multi-turn investigative AI chat.",
      ],
      tags: ["Next.js", "FastAPI", "XGBoost", "SMOTE", "LangChain", "ChromaDB", "Google Gemini", "SSE Streams"],
      github: "https://github.com/bhaskar552/ai-scam-shield",
    },
    "rag-engine": {
      eyebrow: "Generative AI & Retrieval Architecture",
      title: "LLM Search & RAG Engine",
      image: "./assets/work-rag-engine.jpg",
      metrics: [
        { value: "Semantic", label: "Dense Embeddings" },
        { value: "Grounded", label: "Citation Q&A" },
        { value: "Python", label: "Modular Pipeline" },
      ],
      desc: "End-to-end Retrieval-Augmented Generation pipeline engineered in Python combining structural document chunking, dense vector embeddings, and semantic retrieval to generate grounded, context-aware LLM answers without hallucination.",
      highlights: [
        "Designed adaptive document chunking and vector indexing pipelines to preserve semantic boundaries across technical corpora.",
        "Implemented top-k similarity retrieval paired with grounded prompt orchestration for verifiable responses.",
      ],
      tags: ["Python", "RAG", "LLMs", "Vector Embeddings", "Semantic Search"],
      github: "https://github.com/bhaskar552/LLM_SEARCH_RAG",
    },
    "brain-blitz": {
      eyebrow: "Full-Stack MERN Platform",
      title: "Brain-Blitz",
      image: "./assets/one.png",
      metrics: [
        { value: "JWT Auth", label: "Protected Sessions" },
        { value: "MERN", label: "Full-Stack Build" },
        { value: "Live", label: "Deployed Demo" },
      ],
      desc: "Full-stack memory game and engagement analytics platform with JWT authentication, custom difficulty tiers and themes, responsive React state management, and persistent MongoDB scoreboards.",
      highlights: [
        "Built stateless JWT user authentication and score persistence backed by Node.js, Express, and MongoDB.",
        "Designed adaptive difficulty grids and custom themes with smooth React state synchronization.",
      ],
      tags: ["React", "Node.js", "Express", "MongoDB", "JWT"],
      github: "https://github.com/bhaskar552/Brain-Blitz",
      demo: "https://brainblitz.onrender.com/",
    },
    "temporal-poc": {
      eyebrow: "Distributed Systems & Orchestration",
      title: "Temporal.io Workflow POC",
      image: "",
      metrics: [
        { value: "Durable", label: "Workflow Execution" },
        { value: "+15%", label: "Fault Tolerance" },
        { value: "NestJS", label: "TypeScript API" },
      ],
      desc: "Stateful workflow orchestration engine built with Temporal.io and NestJS to coordinate long-running multi-step approval flows, resilient external API retries, and deterministic state recovery.",
      highlights: [
        "Modeled long-running multi-step workflows with durable execution timers, signals, and deterministic replay.",
        "Integrated retry policies and dead-letter observability into a clean NestJS TypeScript service layer.",
      ],
      tags: ["Temporal.io", "NestJS", "TypeScript", "Workflow Orchestration"],
      github: "https://github.com/bhaskar552/Temporalio-POC",
    },
    "whatsapp-analyzer": {
      eyebrow: "Exploratory NLP & Data Analytics",
      title: "WhatsApp Chat Analyzer",
      image: "./assets/two.png",
      metrics: [
        { value: "Streamlit", label: "Interactive UI" },
        { value: "NLP", label: "Activity Heatmaps" },
        { value: "Pandas", label: "Log Parser" },
      ],
      desc: "Interactive Streamlit NLP & exploratory analytics application parsing exported WhatsApp chat transcripts into hourly/weekly activity heatmaps, monthly trends, word clouds, emoji distributions, and link/media statistics.",
      highlights: [
        "Built regex-driven multi-format WhatsApp log ingestion into structured Pandas time-series frames.",
        "Visualized participant engagement metrics, top word clouds, emoji counts, and activity heatmaps via Matplotlib.",
      ],
      tags: ["Python", "Streamlit", "Pandas", "Matplotlib", "NLP"],
      github: "https://github.com/bhaskar552/Whatsapp-Chat-Analyzer",
    },
    memories: {
      eyebrow: "Full-Stack Social Journaling",
      title: "Memories",
      image: "./assets/three.png",
      metrics: [
        { value: "MERN", label: "Document Store" },
        { value: "REST API", label: "CRUD Feeds" },
        { value: "Tagged", label: "Media Stories" },
      ],
      desc: "Full-stack MERN social journaling application enabling users to publish, browse, and curate life moments with rich media cards, tagged stories, and persistent MongoDB document storage.",
      highlights: [
        "Implemented RESTful CRUD endpoints in Express & MongoDB for rich media stories and tag filtering.",
        "Built responsive React card feeds with create/update flows and clean editorial previews.",
      ],
      tags: ["MongoDB", "Express", "React", "Node.js"],
      github: "https://github.com/bhaskar552/Memories",
    },
  };

  const modal = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  let lastFocusedEl = null;

  function openProjectModal(projectId) {
    const p = PROJECTS[projectId];
    if (!p || !modal) return;
    lastFocusedEl = document.activeElement;

    document.getElementById("modal-eyebrow").textContent = p.eyebrow;
    document.getElementById("modal-title").textContent = p.title;
    document.getElementById("modal-desc").textContent = p.desc;

    const imgEl = document.getElementById("modal-image");
    if (p.image) {
      imgEl.src = p.image;
      imgEl.alt = `${p.title} preview`;
      imgEl.hidden = false;
    } else {
      imgEl.hidden = true;
    }

    const metricsEl = document.getElementById("modal-metrics");
    metricsEl.innerHTML = "";
    if (p.metrics?.length) {
      p.metrics.forEach((m) => {
        const box = document.createElement("div");
        box.className = "modal-metric";
        box.innerHTML = `<strong>${m.value}</strong><span>${m.label}</span>`;
        metricsEl.appendChild(box);
      });
      metricsEl.hidden = false;
    } else {
      metricsEl.hidden = true;
    }

    const listEl = document.getElementById("modal-highlights");
    listEl.innerHTML = "";
    p.highlights.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      listEl.appendChild(li);
    });

    const tagsEl = document.getElementById("modal-tags");
    tagsEl.innerHTML = "";
    p.tags.forEach((t) => {
      const chip = document.createElement("span");
      chip.className = "tech-chip";
      chip.textContent = t;
      tagsEl.appendChild(chip);
    });

    const actionsEl = document.getElementById("modal-actions");
    actionsEl.innerHTML = "";
    if (p.github) {
      actionsEl.appendChild(makeBracketLink("View on GitHub", p.github));
    }
    if (p.demo) {
      actionsEl.appendChild(makeBracketLink("Open Live Demo", p.demo));
    }

    modal.hidden = false;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  }

  function makeBracketLink(label, href) {
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.className = "bracket-btn";
    a.innerHTML = `
      <span class="corner corner--tl" aria-hidden="true"></span>
      <span class="corner corner--tr" aria-hidden="true"></span>
      <span class="corner corner--bl" aria-hidden="true"></span>
      <span class="corner corner--br" aria-hidden="true"></span>
      ${label} &#8599;
    `;
    return a;
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll("[data-project]").forEach((el) => {
    const id = el.getAttribute("data-project");
    el.addEventListener("click", () => openProjectModal(id));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectModal(id);
      }
    });
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeProjectModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProjectModal();
  });

  /* ------------------------------------------------------------------ */
  /* 9. SCROLL REVEAL + SECTION HEADING MONOGRAM SCRAMBLE               */
  /* ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            entry.target.querySelectorAll("[data-monogram]").forEach((slot) => {
              mountMonogramSlot(slot, true);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
