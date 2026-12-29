// מחבר את הגלילה לעולם: כל מסך (beat) קובע איפה הרכב, איפה המצלמה ואיזה מצב (יום, לילה, GetFreha).
import { createWorld } from './world.js';

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const beats = [...document.querySelectorAll('.beat')];

// מצבי מצלמה. h גובה, d מרחק מאחורי הרכב, yaw סיבוב סביבו, ahead כמה קדימה מסתכלים,
// sx / sy מזיזים את התמונה כדי שהרכב לא יישב מתחת לטקסט, alpha כמה העולם נוכח.
const CAMS = {
  map: { h: 96, d: 16, yaw: 0, ahead: 0, sx: 0, sy: 0, alpha: 0.2 },
  story: { h: 78, d: 20, yaw: 0.25, ahead: 0, sx: 0, sy: 0, alpha: 0.16 },
  story2: { h: 66, d: 22, yaw: -0.25, ahead: 0, sx: 0, sy: 0, alpha: 0.16 },
  low: { h: 52, d: 24, yaw: 0.3, ahead: 0, sx: 0, sy: 0, alpha: 0.2 },
  low2: { h: 40, d: 24, yaw: -0.2, ahead: 0, sx: 0, sy: 0, alpha: 0.2 },
  depart: { h: 6.5, d: 13, yaw: 0.55, ahead: 3, sx: 0, sy: 0.19, alpha: 1 },
  chaseA: { h: 6.2, d: 12.5, yaw: 0.32, ahead: 4, sx: 0.27, sy: 0.02, alpha: 1 },
  chaseB: { h: 7.4, d: 13.5, yaw: -0.3, ahead: 4, sx: 0.27, sy: 0.02, alpha: 1 },
  side: { h: 3.2, d: 9.5, yaw: -0.82, ahead: 0.5, sx: -0.2, sy: -0.04, alpha: 1 },
  mapN: { h: 84, d: 14, yaw: 0, ahead: 0, sx: 0, sy: 0, alpha: 0.3 },
  mapN2: { h: 70, d: 16, yaw: 0.3, ahead: 0, sx: 0, sy: 0, alpha: 0.26 },
  arrive: { h: 8.5, d: 17, yaw: -0.4, ahead: 3, sx: 0, sy: 0.19, alpha: 1 },
  mapF: { h: 90, d: 14, yaw: 0, ahead: 0, sx: 0, sy: 0, alpha: 0.2 },
};
const NUM = ['h', 'd', 'yaw', 'ahead', 'sx', 'sy', 'alpha'];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

let world = null;
try { world = createWorld(document.getElementById('world')); } catch (e) { root.classList.add('no3d'); console.warn('אין WebGL, ממשיכים בלי העולם', e); }

const specs = beats.map((b) => {
  const cam = CAMS[b.dataset.cam] || CAMS.map;
  return { ...cam, u: +b.dataset.t || 0, night: b.dataset.mode === 'day' ? 0 : 1, freha: b.dataset.mode === 'freha' ? 1 : 0 };
});
if (world) beats.forEach((b, i) => { if (b.dataset.pin) b.dataset.pin === '2' ? world.addPin(specs[i].u, 1.5, 0, 6) : world.addPin(specs[i].u); });

let centers = [], tops = [];
function measure() {
  tops = beats.map((b) => b.getBoundingClientRect().top + window.scrollY);
  centers = beats.map((b, i) => tops[i] + Math.min(b.offsetHeight, window.innerHeight * 1.2) / 2);
}

const eta = document.getElementById('eta');
const route = document.querySelector('.route');
const stamp = document.querySelector('.stamp');
const narrowMq = window.matchMedia('(max-width: 900px) and (max-aspect-ratio: 1/1)'); // כמו ב-site.css
const arriveIdx = beats.findIndex((b) => b.id === 'arrive');

