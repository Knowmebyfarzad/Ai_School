/* ═══════════════════════════════════════════════════════════════
   STORY ENGINE — "Ideas in Motion"
   Tidewell-style scroll story, adapted to the dark AI-course theme.
   Pixel icons → headline morph · card fan/scatter/pile/wheel ·
   gated sky panel · camera yaw + lens zoom · horizontal manifesto.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';

const $ = (s, r) => (r || document).querySelector(s);
const story = $('#story');
if (!story) return;
const stage = $('.story-stage');
const holder = $('#shHolder');
const plane = $('#shPlane');
const processEl = $('#process');
const procHead = $('#procHead');
const cardsEl = $('#cards');
const skyEl = $('#skyPanel');
const plate = $('#skyPlate');
const video = $('#skyVideo');
const cam = $('#skyCam');
const swTl = $('#swTl');
const swBr = $('#swBr');
const blackout = $('#blackout');
const mf = $('#manifesto');
const mfStage = $('.manifesto-stage');
const mfTrack = $('#mfTrack');

/* ── assets ─────────────────────────────────────────────── */
const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const px = (file, w) => 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(CF + file) + '&w=' + w + '&q=85';
const IMG = {
  A: px('hf_20261118_061436_77e1a13d-60a0-4746-bf7b-53b2365609f5.png', 900),
  B: px('hf_20261118_061435_8a1828bc-a149-44ea-80fd-c4c33eef7407.png', 900),
  C: px('hf_20261118_061433_df51e37b-d8b8-40b1-9830-01ea6c20c83d.png', 900),
  sky: px('hf_20261118_061434_a222c9d2-715b-44b7-873f-0548d1624211.png', 2400),
  cam: px('hf_20261118_061547_10365665-40d3-4390-944f-7bcb10dc6d4a.png', 1400),
  stickers: px('hf_20261118_061547_979f8673-f904-4102-90a0-6458bce33bc8.png', 1200),
  video: CF + 'hf_20261118_065029_a6ae2ebb-cd79-41fd-ae60-6b66fdda04ee.mp4'
};
const CROP = {
  plane: [.594, .613, .891, .816],
  conch: [.109, .121, .430, .422],
  pearl: [.625, .152, .863, .395],
  capsule: [.094, .656, .418, .793],
  camera: [.148, .141, .879, .809]
};
function crop(el, box, sheet) {
  const dx = box[2] - box[0], dy = box[3] - box[1];
  el.style.backgroundImage = 'url(' + sheet + ')';
  el.style.backgroundSize = (100 / dx) + '% ' + (100 / dy) + '%';
  el.style.backgroundPosition = (dx >= 1 ? 0 : box[0] / (1 - dx) * 100) + '% ' + (dy >= 1 ? 0 : box[1] / (1 - dy) * 100) + '%';
}

/* ── pixel icons (9×9, dark-theme palette) ───────────────── */
const PAL = { k: '#EFEDFF', b: '#8B7EE8', w: '#FFFFFF', p: '#DDAD95' };
const ICON_ROWS = [
  ['........k','......kkb','....kkwkb','..kkwwkb.','kkwwwkbb.','..kkkbb..','....kb...','....k....','.........'],
  ['...kkk...','..kbwbk..','.kbwbwbk.','kbwbwbwbk','kwbwbwbwk','.kbwbwbk.','..kbbbk..','...kkk...','.........'],
  ['....k....','....kb...','....kbb..','...wkbbb.','..wwkbbb.','....k....','kkkkkkkkk','.kpppppk.','..kkkkk..'],
  ['...kkk...','..kbbbk..','...kwk...','...kbk...','...kwk...','...kbk...','..kwwwk..','..kbbbk..','.kkkkkkk.'],
  ['.........','...kkk..k','..kbbbkkk','.kbwbbbbk','kbbbbbkkk','.kbbbbk.k','..kkkk...','.........','.........'],
  ['.........','...kkk...','..kbbbk..','.kbwwbbk.','kbw..kbbk','kb....kbk','bbbbbbbbb','kkkkkkkkk','.........'],
  ['....p....','.p..k..p.','...kpk...','..kpppk..','pkpppppkp','..kpppk..','...kpk...','.p..k..p.','....p....']
];
function pixSVG(rows) {
  let r = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (PAL[c]) r += '<rect x="' + (x + .49) + '" y="' + (y + .49) + '" width="1.02" height="1.02" fill="' + PAL[c] + '"/>';
    }
  });
  return '<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
}

