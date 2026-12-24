/* Drawing shared by the night scene and the walk up to the cabin:
   snowy pines, mountain ranges and the log cabin. */
window.Art = (() => {
'use strict';

const TAU = Math.PI * 2;

/* the same seed always draws the same picture */
function seeded(seed) {
  return (a = 0, b = 1) => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
  };
}

function glow(c, x, y, radius, inner, outer) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

/* ---------- pines ---------- */

/* One tree drawn bough by bough, with snow resting on each one.
   o: { r: random, body, shade, snow, snowShade, wide } */
function pine(c, x, by, h, o) {
  const r = o.r, w = h * (o.wide || .48), tiers = Math.max(5, Math.min(10, Math.round(h / 18)));
  c.fillStyle = o.shade;
  c.fillRect(x - h * .022, by - h * .14, h * .044, h * .16);
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1);
    const base = by - h * .09 - t * h * .72;
    const half = w * .5 * (1 - t * .8) * r(.86, 1.1);
    const tip = base - h * (.23 - t * .06);
    const lean = r(-.02, .02) * h;

    const teeth = Math.max(3, Math.round(6 - t * 3)), edge = [];
    for (let i = 0; i <= teeth * 2; i++) {
      const u = i / (teeth * 2), px = x + half - u * half * 2;
      const outer = 1 - Math.abs(px - x) / (half || 1);
      edge.push([px, base + (i % 2 ? -h * .022 : h * r(.006, .024)) - outer * h * .006]);
    }
    c.beginPath(); c.moveTo(x + lean, tip);
    c.quadraticCurveTo(x + half * .3, base - h * .07, edge[0][0], edge[0][1]);
    edge.forEach(p => c.lineTo(p[0], p[1]));
    c.quadraticCurveTo(x - half * .3, base - h * .07, x + lean, tip);
    c.fillStyle = k % 2 ? o.body : o.shade; c.fill();

    /* snow lies along the top of the bough, thicker on the moonlit left */
    c.beginPath(); c.moveTo(x + lean, tip);
    c.quadraticCurveTo(x - half * .3, base - h * .07, x - half * .94, base + h * .004);
    const n = 4;
    for (let i = 1; i <= n; i++) {
      const px = x - half * .94 + half * .94 * i / n;
      const y = base - h * .02 - (i / n) * h * .06;
      c.quadraticCurveTo(px - half * .12, y + h * r(.018, .038), px, y);
    }
    c.closePath(); c.fillStyle = o.snow; c.fill();
    c.beginPath(); c.moveTo(x + lean, tip);
    c.quadraticCurveTo(x + half * .3, base - h * .07, x + half * .8, base - h * .006);
    c.quadraticCurveTo(x + half * .45, base - h * .012, x + half * .3, base - h * .045);
    c.quadraticCurveTo(x + half * .2, base - h * .035, x + lean, tip);
    c.fillStyle = o.snowShade; c.fill();
  }
}

/* a jagged wall of far-off trees */
function treeline(c, r, x0, x1, ground, tall, colour, floor) {
  c.beginPath(); c.moveTo(x0, floor);
  for (let x = x0; x <= x1; ) {
    const step = tall * r(.28, .52), h = tall * r(.55, 1.15), y = ground(x);
    c.lineTo(x, y + 2);
    c.lineTo(x + step * .22, y - h * .45); c.lineTo(x + step * .13, y - h * .42);
    c.lineTo(x + step * .5, y - h);
    c.lineTo(x + step * .87, y - h * .42); c.lineTo(x + step * .78, y - h * .45);
    x += step;
  }
  c.lineTo(x1, floor); c.closePath(); c.fillStyle = colour; c.fill();
}

/* ---------- mountains ---------- */

/* breaks a straight line into a rocky one */
function crag(r, a, b, rough, depth, out) {
  if (depth === 0) { out.push(b); return; }
  const m = [(a[0] + b[0]) / 2 + r(-.08, .08) * (b[0] - a[0]), (a[1] + b[1]) / 2 + r(-rough, rough) * Math.abs(b[0] - a[0])];
  crag(r, a, m, rough, depth - 1, out);
  crag(r, m, b, rough, depth - 1, out);
}

