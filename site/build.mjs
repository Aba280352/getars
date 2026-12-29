// בונה את index.html מהתוכן שכאן. מריצים: node build.mjs
// כל הטקסטים מהקונספט של עידו. מה שמסומן NEW נכתב על ידי Claude ומחכה לאישור.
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

const SERVICES = ['השגת שולחן במסעדה מלאה', 'כניסה למועדונים בלי לעמוד בתור', 'התמקחות על מחירים', 'טיפול בסכסוכי שכנים', 'ביטול מנויים מול שירות לקוחות', 'הכוונה בחניה', 'ויכוחים על חלוקת חשבון במסעדה', 'זיהוי אנשים חשודים בסטורי באינסטגרם', 'מוזיקה לאירועים'];

const PACKS = [
  { name: 'Basic', price: '29.90', text: 'מגיע בכפכפים עם פאוץ\'. מכיר את החוק לפי מה שחבר סיפר לו.' },
  { name: 'Premium', price: '69.90', text: 'מגיע בסיאט איביזה עם שני בני דודים, שאחד מהם עובד בעירייה.', main: true },
  { name: 'VIP', price: '149.90', text: 'מכיר אישית את הבעלים, גם אם המקום נפתח הבוקר.' },
];

// השיוך לכינויים הוא של Claude (עידו נתן שמות לפי סדר התמונות). מחליפים כאן שורה, ומריצים שוב.
const TEAM = [
  { n: '01', nick: 'עידו הקטן', role: 'סכסוכי שכנים', rate: 4.8, line: 'גובה 1.70 ונוכחות של 2.15.', review: 'הזמנתי אותו לדבר עם השכן. עכשיו אני עובר דירה.', say: 'אח יקר, אני מדבר איתך יפה. זה היפה.', who: 'עידו', photo: 'w01.webp' },
  { n: '02', nick: 'המקושר', role: 'כניסה למועדונים', rate: 4.2, say: 'תגיד שאתה איתי. שואלים מי זה אני? תגיד אח שלו.', who: 'אורי', photo: 'w02.webp' },
  { n: '03', nick: 'החיישן', role: 'הכוונה בחניה', rate: 2.1, say: 'בוא בוא בוא, יש לך ים. הופה.', review: 'שאלתי כמה נשאר לי מאחורה. הוא אמר: רק הפנס השמאלי.', who: 'מקס', photo: 'w06.webp' },
  { n: '04', nick: 'המתמקח', role: 'משא ומתן', rate: 4.9, review: 'הוא הוריד את המחיר בחצי. אני הייתי המוכר.', say: 'כמה? לא, כמה לאח שלך?', who: 'אלון', photo: 'w04.webp' },
  { n: '05', nick: 'המנתקת', role: 'ביטול מנויים', rate: 3.6, review: 'ביקשתי שתנתק אותי מהכבלים. היא סגרה לי טריפל. אין לי טלוויזיה.', say: 'חיים שלי, אני לא מנתקת עד שאתה מנתק אותי.', who: 'נועה', photo: 'w05.webp' },
  { n: '06', nick: 'המנהלת', role: 'שירות לקוחות', rate: 5.0, line: 'אחרי רבע שעה של שיחה, המנהל ביקש לדבר עם מישהו מעליה.', say: 'נשמה, תעבירי אותי למנהל. ותגידי לו שישב.', who: 'תום', photo: 'w03.webp' },
  { n: '07', nick: 'רואת החשבון', role: 'חלוקת חשבון במסעדות', rate: 4.7, line: 'מחזיקה בהוכחות מצולמות למי שאכל מהצ\'יפס.', say: 'מי נגע בצ\'יפס? באמא שלי, אני רק שואלת.', who: 'ספיר', photo: 'w07.webp' },
  { n: '08', nick: 'החוקרת', role: 'זיהוי אנשים בסטורי', rate: 5.0, line: 'מסוגלת לזהות אקס של חברה מתמונה של מרפק בלבד.', say: 'נודרת לך, את המרפק הזה אני מכירה.', who: 'קורל', photo: 'w08.webp' },
  { n: '09', nick: 'הדי־ג\'יי', role: 'מוזיקה לאירועים', rate: 3.9, line: 'כשהשכנים דופקים בקיר, הוא מתלהב שהם בקצב.', say: 'שכן, אתה איתנו? תדפוק עוד פעם!', who: 'איתי', photo: 'w09.webp' },
  { n: '10', nick: 'זה שכבר למטה', role: 'הגעה מיידית', rate: 1.0, line: 'אומר לך לרדת כי הוא כבר הגיע, אבל מתברר שהוא בכלל למטה בבניין שלו.', say: 'אחי אני למטה. איפה אתה? איזה בניין?', photo: 'joke3.webp', stock: true },
];