/* ── math ────────────────────────────────────────────────── */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const eInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOut = t => 1 - Math.pow(1 - t, 3);
const backOut = t => { const c = 1.70158 * 1.15; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function bezier(p1, p2, t) { // cubic-bezier eval
  const cx = 3 * p1[0], bx = 3 * (p1[0] - p2[0]) + cx, ax = 1 - cx - bx;
  const cy = 3 * p1[1], by = 3 * (p1[1] - p2[1]) + cy, ay = 1 - cy - by;
  const fx = u => ((ax * u + bx) * u + cx) * u, fy = u => ((ay * u + by) * u + cy) * u;
  let u = t;
  for (let i = 0; i < 8; i++) { const x = fx(u) - t; if (Math.abs(x) < 1e-5) break; const d = (3 * ax * u * u + 2 * bx * u + cx); if (!d) break; u -= x / d; }
  return fy(u);
}
const eGlide = t => t <= 0 ? 0 : t >= 1 ? 1 : bezier([.25, .75], [.2, 1], t);

/* ── state ───────────────────────────────────────────────── */
let W = 0, H = 0, mobile = false, rm = false;
let hfs = 100, ic = 62, cw = 200, nUnit = 1;
let lang = 'en', isRTL = false;
let units = [], unitEls = [], unitType = 'char';
let iconEls = [];
let introT0 = null, introDone = false, morphDone = false, skipMorph = false;
let sy = window.scrollY, ty = window.scrollY, lastWheel = 0;
let p = 0, skyDisp = 0, gateOpen = false, skyWordsT0 = null, videoReady = false;
let cards = [];
let mfItems = [], mfStartX = 0, mfEndX = 0, mfTop = 0, mfH = 0;
let storyTop = 0, storyH = 0, lastT = performance.now();

const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
rm = reduceMQ.matches;

/* ── sizing ──────────────────────────────────────────────── */
function computeSizes() {
  W = window.innerWidth; H = window.innerHeight;
  mobile = W < 820 && W < H * 1.1;
  const R = document.documentElement.style;
  const u = Math.min(W / 1440, H / 800);
  R.setProperty('--u', u + 'px');
  nUnit = mobile ? Math.min(1, W / 560) : clamp(W / 1440, .62, 1.25);
  R.setProperty('--n', nUnit);
  hfs = mobile ? Math.min(W * .12, H * .09) : Math.min(W * .074, H * .135);
  R.setProperty('--hfs', hfs + 'px');
  ic = hfs * .62;
  R.setProperty('--ic', ic + 'px');
  const pfs = mobile ? Math.min(W * .085, 40) : Math.min(W * .0335, H * .062);
  R.setProperty('--pfs', pfs + 'px');
  R.setProperty('--sfs', (mobile ? Math.min(W * .09, 44) : Math.min(W * .042, H * .078)) + 'px');
  R.setProperty('--mfs', (mobile ? Math.min(W * .11, H * .075) : Math.min(W * .05, H * .1)) + 'px');
  R.setProperty('--camw', (mobile ? Math.min(W * .62, H * .34) : Math.min(W * .19, H * .36)) + 'px');
  cw = mobile ? Math.min(W * .30, H * .2) : Math.min(W / 1440, H / 780) * 218;
  cardsEl.style.setProperty('--cw', cw);
  story.classList.toggle('m', mobile);
  storyTop = story.offsetTop;
  storyH = story.offsetHeight;
  mfTop = mf.offsetTop;
  mfH = mf.offsetHeight;
  measureManifesto();
}

/* ── headline build + morph ──────────────────────────────── */
function unitsFor(text) {
  isRTL = lang === 'fa';
  unitType = isRTL ? 'word' : 'char';
  const raw = isRTL ? text.split(' ') : text.split('');
  const list = [];
  raw.forEach(u => { if (u !== '') list.push(u); });
  return list;
}

function buildHeadline(formed) {
  const text = window.t(lang, 'story.headline');
  units = unitsFor(text);
  holder.innerHTML = '';
  holder.style.direction = isRTL ? 'rtl' : 'ltr';
  unitEls = [];
  iconEls = [];
  const group = document.createElement('span');
  group.className = 'sh-group';
  const frag = document.createDocumentFragment();
  const addGap = (w) => { const g = document.createElement('i'); g.className = 'sh-gap'; g.style.width = w + 'em'; frag.appendChild(g); };
  // all 7 icons first (none in the pre-formed state)
  for (let i = 0; i < (formed ? 0 : 7); i++) {
    const s = document.createElement('span');
    s.className = 'sh-ic sh-unit pix-ic' + (formed ? ' in' : ' pre');
    s.innerHTML = pixSVG(ICON_ROWS[i]);
    frag.appendChild(s);
    iconEls.push(s);
    if (i < 6) addGap(.2 * .62);
  }
  // gap between last icon and first letter = 1.6 × icon gap (hidden until morph starts)
  const tg = document.createElement('i');
  tg.className = 'sh-gap sh-tgap';
  tg.style.width = (.2 * .62 * 1.6) + 'em';
  if (!formed) tg.style.display = 'none';
  frag.appendChild(tg);
  // letter units
  units.forEach((u) => {
    if (u === ' ') { addGap(.28); return; }
    const s = document.createElement('span');
    s.className = 'sh-lt sh-unit';
    s.textContent = u;
    if (formed) s.classList.add('shown');
    frag.appendChild(s);
    unitEls.push(s);
  });
  group.appendChild(frag);
  holder.appendChild(group);
  if (formed) { morphDone = true; introDone = true; }
}

function iconRowWidth() { // px width of full 7-icon row (icons + gaps + letter gap)
  return ic * 7 + ic * .2 * 6 + ic * .2 * 1.6;
}

/* group glide recenter */
function glideCenter() {
  const inner = holder.querySelector('.sh-group');
  if (!inner) return;
  const oldRect = inner.getBoundingClientRect();
  const oldCx = oldRect.left + oldRect.width / 2;
  requestAnimationFrame(() => {
    const nr = inner.getBoundingClientRect();
    if (Math.abs(nr.width - oldRect.width) < .5) return;
    const newCx = nr.left + nr.width / 2;
    const dx = oldCx - newCx;
    if (Math.abs(dx) < .5) return;
    inner.style.transition = 'none';
    inner.style.transform = 'translateX(' + dx + 'px)';
    requestAnimationFrame(() => {
      inner.style.transition = 'transform .55s cubic-bezier(.25,.75,.2,1)';
      inner.style.transform = 'translateX(0)';
    });
  });
}

function consumeIcons(targetCount) {
  const consume = () => {
    const el = iconEls.shift();
    if (!el) return;
    el.classList.add('consuming');
    setTimeout(() => { if (el.parentNode) el.remove(); }, 260);
    if (iconEls.length > targetCount) setTimeout(consume, 90);
  };
  if (iconEls.length > targetCount) consume();
}

/* ── intro timeline ──────────────────────────────────────── */
const FLIGHT = [[.33, -3, 73], [.45, 4, 71], [.60, 13, 65], [.70, 22, 55], [.80, 31, 44], [.87, 32.5, 47.5], [.93, 26, 48], [1.00, 21.5, 45], [1.07, 22.5, 51.5], [1.15, 27, 52]];
function flightPos(t) {
  const pts = FLIGHT;
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2]];
  if (t >= 1.27) return null;
  // landing point
  const rowW = iconRowWidth();
  const lx = (W / 2 - rowW / 2 + ic * .5) / W * 100;
  const ly = (H * .41 + ic * .05) / H * 100;
  const P = pts.map(p => [p[1], p[2]]);
  P.push([lx, ly]);
  let i = 0;
  while (i < pts.length - 1 && pts[i + 1][0] <= t) i++;
  const t1 = pts[i][0], t2 = i < pts.length - 1 ? pts[i + 1][0] : 1.27;
  const u = clamp((t - t1) / (t2 - t1), 0, 1);
  const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[Math.min(P.length - 1, i + 1)], p3 = P[Math.min(P.length - 1, i + 2)];
  const cr = (a, b, c, d) => b + .5 * u * ((c - a) + u * (2 * a - 5 * b + 4 * c - d + u * (3 * b - 3 * c + d - a)));
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
}

