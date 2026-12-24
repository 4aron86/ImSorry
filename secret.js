/* The hidden part: after the second ending the cabin can be touched. It leads
   up to the door, then inside, where one present under the tree opens onto a
   black paper. Nothing on screen says so. */
window.Secret = (() => {
'use strict';

const $ = s => document.querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const scene = $('.scene'), door = $('#secretDoor'), world = $('#world');
const outside = $('#outside'), walk = $('#walk'), room = $('#room'), roomCanvas = $('#roomCanvas');
const giftBtn = $('#secretGift'), backBtn = $('#back');
const paper = $('#nightPaper'), shutBtn = $('#shut');
const noteBtn = $('#secretNote'), notePop = $('#notePop'), noteShut = $('#noteShut'), sticky = $('.sticky');
const music = $('#music'), song = $('#song');
const black = $('.black'), flipBtn = $('#flipPaper'), revealCv = $('#reveal-canvas'), lilyStage = $('#lilyStage'), flower = $('#flower');

let home = null, state = 'out', session = 0;      /* out, walking, in, leaving */
let W = 0, H = 0, S = 1, raf = 0, timers = [], drawn = 0;
let open = false, resume = false, fader = 0, lift = 0, hideTimer = 0, noteTimer = 0;
let side = 'portrait', flipping = false, flipId = 0, readyTimer = 0, flowerFader = 0, songFader = 0;     /* portrait or lily */

const later = (ms, fn) => timers.push(setTimeout(fn, ms));
const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };

function place(spot) {
  home = spot;
  const u = spot.w / 100, B = Art.BOX;
  Object.assign(door.style, {
    left: spot.x + B.left * u + 'px', top: spot.y + B.top * u + 'px',
    width: (B.right - B.left) * u + 'px', height: (B.bottom - B.top) * u + 'px'
  });
}
function unlock() { document.body.classList.add('found'); }
const away = () => state !== 'out';

function size(canvas) {
  canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
  const c = canvas.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0);
  return c;
}
function measure() {
  W = innerWidth; H = innerHeight;
  S = Math.min(window.devicePixelRatio || 1, 2);
}

/* ---------- the walk up to the door ---------- */

let closeUp = null;

