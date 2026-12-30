// בונה את index.html מהתוכן שכאן. מריצים: node build.mjs
// הדף הוא אפליקציה: מסכים (data-view) בתוך טלפון. במסך רחב הטלפון באמצע, ומשני הצדדים כותרת ענקית והערס שנבחר.
// הלוגיקה ב-js/app.js. האפיון ב-1-אפיון/אפיון-אפליקציה.md.
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const ds = fs.readFileSync(path.join(here, '..', '2-מיתוג', 'מערכת-עיצוב.html'), 'utf8');
const symbols = (ds.match(/<symbol[\s\S]*?<\/symbol>/g) || []).join('\n');
const sizes = JSON.parse(fs.readFileSync(path.join(here, 'img', 'sizes.json'), 'utf8'));
const qrFile = path.join(here, 'img', 'qr.svg');
const qr = fs.existsSync(qrFile) ? fs.readFileSync(qrFile, 'utf8').replace(/<\?xml[^>]*>/, '') : '';
const img = (name, alt, cls = '') => { const [w, h] = sizes[name]; return `<img src="img/${name}" alt="${alt}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''} decoding="async">`; };
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// לכל קטלה: שם קצר, מה הערס עונה בסוף, מה הוא עושה בשבילך, ושאלה עם שלוש תשובות
const SERVICES = [
  ['שולחן', 'סגור. יש שולחן.', 'ערס שמשיג לך שולחן במסעדה מלאה.', 'כמה אתם?', ['זוג', 'ארבעה', 'כל השבט']],
  ['כניסה למועדון', 'נכנסים. בלי תור.', 'ערס שמכניס אותך למועדון.', 'מי נכנס?', ['רק אני', 'אני והחברים', 'גם בן דוד שלי']],
  ['מחיר', 'מחיר אח. נודר.', 'ערס שמוריד לך את המחיר.', 'על מה מתמקחים?', ['טלפון', 'אוטו', 'שווארמה']],
  ['שכנים', 'אני יורד אליו.', 'ערס שמדבר עם השכן במקומך.', 'מה השכן עושה?', ['עושה רעש', 'תופס לי חניה', 'קודח בשבת']],
  ['מנוי', 'מנתקים. באמא.', 'ערס שמבטל לך מנוי.', 'ממה מתנתקים?', ['חדר כושר', 'כבלים', 'סלולר']],
  ['חניה', 'סע סע סע. עוד.', 'ערס שמכוון אותך בחניה.', 'כמה מקום יש?', ['בקושי', 'אין מקום', 'נכניס בכוח']],
  ['חשבון', 'מי אכל משלם.', 'ערס שמחלק את החשבון בין כולם.', 'מי לא שילם?', ['בן דוד שלי', 'זה שבשירותים', 'אף אחד']],
  ['ריגול', 'מי זאת? בודק.', 'ערס שמגלה מי זה מתמונה אחת.', 'על מי מרגלים?', ['האקס', 'השכן', 'מישהו מהסטורי']],
  ['רמקול', 'איפה הכפיים?!', 'ערס שמביא רמקול ועושה שמח.', 'איפה השמח?', ['בבית', 'בים', 'באוטו']],
];
// השאלה השנייה זהה לכולם
const MOOD = ['כמה עצבים להביא?', ['קצת', 'הרבה', 'עד הסעיף']];
// חדשות: כל כתבה היא מקרה שצריך בו ערס. to/job: על הכפתור ובהזמנה. svc: הקטלה הקרובה. ars: מי מתאים (0 עד 9). end: איך זה נגמר, בקבלה.
// הכתבה של ספיר לפי בקשת עידו, בלי שם משפחה, בלי בית הספר ובלי פרטים על המורה. השאר מומצא
const NEWS = [
  { tag: 'חינוך', img: 'n1.webp', alt: 'מורה עם אף ושפם מפלסטיק מצביעה על עצמה מול כיתה', title: 'מורה אמרה לכיתה שהיא ספיר.', body: 'ספיר עמדה שם.', chat: [['ספיר', 'אני עצבנית טילים שיואו'], ['', 'למה לב דלנו'], ['ספיר', 'יש מורה שמנסה לקחת לי את התפקיד חחחחח']], to: 'לספיר', job: 'להציל את ספיר', svc: 3, ars: 0, end: 'הערס נכנס לכיתה ואמר שהוא המורה. היא הבינה.' },
  { tag: 'אוכל', img: 'n2.webp', alt: 'גבר מסתכל המום על פיתה עם פלאפל', title: 'הזמין שווארמה. קיבל פלאפל.', body: 'דודו פתח את השקית. השליח כבר היה בחיפה.', chat: [['דודו', 'זה ירוק מבפנים'], ['', 'אולי זה שווארמה צמחונית'], ['דודו', 'אל תדבר איתי']], to: 'לדודו', job: 'שווארמה לדודו', svc: 2, ars: 5, end: 'דודו קיבל שווארמה. וגם את הקטנוע.' },
  { tag: 'שכונה', img: 'n3.webp', alt: 'שכן בפיג׳מה עם מקדחה ליד קיר מלא חורים', title: 'השכן קודח שלוש שנים. עוד לא תלה כלום.', body: 'רותי שאלה מה הוא תולה. הוא אמר שעוד לא החליט.', chat: [['רותי', 'הוא התחיל שוב'], ['', 'השעה שש בבוקר'], ['רותי', 'הוא אומר שזה הצהריים שלו']], to: 'לרותי', job: 'שקט לרותי', svc: 3, ars: 8, end: 'הדי־ג׳יי הגיע עם רמקול. עכשיו השכן מתלונן.' },
  { tag: 'בריאות', img: 'n4.webp', alt: 'גבר מתגנב לפני סבתא בתור לרופא', title: 'אמר ״אני רק שאלה״. יצא אחרי שעה.', body: 'סבתא שושנה מחכה בתור מהבוקר. הוא שאל 40 שאלות.', chat: [['סבתא שושנה', 'הוא נכנס'], ['', 'סבתא תגידי משהו'], ['סבתא שושנה', 'אמרתי. הוא ביקש ממני מים']], to: 'לסבתא שושנה', job: 'תור לסבתא שושנה', svc: 1, ars: 1, end: 'המקושר אמר שהיא אח שלו. היא נכנסה ראשונה.' },
  { tag: 'תחבורה', img: 'n5.webp', alt: 'כיסא פלסטיק עם משקפי שמש תופס חניה', title: 'כיסא פלסטיק תפס חניה. כבר שבועיים.', body: 'מוטי עשה 19 סיבובים. לכיסא יש תו דייר.', chat: [['מוטי', 'הוא לא זז'], ['', 'דיברת איתו יפה?'], ['מוטי', 'הוא לא עונה']], to: 'למוטי', job: 'חניה למוטי', svc: 5, ars: 2, end: 'החיישן כיוון את מוטי. הכיסא מתחת לאוטו.' },
  { tag: 'כלכלה', img: 'n6.webp', alt: 'גבר ליד ערמת צלחות ריקות ואישה עם סלט קטן', title: 'אכל שלושה סטייקים. ואז אמר ״נחלק שווה״.', body: 'שירה אכלה סלט. העגבנייה עלתה לה 180 שקל.', chat: [['שירה', 'אני אכלתי עגבנייה'], ['', 'אבל נגעת בלחם'], ['שירה', 'הרחתי אותו']], to: 'לשירה', job: 'צדק לשירה', svc: 6, ars: 6, end: 'רואת החשבון שלפה צילום. הוא שילם על כולם.' },
  // הכתבות של עידו על החברים (30.12): העובדות שלו, הבדיחות מסביב לאישורו. שמות פרטיים בלבד
  { tag: 'ספורט', img: 'r7.webp', alt: 'עידו תופס את הראש מול קבלה ארוכה ליד המבורגר ענק', title: 'עידו הפסיד בצ׳לנג׳ ביומנגס. המנה עלתה לו 1,500 שקל.', body: 'הוא היה בטוח שהוא גומר אותה. היא גמרה אותו.', chat: [['עידו', 'אני רק נח רגע'], ['', 'אחי אתה בביס הראשון'], ['עידו', 'תביאו עוד קטשופ']], to: 'לעידו', job: 'להחזיר לעידו 1,500 שקל', svc: 2, ars: 3, end: 'המתמקח ירד ל־40 שקל. ועידו קיבל עודף.' },
  { tag: 'שחמט', img: 'r8.webp', alt: 'מקס תופס את הראש מול ילד קטן שניצח אותו בשחמט', title: 'מקס הפסיד לילד מחוג שחמט.', body: 'הילד ניצח ושתה מיץ באותו זמן. איך מקס יחזיר את הכבוד?', chat: [['מקס', 'הוא אכל לי את הסוס'], ['', 'ככה משחקים שחמט'], ['מקס', 'אז שיגיד לפני']], to: 'למקס', job: 'להחזיר למקס את הכבוד', svc: 3, ars: 0, end: 'עידו הקטן בא לדבר עם הילד. גם הוא הפסיד.' },
  { tag: 'שלום בית', img: 'r9.webp', alt: 'חתול ג׳ינג׳י וחתול שחור בחולצות שופט מפרידים בין אלון לנועה על הספה', title: 'אלון ונועה רבו. החתולים הפרידו.', body: 'צ׳יטוס הג׳ינג׳י תפס את אלון. נואר השחור תפס את נועה.', chat: [['אלון', 'צ׳יטוס לקח לי את השלט'], ['', 'מי התחיל?'], ['נועה', 'נואר אמר לי לא לענות']], to: 'לאלון ונועה', job: 'שלום בית לאלון ונועה', svc: 3, ars: 5, end: 'המנהלת ביקשה לדבר עם מי שאחראי. צ׳יטוס הרים כפה.' },
  { tag: 'רפואה', img: 'r10.webp', alt: 'איתי עושה פרצוף חולה במיטה ולבוש למסיבה', title: 'איתי אמר שהוא חולה לפני הסילבסטר. הוא שיקר לכולם.', body: 'המדחום הראה 40. המנורה הראתה אותו דבר.', chat: [['איתי', 'אני גמור לא אגיע'], ['', 'שומעים אצלך רמקול'], ['איתי', 'זה השיעול שלי']], to: 'לאיתי', job: 'להוציא את איתי מהמיטה', svc: 8, ars: 9, end: 'גלי צעקה שהיא למטה. איתי ירד תוך דקה. הוא כבר היה לבוש.' },
  { tag: 'השכלה', img: 'r11.webp', alt: 'קורל עם גלימה ותעודות מבוהלת מערמה של ספרים', title: 'קורל סיימה את התואר. שכחה שצריך גם תואר חמישי.', body: 'היא כבר זרקה את הכובע. עכשיו מחפשים אותו.', chat: [['קורל', 'סיימתי!!!'], ['', 'יש עוד אחד'], ['קורל', 'עוד אחד מה']], to: 'לקורל', job: 'תואר חמישי לקורל', svc: 1, ars: 1, end: 'המקושר מכיר את הדיקן. קורל פרופסור. באמא.' },
  { tag: 'רכילות', img: 'r12.webp', alt: 'קורל מחבקת דמות קרטון עם לב על הפנים ועידו מציץ מהווילון עם פרח', title: 'קורל מאוהבת ברן דנקר. ובגדה בו עם עידו.', body: 'רן דנקר עוד לא יודע. הוא גם לא יודע מי זאת קורל.', chat: [['קורל', 'אני ורן זה רציני'], ['', 'הוא מכיר אותך?'], ['קורל', 'עוד לא']], to: 'לקורל ועידו', job: 'לסדר את קורל ועידו', svc: 7, ars: 4, end: 'המנתקת ניתקה את קורל מרן דנקר. הוא לא הרגיש.' },
];
// סדר התצוגה. לא משנים את הסדר ב-NEWS: הזמנות שמורות בטלפונים מצביעות על המספר שם, אז כתבה חדשה נכנסת בסוף
const NEWS_ORDER = [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5];
const PACKS = [
  { name: 'Basic', price: '29.90', car: 'ברגל, בכפכפים', text: 'מגיע בכפכפים עם פאוץ\'. מכיר את החוק לפי מה שחבר סיפר לו.' },
  { name: 'Premium', price: '69.90', car: 'סיאט איביזה', text: 'מגיע בסיאט איביזה עם שני בני דודים, שאחד מהם עובד בעירייה.' },
  { name: 'VIP', price: '149.90', car: 'סיאט איביזה פרו מקס 360', text: 'מכיר אישית את הבעלים, גם אם המקום נפתח הבוקר.' },
];
// השיוך לכינויים הוא של Claude (עידו נתן שמות לפי סדר התמונות). x,y: המקום על המפה
const TEAM = [
  { n: '01', nick: 'עידו הקטן', role: 'סכסוכי שכנים', rate: 4.8, more: 'גובה 1.70 ונוכחות של 2.15.', say: 'אל תעלה לי על הסעיף.', who: 'עידו', photo: 'w01.webp', x: 60, y: 128 },
  { n: '02', nick: 'המקושר', role: 'כניסה למועדונים', rate: 4.2, say: 'תגיד שאמא שלו אוהבת אותי הוא יבין לבד', who: 'אורי', photo: 'w02.webp', x: 114, y: 154 },
  { n: '03', nick: 'החיישן', role: 'הכוונה בחניה', rate: 2.1, say: 'אחי שלי סע יש לך עוד אחורה סעעע', more: 'ביקורת לקוח: ״שאלתי כמה נשאר לי מאחורה. הוא אמר: רק הפנס השמאלי.״', who: 'מקס', photo: 'w06.webp', x: 248, y: 130 },
  { n: '04', nick: 'המתמקח', role: 'משא ומתן', rate: 4.9, more: 'ביקורת לקוח: ״הוא הוריד את המחיר בחצי. אני הייתי המוכר.״', say: 'כמה אחי? בספר תורה אין לי סכום כזה', who: 'אלון', photo: 'w04.webp', x: 300, y: 158 },
  { n: '05', nick: 'המנתקת', role: 'ביטול מנויים', rate: 3.6, more: 'ביקורת לקוח: ״ביקשתי שתנתק אותי מהכבלים. היא סגרה לי טריפל. אין לי טלוויזיה.״', say: 'חיים שלי, אני לא מנתקת עד שאתה מנתק אותי.', who: 'נועה', photo: 'w05.webp', f: true, x: 182, y: 122 },
  { n: '06', nick: 'המנהלת', role: 'שירות לקוחות', rate: 5.0, more: 'אחרי רבע שעה של שיחה, המנהל ביקש לדבר עם מישהו מעליה.', say: 'נשמה, תעבירי אותי למנהל. ותגידי לו שישב.', who: 'תום', photo: 'w03.webp', f: true, x: 58, y: 206 },
  { n: '07', nick: 'רואת החשבון', role: 'חלוקת חשבון במסעדות', rate: 4.7, more: 'מחזיקה בהוכחות מצולמות למי שאכל מהצ\'יפס.', say: 'לא אני בשוק אני המומה הלםםם', who: 'ספיר', photo: 'w07.webp', f: true, x: 122, y: 268 },
  { n: '08', nick: 'החוקרת', role: 'זיהוי אנשים בסטורי', rate: 5.0, more: 'מסוגלת לזהות אקס של חברה מתמונה של מרפק בלבד.', say: 'נודרת בקבא מצאתי רמזזז', who: 'קורל', photo: 'w08.webp', f: true, x: 186, y: 292 },
  { n: '09', nick: 'הדי־ג\'יי', role: 'מוזיקה לאירועים', rate: 3.9, more: 'כשהשכנים דופקים בקיר, הוא מתלהב שהם בקצב.', say: 'יא בן זו*** איזה דרופ אחי!!', who: 'איתי', photo: 'w09.webp', x: 252, y: 272 },
  { n: '10', nick: 'זאת שכבר למטה', role: 'הגעה מיידית', rate: 1.0, more: 'אומרת לך לרדת כי היא כבר הגיעה, אבל מתברר שהיא בכלל למטה בבניין שלה.', say: 'אחי אני למטה צא לפני שאדקור אותך', who: 'גלי', photo: 'w10.webp', f: true, x: 302, y: 216 },
];
// טקסטים חדשים שנכתבו לאפליקציה (30.12), לאישור עידו. בנויים מהמילים שלו: נודר, אח שלי היקר, באמא אחי?, נשבע ביקר שלי, תנדור
const CHAT = {
  quick: [['איפה אתה?', 'שתי דקות נודר.'], ['אתה באמת בדרך?', 'נשבע ביקר שלי. יוצא.'], ['כמה זה יעלה לי?', 'מחיר אח. נודר.']],
  any: ['באמא אחי?', 'סגור אח שלי היקר.', 'מה אתה לחוץ? תנדור.', 'נשבע ביקר שלי.'],
};
const TIPS = [['5', 'חמש שקל? באמא אחי?'], ['20', 'כבוד אח שלי היקר.'], ['50', 'מלך. נשבע ביקר שלי.'], ['0', 'אין בלי. תנדור.']];
const ME = { x: 180, y: 208 };