const RISE_AT = { 5: .53, 2: .60, 0: .63, 1: .70, 3: .80, 4: .86 };
function updateIntro(now) {
  if (introDone || introT0 == null) return;
  const t = (now - introT0) / 1000;
  // plane flight
  if (t >= .33 && t < 1.33) {
    plane.style.visibility = 'visible';
    const pos = flightPos(Math.min(t, 1.27));
    if (pos) {
      const pos2 = flightPos(Math.min(t + .016, 1.27)) || pos;
      const ang = Math.atan2(pos2[1] - pos[1], pos2[0] - pos[0]) * 180 / Math.PI;
      const sc = t > 1.27 ? Math.max(0, 1 - (t - 1.27) / .06 * .4) : 1;
      const op = t > 1.27 ? Math.max(0, 1 - (t - 1.27) / .06) : 1;
      plane.style.transform = 'translate(' + (pos[0] / 100 * W) + 'px,' + (pos[1] / 100 * H) + 'px) rotate(' + (ang + 18) + 'deg) scale(' + sc + ')';
      plane.style.opacity = op;
    }
  } else if (t >= 1.33) plane.style.visibility = 'hidden';
  // pixel icons pop in beside the plane icon
  if (t >= 1.27) {
    iconEls.forEach((el, idx) => {
      const at = idx === 0 ? 1.27 : 1.27 + .03 + (idx - 1) * .07;
      if (t >= at) el.classList.add('in');
    });
  }
  // morph
  if (!morphDone && t >= 1.9 && !skipMorph) {
    const stepT = .22;
    const done = Math.floor((t - 1.9) / stepT) + 1;
    const shown = clamp(done, 0, units.length);
    let changed = false;
    let shownLetters = 0;
    let li = 0;
    for (let k = 0; k < shown; k++) {
      if (units[k] === ' ') continue;
      shownLetters++;
      const el = unitEls[li++];
      if (el && !el.classList.contains('shown')) {
        el.classList.add('shown');
        el.addEventListener('animationend', () => { el.style.clipPath = 'none'; }, { once: true });
        changed = true;
      }
    }
    const totalLetters = units.filter(u => u !== ' ').length;
    const lettersLeft = Math.max(0, totalLetters - shownLetters);
    const targetIcons = Math.ceil(7 * lettersLeft / totalLetters);
    const tgap = holder.querySelector('.sh-tgap');
    if (tgap && tgap.style.display === 'none') { tgap.style.display = ''; }
    if (changed) { glideCenter(); consumeIcons(targetIcons); }
    if (shown >= units.length && iconEls.length === 0) morphDone = true;
  }
  introDone = morphDone && t > 1.6;
  if (introDone) { introT0 = null; }
}
function skipIntro() {
  buildHeadline(true);
  introT0 = null; introDone = true; morphDone = true; skipMorph = true;
  plane.style.visibility = 'hidden';
}