const beat = (cls, attrs, inner, id = '') => `<section class="beat ${cls}"${id ? ` id="${id}"` : ''} ${Object.entries(attrs).map(([k, v]) => `data-${k}="${v}"`).join(' ')}>\n${inner}\n</section>`;
const rv = (i) => `class="rv" style="--i:${i}"`;

const hero = beat('hero', { cam: 'map', t: 0, mode: 'day' }, `
  <div class="hero-name" aria-hidden="true">${'GETARS'.split('').map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>
  <div class="hero-fig">${img('hero.webp', 'ערס עם פאוץ\' ומשקפי שמש יוצא מתוך טלפון שמציג מפה וסיכת מיקום', '', true)}</div>
  <svg class="stamp" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#circ" textLength="284">GETARS · 31.12 · GETARS · 2027 · </textPath></text><use href="#pin" x="48" y="42" width="24" height="32"/></svg>
  <div class="hero-copy">
    <p class="kicker">ערס לפי דרישה</p>
    <h1>למה להסתבך כשאפשר <mark>לקרוא לאח?</mark></h1>
  </div>
  <div class="hero-cta">
    ${btn('להזמנת ערס', '#packages')}
    <p class="hint">גוללים למטה, או לוחצים על רווח</p>
  </div>`, 'top');

const story = [
  beat('story', { cam: 'story', t: 0, mode: 'day' }, `
  <figure ${rv(0)}>${img('story1.webp', 'מארחת בכניסה למסעדה מלאה מסמנת שאין מקום')}</figure>
  <div class="story-copy">
    <p class="kicker rv" style="--i:1">מי זה הערס</p>
    <p class="time rv" style="--i:2" dir="ltr" data-layout-ok="מספר ענק בגובה שורה הדוק, נבדק בצילום">21:30</p>
    <h2 class="rv" style="--i:3">31.12. מסעדה מלאה.</h2>
    <p class="lead rv" style="--i:4">במקום להזמין נהג או שליח, מזמינים ערס שיטפל במקומך בסיטואציות לא נעימות.</p>
  </div>`),
  beat('story flip', { cam: 'story2', t: 0, mode: 'day' }, `
  <figure ${rv(0)}>${img('story2.webp', 'שולחן ענק ושמח במסעדה, ובמרכזו ערס עם פאוץ\'')}</figure>
  <div class="story-copy">
    <p class="kicker rv" style="--i:1">שתי דקות אחרי</p>
    <p class="time rv" style="--i:2" dir="ltr" data-layout-ok="מספר ענק בגובה שורה הדוק, נבדק בצילום">21:32</p>
    <h2 class="rv" style="--i:3">יש שולחן.</h2>
    <p class="say rv" style="--i:4">״סידרתי לך שולחן אח שלי. אל תשאל איך.״</p>
  </div>`),
].join('\n');

