/* ==========================================================================
   10 things I like about you

   1. The words and songs     6. Wax seals
   2. Helpers                 7. Music
   3. The night scene         8. Typed letters
   4. Snow                    9. Story: envelope, letter, ending
   5. Aurora, stars, sparks

   Smoothness: the sky, land and snow are drawn once and then only slid or
   faded, which the graphics chip does by itself at 60 or 120 frames a second.
   JavaScript only runs for the aurora and the typing.
   ========================================================================== */

(() => {
'use strict';

/* 1. The words and songs -------------------------------------------------- */

const LETTER = [
  "I think one of the things I'll always remember about you is all the little things that made you special to me. Your humor, the way you make me laugh even when I'm not in the mood, and the way you can turn an ordinary conversation into something I'll remember. I like how you make me laugh without even trying. Sometimes, it's not even what you say, but the way you say it that makes everything funny. I also remember those days when you used to call me \"baby.\" I don't know if you realize how much I liked hearing that from you, but I really did. It was such a simple word, pero iba yung feeling every time I heard it coming from you. I liked the way you made me feel loved through the smallest things.",
  "I also like the way you comfort me whenever I'm not feeling okay. Yung mga times na you would try to make me feel better, listen to my problems, and remind me that everything would be alright. I like the way you tell me that you love me. I even like our silly arguments, especially whenever I successfully ragebait you HAHAHA. I like seeing your reactions, yung nagagalit ka or naiinis ka sakin, that makes me happy. I like the way you sweet talk me, the way you express your affection, and the way you make even the simplest conversations feel special. And your laugh? I don't think you understand how much I like hearing it. It's one of those sounds na kahit paulit ulit kong marinig, hindi ako magsasawa.",
  "I like how you accepted me despite how weird I can be. You never made me feel like I had to pretend to be someone else just to be liked by you. I could be silly, annoying, makulit, and sometimes unreasonable, pero you still made me feel accepted. I even find the little things funny and adorable, like the way you snore whenever you fall asleep on call. Sometimes, I would just hear you sleeping peacefully, and it would remind me how comfortable we had become with each other. Those random late night calls, our conversations before sleeping, and even the moments when neither of us had anything interesting to say are memories I appreciate. Hindi naman kailangan laging may magandang topic or something exciting na pagusapan, because sometimes, just having you there was already enough. I liked knowing that I could spend time with you even without doing anything special.",
  "And I really appreciate how you take care of me. Yung simpleng pagsasabi mo na kumain na ako, reminding me to rest, asking if I'm okay, and checking up on me. You might think those are just ordinary things, but I notice them, and I appreciate every single one. I like how you worry about me, even over the smallest things. I like how you make sure I'm doing fine, and how you remind me to take care of myself when sometimes I forget to do so. I also like your random stories, your little rants, your mood changes, your pagka makulit, and even the times when you're being weird. Those things are part of what makes you, you. I don't need you to be perfect because the little imperfections you have are also things that make you special.",
  "You know, sometimes I wonder if you ever realized how much happiness those little moments gave me. Maybe for you, they were just normal everyday interactions, but for me, they became memories worth keeping. I liked every version of you that I got to know: the sweet you, the funny you, the sleepy you, the stubborn you, the clingy you, and even the annoyed you whenever I started teasing you too much. I liked getting to know the little details about you, even the things you probably thought weren't worth mentioning. Kasi when I care about someone, even the smallest details about them become interesting to me. I wanted to know how your day went, what made you happy, what annoyed you, and what was going through your mind.",
  "I also like how comfortable you are around me. Yung tipong you don't have to filter yourself all the time or worry about what I might think of you. I like how you can be random, makulit, and even say things that are naughty, dirty, or something without feeling embarrassed around me HAHAHA. I like that you can show me that side of you because it makes me feel like you're comfortable enough to be your unfiltered self whenever we're together. You don't always have to be sweet or act properly around me, you can be weird, silly, and sometimes inappropriate, actually all the times, and I'll still enjoy your company. I like knowing that you feel safe enough to be yourself with me, without pretending or hiding the little things that make you who you are. And honestly, those unexpected conversations and jokes are some of the things that make talking to you even more fun.",
  "I guess what I'm trying to say is that I didn't just like the big things about you. I liked the little things, too. The things you probably don't even notice about yourself. I liked the way you made ordinary days feel a little less ordinary. And if there's one thing I hope you remember, it's that you were appreciated. Your affection, your efforts, your humor, your care, and everything that made you who you are. Thank you for letting me experience those moments with you. I don't know how things will turn out between us, but I'm glad I got to know that side of you. And honestly, there's a part of me that will always be thankful that, even for a while, I got to be someone you loved. I Love You :)"
];
const FINAL = ['Some gifts are meant to be opened, others are meant to be remembered.', 'And you, will always be one of my favorite memories.'];
const FINAL2 = [
  "Maybe time will change many things, but it will never change the fact that I loved you. I may learn to live without you, but I'll never learn how to unlove you.",
  "And no matter how far life takes you, you'll always have a place to return to. You can always find your way back to me, and I'll welcome you with open arms."
];
const ASK = [
  "I put this paper in blue because I know it's your favorite color. But anyway, I have a question. Have you really moved on? Have your feelings genuinely faded, or do I still hold the same place in your heart? Because having someone or something to distract you doesn't necessarily mean you've moved on. Sometimes, it's just a way of keeping yourself from thinking about the person you haven't completely let go of. You can keep yourself busy, meet new people, and find new things to focus on, but that doesn't automatically mean the feelings are gone.",
  "After all, you can't just immediately unlove someone you once loved, unless you never truly loved them in the first place. Genuine feelings don't simply disappear. They take time to fade, or don't fade at all, and sometimes, even when you think you've moved on, a part of you still holds on to the memories. So, I wonder, have you really moved on, or have you just found something to keep you from missing what we used to be?",
  "Honestly, I feel like a complete loser for writing and making this. And if you're wondering why I'm even asking whether you've moved on, it's because the truth is, I still have feelings for you, even though you treat me like that, for some reason it can't seem to fade. That's also why I didn't remove the \"I love you\" at the end of my first letter, even though I made it last year, I think. I don't know why, but there's just something about you, something different that I can't seem to find in the other people I talked to."
];
const ASK_BACK = [
  "You know, I've been thinking about asking you for another chance since August. I've wanted to be your lover, to have another opportunity to love you the way I should have loved you back then. But every time I think about asking, the consequences keep running through my mind. I already explained that to you, and I guess that's one of the reasons why I kept holding myself back.",
  "Then, when I found out that you already have a boyfriend, it honestly broke me. I was actually planning to ask you this Christmas, hoping that maybe there was still a chance for us to start over. But things didn't go the way I imagined. I don't regret not asking you, though. Maybe it was for the best, and maybe this is just something I have to accept.",
  "I genuinely hope he's treating you better than I did. I know I wasn't the best at loving a person, and I know there were times when I made you feel like you weren't receiving the love you deserved. I still remember those days when I barely message you. I actually have an explanation for why I was like that during those times, but I won't tell you because it's something private. (family)",
  "You know, there are times when I ask myself, what if I had never backed away? Would we have been happy? Would things have turned out the way I always imagined they would? Would I have made you smile more, or would I have ended up hurting you and making you cry? I keep wondering whether we could have become what I once thought we would be, or if things would have turned out differently. I guess I'll never know. Some questions are meant to remain unanswered, and perhaps this is one of them.",
  "I still wish I could have another chance with you, but I also understand that I can't keep wishing for something that might no longer be possible. I don't want to interfere with what you have now, and I don't want you to feel like you owe me another chance. I just wanted you to know that, despite everything, a part of me still wishes it could have been us.",
  "Please take care of yourself, and I hope you're genuinely happy. Even if I'm no longer the person beside you, I hope he gives you the kind of love, patience, and understanding I failed to give you before."
];
const STAR_LETTER = [
  "You know, I actually stopped learning how to play more songs on the guitar because of you. Wala na kasi akong makakantahan since you didn't want me to sing you to sleep anymore. And you know, I still remember the time when I tried learning \"Ikaw at Ako\" by Johnoy Danao because you said that song would make you cry. I wanted to find out if it would actually make you cry, but I never got to finish learning that song. I guess I just never found a reason to finish it after that.",
  "And uhm, Jebe, I'm sorry for everything, for all the things I've done. I wish things had turned out differently, but I guess this is where I have to say goodbye. This will probably be the last time I'll get to talk to you, right? Haheh. Merry Christmas and advance Happy New Year. And thank you for everything. Thank you for being there for me whenever I needed someone to talk to. I'm grateful that I got to meet you and that I got to share alot of memories with you."
];
const TRACKS = ['Keep_Me.mp3', 'Sparks.mp3', 'Nothing.mp3', 'theapartmentwewontshare.mp3'];

/* 2. Helpers -------------------------------------------------------------- */

const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const TAU = Math.PI * 2;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SLOW = REDUCED ? 1.8 : 1;   /* snow drifts more gently when motion is reduced */

const setStage = stage => { document.body.dataset.stage = stage; };
const focusQuietly = el => { try { el.focus({ preventScroll: true }); } catch (e) {} };
/* restarts CSS transitions on an element that was just un-hidden */
const reflow = el => void el.offsetWidth;

function make(tag, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  return el;
}

/* size a canvas to w x h CSS pixels and return a context that draws in them */
function fit(canvas, w, h, scale) {
  canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const c = canvas.getContext('2d'); c.setTransform(scale, 0, 0, scale, 0, 0);
  return c;
}

/* Repeatable randomness: the same seed always draws the same scenery, so the
   mountains stay put when a phone's address bar resizes the page. */
function seeded(seed) {
  return (a = 0, b = 1) => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
  };
}

/* 3. The night scene: sky, moon, mountains, forest, cabin ----------------- */

const SEED = Math.floor(Math.random() * 1e9);
let W = 0, H = 0, DPR = 1;

function moonPlace() {
  return { x: W * .17, y: H * .062, r: clamp(Math.min(W, H) * .042, 15, 34) };
}

function glow(c, x, y, radius, inner, outer) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawMoon(c) {
  const { x, y, r } = moonPlace();
  glow(c, x, y, r * 6, 'rgba(190,215,255,.24)', 'rgba(190,215,255,0)');

  /* crescent: a full disc with a second disc cut out of it */
  const box = r * 2.4, moon = document.createElement('canvas'), m = fit(moon, box, box, DPR), mid = box / 2;
  const fill = m.createLinearGradient(0, 0, box, box);
  fill.addColorStop(0, '#ffffff'); fill.addColorStop(1, '#cddcff');
  m.fillStyle = fill; m.beginPath(); m.arc(mid, mid, r, 0, TAU); m.fill();
  m.globalCompositeOperation = 'destination-out';
  m.beginPath(); m.arc(mid + r * .52, mid - r * .3, r * .9, 0, TAU); m.fill();
  c.drawImage(moon, x - mid, y - mid, box, box);
}

/* the still sky: gradient, moon and the faint stars */
function paintSky() {
  const c = fit($('#sky'), W, H, DPR), r = seeded(SEED + 1);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#02050f'); g.addColorStop(.45, '#061330'); g.addColorStop(.72, '#132c5e'); g.addColorStop(1, '#14305f');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const n = Math.round(clamp(W * H / 4200, 150, 520));
  for (let i = 0; i < n; i++) {
    const x = r(0, W), y = Math.pow(r(), 1.3) * H * .72;
    c.fillStyle = `rgba(230,240,255,${r(.12, .55).toFixed(2)})`;
    c.beginPath(); c.arc(x, y, r(.35, .9), 0, TAU); c.fill();
  }
  drawMoon(c);
}

/* the brighter stars live on their own sheet so they can twinkle */
function paintStars() {
  const c = fit($('#stars'), W, H * .68, Math.min(DPR, 1.5)), r = seeded(SEED + 2), moon = moonPlace();
  const n = Math.round(clamp(W * H / 9000, 40, 160));
  for (let i = 0; i < n; i++) {
    const x = r(0, W), y = Math.pow(r(), 1.2) * H * .66, size = r(.6, 1.5);
    if (Math.hypot(x - moon.x, y - moon.y) < moon.r * 1.8) continue;
    glow(c, x, y, size * 3.5, 'rgba(190,215,255,.45)', 'rgba(190,215,255,0)');
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, size, 0, TAU); c.fill();
    if (i % 14 === 0) {   /* a few glint */
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .7;
      c.beginPath(); c.moveTo(x - size * 6, y); c.lineTo(x + size * 6, y); c.moveTo(x, y - size * 6); c.lineTo(x, y + size * 6); c.stroke();
    }
  }
}