/* ── cards ───────────────────────────────────────────────── */
const CARD_URLS = [
  '/assets/story-cards/card-1.webp',
  '/assets/story-cards/card-2.webp',
  '/assets/story-cards/card-3.webp',
  '/assets/story-cards/card-4.webp',
  '/assets/story-cards/card-5.webp',
  '/assets/story-cards/card-6.webp',
  '/assets/story-cards/card-7.webp',
  '/assets/story-cards/card-8.webp',
  '/assets/story-cards/card-9.webp',
];
const CELLS = Array.from({ length: 12 }, (_, i) => CARD_URLS[i % CARD_URLS.length]);
function buildCards() {
  cardsEl.innerHTML = '';
  cards = [];
  CELLS.forEach((url) => {
    const d = document.createElement('div');
    d.className = 'card';
    d.style.backgroundImage = 'url(' + url + ')';
    d.style.backgroundSize = 'cover';
    d.style.backgroundPosition = 'center center';
    cardsEl.appendChild(d);
    cards.push({ el: d, x: 0, y: 0, r: 0, s: 1, o: 0, tx: 0, ty: 0, tr: 0, ts: 1, to: 0 });
  });
}
const stepR = R => 2 * Math.asin(Math.min(1, 1.05 * cw / (2 * R)));
function fanPose(i) {
  const R = mobile ? W * 1.35 : 1250 * W / 1440;
  const th = (i - 2.5) * stepR(R);
  const cx = mobile ? W * .5 : W * .55;
  const cy = H * .86 + R;
  const x = cx + R * Math.sin(th) - (mobile ? 0 : W * .02);
  const y = cy - R * Math.cos(th) + (mobile ? cw * .2 : 0);
  return { x, y, r: th * 180 / Math.PI, s: 1, o: 1 };
}
const SCATTER_D = [[.08, .46, -20], [.20, .86, -12], [.80, .84, 14], [.38, 1.04, -8], [.92, .42, 16], [.62, 1.04, 9]];
const SCATTER_M = [[.06, .60, -20], [.45, .66, 12], [.94, .60, 16], [.22, .93, -14], [.72, .96, 9], [.5, 1.3, 0]];
function scatterPose(i) {
  const f = (mobile ? SCATTER_M : SCATTER_D)[i % 6];
  let y = f[1];
  if (H < 500 && y > .98) y -= .08;
  return { x: f[0] * W, y: y * H, r: f[2], s: 1, o: 1 };
}
function pilePose(i) {
  return {
    x: W * .5 + ((i % 3) - 1) * cw * .08,
    y: H * .62 + (((i * 7) % 5) - 2) * cw * .04,
    r: (i % 2 ? -1 : 1) * (4 + i * 1.3),
    s: 1, o: 1
  };
}
function wheelPose(i, rotSlots) {
  const R = mobile ? W * 1.2 : 900 * W / 1440;
  const cx = W * .5;
  const cy = (mobile ? H * .76 : H * .82) + R;
  const slot = (((i + rotSlots) % 12) + 12) % 12 - 5.5;
  const ang = slot * stepR(R);
  const deg = ang * 180 / Math.PI;
  if (Math.abs(deg) >= 62) return null;
  return { x: cx + R * Math.sin(ang), y: cy - R * Math.cos(ang), r: deg, s: 1, o: 1 };
}
const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), r: lerp(a.r, b.r, t), s: lerp(a.s, b.s, t), o: lerp(a.o, b.o, t) });