// המפה שבתוך האפליקציה: רחובות, מסלול, אני, ועשרה נהוראים
const V = [40, 112, 180, 250, 318], H = [34, 96, 152, 208, 268, 330, 400];
const map = `<svg viewBox="0 0 360 440" preserveAspectRatio="xMidYMin slice">
  <defs><clipPath id="av"><circle r="16"/></clipPath></defs>
  <rect width="360" height="440" class="m-bg"/>
  <g class="m-st">${[-104, -32, ...V, 390, 462].map((x) => `<path d="M${x} -40V900"/>`).join('')}${[...H, 462, 524, 586, 648, 710].map((y) => `<path d="M-160 ${y}H520"/>`).join('')}<path d="M-160 328.4 520 207.6" class="m-av"/></g>
  <rect x="120" y="276" width="52" height="46" class="m-park"/><rect x="258" y="42" width="52" height="46" class="m-park"/>
  <path id="route" class="m-route" d="M0 0"/>
  <circle class="m-radar" cx="${ME.x}" cy="${ME.y}" r="12"/>
  <g class="m-me"><circle cx="${ME.x}" cy="${ME.y}" r="9" class="m-pulse"/><svg x="${ME.x - 9}" y="${ME.y - 24}" width="18" height="24"><use href="#pin"/></svg></g>
  ${TEAM.map((w, i) => `<g class="mp" data-i="${i}" style="--x:${w.x}px;--y:${w.y}px;--k:${i}"><g><circle r="19" class="mp-ring"/><image href="img/${w.photo}" x="-16" y="-16" width="32" height="32" preserveAspectRatio="xMidYMin slice" clip-path="url(#av)"/></g></g>`).join('\n  ')}
</svg>`;

