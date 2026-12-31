const stage = document.getElementById("stage");
const rose = document.getElementById("rose");
const roseTilt = document.getElementById("roseTilt");
const replayBtn = document.getElementById("replayBtn");
const letterBtn = document.getElementById("letterBtn");
const letterBtnLabel = document.getElementById("letterBtnLabel");
const letterBtnIcon = letterBtn.querySelector(".open-letter-icon");
const letterOverlay = document.getElementById("letterOverlay");
const letterText = document.getElementById("letterText");

const PHRASE = "Te amo, Al";
const LETTER_MESSAGE =
  "Termino el año 2026 teniéndote en mi mente y tú teniendo mi corazón en tus manos, te amaré hasta que esta rosa se marchite...";

let isLetterOpen = false;
let letterTimer = null;
let miniRoseTimer = null;

function fmtTransform(x, y, z, ry, rx, rz, scale) {
  return (
    `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) ` +
    `translate(-50%,-50%) ` +
    `rotateY(${ry.toFixed(1)}deg) ` +
    `rotateX(${rx.toFixed(1)}deg) ` +
    `rotateZ(${rz.toFixed(1)}deg) ` +
    `scale(${scale.toFixed(2)})`
  );
}

function addWord(fragment, opts) {
  const span = document.createElement("span");
  span.className = "rose-word";
  span.textContent = PHRASE;

  const ry = opts.ry ?? 0;
  const rx = opts.rx ?? 0;
  const rz = opts.rz ?? 0;
  const startScale = opts.startScale ?? 0.35;
  const startYOffset = opts.startYOffset ?? 18;
  const pull = opts.pull ?? 0.68;

  const tFrom = fmtTransform(
    opts.x * pull,
    opts.y + startYOffset,
    opts.z * pull,
    ry,
    rx,
    rz,
    startScale
  );
  const tTo = fmtTransform(opts.x, opts.y, opts.z, ry, rx, rz, 1);

  // Scatter destination so the exact same words float outward before reforming
  const outPush = 1.55 + Math.random() * 0.55;
  const outYOffset = -26 - Math.random() * 58;
  const outRZ = rz + (Math.random() * 44 - 22);
  const tOut = fmtTransform(
    opts.x * outPush,
    opts.y + outYOffset,
    opts.z * outPush,
    ry + (Math.random() * 38 - 19),
    rx + (Math.random() * 20 - 10),
    outRZ,
    0.72
  );

  const outDelay = Math.round(Math.random() * 220);
  const reformDelay = Math.round(Math.random() * 340);

  span.style.setProperty("--t-from", tFrom);
  span.style.setProperty("--t-to", tTo);
  span.style.setProperty("--t-out", tOut);
  span.style.setProperty("--out-delay", `${outDelay}ms`);
  span.style.setProperty("--reform-delay", `${reformDelay}ms`);
  span.style.setProperty("--scatter-opacity", (0.58 + Math.random() * 0.24).toFixed(2));
  span.style.setProperty("--hue", (opts.hue ?? 354).toFixed(0));
  span.style.setProperty("--sat", `${(opts.sat ?? 94).toFixed(0)}%`);
  span.style.setProperty("--light", `${(opts.light ?? 48).toFixed(0)}%`);
  span.style.setProperty("--opacity", (opts.opacity ?? 0.92).toFixed(2));
  span.style.setProperty("--size", `${(opts.size ?? 8.8).toFixed(1)}px`);
  span.style.setProperty("--weight", String(opts.weight ?? 600));
  span.style.setProperty("--delay", `${Math.round(opts.delay ?? 0)}ms`);
  span.style.setProperty("--dur", `${Math.round(opts.dur ?? 850)}ms`);

  fragment.appendChild(span);
}

// Smooth gentle S-curve for the stem (t = 0 bottom, t = 1 right under calyx)
function getStemPoint(t) {
  const y = 186 - t * 214; // +186 down to -28
  const x = Math.sin(t * Math.PI * 1.4 - 0.3) * 12 * (1 - t * 0.45);
  const z = Math.cos(t * Math.PI * 1.15) * 4 * (1 - t * 0.5);
  return { x, y, z };
}

