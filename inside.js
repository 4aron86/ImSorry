/* The room inside the cabin. The still parts are painted once on two sheets
   (behind and in front of the fire); each frame only adds what moves. */
window.Inside = (() => {
'use strict';

const { TAU, seeded, glow, rr, poly } = Art;

let W = 0, H = 0, S = 1, L = null, back = null, front = null, spark = null;
let lights = [], candles = [];

function sheet() {
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * S); cv.height = Math.round(H * S);
  const c = cv.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0);
  return [cv, c];
}

function layout() {
  const tall = H > W * 1.05;
  const u = tall ? Math.min(W / 640, H / 1150) : Math.min(W / 1380, H / 800);
  const floor = H * (tall ? .71 : .73);
  const tree = W * (tall ? .34 : .43);
  return {
    tall, u, floor, tree,
    hearth: W * (tall ? .78 : .77),
    f: u * (tall ? .86 : 1),            /* the fireplace is a little smaller on a narrow screen */
    ceil: Math.max(H * (tall ? .12 : .15), floor - 600 * u),
    win: tall ? { x: W * .05, y: floor - 500 * u, w: 128 * u, h: 165 * u }
              : { x: W * .60 - 62 * u, y: floor - 395 * u, w: 124 * u, h: 178 * u },
    note: { x: tree + 12 * u, y: floor - 160 * u, s: Math.max(24, 46 * u) },   /* pinned to the tree */
    gift: { x: tree + 22 * u, y: floor + 62 * u, w: Math.max(52, 100 * u), h: Math.max(38, 72 * u) }
  };
}

const linear = (c, x0, y0, x1, y1, ...stops) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
};
const ell = (c, x, y, rx, ry, fill, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fillStyle = fill; c.fill(); };
const line = (c, x0, y0, x1, y1, colour, width) => { c.strokeStyle = colour; c.lineWidth = width; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };

function light(c, x, y, size, twinkle = true) {
  glow(c, x, y, size * 4.6, 'rgba(255,196,96,.5)', 'rgba(255,196,96,0)');
  c.fillStyle = '#fff4cd'; c.beginPath(); c.arc(x, y, size, 0, TAU); c.fill();
  if (twinkle) lights.push({ x, y, r: size, p: (x * 7.3 + y * 3.1) % TAU });
}

/* a thick round timber between two points */
function beam(c, x0, y0, x1, y1, width) {
  const a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  c.save(); c.translate(x0, y0); c.rotate(a);
  c.fillStyle = 'rgba(20,6,0,.4)'; rr(c, 0, -width / 2 + width * .22, len, width, width * .4); c.fill();
  c.fillStyle = linear(c, 0, -width / 2, 0, width / 2, '#c8823f', '#8b4f22', '#43200b');
  rr(c, 0, -width / 2, len, width, width * .4); c.fill();
  const r = seeded(Math.round(len));
  for (let i = 0; i < len / 30; i++) {
    const x = r(4, len - 24), y = r(-width * .3, width * .3);
    line(c, x, y, x + r(10, 24), y + r(-1, 1), 'rgba(58,26,6,.45)', 1);
  }
  c.restore();
}

/* garland of fir and lights following a list of points */
function garland(c, pts, thick, r) {
  for (let s = 1; s < pts.length; s++) {
    const [x0, y0] = pts[s - 1], [x1, y1] = pts[s];
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (thick * .32)));
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let k = 0; k < 9; k++) {
        const a = r(0, TAU), len = thick * r(.4, .95);
        line(c, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len * .8, ['#123c22', '#1f5a31', '#347440', '#0e2d1b'][k % 4], Math.max(.8, thick * .1));
      }
      if (i % 3 === 1) light(c, x + r(-.4, .4) * thick, y + r(-.4, .4) * thick, Math.max(.9, thick * .11));
      if (i % 9 === 5) ball(c, x, y + thick * .4, thick * .24, '#c92f34');
    }
  }
}

function ball(c, x, y, rad, colour) {
  ell(c, x, y, rad, rad, colour);
  const g = c.createRadialGradient(x - rad * .35, y - rad * .4, 0, x, y, rad);
  g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(40,0,0,.45)');
  ell(c, x, y, rad, rad, g);
}

/* ---------- walls, ceiling, floor ---------- */

function walls(c, r) {
  const { u, floor, ceil } = L, lh = Math.max(18, 46 * u);
  for (let y = floor - lh; y > -lh; y -= lh) {
    c.fillStyle = linear(c, 0, y, 0, y + lh, '#b4713a', '#8a4d22', '#4d250d');
    c.fillRect(0, y, W, lh + 1);
    line(c, 0, y + lh - 1, W, y + lh - 1, 'rgba(232,186,128,.28)', Math.max(1, 2.4 * u));
    for (let i = 0; i < W / 55; i++) {
      const x = r(0, W), gy = y + r(lh * .22, lh * .78);
      c.strokeStyle = 'rgba(66,28,6,.4)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x, gy); c.quadraticCurveTo(x + 18 * u, gy + r(-3, 3), x + r(28, 66) * u, gy); c.stroke();
      if (i % 9 === 0) ell(c, x, gy, 6 * u, 3 * u, 'rgba(62,26,6,.6)');
    }
  }
  c.fillStyle = linear(c, 0, 0, 0, floor, 'rgba(24,8,2,.66)', 'rgba(24,8,2,.2)', 'rgba(24,8,2,.08)');
  c.fillRect(0, 0, W, floor);

  /* vaulted ceiling with its trusses */
  c.fillStyle = linear(c, 0, 0, 0, ceil, '#2c1507', '#58301280');
  c.fillRect(0, 0, W, ceil);
  for (let x = -ceil; x < W + ceil; x += 34 * u + 6) line(c, x, ceil, x + (x < W / 2 ? ceil * .7 : -ceil * .7), 0, 'rgba(160,92,40,.35)', Math.max(1, 3 * u));
  const t = Math.max(14, 40 * u), mid = W * .5;
  beam(c, -20, ceil - t * .2, mid * .72, -t, t * .8);
  beam(c, W + 20, ceil - t * .2, W - mid * .72, -t, t * .8);
  beam(c, W * .2, ceil, W * .34, -t, t * .62);
  beam(c, W * .8, ceil, W * .66, -t, t * .62);
  beam(c, -10, ceil, W + 10, ceil, t);
}

