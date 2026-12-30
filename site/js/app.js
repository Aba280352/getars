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
const SCENE = { splash: ['map', 0, 0, 0], home: ['low', 0, 0, 0], search: ['low2', 0, 0, 0], pick: ['map', 0, 0, 0], pack: ['low2', 0, 0, 0], confirm: ['depart', 0.035, 0, 0], ride: ['chase', 0.07, 0, 0], arrive: ['arrive', 1, 0, 0], receipt: ['map', 1, 0, 0], invest: ['mapN', 0.76, 1, 0], freha: ['mapF', 1, 1, 1] };
let world = null;
if (wide.matches) { try { world = createWorld($('#world')); } catch (e) { root.classList.add('no3d'); console.warn('אין WebGL, ממשיכים בלי העולם', e); } } else root.classList.add('no3d');
function scene(step) { const s = SCENE[step]; if (world && s) world.setTarget({ ...CAMS[s[0]], u: s[1], night: s[2], freha: s[3] }); }

// מצב ההזמנה
const st = { step: 'splash', ret: 'home', sub: 0, svc: null, ars: 0, cur: null, pack: 1, stars: 0, tip: null, time: '', prog: 0 };
let timers = [], busy = false;
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const ars = () => D.team[st.ars];
const price = () => +D.packs[st.pack].price;

// הצדדים של המקרן
const cueEl = $('.cue'), shoutEl = $('.shout'), sh = { say: '', ars: null, pic: null };
function swap(el, fn) { el.classList.add('swap'); clearTimeout(el._t); el._t = setTimeout(() => { fn(); el.classList.remove('swap'); }, 240); }
function cue(k, h, s = '') { swap(cueEl, () => { $('.cue-k').textContent = k; $('.cue-h').innerHTML = h; $('.cue-s').textContent = s; }); }
function shout(o) {
  Object.assign(sh, o);
  swap(shoutEl, () => {
    const w = sh.ars == null ? null : D.team[sh.ars], ph = $('.sh-ph'), src = sh.pic || (w && 'img/' + w.photo);
    ph.classList.toggle('on', !!src); if (src) $('img', ph).src = src;
    $('.sh-n').textContent = w ? `${w.n} ${w.nick}` : '';
    $('.sh-say').textContent = sh.say;
  });
}
const clock = (t) => { $('#clock').textContent = t; };

// שדות שמתמלאים מההזמנה
function bind() {
  const w = ars(), p = D.packs[st.pack], tip = st.tip || 0;
  const v = {
    svc: st.svc == null ? '' : D.services[st.svc][0], ars: `${w.n} ${w.nick}`, pack: `${p.name} · ${p.price} ₪`, car: p.car,
    onway: w.f ? 'היא בדרך.' : 'הוא בדרך.', down: w.f ? 'היא כבר למטה.' : 'הוא כבר למטה.', time: st.time,
    tip: tip ? `${tip} ₪` : 'בלי', total: `${(price() + tip).toFixed(2)} ₪`,
  };
  $$('[data-bind]').forEach((e) => { e.textContent = v[e.dataset.bind]; });
  $$('[data-bind-src]').forEach((e) => { e.src = 'img/' + w.photo; });
}

// מעבר בין מסכים
const views = $$('[data-view]');
function go(step, resume = false) {
  clearTimers(); closeNote(); closeDialog(); closeMenu();
  const prev = st.step;
  if ((step === 'chat' || step === 'orders') && prev !== step) { st.ret = prev; st.retSub = st.sub; } // צ'אט והזמנות נפתחים מעל המסך, וחוזרים לאותה נקודה
  st.step = step; st.sub = resume ? st.retSub || 0 : 0;
  stage.dataset.step = step;
  views.forEach((v) => { const on = v.dataset.view === step; v.classList.toggle('on', on); v.inert = !on; });
  if (step !== 'orders' && step !== 'chat') root.dataset.mode = step === 'invest' ? 'night' : step === 'freha' ? 'freha' : 'day'; // צ'אט והזמנות נפתחים מעל המסך ונשארים בצבעים שלו
  scene(step);
  bind();
  if (ENTER[step]) ENTER[step](resume);
}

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
  if (st.prog >= 0.999 && st.step === 'ride' && !arriving) { arriving = true; later(() => go('arrive'), 800); }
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
}
function answer() {
  if (!noteOn || st.sub !== 1) return;
  const r = $('[data-reply]', noteOn); $('[data-answer]', noteOn).hidden = true; r.hidden = false; st.sub = 2;
  shout({ say: r.textContent });
  if (st.step === 'search') later(() => go('pick'), 2800); else later(rideFree, 2800);
}
function closeNote() { $$('.note').forEach((n) => { n.classList.remove('on'); n.inert = true; }); noteOn = null; }