function buildStem(fragment) {
  const count = 22;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const p = getStemPoint(t);
    const angle = i * 74;
    const rad = 4.2;
    const aRad = (angle * Math.PI) / 180;

    addWord(fragment, {
      x: p.x + Math.cos(aRad) * rad,
      y: p.y,
      z: p.z + Math.sin(aRad) * rad,
      ry: 90 - angle,
      rx: 0,
      rz: 0,
      hue: 124 + Math.round(t * 8),
      sat: 56 + t * 10,
      light: 28 + t * 12,
      opacity: 0.84 + t * 0.12,
      size: 8.6,
      weight: 600,
      delay: 100 + t * 1350,
      dur: 740,
      pull: 0.85,
      startYOffset: 10,
    });
  }
}

function buildThorns(fragment) {
  const specs = [
    { t: 0.23, side: 1, yaw: 18 },
    { t: 0.48, side: -1, yaw: -162 },
    { t: 0.72, side: 1, yaw: 140 },
  ];

  specs.forEach((spec, idx) => {
    const p = getStemPoint(spec.t);
    const yawRad = (spec.yaw * Math.PI) / 180;
    addWord(fragment, {
      x: p.x + Math.cos(yawRad) * 16,
      y: p.y,
      z: p.z + Math.sin(yawRad) * 16,
      ry: -spec.yaw,
      rx: 0,
      rz: spec.side * -16,
      hue: 354,
      sat: 48,
      light: 35,
      opacity: 0.86,
      size: 7.4,
      weight: 700,
      delay: 720 + idx * 170,
      dur: 640,
      pull: 0.7,
      startYOffset: 4,
    });
  });
}

function buildLeaf(fragment, cfg) {
  const base = getStemPoint(cfg.t);
  const yawRad = (cfg.yaw * Math.PI) / 180;
  const dirX = Math.cos(yawRad);
  const dirZ = Math.sin(yawRad);
  const sideX = -dirZ;
  const sideZ = dirX;

  // Uplifted, perky leaf silhouette (negative Y = upward in CSS 3D space)
  const rows = [
    { u: 0.16, width: 0, lift: -8 },
    { u: 0.36, width: cfg.maxWidth * 0.62, lift: -18 },
    { u: 0.56, width: cfg.maxWidth * 0.86, lift: -26 },
    { u: 0.78, width: cfg.maxWidth * 0.58, lift: -31 },
    { u: 0.98, width: 0, lift: -34 },
  ];

  rows.forEach((row, rIdx) => {
    const dist = 16 + row.u * cfg.length;
    const sides = row.width === 0 ? [0] : [-1, 0, 1];
    sides.forEach((side) => {
      const lateral = side * row.width;
      const isEdge = side !== 0;

      addWord(fragment, {
        x: base.x + dirX * dist + sideX * lateral,
        y: base.y + row.lift + Math.abs(side) * 2,
        z: base.z + dirZ * dist + sideZ * lateral,
        ry: 90 - cfg.yaw,
        // Gentle upward tilt facing slightly toward the light
        rx: 14 + row.u * 8,
        rz: side * -10,
        hue: isEdge ? 128 + rIdx * 2 : 122,
        sat: isEdge ? 68 : 58,
        light: isEdge ? 42 + rIdx * 2 : 31 + rIdx * 2,
        opacity: isEdge ? 0.9 : 0.95,
        size: isEdge ? 8.2 : 8.5,
        weight: isEdge ? 600 : 700,
        delay: cfg.baseDelay + rIdx * 130 + Math.abs(side) * 70,
        dur: 740,
        pull: 0.62,
        startYOffset: 8,
      });
    });
  });
}

function buildCalyx(fragment) {
  const baseY = -30;
  const sepalCount = 5;

  for (let s = 0; s < sepalCount; s++) {
    const angleDeg = (s / sepalCount) * 360 + 18;
    const rad = (angleDeg * Math.PI) / 180;

    const steps = [
      { r: 16, y: -4, rx: 32, light: 28 },
      { r: 30, y: -14, rx: 14, light: 34 },
      { r: 46, y: -12, rx: -22, light: 41 },
    ];

    steps.forEach((st, j) => {
      addWord(fragment, {
        x: Math.cos(rad) * st.r,
        y: baseY + st.y,
        z: Math.sin(rad) * st.r,
        ry: 90 - angleDeg,
        rx: st.rx,
        rz: 0,
        hue: 126 + j * 3,
        sat: 60,
        light: st.light,
        opacity: 0.9,
        size: 8.4,
        weight: 600,
        delay: 1700 + s * 90 + j * 100,
        dur: 740,
        pull: 0.56,
        startYOffset: 10,
      });
    });
  }
}