const note = (id, pic, alt, h, sub, btn, say) => `
  <article class="note" data-note="${id}" inert>
    <p class="note-top">${ico('pin')}<b dir="ltr">GETARS</b><span>עיכובים בדרך</span></p>
    ${img(pic, alt)}
    <h3>${h}</h3><p class="sub">${sub}</p>
    <button type="button" class="btn fill" data-answer>${btn}</button>
    <p class="say" data-reply hidden>״${say}״</p>
  </article>`;

const screen = `
<div class="status" aria-hidden="true"><b id="clock" dir="ltr">21:30</b><i></i><span dir="ltr">5G</span></div>
<div class="map" aria-hidden="true">${map}</div>
<header class="app-top">
  <div class="slot"><i class="a-logo" aria-hidden="true" dir="ltr">GETARS${ico('pin')}</i><button type="button" class="ibtn up" data-up aria-label="חזרה">${ico('arrow', 'ico flip')}</button></div>
  <p class="eta">${ico('pin')}זמן הגעה: <b>2 דקות נודר</b></p>
  <div class="dj">
    <button class="ibtn dj-btn" type="button" aria-pressed="false" aria-label="מוזיקה: הנעימה של GTA San Andreas" title="מוזיקה (M)" data-track="724X0Tdkai2En19Vi1HGUH"><svg viewBox="0 0 24 24" aria-hidden="true" class="fillico"><path d="M9 3v11.1A3.5 3.5 0 1 0 11 17V7h8v5.1A3.5 3.5 0 1 0 21 15V3H9z"/></svg></button>
    <div class="dj-dock" inert><div></div></div>
  </div>
</header>

<section class="view v-splash" data-view="splash">
  <p class="s-logo" dir="ltr">GETARS${ico('pin')}</p>
  <p class="kicker">ערס לפי דרישה</p>
  <h1>למה להסתבך כשאפשר <mark>לקרוא לאח יקר?</mark></h1>
  <div class="s-btns">
    <button type="button" class="btn fill" data-go="home">להזמנת ערס${ico('arrow')}</button>
    <button type="button" class="btn line" data-install hidden>התקן את האפליקציה</button>
  </div>
  <p class="foot">פרודיה לסילבסטר 2027. GetArs הוא לא עסק אמיתי, ואף ערס לא נפגע בהכנת האפליקציה.</p>
</section>

<section class="sheet" data-view="home">
  <p class="kicker home-k">${TEAM.length} נהוראים באזור שלך</p>
  <h2>מה הקטלה?</h2>
  <button type="button" class="now" data-now hidden><img alt="" width="96" height="96"><span><b></b><i></i></span><em>החלף</em>${ico('arrow')}</button>
  <ul class="svc">${SERVICES.map(([name], i) => `<li><button type="button" aria-pressed="false" data-svc="${i}">${ico('i' + (i + 1), 'ico big')}<span>${name}</span></button></li>`).join('')}</ul>
</section>

<section class="sheet" data-view="ask">
  <p class="kicker ask-k"></p>
  <div class="ask-h"><i class="disc" aria-hidden="true"><svg><use href="#i1"/></svg></i><h2></h2></div>
  <p class="ask-q" aria-live="polite"></p>
  <div class="opts">${[0, 1, 2].map((i) => `<button type="button" aria-pressed="false" data-opt="${i}"></button>`).join('')}</div>
</section>

<section class="sheet" data-view="search">
  <p class="kicker">הזמנה חדשה</p>
  <h2>מחפש נהוראי פנוי</h2>
  <div class="bar"><i></i></div>
</section>

<section class="sheet tall" data-view="pick">
  <div class="sheet-h"><h2>תבחר ערס.</h2><p class="count" dir="ltr"><b>01</b> / ${TEAM.length}</p></div>
  <div class="cards">${TEAM.map((w, i) => `
    <article class="card" data-i="${i}">
      <figure>${img(w.photo, `${w.who} בתפקיד ${w.nick}`)}<b aria-hidden="true">${w.n}</b></figure>
      <div class="c-body">
        <h3>${w.nick}</h3>
        <p class="c-role">${w.role} · בתפקיד: ${w.who}</p>
        <p class="rate"><b dir="ltr">${w.rate.toFixed(1)}</b><span class="stars" style="--r:${w.rate}" role="img" aria-label="דירוג ${w.rate.toFixed(1)} מתוך 5"><i></i></span></p>
        <p class="say">״${w.say}״</p>
      </div>
    </article>`).join('')}
  </div>
  <div class="pick-row">
    <button type="button" class="ibtn big" data-move="-1" aria-label="הערס הקודם">${ico('arrow', 'ico flip')}</button>
    <button type="button" class="btn fill" data-order>תזמין אותו</button>
    <button type="button" class="ibtn big" data-move="1" aria-label="הערס הבא">${ico('arrow')}</button>
  </div>
</section>

<section class="sheet" data-view="pack">
  <p class="kicker">חבילות ומחירים</p>
  <h2>תבחר חבילה.</h2>
  <div class="packs">${PACKS.map((p, i) => `<button type="button" class="pack" aria-pressed="false" data-pack="${i}"><span class="p-n">${p.name}</span><span class="p-car">${p.car}</span><b class="p-price"><span dir="ltr">${p.price}</span> ₪</b></button>`).join('')}</div>
  <p class="pack-text" aria-live="polite"></p>
  <button type="button" class="btn fill wide" data-go="confirm">שבועיים ניסיון חינם${ico('arrow')}</button>
  <p class="fine">המחיר סופי. עד שהוא מגיע.</p>
</section>

<section class="sheet ink" data-view="confirm">
  <p class="kicker">ההזמנה שלך</p>
  <h2 class="giant">סגרנו?</h2>
  <dl class="receipt">
    <div><dt>קטלה</dt><dd data-bind="svc"></dd></div>
    <div><dt>ערס</dt><dd data-bind="ars"></dd></div>
    <div data-mood><dt>עצבים</dt><dd data-bind="mood"></dd></div>
    <div><dt>חבילה</dt><dd data-bind="pack"></dd></div>
    <div><dt>רכב</dt><dd data-bind="car"></dd></div>
    <div><dt>אחריות</dt><dd>באמא שלו</dd></div>
  </dl>
  <button type="button" class="nador"><span class="n-label">תנדור</span><i class="n-thumb" aria-hidden="true">${ico('arrow')}</i></button>
</section>

<section class="sheet" data-view="ride">
  <p class="kicker">ההזמנה התקבלה</p>
  <h2 class="giant" data-bind="onway">הוא בדרך.</h2>
  <div class="driver"><img alt="" data-bind-src="photo" width="96" height="96"><p><b data-bind="ars"></b><span data-bind="car"></span></p><b class="d-eta">2 דקות נודר</b></div>
  <p class="say ride-say">״בקבא נודר עבריינים דוקר.״</p>
  <div class="ride-row"><button type="button" class="btn fill" data-chat>צ'אט</button><button type="button" class="btn line" data-cancel>בטל</button></div>
</section>

<section class="view v-chat" data-view="chat">
  <header class="chat-h"><button type="button" class="ibtn" data-back aria-label="חזרה למפה">${ico('arrow', 'ico flip')}</button><img alt="" data-bind-src="photo" width="72" height="72"><p><b data-bind="ars"></b><span>מקליד כבר שעה</span></p></header>
  <ol class="msgs" aria-live="polite"></ol>
  <div class="chat-f">
    <p class="quick">${CHAT.quick.map(([q], i) => `<button type="button" data-q="${i}">${q}</button>`).join('')}</p>
    <form class="chat-in"><input type="text" name="m" autocomplete="off" enterkeyhint="send" aria-label="הודעה לערס" placeholder="כתוב לו"><button type="submit" class="btn fill" aria-label="שלח">${ico('arrow')}</button></form>
  </div>
</section>

<section class="sheet" data-view="arrive">
  <p class="kicker">הגעת ליעד</p>
  <h2 class="giant" data-bind="down">הוא כבר למטה.</h2>
  <p class="say">״רד רד אני על אדום לבן.״</p>
  <p class="kicker k2">דרג את הערס</p>
  <p class="rate-in">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} מתוך 5">★</button>`).join('')}</p>
  <p class="say rate-say" aria-live="polite"></p>
  <div class="tipbox" hidden>
    <p class="kicker k2">טיפ</p>
    <p class="tips">${TIPS.map(([v], i) => `<button type="button" data-tip="${i}" aria-pressed="false">${v === '0' ? 'בלי' : `<span dir="ltr">${v}</span> ₪`}</button>`).join('')}</p>
    <p class="say tip-say" aria-live="polite"></p>
  </div>
  <button type="button" class="btn fill wide" data-go="receipt" hidden>סיום</button>
