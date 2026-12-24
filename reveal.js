/* The portrait on the black paper. A light burst of little hearts appears,
   then settles into the picture stored in portrait.js, drawn in ASCII characters. */
window.Reveal = (() => {
"use strict";

const PT = window.PORTRAIT;
const cv = document.getElementById("reveal-canvas");
const ctx = cv.getContext("2d", { alpha: false });
const PAPER = "#0b0a0c";          // the black paper

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

const GLYPHS = [" ", ".", ":", "-", "=", "+", "*", "#", "%", "@"];
const COLOURS = PT.pal.map(c => `rgb(${c[0]},${c[1]},${c[2]})`).concat("#ffffff");
const WHITE = COLOURS.length - 1;
// the flying hearts take their colours from the present: gold, cream and wine
const TINTS = ["#dcb45e", "#f4e2b4", "#fff8e6", "#c8414d", "#8c2a37"];

// Only every EVERY-th particle is drawn while flying, to keep the burst light.
// The others appear as they land.
const EVERY = 14;

let Wd = 0, Hd = 0, CD = 8, px0 = 0, py0 = 0;
let N = 0, tx, ty, X, Y, VX, VY, born, home, landT, fp, fs, st, gx, gy, painted, tint, size;
let atlas = null, hearts = [];
const layer = document.createElement("canvas"), lctx = layer.getContext("2d");
let raf = 0, running = false, startAt = 0, last = 0, T = 0, resuming = false;

/* ---------- sprites ---------- */

// Every character is drawn once per colour, then copied, which is much faster than drawing text each time.
function buildSprites() {
  atlas = document.createElement("canvas");
  atlas.width = CD * GLYPHS.length;
  atlas.height = CD * COLOURS.length;
  const a = atlas.getContext("2d");
  a.textAlign = "center";
  a.textBaseline = "middle";
  a.font = `600 ${Math.max(5, CD * 1.42)}px "Courier New", monospace`;
  COLOURS.forEach((colour, p) => {
    for (let g = 1; g < GLYPHS.length; g++) {
      a.save();
      a.beginPath();
      a.rect(g * CD, p * CD, CD, CD);
      a.clip();
      a.fillStyle = a.shadowColor = colour;
      a.shadowBlur = Math.max(1, CD * 0.12);
      a.fillText(GLYPHS[g], g * CD + CD * 0.5, p * CD + CD * 0.49);
      a.restore();
    }
  });

  hearts = TINTS.map(colour => {
    const c = document.createElement("canvas"), s = CD * 3;
    c.width = c.height = s;
    const h = c.getContext("2d");
    h.fillStyle = h.shadowColor = colour;
    h.shadowBlur = s * 0.12;
    h.translate(s * 0.14, s * 0.14);
    h.scale(s * 0.72, s * 0.72);
    h.beginPath();
    h.moveTo(0.5, 0.88);
    h.bezierCurveTo(0.02, 0.56, 0.02, 0.13, 0.29, 0.13);
    h.bezierCurveTo(0.41, 0.13, 0.5, 0.22, 0.5, 0.31);
    h.bezierCurveTo(0.5, 0.22, 0.59, 0.13, 0.71, 0.13);
    h.bezierCurveTo(0.98, 0.13, 0.98, 0.56, 0.5, 0.88);
    h.fill();
    return c;
  });
}

/* ---------- particles ---------- */

function buildParticles() {
  const bin = atob(PT.data);
  const total = PT.cols * PT.rows;
  let n = 0;
  for (let k = 0; k < total; k++) if (bin.charCodeAt(k * 2) > 0) n++;
  N = n;
  tx = new Float32Array(N); ty = new Float32Array(N); X = new Float32Array(N); Y = new Float32Array(N);
  VX = new Float32Array(N); VY = new Float32Array(N); born = new Float32Array(N); home = new Float32Array(N); landT = new Float32Array(N);
  fp = new Uint8Array(N); fs = new Uint8Array(N); st = new Uint8Array(N);
  gx = new Uint8Array(N); gy = new Uint8Array(N); painted = new Uint16Array(N);
  tint = new Uint8Array(N); size = new Float32Array(N);
  let i = 0;
  const cxm = PT.cols / 2, cym = PT.rows * 0.4, maxd = Math.hypot(PT.cols / 2, PT.rows * 0.6);
  for (let k = 0; k < total; k++) {
    const sz = bin.charCodeAt(k * 2);
    if (!sz) continue;
    const col = k % PT.cols, row = (k / PT.cols) | 0;
    gx[i] = col; gy[i] = row;
    fs[i] = sz;
    fp[i] = bin.charCodeAt(k * 2 + 1);
    tint[i] = Math.floor(Math.random() * TINTS.length);
    size[i] = rand(1.2, 2.1);
    born[i] = 0.45 + Math.random() * 0.5;
    home[i] = 1.7 + 0.95 * (Math.hypot(col - cxm, row - cym) / maxd) + Math.random() * 0.55;
    i++;
  }
}

function updateParticles(dt) {
  const g = Hd * 0.62, drag = Math.exp(-1.1 * dt);
  for (let i = 0; i < N; i++) {
    const s = st[i];
    if (s === 2) continue;
    if (s === 0) {
      if (T < born[i]) continue;
      st[i] = 1;
      X[i] = Wd / 2 + rand(-1, 1) * CD * 4.5;
      Y[i] = Hd * 0.6 + rand(-0.8, 0.8) * CD * 1.8;
      const a = -Math.PI / 2 + rand(-1, 1) * 1.42, sp = Hd * rand(0.18, 0.72);
      VX[i] = Math.cos(a) * sp;
      VY[i] = Math.sin(a) * sp;
    }
    if (T < home[i]) {
      VY[i] += g * dt;
      VX[i] *= drag;
      VY[i] *= drag;
    } else {
      const u = clamp((T - home[i]) / 1.1, 0, 1);
      const k = lerp(8, 70, u * u), c = 2 * Math.sqrt(k) * 0.85, swirl = 0.8 * (1 - u);
      const ddx = tx[i] - X[i], ddy = ty[i] - Y[i];
      VX[i] += (k * (ddx - swirl * ddy) - c * VX[i]) * dt;
      VY[i] += (k * (ddy + swirl * ddx) - c * VY[i]) * dt;
      if (u >= 1 && Math.abs(ddx) + Math.abs(ddy) < CD * 0.5 && Math.abs(VX[i]) + Math.abs(VY[i]) < CD * 14) {
        X[i] = tx[i]; Y[i] = ty[i]; st[i] = 2; landT[i] = T;
        continue;
      }
    }
    X[i] += VX[i] * dt;
    Y[i] += VY[i] * dt;
  }
}

// Characters that have landed live on their own canvas, and only the ones that change are repainted.
function paintLanded() {
  const shim = ((performance.now() / 1000 * 0.42) % 1.9) - 0.15;
  for (let i = 0; i < N; i++) {
    if (st[i] !== 2) continue;
    let pal = fp[i], sz = fs[i];
    if (T - landT[i] < 0.13) { pal = WHITE; sz = 4; } else if (T > 5) {
      // a soft band of light drifts across the portrait
      const u = (gx[i] / PT.cols + (gy[i] / PT.rows) * 0.55) / 1.55;
      if (Math.abs(u - shim) < 0.035 && sz < 4) sz++;
    }
    const level = clamp(Math.floor((sz + 1) * 1.8 + (i % 3)), 1, 9);
    const code = 1 + pal * 10 + level;
    if (painted[i] === code) continue;
    const x = gx[i] * CD, y = gy[i] * CD;
    lctx.clearRect(x, y, CD, CD);
    lctx.drawImage(atlas, level * CD, pal * CD, CD, CD, x, y, CD, CD);
    painted[i] = code;
  }
}

function draw() {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, Wd, Hd);
  paintLanded();
  ctx.drawImage(layer, px0, py0);
  for (let i = 0; i < N; i += EVERY) {
    if (st[i] !== 1) continue;
    const d = size[i] * CD * 1.5;
    ctx.drawImage(hearts[tint[i]], X[i] - d / 2, Y[i] - d / 2, d, d);
  }
}

/* ---------- size, loop, opening and closing ---------- */

function layout() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const nw = Math.round(cv.clientWidth * dpr), nh = Math.round(cv.clientHeight * dpr);
  if (!nw || !nh) return;
  Wd = cv.width = nw;
  Hd = cv.height = nh;
  CD = Math.max(4, Math.floor(Math.min((Wd * 0.98) / PT.cols, (Hd * 0.94) / PT.rows)));
  px0 = Math.floor((Wd - PT.cols * CD) / 2);
  py0 = Math.floor((Hd - PT.rows * CD) * 0.5);
  layer.width = PT.cols * CD;
  layer.height = PT.rows * CD;
  buildSprites();
  if (!N) buildParticles();
  painted.fill(0);
  for (let i = 0; i < N; i++) {
    tx[i] = px0 + gx[i] * CD;
    ty[i] = py0 + gy[i] * CD;
    if (st[i] === 2) { X[i] = tx[i]; Y[i] = ty[i]; }
  }
}