/* o: { base, peak:[min,max], width, top, bottom, snow, snowShade, shade, mist } in canvas pixels */
function range(c, r, W, floor, o) {
  const n = Math.max(3, Math.round(W / o.width)), step = W / n, key = [];
  for (let i = -1; i <= n + 1; i++) {
    key.push([(i - .5) * step + r(-.12, .12) * step, o.base - r(0, step * .1)]);
    key.push([i * step + r(-.18, .18) * step, r(o.peak[0], o.peak[1])]);
  }
  key.push([(n + 1.5) * step, o.base]);
  const line = [key[0]], summit = [];
  for (let i = 1; i < key.length; i++) {
    crag(r, key[i - 1], key[i], .13, 5, line);
    if (i % 2 === 1) summit.push({ at: line.length - 1, left: key[i - 1], right: key[i + 1] });
  }

  const shape = () => {
    c.beginPath(); c.moveTo(line[0][0], floor);
    line.forEach(p => c.lineTo(p[0], p[1]));
    c.lineTo(line[line.length - 1][0], floor); c.closePath();
  };
  shape();
  const g = c.createLinearGradient(0, o.peak[0], 0, o.base + step * .3);
  g.addColorStop(0, o.top); g.addColorStop(1, o.bottom);
  c.fillStyle = g; c.fill();

  c.save(); shape(); c.clip();
  for (const s of summit) {
    const P = line[s.at], deep = (o.base - P[1]) * .46;
    /* snow cap: follows the ridge, then runs down the gullies */
    let a = s.at, b = s.at;
    while (a > 0 && line[a][1] < P[1] + deep) a--;
    while (b < line.length - 1 && line[b][1] < P[1] + deep) b++;
    const L = line[a], R = line[b];
    c.beginPath(); c.moveTo(L[0], L[1]);
    for (let i = a; i <= b; i++) c.lineTo(line[i][0], line[i][1] - 3);
    const fingers = 9;
    for (let i = 1; i < fingers; i++) {
      const u = i / fingers, x = R[0] + (L[0] - R[0]) * u;
      const y = R[1] + (L[1] - R[1]) * u + (i % 2 ? deep * r(.12, .55) : -deep * r(.14, .4));
      c.lineTo(x, y);
    }
    c.closePath(); c.fillStyle = o.snow; c.fill();

    /* shaded face, away from the moon */
    const spine = [P];
    crag(r, P, [P[0] + (s.right[0] - P[0]) * .3, o.base + 30], .16, 4, spine);
    c.beginPath(); c.moveTo(P[0], P[1] - 4);
    spine.forEach(p => c.lineTo(p[0], p[1]));
    c.lineTo(s.right[0], o.base + 30);
    c.lineTo(s.right[0], s.right[1] - 6);
    for (let i = line.indexOf(s.right); i > s.at; i--) c.lineTo(line[i][0], line[i][1] - 3);
    c.closePath(); c.fillStyle = o.shade; c.fill();

    /* a few snow streaks on the rock */
    c.strokeStyle = o.snowShade; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = P[0] + r(-.7, .4) * deep * 1.4, y = P[1] + deep * r(.8, 1.7);
      c.lineWidth = r(1, 2.6); c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x - deep * .08, y + deep * .2, x - deep * r(.1, .3), y + deep * r(.3, .6)); c.stroke();
    }
  }
  c.restore();

  const m = c.createLinearGradient(0, o.base - step * .42, 0, o.base + 24);
  m.addColorStop(0, 'rgba(92,130,200,0)'); m.addColorStop(1, o.mist);
  c.fillStyle = m; c.fillRect(0, o.base - step * .42, W, floor);
}

/* ---------- light on the snow ---------- */

/* Lights the snow that the cabin's windows and lanterns can reach. It reads the
   picture underneath, so drifts, footprints and shadows stay visible in the warm light.
   Only pixels inside the mask change, and dark ones (trunks, fence posts) hardly at all.
   source: the painted canvas, drawn at `S` pixels per CSS pixel, its top edge at `top0`.
   spot: { x, y, w } of the cabin. mask(c) fills, in CSS pixels, what the light may touch.
   Returns a patch to draw back over the same place. */