const services = beat('services', { cam: 'low', t: 0, mode: 'day' }, `
  <div class="sheetbox">
    <header class="sec-head">
      <div><p class="kicker rv">מה הוא עושה</p><h2 class="rv" style="--i:1">תשעה שירותים. אח אחד.</h2></div>
      <span class="big-num rv" style="--i:2" aria-hidden="true">9</span>
    </header>
    <ul class="svc">${SERVICES.map((s, i) => `<li class="rv" style="--i:${i + 2}">${ico('i' + (i + 1), 'ico big')}<span>${s}</span></li>`).join('')}</ul>
  </div>`);

const packs = beat('packs', { cam: 'low2', t: 0, mode: 'day' }, `
  <header class="sec-head"><div><p class="kicker rv">חבילות ומחירים</p><h2 class="rv" style="--i:1">בוחרים חבילה. הוא כבר יוצא.</h2></div></header>
  <div class="pack-row">${PACKS.map((p, i) => `
    <article class="pack${p.main ? ' main' : ''} rv" style="--i:${i + 2}">
      <h3>${p.name}</h3>
      <p class="price" data-layout-ok="מספר ענק בגובה שורה הדוק, נבדק בצילום"><span dir="ltr">${p.price}</span><small>₪</small></p>
      <p>${p.text}</p>
      ${p.main ? btn('סגור, שיבוא', '#go') : ''}
    </article>`).join('')}
  </div>
  <p class="fine rv" style="--i:5">המחיר סופי. עד שהוא מגיע.</p>`, 'packages');

const go = beat('sheet-beat', { cam: 'depart', t: 0.035, mode: 'day' }, `
  <div class="sheet ink">
    <div>
      <p class="kicker rv">ההזמנה התקבלה</p>
      <h2 class="giant rv" style="--i:1" data-layout-ok="מספר ענק בגובה שורה הדוק, נבדק בצילום">הוא בדרך.</h2>
    </div>
    <dl class="receipt rv" style="--i:2">
      <div><dt>חבילה</dt><dd>Premium</dd></div>
      <div><dt>רכב</dt><dd>סיאט איביזה</dd></div>
      <div><dt>נוסעים</dt><dd>שני בני דודים</dd></div>
      <div><dt>זמן הגעה</dt><dd>עוד 2 דקות</dd></div>
      <div><dt>אחריות</dt><dd>באמא שלו</dd></div>
    </dl>
  </div>`, 'go');

const team = TEAM.map((w, i) => beat('worker', { cam: i % 2 ? 'chaseB' : 'chaseA', t: (0.07 + i * 0.047).toFixed(3), mode: 'day', pin: 1 }, `
  <div class="panel">
    <figure class="mug rv">${img(w.photo, w.stock ? 'ערס מדבר בטלפון מתוך רכב צהוב' : `${w.who} בתפקיד ${w.nick}`)}</figure>
    <div class="who">
      <p class="kicker rv" style="--i:1">מי מגיע אליך · ${w.n} מתוך 10</p>
      <p class="num rv" style="--i:1" aria-hidden="true">${w.n}</p>
      <h2 class="rv" style="--i:2">${w.nick}</h2>
      <p class="role rv" style="--i:3">${w.role}${w.who ? ` · בתפקיד: ${w.who}` : ''}</p>
      <p class="rate rv" style="--i:3"><b dir="ltr">${w.rate.toFixed(1)}</b><span class="stars" style="--r:${w.rate}" role="img" aria-label="דירוג ${w.rate.toFixed(1)} מתוך 5"><i></i></span></p>
      ${w.say ? `<p class="say rv" style="--i:4">״${w.say}״</p>` : ''}
      ${w.line ? `<p class="line rv" style="--i:4">${w.line}</p>` : ''}
      ${w.review ? `<blockquote class="rv" style="--i:5"><small>ביקורת לקוח</small>״${w.review}״</blockquote>` : ''}
    </div>
  </div>`, i === 0 ? 'team' : '')).join('\n');