function floorboards(c, r) {
  const { u, floor } = L;
  c.fillStyle = linear(c, 0, floor, 0, H, '#5a2d10', '#9a5a27', '#6b3814');
  c.fillRect(0, floor, W, H - floor);
  const vx = W * .5, vy = floor - 340 * u, step = Math.max(34, 84 * u);
  for (let x = -W; x < W * 2; x += step) {
    const k = (H - vy) / (floor - vy);
    line(c, x, floor, vx + (x - vx) * k, H, 'rgba(40,14,2,.55)', Math.max(1, 2 * u));
  }
  for (let i = 0; i < W * (H - floor) / 2600; i++) {
    const x = r(0, W), y = r(floor + 4, H);
    line(c, x, y, x + r(14, 60) * u, y + r(-1, 1), i % 5 ? 'rgba(52,20,4,.3)' : 'rgba(255,196,130,.14)', 1);
  }
  c.fillStyle = linear(c, 0, floor, 0, floor + 40 * u, 'rgba(20,6,0,.55)', 'rgba(20,6,0,0)');
  c.fillRect(0, floor, W, 40 * u);
  line(c, 0, floor, W, floor, '#3a1b08', Math.max(2, 5 * u));
}

function windowOnNight(c, r) {
  const { x, y, w, h } = L.win, f = Math.max(5, w * .09);
  c.fillStyle = '#4a2410'; c.fillRect(x - f * 1.7, y - f * 1.7, w + f * 3.4, h + f * 3.4);
  c.fillStyle = '#9a5c2a'; c.fillRect(x - f, y - f, w + f * 2, h + f * 2);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = linear(c, 0, y, 0, y + h, '#132a5e', '#4f76b4'); c.fillRect(x, y, w, h);
  const night = { r, body: '#173266', shade: '#0e2450', snow: 'rgba(220,235,255,.85)', snowShade: 'rgba(150,180,230,.6)' };
  for (let i = 0; i < 6; i++) Art.pine(c, x + w * (i / 5) + r(-6, 6), y + h * r(.92, 1.02), h * r(.42, .72), night);
  ell(c, x + w / 2, y + h * 1.03, w * .8, h * .13, '#d8e6ff');
  c.restore();
}

function windowBars() {
  const { x, y, w, h } = L.win, f = Math.max(5, w * .09), c = back[1];
  line(c, x + w / 2, y, x + w / 2, y + h, '#8a5026', f * .55);
  line(c, x, y + h / 2, x + w, y + h / 2, '#8a5026', f * .55);
  c.fillStyle = '#a9672f'; c.fillRect(x - f * 2.2, y + h + f, w + f * 4.4, f);
}

/* swags of fir hung along the big beam */
function beamGarland(c, r) {
  const { u, ceil } = L, n = Math.max(2, Math.round(W / (300 * u))), y = ceil + 18 * u, pts = [];
  for (let i = 0; i <= n * 8; i++) pts.push([W * i / (n * 8), y + Math.sin(i / 8 * Math.PI % Math.PI) * 34 * u]);
  garland(c, pts, 13 * u, r);
}

/* ---------- stairs ---------- */

function stairs(c, r) {
  const { u, floor, tall } = L;
  const x0 = W * (tall ? .46 : .325), x1 = -30, y0 = floor, y1 = floor - (tall ? 340 : 390) * u;
  const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  poly(c, [[x0, y0], [x1, y1], [x1, y0]], 'rgba(36,13,3,.55)');
  const n = 11;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at(i / n), [bx, by] = at((i + 1) / n);
    c.fillStyle = '#5b2d10'; c.fillRect(bx, by, ax - bx, ay - by);
    c.fillStyle = '#b9763a'; c.fillRect(bx - 4 * u, by, ax - bx + 8 * u, Math.max(3, 9 * u));
  }
  beam(c, x0, y0, x1, y1, 30 * u);
  const rail = 128 * u;
  for (let i = 0; i <= 14; i++) {
    const [x, y] = at(i / 14);
    line(c, x, y, x, y - rail, '#4a2410', Math.max(2, 13 * u));
    line(c, x - 2.5 * u, y, x - 2.5 * u, y - rail, '#b4712f', Math.max(1, 5 * u));
  }
  beam(c, x0, y0 - rail, x1, y1 - rail, 20 * u);
  c.fillStyle = linear(c, x0 - 14 * u, 0, x0 + 14 * u, 0, '#c4813c', '#562a0e');
  rr(c, x0 - 14 * u, y0 - rail - 30 * u, 28 * u, rail + 34 * u, 8 * u); c.fill();
  const swag = [];
  for (let i = 0; i <= 24; i++) {
    const [x, y] = at(i / 24);
    swag.push([x, y - rail + 4 * u + Math.abs(Math.sin(i / 24 * Math.PI * 4)) * 32 * u]);
  }
  garland(c, swag, 20 * u, r);
}