function relight(source, S, top0, spot, mask) {
  const { x, y, w } = spot;
  const px0 = Math.max(0, Math.floor((x - w * 1.75) * S)), px1 = Math.min(source.width, Math.ceil((x + w * 1.75) * S));
  const py0 = Math.max(0, Math.floor((y - w * .5 - top0) * S)), py1 = Math.min(source.height, Math.ceil((y + w * 1.15 - top0) * S));
  const pw = px1 - px0, ph = py1 - py0;
  if (pw < 1 || ph < 1) return null;
  const left = px0 / S, top = top0 + py0 / S;

  const shape = document.createElement('canvas'); shape.width = pw; shape.height = ph;
  const m = shape.getContext('2d', { willReadFrequently: true });
  m.setTransform(S, 0, 0, S, -left * S, -top * S);
  mask(m);
  const inside = m.getImageData(0, 0, pw, ph).data;
  const under = source.getContext('2d').getImageData(px0, py0, pw, ph).data;
  const patch = document.createElement('canvas'); patch.width = pw; patch.height = ph;
  const pc = patch.getContext('2d'), out = pc.createImageData(pw, ph), o = out.data;

  /* pools of light on the ground: [across, down, reach sideways, reach forward, reach back, strength] */
  const pools = [
    [0, .05, 1.6, 1.05, .46, .8],                                      /* everything the house throws out */
    [0, .12, .46, .56, .2, .55],                                       /* the doorway */
    [-.235, .09, .34, .3, .16, .45], [.235, .09, .34, .3, .16, .45],   /* the two windows */
    [-.18, .02, .2, .12, .12, .6], [.18, .02, .2, .12, .12, .6]        /* the lanterns */
  ];
  /* the light itself is soft, so it is worked out once for every 2 x 2 pixels */
  const row = new Float32Array(pw);
  for (let j = 0; j < ph; j++) {
    if (!(j & 1)) {
      const dy = (top + j / S - y) / w;
      for (let i = 0; i < pw; i += 2) {
        const dx = (left + i / S - x) / w;
        let dark = 1;
        for (let p = 0; p < pools.length; p++) {
          const q = pools[p], u = (dx - q[0]) / q[2], v = (dy - q[1]) / (dy > q[1] ? q[3] : q[4]), d = u * u + v * v;
          if (d < 1) dark *= 1 - q[5] * (1 - d) * (1 - d);
        }
        row[i] = dark;
      }
    }
    for (let i = 0; i < pw; i++) {
      const at = (j * pw + i) * 4, dark = row[i & ~1];
      if (!inside[at + 3] || dark > .996) continue;
      const red = under[at], green = under[at + 1], blue = under[at + 2];
      const lum = red * .3 + green * .59 + blue * .11;
      const snowy = Math.max(0, Math.min(1, (lum - 24) / 62));
      const k = (1 - dark) * snowy * (inside[at + 3] / 255);
      o[at] = red + (Math.min(255, 104 + lum * 1.7) - red) * k;
      o[at + 1] = green + (Math.min(255, 70 + lum * 1.5) - green) * k;
      o[at + 2] = blue + (Math.min(255, 40 + lum * 1.08) - blue) * k;
      o[at + 3] = 255;
    }
  }
  pc.putImageData(out, 0, 0);
  return { canvas: patch, x: left, y: top, w: pw / S, h: ph / S };
}

/* ---------- the log cabin ---------- */

/* The cabin is drawn in its own units: 100 wide, floor at y = 0, up is negative.
   BOX is everything it covers, so callers can size and click it. */
const BOX = { left: -52, right: 62, top: -90, bottom: 3 };
const DOOR = { x: -7.5, y: -31, w: 15, h: 23 };

const tone = (lit, warm, night) => lit ? warm : night;