function buildCloseUp() {
  const w = Math.min(W * .94 / 1.14, H * .64 / .9);
  const B = Art.BOX, x = W / 2 - (B.left + B.right) / 2 * w / 100;
  const floor = Math.min(H * .53 + w * .45, H * .86);

  const make = () => {
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * S); cv.height = Math.round(H * S);
    const c = cv.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0);
    return [cv, c];
  };
  const [bg, c] = make(), r = Art.seeded(311);
  const sky = c.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, '#040a1f'); sky.addColorStop(1, '#2b4a86');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 6000; i++) {
    c.fillStyle = `rgba(230,240,255,${r(.15, .7).toFixed(2)})`;
    c.fillRect(r(0, W), r(0, floor * .7), 1.3, 1.3);
  }
  Art.treeline(c, r, -20, W + 40, () => floor - w * .28, w * .16, '#182d60', H);
  Art.treeline(c, r, -20, W + 40, () => floor - w * .1, w * .24, '#0f2048', H);

  /* crescent moon */
  const mx = W * .16, my = Math.max(52, H * .1), mr = clamp(Math.min(W, H) * .036, 14, 30);
  Art.glow(c, mx, my, mr * 5, 'rgba(190,215,255,.3)', 'rgba(190,215,255,0)');
  const moon = document.createElement('canvas'); moon.width = moon.height = Math.ceil(mr * 2.4 * S);
  const m = moon.getContext('2d'); m.scale(S, S);
  m.fillStyle = '#eef4ff'; m.beginPath(); m.arc(mr * 1.2, mr * 1.2, mr, 0, Art.TAU); m.fill();
  m.globalCompositeOperation = 'destination-out';
  m.beginPath(); m.arc(mr * 1.72, mr * .9, mr * .9, 0, Art.TAU); m.fill();
  c.drawImage(moon, mx - mr * 1.2, my - mr * 1.2, mr * 2.4, mr * 2.4);

  const tall = { r, body: '#102750', shade: '#0a1a3a', snow: 'rgba(216,232,255,.82)', snowShade: 'rgba(134,166,224,.5)' };
  const standing = [];   /* remembered, so the lamplight can find their snow again */
  const plant = (px, base, h) => {
    const tree = { px, base, h, seed: Math.floor(r(0, 1e9)) };
    standing.push(tree);
    Art.pine(c, px, base, h, { ...tall, r: Art.seeded(tree.seed) });
  };
  /* two tall pines standing behind the house */
  plant(x - w * .4, floor - w * .03, w * 1.16);
  plant(x + w * .44, floor - w * .03, w * 1.04);
  const sides = [[-.04, .95], [.1, .66], [1.04, .98], [.9, .7]];
  for (const [at, h] of sides) plant(x + (at - .5) * w * 1.42, floor - w * .03, w * h);
  plant(-W * .01, floor + w * .06, Math.min(H * .72, w * 1.2));
  plant(W * 1.01, floor + w * .08, Math.min(H * .76, w * 1.28));

  const snow = c.createLinearGradient(0, floor - w * .04, 0, H);
  snow.addColorStop(0, '#5878b6'); snow.addColorStop(.35, '#33508c'); snow.addColorStop(1, '#111f46');
  c.fillStyle = snow;
  const ground = g => {
    g.beginPath(); g.moveTo(0, floor);
    g.quadraticCurveTo(W * .25, floor - w * .05, W / 2, floor); g.quadraticCurveTo(W * .75, floor + w * .04, W, floor - w * .02);
    g.lineTo(W, H); g.lineTo(0, H); g.fill();
  };
  ground(c);
  for (let i = 0; i < 14; i++) {   /* drifts */
    const dx = r(0, W), dy = r(floor + w * .06, H), len = r(.2, .5) * w;
    c.save(); c.translate(dx, dy); c.scale(1, r(.09, .14));
    Art.glow(c, 0, 0, len, `rgba(6,18,58,${r(.25, .45).toFixed(2)})`, 'rgba(6,18,58,0)');
    Art.glow(c, -len * .2, -len * .5, len * .7, 'rgba(190,214,255,.22)', 'rgba(190,214,255,0)');
    c.restore();
  }
  c.fillStyle = 'rgba(10,22,62,.3)';
  c.beginPath(); c.moveTo(W / 2 - w * .1, floor); c.lineTo(W / 2 + w * .1, floor);
  c.quadraticCurveTo(W / 2 + w * .12, (floor + H) / 2, W / 2 + w * .34, H);
  c.lineTo(W / 2 - w * .34, H); c.quadraticCurveTo(W / 2 - w * .06, (floor + H) / 2, W / 2 - w * .1, floor); c.fill();
  for (let i = 1; i <= 9; i++) {   /* footprints up to the steps */
    const t = i / 9, px = W / 2 + Math.sin(t * 5) * w * .04 + (i % 2 ? 1 : -1) * w * (.018 + t * .03), py = floor + (H - floor) * t * t + w * .03;
    c.fillStyle = 'rgba(5,14,44,.5)'; c.beginPath(); c.ellipse(px, py, w * (.01 + t * .016), w * (.005 + t * .008), 0, 0, Art.TAU); c.fill();
  }
  for (let i = 0; i < W / 4; i++) {
    c.fillStyle = `rgba(232,244,255,${r(.2, .8).toFixed(2)})`;
    c.fillRect(r(0, W), r(floor + 6, H), 1.4, 1.4);
  }
  /* the windows and lanterns light the snow in front and the lower boughs behind */
  const lamp = Art.relight(bg, S, 0, { x, y: floor, w }, m => {
    m.fillStyle = '#fff'; ground(m);
    for (const t of standing) Art.pine(m, t.px, t.base, t.h, { r: Art.seeded(t.seed), body: '#fff', shade: '#fff', snow: '#fff', snowShade: '#fff' });
  });
  if (lamp) c.drawImage(lamp.canvas, lamp.x, lamp.y, lamp.w, lamp.h);

  const [house, hc] = make();
  Art.glow(hc, W / 2, floor - w * .25, w * .9, 'rgba(255,170,80,.26)', 'rgba(255,170,80,0)');
  Art.cabin(hc, x, floor, w, { lit: true });

  closeUp = { bg, house, x, floor, w, doorX: x, doorY: floor - w * (-Art.DOOR.y - Art.DOOR.h / 2) / 100 };
}