/* ---------- fireplace ---------- */

function hearthBox() {
  const { f: u, floor, hearth } = L;
  return { x: hearth - 100 * u, y: floor - 196 * u, w: 200 * u, h: 168 * u };
}

function stone(c, x, y, w, h, r) {
  const tones = ['#8d7a69', '#6f6055', '#a08a75', '#7d6c62', '#5e524b'];
  const j = () => r(-.07, .07) * Math.min(w, h);
  c.beginPath();
  c.moveTo(x + w * .2 + j(), y + j());
  c.quadraticCurveTo(x + w * .6, y - h * .06 + j(), x + w * .85 + j(), y + h * .05);
  c.quadraticCurveTo(x + w + j(), y + h * .2, x + w * .97, y + h * .66 + j());
  c.quadraticCurveTo(x + w * .94, y + h + j(), x + w * .66, y + h * .96);
  c.quadraticCurveTo(x + w * .2, y + h * 1.04 + j(), x + w * .08, y + h * .85);
  c.quadraticCurveTo(x - w * .03 + j(), y + h * .5, x + w * .04, y + h * .24);
  c.quadraticCurveTo(x + w * .06, y, x + w * .2 + j(), y);
  c.fillStyle = tones[Math.floor(r(0, tones.length))]; c.fill();
  c.fillStyle = linear(c, x, y, x + w * .4, y + h, 'rgba(255,226,190,.3)', 'rgba(255,226,190,0)', 'rgba(20,10,6,.45)'); c.fill();
}

function fireplace(c, r) {
  const { f: u, floor, hearth: cx, ceil } = L;
  const top = 330 * u, base = 390 * u;
  poly(c, [[cx - top / 2, 0], [cx + top / 2, 0], [cx + base / 2, floor], [cx - base / 2, floor]], '#3b2e27');
  c.save(); c.clip();
  const sh = Math.max(14, 40 * u);
  for (let y = 0, row = 0; y < floor; y += sh, row++) {
    for (let x = cx - base / 2 - (row % 2) * sh; x < cx + base / 2; ) {
      const sw = r(.9, 2.1) * sh;
      stone(c, x + 1.5, y + 1.5, sw - 3, sh - 3, r); x += sw;
    }
  }
  c.fillStyle = linear(c, cx - base / 2, 0, cx + base / 2, 0, 'rgba(20,8,2,.5)', 'rgba(20,8,2,0)', 'rgba(20,8,2,.55)');
  c.fillRect(cx - base / 2, 0, base, floor);
  c.fillStyle = linear(c, 0, 0, 0, floor, 'rgba(20,8,2,.36)', 'rgba(20,8,2,0)'); c.fillRect(cx - base / 2, 0, base, floor);
  c.restore();

  const o = hearthBox();
  for (let i = 0; i <= 8; i++) {   /* the arch */
    const a = Math.PI + i / 8 * Math.PI;
    stone(c, cx + Math.cos(a) * o.w * .56 - 20 * u, o.y + 46 * u + Math.sin(a) * 56 * u - 20 * u, 40 * u, 38 * u, r);
  }
  const mouth = () => {
    c.beginPath(); c.moveTo(o.x, o.y + o.h);
    c.lineTo(o.x, o.y + 40 * u); c.quadraticCurveTo(cx, o.y - 26 * u, o.x + o.w, o.y + 40 * u);
    c.lineTo(o.x + o.w, o.y + o.h); c.closePath();
  };
  mouth(); c.fillStyle = '#120804'; c.fill();
  c.strokeStyle = '#1c1613'; c.lineWidth = Math.max(3, 9 * u); c.stroke();

  /* the stone step in front */
  c.fillStyle = '#4c3f37'; c.fillRect(cx - 215 * u, floor - 26 * u, 430 * u, 50 * u);
  for (let x = cx - 215 * u; x < cx + 214 * u; ) {
    const sw = Math.min(r(70, 120) * u, cx + 215 * u - x);
    stone(c, x + 1, floor - 32 * u, sw - 2, 28 * u, r); x += sw;
  }

  /* mantel */
  const my = floor - 268 * u, mw = 400 * u;
  c.fillStyle = 'rgba(16,5,0,.45)'; c.fillRect(cx - mw / 2 + 8 * u, my + 30 * u, mw - 16 * u, 16 * u);
  c.fillStyle = linear(c, 0, my, 0, my + 34 * u, '#c4813e', '#8c4f22', '#4a240c');
  rr(c, cx - mw / 2, my, mw, 34 * u, 6 * u); c.fill();

  stocking(c, cx - 150 * u, my + 30 * u, u, -1);
  stocking(c, cx + 150 * u, my + 30 * u, u, 1);

  const swag = [];
  for (let i = 0; i <= 16; i++) swag.push([cx - mw / 2 + mw * i / 16, my + 6 * u + Math.abs(Math.sin(i / 16 * Math.PI * 3)) * 16 * u]);
  garland(c, swag, 19 * u, r);

  for (const [dx, tall] of [[-160, 52], [-126, 34], [126, 36], [162, 56]]) {
    const x = cx + dx * u, y = my - tall * u;
    c.fillStyle = linear(c, x - 8 * u, 0, x + 8 * u, 0, '#fff5dc', '#c9a877');
    rr(c, x - 8 * u, y, 16 * u, tall * u + 2, 3 * u); c.fill();
    candles.push({ x, y: y - 2 * u, s: 7 * u });
  }

  /* wreath */
  const wy = Math.max(ceil + 60 * u, my - 128 * u), rad = 60 * u;
  for (let i = 0; i < 620; i++) {
    const a = r(0, TAU), d = rad + r(-.22, .22) * rad, x = cx + Math.cos(a) * d, y = wy + Math.sin(a) * d, t = a + r(.7, 2.4);
    line(c, x, y, x + Math.cos(t) * rad * .24, y + Math.sin(t) * rad * .24, ['#143f24', '#245f33', '#3a7c42'][i % 3], Math.max(.8, 2.4 * u));
  }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2; ball(c, cx + Math.cos(a) * rad, wy + Math.sin(a) * rad, 6.5 * u, i % 3 ? '#c62c33' : '#e2b65a'); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; light(c, cx + Math.cos(a) * rad * 1.04, wy + Math.sin(a) * rad * 1.04, Math.max(.8, 2 * u)); }
}