const note = (i, body) => beat('joke', { cam: 'side', t: (0.585 + i * 0.03).toFixed(3), mode: 'day', pin: 1 }, `
  <div class="note rv">
    <p class="note-top">${ico('pin')}<b>GETARS</b><span>עיכובים בדרך · ${i + 1} מתוך 3</span></p>
    ${body}
  </div>`, i === 0 ? 'delays' : '');
const jokes = [
  note(0, `${img('joke1.webp', 'שלושה ערסים בשורה במספרה, באמצע תספורת')}<h2>ביום שישי בצהריים אין ערסים זמינים באזור שלך, <mark>כי כולם בתספורת.</mark></h2><p class="say">״אחי שתי דקות, רק סוגר דירוג.״</p>`),
  note(1, `${img('joke2.webp', 'שני ערסים מתחבקים ברחוב, והלקוח מחכה מאחור')}<h2>אם מזמינים שני ערסים יחד, הם מגלים שהם מכירים ומדברים <mark>45 דקות על המשפחה.</mark></h2><p class="say">״לא נכון, אתה הבן דוד של מוטי?!״</p>`),
  note(2, `<h2>אפשר לבטל הזמנה, אבל צריך <mark>להגיד לערס בעצמך</mark> שאתה מבטל.</h2><p class="say">״מה זה מבטל? פגעתי בך?״</p><p class="note-btns"><span class="btn line" aria-hidden="true">אני אגיד לו</span><span class="btn fill" aria-hidden="true">עזוב, שיבוא</span></p>`),
].join('\n');

const invest = [
  beat('invest', { cam: 'mapN', t: 0.76, mode: 'night' }, `
  <p class="kicker rv">עצירה אצל המשקיעים</p>
  <h2 class="money rv" style="--i:1" data-layout-ok="מספר ענק בגובה שורה הדוק, נבדק בצילום"><span dir="ltr">2,000,000</span><small>₪</small></h2>
  <p class="lead rv" style="--i:2">שני מיליון שקל תמורת 10% מהמניות.</p>`, 'invest'),
  beat('offer', { cam: 'mapN2', t: 0.8, mode: 'night' }, `
  <figure class="pouch rv">${img('pouch.webp', 'פאוץ\' שחור עם שרשרת זהב, משקפי שמש ותליון בצורת סיכת מיקום')}</figure>
  <div class="bubble-wrap">
    <p class="kicker rv">הצעה נגדית · 04 המתמקח</p>
    <blockquote class="bubble rv" style="--i:1">״שני מיליון? אח יקר, אלפיים מזומן עכשיו ביד, ואני גם בא לקחת.״</blockquote>
    <p class="lead rv" style="--i:2">הוא מבקש גם את הפאוץ'.</p>
  </div>`),
].join('\n');

const arrive = beat('sheet-beat', { cam: 'arrive', t: 1, mode: 'night', pin: 2 }, `
  <div class="sheet ground">
    <div>
      <p class="kicker rv">הגעת ליעד</p>
      <h2 class="giant sm rv" style="--i:1" data-layout-ok="מספר ענק בגובה שורה הדוק, נבדק בצילום">הוא כבר למטה.</h2>
      <p class="say rv" style="--i:2">״רד רד, אני על אדום לבן.״</p>
    </div>
    <div class="rv" style="--i:2">${btn('להזמנת ערס', '#packages', 'fill dark')}</div>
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
  <p>מאתר ערס באזור שלך</p>
  <div class="l-bar"><i></i></div>
</div>
<header class="top">
  <a class="logo" href="#top" aria-label="GetArs, לראש הדף"><span dir="ltr">GETARS</span>${ico('pin')}</a>
  <p class="eta">${ico('pin')}זמן הגעה: <b id="eta">2 דקות, נודר</b></p>
  <p class="tag">פרודיה · סילבסטר 2027</p>
</header>
<div class="route" aria-hidden="true"><i></i>${ico('pin')}</div>
<main id="main">
${hero}
${story}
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
console.log('index.html', html.length, 'beats', (html.match(/class="beat /g) || []).length);