function drawCloseUp(c, t, swing) {
  const k = closeUp;
  c.drawImage(k.bg, 0, 0, W, H);
  c.drawImage(k.house, 0, 0, W, H);
  if (swing > 0) {
    c.save(); c.translate(k.x, k.floor); c.scale(k.w / 100, k.w / 100);
    Art.door(c, true, swing);
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    Art.glow(c, k.doorX, k.doorY, k.w * .36 * swing, `rgba(255,170,70,${(.34 * swing).toFixed(2)})`, 'rgba(255,170,70,0)');
    c.restore();
  }
  for (let i = 0; i < 6; i++) {   /* chimney smoke */
    const p = (t * .16 + i / 6) % 1;
    const sx = k.x - k.w * .27 + p * p * k.w * .14 + Math.sin(t + i) * k.w * .008;
    const sy = k.floor - k.w * .9 - p * k.w * .3;
    Art.glow(c, sx, sy, k.w * (.022 + p * .06), `rgba(206,220,250,${(.42 * (1 - p)).toFixed(2)})`, 'rgba(206,220,250,0)');
  }
  for (let i = 0; i < 90; i++) {
    const fy = (i * 97.7 + t * (22 + (i % 5) * 9)) % H, fx = (i * 61.3 + Math.sin(t * .8 + i) * 14 + W) % W;
    /* flakes drifting through the lamplight catch its colour */
    const warm = Math.hypot((fx - k.x) / (k.w * .8), (fy - k.floor + k.w * .15) / (k.w * .42)) < 1;
    c.fillStyle = warm ? 'rgba(255,218,156,.92)' : 'rgba(240,247,255,.82)';
    c.beginPath(); c.arc(fx, fy, .7 + (i % 4) * .45, 0, Art.TAU); c.fill();
  }
}