function frame(ts) {
  if (!running) return;
  raf = requestAnimationFrame(frame);
  if (ts - last < 15) return;                 // no more than about 60 frames a second
  if (!startAt) startAt = ts;
  if (resuming) { startAt = ts - T * 1000; resuming = false; last = ts; }   // carry on from where it paused
  const dt = Math.min(1 / 30, last ? (ts - last) / 1000 : 0);
  last = ts;
  T = (ts - startAt) / 1000;
  updateParticles(dt);
  draw();
}

function open() {
  close();
  layout();
  running = true;
  startAt = 0; last = 0; T = 0;
  raf = requestAnimationFrame(frame);
}

/* the paper is turned over: stop drawing, keep the portrait as it is */
function pause() {
  running = false;
  cancelAnimationFrame(raf);
}

function resume() {
  if (running || !N) return;
  running = true; resuming = true;
  raf = requestAnimationFrame(frame);
}

function close() {
  running = false; resuming = false;
  cancelAnimationFrame(raf);
  if (!N) return;
  st.fill(0);
  painted.fill(0);
  lctx.clearRect(0, 0, layer.width, layer.height);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, cv.width, cv.height);
}

window.addEventListener("resize", () => { if (running) requestAnimationFrame(layout); });
cv.addEventListener("contextmenu", e => e.preventDefault());

return { open, close, pause, resume };
})();