/* where the cabin stands */
let home = { x: 0, y: 0, w: 100 };
let lamplight = null;   /* the snow as it looks once the cabin lights are on */

/* the light that comes on when the envelope is opened */
function paintLights() {
  const { x, y, w } = home, left = x - w * 2, top = y - w * 1.7;
  const canvas = $('#lights'), c = fit(canvas, w * 4, w * 3, DPR);
  canvas.style.transform = `translate(${left}px, ${top}px)`;
  c.translate(-left, -top);
  if (lamplight) c.drawImage(lamplight.canvas, lamplight.x, lamplight.y, lamplight.w, lamplight.h);
  glow(c, x, y - w * .25, w * 1.25, 'rgba(255,170,80,.24)', 'rgba(255,170,80,0)');
  Art.cabin(c, x, y, w, { lit: true });
}

/* mountains, two hills, the forest, the path home */
function paintLand() {
  const r = seeded(SEED), landTop = Math.floor(H * .36);
  const canvas = $('#land'), c = fit(canvas, W, H - landTop, DPR);
  canvas.style.top = landTop + 'px';
  c.translate(0, -landTop);

  const cw = clamp(Math.min(W * .36, H * .23), 112, 260);
  /* on a tall screen the cabin sits a little higher, clear of the two buttons */
  home = W > H ? { x: W * .8, y: H * .83, w: cw } : { x: W * .61, y: Math.min(H * .818, H - 148), w: cw };
  const cabinLeft = home.x - cw * .56, cabinRight = home.x + cw * .66;

  const rise = Math.min(H, W * 1.15);   /* keeps the peaks from turning into spikes on narrow screens */
  Art.range(c, r, W, H, { base: H * .745, peak: [H * .745 - rise * .275, H * .745 - rise * .155], width: 250, top: '#3d5c9c', bottom: '#1d3266',
    snow: 'rgba(222,236,255,.74)', snowShade: 'rgba(205,222,255,.3)', shade: 'rgba(12,24,66,.4)', mist: 'rgba(104,142,208,.5)' });
  Art.range(c, r, W, H, { base: H * .785, peak: [H * .785 - rise * .185, H * .785 - rise * .095], width: 190, top: '#27447f', bottom: '#122450',
    snow: 'rgba(196,216,252,.58)', snowShade: 'rgba(196,216,252,.22)', shade: 'rgba(6,14,44,.46)', mist: 'rgba(80,118,188,.42)' });

  /* two rows of far forest with mist between them */
  const wave = seeded(SEED + 9), a = wave(0, TAU), b = wave(0, TAU);
  const ridge = (base, amp) => x => H * base + Math.sin(x / W * 5.1 + a) * H * amp + Math.sin(x / W * 13 + b) * H * amp * .4;
  Art.treeline(c, r, -10, W + 20, ridge(.758, .012), H * .034, '#1b3266', H);
  const haze = c.createLinearGradient(0, H * .73, 0, H * .79);
  haze.addColorStop(0, 'rgba(96,134,200,0)'); haze.addColorStop(1, 'rgba(96,134,200,.3)');
  c.fillStyle = haze; c.fillRect(0, H * .73, W, H * .07);
  Art.treeline(c, r, -10, W + 20, ridge(.782, .013), H * .048, '#10234b', H);

  /* the middle hill rises under the cabin wherever it needs to, so it never floats */
  const slope = ridge(.8, .009), lift = Math.max(0, slope(home.x) - home.y + 2);
  const mid = x => slope(x) - lift * Math.exp(-(((x - home.x) / (cw * 1.15)) ** 2));
  const near = x => H * .884 + Math.sin(x / W * 4.4 + b) * H * .016 + Math.sin(x / W * 11 + a) * H * .006;

  function hill(fn, stops, y0, rim) {
    c.beginPath(); c.moveTo(-5, H);
    for (let x = -5; x <= W + 5; x += 5) c.lineTo(x, fn(x));
    c.lineTo(W + 5, H); c.closePath();
    const g = c.createLinearGradient(0, y0, 0, H);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    c.fillStyle = g; c.fill();
    c.beginPath();
    for (let x = -5; x <= W + 5; x += 5) x < 0 ? c.moveTo(x, fn(x)) : c.lineTo(x, fn(x));
    c.strokeStyle = rim; c.lineWidth = 1.4; c.stroke();
  }

  /* soft blue hollows that give the snow its shape */
  function drifts(fn, count, depth) {
    for (let i = 0; i < count; i++) {
      const x = r(0, W), y = fn(x) + r(.012, depth) * H, len = r(.08, .24) * Math.max(W, 500);
      c.save(); c.translate(x, y); c.scale(1, r(.07, .12));
      glow(c, 0, 0, len, `rgba(6,18,58,${r(.22, .42).toFixed(2)})`, 'rgba(6,18,58,0)');
      c.restore();
      c.save(); c.translate(x - len * .15, y - len * .06); c.scale(1, .07);
      glow(c, 0, 0, len * .7, 'rgba(190,214,255,.17)', 'rgba(190,214,255,0)');
      c.restore();
    }
  }

  const far = { r, body: '#102750', shade: '#0b1b3e', snow: 'rgba(188,212,250,.62)', snowShade: 'rgba(120,152,214,.4)' };
  const dark = { r, body: '#0a1b3a', shade: '#06122a', snow: 'rgba(214,230,255,.7)', snowShade: 'rgba(130,162,222,.45)' };

  hill(mid, ['#3a5b98', '#1c336a', '#0e1c3f'], H * .79, 'rgba(206,228,255,.5)');
  drifts(mid, 9, .07);

  /* the woods around the cabin, with a clearing for it */
  const woods = [];
  for (let x = r(0, 16); x < W; x += r(14, 34)) woods.push([x, H * r(.038, .082)]);
  woods.push([cabinLeft + cw * .02, cw * .88], [cabinLeft - cw * .22, cw * .66], [cabinRight + cw * .02, cw * .96], [cabinRight + cw * .26, cw * .7]);
  const standing = [];   /* remembered, so the lamplight can find their snow again */
  for (const [x, tall] of woods) {
    const clearing = x > cabinLeft + cw * .05 && x < cabinRight - cw * .05;
    if (clearing) continue;
    const tree = { x, base: mid(x) + r(3, 9), tall, seed: Math.floor(r(0, 1e9)) };
    standing.push(tree);
    Art.pine(c, tree.x, tree.base, tree.tall, { ...far, r: seeded(tree.seed) });
  }
  Art.cabin(c, home.x, home.y, cw);

  hill(near, ['#5276b4', '#27447c', '#0c1736'], H * .87, 'rgba(226,242,255,.66)');
  drifts(near, 12, .11);

  /* the trodden path from the steps down to us */
  const sx = home.x, sy = home.y + cw * .025, ex = W * .48, ey = H + 6;
  c.beginPath(); c.moveTo(sx - cw * .11, sy);
  c.bezierCurveTo(sx - cw * .3, sy + (ey - sy) * .35, ex - W * .1, ey - (ey - sy) * .45, ex - clamp(W * .09, 34, 90), ey);
  c.lineTo(ex + clamp(W * .09, 34, 90), ey);
  c.bezierCurveTo(ex + W * .03, ey - (ey - sy) * .45, sx + cw * .08, sy + (ey - sy) * .35, sx + cw * .11, sy);
  c.closePath();
  const path = c.createLinearGradient(0, sy, 0, ey);
  path.addColorStop(0, 'rgba(14,30,76,.34)'); path.addColorStop(1, 'rgba(8,18,52,.5)');
  c.fillStyle = path; c.fill();
  c.strokeStyle = 'rgba(206,228,255,.12)'; c.lineWidth = 2; c.stroke();
  for (let i = 1; i <= 12; i++) {
    const t = i / 12, u = 1 - t;
    const x = u * u * u * sx + 3 * u * u * t * (sx - cw * .18) + 3 * u * t * t * (ex - W * .03) + t * t * t * ex + (i % 2 ? 4 : -4) * (1 + t);
    const y = u * u * u * sy + 3 * u * u * t * (sy + (ey - sy) * .35) + 3 * u * t * t * (ey - (ey - sy) * .45) + t * t * t * ey;
    c.fillStyle = 'rgba(5,14,44,.45)'; c.beginPath(); c.ellipse(x, y - 8, 1.6 + t * 3.6, .9 + t * 2, 0, 0, TAU); c.fill();
  }

  /* a split-rail fence */
  const rail = [];
  for (let x = W * .02; x < W * .34; x += clamp(W * .065, 26, 60)) rail.push([x, near(x) + H * .024]);
  const post = clamp(H * .03, 16, 30);
  c.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    for (const [colour, width, lift] of [['#241612', 3.2, 0], ['rgba(226,240,255,.8)', 1.4, -2]]) {
      c.strokeStyle = colour; c.lineWidth = width; c.beginPath();
      rail.forEach(([x, y], i) => i ? c.lineTo(x, y - post * (.75 - k * .38) + lift) : c.moveTo(x, y - post * (.75 - k * .38) + lift));
      c.stroke();
    }
  }
  for (const [x, y] of rail) {
    c.fillStyle = '#2b1a14'; c.fillRect(x - 2.5, y - post, 5, post + 3);
    c.fillStyle = '#e6efff'; c.beginPath(); c.ellipse(x, y - post, 4, 2.4, 0, 0, TAU); c.fill();
  }

  /* the big pines closest to us */
  const big = W > 700 ? 4 : 2;
  for (let i = 0; i < big; i++) {
    const x = (i + r(0, .6)) * W * .055 - 6;
    Art.pine(c, x, near(x) + H * .06, H * r(.17, .29) * (1 - i * .12), dark);
  }
  for (let i = 0; i < big; i++) {
    const x = W + 6 - (i + r(0, .5)) * W * .042;
    Art.pine(c, x, near(x) + H * .07, H * r(.17, .27) * (1 - i * .14), dark);
  }

  /* glints on the snow */
  for (let i = 0; i < W / 5; i++) {
    const x = r(0, W), y = near(x) + r(4, H - near(x));
    c.fillStyle = `rgba(232,244,255,${r(.2, .8).toFixed(2)})`;
    c.fillRect(x, y, 1.3, 1.3);
  }

  /* light reaches the ground and the trees standing near the house */
  lamplight = Art.relight(canvas, DPR, landTop, home, m => {
    m.fillStyle = '#fff';
    m.beginPath(); m.moveTo(-5, H);
    for (let x = -5; x <= W + 5; x += 5) m.lineTo(x, mid(x));
    m.lineTo(W + 5, H); m.closePath(); m.fill();
    for (const t of standing) {
      Art.pine(m, t.x, t.base, t.tall, { r: seeded(t.seed), body: '#fff', shade: '#fff', snow: '#fff', snowShade: '#fff' });
    }
  });
  paintLights();
  const smoke = $('#smoke');
  smoke.style.left = (home.x - cw * .27) + 'px';
  smoke.style.top = (home.y - cw * .9) + 'px';
  Secret.place(home);
}

