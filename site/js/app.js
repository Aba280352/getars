// מחבר את הגלילה לעולם: כל מסך (beat) קובע איפה הרכב, איפה המצלמה ואיזה מצב (יום, לילה, GetFreha).
// הדף הוא האפליקציה: בכל מסך יש פעולה אחת (ACTS למטה), והתוצאה שלה היא הבדיחה.
import { createWorld } from './world.js';

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const beats = [...document.querySelectorAll('.beat')];

// מצבי מצלמה. h גובה, d מרחק מאחורי הרכב, yaw סיבוב סביבו, ahead כמה קדימה מסתכלים,
// sx / sy מזיזים את התמונה כדי שהרכב לא יישב מתחת לטקסט, alpha כמה העולם נוכח.
const CAMS = {
  map: { h: 96, d: 16, yaw: 0, ahead: 0, sx: 0, sy: 0, alpha: 0.2 },
  story: { h: 78, d: 20, yaw: 0.25, ahead: 0, sx: 0, sy: 0, alpha: 0.16 },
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
  if (eta) eta.textContent = near >= arriveIdx ? 'כבר למטה' : '2 דקות נודר';
}

let ticking = false;
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
window.addEventListener('resize', () => { measure(); update(); });

// כניסה של התוכן: פעם אחת לכל מסך. מסך גבוה מהטלפון נכנס כשהוא תופס 40% מהחלון
const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.intersectionRatio >= 0.35 || en.intersectionRect.height > window.innerHeight * 0.4) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35] });
beats.forEach((b) => io.observe(b));

// הפעולות. בכל מסך פעולה ראשית אחת: לוחצים בעכבר או באצבע, ובמקלדת ובשלט רווח מבצע אותה לפני שממשיכים למסך הבא.
// כל פונקציה מחזירה "צעד": הוא מבצע את הפעולה ומחזיר true, או מחזיר false אם כבר בוצעה.
const order = { ars: 'מי שפנוי', svc: 'שולחן', pack: 'Premium', car: 'סיאט איביזה' }; // מה שנבחר, מופיע בקבלה
const steps = new Map();
const quote = (t) => `״${t}״`;
const pop = (el) => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
const later = (fn, ms) => setTimeout(fn, reduced.matches ? 0 : ms);
const bind = () => document.querySelectorAll('[data-bind]').forEach((e) => { e.textContent = order[e.dataset.bind]; });
const turnOn = (b) => { b.classList.add('on'); measure(); update(); };
const isOn = (b) => b.classList.contains('on');