function update() {
  const y = window.scrollY + window.innerHeight / 2;
  let i = 0;
  while (i < centers.length - 2 && y >= centers[i + 1]) i++;
  const f = clamp((y - centers[i]) / (centers[i + 1] - centers[i]), 0, 1);
  const a = specs[i], b = specs[i + 1] || a, e = smooth(f), m = smooth((f - 0.3) / 0.4);
  const narrow = narrowMq.matches;
  const o = { u: lerp(a.u, b.u, f), night: lerp(a.night, b.night, m), freha: lerp(a.freha, b.freha, m) };
  for (const k of NUM) o[k] = lerp(a[k], b[k], e);
  if (narrow) { o.sx = 0; o.sy = o.alpha > 0.5 ? 0.3 : 0; }
  if (world) world.setTarget(o);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
  if (route) route.style.setProperty('--p', p.toFixed(4));
  if (stamp) stamp.style.transform = `rotate(${(window.scrollY * 0.12).toFixed(1)}deg)`;
  const near = f > 0.5 ? i + 1 : i;
  if (eta) eta.textContent = near >= arriveIdx ? 'כבר למטה' : '2 דקות, נודר';
}

let ticking = false;
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
window.addEventListener('resize', () => { measure(); update(); });

// כניסה של התוכן: פעם אחת לכל מסך. מסך גבוה מהטלפון נכנס כשהוא תופס 40% מהחלון
const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.intersectionRatio >= 0.35 || en.intersectionRect.height > window.innerHeight * 0.4) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35] });
beats.forEach((b) => io.observe(b));

// מעבר בין מסכים במקלדת או בשלט מצגות: רווח, חצים, PageDown / PageUp
let tween = null;
function scrollToY(to) {
  if (reduced.matches) { window.scrollTo(0, to); return; }
  const from = window.scrollY, dist = to - from, dur = clamp(Math.abs(dist) * 0.9, 700, 1500), t0 = performance.now();
  cancelAnimationFrame(tween);
  const tick = (now) => {
    const t = clamp(Math.max(0, now - t0) / dur, 0, 1), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo(0, from + dist * e);
    if (t < 1) tween = requestAnimationFrame(tick);
  };
  tween = requestAnimationFrame(tick);
}
function go(dir) {
  const y = window.scrollY;
  const next = dir > 0 ? tops.find((t) => t > y + 8) : [...tops].reverse().find((t) => t < y - 8);
  if (next !== undefined) scrollToY(next);
}
window.addEventListener('keydown', (ev) => {
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const tag = (ev.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (tag === 'a' && (ev.key === ' ' || ev.key === 'Enter')) return;
  const fwd = ['ArrowDown', 'PageDown', 'ArrowLeft'].includes(ev.key) || (ev.key === ' ' && !ev.shiftKey);
  const back = ['ArrowUp', 'PageUp', 'ArrowRight'].includes(ev.key) || (ev.key === ' ' && ev.shiftKey);
  if (fwd || back) { ev.preventDefault(); go(fwd ? 1 : -1); }
});
window.addEventListener('wheel', () => cancelAnimationFrame(tween), { passive: true });
window.addEventListener('touchstart', () => cancelAnimationFrame(tween), { passive: true });
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href^="#"]'); if (!a) return;
  const el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
  ev.preventDefault(); scrollToY(el.getBoundingClientRect().top + window.scrollY);
});

// לואודר: לפי זמן, עם עצירה מובטחת
const bar = document.querySelector('.l-bar i');
const t0 = performance.now(); let loaded = false, done = false;
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
Promise.all([fontsReady, new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })))]).then(() => { loaded = true; });
function finish() {
  if (done) return; done = true;
  measure(); update(); if (world) world.jump();
  root.classList.add('ready');
}
function loadTick(now) {
  const dt = Math.max(0, now - t0), p = 1 - Math.exp(-dt / 500);
  if (bar) bar.style.setProperty('--load', (loaded ? Math.max(p, 0.96) : Math.min(p, 0.9)).toFixed(3));
  if ((loaded && dt > 1100) || dt > 4500) finish(); else requestAnimationFrame(loadTick);
}
if (reduced.matches) { if (world) world.setReduced(true); finish(); } else requestAnimationFrame(loadTick);
setTimeout(finish, 5000);
reduced.addEventListener('change', () => world && world.setReduced(reduced.matches));

measure(); update(); if (world) world.jump();
window.addEventListener('load', () => { measure(); update(); });

// עזרי בדיקה
window.__getars = { world, beats, measure, update, go, snap(i) { measure(); window.scrollTo(0, tops[i] || 0); update(); if (world) world.jump(); beats.forEach((b, k) => k <= i && b.classList.add('in')); root.classList.add('ready'); return beats[i] && beats[i].className; } };