/* chimney smoke: three puffs on a loop */
$('#smoke').querySelectorAll('i').forEach((puff, i) => {
  if (REDUCED) return;
  puff.animate([
    { transform: 'translate3d(0,0,0) scale(.5)', opacity: 0 },
    { opacity: .9, offset: .2 },
    { transform: 'translate3d(16px,-48px,0) scale(2.1)', opacity: 0 }
  ], { duration: 4200, delay: i * 1400, iterations: Infinity, easing: 'ease-out' });
});

/* 4. Snow (falls behind every card and letter) ---------------------------- */

let snowTall = 0;

function softDot(size, mid) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(mid, 'rgba(235,244,255,.75)'); gr.addColorStop(1, 'rgba(235,244,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return c;
}
const DOT_SHARP = softDot(32, .35), DOT_SOFT = softDot(64, .1);

function buildSnow() {
  const box = $('#snow');
  box.textContent = '';
  snowTall = Math.max(H, Math.min(screen.height || H, Math.round(H * 1.3)));
  const width = W + 60, area = W * snowTall;

  /* Each sheet is drawn once, twice as tall as the screen with the same flakes
     in both halves, so sliding it down by one half loops without a seam. */
  const sheets = [
    { count: clamp(area / 6500, 60, 220), size: [.6, 1.6], speed: 19, sway: 9, swayMs: 5200, scale: 1.25, alpha: [.3, .7] },
    { count: clamp(area / 17000, 24, 90), size: [1.6, 3.6], speed: 40, sway: 22, swayMs: 6900, scale: 1, alpha: [.5, .92] }
  ];
  for (const s of sheets) {
    const wrap = make('div', 'drift'), canvas = make('canvas');
    const c = fit(canvas, width, snowTall * 2, Math.min(DPR, s.scale));
    for (let i = 0; i < s.count; i++) {
      const x = rand(0, width), y = rand(0, snowTall), size = rand(s.size[0], s.size[1]);
      const soft = size > 2.7, reach = size * (soft ? 4.2 : 3.4);
      c.globalAlpha = rand(s.alpha[0], s.alpha[1]);
      for (const dy of [-snowTall, 0, snowTall, snowTall * 2]) c.drawImage(soft ? DOT_SOFT : DOT_SHARP, x - reach, y + dy - reach, reach * 2, reach * 2);
    }
    wrap.appendChild(canvas); box.appendChild(wrap);
    canvas.animate([{ transform: `translate3d(0,${-snowTall}px,0)` }, { transform: 'translate3d(0,0,0)' }],
      { duration: snowTall / s.speed * 1000 * SLOW, iterations: Infinity });
    wrap.animate([{ transform: `translate3d(${-s.sway}px,0,0)` }, { transform: `translate3d(${s.sway}px,0,0)` }],
      { duration: s.swayMs * SLOW, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  }

  for (let i = 0, n = W > 700 ? 16 : 9; i < n; i++) {
    const flake = make('div', 'crystal'), art = make('i'), size = rand(9, 19);
    flake.style.cssText = `left:${(i + rand(.1, .9)) / n * W}px;width:${size}px;height:${size}px`;
    flake.appendChild(art); box.appendChild(flake);
    const duration = rand(17, 30) * 1000 * SLOW;
    flake.animate([{ transform: 'translate3d(0,-30px,0)' }, { transform: `translate3d(${rand(-70, 70)}px,${snowTall + 30}px,0)` }],
      { duration, delay: -Math.random() * duration, iterations: Infinity });
    if (!REDUCED) art.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${Math.random() < .5 ? -360 : 360}deg)` }],
      { duration: rand(9, 18) * 1000, iterations: Infinity });
  }
}

/* 5. Aurora, shooting stars, sparks --------------------------------------- */

/* The aurora is a tiny program that runs on the graphics chip. It is drawn at
   less than half size and stretched, which suits its softness. */
const aurora = (() => {
  const canvas = $('#aurora');
  const still = { resize() {}, draw() {} };
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) { canvas.classList.add('still'); return still; }

  const VERTEX = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
  const FRAGMENT = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 res;
    uniform float time;

    float hash(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
    float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.), f * f * (3. - 2. * f)); }

    /* one hanging curtain: a bright wavy lower edge with rays rising from it */
    vec3 curtain(vec2 uv, float base, float amp, float freq, float speed, float seed, vec3 low, vec3 high) {
      float x = uv.x;
      float edge = base + amp * (noise(x * freq + time * speed + seed) * 2. - 1.)
                 + amp * .4 * sin(x * freq * 4.3 - time * speed * 5. + seed);
      float d = uv.y - edge;                       /* below the edge when positive */
      float body = d < 0. ? exp(d * 10.) : exp(-d * 42.);
      float bend = noise(x * 5. - time * .09 + seed) * 7.;
      float rays = noise(x * 24. + bend + time * speed * 3. + seed * 7.);
      float fine = noise(x * 96. - time * .5 + bend * 2. + seed);
      float fold = smoothstep(.12, .95, noise(x * 3.2 + time * .11 + seed * 3.));
      float light = body * (.55 + .5 * rays) * (.82 + .18 * fine) * (.3 + .85 * fold);
      light += exp(-abs(d) * 48.) * .42 * fold;    /* glowing hem */
      return mix(low, high, smoothstep(.01, .2, -d)) * light;
    }

    void main() {
      vec2 uv = vec2(gl_FragCoord.x / res.x, (1. - gl_FragCoord.y / res.y) * .7);
      vec3 col = curtain(uv, .40, .105, 2.6, .055, 1., vec3(.34, 1., .62), vec3(.16, .55, .85)) * .95;
      col += curtain(uv, .29, .085, 2.0, .040, 11., vec3(.30, .92, .92), vec3(.45, .38, 1.)) * .66;
      col += curtain(uv, .48, .11, 3.1, .065, 23., vec3(.46, .55, 1.), vec3(.95, .42, .82)) * .46;
      col *= smoothstep(-.06, .14, uv.x) * smoothstep(1.06, .86, uv.x) * smoothstep(.69, .54, uv.y);
      col = min(col, vec3(1.));
      gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)) * .82);
    }`;

  let uRes, uTime, ready = false;
  function setup() {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    uRes = gl.getUniformLocation(program, 'res'); uTime = gl.getUniformLocation(program, 'time');
    return true;
  }
  ready = setup();
  if (!ready) canvas.classList.add('still');
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; });
  canvas.addEventListener('webglcontextrestored', () => { ready = setup(); resizeCanvas(); });

  function resizeCanvas() {
    const w = Math.round(clamp(W * .5, 180, 640));
    canvas.width = w; canvas.height = Math.round(w * (H * .7) / W);
    if (ready) { gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uRes, canvas.width, canvas.height); }
  }
  return {
    resize: resizeCanvas,
    draw(seconds) {
      if (!ready) return;
      gl.uniform1f(uTime, seconds % 3600 + 40);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
})();