</section>

<section class="view v-receipt" data-view="receipt">
  <div class="paper">
    <p class="s-logo" dir="ltr">GETARS${ico('pin')}</p>
    <p class="kicker">קבלה · <span dir="ltr" data-bind="time"></span></p>
    <dl class="receipt">
      <div><dt>קטלה</dt><dd data-bind="svc"></dd></div>
      <div><dt>ערס</dt><dd data-bind="ars"></dd></div>
      <div><dt>חבילה</dt><dd data-bind="pack"></dd></div>
      <div><dt>טיפ</dt><dd data-bind="tip"></dd></div>
      <div><dt>זמן הגעה</dt><dd>2 דקות נודר</dd></div>
      <div class="sum"><dt>סה״כ</dt><dd data-bind="total"></dd></div>
    </dl>
    <p class="fine" data-end>המחיר סופי. עד שהוא מגיע.</p>
  </div>
  <div class="s-btns">
    <a class="btn fill" data-share target="_blank" rel="noopener" href="https://wa.me/">שתף בוואטסאפ</a>
    <button type="button" class="btn line" data-go="invest">המשך${ico('arrow')}</button>
  </div>
</section>

<section class="view v-news" data-view="news">
  <h2>חדשות</h2>
  <ul class="news">${NEWS_ORDER.map((i) => [NEWS[i], i]).map(([n, i]) => `<li><button type="button" data-story="${i}">${img(n.img, '')}<span><i>${n.tag}<em hidden>טופל. נודר.</em></i><b>${n.title}</b></span></button></li>`).join('')}</ul>