function stocking(c, x, y, u, dir) {
  c.save(); c.translate(x, y); c.scale(dir * u, u);
  line(c, 0, -6, 0, 12, '#e8d8b8', 2);
  c.beginPath();
  c.moveTo(-24, 10); c.lineTo(24, 10); c.lineTo(22, 84); c.quadraticCurveTo(30, 100, 48, 108);
  c.quadraticCurveTo(58, 126, 38, 134); c.quadraticCurveTo(14, 140, -10, 118); c.quadraticCurveTo(-24, 104, -23, 84); c.closePath();
  c.fillStyle = linear(c, -24, 0, 40, 130, '#c4333a', '#7e1620'); c.fill();
  c.save(); c.clip();
  c.fillStyle = '#f1e6d2';
  c.fillRect(-30, 46, 60, 6); c.fillRect(-30, 76, 60, 6);
  for (let i = -2; i <= 2; i++) poly(c, [[i * 12, 57], [i * 12 + 5, 64], [i * 12, 71], [i * 12 - 5, 64]], '#f1e6d2');
  ell(c, 46, 122, 15, 17, '#f1e6d2');
  c.restore();
  rr(c, -28, 8, 56, 22, 7); c.fillStyle = linear(c, 0, 8, 0, 30, '#fffaf0', '#d9ccb4'); c.fill();
  c.restore();
}

/* ---------- furniture ---------- */

function plaid(c, size, base, wide, thin) {
  const p = document.createElement('canvas'), n = Math.max(16, Math.round(size));
  p.width = p.height = n;
  const g = p.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, n, n);
  g.fillStyle = wide; g.fillRect(n * .1, 0, n * .34, n); g.fillRect(0, n * .1, n, n * .34);
  g.fillStyle = thin; g.fillRect(n * .66, 0, Math.max(1, n * .06), n); g.fillRect(0, n * .66, n, Math.max(1, n * .06));
  return c.createPattern(p, 'repeat');
}

/* paint a shape with cloth or leather, then round it with light and shade */
function padded(c, x, y, w, h, rad, fill) {
  rr(c, x, y, w, h, rad);
  c.fillStyle = fill; c.fill();
  c.fillStyle = linear(c, x, y, x, y + h, 'rgba(255,214,168,.2)', 'rgba(255,214,168,0)', 'rgba(14,4,0,.55)'); c.fill();
  c.fillStyle = linear(c, x, y, x + w, y, 'rgba(14,4,0,.34)', 'rgba(14,4,0,0)', 'rgba(14,4,0,.36)'); c.fill();
  c.strokeStyle = 'rgba(20,6,0,.5)'; c.lineWidth = 1.2; c.stroke();
}

function lamp(c, x, y, u) {
  c.save(); c.translate(x, y); c.scale(u, u);
  ell(c, 0, 150, 70, 12, 'rgba(16,4,0,.4)');
  for (const lx of [-46, 40]) { c.fillStyle = '#4a240e'; c.fillRect(lx, 12, 8, 136); }
  c.fillStyle = linear(c, 0, 0, 0, 20, '#b8773a', '#5c2e12'); rr(c, -66, 4, 132, 18, 7); c.fill();
  ell(c, 0, -30, 27, 36, linear(c, -27, 0, 27, 0, '#e7d3ae', '#8d6a48'));
  for (let i = -1; i <= 1; i++) ell(c, i * 14, -28, 4.5, 9, '#8c2a37');
  c.fillStyle = '#3a2416'; c.fillRect(-4, -80, 8, 20); c.fillRect(-16, 2, 32, 4);
  poly(c, [[-44, -138], [44, -138], [66, -74], [-66, -74]], linear(c, 0, -138, 0, -74, '#ffdc98', '#fff0c4'));
  c.fillStyle = linear(c, -66, 0, 66, 0, 'rgba(120,56,10,.45)', 'rgba(120,56,10,0)', 'rgba(120,56,10,.5)'); c.fill();
  line(c, -66, -74, 66, -74, '#b98a4a', 4); line(c, -44, -138, 44, -138, '#b98a4a', 3);
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, x, y - 90 * u, 250 * u, 'rgba(255,168,72,.3)', 'rgba(255,168,72,0)');
  c.restore();
}