function meteor(x = rand(.12, .88) * W, y = rand(.05, .34) * H) {
  const dir = Math.random() < .5 ? 1 : -1, angle = rand(.35, .62), len = rand(140, 230);
  const el = make('b', 'meteor');
  el.style.width = len + 'px';
  $('#meteors').appendChild(el);
  const degrees = (dir > 0 ? angle : Math.PI - angle) * 180 / Math.PI;
  const at = d => `translate3d(${x}px,${y}px,0) rotate(${degrees}deg) translate3d(${d - len}px,0,0)`;
  el.animate([
    { transform: at(0), opacity: 0 },
    { opacity: 1, offset: .14 },
    { opacity: 1, offset: .55 },
    { transform: at(rand(700, 950)), opacity: 0 }
  ], { duration: 950 }).onfinish = () => el.remove();
}

function sparks(x, y, count, reach) {
  if (REDUCED) return;
  for (let i = 0; i < count; i++) {
    const dot = make('i'), angle = rand(0, TAU), far = rand(.35, 1) * reach, size = rand(4, 9);
    const dx = Math.cos(angle) * far, dy = Math.sin(angle) * far * .75;
    dot.style.width = dot.style.height = size + 'px';
    $('#sparks').appendChild(dot);
    dot.animate([
      { transform: `translate3d(${x}px,${y}px,0) scale(1)`, opacity: 1 },
      { transform: `translate3d(${x + dx * .85}px,${y + dy * .85}px,0) scale(.95)`, opacity: 1, offset: .5 },
      { transform: `translate3d(${x + dx}px,${y + dy + reach * .35}px,0) scale(.2)`, opacity: 0 }
    ], { duration: rand(750, 1200), easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => dot.remove();
  }
}

/* tap the sky to make a wish */
let lastWish = 0;
addEventListener('pointerdown', e => {
  if (REDUCED || e.target.closest('button, .paper, .env, .world, .night-paper')) return;
  if (e.timeStamp - lastWish < 250) return;
  lastWish = e.timeStamp;
  meteor(e.clientX, e.clientY); sparks(e.clientX, e.clientY, 9, 46);
});

/* 6. Wax seals ------------------------------------------------------------ */

function sealMarkup() {
  const N = 16, pts = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, r = 45 + rand(-2.2, 2.2) + (i % 2 ? 1.4 : -1.4);
    pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
  }
  const f = v => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  const initials = (x, y, fill) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="29" letter-spacing="1.5" fill="${fill}">JA</text>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">` +
    `<path d="${d}Z" fill="url(#wax)"/>` +
    `<path d="${d}Z" fill="none" stroke="rgba(255,236,170,.4)" stroke-width="1.2"/>` +
    `<circle cx="50" cy="50" r="33" fill="none" stroke="rgba(88,60,10,.55)" stroke-width="1.6"/>` +
    `<circle cx="50" cy="50" r="31.2" fill="none" stroke="rgba(255,238,175,.35)" stroke-width="1"/>` +
    `<circle cx="50" cy="50" r="27" fill="none" stroke="rgba(88,60,10,.5)" stroke-width="1.8" stroke-dasharray="0.1 5.55" stroke-linecap="round"/>` +
    initials(50.9, 60.9, 'rgba(255,238,175,.75)') + initials(50, 60, '#6b4a12') +
    `</svg>`;
}

const SEAL = sealMarkup();
document.querySelectorAll('.seal .h, .paper-seal').forEach(el => { el.innerHTML = SEAL; });

/* 7. Music: the three songs, then around again ---------------------------- */

const music = $('#music'), soundBtn = $('#sound'), toastEl = $('#toast');
let track = 0, musicOn = false, errors = 0, preloadTimer = 0, nextSong = null, toastTimer = 0;

function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4500);
}