function targetPose(i) {
  const hide = { x: W * .5, y: H * 1.4, r: 0, s: 1, o: 0 };
  if (p <= .004) return i < 6 ? fanPose(i) : hide;
  if (p < .21) {
    const t = eInOut(clamp((p - .004) / (.085 - .004), 0, 1));
    return i < 6 ? mix(fanPose(i), scatterPose(i), t) : hide;
  }
  if (p < .31) {
    const t = eInOut(clamp((p - .21) / .10, 0, 1));
    if (i < 6) return mix(scatterPose(i), pilePose(i), t);
    return mix(hide, pilePose(i), t);
  }
  if (p < .41) {
    const t = eGlide(clamp((p - .31) / .10, 0, 1));
    return mix(pilePose(i), wheelPose(i, 0) || pilePose(i), t);
  }
  const rotSlots = -3 * eInOut(clamp((p - .41) / .16, 0, 1));
  return wheelPose(i, Math.round(rotSlots * 1000) / 1000) || { x: W * .5, y: H * 1.5, r: 0, s: 1, o: 0 };
}

function updateCards(dt, now) {
  const t = introT0 ? (now - introT0) / 1000 : 99;
  let settled = true;
  cards.forEach((c, i) => {
    const tg = targetPose(i);
    c.tx = tg.x; c.ty = tg.y; c.tr = tg.r; c.ts = tg.s; c.to = tg.o;
    // intro rise for cards 0-5
    if (!introDone && i < 6 && RISE_AT[i] != null && p <= .004) {
      const at = RISE_AT[i];
      if (t < at) { c.x = tg.x; c.y = H + cw * 1.2; c.r = tg.r + 8; c.o = 1; c.s = 1; }
      else {
        const k = backOut(clamp((t - at) / .7, 0, 1));
        const sy0 = H + cw * 1.2;
        c.x = tg.x; c.y = lerp(sy0, tg.y, k); c.r = lerp(tg.r + 8, tg.r, k); c.o = 1; c.s = 1;
      }
      c.el.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px) rotate(' + c.r + 'deg) scale(' + c.s + ')';
      c.el.style.opacity = c.o;
      return;
    }
    if (introT0 == null && p <= .085) {
      c.x = tg.x; c.y = tg.y; c.r = tg.r; c.s = tg.s; c.o = tg.o;
    } else {
      const w = .055 + (i % 4) * .008;
      const k = 1 - Math.pow(1 - w, dt / 16.67);
      c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k;
      c.r += (c.tr - c.r) * k; c.s += (c.ts - c.s) * k; c.o += (c.to - c.o) * k;
      if (Math.abs(c.x - c.tx) > 3 || Math.abs(c.y - c.ty) > 3 || Math.abs(c.r - c.tr) > 1 || Math.abs(c.o - c.to) > .04) settled = false;
    }
    c.el.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px) rotate(' + c.r + 'deg) scale(' + c.s + ')';
    c.el.style.opacity = c.o;
  });
  return settled;
}

/* ── process block ───────────────────────────────────────── */
let procShown = false, procT0 = null;
function buildProcess() {
  const toks = window.t(lang, 'story.process');
  procHead.innerHTML = '';
  procHead.style.direction = isRTL ? 'rtl' : 'ltr';
  toks.forEach(tok => {
    if (tok === 'CHIP') { const c = document.createElement('span'); c.className = 'pchip'; procHead.appendChild(c); return; }
    if (tok === 'BREAK') { procHead.appendChild(document.createElement('br')); return; }
    const s = document.createElement('span');
    s.className = 'pw' + (tok[1] ? ' grey' : '');
    s.textContent = tok[0];
    procHead.appendChild(s);
    procHead.appendChild(document.createTextNode(' '));
  });
  procShown = false; procT0 = null;
  processEl.querySelectorAll('.pw,.proc-sub,.proc-cta').forEach(e => e.classList.remove('show'));
  const pws = procHead.querySelectorAll('.pw');
  pws.forEach((w, i) => { w.style.transitionDelay = (i * .11) + 's'; });
  const sub = processEl.querySelector('.proc-sub');
  const cta = processEl.querySelector('.proc-cta');
  if (sub) sub.style.transitionDelay = '.7s';
  if (cta) cta.style.transitionDelay = '.85s';
}
function updateProcess(now) {
  const op = clamp((p - .05) / .025, 0, 1);
  processEl.style.opacity = op;
  processEl.style.visibility = op > 0 ? 'visible' : 'hidden';
  if (p < .05) {
    if (procShown) { procShown = false; procT0 = null; processEl.querySelectorAll('.pw,.proc-sub,.proc-cta').forEach(e => e.classList.remove('show')); }
    return;
  }
  if (!procShown && p > .078) { procShown = true; procT0 = now; }
  if (procShown && procT0 != null) {
    const t = (now - procT0) / 1000;
    processEl.querySelectorAll('.pw').forEach((w, i) => { if (t > i * .11) w.classList.add('show'); });
    const sub = processEl.querySelector('.proc-sub');
    const cta = processEl.querySelector('.proc-cta');
    if (t > .7 && sub) sub.classList.add('show');
    if (t > .85 && cta) cta.classList.add('show');
  }
}