</section>

<section class="view v-story" data-view="story">
  <h2 class="st-tag"></h2>
  <div class="story"><img alt="" width="1200" height="800" decoding="async"><h3></h3><p class="st-body"></p><p class="kicker">מהקבוצה</p><ol class="grp"></ol></div>
  <button type="button" class="btn fill wide" data-case></button>
</section>

<section class="view v-orders" data-view="orders">
  <h2>ההזמנות שלי</h2>
  <ol class="orders"></ol>
  <div class="empty">${img(TEAM[0].photo, '')}<p>עוד לא הזמנת ערס.</p><button type="button" class="btn fill" data-go="home">הזמנה חדשה</button></div>
  <button type="button" class="btn fill wide" data-go="home">הזמנה חדשה</button>
</section>

<section class="view v-team" data-view="team">
  <h2>הערסים</h2>
  <ul class="team">${TEAM.map((w, i) => `<li><button type="button" data-who="${i}">${img(w.photo, '')}<span><b>${w.n} ${w.nick}</b><i>${w.role}</i></span><em><b dir="ltr">${w.rate.toFixed(1)}</b>★</em>${ico('arrow')}</button></li>`).join('')}</ul>
</section>

<section class="view v-account" data-view="account">
  <h2>פרופיל</h2>
  <div class="me-card"><i aria-hidden="true">${ico('pin')}</i><p><b>אח יקר</b><span class="me-sum"></span></p></div>
  <div class="rows">
    <button type="button" data-go="orders"><i class="disc" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></svg></i><span><b>ההזמנות שלי</b><i>כל הערסים שהזמנת</i></span>${ico('arrow')}</button>
    <button type="button" data-go="invest"><i class="disc" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9 16V8.5h2.500a2.5 2.5 0 0 1 2.5 2.500v2.500M15.5 8v5.500a2.5 2.5 0 0 1-2.5 2.500h-1.500V11"/></svg></i><span><b>המשקיעים</b><i>10% מהמניות</i></span>${ico('arrow')}</button>
    <button type="button" data-go="freha"><i class="disc" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4.5 10h15l-1.3 10H5.800zM8.5 10V8a3.5 3.5 0 0 1 7 0v2"/></svg></i><span><b><span dir="ltr">GetFreha</span></b><i>אפליקציית ההמשך</i></span>${ico('arrow')}</button>
    <button type="button" data-install hidden><i class="disc" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.500M5 20h14"/></svg></i><span><b>התקן את האפליקציה</b><i>שיישב לך במסך הבית</i></span>${ico('arrow')}</button>
    <p class="ios" hidden>באייפון: שתף, ואז ״הוסף למסך הבית״.</p>
  </div>
  <p class="foot">פרודיה לסילבסטר 2027. GetArs הוא לא עסק אמיתי, ואף ערס לא נפגע בהכנת האפליקציה.</p>