function armchair(c, x, y, u) {
  c.save(); c.translate(x, y); c.scale(u, u);
  const cloth = plaid(c, 46, '#4f2a22', 'rgba(132,36,36,.72)', 'rgba(206,164,106,.75)');
  ell(c, 0, 4, 175, 22, 'rgba(16,4,0,.5)');
  for (const lx of [-128, 112]) { c.fillStyle = '#35180a'; c.fillRect(lx, -30, 17, 34); }
  padded(c, -112, -292, 224, 210, 62, cloth);
  padded(c, -142, -240, 50, 160, 24, cloth); padded(c, 92, -240, 50, 160, 24, cloth);
  padded(c, -126, -84, 252, 60, 16, cloth);
  padded(c, -108, -124, 216, 52, 24, cloth);
  padded(c, -158, -156, 60, 130, 28, cloth); padded(c, 98, -156, 60, 130, 28, cloth);
  c.save(); c.translate(-2, -168); c.rotate(-.1);
  padded(c, -56, -50, 112, 96, 24, '#d8ccb6');
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4, d = 4 + (i % 9) * 3, px = Math.cos(a) * d, py = Math.sin(a) * d * .7;
    line(c, px, py, px + Math.cos(a * 1.7) * 11, py + Math.sin(a * 1.7) * 9, i % 2 ? '#2c6438' : '#1c4a2b', 2.4);
  }
  for (const [px, py] of [[-7, -3], [6, 3], [-1, 9]]) ball(c, px, py, 6, '#c62c33');
  c.restore();
  c.restore();
}

function sofa(c, x, y, u) {
  c.save(); c.translate(x, y); c.scale(u, u);
  const hide = linear(c, 0, -250, 0, 0, '#7c4022', '#5a2a15', '#35160a');
  ell(c, 20, 0, 260, 26, 'rgba(16,4,0,.55)');
  padded(c, -150, -262, 480, 180, 56, hide);
  padded(c, -160, -130, 500, 76, 30, hide);
  padded(c, -168, -76, 500, 72, 18, hide);
  padded(c, -226, -182, 104, 180, 46, hide);
  c.strokeStyle = 'rgba(255,190,140,.3)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-210, -152); c.quadraticCurveTo(-176, -186, -138, -156); c.stroke();
  for (let i = 0; i < 9; i++) ell(c, -212 + i * 9.4, -172 + Math.pow(i - 4, 2) * 1.2, 2.2, 2.2, '#c9a05c');
  c.save(); c.translate(-62, -172); c.rotate(-.14);
  padded(c, -62, -54, 124, 108, 24, '#9c222c');
  for (let i = 0; i < 6; i++) {
    c.save(); c.rotate(i * Math.PI / 3);
    line(c, 0, 0, 0, -36, '#f3e8d8', 3.5); line(c, 0, -22, 9, -31, '#f3e8d8', 2.5); line(c, 0, -22, -9, -31, '#f3e8d8', 2.5);
    c.restore();
  }
  c.restore();
  const throwCloth = plaid(c, 40, '#8f1f27', 'rgba(24,62,40,.75)', 'rgba(240,226,200,.8)');
  c.beginPath(); c.moveTo(-222, -168); c.quadraticCurveTo(-180, -202, -128, -170);
  c.lineTo(-106, -20); c.quadraticCurveTo(-138, -2, -166, -16); c.quadraticCurveTo(-190, -30, -212, -10); c.closePath();
  c.fillStyle = throwCloth; c.fill();
  c.fillStyle = linear(c, -222, 0, -106, 0, 'rgba(14,4,0,.45)', 'rgba(255,220,180,.08)', 'rgba(14,4,0,.4)'); c.fill();
  for (let i = 0; i < 13; i++) line(c, -208 + i * 8, -16, -209 + i * 8, 2, i % 2 ? '#8f1f27' : '#e8d8bc', 2.5);
  c.restore();
}

function rug(c, r) {
  const { u, floor, tree } = L;
  const y0 = floor + 34 * u, y1 = Math.min(H - 4, floor + 260 * u), cx = tree + 70 * u, a = 300 * u, b = 440 * u;
  const trap = k => {
    const h = (y1 - y0) * k;
    return [[cx - a + k * 160 * u, y0 + h], [cx + a - k * 160 * u, y0 + h], [cx + b - k * 180 * u, y1 - h], [cx - b + k * 180 * u, y1 - h]];
  };
  poly(c, trap(0), '#6b231f');
  poly(c, trap(.07), '#c39a62');
  poly(c, trap(.11), '#74282a');
  poly(c, trap(.22), '#b98d58');
  poly(c, trap(.26), '#5a2524');
  for (let i = 0; i < 240; i++) {
    const t = r(.04, .96), x = cx + r(-1, 1) * (a + (b - a) * t - 16 * u), y = y0 + (y1 - y0) * t, d = r(3, 8) * u;
    poly(c, [[x, y - d * .55], [x + d, y], [x, y + d * .55], [x - d, y]], i % 3 ? 'rgba(222,186,128,.5)' : 'rgba(36,52,72,.55)');
  }
  for (let x = cx - b; x < cx + b; x += 9 * u + 2) line(c, x, y1, x - 1, y1 + 9 * u, '#d9bd8a', Math.max(1, 2 * u));
}