/* zoom the night towards the cabin without ever showing an edge */
function zoomScene() {
  const z = clamp(closeUp.w / home.w, 1.6, 3);
  const ox = home.x, oy = home.y - home.w * .35;
  const dx = clamp(W / 2 - ox, -(z - 1) * (W - ox), (z - 1) * ox);
  const dy = clamp(closeUp.floor - closeUp.w * .35 - oy, -(z - 1) * (H - oy), (z - 1) * oy);
  scene.style.transformOrigin = `${ox}px ${oy}px`;
  return scene.animate([{ transform: 'translate(0px,0px) scale(1)' }, { transform: `translate(${dx}px,${dy}px) scale(${z})` }],
    { duration: 1600, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
}

const still = () => [scene, outside, room].forEach(el => el.getAnimations().forEach(a => a.cancel()));

function enter() {
  if (state !== 'out' || !home) return;
  state = 'walking';
  const my = ++session;
  measure(); buildCloseUp();
  const c = size(walk);
  document.body.classList.add('away');
  door.blur();
  world.hidden = false; room.hidden = true; outside.hidden = false; backBtn.hidden = true;
  still();

  const fast = REDUCED;
  const OPEN_AT = fast ? 500 : 2100, DIVE_AT = fast ? 900 : 3300, ROOM_AT = fast ? 1100 : 4000, DONE_AT = fast ? 1800 : 5000;

  drawCloseUp(c, 0, 0);
  const mid = closeUp.floor - closeUp.w * .35;
  outside.style.transformOrigin = `${W / 2}px ${mid}px`;
  if (!fast) zoomScene();
  outside.animate([{ opacity: 0, transform: `scale(${fast ? 1 : .8})` }, { opacity: 1, transform: 'scale(1)' }],
    { duration: fast ? 500 : 1100, delay: fast ? 0 : 750, easing: 'ease-out', fill: 'both' });

  const began = performance.now();
  const loop = now => {
    if (my !== session) return;
    drawCloseUp(c, (now - began) / 1000, ease(clamp((now - began - OPEN_AT) / 1000, 0, 1)));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  later(DIVE_AT, () => {   /* through the doorway */
    if (fast) return;
    outside.getAnimations().forEach(a => a.cancel());
    outside.style.transformOrigin = `${closeUp.doorX}px ${closeUp.doorY}px`;
    outside.animate([{ transform: 'scale(1)' }, { transform: 'scale(6)' }], { duration: 1300, easing: 'cubic-bezier(.6,0,.8,.6)', fill: 'forwards' });
  });
  later(ROOM_AT, () => {
    buildRoom();
    room.hidden = false;
    room.animate([{ opacity: 0, transform: `scale(${fast ? 1 : 1.14})` }, { opacity: 1, transform: 'scale(1)' }],
      { duration: fast ? 600 : 950, easing: 'ease-out', fill: 'both' });
  });
  later(DONE_AT, () => {
    state = 'in';
    cancelAnimationFrame(raf);
    outside.hidden = true; backBtn.hidden = false;
    still();
    runRoom(my);
  });
}

/* ---------- inside ---------- */

let roomCtx = null;

function buildRoom() {
  roomCtx = size(roomCanvas);
  Inside.paint(W, H, S);
  const g = Inside.gift();
  Object.assign(giftBtn.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' });
  const s = Inside.star();
  Object.assign($('#secretStar').style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px', cursor: 'pointer' });
  const n = Inside.note();
  Object.assign(noteBtn.style, { left: n.x + 'px', top: n.y + 'px', width: n.w + 'px', height: n.h + 'px' });
  Inside.draw(roomCtx, performance.now() / 1000, lift);
}

function runRoom(my) {
  cancelAnimationFrame(raf);
  const loop = now => {
    if (my !== session) return;
    raf = requestAnimationFrame(loop);
    if (now - drawn < 30) return;       /* about 30 pictures a second */
    drawn = now;
    lift += ((open ? 1 : 0) - lift) * .22;
    if (paper.hidden || !paper.classList.contains('show')) Inside.draw(roomCtx, now / 1000, lift);
  };
  raf = requestAnimationFrame(loop);
}

function leave() {
  if (state !== 'in') return;
  shut();
  dropNote();
  state = 'leaving';
  const my = ++session;
  stopTimers();
  backBtn.hidden = true;
  world.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' });
  later(800, () => {
    if (my !== session) return;
    cancelAnimationFrame(raf);
    world.hidden = true; world.getAnimations().forEach(a => a.cancel());
    still();
    document.body.classList.remove('away');
    state = 'out';
  });
}

/* ---------- the present and its black paper ---------- */

function playSong() {
  clearInterval(fader);
  try { song.currentTime = 0; } catch (e) {}
  song.volume = 0;
  const p = song.play();
  if (p && p.catch) p.catch(() => {});       /* a tap on the paper tries again */
  fader = setInterval(() => {
    song.volume = Math.min(1, song.volume + .06);
    if (song.volume >= 1) clearInterval(fader);
  }, 70);
}

function unwrap() {
  if (state !== 'in' || open) return;
  open = true;
  document.body.classList.add('gift-open');  /* hides the speaker while the song has the floor */
  resume = !music.paused;
  music.pause();
  playSong();                                /* from the tap itself, so the browser allows it */
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    paper.hidden = false; void paper.offsetWidth; paper.classList.add('show');
    Reveal.open();
    try { shutBtn.focus({ preventScroll: true }); } catch (e) {}
    readyTimer = setTimeout(() => paper.classList.add('can-flip'), REDUCED ? 600 : 4800);
  }, REDUCED ? 0 : 550);
}

/* close the paper: the song stops and the night's music carries on */
function shut() {
  if (!open) return;
  open = false;
  clearTimeout(hideTimer); clearInterval(fader); clearTimeout(readyTimer);
  flipId++; flipping = false; black.getAnimations().forEach(a => a.cancel());
  clearInterval(flowerFader); clearInterval(songFader);
  flower.pause();
  try { flower.currentTime = 0; } catch (e) {}
  Lily.close(); lilyStage.hidden = true; revealCv.hidden = false;
  side = 'portrait'; flipBtn.textContent = 'Flip';
  paper.classList.remove('can-flip');
  song.pause();
  try { song.currentTime = 0; } catch (e) {}
  if (resume) { const p = music.play(); if (p && p.catch) p.catch(() => {}); }
  paper.classList.remove('show');
  document.body.classList.remove('gift-open');
  hideTimer = setTimeout(() => { Reveal.close(); paper.hidden = true; }, 600);
}

/* ---------- turning the black paper over ---------- */

/* one song fades out while the other fades in */
function crossfade(el, from, to, ms, key, done) {
  clearInterval(key === 'flower' ? flowerFader : songFader);
  el.volume = from;
  const step = (to - from) / (ms / 50);
  const id = setInterval(() => {
    el.volume = clamp(el.volume + step, 0, 1);
    if ((step > 0 && el.volume >= to) || (step < 0 && el.volume <= to)) { clearInterval(id); el.volume = to; if (done) done(); }
  }, 50);
  if (key === 'flower') flowerFader = id; else songFader = id;
}

/* edge-on is the moment to swap what is on the paper */
function swapSide(toLily) {
  if (toLily) {
    revealCv.hidden = true; Reveal.pause();
    lilyStage.hidden = false; Lily.open();               /* the bouquet starts from its first second */
    side = 'lily'; flipBtn.textContent = 'Flip back';
  } else {
    Lily.close(); lilyStage.hidden = true;
    revealCv.hidden = false; Reveal.resume();
    side = 'portrait'; flipBtn.textContent = 'Flip';
  }
}

function flip() {
  if (!open || flipping) return;
  flipping = true;
  const my = ++flipId, toLily = side === 'portrait';
  flipBtn.blur();

  /* sound: started here, from the tap itself, so the browser allows it */
  if (toLily) {
    try { flower.currentTime = 0; } catch (e) {}
    flower.volume = 0;
    const p = flower.play(); if (p && p.catch) p.catch(() => {});
    crossfade(flower, 0, 1, 1800, 'flower');
    crossfade(song, song.volume, 0, 900, 'song', () => song.pause());
  } else {
    crossfade(flower, flower.volume, 0, 900, 'flower', () => { flower.pause(); });
    song.volume = 0;
    const p = song.play(); if (p && p.catch) p.catch(() => {});
    crossfade(song, 0, 1, 1800, 'song');
  }

  if (REDUCED) { swapSide(toLily); flipping = false; return; }
  const at = deg => ({ transform: 'perspective(1600px) rotateY(' + deg + 'deg)' });
  const first = black.animate([at(0), at(90)], { duration: 450, easing: 'ease-in', fill: 'forwards' });
  first.onfinish = () => {
    if (my !== flipId) return;
    swapSide(toLily);
    const second = black.animate([at(-90), at(0)], { duration: 600, easing: 'ease-out' });
    first.cancel();
    second.onfinish = () => { if (my === flipId) flipping = false; };
  };
}

/* ---------- the sticky note on the tree ---------- */

const reading = () => notePop.classList.contains('show');

function turnNote(back) {
  sticky.classList.toggle('flipped', back);
  $('#noteFront').setAttribute('aria-hidden', back);
  $('#noteBack').setAttribute('aria-hidden', !back);
}
function readNote() {
  if (state !== 'in' || open) return;
  clearTimeout(noteTimer);
  turnNote(false);   /* always opens on the front */
  notePop.hidden = false; void notePop.offsetWidth; notePop.classList.add('show');
  try { noteShut.focus({ preventScroll: true }); } catch (e) {}
}
function dropNote() {
  if (!reading()) return;
  notePop.classList.remove('show');
  noteTimer = setTimeout(() => { notePop.hidden = true; }, 400);
}

noteBtn.addEventListener('click', readNote);
noteShut.addEventListener('click', dropNote);
/* a tap anywhere on the paper (or the flip button) turns it over */
sticky.addEventListener('click', e => {
  if (!noteShut.contains(e.target)) turnNote(!sticky.classList.contains('flipped'));
});
notePop.addEventListener('click', e => { if (e.target === notePop) dropNote(); });
door.addEventListener('click', enter);
giftBtn.addEventListener('click', unwrap);
backBtn.addEventListener('click', leave);
shutBtn.addEventListener('click', shut);
paper.addEventListener('click', e => {
  if (e.target === paper) shut();                        /* a tap beside the paper also closes it */
  else if (open && side === 'portrait' && song.paused) song.play().catch(() => {});
  else if (open && side === 'lily' && flower.paused) flower.play().catch(() => {});
});
flipBtn.addEventListener('click', flip);
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || document.body.classList.contains('star-open')) return;
  if (reading()) dropNote(); else if (open) shut(); else leave();
});

let pending = 0;
addEventListener('resize', () => {
  if (state !== 'in') return;
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => { measure(); buildRoom(); });
});

return { place, unlock, away };
})();