</section>

<section class="view v-invest" data-view="invest">
  <p class="kicker">עצירה אצל המשקיעים</p>
  <h2 class="money"><span dir="ltr">2,000,000</span><small>₪</small></h2>
  <p class="lead">תמורת 10% מהמניות.</p>
  <button type="button" class="btn fill" data-bargain>תביא את המתמקח${ico('arrow')}</button>
  <p class="say inv-say" hidden>״אלפיים. מזומן. ואני בא לקחת.״</p>
  <div class="offer" hidden>
    ${img('pouch.webp', 'פאוץ\' שחור עם שרשרת זהב, משקפי שמש ותליון בצורת סיכת מיקום')}
    <p class="kicker">הצעה נגדית · 04 המתמקח</p>
    <blockquote class="bubble">״וגם את הפאוץ'.״</blockquote>
  </div>
  <button type="button" class="btn fill inv-next" data-go="freha" hidden>המשך${ico('arrow')}</button>
</section>

<section class="view v-freha" data-view="freha">
  <p class="kicker">היעד הבא · 2028</p>
  <h2>GetFreha. <mark>אפליקציית ההמשך.</mark></h2>
  ${img('freha.webp', 'תיק ורוד עם שרשרת זהב, משקפי שמש ואותה סיכת מיקום')}
  <p class="lead">״אין צורך לשתף מיקום. היא כבר יודעת איפה אתה.״</p>
  <button type="button" class="btn fill" data-go="home">הזמנה חדשה</button>
  <p class="foot">פרודיה לסילבסטר 2027. GetArs הוא לא עסק אמיתי, ואף ערס לא נפגע בהכנת האפליקציה.</p>