const ACTS = {
  // כפתור אחד שחושף את התשובה של הערס
  reveal: (b) => () => { if (isOn(b)) return false; turnOn(b); return true; },

  // 21:30 הופך ל-21:32, ורק אז יש מקום
  swap(b) {
    const time = b.querySelector('.time'); let busy = false;
    return () => {
      if (busy) return false; busy = true;
      later(() => { time.textContent = '21:31'; }, 300);
      later(() => { time.textContent = '21:32'; turnOn(b); }, 700);
      return true;
    };
  },

  // איך מזמינים ערס: לוחצים, וכל הצוות יוצא. בוחרים אחד, והוא נכנס לקבלה
  summon(b) {
    const tiles = [...b.querySelectorAll('.crew button')], crew = b.querySelector('.crew'), out = b.querySelector('.crew-out');
    const name = b.querySelector('.crew-name'), role = b.querySelector('.crew-role');
    tiles.forEach((t) => { t.disabled = true; });
    const pick = (t) => {
      tiles.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
      crew.classList.add('picked'); out.classList.add('picked');
      name.textContent = t.dataset.name; role.textContent = t.dataset.role; pop(out);
      order.ars = t.dataset.nick; bind();
    };
    tiles.forEach((t) => t.addEventListener('click', () => pick(t)));
    return () => { if (isOn(b)) return false; tiles.forEach((t) => { t.disabled = false; }); turnOn(b); return true; };
  },

  // בוחרים בלגן, והערס עונה
  svc(b) {
    const say = b.querySelector('.svc-say'), btns = [...b.querySelectorAll('.svc button')];
    const pick = (t) => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
      say.textContent = quote(t.dataset.say); pop(say);
      order.svc = t.dataset.name; bind(); b.classList.add('on');
    };
    btns.forEach((t) => t.addEventListener('click', () => pick(t)));
    return () => { if (isOn(b)) return false; pick(btns[0]); return true; };
  },

  // בוחרים חבילה
  pack(b) {
    const cards = [...b.querySelectorAll('.pack')], text = b.querySelector('.pack-text');
    const pick = (c) => {
      cards.forEach((x) => { x.classList.toggle('main', x === c); x.setAttribute('aria-pressed', String(x === c)); });
      text.textContent = c.dataset.text; pop(text);
      order.pack = c.dataset.name; order.car = c.dataset.car; bind(); turnOn(b);
    };
    cards.forEach((c) => {
      c.addEventListener('click', () => pick(c));
      c.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); pick(c); } });
    });
    return () => { if (isOn(b)) return false; pick(cards[1]); return true; };
  },

  // "תנדור": גוררים את הכפתור עד הסוף, או לוחצים עליו והוא נוסע לבד
  nador(b) {
    const n = b.querySelector('.nador'), thumb = n.querySelector('.n-thumb');
    let busy = false, sx = null, moved = 0, W = 1;
    const width = () => { W = Math.max(1, n.clientWidth - thumb.offsetWidth - 12); n.style.setProperty('--w', `${W}px`); };
    const auto = () => {
      if (busy) return false; busy = true;
      width(); n.classList.remove('drag'); n.classList.add('auto'); n.style.setProperty('--x', '1');
      later(() => turnOn(b), 950);
      return true;
    };
    const end = (ok) => {
      if (sx === null) return; sx = null; n.classList.remove('drag');
      if (ok && (moved > 0.55 || moved < 0.04)) auto(); else n.style.setProperty('--x', '0');
    };
    n.addEventListener('pointerdown', (ev) => { if (busy) return; sx = ev.clientX; moved = 0; width(); n.classList.add('drag'); try { n.setPointerCapture(ev.pointerId); } catch (e) { /* אין לכידה, ממשיכים */ } });
    n.addEventListener('pointermove', (ev) => { if (sx === null) return; moved = clamp((sx - ev.clientX) / W, 0, 1); n.style.setProperty('--x', moved.toFixed(3)); });
    n.addEventListener('pointerup', () => end(true));
    n.addEventListener('pointercancel', () => end(false));
    n.addEventListener('click', (ev) => { if (ev.detail === 0) auto(); }); // מקלדת
    return auto;
  },

  // מנסים לבטל. הוא לא מקבל את זה
  cancel(b) {
    const say = b.querySelector('.cancel-say'), lines = say.dataset.lines.split('|'); let k = 0;
    const show = (t) => { say.textContent = quote(t); pop(say); turnOn(b); };
    const no = () => { show(lines[Math.min(k, lines.length - 1)]); k++; };
    b.querySelector('[data-no]').addEventListener('click', no);
    b.querySelector('[data-ok]').addEventListener('click', () => show(say.dataset.ok));
    return () => { if (isOn(b)) return false; no(); return true; };
  },

  // המתמקח מוריד את שני המיליון לאלפיים
  money(b) {
    const num = b.querySelector('.money span'); let busy = false;
    return () => {
      if (busy) return false; busy = true;
      const D = reduced.matches ? 0 : 1700, t0 = performance.now();
      const tick = (now) => {
        const t = D ? clamp((now - t0) / D, 0, 1) : 1, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        num.textContent = Math.round(2000000 * Math.pow(0.001, e)).toLocaleString('en-US');
        if (t < 1) requestAnimationFrame(tick); else turnOn(b);
      };
      requestAnimationFrame(tick);
      return true;
    };
  },

  // מדרגים. כל דירוג הופך לחמש
  rate(b) {
    const stars = [...b.querySelectorAll('.rate-in button')], say = b.querySelector('.rate-say'); let busy = false;
    const set = (n) => stars.forEach((s, i) => s.classList.toggle('lit', i < n));
    const pick = (n) => {
      if (busy) return false; busy = true; set(n);
      if (n >= 5) { say.textContent = quote(say.dataset.five); turnOn(b); return true; }
      let k = n;
      const up = () => { k++; set(k); if (k < 5) later(up, 200); else later(() => turnOn(b), 250); };
      later(up, 650);
      return true;
    };
    stars.forEach((s, i) => s.addEventListener('click', () => pick(i + 1)));
    return () => pick(2);
  },
};
beats.forEach((b) => {
  const make = ACTS[b.dataset.act]; if (!make) return;
  const step = make(b); steps.set(b, step);
  const d = b.querySelector('[data-do]'); if (d) d.addEventListener('click', step);
});