/* ── sky panel ───────────────────────────────────────────── */
function buildSkyWords() {
  const tl = window.t(lang, 'story.skyTop');
  const br = window.t(lang, 'story.skyBottom');
  swTl.innerHTML = ''; swBr.innerHTML = '';
  [swTl, swBr].forEach((el, k) => {
    el.style.direction = isRTL ? 'rtl' : 'ltr';
    (k ? br : tl).forEach(tok => {
      const s = document.createElement('span');
      s.className = 'sw' + (tok[1] ? ' grey' : '');
      s.textContent = tok[0];
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
    });
  });
  skyWordsT0 = null;
  swTl.querySelectorAll('.sw').forEach(e => e.classList.remove('show'));
  swBr.querySelectorAll('.sw').forEach(e => e.classList.remove('show'));
}
function skyWindow() {
  if (mobile) return { t: .36, r: .48, l: .29, rr: .29 };
  return { t: .28, r: .415, l: .415, rr: .415 };
}
function updateSky(dt, now) {
  const wheelDone = p >= .57;
  const settled = cards.every(c => Math.abs(c.x - c.tx) <= 3 && Math.abs(c.y - c.ty) <= 3 && Math.abs(c.r - c.tr) <= 1);
  if (!gateOpen) gateOpen = wheelDone && settled && p > .58;
  if (p < .5) gateOpen = false;
  let target = 0;
  if (gateOpen) target = clamp((p - .62) / .12, 0, 1);
  const k = 1 - Math.pow(1 - .09, dt / 16.67);
  skyDisp += (target - skyDisp) * k;
  if (skyDisp < .002 && target === 0) skyDisp = 0;

  const vis = skyDisp > 0;
  skyEl.style.visibility = vis ? 'visible' : 'hidden';
  if (!vis) return;
  const t = eInOut(skyDisp);
  const w = mobile ? { t: .36, b: .48, l: .29, r: .29 } : { t: .28, b: .52, l: .415, r: .415 };
  const it = lerp(w.t, 0, t), ib = lerp(w.b, 0, t), il = lerp(w.l, 0, t), ir = lerp(w.r, 0, t);
  const rad = lerp(14, 0, t);
  skyEl.style.clipPath = 'inset(' + (it * 100) + '% ' + (ir * 100) + '% ' + (ib * 100) + '% ' + (il * 100) + '% round ' + rad + 'px)';;

  const sc = 1.18 - .18 * t;
  plate.style.transform = 'scale(' + sc + ')';
  video.style.transform = 'scale(' + sc + ')';

  // video
  if (gateOpen && !videoReady) { videoReady = true; video.src = IMG.video; video.load(); }
  if (videoReady && skyDisp > .02) {
    video.play().then(() => { video.classList.add('playing'); }).catch(() => {});
    video.playbackRate = .6;
  } else if (skyDisp <= 0) video.pause();

  // camera
  const camScale = .5 + .5 * t;
  const yawT = eInOut(clamp((p - .74) / .14, 0, 1));
  const yaw = -10 + 20 * yawT;
  const bob = 6 * nUnit * Math.sin(1.6 * now / 1000);
  const q0 = clamp((p - .88) / .09, 0, 1);
  const gateMul = clamp((skyDisp - .9) / .1, 0, 1);
  const q = Math.pow(q0, 1.6) * gateMul;
  const zoom = 1 + q * q * 28;
  cam.style.transform = 'perspective(900px) translate(-50%,-50%) translateY(' + bob + 'px) rotate(' + yaw + 'deg) scale(' + (camScale * zoom) + ')';
  blackout.style.opacity = clamp((q - .45) / .4, 0, 1);

  // words
  if (skyDisp >= .97 && skyWordsT0 == null) skyWordsT0 = now;
  if (skyDisp < .5) skyWordsT0 = null;
  if (skyWordsT0 != null) {
    const t2 = (now - skyWordsT0) / 1000;
    const delays = [0, .12, .24, .45, .57, .69, .81];
    const all = [...swTl.querySelectorAll('.sw'), ...swBr.querySelectorAll('.sw')];
    all.forEach((el, i) => { if (t2 > delays[Math.min(i, delays.length - 1)]) el.classList.add('show'); });
  } else {
    swTl.querySelectorAll('.sw').forEach(e => e.classList.remove('show'));
    swBr.querySelectorAll('.sw').forEach(e => e.classList.remove('show'));
  }
}