function buildRoseBlossom(fragment) {
  const baseY = -32;

  // Note on CSS rotateX when ry = 90 - angleDeg (word faces radially outward):
  //   positive rx => top tilts INWARD toward the center (cupping / closed bud)
  //   negative rx => top tilts OUTWARD away from the center (blooming petal lip)

  // 0) Filled lower base of the blossom so the rose never looks hollow from the side
  const baseRingCount = 12;
  for (let i = 0; i < baseRingCount; i++) {
    const angleDeg = (i / baseRingCount) * 360 + 8;
    const rad = (angleDeg * Math.PI) / 180;
    const r = i % 2 === 0 ? 22 : 34;
    const y = baseY - (i % 2 === 0 ? 24 : 32);

    addWord(fragment, {
      x: Math.cos(rad) * r,
      y,
      z: Math.sin(rad) * r,
      ry: 90 - angleDeg,
      rx: 28,
      rz: 0,
      hue: 350,
      sat: 94,
      light: i % 2 === 0 ? 28 : 34,
      opacity: 0.9,
      size: 8.2,
      weight: 600,
      delay: 2150 + i * 55,
      dur: 800,
      pull: 0.5,
      startYOffset: 14,
    });
  }

  // 1) Dense inner spiral heart (deep velvet burgundy -> rich ruby)
  const coreCount = 26;
  for (let i = 0; i < coreCount; i++) {
    const u = i / (coreCount - 1);
    const angleDeg = i * 137.508; // Golden angle spiral
    const rad = (angleDeg * Math.PI) / 180;
    const r = 6 + u * 24;
    const y = baseY - 40 - Math.sin(u * Math.PI * 0.82) * 38;

    addWord(fragment, {
      x: Math.cos(rad) * r,
      y,
      z: Math.sin(rad) * r,
      ry: 90 - angleDeg,
      rx: 30 - u * 18,
      rz: 0,
      hue: 348 + u * 5,
      sat: 95,
      light: 26 + u * 20,
      opacity: 0.88 + u * 0.1,
      size: 6.9 + u * 1.1,
      weight: 700,
      delay: 2450 + u * 1050,
      dur: 840,
      pull: 0.45,
      startYOffset: 16,
    });
  }

  // 2) Inner cupped petals (6 petals x 4 words = 24 words)
  const innerPetals = 6;
  for (let p = 0; p < innerPetals; p++) {
    const center = (p / innerPetals) * 360 + 10;
    const slots = [
      { dA: 0, r: 30, y: -44, rx: 22, light: 34, size: 8.2 },
      { dA: -14, r: 38, y: -60, rx: 10, light: 43, size: 8.5 },
      { dA: 14, r: 38, y: -60, rx: 10, light: 43, size: 8.5 },
      { dA: 0, r: 44, y: -76, rx: 2, light: 52, size: 8.9 },
    ];
    slots.forEach((slot, sIdx) => {
      const angleDeg = center + slot.dA;
      const rad = (angleDeg * Math.PI) / 180;
      addWord(fragment, {
        x: Math.cos(rad) * slot.r,
        y: baseY + slot.y,
        z: Math.sin(rad) * slot.r,
        ry: 90 - angleDeg,
        rx: slot.rx,
        rz: slot.dA * 0.22,
        hue: 352,
        sat: 96,
        light: slot.light,
        opacity: 0.92,
        size: slot.size,
        weight: sIdx === 3 ? 700 : 600,
        delay: 3100 + p * 100 + sIdx * 75,
        dur: 860,
        pull: 0.52,
        startYOffset: 16,
      });
    });
  }

  // 3) Middle lush cup (8 petals x 4 words = 32 words)
  const midPetals = 8;
  for (let p = 0; p < midPetals; p++) {
    const center = (p / midPetals) * 360 + 32;
    const slots = [
      { dA: 0, r: 46, y: -28, rx: 22, light: 36, size: 8.6 },
      { dA: -13, r: 58, y: -50, rx: -2, light: 48, size: 9.0 },
      { dA: 13, r: 58, y: -50, rx: -2, light: 48, size: 9.0 },
      { dA: 0, r: 66, y: -68, rx: -16, light: 56, size: 9.5 },
    ];
    slots.forEach((slot, sIdx) => {
      const angleDeg = center + slot.dA;
      const rad = (angleDeg * Math.PI) / 180;
      addWord(fragment, {
        x: Math.cos(rad) * slot.r,
        y: baseY + slot.y,
        z: Math.sin(rad) * slot.r,
        ry: 90 - angleDeg,
        rx: slot.rx,
        rz: slot.dA * 0.2,
        hue: 354,
        sat: 97,
        light: slot.light,
        opacity: 0.91,
        size: slot.size,
        weight: sIdx === 3 ? 700 : 600,
        delay: 3750 + p * 95 + sIdx * 70,
        dur: 880,
        pull: 0.55,
        startYOffset: 18,
      });
    });
  }

  // 4) Outer blooming skirt (7 petals x 6 words = 42 words)
  const outerPetals = 7;
  for (let p = 0; p < outerPetals; p++) {
    const center = (p / outerPetals) * 360 + 18;
    const slots = [
      { dA: -10, r: 56, y: -16, rx: 24, light: 35, size: 8.8 },
      { dA: 10, r: 56, y: -16, rx: 24, light: 35, size: 8.8 },
      { dA: -17, r: 74, y: -34, rx: -8, light: 47, size: 9.2 },
      { dA: 17, r: 74, y: -34, rx: -8, light: 47, size: 9.2 },
      { dA: -9, r: 87, y: -52, rx: -24, light: 57, size: 9.7 },
      { dA: 9, r: 87, y: -52, rx: -24, light: 57, size: 9.7 },
    ];
    slots.forEach((slot, sIdx) => {
      const angleDeg = center + slot.dA;
      const rad = (angleDeg * Math.PI) / 180;
      const isRim = sIdx >= 4;
      addWord(fragment, {
        x: Math.cos(rad) * slot.r,
        y: baseY + slot.y,
        z: Math.sin(rad) * slot.r,
        ry: 90 - angleDeg,
        rx: slot.rx,
        rz: slot.dA * 0.24,
        hue: isRim ? 356 : 354,
        sat: isRim ? 98 : 95,
        light: slot.light,
        opacity: isRim ? 0.95 : 0.88,
        size: slot.size,
        weight: isRim ? 700 : 600,
        delay: 4450 + p * 110 + sIdx * 65,
        dur: 900,
        pull: 0.58,
        startYOffset: 18,
      });
    });
  }
}