// מעבר בין מסכים במקלדת או בשלט מצגות: רווח, חצים, PageDown / PageUp.
// קדימה: קודם הפעולה של המסך שמולנו, ורק אחריה המסך הבא.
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
// מוזיקה: הנגן הרשמי של ספוטיפיי נטען רק בלחיצה. הוא מציץ מתחת לכפתור עד שהשיר מתחיל, ואז נעלם והשיר ממשיך
let djToggle = null;
const dj = document.querySelector('.dj');
if (dj) {
  const btn = dj.querySelector('.dj-btn'), dock = dj.querySelector('.dj-dock');
  let ctl = null, started = false, playing = false, hideT = 0;
  const show = (on) => { clearTimeout(hideT); dock.classList.toggle('open', on); dock.inert = !on; };
  const fail = () => { started = false; btn.classList.remove('wait'); show(false); };
  const load = () => {
    started = true; btn.classList.add('wait'); show(true);
    window.onSpotifyIframeApiReady = (api) => {
      api.createController(dock.firstElementChild, { uri: 'spotify:track:' + btn.dataset.track, width: '100%', height: 80 }, (c) => {
        ctl = c;
        c.addListener('ready', () => { btn.classList.remove('wait'); c.play(); });
        c.addListener('playback_update', (e) => {
          const now = !e.data.isPaused;
          if (now === playing) return;
          playing = now; btn.classList.toggle('on', playing); btn.setAttribute('aria-pressed', String(playing));
          // השיר התחיל: הנגן נעלם אחרי רגע, והמקלדת חוזרת לדף
          if (playing) hideT = setTimeout(() => { show(false); window.focus(); }, 2600);
        });
      });
    };
    const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; s.onerror = fail;
    document.head.appendChild(s);
  };
  djToggle = () => { if (!started) load(); else if (ctl) ctl.togglePlay(); };
  btn.addEventListener('click', djToggle);
}

function current() {
  const y = window.scrollY + window.innerHeight * 0.5; let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i++;
  return i;
}
function stepHere() { const s = steps.get(beats[current()]); return s ? s() === true : false; }
window.addEventListener('keydown', (ev) => {
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const tag = (ev.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (ev.code === 'KeyM' && djToggle) { djToggle(); return; }
  if ((tag === 'a' || tag === 'button') && (ev.key === ' ' || ev.key === 'Enter')) return;
  const fwd = ['ArrowDown', 'PageDown', 'ArrowLeft'].includes(ev.key) || (ev.key === ' ' && !ev.shiftKey);
  const back = ['ArrowUp', 'PageUp', 'ArrowRight'].includes(ev.key) || (ev.key === ' ' && ev.shiftKey);
  if (fwd) { ev.preventDefault(); if (!stepHere()) go(1); } else if (back) { ev.preventDefault(); go(-1); }
});
window.addEventListener('wheel', () => cancelAnimationFrame(tween), { passive: true });
window.addEventListener('touchstart', () => cancelAnimationFrame(tween), { passive: true });
document.addEventListener('click', (ev) => {
  // אחרי לחיצה בעכבר הפוקוס יורד מהכפתור, כדי שרווח ימשיך להתקדם ולא ילחץ עליו שוב
  if (ev.detail > 0) { const t = ev.target.closest('button,[role="button"]'); if (t) t.blur(); }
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
window.__getars = {
  world, beats, measure, update, go, stepHere,
  act(i) { const s = steps.get(beats[i]); return s ? s() : null; },
  snap(i) { measure(); window.scrollTo(0, tops[i] || 0); update(); if (world) world.jump(); beats.forEach((b, k) => k <= i && b.classList.add('in')); root.classList.add('ready'); return beats[i] && beats[i].className; },
};
