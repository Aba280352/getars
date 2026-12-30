// בונה את index.html מהתוכן שכאן. מריצים: node build.mjs
// הדף הוא האפליקציה: בכל מסך יש פעולה אחת (data-act), והתוצאה שלה היא הבדיחה. הפעולות עצמן ב-js/app.js.
// t-a נראה לפני הפעולה, t-b אחריה.
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const ds = fs.readFileSync(path.join(here, '..', '2-מיתוג', 'מערכת-עיצוב.html'), 'utf8');
const symbols = (ds.match(/<symbol[\s\S]*?<\/symbol>/g) || []).join('\n');
const sizes = JSON.parse(fs.readFileSync(path.join(here, 'img', 'sizes.json'), 'utf8'));
const img = (name, alt, cls = '', eager = false) => {
  const [w, h] = sizes[name];
  return `<img src="img/${name}" alt="${alt}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const btn = (label, href, kind = 'fill') => `<a class="btn ${kind}" href="${href}">${label}${ico('arrow')}</a>`;
const act = (label, kind = 'fill', arrow = false) => `<button type="button" class="btn ${kind}" data-do>${label}${arrow ? ico('arrow') : ''}</button>`;

// שם קצר לכל שירות, ומה הערס עונה כשבוחרים בו
const SERVICES = [
  ['שולחן', 'סגור. יש שולחן.'],
  ['סלקציה', 'נכנסים. בלי תור.'],
  ['מחיר', 'מחיר אח. נודר.'],
  ['שכנים', 'אני יורד אליו.'],
  ['מנוי', 'מנתקים. באמא.'],
  ['חניה', 'סע סע סע. עוד.'],
  ['חשבון', 'מי אכל משלם.'],
  ['סטורי', 'מי זאת? בודק.'],
  ['רמקול', 'איפה הכפיים?!'],
];

const PACKS = [
  { name: 'Basic', price: '29.90', car: 'ברגל, בכפכפים', text: 'מגיע בכפכפים עם פאוץ\'. מכיר את החוק לפי מה שחבר סיפר לו.' },
  { name: 'Premium', price: '69.90', car: 'סיאט איביזה', text: 'מגיע בסיאט איביזה עם שני בני דודים, שאחד מהם עובד בעירייה.' },
  { name: 'VIP', price: '149.90', car: 'סיאט איביזה', text: 'מכיר אישית את הבעלים, גם אם המקום נפתח הבוקר.' },
];

// השיוך לכינויים הוא של Claude (עידו נתן שמות לפי סדר התמונות). מחליפים כאן שורה, ומריצים שוב.
const TEAM = [
  { n: '01', nick: 'עידו הקטן', role: 'סכסוכי שכנים', rate: 4.8, line: 'גובה 1.70 ונוכחות של 2.15.', review: 'הזמנתי אותו לדבר עם השכן. עכשיו אני עובר דירה.', say: 'אח יקר, אני מדבר איתך יפה. זה היפה.', who: 'עידו', photo: 'w01.webp' },
  { n: '02', nick: 'המקושר', role: 'כניסה למועדונים', rate: 4.2, say: 'תגיד שאתה איתי. שואלים מי זה אני? תגיד אח שלו.', who: 'אורי', photo: 'w02.webp' },
  { n: '03', nick: 'החיישן', role: 'הכוונה בחניה', rate: 2.1, say: 'בוא בוא בוא, יש לך ים. הופה.', review: 'שאלתי כמה נשאר לי מאחורה. הוא אמר: רק הפנס השמאלי.', who: 'מקס', photo: 'w06.webp' },
  { n: '04', nick: 'המתמקח', role: 'משא ומתן', rate: 4.9, review: 'הוא הוריד את המחיר בחצי. אני הייתי המוכר.', say: 'כמה? לא, כמה לאח שלך?', who: 'אלון', photo: 'w04.webp' },
  { n: '05', nick: 'המנתקת', role: 'ביטול מנויים', rate: 3.6, review: 'ביקשתי שתנתק אותי מהכבלים. היא סגרה לי טריפל. אין לי טלוויזיה.', say: 'חיים שלי, אני לא מנתקת עד שאתה מנתק אותי.', who: 'נועה', photo: 'w05.webp', f: true },
  { n: '06', nick: 'המנהלת', role: 'שירות לקוחות', rate: 5.0, line: 'אחרי רבע שעה של שיחה, המנהל ביקש לדבר עם מישהו מעליה.', say: 'נשמה, תעבירי אותי למנהל. ותגידי לו שישב.', who: 'תום', photo: 'w03.webp', f: true },
  { n: '07', nick: 'רואת החשבון', role: 'חלוקת חשבון במסעדות', rate: 4.7, line: 'מחזיקה בהוכחות מצולמות למי שאכל מהצ\'יפס.', say: 'מי נגע בצ\'יפס? באמא שלי, אני רק שואלת.', who: 'ספיר', photo: 'w07.webp', f: true },
  { n: '08', nick: 'החוקרת', role: 'זיהוי אנשים בסטורי', rate: 5.0, line: 'מסוגלת לזהות אקס של חברה מתמונה של מרפק בלבד.', say: 'נודרת לך, את המרפק הזה אני מכירה.', who: 'קורל', photo: 'w08.webp', f: true },
  { n: '09', nick: 'הדי־ג\'יי', role: 'מוזיקה לאירועים', rate: 3.9, line: 'כשהשכנים דופקים בקיר, הוא מתלהב שהם בקצב.', say: 'שכן, אתה איתנו? תדפוק עוד פעם!', who: 'איתי', photo: 'w09.webp' },
  { n: '10', nick: 'זאת שכבר למטה', role: 'הגעה מיידית', rate: 1.0, line: 'אומרת לך לרדת כי היא כבר הגיעה, אבל מתברר שהיא בכלל למטה בבניין שלה.', say: 'אחי אני למטה. איפה אתה? איזה בניין?', who: 'גלי', photo: 'w10.webp', f: true },
];

const beat = (cls, attrs, inner, id = '') => `<section class="beat ${cls}"${id ? ` id="${id}"` : ''} ${Object.entries(attrs).map(([k, v]) => `data-${k}="${v}"`).join(' ')}>\n${inner}\n</section>`;
const rv = (i) => `class="rv" style="--i:${i}"`;
const BIG = 'data-layout-ok="מספר ענק בגובה שורה הדוק, נבדק בצילום"';

const hero = beat('hero', { cam: 'map', t: 0, mode: 'day' }, `
  <div class="hero-name" aria-hidden="true">${'GETARS'.split('').map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>
  <div class="hero-fig">${img('hero.webp', 'ערס עם פאוץ\' ומשקפי שמש יוצא מתוך טלפון שמציג מפה וסיכת מיקום', '', true)}</div>
  <svg class="stamp" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#circ" textLength="284">GETARS · 31.12 · GETARS · 2027 · </textPath></text><use href="#pin" x="48" y="42" width="24" height="32"/></svg>
  <div class="hero-copy">
    <p class="kicker">ערס לפי דרישה</p>
    <h1>למה להסתבך כשאפשר <mark>לקרוא לאח?</mark></h1>
  </div>
  <div class="hero-cta">
    ${btn('להזמנת ערס', '#demo')}
    <p class="hint">לוחצים על הכול. רווח ממשיך הלאה.</p>
  </div>`, 'top');

// לוחצים "תביא ערס": השעון זז שתי דקות, ויש מקום
const story = beat('story', { cam: 'story', t: 0, mode: 'day', act: 'swap' }, `
  <figure ${rv(0)}>${img('story1.webp', 'מארחת בכניסה למסעדה מלאה מסמנת שאין מקום')}${img('story2.webp', 'שולחן ענק ושמח במסעדה, ובמרכזו ערס עם פאוץ\'', 'after')}</figure>
  <div class="story-copy">
    <p class="kicker rv" style="--i:1">31.12 · מסעדה מלאה</p>
    <p class="time rv" style="--i:2" dir="ltr" ${BIG}>21:30</p>
    <h2 class="rv" style="--i:3"><span class="t-a">אין מקום.</span><span class="t-b">יש מקום.</span></h2>
    <p class="t-a rv" style="--i:4">${act('תביא ערס', 'fill', true)}</p>
    <p class="say t-b">״סידרתי לך אח שלי היקר.״</p>
  </div>`, 'story');

// איך מזמינים ערס? לוחצים, וכל הצוות יוצא. בוחרים אחד, והוא נכנס לקבלה
const pick = beat('pick', { cam: 'map', t: 0, mode: 'day', act: 'summon' }, `
  <div class="pickbox">
    <header class="sec-head"><div><p class="kicker rv">הזמנה חדשה</p><h2 class="crew-h rv" style="--i:1">${TEAM.length} נהוראים באזור שלך.</h2></div></header>
    <div class="crew-wrap rv" style="--i:2">
      <ul class="crew">${TEAM.map((w, i) => `<li style="--k:${i}"><button type="button" aria-pressed="false" data-name="${w.n} ${w.nick}" data-nick="${w.nick}" data-role="${w.role}">${img(w.photo, `${w.who}, ${w.nick}`).replace(' loading="lazy"', '')}<b aria-hidden="true">${w.n}</b></button></li>`).join('')}</ul>
    </div>
    <p class="crew-out" aria-live="polite"><b class="crew-name"></b><span class="crew-role say">״תבחר אחד. כולם אחים.״</span></p>
    <div class="crew-go t-a"><h2 class="ask rv" style="--i:1">איך מזמינים ערס?</h2><p class="rv" style="--i:2"><button type="button" class="btn fill summon" data-do>ככה</button></p></div>
  </div>`, 'demo');

// בוחרים בלגן, והערס עונה
const services = beat('services', { cam: 'low', t: 0, mode: 'day', act: 'svc' }, `
  <div class="sheetbox">
    <header class="sec-head">
      <div><p class="kicker rv">מה הבלגן?</p><h2 class="rv" style="--i:1">תשעה שירותים. אח אחד.</h2></div>
      <span class="big-num rv" style="--i:2" aria-hidden="true">9</span>
    </header>
    <ul class="svc">${SERVICES.map(([name, say], i) => `<li class="rv" style="--i:${i + 2}"><button type="button" aria-pressed="false" data-name="${name}" data-say="${say}"><span>${name}</span>${ico('i' + (i + 1), 'ico big')}</button></li>`).join('')}</ul>
    <p class="say svc-say rv" style="--i:11" aria-live="polite">״מה הבלגן אח שלי?״</p>
  </div>`);

// בוחרים חבילה
const packs = beat('packs', { cam: 'low2', t: 0, mode: 'day', act: 'pack' }, `
  <header class="sec-head"><div><p class="kicker rv">חבילות ומחירים</p><h2 class="rv" style="--i:1">תבחר חבילה.</h2></div></header>
  <div class="pack-row">${PACKS.map((p, i) => `
    <div class="rv" style="--i:${i + 2}"><article class="pack" role="button" tabindex="0" aria-pressed="false" data-name="${p.name}" data-car="${p.car}" data-text="${p.text}">
      <h3>${p.name}</h3>
      <p class="price" ${BIG}><span dir="ltr">${p.price}</span><small>₪</small></p>
    </article></div>`).join('')}
  </div>
  <p class="pack-text rv" style="--i:5" aria-live="polite"></p>
  <p class="fine rv" style="--i:6">המחיר סופי. עד שהוא מגיע.</p>`, 'packages');

// גוררים את "תנדור", וההזמנה יוצאת
const go = beat('sheet-beat', { cam: 'depart', t: 0.035, mode: 'day', act: 'nador' }, `
  <div class="sheet ink">
    <div class="go-main">
      <p class="kicker rv"><span class="t-a">ההזמנה שלך</span><span class="t-b">ההזמנה התקבלה</span></p>
      <h2 class="giant rv" style="--i:1" ${BIG}><span class="t-a">סגרנו?</span><span class="t-b">הוא בדרך.</span></h2>
      <button type="button" class="nador t-a rv" style="--i:2"><span class="n-label">תנדור</span><i class="n-thumb" aria-hidden="true">${ico('arrow')}</i></button>
      <p class="say t-b">״בקבא נודר עבריינים דוקר.״</p>
    </div>
    <dl class="receipt rv" style="--i:2">
      <div><dt>בלגן</dt><dd data-bind="svc">שולחן</dd></div>
      <div><dt>חבילה</dt><dd data-bind="pack">Premium</dd></div>
      <div><dt>ערס</dt><dd data-bind="ars">מי שפנוי</dd></div>
      <div><dt>רכב</dt><dd data-bind="car">סיאט איביזה</dd></div>
      <div><dt>אחריות</dt><dd>באמא שלו</dd></div>
    </dl>
  </div>`, 'go');

// "תרים אליו", והערס מדבר
const team = TEAM.map((w, i) => beat('worker', { cam: i % 2 ? 'chaseB' : 'chaseA', t: (0.07 + i * 0.047).toFixed(3), mode: 'day', pin: 1, act: 'reveal' }, `
  <div class="panel">
    <figure class="mug rv">${img(w.photo, `${w.who} בתפקיד ${w.nick}`)}</figure>
    <div class="who">
      <p class="kicker rv" style="--i:1">מי מגיע אליך · ${w.n} מתוך ${TEAM.length}</p>
      <p class="num rv" style="--i:1" aria-hidden="true">${w.n}</p>
      <h2 class="rv" style="--i:2">${w.nick}</h2>
      <p class="role rv" style="--i:3">${w.role} · בתפקיד: ${w.who}</p>
      <p class="rate rv" style="--i:3"><b dir="ltr">${w.rate.toFixed(1)}</b><span class="stars" style="--r:${w.rate}" role="img" aria-label="דירוג ${w.rate.toFixed(1)} מתוך 5"><i></i></span></p>
      <div class="talk rv" style="--i:4"><p class="t-a">${act(w.f ? 'תרים אליה' : 'תרים אליו', 'fill', true)}</p><p class="say t-b">״${w.say}״</p></div>
      ${w.line ? `<p class="line t-b">${w.line}</p>` : ''}
      ${w.review ? `<blockquote class="t-b"><small>ביקורת לקוח</small>״${w.review}״</blockquote>` : ''}
    </div>
  </div>`, i === 0 ? 'team' : '')).join('\n');

// התראות שעונים עליהן
const note = (i, kind, body) => beat('joke', { cam: 'side', t: (0.585 + i * 0.03).toFixed(3), mode: 'day', pin: 1, act: kind }, `
  <div class="note rv">
    <p class="note-top">${ico('pin')}<b>GETARS</b><span>עיכובים בדרך · ${i + 1} מתוך 3</span></p>
    ${body}
  </div>`, i === 0 ? 'delays' : '');
const jokes = [
  note(0, 'reveal', `${img('joke1.webp', 'שלושה ערסים בשורה במספרה, באמצע תספורת')}<h2>כולם <mark>בתספורת.</mark></h2><p class="sub">שישי בצהריים. אין ערסים באזור.</p><p class="t-a">${act('באמא אחי?')}</p><p class="say t-b">״נשבע ביקר שלי. שתי דקות סוגר דירוג.״</p>`),
  note(1, 'reveal', `${img('joke2.webp', 'שני ערסים מתחבקים ברחוב, והלקוח מחכה מאחור')}<h2>הזמנת שניים? <mark>הם מכירים.</mark></h2><p class="sub">45 דקות על המשפחה.</p><p class="t-a">${act('נו ומה איתי?')}</p><p class="say t-b">״שנייה אח שלי. אתה הבן דוד של מוטי?!״</p>`),
  note(2, 'cancel', `<h2>רוצה <mark>לבטל?</mark></h2><p class="say cancel-say t-b" aria-live="polite" data-lines="מה זה מבטל? פגעתי בך?|תנדור שאתה מבטל.|אין ביטולים. אני למטה." data-ok="ידעתי. אח שלי היקר."></p><p class="note-btns"><button type="button" class="btn line" data-no>בטל</button><button type="button" class="btn fill" data-ok>עזוב, שיבוא</button></p>`),
].join('\n');

// המתמקח מוריד את שני המיליון לאלפיים
const invest = [
  beat('invest', { cam: 'mapN', t: 0.76, mode: 'night', act: 'money' }, `
  <p class="kicker rv">עצירה אצל המשקיעים</p>
  <h2 class="money rv" style="--i:1" ${BIG}><span dir="ltr">2,000,000</span><small>₪</small></h2>
  <p class="lead t-a rv" style="--i:2">תמורת 10% מהמניות.</p>
  <p class="t-a rv" style="--i:3">${act('תביא את המתמקח', 'fill', true)}</p>
  <p class="say t-b">״אלפיים. מזומן. ואני בא לקחת.״</p>`, 'invest'),
  beat('offer', { cam: 'mapN2', t: 0.8, mode: 'night' }, `
  <figure class="pouch rv">${img('pouch.webp', 'פאוץ\' שחור עם שרשרת זהב, משקפי שמש ותליון בצורת סיכת מיקום')}</figure>
  <div class="bubble-wrap">
    <p class="kicker rv">הצעה נגדית · 04 המתמקח</p>
    <blockquote class="bubble rv" style="--i:1">״וגם את הפאוץ'.״</blockquote>
  </div>`),
].join('\n');

// מדרגים את הערס. הוא מתקן לחמש
const arrive = beat('sheet-beat', { cam: 'arrive', t: 1, mode: 'night', pin: 2, act: 'rate' }, `
  <div class="sheet ground">
    <div>
      <p class="kicker rv">הגעת ליעד</p>
      <h2 class="giant sm rv" style="--i:1" ${BIG}>הוא כבר למטה.</h2>
      <p class="say rv" style="--i:2">״רד רד, אני על אדום לבן.״</p>
    </div>
    <div class="rate-me rv" style="--i:3">
      <p class="kicker">דרג את הערס</p>
      <p class="rate-in">${[1, 2, 3, 4, 5].map((n) => `<button type="button" aria-label="${n} מתוך 5">★</button>`).join('')}</p>
      <p class="say rate-say t-b" aria-live="polite" data-five="ידעתי. אח שלי היקר.">״חמש. תיקנתי לך אח שלי היקר.״</p>
    </div>
  </div>`, 'arrive');

const freha = beat('freha', { cam: 'mapF', t: 1, mode: 'freha' }, `
  <div class="hero-name" aria-hidden="true">${'GETFREHA'.split('').map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>
  <div class="hero-fig">${img('freha.webp', 'תיק ורוד עם שרשרת זהב, משקפי שמש ואותה סיכת מיקום')}</div>
  <div class="hero-copy">
    <p class="kicker rv">היעד הבא · 2028</p>
    <h2 class="rv" style="--i:1">GetFreha. <mark>אפליקציית ההמשך.</mark></h2>
    <p class="lead rv" style="--i:2">״אין צורך לשתף מיקום. היא כבר יודעת איפה אתה.״</p>
  </div>
  <footer class="foot"><p>פרודיה לסילבסטר 2027. GetArs הוא לא עסק אמיתי, ואף ערס לא נפגע בהכנת הדף.</p></footer>`, 'next');

const html = `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GetArs · ערס לפי דרישה</title>
<meta name="description" content="GetArs: אפליקציה להזמנת ערסים לפי דרישה. פרודיה לסילבסטר 2027.">
<meta name="robots" content="noindex">
<link rel="preload" href="fonts/karantina-hebrew-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/karantina-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/site.css">
<script>document.documentElement.classList.add('js')</script>
<script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>
<a class="skip" href="#main">דלגו לתוכן</a>
<div class="sky" aria-hidden="true"></div>
<canvas id="world" aria-hidden="true"></canvas>
<div id="loader" role="status" aria-live="polite">
  <svg class="l-pin" aria-hidden="true"><use href="#pin"/></svg>
  <p>מאתר נהוראי באזור שלך</p>
  <div class="l-bar"><i></i></div>
</div>
<header class="top">
  <a class="logo" href="#top" aria-label="GetArs, לראש הדף"><span dir="ltr">GETARS</span>${ico('pin')}</a>
  <p class="eta">${ico('pin')}זמן הגעה: <b id="eta">2 דקות נודר</b></p>
  <div class="top-end">
    <p class="tag">פרודיה · סילבסטר 2027</p>
    <div class="dj">
      <button class="dj-btn" type="button" aria-pressed="false" aria-label="מוזיקה: בלבלי אותו, קובי פרץ" title="מוזיקה (M)" data-track="5ZtjKwDJu2fEINOxtCgeKA"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3v11.1A3.5 3.5 0 1 0 11 17V7h8v5.1A3.5 3.5 0 1 0 21 15V3H9z"/></svg></button>
      <div class="dj-dock" inert><div></div></div>
    </div>
  </div>
</header>
<div class="route" aria-hidden="true"><i></i>${ico('pin')}</div>
<main id="main">
${hero}
${story}
${pick}
${services}
${packs}
${go}
${team}
${jokes}
${invest}
${arrive}
${freha}
</main>
<script type="module" src="js/app.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('index.html', html.length, 'beats', (html.match(/class="beat /g) || []).length, 'acts', (html.match(/data-act=/g) || []).length);
