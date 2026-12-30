// GetArs: האפליקציה. כל מסך (data-view) הוא צעד, ו-primary() הוא "הצעד הבא": זה מה שרווח עושה כשמציגים מהמחשב.
// במסך רחב הטלפון באמצע, ומשני הצדדים cue (כותרת ענקית) ו-shout (הערס והמשפט שלו). בטלפון אמיתי רואים רק את האפליקציה.
import { createWorld } from './world.js';

const root = document.documentElement;
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const D = JSON.parse($('#data').textContent), N = D.team.length;
const stage = $('#app'), screen = $('.screen');
const wide = { matches: !matchMedia('(max-width: 600px) and (max-aspect-ratio: 1/1)').matches }; // ההפך מהטלפון ב-site.css
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const q = (s) => `״${s}״`;
const LIVE = 'https://aba280352.github.io/getars/site/';

// העולם שמאחורי הטלפון (רק במסך רחב). h גובה, d מרחק, yaw סיבוב, ahead כמה קדימה מסתכלים, alpha כמה העולם נוכח
const CAMS = {
  map: { h: 96, d: 16, yaw: 0, ahead: 0, sx: 0, sy: 0, alpha: 0.22 },
  low: { h: 52, d: 24, yaw: 0.3, ahead: 0, sx: 0, sy: 0, alpha: 0.22 },
  low2: { h: 40, d: 24, yaw: -0.2, ahead: 0, sx: 0, sy: 0, alpha: 0.22 },
  depart: { h: 6.5, d: 13, yaw: 0.55, ahead: 3, sx: 0, sy: 0.1, alpha: 0.5 },
  chase: { h: 6.2, d: 12.5, yaw: 0.32, ahead: 4, sx: 0, sy: 0.06, alpha: 0.5 },
  arrive: { h: 8.5, d: 17, yaw: -0.4, ahead: 3, sx: 0, sy: 0.1, alpha: 0.5 },
  mapN: { h: 84, d: 14, yaw: 0, ahead: 0, sx: 0, sy: 0, alpha: 0.3 },
  mapF: { h: 90, d: 14, yaw: 0, ahead: 0, sx: 0, sy: 0, alpha: 0.25 },
};
// לכל צעד: מצלמה, מקום הרכב במסלול (0 עד 1), לילה, GetFreha
const SCENE = { splash: ['map', 0, 0, 0], home: ['low', 0, 0, 0], ask: ['low2', 0, 0, 0], search: ['low2', 0, 0, 0], pick: ['map', 0, 0, 0], pack: ['low2', 0, 0, 0], confirm: ['depart', 0.035, 0, 0], ride: ['chase', 0.07, 0, 0], arrive: ['arrive', 1, 0, 0], receipt: ['map', 1, 0, 0], invest: ['mapN', 0.76, 1, 0], freha: ['mapF', 1, 1, 1], team: ['map', 0, 0, 0], news: ['low2', 0, 0, 0], story: ['low', 0, 0, 0], orders: ['low2', 0, 0, 0], account: ['low', 0, 0, 0] };
let world = null;
if (wide.matches) { try { world = createWorld($('#world')); } catch (e) { root.classList.add('no3d'); console.warn('אין WebGL, ממשיכים בלי העולם', e); } } else root.classList.add('no3d');
function scene(step) { const s = SCENE[step]; if (world && s) world.setTarget({ ...CAMS[s[0]], u: s[1], night: s[2], freha: s[3] }); }

// מצב ההזמנה
const st = { step: 'splash', ret: 'home', sub: 0, svc: null, ans: [], news: null, story: 0, ars: 0, cur: null, pack: 1, stars: 0, tip: null, time: '', prog: 0, live: null, pre: false, viaAcc: false };
const ROOT = ['home', 'news', 'team', 'orders', 'account'];
let timers = [], busy = false;
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const ars = () => D.team[st.ars];
const price = () => st.deal ?? +D.packs[st.pack].price; // deal: מחיר שנסגר בהתמקחות על ביטול

// הצדדים של המקרן
const cueEl = $('.cue'), shoutEl = $('.shout'), sh = { say: '', ars: null, pic: null };
function swap(el, fn) { el.classList.add('swap'); clearTimeout(el._t); el._t = setTimeout(() => { fn(); el.classList.remove('swap'); }, 240); }
// בלי מילה לבד בשורה: הכותרת מתכווצת קצת עד שבכל שורה יש לפחות שתי מילים
function lonely(el) {
  const rows = [], r = document.createRange(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) for (const m of n.data.matchAll(/\S+/g)) {
    r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(), y = b.top + b.height / 2;
    const row = rows.find((q) => Math.abs(q.y - y) < b.height * 0.45); if (row) row.c++; else rows.push({ y, c: 1 });
  }
  return rows.length > 1 && rows.some((q) => q.c === 1);
}
function fitCue() {
  const el = $('.cue-h'); el.style.fontSize = ''; if (!el.offsetWidth || $('mark', el)) return;
  const base = parseFloat(getComputedStyle(el).fontSize);
  for (let k = 1; k >= 0.6; k -= 0.04) { el.style.fontSize = k === 1 ? '' : base * k + 'px'; if (!lonely(el)) return; }
  el.style.fontSize = '';
}
window.addEventListener('resize', fitCue);
if (document.fonts) document.fonts.ready.then(fitCue);
function cue(k, h, s = '') { swap(cueEl, () => { $('.cue-k').textContent = k; $('.cue-h').innerHTML = h; cueEl.classList.toggle('long', $('.cue-h').textContent.length > 34); $('.cue-s').textContent = s; fitCue(); }); }
// תמונה מתחלפת רק כשהחדשה מוכנה. בלי זה, ברשת איטית נשארת לרגע התמונה של הכתבה הקודמת
function setPic(el, src) {
  if (el.getAttribute('src') === src) return;
  el.style.opacity = 0; el.src = src;
  const ok = () => { if (el.getAttribute('src') === src) el.style.opacity = ''; };
  el.decode().then(ok, () => { if (el.complete) ok(); else el.addEventListener('load', ok, { once: true }); });
}
function shout(o) {
  Object.assign(sh, o);
  swap(shoutEl, () => {
    const w = sh.ars == null ? null : D.team[sh.ars], ph = $('.sh-ph'), src = sh.pic || (w && 'img/' + w.photo);
    ph.classList.toggle('on', !!src); if (src) setPic($('img', ph), src);
    $('.sh-n').textContent = w ? `${w.n} ${w.nick}` : '';
    $('.sh-say').textContent = sh.say;
  });
}
const clock = (t) => { $('#clock').textContent = t; };