function log(c, x, y, w, h, lit, r) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, tone(lit, '#c98a4c', '#3a3350'));
  g.addColorStop(.45, tone(lit, '#96582b', '#2a2440'));
  g.addColorStop(1, tone(lit, '#4a2411', '#15132a'));
  rr(c, x, y, w, h + .15, h * .42); c.fillStyle = g; c.fill();
  c.strokeStyle = tone(lit, 'rgba(60,26,8,.42)', 'rgba(5,6,20,.4)'); c.lineWidth = .18;
  for (let i = 0; i < w / 9; i++) {
    const lx = x + r(1, w - 8), ly = y + r(h * .25, h * .8);
    c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx + 3, ly + r(-.5, .5), lx + r(4, 7), ly); c.stroke();
  }
}

/* the round ends of the logs where they cross at the corners */
function logEnd(c, x, y, rad, lit) {
  c.fillStyle = tone(lit, '#6d3a19', '#1c1a33');
  c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
  c.fillStyle = tone(lit, '#d29d63', '#4b4766');
  c.beginPath(); c.arc(x - rad * .05, y - rad * .05, rad * .74, 0, TAU); c.fill();
  c.strokeStyle = tone(lit, 'rgba(110,60,24,.75)', 'rgba(16,14,34,.7)'); c.lineWidth = rad * .12;
  for (const k of [.48, .22]) { c.beginPath(); c.arc(x, y, rad * k, 0, TAU); c.stroke(); }
}

/* a soft white roll of snow along a straight edge */
function snowBank(c, x0, y0, x1, y1, thick, r, lit, warm) {
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7));
  c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i <= n; i++) {
    const u = (i - .5) / n, v = i / n;
    c.quadraticCurveTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - thick * r(1.15, 1.6), x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - (i === n ? 0 : thick * .75));
  }
  for (let i = n - 1; i >= 0; i--) {
    const u = (i + .5) / n, v = i / n;
    c.quadraticCurveTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + thick * r(.1, .55), x0 + (x1 - x0) * v, y0 + (y1 - y0) * v);
  }
  c.closePath();
  const g = c.createLinearGradient(0, Math.min(y0, y1) - thick * 1.4, 0, Math.max(y0, y1));
  /* snow that a window or lantern can reach turns warm */
  g.addColorStop(0, tone(lit, warm ? '#fff6e2' : '#f7faff', '#d3e0fb')); g.addColorStop(1, tone(lit, warm ? '#f4c78c' : '#b7c8ea', '#8199c8'));
  c.fillStyle = g; c.fill();
}

function pane(c, x, y, w, h, lit) {
  c.fillStyle = tone(lit, '#5d3116', '#201c38'); rr(c, x - 1.3, y - 1.3, w + 2.6, h + 2.6, .8); c.fill();
  if (lit) {
    const g = c.createRadialGradient(x + w / 2, y + h * .7, 0, x + w / 2, y + h * .7, w);
    g.addColorStop(0, '#fff0b8'); g.addColorStop(.6, '#ffbc55'); g.addColorStop(1, '#d97a24');
    c.fillStyle = g;
  } else c.fillStyle = '#131f45';
  c.fillRect(x, y, w, h);
  if (lit) {   /* curtains */
    c.fillStyle = 'rgba(122,36,42,.85)';
    for (const [sx, d] of [[x, 1], [x + w, -1]]) {
      c.beginPath(); c.moveTo(sx, y); c.lineTo(sx + d * w * .34, y);
      c.quadraticCurveTo(sx + d * w * .12, y + h * .5, sx + d * w * .2, y + h);
      c.lineTo(sx, y + h); c.fill();
    }
  }
  c.strokeStyle = tone(lit, '#6b3a1b', '#262140'); c.lineWidth = .7;
  c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
}