function buildGrassBase(fragment) {
  // Base anchored at the bottom of the stem (t = 0)
  const base = getStemPoint(0);
  const groundY = base.y + 4;

  // Soft glowing meadow disc underneath the grass words so the rose looks clearly grounded
  const disc = document.createElement("span");
  disc.className = "rose-ground-disc";
  disc.setAttribute("aria-hidden", "true");
  fragment.appendChild(disc);

  // Bright warm lime-meadow green (hue 78-96) clearly distinct from the darker emerald stem/leaves (122-132)
  const rings = [
    { count: 10, rMin: 22, rMax: 36, yVar: 5, rxBase: 34, lightMin: 48, lightMax: 60, size: 8.4, delayBase: 140 },
    { count: 12, rMin: 44, rMax: 64, yVar: 6, rxBase: 46, lightMin: 42, lightMax: 54, size: 8.7, delayBase: 320 },
  ];

  rings.forEach((ring, rIdx) => {
    for (let i = 0; i < ring.count; i++) {
      const angleDeg = (i / ring.count) * 360 + (rIdx * 15) + (Math.random() * 8 - 4);
      const rad = (angleDeg * Math.PI) / 180;
      const r = ring.rMin + (i % 2 === 0 ? 0 : (ring.rMax - ring.rMin));
      const y = groundY + (i % 3 - 1) * (ring.yVar * 0.6);

      addWord(fragment, {
        x: base.x + Math.cos(rad) * r,
        y,
        z: base.z + Math.sin(rad) * r,
        ry: 90 - angleDeg,
        rx: ring.rxBase + (i % 2 === 0 ? -6 : 6),
        rz: (i % 2 === 0 ? -1 : 1) * 4,
        hue: 78 + ((i * 7 + rIdx * 5) % 18),
        sat: 72 + (i % 3) * 6,
        light: ring.lightMin + (i % 2) * (ring.lightMax - ring.lightMin),
        opacity: rIdx === 0 ? 0.98 : 0.9,
        size: ring.size,
        weight: 700,
        delay: ring.delayBase + i * 55,
        dur: 760,
        pull: 0.72,
        startYOffset: 10,
      });
    }
  });
}