function playMusic(onBlocked = () => {}) {
  const p = music.play();
  if (p && p.catch) p.catch(onBlocked);
}

function loadTrack(i) {
  track = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length;
  music.src = TRACKS[track];
  try { music.load(); } catch (e) {}
  clearTimeout(preloadTimer);
  preloadTimer = setTimeout(() => {
    nextSong = new Audio(); nextSong.preload = 'auto'; nextSong.src = TRACKS[(track + 1) % TRACKS.length];
  }, 5000);
}

function startMusic() {
  musicOn = true; errors = 0; loadTrack(0); music.volume = 0;
  playMusic(e => { if (e && e.name === 'NotAllowedError') toast('Tap anywhere to play the music.'); });
}

/* fade each song in and out */
function fadeMusic() {
  if (!musicOn || music.paused) return;
  const d = music.duration, t = music.currentTime;
  if (!isFinite(d) || d <= 0) { music.volume = .85; return; }
  try { music.volume = clamp(.85 * Math.min(1, t / 2.5, (d - t) / 3), 0, 1); } catch (e) {}
}

music.addEventListener('timeupdate', fadeMusic);   /* also runs while the screen is off */
music.addEventListener('ended', () => { if (!musicOn) return; loadTrack(track + 1); playMusic(); });
music.addEventListener('error', () => {
  if (!musicOn) return;
  if (++errors > TRACKS.length * 2) { toast('The music could not be loaded.'); return; }
  loadTrack(track + 1); playMusic();
});
music.addEventListener('playing', () => { errors = 0; });
music.addEventListener('play', () => { soundBtn.classList.remove('paused'); soundBtn.setAttribute('aria-label', 'Pause the music'); });
music.addEventListener('pause', () => {
  if (!music.ended) { soundBtn.classList.add('paused'); soundBtn.setAttribute('aria-label', 'Play the music'); }
});
soundBtn.addEventListener('click', () => { if (music.paused) playMusic(); else music.pause(); });
/* with no speaker button, any tap restarts music the phone blocked or interrupted (not while the present's song plays) */
addEventListener('click', () => { if (musicOn && music.paused && !document.body.classList.contains('gift-open')) playMusic(); });