/* The front door. open: 0 shut, 1 swung wide with the warm room behind it. */
function door(c, lit, open) {
  const { x, y, w, h } = DOOR;
  c.fillStyle = tone(lit, '#3b1d0c', '#14122a'); c.fillRect(x - 1.4, y - 1.4, w + 2.8, h + 1.4);
  if (open > 0) {
    const g = c.createRadialGradient(x + w * .6, y + h * .65, 0, x + w * .6, y + h * .65, h);
    g.addColorStop(0, '#fff3c9'); g.addColorStop(.5, '#ffb24e'); g.addColorStop(1, '#7a3312');
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  const lw = w * (1 - open * .8), skew = open * 2.2;
  c.save();
  poly(c, [[x, y], [x + lw, y + skew], [x + lw, y + h - skew * .5], [x, y + h]]);
  c.clip();
  const g = c.createLinearGradient(x, 0, x + lw, 0);
  g.addColorStop(0, tone(lit, '#8c2a37', '#2c1c3c')); g.addColorStop(1, tone(lit, '#63171f', '#1b1230'));
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(20,4,8,.45)'; c.lineWidth = .35;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + lw * i / 5, y); c.lineTo(x + lw * i / 5, y + h); c.stroke(); }
  c.restore();
  c.save();
  c.translate(x, 0); c.scale(lw / w, 1); c.translate(-x, 0);
  pane(c, x + w * .28, y + h * .14, w * .44, h * .24, lit);
  c.fillStyle = tone(lit, '#f1cf7c', '#5b5470'); c.beginPath(); c.arc(x + w * .84, y + h * .6, .7, 0, TAU); c.fill();
  c.restore();
}

/* Draws the whole cabin with its floor centred on (cx, floorY), `w` pixels per 100 units. */
function cabin(c, cx, floorY, w, { lit = false, open = 0 } = {}) {
  const r = seeded(7);
  c.save();
  c.translate(cx, floorY); c.scale(w / 100, w / 100);

  /* stone chimney, behind the roof */
  c.fillStyle = tone(lit, '#4a3b36', '#1a1830'); c.fillRect(-33, -87, 12, 44);
  for (let y = -86; y < -46; y += 4.2) {
    for (let x = -33; x < -21.5; ) {
      const sw = Math.min(r(3.4, 6), -21 - x);
      rr(c, x, y, sw - .5, 3.7, 1.4);
      c.fillStyle = tone(lit, ['#8d7b70', '#736259', '#a18d7e'][Math.floor(r(0, 3))], ['#34324e', '#2a2844', '#3d3a57'][Math.floor(r(0, 3))]);
      c.fill(); x += sw;
    }
  }
  c.fillStyle = tone(lit, '#5a4a42', '#242240'); c.fillRect(-34.5, -89, 15, 3);
  snowBank(c, -35, -89, -19, -89, 2, r, lit);

  /* woodpile beside the house */
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 3 - (row > 2 ? 1 : 0); i++) logEnd(c, 49.5 + i * 4.6 + (row % 2) * 2.2, -3 - row * 4, 2.3, lit);
  }
  snowBank(c, 49, -18, 60, -18, 1.8, r, lit, true);

  /* gable: logs cut to the slope of the roof */
  c.save();
  poly(c, [[-37, -45], [0, -79], [37, -45]]); c.clip();
  for (let y = -82; y < -45; y += 4.4) log(c, -40, y, 80, 4.4, lit, r);
  c.restore();
  pane(c, -11, -63, 9.5, 11, lit);
  pane(c, 1.5, -63, 9.5, 11, lit);

  /* roof boards and their snow */
  const board = tone(lit, '#5e3217', '#191630');
  poly(c, [[-45, -43], [0, -84], [0, -77.5], [-39, -42]], board);
  poly(c, [[45, -43], [0, -84], [0, -77.5], [39, -42]], board);
  snowBank(c, -47, -43, .5, -85, 4.2, r, lit);
  snowBank(c, -.5, -85, 47, -43, 4.2, r, lit);

  /* main walls */
  for (let i = 0; i < 8; i++) log(c, -40, -39 + i * 4, 80, 4, lit, r);
  for (let i = 0; i < 8; i++) { logEnd(c, -41, -37 + i * 4, 2.15, lit); logEnd(c, 41, -37 + i * 4, 2.15, lit); }
  if (lit) {   /* the porch roof throws a shadow */
    const g = c.createLinearGradient(0, -39, 0, -28);
    g.addColorStop(0, 'rgba(20,6,0,.55)'); g.addColorStop(1, 'rgba(20,6,0,0)');
    c.fillStyle = g; c.fillRect(-43, -39, 86, 11);
  }
  pane(c, -31, -29, 15, 13, lit);
  pane(c, 16, -29, 15, 13, lit);
  snowBank(c, -32.5, -15, -14.5, -15, 1, r, lit, true);
  snowBank(c, 14.5, -15, 32.5, -15, 1, r, lit, true);
  door(c, lit, open);

  /* porch roof */
  poly(c, [[-51, -38], [51, -38], [45, -46], [-45, -46]], tone(lit, '#6b3a1b', '#1d1a35'));
  snowBank(c, -51, -40.5, 51, -40.5, 4.6, r, lit);
  c.fillStyle = tone(lit, '#7d4520', '#221e3a'); c.fillRect(-50, -40.5, 100, 3);
  c.fillStyle = tone(lit, 'rgba(214,232,255,.85)', 'rgba(170,190,235,.6)');   /* icicles */
  for (let x = -47; x < 47; x += r(2.6, 6)) poly(c, [[x - .55, -37.6], [x + .55, -37.6], [x, -37.6 + r(1.2, 4)]], c.fillStyle);

  /* deck, posts and rails */
  c.fillStyle = tone(lit, '#8a5129', '#272240'); c.fillRect(-48, -8, 96, 3.2);
  c.fillStyle = tone(lit, '#3f200f', '#131126'); c.fillRect(-46, -5, 92, 5);
  c.strokeStyle = tone(lit, '#7a4a26', '#26223e'); c.lineWidth = .5;
  for (let x = -46; x < 44; x += 4) { c.beginPath(); c.moveTo(x, -5); c.lineTo(x + 5, 0); c.moveTo(x + 5, -5); c.lineTo(x, 0); c.stroke(); }
  for (const [x0, x1] of [[-45, -13.5], [13.5, 45]]) {
    c.fillStyle = tone(lit, '#9a5c2e', '#2e2947');
    for (let x = x0 + 3; x < x1 - 2; x += 3.7) c.fillRect(x, -18, 1.4, 10);
    c.fillStyle = tone(lit, '#b06d38', '#37314f'); c.fillRect(x0, -19.4, x1 - x0, 2.2);
    snowBank(c, x0, -19.2, x1, -19.2, 1.2, r, lit, true);
  }
  for (const x of [-46, -14.6, 11.4, 42.8]) {
    const g = c.createLinearGradient(x, 0, x + 3.2, 0);
    g.addColorStop(0, tone(lit, '#c1834a', '#3b3553')); g.addColorStop(1, tone(lit, '#5c2e14', '#181530'));
    c.fillStyle = g; c.fillRect(x, -38, 3.2, 33);
  }

  /* steps */
  for (let i = 0; i < 3; i++) {
    const half = 11 + i * 1.6, y = -7.6 + i * 3;
    c.fillStyle = tone(lit, '#8d532a', '#28233f'); c.fillRect(-half, y, half * 2, 2);
    c.fillStyle = tone(lit, '#4a2611', '#15132a'); c.fillRect(-half, y + 2, half * 2, 1.2);
    snowBank(c, -half, y + .3, -half * .45, y + .3, .9, r, lit, true);
    snowBank(c, half * .45, y + .3, half, y + .3, .9, r, lit, true);
  }

  /* lanterns by the steps */
  for (const x of [-18, 18]) {
    if (lit) glow(c, x, -1, 11, 'rgba(255,186,88,.6)', 'rgba(255,186,88,0)');
    c.fillStyle = '#17141c'; c.fillRect(x - 2.4, -6.4, 4.8, 7);
    c.fillStyle = tone(lit, '#ffd98e', '#26304f'); c.fillRect(x - 1.6, -5.2, 3.2, 4.8);
    poly(c, [[x - 3, -6.2], [x, -9], [x + 3, -6.2]], '#17141c');
  }

  snowBank(c, -55, 2, -30, 1, 3.4, r, lit, true);
  snowBank(c, 31, 1, 64, 2, 3.4, r, lit, true);
  c.restore();
}

return { TAU, seeded, glow, rr, poly, pine, treeline, range, relight, cabin, door, DOOR, BOX };
})();