/* ── manifesto ───────────────────────────────────────────── */
const SPARK = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 0c.8 5.6 3.6 8.6 10 10-6.4 1.4-9.2 4.4-10 10-.8-5.6-3.6-8.6-10-10 6.4-1.4 9.2-4.4 10-10z"/></svg>';
function mfWordSpan(text, grey) {
  const s = document.createElement('span');
  s.className = 'mf-word' + (grey ? ' grey' : '');
  if (isRTL) s.style.direction = 'rtl';
  const parts = isRTL ? text.split(' ') : [text];
  parts.forEach((p, j) => {
    if (j) s.appendChild(Object.assign(document.createElement('i'), { className: 'mf-sp' })).textContent = ' ';
    const u = document.createElement('span');
    u.className = 'mf-unit';
    u.textContent = p;
    s.appendChild(u);
  });
  return s;
}
function mfLabel(txt, color, rot, dot) {
  const l = document.createElement('span');
  l.className = 'mf-label';
  l.style.background = color;
  l.style.transform = 'rotate(' + rot + 'deg)';
  l.textContent = txt;
  if (dot) { const d = document.createElement('i'); d.className = 'mf-dot'; l.appendChild(d); }
  return l;
}
function buildManifesto() {
  const data = window.t(lang, 'mf');
  mfTrack.innerHTML = '';
  mfItems = [];
  data.forEach(group => {
    if (group.spacer) { const sp = document.createElement('span'); sp.className = 'mf-spacer'; mfTrack.appendChild(sp); return; }
    const item = document.createElement('span');
    item.className = 'mf-item';
    if (group.intro) {
      const intro = document.createElement('span');
      intro.className = 'mf-intro';
      group.intro.forEach(rowToks => {
        const row = document.createElement('span');
        row.className = 'mf-intro-row';
        row.style.direction = isRTL ? 'rtl' : 'ltr';
        rowToks.forEach(tok => row.appendChild(mfWordSpan(tok[0], !!tok[1])));
        intro.appendChild(row);
      });
      group.labels.forEach((lb, i) => {
        const l = mfLabel(lb[0], lb[1], lb[2]);
        l.classList.add('lb-' + (i + 1));
        intro.appendChild(l);
      });
      item.appendChild(intro);
    } else {
      if (isRTL) item.style.direction = 'rtl';
      group.items.forEach(tok => {
        const k = tok[0];
        if (k === 'w' || k === 'g') item.appendChild(mfWordSpan(tok[1], k === 'g'));
        else if (k === 'l') item.appendChild(mfLabel(tok[1], tok[2], tok[3]));
        else if (k === 'L') {
          const st = document.createElement('span'); st.className = 'mf-stack';
          tok[1].forEach(lb => { const l = mfLabel(lb[0], lb[1], lb[2], lb[3]); l.classList.add('st-lb'); st.appendChild(l); });
          item.appendChild(st);
        } else if (k === 's') {
          const st = document.createElement('span'); st.className = 'mf-sticker';
          st.style.width = st.style.height = tok[2] + 'em';
          st.style.setProperty('--strot', tok[3] + 'deg');
          crop(st, CROP[tok[1]], IMG.stickers);
          item.appendChild(st);
        } else if (k === 'k') {
          const sp = document.createElement('span'); sp.className = 'mf-sparkle';
          sp.innerHTML = SPARK;
          item.appendChild(sp);
        }
      });
    }
    mfTrack.appendChild(item);
    mfItems.push(item);
  });
  measureManifesto();
  // pre-reveal anything already passed
  const mp = clamp((sy - mfTop) / (mfH - H), 0, 1);
  const x = lerp(mfStartX, mfEndX, mp);
  mfItems.forEach(it => {
    if (it.offsetLeft + x < W * .86) { it.classList.add('revealed', 'instant'); }
  });
  mfTrack.style.transform = 'translateX(' + x + 'px)';
}
function measureManifesto() {
  const tw = mfTrack.scrollWidth;
  mfStartX = mobile ? W * .08 : W * .06;
  mfEndX = Math.min(mfStartX, -(tw - W * .78));
  mfTrack.style.transform = '';
  // stagger delays
  mfTrack.querySelectorAll('.mf-item').forEach(item => {
    item.querySelectorAll('.mf-unit').forEach((u, j) => u.style.transitionDelay = (j * 35) + 'ms');
  });
}
function updateManifesto() {
  const mp = clamp((sy - mfTop) / (mfH - H), 0, 1);
  const x = lerp(mfStartX, mfEndX, mp);
  mfTrack.style.transform = 'translateX(' + x + 'px)';
  const th = mobile ? .92 : .86;
  mfItems.forEach(it => {
    if (!it.classList.contains('revealed') && it.offsetLeft + x < W * th) {
      it.classList.remove('instant');
      void it.offsetWidth;
      it.classList.add('revealed');
    }
  });
}