/* 8. Typed letters -------------------------------------------------------- */

const paper = $('#paper'), scrollEl = $('#scroll'), foot = $('#foot'), cont = $('#cont');
const fin = $('#final'), againBtn = $('#again'), askBtn = $('#ask');
const qPaper = $('#qpaper'), qScroll = $('#qscroll'), qFoot = $('#qfoot'), qClose = $('#qclose');
const mainHost = { scroll: scrollEl, foot, cont };
const qHost = { scroll: qScroll, foot: qFoot, cont: qClose };
const qProgress = $('#qprogress');
let qList = ASK, qIdx = 0;   /* which list is being read and how many paragraphs are written */
let host = mainHost, qSession = 0, qOpen = false, flipped = false;
let pIdx = 0, typing = null, autoTarget = null, userScrollAt = -1e9;

const dots = LETTER.map(() => $('#progress').appendChild(make('i')));

function delayFor(ch) {
  let d = 16 + Math.random() * 16;
  if (ch === '.' || ch === '!' || ch === '?') d += 240;
  else if (ch === ',' || ch === ';' || ch === ':') d += 100;
  return REDUCED ? d * .5 : d;
}

function nextPara() {
  if (pIdx >= LETTER.length) { leave(); return; }
  dots[pIdx].classList.add('on');
  typePara(LETTER[pIdx++], mainHost, null);
}

function typePara(text, h, then) {
  host = h;
  const p = make('p', 'para'), sr = make('span', 'sr'), ink = make('span', 'ink'), caret = make('span', 'caret');
  sr.textContent = text;
  ink.setAttribute('aria-hidden', 'true'); caret.setAttribute('aria-hidden', 'true');

  const chars = [], times = [];
  let t = 0;
  for (const ch of text) {
    const span = make('span', 'c'); span.textContent = ch;
    chars.push(ink.appendChild(span));
    times.push(t); t += delayFor(ch);
  }
  p.append(sr, ink, caret); h.scroll.appendChild(p);

  typing = { text, p, ink, caret, chars, times, spots: null, i: 0, start: performance.now() + 450, done: false, host: h, then };
  h.foot.dataset.s = 'typing'; userScrollAt = -1e9;
  autoTarget = h.keepTop ? null : Math.max(0, p.offsetTop - 30);
  wake();
}

/* where the caret sits after each letter, measured once per paragraph */
function measure(ty) {
  ty.spots = [[ty.chars[0].offsetLeft, ty.chars[0].offsetTop]];
  for (const c of ty.chars) ty.spots.push([c.offsetLeft + c.offsetWidth, c.offsetTop]);
}

function finishPara() {
  const ty = typing;
  if (!ty || ty.done) return;
  ty.ink.textContent = ty.text; ty.ink.classList.add('done'); ty.caret.remove(); ty.done = true;
  if (ty.then) { ty.then(); return; }
  ty.host.foot.dataset.s = 'ready';
  focusQuietly(ty.host.cont);
}

function stepTyping(now, dt) {
  const ty = typing;
  if (ty && !ty.done && now >= ty.start) {
    if (!ty.spots) measure(ty);
    const elapsed = now - ty.start;
    let i = ty.i;
    while (i < ty.times.length && ty.times[i] <= elapsed) ty.chars[i++].classList.add('on');
    if (i !== ty.i || i === 0) {
      ty.i = i;
      const [x, y] = ty.spots[i];
      ty.caret.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (now - userScrollAt > 2800) {   /* follow the typing unless she is scrolling */
        const bottom = ty.p.offsetTop + y + 30, lim = host.scroll.scrollTop + host.scroll.clientHeight - 30;
        if (bottom > lim) autoTarget = host.scroll.scrollTop + (bottom - lim);
      }
    }
    if (i >= ty.times.length) finishPara();
  }
  if (autoTarget !== null) {
    const sc = host.scroll, d = autoTarget - sc.scrollTop;
    if (Math.abs(d) <= 1) { sc.scrollTop = autoTarget; autoTarget = null; }
    else {
      let s = d * clamp(dt * 6, 0, 1); if (Math.abs(s) < 1) s = Math.sign(d);
      const before = sc.scrollTop; sc.scrollTop += s;
      if (sc.scrollTop === before) autoTarget = null;
    }
  }
}

[scrollEl, qScroll, $('#sscroll')].forEach(el => {
  ['wheel', 'touchmove'].forEach(ev => el.addEventListener(ev, () => { userScrollAt = performance.now(); autoTarget = null; }, { passive: true }));
  el.addEventListener('click', () => { if (typing && !typing.done) { typing.start = -1e9; wake(); } });   /* tap to skip */
});
cont.addEventListener('click', () => { foot.dataset.s = 'idle'; nextPara(); });

/* 9. Story: envelope, letter, ending -------------------------------------- */