</section>

<div class="notes">
  ${note('cut', 'joke1.webp', 'שלושה ערסים בשורה במספרה, באמצע תספורת', 'כולם <mark>בתספורת.</mark>', 'שישי בצהריים. אין ערסים באזור.', 'באמא אחי?', 'נשבע ביקר שלי. שתי דקות סוגר דירוג.')}
  ${note('fam', 'joke2.webp', 'שני ערסים מתחבקים ברחוב, והלקוח מחכה מאחור', 'הזמנת שניים? <mark>הם מכירים.</mark>', '45 דקות על המשפחה.', 'נו ומה איתי?', 'שנייה אח שלי. אתה הבן דוד של מוטי?!')}
</div>

<div class="dialog" data-dialog role="dialog" aria-label="ביטול הזמנה" inert>
  <div class="cx-h"><img alt="" width="96" height="96"><h3>רוצה <mark>לבטל?</mark></h3></div>
  <p class="say cancel-say" aria-live="polite"></p>
  <p class="cx-price"><b></b><s></s></p>
  <div class="cx-n"><p></p><i></i><i></i><i></i><i></i><i></i></div>
  <div class="ride-row"><button type="button" class="btn line" data-no>בטל</button><button type="button" class="btn fill" data-ok></button></div>
</div>

<nav class="tabs" aria-label="תפריט ראשי">
  <button type="button" data-tab="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6"/></svg><span>בית</span></button>
  <button type="button" data-tab="news"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5h14v14.5h-14zM17.5 9h3v8a2.500 2.500 0 0 1-2.500 2.500M7 9h7M7 12.500h7M7 16h4"/></svg><span>חדשות</span></button>
  <button type="button" data-tab="team"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.4-4 3-6 6.5-6s6.1 2 6.5 6M16 4.800a3.5 3.5 0 0 1 0 6.400M18 14.500c2 .8 3.2 2.7 3.5 5.5"/></svg><span>ערסים</span></button>
  <button type="button" data-tab="orders"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></svg><span>הזמנות</span></button>
  <button type="button" data-tab="account"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.5-5 3.5-7.5 8-7.500s7.5 2.5 8 7.5"/></svg><span>פרופיל</span></button>