function buildSparkles(fragment) {
  const palette = ["#fff2f5", "#ff9bb0", "#ffe4b5", "#ffd6e0", "#c9f2a8"];
  const specs = [
    // Upper halo around the crimson blossom
    { x: -102, y: -124, z: 32, size: 4.5, color: palette[0], dur: 2.8, delay: 400 },
    { x: 96, y: -136, z: -28, size: 4.0, color: palette[2], dur: 3.4, delay: 950 },
    { x: 44, y: -156, z: 54, size: 3.8, color: palette[1], dur: 3.1, delay: 1400 },
    { x: -62, y: -148, z: -56, size: 4.2, color: palette[3], dur: 2.9, delay: 650 },
    { x: 118, y: -76, z: 18, size: 3.5, color: palette[0], dur: 3.6, delay: 1200 },
    { x: -116, y: -64, z: -24, size: 3.6, color: palette[1], dur: 3.2, delay: 200 },
    { x: 16, y: -98, z: 112, size: 4.0, color: palette[2], dur: 2.7, delay: 1700 },
    { x: -24, y: -92, z: -108, size: 3.8, color: palette[3], dur: 3.5, delay: 800 },
    // Delicate mid-level motes near stem and leaves
    { x: 76, y: 26, z: 42, size: 3.4, color: palette[0], dur: 3.3, delay: 1500 },
    { x: -82, y: 58, z: 26, size: 3.2, color: palette[4], dur: 3.8, delay: 500 },
    { x: 54, y: 112, z: -48, size: 3.0, color: palette[2], dur: 3.1, delay: 1100 },
    // Soft dewdrop sparkles resting near the grass base
    { x: -52, y: 174, z: 34, size: 3.2, color: palette[4], dur: 3.4, delay: 300 },
    { x: 58, y: 178, z: -26, size: 3.5, color: palette[2], dur: 2.9, delay: 1600 },
    { x: 8, y: 170, z: 62, size: 3.0, color: palette[0], dur: 3.6, delay: 900 },
  ];

  specs.forEach((sp) => {
    const dot = document.createElement("span");
    dot.className = "rose-sparkle";
    dot.setAttribute("aria-hidden", "true");
    dot.style.setProperty("--sp-pos", `translate3d(${sp.x}px, ${sp.y}px, ${sp.z}px)`);
    dot.style.setProperty("--sp-size", `${sp.size}px`);
    dot.style.setProperty("--sp-color", sp.color);
    dot.style.setProperty("--sp-dur", `${sp.dur}s`);
    dot.style.setProperty("--sp-delay", `${sp.delay}ms`);
    fragment.appendChild(dot);
  });
}

function buildRose() {
  const fragment = document.createDocumentFragment();

  buildGrassBase(fragment);
  buildStem(fragment);
  buildThorns(fragment);

  buildLeaf(fragment, {
    t: 0.54,
    yaw: 18,
    length: 84,
    maxWidth: 32,
    baseDelay: 980,
  });

  buildLeaf(fragment, {
    t: 0.34,
    yaw: 198,
    length: 76,
    maxWidth: 28,
    baseDelay: 1280,
  });

  buildCalyx(fragment);
  buildRoseBlossom(fragment);
  buildSparkles(fragment);

  rose.classList.remove("is-formed", "is-breaking", "is-reforming");
  rose.innerHTML = "";
  rose.appendChild(fragment);

  // Start the initial bloom transition on the next painted frame
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      rose.classList.add("is-formed");
    });
  });
}