const gate = $('#gate'), env = $('#env');
let warm = null, opened = false;

$('#ready').addEventListener('click', () => {
  gate.classList.add('out'); setStage('envelope');
  warm = new Audio(); warm.preload = 'auto'; warm.src = TRACKS[0];
  setTimeout(() => { gate.hidden = true; env.classList.add('show'); env.tabIndex = 0; focusQuietly(env); }, 900);
});

function openEnvelope() {
  if (opened) return;
  opened = true; setStage('opening');
  const bob = env.querySelector('.env-bob');
  bob.style.transform = getComputedStyle(bob).transform;   /* hold the current float pose */
  startMusic(); env.classList.add('open'); env.tabIndex = -1;
  reflow(bob); bob.style.transform = '';                   /* then glide level */

  setTimeout(() => {                                       /* the seal breaks in a puff of gold */
    const seal = env.querySelector('.seal').getBoundingClientRect();
    sparks(seal.left + seal.width / 2, seal.top + seal.height / 2, 26, seal.width * 1.5);
  }, 170);

  document.body.classList.add('lit');                      /* aurora, cabin light */
  wake();
  meteor();
  setInterval(() => { if (!document.hidden && !Secret.away()) meteor(); }, 2000);
  setTimeout(showPaper, 3150);
}
env.addEventListener('click', openEnvelope);
env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); } });

/* the letter in the envelope grows into the letter you read */
function showPaper() {
  setStage('letter');
  const card = env.querySelector('.env-card');
  const from = card.getBoundingClientRect();
  paper.hidden = false; paper.classList.add('show'); soundBtn.classList.add('on');
  if (!REDUCED) {
    const dx = from.left + from.width / 2 - innerWidth / 2, dy = from.top + from.height / 2 - innerHeight / 2;
    paper.animate([
      { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${from.width / paper.offsetWidth},${from.height / paper.offsetHeight})`, opacity: .9 },
      { opacity: 1, offset: .3 },
      { transform: 'translate(-50%,-50%) translate(0px,0px) scale(1,1)', opacity: 1 }
    ], { duration: 1150, easing: 'cubic-bezier(.6,0,.2,1)' });
    card.style.visibility = 'hidden';
  }
  env.classList.add('gone');
  setTimeout(() => { env.hidden = true; }, 1300);
  setTimeout(() => { focusQuietly(paper); nextPara(); }, 1300);
}

function leave() {
  foot.dataset.s = 'idle'; paper.classList.add('leave');
  setTimeout(() => { paper.hidden = true; paper.classList.remove('show', 'leave'); showFinal(); }, 2500);
}

function showFinal(lines = FINAL) {
  const long = lines === FINAL2;
  setStage('final'); fin.innerHTML = ''; fin.classList.remove('in', 'out');
  const inner = make('div', 'final-inner' + (long ? ' long' : ''));
  let delay = .6;

  lines.forEach((line, li) => {
    if (li > 0) {
      const divider = make('div', 'flourish w');
      divider.setAttribute('aria-hidden', 'true'); divider.style.transitionDelay = (delay - .9).toFixed(2) + 's';
      inner.appendChild(divider);
    }
    const p = make('p', 'fs'); p.setAttribute('aria-hidden', 'true');
    const words = line.split(' ');
    words.forEach((word, wi) => {
      const sp = make('span', 'w'); sp.textContent = word;
      sp.style.transitionDelay = delay.toFixed(2) + 's'; delay += .17;
      p.appendChild(sp); if (wi < words.length - 1) p.appendChild(document.createTextNode(' '));
    });
    inner.appendChild(p); delay += 1.6;
  });

  const sr = make('p', 'sr'); sr.textContent = lines.join(' '); inner.appendChild(sr);
  fin.classList.toggle('long', long); fin.appendChild(inner); fin.hidden = false; reflow(fin); fin.classList.add('in');
  setTimeout(() => { againBtn.classList.add('on'); askBtn.classList.add('on'); if (long) Secret.unlock(); }, (delay + 1.5) * 1000);
}

/* the blue letter */
function openAsk() {
  if (qOpen) return;
  qOpen = true; const my = ++qSession;
  askBtn.classList.remove('on'); againBtn.classList.remove('on'); fin.classList.add('out'); setStage('question');
  qScroll.innerHTML = ''; qScroll.scrollTop = 0; qFoot.dataset.s = 'idle'; typing = null; autoTarget = null;
  flipped = false; qList = ASK; qIdx = 0; qClose.textContent = 'Continue'; qProgress.innerHTML = ''; qPaper.getAnimations().forEach(a => a.cancel());
  setTimeout(() => { if (my === qSession) pullAsk(my); }, 1300);
}

/* the envelope comes back already open, and the blue letter slides out of it */
function pullAsk(my) {
  const card = env.querySelector('.env-card');
  card.style.visibility = '';
  env.className = 'env open again-blue tucked still';   /* set the pose with no movement */
  env.hidden = false; reflow(env);
  env.classList.remove('still'); env.classList.add('show');
  setTimeout(() => { if (my === qSession) env.classList.remove('tucked'); }, 1200);   /* pull it out */
  setTimeout(() => {
    if (my !== qSession) return;
    const from = card.getBoundingClientRect();
    qPaper.classList.remove('leave'); qPaper.hidden = false; reflow(qPaper); qPaper.classList.add('show');
    if (!REDUCED) {
      const dx = from.left + from.width / 2 - innerWidth / 2, dy = from.top + from.height / 2 - innerHeight / 2;
      qPaper.animate([
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${from.width / qPaper.offsetWidth},${from.height / qPaper.offsetHeight})`, opacity: .9 },
        { opacity: 1, offset: .3 },
        { transform: 'translate(-50%,-50%) translate(0px,0px) scale(1,1)', opacity: 1 }
      ], { duration: 1150, easing: 'cubic-bezier(.6,0,.2,1)' });
      card.style.visibility = 'hidden';
    }
    env.classList.add('gone');
    setTimeout(() => { env.hidden = true; }, 1300);
    setTimeout(() => {
      if (my !== qSession) return;
      focusQuietly(qPaper);
      typeAsk(ASK, 0, my);
    }, 1300);
  }, 3100);
}

/* one paragraph at a time: it types, then waits for the button (Continue, then Flip or Close) */
function typeAsk(list, i, my) {
  if (my !== qSession) return;
  if (i === 0) {   /* one small diamond per paragraph, like the first letter */
    qProgress.innerHTML = '';
    list.forEach(() => qProgress.appendChild(make('i')));
  }
  qProgress.children[i].classList.add('on');
  qList = list; qIdx = i + 1;
  qClose.textContent = qIdx < list.length ? 'Continue' : (flipped ? 'Close' : 'Flip');
  typePara(list[i], qHost, null);
}