</nav>
<i class="tap" aria-hidden="true"></i>`;

const data = { team: TEAM, services: SERVICES, mood: MOOD, news: NEWS, top: NEWS_ORDER[0], packs: PACKS, chat: CHAT, tips: TIPS, me: ME,
  cancel: ['מה זה מבטל? פגעתי בך?', 'עשרה שקל פחות. רק בשבילך.', 'חצי מחיר. אל תספר לאף אחד.', 'חינם. אבל אתה קונה שווארמה.', 'סגור. ביטלתי. אבל נעלבתי.'], cancelOk: 'ידעתי. אח שלי היקר.',
  rateFix: 'חמש. תיקנתי לך אח שלי היקר.', rateFive: 'ידעתי. אח שלי היקר.' };

const html = `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>GetArs · ערס לפי דרישה</title>
<meta name="description" content="GetArs: אפליקציה להזמנת ערסים לפי דרישה. פרודיה לסילבסטר 2027.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0A0A0A">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="GetArs">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<link rel="preload" href="fonts/karantina-hebrew-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/karantina-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/site.css">
<script>document.documentElement.classList.add('js')</script>
<script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>
<a class="skip" href="#app">דלגו לאפליקציה</a>
<div class="sky" aria-hidden="true"></div>
<canvas id="world" aria-hidden="true"></canvas>
<div id="loader" role="status" aria-live="polite">
  <svg class="l-pin" aria-hidden="true"><use href="#pin"/></svg>
  <p>מאתר נהוראי באזור שלך</p>
  <div class="l-bar"><i></i></div>
</div>
<header class="top" aria-hidden="true">
  <p class="logo"><span dir="ltr">GETARS</span>${ico('pin')}</p>
  <p class="tag">פרודיה · סילבסטר 2027</p>
</header>
<main id="app" class="stage" data-step="splash">
  <aside class="cue" aria-hidden="true"><p class="cue-k"></p><p class="cue-h"></p><p class="cue-s"></p></aside>
  <div class="phone"><div class="screen">${screen}</div></div>
  <aside class="shout" aria-hidden="true"><figure class="sh-ph"><img alt="" width="1000" height="1250"></figure><p class="sh-n"></p><p class="sh-say say"></p></aside>
</main>
<p class="rotate">תסובב את הטלפון.</p>
<aside class="get" aria-hidden="true">${qr}<p><b>סרקו והתקינו</b><span>רווח: הצעד הבא</span></p></aside>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script type="module" src="js/app.js"></script>
</body>
</html>
`;

// רשימת הקבצים לשימוש בלי רשת
const walk = (d) => fs.readdirSync(path.join(here, d)).filter((f) => !f.endsWith('.json') || d !== 'img').map((f) => `${d}/${f}`);
const files = ['./', 'css/fonts.css', 'css/site.css', 'js/app.js', 'js/world.js', 'manifest.webmanifest', ...walk('img').filter((f) => !/story|hero|joke3|qr\.svg/.test(f)), ...walk('fonts'), ...(fs.existsSync(path.join(here, 'icons')) ? walk('icons') : []), 'vendor/three.module.js', 'vendor/three.core.js'];
fs.writeFileSync(path.join(here, 'index.html'), html);
fs.writeFileSync(path.join(here, 'sw.js'), `// נוצר ב-build.mjs. רשת קודם, ואם אין רשת מהמטמון
const V = 'getars-${Date.now().toString(36)}', FILES = ${JSON.stringify(files)};
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => Promise.allSettled(FILES.map((f) => c.add(f))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
});
`);
fs.writeFileSync(path.join(here, 'manifest.webmanifest'), JSON.stringify({
  name: 'GetArs · ערס לפי דרישה', short_name: 'GetArs', description: 'אפליקציה להזמנת ערסים לפי דרישה. פרודיה לסילבסטר 2027.',
  lang: 'he', dir: 'rtl', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#0A0A0A', theme_color: '#0A0A0A',
  icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}, null, 1));
console.log('index.html', html.length, 'views', (html.match(/data-view="/g) || []).length, 'cache', files.length);