// ביטול: הוא לא מסכים
const dialog = $('.dialog'), cancelSay = $('.cancel-say'); let cancelIdx = -1;
function openCancel() { clearTimers(); closeNote(); cancelIdx = -1; cancelSay.textContent = ''; dialog.classList.add('on'); dialog.inert = false; st.sub = 4; cue('ביטול הזמנה', 'רוצה <mark>לבטל?</mark>'); }
function closeDialog() { dialog.classList.remove('on'); dialog.inert = true; }
function cancelNo() { cancelIdx = (cancelIdx + 1) % D.cancel.length; cancelSay.textContent = q(D.cancel[cancelIdx]); shout({ say: cancelSay.textContent }); }
function cancelOk() { cancelSay.textContent = q(D.cancelOk); shout({ say: cancelSay.textContent }); later(() => { closeDialog(); st.sub = 5; progT = 1; rideCue(); }, 1500); }

// תפריט
const menu = $('.menu');
const openMenu = () => { menu.classList.add('on'); menu.inert = false; };
function closeMenu() { menu.classList.remove('on'); menu.inert = true; }

// כרטיסי הערסים
const cardsEl = $('.cards'), cards = $$('.card'); let scT = 0;
function toCard(i, smooth = true) {
  i = clamp(i, 0, N - 1);
  const c = cardsEl.getBoundingClientRect(), r = cards[i].getBoundingClientRect();
  cardsEl.scrollBy({ left: r.left + r.width / 2 - (c.left + c.width / 2), behavior: smooth && !reduced.matches ? 'smooth' : 'instant' });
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
  st.svc = i; $$('[data-svc]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  const say = q(D.services[i][1]); $('.svc-say').textContent = say; shout({ say }); bind();
  clearTimers(); later(() => go('search'), 1500);
}
function pickPack(i) {
  st.pack = i; $$('[data-pack]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  $('.pack-text').textContent = D.packs[i].text; bind();
  if (st.step === 'pack') cue('חבילות ומחירים', 'תבחר חבילה.', D.packs[i].text);
}

// "תנדור": גוררים מימין לשמאל, או לוחצים
const nador = $('.nador'); let nx = null, nw = 1, nmoved = 0, ndone = false, ndrag = false;
function nadorDone() { if (ndone) return; ndone = true; nador.style.setProperty('--x', 1); saveOrder(); setTimeout(() => { if (st.step === 'confirm') go('ride'); }, 700); }
nador.addEventListener('pointerdown', (ev) => { if (ndone) return; nx = ev.clientX; nmoved = 0; ndrag = false; nw = nador.offsetWidth * 0.8; nador.classList.add('drag'); try { nador.setPointerCapture(ev.pointerId); } catch (e) { /* אין לכידה */ } });
nador.addEventListener('pointermove', (ev) => { if (nx === null || ndone) return; nmoved = clamp((nx - ev.clientX) / nw, 0, 1); if (nmoved > 0.04) ndrag = true; nador.style.setProperty('--x', nmoved.toFixed(3)); });
const nadorEnd = () => { if (nx === null) return; nx = null; nador.classList.remove('drag'); if (ndone) return; if (nmoved > 0.55) nadorDone(); else nador.style.setProperty('--x', 0); };
nador.addEventListener('pointerup', nadorEnd); nador.addEventListener('pointercancel', nadorEnd);
nador.addEventListener('click', () => { if (!ndrag) nadorDone(); });

// ההזמנות שלי: נשמרות בטלפון בלבד
const KEY = 'getars.orders';
const loadOrders = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
function saveOrder() {
  const d = new Date(); st.time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  try { localStorage.setItem(KEY, JSON.stringify([{ t: d.getTime(), a: st.ars, s: st.svc, p: st.pack }, ...loadOrders()].slice(0, 30))); } catch (e) { /* אחסון חסום */ }
}
function renderOrders() {
  const ol = $('.orders'); ol.textContent = '';
  loadOrders().forEach((o) => {
    const w = D.team[o.a], p = D.packs[o.p], s = D.services[o.s]; if (!w || !p || !s) return;
    const d = new Date(o.t), li = document.createElement('li');
    const add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; li.append(e); };
    add('b', `${w.n} ${w.nick}`); add('i', `${p.price} ₪`);
    add('span', `${s[0]} · ${p.name} · ${d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    add('em', 'בדרך. 2 דקות נודר');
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

// מה קורה כשנכנסים לכל מסך
const ENTER = {
  splash() { clock('21:30'); cue('ערס לפי דרישה', 'למה להסתבך כשאפשר <mark>לקרוא לאח?</mark>'); shout({ say: '', ars: null, pic: null }); },
  home() {
    st.svc = null; st.stars = 0; st.tip = null; st.prog = 0; st.chatted = false; chatN = 0; msgs.textContent = '';
    $$('[data-svc]').forEach((b) => b.setAttribute('aria-pressed', 'false')); $('.svc-say').textContent = q('מה הקטלה אח שלי?');
    resetMap(); setCur(null); clock('21:30');
    cue(`${N} נהוראים באזור שלך`, 'מה הקטלה?'); shout({ say: q('מה הקטלה אח שלי?'), ars: null, pic: null });
  },
  search() { cue('הזמנה חדשה', 'מחפש נהוראי פנוי'); later(() => showNote('cut'), 1600); },
  pick() { route.setAttribute('d', 'M0 0'); lineup(); requestAnimationFrame(() => { toCard(st.ars, false); setCur(st.ars); }); },
  pack() { resetMap(); setCur(st.ars); pickPack(st.pack); shout({ ars: st.ars, pic: null, say: q(ars().say) }); },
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
    const w = ars(), base = location.protocol === 'https:' ? location.origin + location.pathname : LIVE;
    const text = `הזמנתי ערס ב-GetArs.\nקטלה: ${D.services[st.svc][0]}\nערס: ${w.n} ${w.nick}\nחבילה: ${D.packs[st.pack].name}\nזמן הגעה: 2 דקות נודר\n${base}`;
    $('[data-share]').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    cue('קבלה', `<span dir="ltr">${(price() + (st.tip || 0)).toFixed(2)} ₪</span>`, 'המחיר סופי. עד שהוא מגיע.'); shout({ ars: st.ars, pic: null, say: '' });
  },
  orders() { renderOrders(); cue('', 'ההזמנות שלי'); },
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
  if ('go' in d) return go(d.go);
  if ('svc' in d) return pickSvc(+d.svc);
  if ('answer' in d) return answer();
  if (t.classList.contains('card')) return toCard(+d.i);
  if ('move' in d) return toCard((st.cur || 0) + +d.move);
  if ('order' in d) { st.ars = st.cur == null ? 0 : st.cur; return go('pack'); }
  if ('pack' in d) return pickPack(+d.pack);
  if ('chat' in d) return go('chat');
  if ('back' in d) return go(st.ret, true);
  if ('cancel' in d) return openCancel();
  if ('no' in d) return cancelNo();
  if ('ok' in d) return cancelOk();
  if ('q' in d) { const [text, reply] = D.chat.quick[+d.q]; return sendMsg(text, reply); }
  if ('star' in d) return rate(+d.star);
  if ('tip' in d) return tip(+d.tip);
  if ('bargain' in d) return bargain();
  if ('menu' in d) return menu.classList.contains('on') ? closeMenu() : openMenu();
  if ('menuClose' in d) return closeMenu();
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
  if (busy) return;
  if (menu.classList.contains('on')) return closeMenu();
  switch (st.step) {
    case 'splash': return tap(inView('[data-go="home"]'));
    case 'home': return st.svc == null ? tap($('[data-svc="0"]')) : go('search');
    case 'search': if (st.sub === 0) { clearTimers(); return showNote('cut'); } return st.sub === 1 ? tap($('[data-answer]', noteOn)) : go('pick');
    case 'pick': return tap($('[data-order]'));
    case 'pack': return tap(inView('[data-go="confirm"]'));
    case 'confirm': return tap(nador);
    case 'ride':
      if (st.sub === 0) { clearTimers(); return showNote('fam'); }
      if (st.sub === 1) return tap($('[data-answer]', noteOn));
      if (st.sub === 2) { clearTimers(); return rideFree(); }
      if (st.sub === 3) return tap($(st.chatted ? '[data-cancel]' : '[data-chat]'));
      if (st.sub === 4) return tap($(cancelIdx < 0 ? '[data-no]' : '[data-ok]', dialog));
      progT = 1; st.prog = Math.max(st.prog, 0.86); return;
    case 'chat': return chatN < D.chat.quick.length ? tap($(`[data-q="${chatN++}"]`)) : tap(inView('[data-back]'));
    case 'arrive': return !st.stars ? tap($('[data-star="3"]')) : st.tip == null ? tap($('[data-tip="3"]')) : tap(inView('[data-go="receipt"]'));
    case 'receipt': return tap(inView('[data-go="invest"]'));
    case 'orders': return tap(inView('[data-back]'));
    case 'invest': return st.sub === 0 ? tap($('[data-bargain]')) : st.sub === 1 ? offer() : tap($('.inv-next'));
    case 'freha': return tap(inView('[data-go="home"]'));
    default: return null;
  }
}
const PREV = { home: 'splash', search: 'home', pick: 'home', pack: 'pick', confirm: 'pack', ride: 'confirm', arrive: 'ride', receipt: 'arrive', invest: 'receipt', freha: 'invest' };
function back() { if (st.step === 'chat' || st.step === 'orders') return go(st.ret, true); if (PREV[st.step]) go(PREV[st.step]); }

// מוזיקה: הנגן הרשמי של ספוטיפיי נטען רק בלחיצה. הוא מציץ מתחת לכפתור עד שהשיר מתחיל, ואז נעלם והשיר ממשיך
let djToggle = null;
{
  const btn = $('.dj-btn'), dock = $('.dj-dock');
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
          if (playing) hideT = setTimeout(() => { show(false); window.focus(); }, 2600);
        });
      });
    };
    const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; s.onerror = fail;
    document.head.appendChild(s);
  };
  djToggle = () => { if (!started) load(); else if (ctl) ctl.togglePlay(); };
  btn.addEventListener('click', (ev) => { if (ev.detail > 0) btn.blur(); djToggle(); });
}

// מקלדת: רווח, אנטר וחצים מפעילים את הצעד הבא. במסך הערסים החצים לצדדים מדפדפים
window.addEventListener('keydown', (ev) => {
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const tag = (ev.target.tagName || '').toLowerCase(), k = ev.key;
  if (tag === 'input' || tag === 'textarea') return;
  if (ev.code === 'KeyM') { djToggle(); return; }
  if ((tag === 'a' || tag === 'button') && (k === ' ' || k === 'Enter')) return;
  if (st.step === 'pick' && (k === 'ArrowLeft' || k === 'ArrowRight')) { ev.preventDefault(); toCard((st.cur || 0) + (k === 'ArrowLeft' ? 1 : -1)); return; }
  if (k === 'Escape') { closeMenu(); return; }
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
  $('.ios').hidden = false; openMenu();
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { /* בלי מצב לא מקוון */ });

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