/* Turns the blue paper over: edge-on, swap the words, then finish the turn. */
function flipAsk() {
  flipped = true; const my = qSession;
  qFoot.dataset.s = 'idle'; typing = null; autoTarget = null;
  const at = deg => REDUCED ? { opacity: deg ? 0 : 1 } : { transform: 'translate(-50%,-50%) perspective(1600px) rotateY(' + deg + 'deg)' };
  const first = qPaper.animate([at(0), at(90)], { duration: 450, easing: 'ease-in', fill: 'forwards' });
  first.onfinish = () => {
    if (my !== qSession) return;
    qScroll.innerHTML = ''; qScroll.scrollTop = 0;
    const second = qPaper.animate([at(-90), at(0)], { duration: 600, easing: 'ease-out' });
    first.cancel();
    second.onfinish = () => {
      if (my !== qSession) return;
      focusQuietly(qPaper);
      typeAsk(ASK_BACK, 0, my);
    };
  };
}

function closeAsk() {
  if (!qOpen) return;
  qOpen = false; qSession++; typing = null; autoTarget = null; qFoot.dataset.s = 'idle';
  qPaper.classList.add('leave');
  setTimeout(() => {
    qPaper.hidden = true; qPaper.classList.remove('show', 'leave');
    showFinal(FINAL2);
  }, 1400);
}

askBtn.addEventListener('click', openAsk);
qClose.addEventListener('click', () => {
  if (!qOpen) return;
  if (qIdx < qList.length) { qFoot.dataset.s = 'idle'; typeAsk(qList, qIdx, qSession); }   /* Continue */
  else if (flipped) closeAsk();
  else flipAsk();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && qOpen && flipped) closeAsk(); });

againBtn.addEventListener('click', () => {
  againBtn.classList.remove('on'); askBtn.classList.remove('on'); fin.classList.add('out');
  setTimeout(() => {
    fin.hidden = true; scrollEl.innerHTML = ''; scrollEl.scrollTop = 0; pIdx = 0; typing = null; setStage('letter');
    dots.forEach(d => d.classList.remove('on'));
    paper.hidden = false; reflow(paper); paper.classList.add('show');
    setTimeout(nextPara, 1200);
  }, 1500);
});

/* the photo in the tree star, and the letter on its back */
const starView = $('#starView'), starCard = $('#starCard'), starShut = $('#starShut');
const sPaper = $('#spaper'), sScroll = $('#sscroll'), sFoot = $('#sfoot'), sCont = $('#scont'), sProgress = $('#sprogress');
const sHost = { scroll: sScroll, foot: sFoot, cont: sCont };
let sOpen = false, sIdx = 0, sSession = 0;

const turn = (deg, base = '') => ({ transform: base + 'perspective(1600px) rotateY(' + deg + 'deg)' });

function openStar() {
  if (sOpen) return;
  sOpen = true; sSession++;
  document.body.classList.add('star-open');
  starView.hidden = false; starShut.hidden = false; starCard.hidden = false; reflow(starView); starView.classList.add('show');
  focusQuietly($('#starFlip'));
}

function typeStar() {
  [...sProgress.children][sIdx].classList.add('on');
  sCont.textContent = sIdx < STAR_LETTER.length - 1 ? 'Continue' : 'Close';
  sFoot.dataset.s = 'idle';
  typePara(STAR_LETTER[sIdx++], sHost, null);
}

/* photo turns edge-on, the letter finishes the turn */
function flipStar() {
  if (!sOpen || starCard.getAnimations().length) return;
  const my = sSession;
  const showLetter = () => {
    if (my !== sSession) return;
    starCard.hidden = true; starCard.getAnimations().forEach(a => a.cancel());
    sScroll.innerHTML = ''; sScroll.scrollTop = 0; sIdx = 0; sProgress.innerHTML = '';
    STAR_LETTER.forEach(() => sProgress.appendChild(make('i')));
    sFoot.dataset.s = 'idle';
    sPaper.hidden = false; reflow(sPaper); sPaper.classList.add('show');
    const start = () => { if (my === sSession) { focusQuietly(sPaper); typeStar(); } };
    if (REDUCED) { start(); return; }
    sPaper.animate([turn(-90, 'translate(-50%,-50%) '), turn(0, 'translate(-50%,-50%) ')], { duration: 600, easing: 'ease-out' }).onfinish = start;
  };
  if (REDUCED) { showLetter(); return; }
  starCard.animate([turn(0), turn(90)], { duration: 450, easing: 'ease-in', fill: 'forwards' }).onfinish = showLetter;
}

function closeStar() {
  if (!sOpen) return;
  sOpen = false; sSession++; typing = null; autoTarget = null;
  starCard.getAnimations().forEach(a => a.cancel()); sPaper.getAnimations().forEach(a => a.cancel());
  sPaper.classList.remove('show'); sPaper.hidden = true;
  starView.classList.remove('show'); starView.hidden = true; starShut.hidden = true;
  document.body.classList.remove('star-open');
}

$('#secretStar').addEventListener('click', openStar);
$('#starFlip').addEventListener('click', flipStar);
starShut.addEventListener('click', closeStar);
sCont.addEventListener('click', () => { if (sIdx < STAR_LETTER.length) typeStar(); else closeStar(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeStar(); });

/* Start ------------------------------------------------------------------- */

/* Nothing runs on every screen refresh unless it has to. The next wake-up is
   booked for when the next letter or aurora redraw is due, which leaves the
   processor free for smooth scrolling and animation. */
const AURORA_EVERY = 33;   /* 30 redraws a second is plenty for something so slow */
let timer = 0, raf = 0, last = 0, auroraAt = 0, fadeAt = 0;

function wake(delay = 0) {
  clearTimeout(timer); cancelAnimationFrame(raf);
  if (delay > 8) timer = setTimeout(() => { raf = requestAnimationFrame(frame); }, delay - 6);
  else raf = requestAnimationFrame(frame);
}

function frame(now) {
  const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
  stepTyping(now, dt);
  if (opened) {
    if (!REDUCED && !Secret.away() && now - auroraAt >= AURORA_EVERY - 4) { auroraAt = now; aurora.draw(now / 1000); }
    if (now - fadeAt >= 100) { fadeAt = now; fadeMusic(); }
  }

  let next = Infinity;
  if (autoTarget !== null) next = 0;                        /* scrolling: every refresh */
  if (typing && !typing.done) next = Math.min(next, typing.start + typing.times[typing.i] - now);
  if (opened) next = Math.min(next, REDUCED ? 100 : auroraAt + AURORA_EVERY - now);
  if (next !== Infinity) wake(next);
}

function resize() {
  const widthChanged = innerWidth !== W;
  W = innerWidth; H = innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  paintSky(); paintStars(); paintLand(); aurora.resize();
  if (opened) aurora.draw(performance.now() / 1000);
  if (widthChanged || H > snowTall) buildSnow();
  if (typing) typing.spots = null;
}

let resizing = 0;
addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(resize); });
if (document.fonts) document.fonts.addEventListener('loadingdone', () => { if (typing) typing.spots = null; });
resize();
})();