// "שולחן · זוג": הקטלה והתשובה לשאלה עליה. הזמנה מכתבה: "להציל את ספיר"
const svcText = (s, a, n) => { if (D.news[n]) return D.news[n].job; const v = D.services[s]; return v ? v[0] + (a && v[4][a[0]] ? ' · ' + v[4][a[0]] : '') : ''; };
// שדות שמתמלאים מההזמנה
function bind() {
  const w = ars(), p = D.packs[st.pack], tip = st.tip || 0;
  const v = {
    svc: svcText(st.svc, st.ans, st.news), mood: D.mood[1][st.ans[1]] || '', ars: `${w.n} ${w.nick}`, pack: `${p.name} · ${p.price} ₪`, car: p.car,
    onway: w.f ? 'היא בדרך.' : 'הוא בדרך.', down: w.f ? 'היא כבר למטה.' : 'הוא כבר למטה.', time: st.time,
    tip: tip ? `${tip} ₪` : 'בלי', total: `${(price() + tip).toFixed(2)} ₪`,
  };
  $$('[data-bind]').forEach((e) => { e.textContent = v[e.dataset.bind]; });
  $('[data-mood]').hidden = !v.mood;
  $$('[data-bind-src]').forEach((e) => { e.src = 'img/' + w.photo; });
}