function buildLetter() {
  const fragment = document.createDocumentFragment();
  const words = LETTER_MESSAGE.split(" ");
  const stepMs = 95;

  words.forEach((word, idx) => {
    const span = document.createElement("span");
    span.className = "letter-word";
    span.textContent = word;
    span.style.setProperty("--wd", `${180 + idx * stepMs}ms`);
    fragment.appendChild(span);

    if (idx < words.length - 1) {
      fragment.appendChild(document.createTextNode(" "));
    }
  });

  const divider = letterOverlay.querySelector(".letter-divider");
  if (divider) {
    divider.style.setProperty("--end-delay", `${260 + words.length * stepMs}ms`);
    divider.style.animation = "none";
    // Force reflow so the divider animation replays cleanly
    void divider.offsetWidth;
    divider.style.animation = "";
  }

  letterText.innerHTML = "";
  letterText.appendChild(fragment);
}

function showLetter() {
  if (isLetterOpen) return;
  isLetterOpen = true;
  clearTimeout(letterTimer);
  clearTimeout(miniRoseTimer);

  // Step 1: Break the big rose so the exact same words float outward in 3D space
  rose.classList.remove("is-formed", "is-reforming");
  rose.classList.add("is-breaking");
  letterBtnIcon.textContent = "✿";
  letterBtnLabel.textContent = "Back to Rose";
  letterBtn.setAttribute("aria-expanded", "true");

  // Step 2: Glide the rose frame smoothly down to mini size and reveal the letter
  letterTimer = setTimeout(() => {
    buildLetter();
    letterOverlay.classList.add("is-visible");
    letterOverlay.setAttribute("aria-hidden", "false");

    roseTilt.style.transform = "";
    stage.classList.add("is-letter-mode");
  }, 420);

  // Step 3: Pull the exact same floating words back together into the mini rose
  miniRoseTimer = setTimeout(() => {
    rose.classList.remove("is-breaking");
    rose.classList.add("is-reforming");
  }, 620);
}

function showRose() {
  clearTimeout(letterTimer);
  clearTimeout(miniRoseTimer);
  isLetterOpen = false;

  letterOverlay.classList.remove("is-visible");
  letterOverlay.setAttribute("aria-hidden", "true");
  letterBtnIcon.textContent = "✉";
  letterBtnLabel.textContent = "Open Letter";
  letterBtn.setAttribute("aria-expanded", "false");

  // Break the mini rose outward, glide back up, and reform the exact same words
  rose.classList.remove("is-formed", "is-reforming");
  rose.classList.add("is-breaking");

  letterTimer = setTimeout(() => {
    stage.classList.remove("is-letter-mode");
    roseTilt.style.transform = "";
  }, 280);

  miniRoseTimer = setTimeout(() => {
    rose.classList.remove("is-breaking");
    rose.classList.add("is-reforming");
  }, 500);
}

buildRose();

letterBtn.addEventListener("click", () => {
  if (isLetterOpen) {
    showRose();
  } else {
    showLetter();
  }
});

replayBtn.addEventListener("click", () => {
  clearTimeout(letterTimer);
  clearTimeout(miniRoseTimer);
  isLetterOpen = false;
  letterOverlay.classList.remove("is-visible");
  letterOverlay.setAttribute("aria-hidden", "true");
  letterBtnIcon.textContent = "✉";
  letterBtnLabel.textContent = "Open Letter";
  letterBtn.setAttribute("aria-expanded", "false");
  stage.classList.remove("is-letter-mode");
  roseTilt.style.transform = "";
  buildRose();
});

// Gentle tilt following pointer, throttled with rAF for smoothness
let tiltFrame = null;
let targetTiltX = -16;
let targetTiltZ = -2;

window.addEventListener("mousemove", (event) => {
  if (isLetterOpen) return;
  targetTiltX = -16 + (event.clientY / window.innerHeight - 0.5) * -12;
  targetTiltZ = -2 + (event.clientX / window.innerWidth - 0.5) * 5;
  if (tiltFrame !== null) return;
  tiltFrame = requestAnimationFrame(() => {
    if (!isLetterOpen) {
      roseTilt.style.transform = `rotateX(${targetTiltX.toFixed(1)}deg) rotateZ(${targetTiltZ.toFixed(1)}deg)`;
    }
    tiltFrame = null;
  });
});