/* ---------- tree and presents ---------- */

function tree(c, r) {
  const { u, floor, tree: cx } = L;
  const tall = 492 * u, foot = floor + 8 * u, tiers = 12, half = 168 * u;
  ell(c, cx, foot + 12 * u, half * .9, 24 * u, 'rgba(16,4,0,.5)');
  c.fillStyle = '#4a240e'; c.fillRect(cx - 14 * u, foot - 40 * u, 28 * u, 52 * u);
  const greens = ['#0d3320', '#16492b', '#216038', '#2f7643', '#4b8f4d'];
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1), base = foot - 34 * u - t * tall * .8, w = half * (1 - t * .84), rise = tall * (.2 - t * .06);
    c.beginPath(); c.moveTo(cx, base - rise);
    c.quadraticCurveTo(cx + w * .34, base - rise * .3, cx + w, base + 8 * u);
    for (let i = 1; i <= 8; i++) c.lineTo(cx + w - w * 2 * i / 8, base + (i % 2 ? -12 : 10) * u);
    c.quadraticCurveTo(cx - w * .34, base - rise * .3, cx, base - rise);
    c.fillStyle = greens[k % 2]; c.fill();
    const n = Math.round(150 * (1 - t * .6));
    for (let i = 0; i < n; i++) {
      const v = r(), x = cx + r(-1, 1) * w * (.2 + v * .8), y = base - rise * (1 - v) * .72 + r(-8, 10) * u;
      const dir = (x < cx ? Math.PI : 0) + (x < cx ? -1 : 1) * r(.1, .9);
      for (let q = -1; q <= 1; q++) line(c, x, y, x + Math.cos(dir + q * .6) * r(9, 18) * u, y + Math.sin(dir + q * .6) * r(9, 18) * u, greens[Math.floor(r(1, 5))], Math.max(.7, 2 * u));
    }
  }
  const at = () => {
    const t = Math.pow(r(), 1.25) * .93, y = foot - 40 * u - t * tall * .9;
    return [cx + r(-.92, .92) * half * (1 - t * .9), y];
  };
  for (let row = 0; row < 5; row++) {   /* strings of beads */
    const t = .08 + row * .18, y = foot - 40 * u - t * tall * .9, w = half * (1 - t * .9);
    for (let i = 0; i <= 26; i++) {
      const v = i / 26 * 2 - 1;
      ell(c, cx + v * w, y + (1 - v * v) * 26 * u - v * 10 * u, 2.6 * u, 2.6 * u, '#e9c46f');
    }
  }
  const colours = ['#c42a31', '#dfb257', '#f0e6d4', '#9e1d2b', '#c98f3c'];
  for (let i = 0; i < 46; i++) {
    const [x, y] = at();
    line(c, x, y - 16 * u, x, y - 8 * u, '#e9c46f', 1);
    ball(c, x, y, r(7, 11.5) * u, colours[i % colours.length]);
  }
  for (let i = 0; i < 120; i++) { const [x, y] = at(); light(c, x, y, Math.max(.8, r(1.8, 2.8) * u), i % 2 === 0); }

  const sy = foot - tall * 1.0, R = 30 * u;
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, cx, sy, R * 3.4, 'rgba(255,214,130,.6)', 'rgba(255,214,130,0)');
  c.restore();
  const star = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? R * .44 : R; star.push([cx + Math.cos(a) * d, sy + Math.sin(a) * d]); }
  poly(c, star, linear(c, cx - R, sy - R, cx + R, sy + R, '#fff7d8', '#eab64a'));
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, cx, foot - tall * .45, tall * .72, 'rgba(255,184,88,.17)', 'rgba(255,184,88,0)');
  c.restore();
}

/* a wrapped box standing on (x, bottom); lift raises its lid */
function box(c, x, bottom, w, h, paper, dark, ribbon, style, lift = 0) {
  const l = x - w / 2, top = bottom - h, lid = Math.max(6, h * .24), deep = h * .2;
  ell(c, x, bottom + 2, w * .66, h * .11, 'rgba(16,4,0,.45)');
  c.fillStyle = linear(c, l, 0, l + w, 0, paper, dark); c.fillRect(l, top + lid, w, h - lid);
  c.save(); c.beginPath(); c.rect(l, top + lid, w, h - lid); c.clip();
  c.fillStyle = 'rgba(255,245,225,.5)'; c.strokeStyle = 'rgba(255,245,225,.4)'; c.lineWidth = Math.max(1, w * .035);
  if (style === 1) for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) ell(c, l + j * w / 7 + (i % 2) * w / 14, top + lid + i * h * .24 + h * .1, w * .02, w * .02, 'rgba(255,245,225,.55)');
  if (style === 2) for (let i = -6; i < 12; i++) line(c, l + i * w * .14, bottom, l + i * w * .14 + h, bottom - h, 'rgba(255,245,225,.32)', Math.max(1, w * .035));
  c.restore();
  c.fillStyle = ribbon; c.fillRect(x - w * .075, top + lid, w * .15, h - lid);

  c.save(); c.translate(0, -lift);
  poly(c, [[l - w * .04, top], [l + w * .08, top - deep], [l + w * .92, top - deep], [l + w * 1.04, top]], paper);
  c.fillStyle = 'rgba(255,236,206,.2)'; c.fill();
  c.fillStyle = linear(c, l, 0, l + w, 0, paper, dark); c.fillRect(l - w * .04, top, w * 1.08, lid);
  c.fillStyle = 'rgba(14,3,0,.3)'; c.fillRect(l - w * .04, top + lid - 2, w * 1.08, 2);
  c.fillStyle = ribbon; c.fillRect(x - w * .075, top, w * .15, lid);
  poly(c, [[x - w * .075, top], [x - w * .045, top - deep], [x + w * .045, top - deep], [x + w * .075, top]], ribbon);
  const by = top - deep * .8;
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(x, by);
    c.bezierCurveTo(x + d * w * .14, by - h * .34, x + d * w * .34, by - h * .2, x + d * w * .24, by - h * .02);
    c.bezierCurveTo(x + d * w * .18, by + h * .05, x + d * w * .06, by + h * .02, x, by);
    c.strokeStyle = ribbon; c.lineWidth = Math.max(2, w * .065); c.stroke();
    line(c, x, by, x + d * w * .2, by + h * .2, ribbon, Math.max(2, w * .06));
  }
  ell(c, x, by, w * .055, h * .06, ribbon);
  c.restore();
}