// מעבר בין מסכים
const views = $$('[data-view]'), tabs = $$('[data-tab]');
// לכל עומק יש רשומה בהיסטוריה של הדפדפן, כדי שכפתור "חזרה" של הטלפון יחזור מסך אחד ולא יסגור את האפליקציה
const LEVEL = { splash: 0, home: 0, news: 1, story: 2, team: 1, orders: 1, account: 1, ask: 1, search: 1, pick: 1, pack: 2, confirm: 3, ride: 1, chat: 2, arrive: 1, receipt: 1, invest: 2, freha: 3 };
let depth = (history.state && history.state.d) || 0, moving = false; // אחרי רענון הרשומות הישנות עדיין שם
function syncHistory() {
  if (moving) return;
  const want = LEVEL[st.step] + (st.step === 'pick' && st.news != null ? 2 : 0) + (st.pre ? ({ pick: 1, home: 3, ask: 3 }[st.step] || 0) : 0) - (st.step === 'freha' && st.viaAcc ? 1 : 0);
  if (want < depth) { moving = true; history.go(want - depth); return; }
  while (depth < want) history.pushState({ d: ++depth }, '');
}
window.addEventListener('popstate', (ev) => {
  depth = (ev.state && ev.state.d) || 0;
  if (moving) moving = false; else if (st.pre || (st.step !== 'home' && st.step !== 'splash')) uiBack();
  syncHistory();
});
function go(step, resume = false) {
  const prev = st.step;
  // יצאו מהנסיעה ללשונית אחרת: ההזמנה נשמרת, ובבית מופיעה שורה שמחזירה אליה
  if (!gone && ['ride', 'chat', 'arrive'].includes(prev) && ROOT.includes(step)) st.live = { step: prev === 'chat' ? 'ride' : prev, sub: prev === 'chat' ? st.retSub : st.sub, progT, oid: st.oid, deal: st.deal, ars: st.ars, svc: st.svc, ans: st.ans, news: st.news, pack: st.pack, time: st.time, stars: st.stars, tip: st.tip, prog: st.prog, chatted: st.chatted };
  gone = false; if (['pick', 'pack', 'confirm'].includes(step)) st.deal = null;
  if (prev === 'account') st.viaAcc = true; else if (prev === 'receipt') st.viaAcc = false;
  clearTimers(); closeNote(); closeDialog();
  if (step === 'chat' && prev !== step) { st.ret = prev; st.retSub = st.sub; } // צ'אט נפתח מעל המסך, וחוזרים לאותה נקודה
  st.step = step; st.sub = resume ? st.retSub || 0 : 0;
  stage.dataset.step = step;
  views.forEach((v) => { const on = v.dataset.view === step; v.classList.toggle('on', on); v.inert = !on; });
  const pre = st.pre && ['home', 'pick', 'ask'].includes(step); // הערס נבחר מהרשימה, ועוד חסרה קטלה
  const tab = pre ? 'team' : step === 'story' || (step === 'pick' && st.news != null) ? 'news' : ROOT.includes(step) ? step : step === 'invest' || step === 'freha' ? 'account' : 'home';
  tabs.forEach((b) => { if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  stage.classList.toggle('root', step === 'home' && !pre); stage.classList.toggle('live', !!st.live);
  if (step !== 'chat') root.dataset.mode = step === 'invest' ? 'night' : step === 'freha' ? 'freha' : 'day';
  scene(step);
  bind();
  if (ENTER[step]) ENTER[step](resume);
  fitMap();
  syncHistory();
}
// מעבר שקורה לבד: רווח שנלחץ באותו רגע לא מדלג על המסך החדש
let quietTill = 0;
const auto = (step) => { go(step); quietTill = performance.now() + 900; };

// המפה
const pins = $$('.mp'), route = $('#route');
function setCur(i) {
  st.cur = i; pins.forEach((p, k) => p.classList.toggle('cur', k === i));
  if (i == null) return;
  const w = D.team[i];
  $('.count b').textContent = w.n; $('[data-order]').textContent = w.f ? 'תזמין אותה' : 'תזמין אותו';
  if (st.step === 'pick') { lineup(); cue(`${w.n} מתוך ${N}`, 'תבחר ערס.', w.more || ''); shout({ ars: i, pic: null, say: q(w.say) }); }
}
// במסך בחירת הערס כל העשרה מסתדרים בשורה מעל הכרטיסים, והנבחר יורד מהשורה
// המפה נחתכת בצדדים לפי גובה המסך, אז השורה מחושבת לפי מה שנראה בפועל
const mapSvg = $('.map svg');
// המגירה מכסה חלק מהמפה, אז המפה זזה ומתכווצת כך שכל הסיכות נשארות גלויות מעליה
function fitMap() {
  const v = $(`[data-view="${st.step}"]`);
  if (!v || !v.classList.contains('sheet') || st.step === 'pick') { mapSvg.style.transition = 'none'; mapSvg.style.transform = ''; return; }
  const W = screen.clientWidth, k = Math.max(W / 360, (screen.clientHeight * 0.66) / 440), w = ars(), flow = !['home', 'ask', 'search'].includes(st.step);
  const y0 = flow ? Math.min(w.y, D.me.y) - 28 : 100, y1 = flow ? Math.max(w.y, D.me.y) + 28 : 314;
  const top = $('.app-top').offsetTop + $('.app-top').offsetHeight, bottom = v.offsetTop - 4;
  const z = clamp((bottom - top) / ((y1 - y0) * k), 0.4, 1), ty = Math.min(0, bottom - y1 * k * z);
  mapSvg.style.transition = ''; mapSvg.style.transform = `translateY(${ty.toFixed(1)}px) scale(${z.toFixed(3)})`;
}
window.addEventListener('resize', () => { fitMap(); if (st.step === 'pick') lineup(); });
function lineup() {
  const m = mapSvg.getScreenCTM(), s = screen.getBoundingClientRect(), top = s.top + $('[data-view="pick"]').offsetTop; // offsetTop ולא המיקום בפועל: המגירה עוד מחליקה פנימה
  if (!m || !m.a) return;
  const lo = (s.left - m.e) / m.a + 26, hi = (s.right - m.e) / m.a - 26, y = (top - m.f) / m.d, gap = (hi - lo) / (N - 1);
  pins.forEach((p, k) => { p.style.setProperty('--x', clamp(hi - k * gap, lo + 8, hi - 8) + 'px'); p.style.setProperty('--y', (k === st.cur ? y - 30 : y - 66) + 'px'); });
}
function resetMap() { pins.forEach((p, k) => { p.style.setProperty('--x', D.team[k].x + 'px'); p.style.setProperty('--y', D.team[k].y + 'px'); }); route.setAttribute('d', 'M0 0'); route.style.strokeDasharray = ''; }
let routeLen = 0, progT = 0, raf = 0, last = 0, arriving = false;
function buildRoute() {
  const w = ars(), mx = D.me.x, my = D.me.y, mid = Math.abs(w.x - mx) < 30 ? w.x + 68 : mx > w.x ? 112 : 250;
  route.setAttribute('d', `M${w.x} ${w.y}H${mid}V${my}H${mx + (mid > mx ? 14 : -14)}`);
  routeLen = route.getTotalLength();
}
function placeCar() {
  if (!routeLen) return;
  const pt = route.getPointAtLength(routeLen * st.prog), pin = pins[st.ars];
  pin.style.setProperty('--x', pt.x + 'px'); pin.style.setProperty('--y', pt.y + 'px');
  route.style.strokeDasharray = `0 ${routeLen * st.prog} ${routeLen}`;
  if (world) world.setTarget({ u: 0.07 + st.prog * 0.9 });
}
function rideTick(now) {
  if (st.step !== 'ride' && st.step !== 'chat') { raf = 0; return; }
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
  if (st.prog < progT) { st.prog = Math.min(progT, st.prog + 0.15 * dt); placeCar(); }
  if (st.prog >= 0.999 && st.step === 'ride' && st.sub !== 4 && !arriving) { arriving = true; later(() => auto('arrive'), 800); }
  raf = requestAnimationFrame(rideTick);
}
const rideFree = () => { closeNote(); st.sub = 3; progT = 0.62; later(() => { progT = 1; }, 9000); rideCue(); };
const rideCue = () => cue('ההזמנה התקבלה', ars().f ? 'היא בדרך.' : 'הוא בדרך.', '2 דקות נודר');

// התראות
let noteOn = null;
function showNote(id) {
  const n = $(`[data-note="${id}"]`); noteOn = n; st.sub = 1;
  $('[data-answer]', n).hidden = false; $('[data-reply]', n).hidden = true;
  n.classList.add('on'); n.inert = false;
  cue('עיכובים בדרך', $('h3', n).innerHTML, $('.sub', n).textContent);
  // לא לחצו? 10 שניות אחרי תחילת החיפוש נמצא ערס לבד: 1.6 עד ההתראה, 5.6 לקרוא אותה, 2.8 לתשובה
  if (id === 'cut') later(() => { if (st.sub !== 1) return; answer(); quietTill = performance.now() + 900; }, 5600);
}
function answer() {
  if (!noteOn || st.sub !== 1) return;
  const r = $('[data-reply]', noteOn); $('[data-answer]', noteOn).hidden = true; r.hidden = false; st.sub = 2;
  shout({ say: r.textContent });
  if (st.step === 'search') later(() => auto('pick'), 2800); else later(rideFree, 2800);
}
function closeNote() { $$('.note').forEach((n) => { n.classList.remove('on'); n.inert = true; }); noteOn = null; }

// ביטול: הוא לא מסכים
const dialog = $('.dialog'), cancelSay = $('.cancel-say'); let cancelIdx = -1, cx = null, gone = false;
const priceOf = (o) => o.d ?? +D.packs[o.p].price;
// הביטול עובד רק בלחיצה החמישית. עד אז הערס מתמקח והמחיר יורד, ואפשר לסגור איתו על המחיר החדש
function openCancel(t) {
  const o = loadOrders().find((x) => x.t === t) || { a: st.ars, p: st.pack, d: st.deal };
  clearTimers(); arriving = false; closeNote(); cancelIdx = -1; st.sub = 4;
  cx = { t, a: o.a, full: +D.packs[o.p].price, now: priceOf(o), was: priceOf(o), ride: st.step === 'ride', done: false };
  $('.cx-h img').src = 'img/' + D.team[o.a].photo; cancelSay.textContent = ''; renderCancel();
  dialog.classList.add('on'); dialog.inert = false; cue('ביטול הזמנה', 'רוצה <mark>לבטל?</mark>'); shout({ ars: cx.a, pic: null, say: '' });
}
function renderCancel() {
  const n = cancelIdx + 1, less = cx.now < cx.full;
  $('.cx-price b').textContent = cx.now.toFixed(2) + ' ₪'; $('.cx-price s').textContent = less ? cx.full.toFixed(2) : '';
  $('.cx-n p').textContent = n ? `ניסיון ${n} מתוך ${D.cancel.length}` : 'לחיצה אחת וזה מבוטל. נודר.';
  $$('.cx-n i').forEach((e, i) => e.classList.toggle('on', i < n));
  dialog.style.setProperty('--n', n); dialog.classList.toggle('done', cx.done);
  $('[data-ok]', dialog).textContent = less ? 'סגור שיבוא' : 'עזוב שיבוא';
}
function closeDialog() { dialog.classList.remove('on'); dialog.inert = true; cx = null; }
function cancelNo() {
  if (!cx || cx.done) return;
  cancelIdx++; const n = cancelIdx + 1, last = n >= D.cancel.length;
  cx.now = last ? cx.was : Math.min(cx.now, +[cx.full, cx.full - 10, cx.full / 2, 0][cancelIdx].toFixed(2)); cx.done = last;
  cancelSay.textContent = q(D.cancel[cancelIdx]); renderCancel(); shout({ say: cancelSay.textContent });
  if (!last) return cue(`ניסיון ${n} מתוך ${D.cancel.length}`, `${cx.now.toFixed(2)} ₪`);
  cue('ביטול הזמנה', 'בוטל.'); patchOrder(cx.t, { x: 1 });
  if (cx.ride) gone = true; else if (st.live && st.live.oid === cx.t) { st.live = null; stage.classList.remove('live'); }
  later(() => go('orders'), 2600);
}
function cancelOk() {
  if (!cx || cx.done) return;
  if (!cx.ride && cancelIdx < 0) { closeDialog(); return go('orders'); }
  cx.done = true; $$('button', dialog).forEach((b) => b.blur()); cancelSay.textContent = q(D.cancelOk); shout({ say: cancelSay.textContent });
  if (cx.now < cx.was) { patchOrder(cx.t, { d: cx.now }); if (cx.ride) st.deal = cx.now; else if (st.live && st.live.oid === cx.t) st.live.deal = cx.now; bind(); }
  const ride = cx.ride; later(() => { if (!ride) return go('orders'); closeDialog(); st.sub = 5; progT = 1; rideCue(); }, 1500);
}

// השורה בבית: הזמנה פעילה, ערס שנבחר מהרשימה, או "שוב" על ההזמנה האחרונה
const now = $('[data-now]');
function renderNow() {
  const last = loadOrders().find((o) => D.team[o.a] && D.packs[o.p] && D.services[o.s]);
  let i = null, title = '', sub = '';
  if (st.pre) { i = st.ars; title = `${D.team[i].n} ${D.team[i].nick}`; sub = 'תבחר קטלה'; now.dataset.now = 'pre'; }
  else if (st.live) { i = st.live.ars; const f = D.team[i].f, a = st.live.step === 'arrive'; title = a ? (f ? 'היא כבר למטה.' : 'הוא כבר למטה.') : f ? 'היא בדרך.' : 'הוא בדרך.'; sub = '2 דקות נודר'; now.dataset.now = 'live'; }
  else if (last) { i = last.a; title = `שוב ${D.team[i].nick}?`; sub = `${svcText(last.s, null, last.n)} · ${D.packs[last.p].name}`; now.dataset.now = 'again'; }
  now.hidden = i == null; if (i == null) return;
  $('img', now).src = 'img/' + D.team[i].photo; $('b', now).textContent = title; $('i', now).textContent = sub;
}
function tapNow() {
  if (st.pre) return go('pick');
  if (st.live) return resumeLive();
  return again(loadOrders().find((x) => D.team[x.a] && D.packs[x.p] && D.services[x.s]));
}
function again(o) {
  if (!o) return null;
  st.pre = false; st.ars = o.a; st.svc = o.s; st.ans = o.q || []; st.news = o.n ?? null; st.pack = o.p; return go('confirm');
}
function resumeLive() {
  const L = st.live; st.live = null; Object.assign(st, L); // step נקבע שוב ב-go
  st.step = 'home';
  if (L.step === 'ride') { st.retSub = L.sub === 5 ? 5 : 3; progT = L.sub === 5 ? 1 : Math.max(0.62, L.progT); resetMap(); buildRoute(); placeCar(); } else { st.retSub = 0; progT = 1; buildRoute(); }
  go(L.step, true);
}
const newOrder = () => { st.pre = false; go('home'); };
const afterSvc = () => (st.pre ? go('pack') : go('search'));

// כרטיסי הערסים
const cardsEl = $('.cards'), cards = $$('.card'); let scT = 0;
function toCard(i, smooth = true) {
  i = clamp(i, 0, N - 1);
  const c = cardsEl.getBoundingClientRect(), r = cards[i].getBoundingClientRect();
  // scrollTo ולא scrollBy: בתזוזה של פחות מפיקסל scrollBy נצמד לכרטיס השכן
  cardsEl.scrollTo({ left: cardsEl.scrollLeft + r.left + r.width / 2 - (c.left + c.width / 2), behavior: smooth && !reduced.matches ? 'smooth' : 'instant' });
  if (i !== st.cur) setCur(i);
}
cardsEl.addEventListener('scroll', () => {
  clearTimeout(scT);
  scT = setTimeout(() => {
    if (st.step !== 'pick') return;
    const c = cardsEl.getBoundingClientRect(), mid = c.left + c.width / 2; let best = 0, bd = 1e9;
    cards.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
    if (best !== st.cur) setCur(best);
  }, 110);
}, { passive: true });

function pickSvc(i) {
  st.svc = i; st.ans = []; st.news = null; $$('[data-svc]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  clearTimers(); later(() => { go('ask'); quietTill = performance.now() + 500; }, 320);
}

// אחרי הקטלה: מה הערס עושה, ושתי שאלות. st.sub הוא מספר השאלה, ו-2 אומר שענו על שתיהן
const opts = $$('[data-opt]'), askQ = $('.ask-q'); let askLock = false;
function renderAsk() {
  const s = D.services[st.svc], [text, list] = st.sub ? D.mood : [s[3], s[4]];
  askLock = false; $('.ask-k').textContent = `${s[0]} · שאלה ${st.sub + 1} מתוך 2`;
  $('.ask-h h2').textContent = s[2]; $('.ask-h use').setAttribute('href', '#i' + (st.svc + 1));
  askQ.textContent = text; opts.forEach((b, k) => { b.textContent = list[k]; b.setAttribute('aria-pressed', String(st.ans[st.sub] === k)); });
  cue(s[0], s[2], text); shout({ say: q(text), ars: st.pre ? st.ars : null, pic: null }); fitMap();
}
function pickOpt(k) {
  if (askLock) return;
  askLock = true; st.ans[st.sub] = k; opts.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
  if (st.sub === 0) { later(() => { st.sub = 1; renderAsk(); }, 420); return; }
  st.sub = 2; const say = q(D.services[st.svc][1]); askQ.textContent = say; shout({ say }); bind();
  later(() => { afterSvc(); quietTill = performance.now() + 900; }, 1500);
}
function pickPack(i) {
  st.pack = i; $$('[data-pack]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  $('.pack-text').textContent = D.packs[i].text; bind();
  if (st.step === 'pack') cue('חבילות ומחירים', 'תבחר חבילה.', D.packs[i].text);
}

// "תנדור": גוררים מימין לשמאל, או לוחצים
const nador = $('.nador'); let nx = null, nw = 1, nmoved = 0, ndone = false, ndrag = false;
function nadorDone() { if (ndone) return; ndone = true; st.live = null; st.chatted = false; chatN = 0; msgs.textContent = ''; nador.style.setProperty('--x', 1); saveOrder(); setTimeout(() => { if (st.step === 'confirm') go('ride'); }, 700); }
nador.addEventListener('pointerdown', (ev) => { if (ndone) return; nx = ev.clientX; nmoved = 0; ndrag = false; nw = nador.offsetWidth * 0.8; nador.classList.add('drag'); try { nador.setPointerCapture(ev.pointerId); } catch (e) { /* אין לכידה */ } });
nador.addEventListener('pointermove', (ev) => { if (nx === null || ndone) return; nmoved = clamp((nx - ev.clientX) / nw, 0, 1); if (nmoved > 0.04) ndrag = true; nador.style.setProperty('--x', nmoved.toFixed(3)); });
const nadorEnd = () => { if (nx === null) return; nx = null; nador.classList.remove('drag'); if (ndone) return; if (nmoved > 0.55) nadorDone(); else nador.style.setProperty('--x', 0); };
nador.addEventListener('pointerup', nadorEnd); nador.addEventListener('pointercancel', nadorEnd);
nador.addEventListener('click', () => { if (!ndrag) nadorDone(); });

// ההזמנות שלי: נשמרות בטלפון בלבד
const KEY = 'getars.orders';
const loadOrders = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
function saveOrder() {
  const d = new Date(); st.oid = d.getTime(); st.deal = null; st.time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  try { localStorage.setItem(KEY, JSON.stringify([{ t: d.getTime(), a: st.ars, s: st.svc, q: st.ans, n: st.news, p: st.pack }, ...loadOrders()].slice(0, 30))); } catch (e) { /* אחסון חסום */ }
}
function patchOrder(t, v) { try { localStorage.setItem(KEY, JSON.stringify(loadOrders().map((o) => (o.t === t ? { ...o, ...v } : o)))); } catch (e) { /* אחסון חסום */ } }
function renderOrders() {
  const ol = $('.orders'); ol.textContent = '';
  loadOrders().forEach((o) => {
    const w = D.team[o.a], p = D.packs[o.p], s = D.services[o.s]; if (!w || !p || !s) return;
    const d = new Date(o.t), li = document.createElement('li');
    const pic = document.createElement('img'); pic.src = 'img/' + w.photo; pic.alt = ''; li.append(pic);
    const add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; li.append(e); };
    add('b', `${w.n} ${w.nick}`); add('i', `${priceOf(o).toFixed(2)} ₪`);
    add('span', `${svcText(o.s, o.q, o.n)} · ${p.name} · ${d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    add('em', o.x ? (w.f ? 'בוטל. היא נעלבה.' : 'בוטל. הוא נעלב.') : 'בדרך. 2 דקות נודר'); li.classList.toggle('off', !!o.x);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn line'; b.dataset[o.x ? 'again' : 'void'] = o.t;
    b.textContent = o.x ? (w.f ? 'תחזיר אותה' : 'תחזיר אותו') : 'בטל'; b.setAttribute('aria-label', `${b.textContent}: ${w.nick}`); li.append(b);
    ol.append(li);
  });
}

// צ'אט
const msgs = $('.msgs'); let anyIdx = 0, chatN = 0;
function push(cls, text) { const li = document.createElement('li'); li.className = cls; li.textContent = text; msgs.append(li); msgs.scrollTop = msgs.scrollHeight; }
function sendMsg(text, reply) {
  text = text.trim(); if (!text) return;
  push('me', text);
  const r = q(reply || D.chat.any[anyIdx++ % D.chat.any.length]);
  setTimeout(() => { push('him', r); shout({ say: r }); }, 900);
}
$('.chat-in').addEventListener('submit', (ev) => { ev.preventDefault(); const f = ev.currentTarget.m; sendMsg(f.value); f.value = ''; });

// דירוג וטיפ
function rate(n) {
  st.stars = 5; $$('[data-star]').forEach((b) => b.classList.add('lit'));
  const say = q(n === 5 ? D.rateFive : D.rateFix); $('.rate-say').textContent = say; shout({ say });
  $('.tipbox').hidden = false; $('[data-go="receipt"]').hidden = false;
}
function tip(i) {
  const [v, say] = D.tips[i]; $('.tip-say').textContent = q(say); shout({ say: q(say) });
  const press = (k) => $$('[data-tip]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
  if (v === '0') { st.tip = +D.tips[1][0]; press(i); setTimeout(() => press(1), 900); } else { st.tip = +v; press(i); }
  bind();
}

// המשקיעים
function bargain() {
  if (st.sub !== 0) return; st.sub = 1;
  $('[data-bargain]').hidden = true; $('.v-invest .lead').hidden = true;
  const m = $('.money span'), t0 = performance.now();
  const f = (now) => {
    const p = clamp((now - t0) / 1700, 0, 1), txt = Math.round(2000000 - 1998000 * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
    if (st.sub !== 1) return; // כבר עברו להצעה הנגדית
    m.textContent = txt; $('.cue-h').innerHTML = `<span dir="ltr">${txt} ₪</span>`;
    if (p < 1 && st.step === 'invest') requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  later(() => { $('.inv-say').hidden = false; shout({ ars: 3, pic: null, say: $('.inv-say').textContent }); }, 1500);
  later(offer, 4200);
}
function offer() {
  if (st.sub >= 2) return; clearTimers(); st.sub = 2; $('.money span').textContent = '2,000';
  $('.inv-say').hidden = false; $('.offer').hidden = false; $('.inv-next').hidden = false;
  cue('הצעה נגדית · 04 המתמקח', q('וגם את הפאוץ\'.')); shout({ ars: 3, pic: 'img/pouch.webp', say: '' });
}

// הצד של המקרן במסכי התפריט: ברשימה הערסים מתחלפים לאט, ובשאר מופיע האחרון שהוזמן
function parade(i) { shout({ ars: i, pic: null, say: q(D.team[i].say) }); if (wide.matches) later(() => parade((i + 1) % N), 4200); }
function lastShout() { const o = loadOrders().find((x) => D.team[x.a]); shout(o ? { ars: o.a, pic: null, say: q(D.team[o.a].say) } : { ars: null, pic: null, say: '' }); }

// מה קורה כשנכנסים לכל מסך
const ENTER = {
  splash() { clock('21:30'); cue('ערס לפי דרישה', 'למה להסתבך כשאפשר <mark>לקרוא לאח יקר?</mark>'); shout({ say: '', ars: null, pic: null }); },
  home() {
    st.svc = null; st.news = null; st.stars = 0; st.tip = null; st.prog = 0; renderNow();
    $$('[data-svc]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    resetMap(); setCur(null); clock('21:30');
    const k = st.pre ? `${ars().n} ${ars().nick} מחכה לך` : `${N} נהוראים באזור שלך`; $('.home-k').textContent = k;
    cue(k, 'מה הקטלה?'); shout({ say: q('מה הקטלה אח שלי?'), ars: st.pre ? st.ars : null, pic: null });
  },
  ask() { renderAsk(); },
  search() { cue('הזמנה חדשה', 'מחפש נהוראי פנוי'); later(() => showNote('cut'), 1600); },
  pick() { route.setAttribute('d', 'M0 0'); clearTimeout(scT); setCur(st.ars); toCard(st.ars, false); },
  pack() { st.pre = false; resetMap(); setCur(st.ars); pickPack(st.pack); shout({ ars: st.ars, pic: null, say: q(ars().say) }); },
  confirm() { ndone = false; nador.style.setProperty('--x', 0); resetMap(); setCur(st.ars); cue('ההזמנה שלך', 'סגרנו?'); shout({ ars: st.ars, pic: null }); },
  ride(resume) {
    setCur(st.ars); arriving = false;
    if (!resume) { st.prog = 0; progT = 0.3; buildRoute(); placeCar(); clock('21:32'); shout({ ars: st.ars, pic: null, say: q('בקבא נודר עבריינים דוקר.') }); later(() => showNote('fam'), 3000); } else if (st.sub === 3) later(() => { progT = 1; }, 5000);
    rideCue(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(rideTick); }
  },
  chat() { st.chatted = true; const w = ars(); cue(`${w.n} ${w.nick}`, 'צ\'אט'); if (!msgs.children.length) push('him', q('בקבא נודר עבריינים דוקר.')); },
  arrive(resume) {
    if (!resume) { st.stars = 0; st.tip = null; $$('[data-star]').forEach((b) => b.classList.remove('lit')); $$('[data-tip]').forEach((b) => b.setAttribute('aria-pressed', 'false')); $('.rate-say').textContent = ''; $('.tip-say').textContent = ''; $('.tipbox').hidden = true; $('[data-go="receipt"]').hidden = true; bind(); }
    st.prog = 1; placeCar(); setCur(st.ars); clock('22:17');
    cue('הגעת ליעד', ars().f ? 'היא כבר למטה.' : 'הוא כבר למטה.'); shout({ ars: st.ars, pic: null, say: q('רד רד אני על אדום לבן.') });
  },
  receipt() {
    st.live = null;
    const end = st.news == null ? '' : D.news[st.news].end; $('[data-end]').textContent = end || 'המחיר סופי. עד שהוא מגיע.'; $('[data-end]').classList.toggle('big', !!end);
    const w = ars(), base = location.protocol === 'https:' ? location.origin + location.pathname : LIVE;
    const text = `הזמנתי ערס ב-GetArs.\nקטלה: ${svcText(st.svc, st.ans, st.news)}\nערס: ${w.n} ${w.nick}\nחבילה: ${D.packs[st.pack].name}\nזמן הגעה: 2 דקות נודר\n${end ? `הסוף: ${end}\n` : ''}${base}`;
    $('[data-share]').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    cue('קבלה', `<span dir="ltr">${(price() + (st.tip || 0)).toFixed(2)} ₪</span>`, end || 'המחיר סופי. עד שהוא מגיע.'); shout({ ars: st.ars, pic: null, say: '' });
  },
  orders() { renderOrders(); cue('', 'ההזמנות שלי'); lastShout(); },
  news() {
    st.pre = false; st.news = null; st.svc = null; const done = new Set(loadOrders().filter((o) => !o.x).map((o) => o.n));
    $$('[data-story]').forEach((e) => { $('em', e).hidden = !done.has(+e.dataset.story); });
    cue('מקרים שצריך בהם ערס', 'חדשות', D.news[D.top].title); shout({ ars: null, pic: 'img/' + D.news[D.top].img, say: '' });
  },
  story() {
    const n = D.news[st.story], ol = $('.grp'); st.news = null;
    $('.st-tag').textContent = n.tag; $('.story h3').textContent = n.title; $('.st-body').textContent = n.body;
    const pic = $('.story img'); setPic(pic, 'img/' + n.img); pic.alt = n.alt; $('.story').scrollTop = 0; ol.textContent = '';
    n.chat.forEach(([who, text]) => { const li = document.createElement('li'); if (who) { const b = document.createElement('b'); b.textContent = who; li.append(b); } else li.className = 'other'; li.append(text); ol.append(li); });
    $('[data-case]').textContent = 'תזמין ערס ' + n.to;
    cue(n.tag, n.title, n.body); shout({ ars: null, pic: 'img/' + n.img, say: q(n.chat[0][1]) });
  },
  team() { st.pre = false; st.news = null; $('.team').scrollTop = 0; cue(`${N} נהוראים באזור שלך`, 'הערסים'); parade(0); },
  account() {
    const L = loadOrders().filter((o) => D.packs[o.p] && !o.x), sum = L.reduce((a, o) => a + priceOf(o), 0);
    $('.me-sum').textContent = L.length === 1 ? `הזמנה אחת · ${sum.toFixed(2)} ₪` : `${L.length} הזמנות · ${sum.toFixed(2)} ₪`;
    cue('', 'פרופיל'); lastShout();
  },
  invest() {
    $('.money span').textContent = '2,000,000'; $('[data-bargain]').hidden = false; $('.v-invest .lead').hidden = false;
    $('.inv-say').hidden = true; $('.offer').hidden = true; $('.inv-next').hidden = true;
    cue('עצירה אצל המשקיעים', '<span dir="ltr">2,000,000 ₪</span>', 'תמורת 10% מהמניות.'); shout({ say: '', ars: null, pic: null });
  },
  freha() { cue('היעד הבא · 2028', 'GetFreha. <mark>אפליקציית ההמשך.</mark>'); shout({ ars: null, pic: 'img/freha.webp', say: q('אין צורך לשתף מיקום. היא כבר יודעת איפה אתה.') }); },
};

// לחיצות
screen.addEventListener('click', (ev) => {
  const t = ev.target.closest('button,a,.card'); if (!t || t.closest('.dj')) return;
  if (ev.detail > 0 && t.blur) t.blur(); // אחרי לחיצת עכבר הפוקוס יורד, כדי שרווח ימשיך להתקדם
  const d = t.dataset;
  if ('tab' in d) return d.tab === 'home' ? newOrder() : go(d.tab);
  if ('up' in d) return uiBack();
  if ('now' in d) return tapNow();
  if ('story' in d) { st.story = +d.story; return go('story'); }
  if ('case' in d) { const n = D.news[st.story]; st.news = st.story; st.svc = n.svc; st.ans = []; st.ars = n.ars; st.pre = false; return go('pick'); }
  if ('who' in d) { st.ars = +d.who; st.svc = null; st.pre = true; return go('pick'); }
  if ('go' in d) return d.go === 'home' ? newOrder() : go(d.go);
  if ('svc' in d) return pickSvc(+d.svc);
  if ('opt' in d) return pickOpt(+d.opt);
  if ('answer' in d) return answer();
  if (t.classList.contains('card')) return toCard(+d.i);
  if ('move' in d) return toCard((st.cur || 0) + +d.move);
  if ('order' in d) { st.ars = st.cur == null ? 0 : st.cur; return st.svc == null ? go('home') : go('pack'); }
  if ('pack' in d) return pickPack(+d.pack);
  if ('chat' in d) return go('chat');
  if ('back' in d) return go(st.ret, true);
  if ('cancel' in d) return openCancel(st.oid);
  if ('void' in d) return openCancel(+d.void);
  if ('again' in d) return again(loadOrders().find((o) => o.t === +d.again));
  if ('no' in d) return cancelNo();
  if ('ok' in d) return cancelOk();
  if ('q' in d) { const [text, reply] = D.chat.quick[+d.q]; return sendMsg(text, reply); }
  if ('star' in d) return rate(+d.star);
  if ('tip' in d) return tip(+d.tip);
  if ('bargain' in d) return bargain();
  if ('install' in d) return install();
});

// "הצעד הבא": מראה איפה האצבע נוגעת, ואז לוחץ
const dot = $('.tap');
function tap(el) {
  if (!el || busy) return;
  const r = el.getBoundingClientRect(), s = screen.getBoundingClientRect();
  dot.style.left = r.left + r.width / 2 - s.left + 'px'; dot.style.top = r.top + r.height / 2 - s.top + 'px';
  dot.classList.remove('go'); void dot.offsetWidth; dot.classList.add('go');
  busy = true; setTimeout(() => { busy = false; el.click(); }, 260);
}
const inView = (sel) => $(`[data-view="${st.step}"] ${sel}`);
function primary() {
  if (busy || performance.now() < quietTill) return;
  if (cx) return cx.done ? null : tap($(cancelIdx < 2 ? '[data-no]' : '[data-ok]', dialog)); // שלוש לחיצות, ואז סוגרים על חצי מחיר
  switch (st.step) {
    case 'splash': return tap(inView('[data-go="home"]'));
    case 'home': return st.svc != null ? go('ask') : st.live && !st.pre ? tap(now) : tap($('[data-svc="0"]'));
    case 'ask': return st.sub === 2 ? afterSvc() : askLock ? null : tap(opts[st.sub]);
    case 'search': if (st.sub === 0) { clearTimers(); return showNote('cut'); } return st.sub === 1 ? tap($('[data-answer]', noteOn)) : go('pick');
    case 'pick': return tap($('[data-order]'));
    case 'pack': return tap(inView('[data-go="confirm"]'));
    case 'confirm': return tap(nador);
    case 'ride':
      if (st.sub === 0) { clearTimers(); return showNote('fam'); }
      if (st.sub === 1) return tap($('[data-answer]', noteOn));
      if (st.sub === 2) { clearTimers(); return rideFree(); }
      if (st.sub === 3) return tap($(st.chatted ? '[data-cancel]' : '[data-chat]'));
      progT = 1; st.prog = Math.max(st.prog, 0.86); return;
    case 'chat': return chatN < D.chat.quick.length ? tap($(`[data-q="${chatN++}"]`)) : tap(inView('[data-back]'));
    case 'arrive': return !st.stars ? tap($('[data-star="3"]')) : st.tip == null ? tap($('[data-tip="3"]')) : tap(inView('[data-go="receipt"]'));
    case 'receipt': return tap(inView('[data-go="invest"]'));
    case 'orders': return tap(inView($('.orders').children.length ? '> .btn' : '.empty .btn'));
    case 'news': return tap($('[data-story]'));
    case 'story': return tap($('[data-case]'));
    case 'team': return tap($('[data-who="0"]'));
    case 'account': return tap($('[data-tab="home"]'));
    case 'invest': return st.sub === 0 ? tap($('[data-bargain]')) : st.sub === 1 ? offer() : tap($('.inv-next'));
    case 'freha': return tap(inView('[data-go="home"]'));
    default: return null;
  }
}
const PREV = { home: 'splash', ask: 'home', search: 'home', pick: 'home', pack: 'pick', confirm: 'pack', ride: 'confirm', arrive: 'ride', receipt: 'arrive', invest: 'receipt', freha: 'invest', news: 'home', story: 'news', team: 'home', orders: 'home', account: 'home' };
function back() { if (st.pre || (st.step === 'pick' && st.news != null) || ['ask', 'chat', 'invest', 'freha'].includes(st.step)) return uiBack(); if (PREV[st.step]) go(PREV[st.step]); }
// החץ שעל המסך וכפתור "חזרה" של הטלפון: מסך אחד אחורה, ומהנסיעה ומהקבלה הביתה
function uiBack() {
  const s = st.step;
  if (dialog.classList.contains('on')) return cancelOk();
  if (s === 'chat') return go(st.ret, true);
  if (s === 'invest') return go(st.viaAcc ? 'account' : 'receipt');
  if (s === 'freha') return go(st.viaAcc ? 'account' : 'invest');
  if (s === 'story') return go('news');
  if (s === 'pick' && st.news != null) return go('story');
  if (s === 'ask' && st.sub === 1) { clearTimers(); st.sub = 0; return renderAsk(); }
  if (s === 'ask') return go('home');
  if (s === 'home' && st.pre) return go('pick');
  if (s === 'pick') return st.pre ? go('team') : newOrder();
  if (s === 'pack' || s === 'confirm') return go(PREV[s]);
  return newOrder();
}

// מוזיקה: הנגן הרשמי של ספוטיפיי נטען מיד ומנסה לנגן. דפדפן שחוסם צליל לפני נגיעה מתחיל בנגיעה הראשונה במסך
let djToggle = null;
{
  const btn = $('.dj-btn'), dock = $('.dj-dock');
  let ctl = null, started = false, ready = false, want = true, playing = false, played = false, touched = false, nudgeT = 0, hideT = 0, endT = 0, peekT = 0;
  const show = (on) => { clearTimeout(hideT); clearTimeout(peekT); peekT = 0; dock.classList.toggle('open', on); dock.inert = !on; };
  const fail = () => { started = false; btn.classList.remove('wait'); show(false); };
  // הנגן מתעלם לפעמים מהבקשה הראשונה, אז מבקשים שוב עד שהשיר באמת זז
  const replay = (n = 0) => { if (n % 2) ctl.play(); else { ctl.seek(0); ctl.resume(); } endT = n < 8 ? setTimeout(replay, 1500, n + 1) : 0; };
  const load = () => {
    started = true;
    window.onSpotifyIframeApiReady = (api) => {
      api.createController(dock.firstElementChild, { uri: 'spotify:track:' + btn.dataset.track, width: '100%', height: 80 }, (c) => {
        ctl = c;
        c.addListener('ready', () => { ready = true; btn.classList.remove('wait'); if (touched) nudge(); else if (want) c.play(); });
        c.addListener('playback_update', (e) => {
          const { isPaused, isBuffering, position, duration } = e.data;
          // לופ: בסוף הנעימה, או בסוף קטע של 30 שניות כשאין חשבון ספוטיפיי מחובר, מתחילים מחדש
          if (duration > 0 && position >= duration - 200) { if (playing && !endT) replay(); return; }
          clearTimeout(endT); endT = 0;
          if (!isPaused && (isBuffering || !position)) return; // עוד לא יצא צליל
          const now = !isPaused;
          if (now === playing) return;
          playing = now; btn.classList.toggle('on', playing); btn.setAttribute('aria-pressed', String(playing));
          if (playing) { played = true; clearTimeout(peekT); if (dock.classList.contains('open')) hideT = setTimeout(() => { show(false); window.focus(); }, 2600); }
        });
      });
    };
    const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; s.onerror = fail;
    document.head.appendChild(s);
  };
  // כל נגיעה עד הצליל הראשון מנסה שוב. לא יצא צליל: הנגן מציץ לכמה שניות, כדי שאפשר יהיה ללחוץ בו
  const kick = (ev) => {
    if (played || !want) { ['pointerup', 'keydown'].forEach((t) => window.removeEventListener(t, kick, true)); return; }
    if (ev.target.closest && ev.target.closest('.dj') || ev.code === 'KeyM') return;
    if (!started) load();
    touched = true; if (ready && !nudgeT) nudge();
  };
  const nudge = (n = 0) => {
    clearTimeout(nudgeT); nudgeT = 0; if (played || !want || n > 9) return;
    if (n % 2) ctl.resume(); else ctl.play();
    nudgeT = setTimeout(nudge, 2000, n + 1);
    if (!peekT) peekT = setTimeout(() => { if (played || !want) return; show(true); peekT = setTimeout(show, 7000, false); }, 4000);
  };
  ['pointerup', 'keydown'].forEach((t) => window.addEventListener(t, kick, true));
  window.__dj = () => ctl; // לבדיקה
  djToggle = () => {
    if (played) { want = !playing; if (!want) { clearTimeout(nudgeT); clearTimeout(endT); endT = 0; } ctl.togglePlay(); return; }
    want = touched = true; show(true); if (!started) load();
    if (ready) nudge(); else btn.classList.add('wait');
  };
  btn.addEventListener('click', (ev) => { if (ev.detail > 0) btn.blur(); djToggle(); });
  load();
}

// מקלדת: רווח, אנטר וחצים מפעילים את הצעד הבא. במסך הערסים החצים לצדדים מדפדפים
window.addEventListener('keydown', (ev) => {
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const tag = (ev.target.tagName || '').toLowerCase(), k = ev.key;
  if (tag === 'input' || tag === 'textarea') return;
  if (ev.code === 'KeyM') { djToggle(); return; }
  if ((tag === 'a' || tag === 'button') && (k === ' ' || k === 'Enter')) return;
  if (st.step === 'pick' && (k === 'ArrowLeft' || k === 'ArrowRight')) { ev.preventDefault(); toCard((st.cur || 0) + (k === 'ArrowLeft' ? 1 : -1)); return; }
  if (k === 'Escape') { newOrder(); return; } // יציאת חירום למציג: ישר הביתה
  const fwd = ['ArrowDown', 'PageDown', 'ArrowLeft', 'Enter'].includes(k) || (k === ' ' && !ev.shiftKey);
  const bk = ['ArrowUp', 'PageUp', 'ArrowRight'].includes(k) || (k === ' ' && ev.shiftKey);
  if (fwd) { ev.preventDefault(); primary(); } else if (bk) { ev.preventDefault(); back(); }
});

// התקנה לטלפון
let deferred = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const showInstall = (on) => $$('[data-install]').forEach((b) => { b.hidden = !on; });
window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); deferred = ev; showInstall(true); });
window.addEventListener('appinstalled', () => { deferred = null; showInstall(false); $('.ios').hidden = true; });
// הכפתור מופיע תמיד, חוץ מבתוך האפליקציה המותקנת. דפדפן שלא מציע התקנה בעצמו מקבל הסבר קצר
showInstall(!standalone);
if (!isIOS) $('.ios').textContent = 'בתפריט של הדפדפן: ״התקן אפליקציה״.';
function install() {
  if (deferred) { deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; }); return; }
  if (st.step !== 'account') go('account');
  $('.ios').hidden = false;
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) window.addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('sw.js').catch(() => { /* בלי מצב לא מקוון */ }), 4000), { once: true });

// לואודר: לפי זמן, עם עצירה מובטחת
const bar = $('.l-bar i'), t0 = performance.now(); let loaded = false, done = false;
Promise.all([document.fonts ? document.fonts.ready : 0, new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })))]).then(() => { loaded = true; });
function finish() { if (done) return; done = true; if (world) world.jump(); root.classList.add('ready'); }
function loadTick(now) {
  const dt = Math.max(0, now - t0), p = 1 - Math.exp(-dt / 500);
  if (bar) bar.style.setProperty('--load', (loaded ? Math.max(p, 0.96) : Math.min(p, 0.9)).toFixed(3));
  if ((loaded && dt > 1100) || dt > 4500) finish(); else requestAnimationFrame(loadTick);
}
if (reduced.matches) { if (world) world.setReduced(true); finish(); } else requestAnimationFrame(loadTick);
setTimeout(finish, 5000);
reduced.addEventListener('change', () => world && world.setReduced(reduced.matches));

// במסך הרחב התמונות של הערסים מתחלפות בצד, אז טוענים אותן מראש
if (wide.matches) setTimeout(() => D.team.forEach((w) => { new Image().src = 'img/' + w.photo; }), 1500);

pickPack(1); go('splash'); if (world) world.jump();

// עזרי בדיקה
window.__getars = { st, go, primary, back, world, sh, get canInstall() { return !!deferred; } };