/* ── headline fade (hero scrolls away) ───────────────────── */
function updateHeadlineFade() {
  const nav = document.querySelector('.nav');
  const navB = nav ? nav.getBoundingClientRect().bottom : 64;
  const hr = story.getBoundingClientRect();
  const top = hr.top + hr.height * .41;
  const op = clamp((top - navB - .55 * hfs) / (1.35 * hfs), 0, 1);
  holder.parentElement.style.opacity = op;
  holder.parentElement.style.visibility = op <= 0 ? 'hidden' : 'visible';
}

/* ── smooth wheel (story region only) ────────────────────── */
let inRegion = false;
function regionCheck() {
  const y = window.scrollY;
  inRegion = y > storyTop - H * .6 && y < storyTop + story.offsetHeight - H * .4;
}
const finePointer = window.matchMedia('(pointer: fine)').matches;
window.addEventListener('wheel', (e) => {
  if (rm || !finePointer) return;
  regionCheck();
  if (!inRegion) return;
  e.preventDefault();
  let d = e.deltaY;
  if (e.deltaMode === 1) d *= 32;
  ty = clamp(ty + d * .95, 0, document.documentElement.scrollHeight - H);
  lastWheel = performance.now();
  window.scrollTo(0, ty);
}, { passive: false });

/* ── main loop ───────────────────────────────────────────── */
function tick(now) {
  const dt = Math.min(50, now - lastT);
  lastT = now;
  // scroll smoothing
  if (now - lastWheel > 250 || !finePointer || rm) {
    const y = window.scrollY;
    ty = y;
    const k = 1 - Math.pow(1 - .2, dt / 16.67);
    sy += (y - sy) * k;
    if (Math.abs(y - sy) < .3) sy = y;
  } else {
    const k = 1 - Math.pow(1 - .06, dt / 16.67);
    sy += (ty - sy) * k;
  }
  updateIntro(now);
  storyTop = story.offsetTop;
  p = clamp((sy - storyTop) / (story.offsetHeight - H), 0, 1) * 0.58;
  updateHeadlineFade();
  updateCards(dt, now);
  updateProcess(now);
  requestAnimationFrame(tick);
}

/* ── reduced motion static build ──────────────────────────── */
function staticBuild() {
  document.body.classList.add('rm');
  buildHeadline(true);
  introDone = true; morphDone = true;
  plane.style.visibility = 'hidden';
  cards.forEach((c, i) => {
    const tg = fanPose(i);
    if (i >= 6) { tg.o = 0; }
    c.x = tg.x; c.y = tg.y; c.r = tg.r; c.o = tg.o;
    c.el.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px) rotate(' + c.r + 'deg)';
    c.el.style.opacity = c.o;
  });
  // show sky fully + camera
  skyEl.style.visibility = 'visible';
  skyEl.style.clipPath = 'none';
  cam.style.transform = 'translate(-50%,-50%) scale(1)';
  swTl.querySelectorAll('.sw').forEach(e => e.classList.add('show'));
  swBr.querySelectorAll('.sw').forEach(e => e.classList.add('show'));
  mfItems.forEach(it => it.classList.add('revealed', 'instant'));
  mfTrack.style.transform = 'translateX(' + mfStartX + 'px)';
}

/* ── locale switch ───────────────────────────────────────── */
function setLocale(l) {
  lang = l;
  isRTL = l === 'fa';
  buildHeadline(morphDone || skipMorph);
  buildProcess();
  buildSkyWords();
  buildManifesto();
  if (rm) staticBuild();
}
window.StoryAPI = { setLocale };

/* ── init ────────────────────────────────────────────────── */
function init() {
  computeSizes();
  buildCards();
  buildHeadline(false);
  buildProcess();
  buildSkyWords();
  buildManifesto();
  crop(plane, CROP.plane, IMG.stickers);
  crop(cam, CROP.camera, IMG.cam);
  plate.src = IMG.sky;

  if (rm) { staticBuild(); return; }

  // trigger intro when story first approaches
  const trig = () => {
    const r = story.getBoundingClientRect();
    if (r.top < H * .75) {
      if (r.top < -H * .1) skipIntro();       // arrived deep — jump to end
      else if (introT0 == null && !introDone) introT0 = performance.now();
      window.removeEventListener('scroll', trig);
      window.removeEventListener('resize', trig);
    }
  };
  window.addEventListener('scroll', trig, { passive: true });
  window.addEventListener('resize', trig);
  setTimeout(trig, 300);

  window.addEventListener('resize', () => {
    computeSizes();
    if (introDone || skipMorph) buildHeadline(true);
    measureManifesto();
    if (rm) staticBuild();
  });
  requestAnimationFrame(tick);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