function presents(c) {
  const { u, floor, tree: cx } = L;
  const list = [
    [-118, 4, 70, 70, '#a5262e', '#6d1119', '#eee0c4', 0],
    [118, 2, 62, 92, '#c9a574', '#8f6c42', '#a5262e', 2],
    [-58, 14, 90, 54, '#b98c5c', '#7d5631', '#8f1d27', 1],
    [66, 10, 84, 64, '#2f5c3d', '#163522', '#e6c374', 1],
    [-146, 40, 66, 44, '#e7dcc4', '#ab9a7c', '#a5262e', 2],
    [-72, 52, 74, 56, '#a5262e', '#6d1119', '#e6c374', 0],
    [142, 40, 80, 50, '#b98c5c', '#7d5631', '#2f5c3d', 0],
    [96, 60, 58, 42, '#e7dcc4', '#ab9a7c', '#8f1d27', 1]
  ];
  for (const [dx, dy, w, h, a, b, rib, style] of list) box(c, cx + dx * u, floor + dy * u, w * u, h * u, a, b, rib, style);
}

/* the sticky note pinned to the tree */
function stickyNote(c, x, y, s) {
  c.save(); c.translate(x, y); c.rotate(-.07); c.scale(s / 100, s / 100);
  const paper = (dx, dy, fill) => poly(c, [[-48 + dx, -46 + dy], [48 + dx, -46 + dy], [48 + dx, 22 + dy], [24 + dx, 48 + dy], [-48 + dx, 48 + dy]], fill);
  paper(5, 7, 'rgba(10,20,6,.45)');
  paper(0, 0, linear(c, -48, -46, 48, 48, '#fff08f', '#fbdc4a', '#efc52f'));
  c.beginPath(); c.moveTo(48, 22); c.quadraticCurveTo(28, 20, 22, 24); c.quadraticCurveTo(28, 34, 24, 48);
  c.quadraticCurveTo(34, 36, 48, 22); c.fillStyle = '#fff6b8'; c.fill();
  c.strokeStyle = 'rgba(150,110,0,.35)'; c.lineWidth = 2; c.stroke();
  ell(c, 6, -35, 9, 5, 'rgba(60,30,0,.3)');
  ball(c, 0, -42, 13, '#d52b31');
  c.restore();
}

/* ---------- build ---------- */

function paint(w, h, scale) {
  W = w; H = h; S = scale; L = layout();
  lights = []; candles = [];
  back = sheet(); front = sheet();
  const r = seeded(2512), b = back[1], f = front[1], { u, floor, tall } = L;

  walls(b, r);
  floorboards(b, r);
  beamGarland(b, r);
  windowOnNight(b, r);
  windowBars();
  stairs(b, r);
  fireplace(b, r);

  rug(f, r);
  lamp(f, W * (tall ? .12 : .275), floor - 100 * u, u * (tall ? .9 : 1));
  tree(f, r);
  presents(f);
  if (tall) {
    armchair(f, W * .11, Math.min(H * .95, floor + 290 * u), u * .9);
    sofa(f, W * 1.02, Math.min(H * .945, floor + 300 * u), u * .78);
  } else {
    armchair(f, W * .15, H * .945, u * 1.02);
    lamp(f, W * .945, floor - 105 * u, u);
    sofa(f, W * .9, H * .985, u * 1.02);
  }
  const vig = f.createRadialGradient(W / 2, floor - 120 * u, Math.min(W, H) * .25, W / 2, floor - 120 * u, Math.max(W, H) * .78);
  vig.addColorStop(0, 'rgba(14,4,0,0)'); vig.addColorStop(1, 'rgba(14,4,0,.6)');
  f.fillStyle = vig; f.fillRect(0, 0, W, H);

  spark = document.createElement('canvas'); spark.width = spark.height = 48;
  glow(spark.getContext('2d'), 24, 24, 24, 'rgba(255,226,160,.95)', 'rgba(255,196,96,0)');
}

/* ---------- what moves ---------- */

function flame(c, x, y, w, h, sway, colour) {
  c.beginPath(); c.moveTo(x - w / 2, y);
  c.bezierCurveTo(x - w * .7, y - h * .4, x - w * .08 + sway, y - h * .58, x + sway * 1.6, y - h);
  c.bezierCurveTo(x + w * .14 + sway, y - h * .56, x + w * .7, y - h * .38, x + w / 2, y);
  c.closePath(); c.fillStyle = colour; c.fill();
}

function fire(c, t) {
  const o = hearthBox(), { f: u, hearth: cx } = L, base = o.y + o.h - 20 * u;
  c.save();
  c.beginPath(); c.moveTo(o.x, o.y + o.h); c.lineTo(o.x, o.y + 40 * u);
  c.quadraticCurveTo(cx, o.y - 26 * u, o.x + o.w, o.y + 40 * u); c.lineTo(o.x + o.w, o.y + o.h); c.clip();
  c.globalCompositeOperation = 'lighter';
  glow(c, cx, base, o.w * .7, 'rgba(255,110,30,.5)', 'rgba(255,110,30,0)');
  for (let i = 0; i < 7; i++) {
    const x = cx + (i - 3) * 22 * u, k = 1 - Math.abs(i - 3) * .13;
    const h = (84 + 22 * Math.sin(t * 7 + i * 2.1) + 12 * Math.sin(t * 13 + i)) * u * k, sway = Math.sin(t * 4.3 + i * 1.7) * 9 * u;
    flame(c, x, base, 46 * u, h, sway, 'rgba(230,74,12,.5)');
    flame(c, x, base, 30 * u, h * .72, sway * .7, 'rgba(255,152,30,.55)');
    flame(c, x, base, 15 * u, h * .42, sway * .4, 'rgba(255,232,150,.6)');
  }
  c.globalCompositeOperation = 'source-over';
  for (const [a, b, tilt] of [[-62, 4, .22], [58, 6, -.2], [-4, 12, .03]]) {
    c.save(); c.translate(cx + a * u, base + b * u); c.rotate(tilt);
    c.fillStyle = '#3a1c0c'; rr(c, -54 * u, -10 * u, 108 * u, 20 * u, 9 * u); c.fill();
    ell(c, 52 * u, 0, 7 * u, 9 * u, '#b8682c');
    line(c, -40 * u, 6 * u, 34 * u, 7 * u, 'rgba(255,130,40,.7)', 2.4 * u);
    c.restore();
  }
  c.restore();
}

function draw(c, t, lift) {
  c.drawImage(back[0], 0, 0, W, H);

  /* snow past the window */
  const { x, y, w, h } = L.win;
  c.save(); c.beginPath(); c.rect(x, y, w / 2 - 3, h / 2 - 3); c.rect(x + w / 2 + 3, y, w / 2 - 3, h / 2 - 3);
  c.rect(x, y + h / 2 + 3, w / 2 - 3, h / 2 - 3); c.rect(x + w / 2 + 3, y + h / 2 + 3, w / 2 - 3, h / 2 - 3); c.clip();
  c.fillStyle = 'rgba(240,248,255,.85)';
  for (let i = 0; i < 22; i++) {
    const fy = (i * 47.3 + t * (11 + (i % 4) * 4)) % h, fx = (i * 29.7 + Math.sin(t + i) * 6 + w) % w;
    c.beginPath(); c.arc(x + fx, y + fy, .8 + (i % 3) * .5, 0, TAU); c.fill();
  }
  c.restore();

  fire(c, t);
  c.drawImage(front[0], 0, 0, W, H);

  c.save(); c.globalCompositeOperation = 'lighter';
  const flicker = .14 + .025 * Math.sin(t * 9) + .018 * Math.sin(t * 23);
  glow(c, L.hearth, L.floor - 70 * L.u, 330 * L.u, `rgba(255,122,40,${flicker.toFixed(3)})`, 'rgba(255,122,40,0)');
  for (const k of candles) {
    const s = k.s * (1 + .12 * Math.sin(t * 11 + k.x));
    c.globalAlpha = .7; c.drawImage(spark, k.x - s * 3, k.y - s * 4, s * 6, s * 6); c.globalAlpha = 1;
    flame(c, k.x, k.y, s, s * 2.3, Math.sin(t * 6 + k.x) * s * .12, 'rgba(255,208,110,.95)');
  }
  for (const l of lights) {
    const a = Math.sin(t * 2.2 + l.p);
    if (a <= .2) continue;
    const d = l.r * 9;
    c.globalAlpha = (a - .2) * .8; c.drawImage(spark, l.x - d / 2, l.y - d / 2, d, d);
  }
  c.restore();

  /* drawn after the tree lights, so none of them twinkle over it */
  stickyNote(c, L.note.x, L.note.y, L.note.s);

  const g = L.gift;
  box(c, g.x, g.y, g.w, g.h, '#8c2a37', '#571520', '#dcb45e', 0, lift * g.h * .5);
}

/* where the one present that opens can be touched */
function gift() {
  const g = L.gift;
  return { x: g.x - g.w * .56, y: g.y - g.h * 1.4, w: g.w * 1.12, h: g.h * 1.45 };
}

/* where the star on top of the tree can be touched */
function star() {
  const x = L.tree, y = L.floor - 484 * L.u, hit = Math.max(48, 80 * L.u);
  return { x: x - hit / 2, y: y - hit / 2, w: hit, h: hit };
}

/* where the sticky note can be touched: a little larger than the paper */
function note() {
  const { x, y, s } = L.note, hit = Math.max(48, s * 1.5);
  return { x: x - hit / 2, y: y - hit / 2, w: hit, h: hit };
}

return { paint, draw, gift, note, star };
})();
