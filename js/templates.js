// Built-in Apex Studio Codes templates, organised by use.
// Each template is plain data: a format and a list of slides, each with a background and layers.

export const FORMATS = {
  square: { id: 'square', name: 'Square 1:1', note: 'Instagram, Facebook, LinkedIn feed', w: 1080, h: 1080 },
  portrait: { id: 'portrait', name: 'Portrait 4:5', note: 'Instagram feed (takes up more screen)', w: 1080, h: 1350 },
  story: { id: 'story', name: 'Story 9:16', note: 'Stories and Reel covers', w: 1080, h: 1920 },
  landscape: { id: 'landscape', name: 'Landscape 1.91:1', note: 'LinkedIn and Facebook link posts', w: 1200, h: 628 },
};

const NAVY = '#0B2530', DEEP = '#14323F', PANEL = '#1C3A47', STEEL = '#7895B7', MIST = '#B3CBE0', ICE = '#DEF9FE', CORAL = '#F2A69A', WHITE = '#FFFFFF';
const SKY = { type: 'linear', angle: 135, stops: [[0, STEEL], [0.55, MIST], [1, ICE]] };
const ICEG = { type: 'linear', angle: 135, stops: [[0, STEEL], [1, ICE]] };
const MISTG = { type: 'linear', angle: 135, stops: [[0, MIST], [1, ICE]] };
const NIGHT = { type: 'radial', cx: 0.5, cy: 0.3, r: 0.75, stops: [[0, '#1C4253'], [1, NAVY]] };
const DUSK = { type: 'linear', angle: 135, stops: [[0, NAVY], [0.7, '#3A4A5A'], [1, CORAL]] };

const THEMES = {
  light: { bg: SKY, text: NAVY, sub: NAVY, eyebrow: NAVY, card: 'rgba(255,255,255,0.6)', mark: 'brand:mark-navy', banner: 'brand:banner-navy', line: 'rgba(11,37,48,0.25)', site: NAVY },
  dark: { bg: NAVY, text: WHITE, sub: ICE, eyebrow: MIST, card: DEEP, mark: 'brand:mark-light', banner: 'brand:banner-light', line: 'rgba(255,255,255,0.2)', site: ICE },
  night: { bg: NIGHT, text: WHITE, sub: ICE, eyebrow: MIST, card: 'rgba(222,249,254,0.1)', mark: 'brand:mark-light', banner: 'brand:banner-light', line: 'rgba(255,255,255,0.2)', site: ICE },
};

/* ---------- layer helpers ---------- */
const T = (text, x, y, w, h, o = {}) => ({ type: 'text', text, x, y, w, h, font: 'Archivo', size: 30, weight: 400, color: NAVY, lineHeight: 1.35, align: 'left', ...o });
const H1 = (text, x, y, w, h, size, color, o = {}) => T(text, x, y, w, h, { size, color, weight: 800, stretch: 125, uppercase: true, lineHeight: 1.08, ...o });
const EB = (text, x, y, w, color, o = {}) => T(text, x, y, w, 32, { size: 22, weight: 500, letterSpacing: 0.32, uppercase: true, color, lineHeight: 1.3, ...o });
const R = (x, y, w, h, fill, radius = 0, o = {}) => ({ type: 'rect', x, y, w, h, fill, radius, ...o });
const C = (x, y, d, fill, o = {}) => ({ type: 'ellipse', x, y, w: d, h: d, fill, ...o });
const I = (src, x, y, w, h, o = {}) => ({ type: 'image', src, x, y, w, h, fit: 'contain', ...o });
const PH = (label, x, y, w, h, o = {}) => ({ type: 'image', src: null, placeholder: label, x, y, w, h, fit: 'cover', ...o });
const IC = (icon, x, y, s, color, o = {}) => ({ type: 'icon', icon, x, y, w: s, h: s, color, stroke: 1.8, ...o });

const mark = (th, W, y = 66) => I(th.mark, W - 88 - 40, y, 40, 49, { name: 'Logo mark' });
function footer(th, W, H) {
  const y = H - 120;
  return [
    R(88, y - 26, W - 176, 2, th.line, 0, { name: 'Footer line' }),
    I(th.banner, 88, y, 311, 40, { alignX: 0, name: 'Logo' }),
    T('{website}', W - 88 - 460, y, 460, 40, { size: 24, weight: 600, letterSpacing: 0.04, align: 'right', vAlign: 'middle', color: th.site, lineHeight: 1.2, name: 'Website' }),
  ];
}
function stars(W, H, n = 14, seed = 7) {
  const out = []; let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < n; i++) { const d = 4 + rnd() * 6; out.push(C(rnd() * W, rnd() * H * 0.62, d, ICE, { opacity: 0.3 + rnd() * 0.3, name: 'Star' })); }
  return out;
}
const checkRow = (text, y, th, o = {}) => [
  R(88, y, 904, o.h || 100, th.card, 20),
  C(116, y + ((o.h || 100) - 52) / 2, 52, NAVY),
  IC(o.icon || 'check', 127, y + ((o.h || 100) - 30) / 2, 30, ICE, { stroke: 3 }),
  T(text, 196, y, 770, o.h || 100, { size: o.size || 32, weight: 600, vAlign: 'middle', lineHeight: 1.25, color: th.text === WHITE ? NAVY : th.text }),
];
const numRow = (n, text, y, th) => [
  R(88, y, 904, 80, th.card, 18),
  C(112, y + 17, 46, NAVY),
  T(String(n), 112, y + 17, 46, 46, { size: 26, weight: 800, color: ICE, align: 'center', vAlign: 'middle', lineHeight: 1 }),
  T(text, 182, y, 790, 80, { size: 29, weight: 600, vAlign: 'middle', lineHeight: 1.25, color: th.text }),
];

let counter = 0;
function tpl(id, name, group, typeId, format, slides, extra = {}) {
  const f = FORMATS[format];
  return {
    id: 't-' + id, name, group, typeId, builtIn: true, format: { id: f.id, w: f.w, h: f.h },
    slides: slides.map((s) => ({ bg: s.bg, bgImage: s.bgImage || null, layers: s.layers.flat(Infinity).filter(Boolean).map((L) => ({ id: 'L' + (++counter), ...L })) })),
    ...extra,
  };
}

/* ---------- GROW ---------- */
function tipCheck() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('tip-check', 'Quick tip – 3 checks', 'grow', 'tip', 'square', [{ bg: th.bg, layers: [
    EB('Quick tip', 88, 80, 600, th.eyebrow), mark(th, W),
    H1('The 3-second\nmobile check', 88, 128, 904, 150, 64, th.text),
    T('Open your website on your phone. In 3 seconds, can you…', 88, 300, 904, 90, { size: 30 }),
    checkRow('Find your phone number or contact button?', 430, th),
    checkRow('Read the text without zooming in?', 550, th),
    checkRow('Tap the buttons easily with your thumb?', 670, th),
    T('Any "no"? You could be losing enquiries. Comment CHECK and we\'ll take a look, free.', 88, 800, 904, 100, { size: 28, weight: 500 }),
    footer(th, W, H),
  ] }]);
}

function explain3() {
  const th = THEMES.dark, W = 1080, H = 1080;
  const col = (x, title, body, icon, light) => [
    R(x, 316, 285, 340, light ? ICE : DEEP, 22),
    IC(icon, x + 28, 348, 64, light ? NAVY : ICE, { stroke: 1.6 }),
    H1(title, x + 28, 436, 240, 40, 30, light ? NAVY : WHITE, { lineHeight: 1.1 }),
    T(body, x + 28, 486, 235, 150, { size: 25, color: light ? NAVY : ICE }),
  ];
  return tpl('explain-3', 'Tech in plain English – 3 ideas', 'grow', 'explain', 'square', [{ bg: th.bg, layers: [
    EB('Tech in plain English', 88, 80, 700, th.eyebrow), mark(th, W),
    H1('What actually is\nweb hosting?', 88, 128, 904, 140, 58, th.text),
    col(88, 'Domain', 'Your address.\nyourbusiness.co.uk', 'globe', false),
    col(397, 'Hosting', 'The building your site lives in.', 'building', true),
    col(706, 'Website', 'The shop your customers visit.', 'shop', false),
    R(88, 690, 904, 196, ICEG, 22),
    T('Fully managed, UK-based hosting. SSL, backups and uptime monitoring included.', 120, 690, 540, 196, { size: 26, weight: 500, vAlign: 'middle' }),
    T('From', 740, 726, 220, 30, { size: 20, weight: 500, letterSpacing: 0.2, uppercase: true, align: 'right' }),
    T('£4/mo', 700, 758, 260, 80, { size: 56, weight: 800, stretch: 125, align: 'right', lineHeight: 1.1 }),
    footer(th, W, H),
  ] }]);
}

function mythCompare() {
  const th = THEMES.dark, W = 1080, H = 1080;
  const rows = (x, items, icon, color, textColor) => items.map((t, i) => [
    IC(icon, x + 32, 446 + i * 96, 32, color, { stroke: 2.8 }),
    T(t, x + 80, 440 + i * 96, 340, 84, { size: 26, color: textColor, weight: 500 }),
  ]);
  return tpl('myth-compare', 'Myth-busting – compare two', 'grow', 'myth', 'square', [{ bg: th.bg, layers: [
    EB('Myth-busting', 88, 80, 600, th.eyebrow), mark(th, W),
    H1('Template or\ncustom-coded?', 88, 128, 904, 140, 58, th.text),
    R(88, 320, 440, 440, DEEP, 22), H1('Template', 120, 356, 380, 40, 30, MIST),
    rows(88, ['Extra code that slows the site down', 'Lots of plugins to update and secure', 'Looks like thousands of others'], 'cross', CORAL, ICE),
    R(552, 320, 440, 440, MISTG, 22), H1('Custom-coded', 584, 356, 380, 40, 30, NAVY),
    rows(552, ['Lightweight pages that load fast', 'Security built in from day one', 'Built around your business'], 'check', NAVY, NAVY),
    T('Which does your website use? Tell us in the comments.', 88, 800, 904, 90, { size: 30, weight: 500, color: ICE }),
    footer(th, W, H),
  ] }]);
}

function list5() {
  const th = THEMES.light, W = 1080, H = 1080;
  const items = ['Christmas and New Year opening hours', 'The © year in your footer', 'Any prices that have changed', 'Phone number and email: do they still work?', 'Opening hours on your Google Business Profile'];
  return tpl('list-5', 'Save-this checklist – 5 items', 'grow', 'list', 'square', [{ bg: th.bg, layers: [
    EB('Save this for later', 88, 80, 700, th.eyebrow), mark(th, W),
    H1('5 website updates\nbefore January', 88, 128, 904, 130, 54, th.text),
    items.map((t, i) => numRow(i + 1, t, 296 + i * 94, th)),
    T('No time? We\'ll sort it for you. Just get in touch.', 88, 794, 904, 90, { size: 28, weight: 500 }),
    footer(th, W, H),
  ] }]);
}

function scamAlert() {
  const th = THEMES.dark, W = 1080, H = 1080;
  const point = (n, t, y) => [C(660, y, 40, CORAL), T(String(n), 660, y, 40, 40, { size: 22, weight: 800, align: 'center', vAlign: 'middle', lineHeight: 1 }), T(t, 714, y - 4, 278, 100, { size: 24, color: ICE })];
  return tpl('scam-alert', 'Scam alert – spot the fake', 'grow', 'security', 'square', [{ bg: th.bg, layers: [
    EB('Scam alert', 88, 80, 600, CORAL), mark(th, W),
    H1('Spot the\nChristmas scam', 88, 128, 904, 140, 56, th.text),
    R(88, 330, 540, 290, ICE, [28, 28, 28, 6]),
    T('Text message · ParcelCo', 118, 358, 480, 30, { size: 18, weight: 600, letterSpacing: 0.1, uppercase: true, color: '#4A6372' }),
    T('Your parcel could not be delivered. Pay £1.99 today to rebook or it will be returned: parcelco-redeliver.info/x7k', 118, 398, 484, 210, { size: 27, lineHeight: 1.4 }),
    point(1, 'Rushes you and asks for a small fee', 360),
    point(2, 'The link isn\'t the company\'s real website', 480),
    R(88, 676, 904, 196, ICEG, 22),
    T('The golden rule', 120, 704, 840, 30, { size: 20, weight: 600, letterSpacing: 0.2, uppercase: true }),
    T('Don\'t click the link. Go to the company\'s website or app yourself.', 120, 744, 840, 100, { size: 30, weight: 600, lineHeight: 1.3 }),
    footer(th, W, H),
  ] }]);
}

function bigStat() {
  const th = THEMES.night, W = 1080, H = 1080;
  return tpl('big-stat', 'Did you know – big number', 'grow', 'tip', 'square', [{ bg: th.bg, layers: [
    stars(W, H, 10, 3),
    EB('Did you know?', 88, 80, 600, th.eyebrow), mark(th, W),
    T('[XX%]', 88, 200, 904, 280, { size: 230, weight: 800, stretch: 125, color: ICE, lineHeight: 1.05 }),
    T('[of people… add your statistic here in one short sentence.]', 88, 500, 904, 220, { size: 46, weight: 600, color: WHITE, lineHeight: 1.25 }),
    T('Source: [where the number comes from]', 88, 760, 904, 40, { size: 20, color: MIST }),
    footer(th, W, H),
  ] }]);
}

function hotTake() {
  const th = THEMES.dark, W = 1080, H = 1080;
  return tpl('hot-take', 'Hot take – one bold statement', 'grow', 'myth', 'square', [{ bg: DUSK, layers: [
    EB('Hot take', 88, 80, 600, CORAL), mark(th, W),
    H1('Your website is your hardest-working salesperson.', 88, 240, 904, 480, 80, WHITE, { vAlign: 'middle' }),
    T('Agree or disagree? Tell us below.', 88, 780, 904, 60, { size: 32, weight: 600, color: ICE }),
    footer(th, W, H),
  ] }]);
}

// Generic step-by-step carousel
function stepsCarousel(id, name, typeId, cover, sub, steps, ctaTitle, ctaText, mode = 'steps') {
  const W = 1080, H = 1080, dk = THEMES.dark, lt = THEMES.light;
  const total = steps.length + 2;
  const counter = (i, th) => T(`${i}/${total}`, W - 88 - 200, H - 120, 200, 40, { size: 24, weight: 600, align: 'right', vAlign: 'middle', color: th.site });
  const slides = [{ bg: NIGHT, layers: [
    stars(W, H, 8, 11),
    EB(mode === 'mistakes' ? 'Avoid these' : 'How-to guide', 88, 80, 600, CORAL), mark(dk, W),
    H1(cover, 88, 260, 904, 380, 76, WHITE, { vAlign: 'middle' }),
    T(sub, 88, 670, 904, 60, { size: 30, color: ICE }),
    R(88, H - 146, W - 176, 2, dk.line), I(dk.banner, 88, H - 120, 311, 40, { alignX: 0 }),
    T('Swipe', W - 88 - 300, H - 120, 240, 40, { size: 24, weight: 600, align: 'right', vAlign: 'middle', color: ICE }),
    IC('arrow', W - 88 - 44, H - 118, 36, ICE, { stroke: 2.4 }),
  ] }];
  steps.forEach((s, i) => slides.push({ bg: lt.bg, layers: [
    T(String(i + 1).padStart(2, '0'), 88, 70, 500, 200, { size: 180, weight: 800, stretch: 125, color: 'rgba(11,37,48,0.18)', lineHeight: 1 }),
    mode === 'mistakes' ? [C(W - 88 - 64, 80, 64, CORAL), IC('cross', W - 88 - 52, 92, 40, NAVY, { stroke: 2.8 })] : mark(lt, W),
    EB(mode === 'mistakes' ? `Mistake ${i + 1}` : `Step ${i + 1} of ${steps.length}`, 88, 300, 600, NAVY),
    H1(s[0], 88, 344, 904, 170, 58, NAVY),
    mode === 'mistakes'
      ? [R(88, 560, 904, 260, 'rgba(255,255,255,0.65)', 22), T('The fix', 124, 590, 600, 30, { size: 20, weight: 600, letterSpacing: 0.2, uppercase: true }), T(s[1], 124, 630, 832, 170, { size: 32, weight: 500 })]
      : T(s[1], 88, 540, 904, 280, { size: 36, weight: 500, lineHeight: 1.35 }),
    R(88, H - 146, W - 176, 2, lt.line), I(lt.banner, 88, H - 120, 311, 40, { alignX: 0 }), counter(i + 2, lt),
  ] }));
  slides.push({ bg: dk.bg, layers: [
    I('brand:mark-light', 440, 150, 200, 245, { opacity: 0.9 }),
    H1(ctaTitle, 88, 430, 904, 190, 64, WHITE, { align: 'center', vAlign: 'middle' }),
    T(ctaText, 140, 640, 800, 130, { size: 32, color: ICE, align: 'center' }),
    R(88, H - 146, W - 176, 2, dk.line), I(dk.banner, 88, H - 120, 311, 40, { alignX: 0 }), counter(total, dk),
  ] });
  return tpl(id, name, 'grow', typeId, 'square', slides, { carousel: true });
}

/* ---------- ENGAGE ---------- */
function poll4() {
  const th = THEMES.light, W = 1080, H = 1080;
  const card = (x, y, letter, text, icon, dark) => [
    R(x, y, 442, 196, dark ? NAVY : 'rgba(255,255,255,0.65)', 22),
    IC(icon, x + 28, y + 28, 52, dark ? ICE : NAVY),
    T(letter, x + 28, y + 104, 50, 70, { size: 32, weight: 700, color: dark ? MIST : STEEL, vAlign: 'middle', lineHeight: 1.1 }),
    T(text, x + 74, y + 104, 340, 70, { size: 32, weight: 700, color: dark ? WHITE : NAVY, vAlign: 'middle', lineHeight: 1.1 }),
  ];
  return tpl('poll-4', 'Poll – 4 options', 'engage', 'poll', 'square', [{ bg: th.bg, layers: [
    EB('Quick poll', 88, 80, 600, th.eyebrow), mark(th, W),
    H1('What\'s your biggest\nwebsite frustration?', 88, 128, 904, 120, 48, th.text),
    card(88, 300, 'A.', 'It\'s slow', 'clock'), card(550, 300, 'B.', 'Looks bad on phones', 'phone'),
    card(88, 516, 'C.', 'Hard to update', 'pencil'), card(550, 516, 'D.', 'I don\'t have one yet', 'globe', true),
    T('Vote in the comments. We\'ll share tips on the top answer next week.', 88, 770, 904, 100, { size: 28, weight: 500 }),
    footer(th, W, H),
  ] }]);
}

function thisOrThat() {
  const W = 1080, H = 1080;
  return tpl('this-or-that', 'This or that – split', 'engage', 'thisorthat', 'square', [{ bg: SKY, layers: [
    R(0, 0, 540, 1080, NAVY),
    R(290, 70, 500, 76, WHITE, 38), T('This or that?', 290, 70, 500, 76, { size: 30, weight: 800, stretch: 125, uppercase: true, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    PH('Image A', 70, 210, 400, 400, { radius: 24 }), PH('Image B', 610, 210, 400, 400, { radius: 24 }),
    C(470, 340, 140, CORAL), T('OR', 470, 340, 140, 140, { size: 48, weight: 800, stretch: 125, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    H1('[Option A]', 50, 650, 440, 170, 50, WHITE, { align: 'center', vAlign: 'middle' }),
    H1('[Option B]', 590, 650, 440, 170, 50, NAVY, { align: 'center', vAlign: 'middle' }),
    R(240, 900, 600, 76, ICE, 38), T('Comment THIS or THAT', 240, 900, 600, 76, { size: 26, weight: 700, align: 'center', vAlign: 'middle', lineHeight: 1 }),
  ] }]);
}

function question() {
  const th = THEMES.night, W = 1080, H = 1080;
  return tpl('question', 'Question of the week', 'engage', 'poll', 'square', [{ bg: th.bg, layers: [
    stars(W, H, 12, 21),
    EB('Question of the week', 88, 80, 904, th.eyebrow, { align: 'center' }),
    C(470, 170, 140, 'rgba(222,249,254,0.12)'), IC('chat', 500, 200, 80, ICE),
    H1('[Your question goes here?]', 88, 360, 904, 340, 68, WHITE, { align: 'center', vAlign: 'middle' }),
    T('Tell us in the comments', 88, 730, 904, 50, { size: 32, weight: 600, color: ICE, align: 'center' }),
    footer(th, W, H),
  ] }]);
}

function fillBlank() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('fill-blank', 'Fill in the blank', 'engage', 'poll', 'square', [{ bg: th.bg, layers: [
    EB('Fill in the blank', 88, 80, 700, th.eyebrow), mark(th, W),
    H1('The best thing about running a small business is ________.', 88, 220, 904, 480, 64, NAVY, { vAlign: 'middle' }),
    T('Finish the sentence in the comments.', 88, 760, 904, 60, { size: 32, weight: 600 }),
    footer(th, W, H),
  ] }]);
}

/* ---------- TRUST ---------- */
function intro() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('intro', 'Introduce us', 'trust', 'about', 'square', [{ bg: th.bg, layers: [
    I('brand:mark-navy', 700, 446, 420, 514, { opacity: 0.14, name: 'Big faint logo' }),
    EB('Hello from {location}', 88, 88, 904, th.eyebrow),
    H1('Websites.\nHosting.\nNo jargon.', 88, 320, 904, 300, 92, NAVY, { lineHeight: 1.04 }),
    T('We\'re a small team building custom-coded websites and managed hosting for small businesses across the UK.', 88, 660, 800, 150, { size: 34 }),
    footer(th, W, H),
  ] }]);
}

function testimonial() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('testimonial', 'Client testimonial', 'trust', 'testimonial', 'square', [{ bg: th.bg, layers: [
    EB('What our clients say', 88, 80, 700, th.eyebrow), mark(th, W),
    T('“', 80, 120, 200, 210, { size: 200, weight: 800, stretch: 125, lineHeight: 1, name: 'Quote mark' }),
    [0, 1, 2, 3, 4].map((i) => IC('star', 88 + i * 48, 300, 40, NAVY)),
    T('[Your client\'s quote goes here, in their own words. One to three sentences works best.]', 88, 370, 904, 330, { size: 44, weight: 600, lineHeight: 1.3 }),
    H1('[Client name]', 88, 724, 904, 40, 30, NAVY),
    T('[Business name], [Town]', 88, 770, 904, 40, { size: 26, weight: 500 }),
    footer(th, W, H),
  ] }]);
}

function spotlight() {
  const th = THEMES.dark, W = 1080, H = 1080;
  return tpl('spotlight', 'Project spotlight – devices', 'trust', 'spotlight', 'square', [{ bg: th.bg, layers: [
    EB('Project spotlight', 88, 80, 700, th.eyebrow), mark(th, W),
    H1('[Client name]', 88, 128, 904, 80, 72, WHITE),
    T('Custom-coded. Fast. Built to work on every device.', 88, 220, 904, 50, { size: 30, color: ICE }),
    R(130, 340, 720, 460, PANEL, [22, 22, 0, 0], { name: 'Laptop frame' }),
    PH('Desktop screenshot of your client\'s website', 146, 356, 688, 444, { name: 'Desktop screenshot' }),
    R(80, 800, 820, 26, '#2A4B5A', [0, 0, 18, 18], { name: 'Laptop base' }),
    R(782, 436, 190, 390, PANEL, 34, { shadow: { color: 'rgba(0,0,0,0.45)', blur: 50, y: 20 }, name: 'Phone frame' }),
    PH('Mobile screenshot', 794, 448, 166, 366, { radius: 24, name: 'Mobile screenshot', phFill: ICE }),
    footer(th, W, H),
  ] }]);
}

function bts() {
  const th = THEMES.dark, W = 1080, H = 1080;
  return tpl('bts', 'Behind the scenes – photo', 'trust', 'bts', 'square', [{ bg: NAVY, layers: [
    PH('Double-click to add your photo', 0, 0, W, H, { name: 'Photo' }),
    R(0, 0, W, H, { type: 'linear', angle: 180, stops: [[0, 'rgba(11,37,48,0.55)'], [0.4, 'rgba(11,37,48,0.3)'], [1, 'rgba(11,37,48,0.94)']] }, 0, { name: 'Dark overlay' }),
    EB('Behind the scenes', 88, 80, 700, ICE, { weight: 600 }), mark(th, W),
    C(470, 330, 140, 'rgba(222,249,254,0.92)', { shadow: { color: 'rgba(0,0,0,0.5)', blur: 60, y: 20 } }), IC('play', 505, 365, 70, NAVY),
    H1('From blank screen\nto finished site', 88, 600, 904, 130, 54, WHITE),
    T('Every website we build is coded by hand, here in {location}.', 88, 750, 904, 100, { size: 30, color: ICE }),
    footer(th, W, H),
  ] }]);
}

function meetTeam() {
  const th = THEMES.dark, W = 1080, H = 1080;
  return tpl('meet-team', 'Meet the team', 'trust', 'about', 'square', [{ bg: NIGHT, layers: [
    EB('Meet the team', 88, 80, 904, th.eyebrow, { align: 'center' }),
    C(330, 150, 420, null, { stroke: ICE, strokeWidth: 6, name: 'Photo ring' }),
    PH('Your photo', 345, 165, 390, 390, { radius: 195 }),
    H1('[Name]', 88, 600, 904, 70, 60, WHITE, { align: 'center' }),
    T('[Role] at {business}', 88, 680, 904, 44, { size: 30, color: ICE, align: 'center' }),
    T('[A fun fact, or why you love what you do.]', 140, 750, 800, 110, { size: 28, color: MIST, align: 'center' }),
    footer(th, W, H),
  ] }]);
}

function beforeAfter() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('before-after', 'Before & after', 'trust', 'spotlight', 'square', [{ bg: th.bg, layers: [
    EB('Before & after', 88, 80, 700, th.eyebrow), mark(th, W),
    H1('[Client name] website refresh', 88, 128, 904, 120, 48, NAVY),
    PH('Before screenshot', 88, 290, 440, 580, { radius: 22, phFill: 'rgba(255,255,255,0.55)' }),
    PH('After screenshot', 552, 290, 440, 580, { radius: 22, phFill: 'rgba(255,255,255,0.85)' }),
    R(108, 310, 150, 50, NAVY, 25), T('Before', 108, 310, 150, 50, { size: 20, weight: 700, letterSpacing: 0.15, uppercase: true, align: 'center', vAlign: 'middle', color: ICE, lineHeight: 1 }),
    R(572, 310, 150, 50, CORAL, 25), T('After', 572, 310, 150, 50, { size: 20, weight: 700, letterSpacing: 0.15, uppercase: true, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    footer(th, W, H),
  ] }]);
}

/* ---------- SELL ---------- */
function offerSale() {
  const th = THEMES.dark, W = 1080, H = 1080;
  return tpl('offer-sale', 'Offer / sale – big discount', 'sell', 'offer', 'square', [{ bg: th.bg, layers: [
    C(620, -260, 760, 'rgba(242,166,154,0.12)', { name: 'Glow' }),
    EB('Limited offer', 88, 80, 600, CORAL), mark(th, W),
    T('[20]%', 80, 170, 920, 290, { size: 250, weight: 800, stretch: 125, color: ICE, lineHeight: 1.05 }),
    H1('Off [your service]', 88, 470, 904, 140, 60, CORAL),
    T('Ends [date]. Spaces are limited.', 88, 640, 904, 50, { size: 32, color: ICE }),
    R(88, 740, 480, 96, CORAL, 48), T('Claim your spot', 88, 740, 480, 96, { size: 32, weight: 700, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    footer(th, W, H),
  ] }]);
}

function servicePrice() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('service-price', 'Service feature with price', 'sell', 'service', 'square', [{ bg: th.bg, layers: [
    EB('Our services', 88, 80, 700, th.eyebrow), mark(th, W),
    C(88, 140, 140, NAVY), IC('server', 118, 170, 80, ICE, { stroke: 1.6 }),
    H1('Managed\nhosting', 88, 310, 904, 170, 72, NAVY),
    ['UK-based servers', 'SSL, backups and monitoring included', 'We handle the techy bits for you'].map((t, i) => [
      IC('check', 88, 512 + i * 66, 40, NAVY, { stroke: 2.8 }), T(t, 148, 508 + i * 66, 840, 50, { size: 30, weight: 600, vAlign: 'middle' }),
    ]),
    R(88, 740, 904, 140, NAVY, 22),
    T('From', 124, 764, 300, 30, { size: 20, weight: 500, letterSpacing: 0.2, uppercase: true, color: MIST }),
    T('£4/mo', 124, 794, 400, 74, { size: 56, weight: 800, stretch: 125, color: ICE, lineHeight: 1.1 }),
    T('Get started at\n{website}', 520, 740, 440, 140, { size: 24, weight: 600, align: 'right', vAlign: 'middle', color: ICE }),
    footer(th, W, H),
  ] }]);
}

function freebie() {
  const th = THEMES.dark, W = 1080, H = 1080;
  return tpl('freebie-check', 'Free health check', 'sell', 'freebie', 'square', [{ bg: th.bg, layers: [
    EB('New year, better website', 88, 80, 800, th.eyebrow), mark(th, W),
    H1('Free website\nhealth check', 88, 128, 904, 150, 64, WHITE),
    T('For small businesses. We check your site and send a plain-English list of what to fix first.', 88, 300, 760, 130, { size: 30, color: ICE }),
    [['bolt', 'Speed'], ['phone', 'How it works on phones'], ['shield', 'Security']].map(([ic, t], i) => [IC(ic, 88, 480 + i * 70, 44, ICE), T(t, 152, 478 + i * 70, 800, 50, { size: 32, weight: 700, color: WHITE, vAlign: 'middle' })]),
    R(88, 730, 904, 150, ICEG, 22),
    T('No cost.\nNo obligation.', 124, 730, 440, 150, { size: 30, weight: 700, vAlign: 'middle', lineHeight: 1.25 }),
    T('Comment CHECK or\nsend us a message', 540, 730, 420, 150, { size: 24, weight: 500, align: 'right', vAlign: 'middle' }),
    footer(th, W, H),
  ] }]);
}

function productLaunch() {
  const th = THEMES.night, W = 1080, H = 1080;
  return tpl('launch', 'New product / service launch', 'sell', 'service', 'square', [{ bg: th.bg, layers: [
    EB('Just launched', 88, 80, 700, th.eyebrow), mark(th, W),
    R(88, 140, 150, 56, CORAL, 28), T('New', 88, 140, 150, 56, { size: 24, weight: 800, stretch: 125, uppercase: true, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    PH('Product image or screenshot', 88, 230, 904, 440, { radius: 24 }),
    H1('[Product name]', 88, 700, 904, 70, 56, WHITE),
    T('[One line about what it does and who it\'s for.]', 88, 780, 904, 90, { size: 28, color: ICE }),
    footer(th, W, H),
  ] }]);
}

function pricing3() {
  const th = THEMES.dark, W = 1080, H = 1080;
  const tier = (x, name, price, feats, hi) => [
    R(x, hi ? 300 : 330, 285, hi ? 560 : 500, hi ? ICE : DEEP, 22),
    hi ? [R(x + 50, 280, 185, 44, CORAL, 22), T('Most popular', x + 50, 280, 185, 44, { size: 17, weight: 700, letterSpacing: 0.08, uppercase: true, align: 'center', vAlign: 'middle', lineHeight: 1 })] : null,
    T(name, x + 26, hi ? 340 : 360, 240, 34, { size: 22, weight: 700, letterSpacing: 0.12, uppercase: true, color: hi ? NAVY : MIST }),
    T(price, x + 26, hi ? 384 : 400, 240, 70, { size: 50, weight: 800, stretch: 125, color: hi ? NAVY : WHITE, lineHeight: 1.1 }),
    feats.map((f, i) => [IC('check', x + 26, (hi ? 480 : 490) + i * 70, 28, hi ? NAVY : ICE, { stroke: 2.6 }), T(f, x + 64, (hi ? 474 : 484) + i * 70, 200, 66, { size: 22, color: hi ? NAVY : ICE, lineHeight: 1.25 })]),
  ];
  return tpl('pricing-3', 'Pricing – 3 packages', 'sell', 'offer', 'square', [{ bg: th.bg, layers: [
    EB('Pricing', 88, 80, 600, th.eyebrow), mark(th, W),
    H1('Simple, honest\npricing', 88, 128, 904, 130, 54, WHITE),
    tier(88, '[Starter]', '£[X]', ['[Feature]', '[Feature]', '[Feature]'], false),
    tier(397, '[Business]', '£[X]', ['[Feature]', '[Feature]', '[Feature]', '[Feature]'], true),
    tier(706, '[Pro]', '£[X]', ['[Feature]', '[Feature]', '[Feature]'], false),
    footer(th, W, H),
  ] }]);
}

function offerCarousel() {
  const W = 1080, H = 1080, dk = THEMES.dark, lt = THEMES.light;
  const foot = (th, n) => [R(88, H - 146, W - 176, 2, th.line), I(th.banner, 88, H - 120, 311, 40, { alignX: 0 }), T(`${n}/3`, W - 288, H - 120, 200, 40, { size: 24, weight: 600, align: 'right', vAlign: 'middle', color: th.site })];
  return tpl('offer-carousel', 'Offer carousel – 3 slides', 'sell', 'offer', 'square', [
    { bg: DUSK, layers: [EB('Limited offer', 88, 80, 600, CORAL), mark(dk, W), H1('[Your offer\nheadline here]', 88, 260, 904, 380, 84, WHITE, { vAlign: 'middle' }), T('Swipe to see what\'s included', 88, 680, 904, 50, { size: 30, color: ICE }), foot(dk, 1)] },
    { bg: lt.bg, layers: [EB('What you get', 88, 80, 600, NAVY), mark(lt, W), H1('[Package name]', 88, 128, 904, 80, 56, NAVY),
      ['[What\'s included]', '[What\'s included]', '[What\'s included]', '[What\'s included]'].map((t, i) => checkRow(t, 270 + i * 120, lt)), foot(lt, 2)] },
    { bg: dk.bg, layers: [EB('Don\'t miss out', 88, 80, 600, CORAL), mark(dk, W), T('[£XXX]', 88, 220, 904, 200, { size: 170, weight: 800, stretch: 125, color: ICE, lineHeight: 1.05 }), T('Ends [date]', 88, 450, 904, 60, { size: 40, weight: 700, color: CORAL }),
      T('Message us or book at {website}', 88, 540, 904, 100, { size: 32, color: ICE }), R(88, 700, 480, 96, CORAL, 48), T('Book now', 88, 700, 480, 96, { size: 32, weight: 700, align: 'center', vAlign: 'middle', lineHeight: 1 }), foot(dk, 3)] },
  ], { carousel: true });
}

/* ---------- ANNOUNCE ---------- */
function christmas() {
  const th = THEMES.night, W = 1080, H = 1080;
  return tpl('christmas', 'Christmas + closing dates', 'announce', 'seasonal', 'square', [{ bg: th.bg, layers: [
    stars(W, H, 16, 5),
    EB('Season\'s greetings', 88, 80, 904, MIST, { align: 'center' }),
    I('brand:mark-light', 478, 170, 124, 150),
    H1('Merry\nChristmas', 88, 350, 904, 170, 76, WHITE, { align: 'center' }),
    T('Thank you to every client and supporter this year.', 140, 540, 800, 90, { size: 30, color: ICE, align: 'center' }),
    R(88, 700, 904, 140, 'rgba(222,249,254,0.1)', 22, { stroke: 'rgba(222,249,254,0.3)', strokeWidth: 2 }),
    T('Closed', 124, 726, 380, 30, { size: 18, weight: 600, letterSpacing: 0.2, uppercase: true, color: MIST }),
    T('[Dates closed]', 124, 762, 400, 50, { size: 30, weight: 700, color: WHITE }),
    T('Back', 560, 726, 380, 30, { size: 18, weight: 600, letterSpacing: 0.2, uppercase: true, color: MIST }),
    T('[Date back]', 560, 762, 400, 50, { size: 30, weight: 700, color: WHITE }),
    footer(th, W, H),
  ] }]);
}

function news() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('news', 'Big news announcement', 'announce', 'news', 'square', [{ bg: th.bg, layers: [
    EB('Big news', 88, 80, 600, th.eyebrow), mark(th, W),
    C(88, 170, 140, NAVY), IC('sparkle', 118, 200, 80, ICE, { stroke: 1.6 }),
    H1('[Your announcement goes here]', 88, 360, 904, 250, 70, NAVY, { vAlign: 'middle' }),
    T('What it means for you: [one or two short lines].', 88, 650, 904, 120, { size: 32 }),
    footer(th, W, H),
  ] }]);
}

function hours() {
  const th = THEMES.dark, W = 1080, H = 1080;
  const rows = [['[Day / date]', '[Time]'], ['[Day / date]', '[Time]'], ['[Day / date]', 'Closed'], ['[Day / date]', '[Time]']];
  return tpl('hours', 'Opening hours / holiday times', 'announce', 'news', 'square', [{ bg: th.bg, layers: [
    EB('Opening hours', 88, 80, 600, th.eyebrow), mark(th, W),
    H1('Holiday\nhours', 88, 128, 904, 150, 64, WHITE),
    rows.map(([d, t], i) => [R(88, 320 + i * 120, 904, 100, i % 2 ? PANEL : DEEP, 18), T(d, 124, 320 + i * 120, 500, 100, { size: 30, weight: 600, color: WHITE, vAlign: 'middle' }), T(t, 560, 320 + i * 120, 400, 100, { size: 30, weight: 700, color: t === 'Closed' ? CORAL : ICE, align: 'right', vAlign: 'middle' })]),
    footer(th, W, H),
  ] }]);
}

function newYear() {
  const th = THEMES.night, W = 1080, H = 1080;
  return tpl('new-year', 'Happy New Year', 'announce', 'seasonal', 'square', [{ bg: th.bg, layers: [
    stars(W, H, 18, 9),
    EB('Happy New Year', 88, 120, 904, MIST, { align: 'center' }),
    T('2027', 40, 250, 1000, 300, { size: 260, weight: 800, stretch: 125, color: ICE, align: 'center', lineHeight: 1 }),
    IC('sparkle', 160, 230, 70, CORAL), IC('sparkle', 860, 480, 56, ICE),
    T('Thank you for an amazing year. Here\'s to the next one.', 140, 600, 800, 120, { size: 34, color: WHITE, align: 'center' }),
    footer(th, W, H),
  ] }]);
}

function event() {
  const th = THEMES.light, W = 1080, H = 1080;
  return tpl('event', 'Event / save the date', 'announce', 'news', 'square', [{ bg: th.bg, layers: [
    EB('Save the date', 88, 80, 600, th.eyebrow), mark(th, W),
    R(88, 150, 220, 240, NAVY, 24),
    T('[Mon]', 88, 176, 220, 40, { size: 26, weight: 600, letterSpacing: 0.2, uppercase: true, color: MIST, align: 'center' }),
    T('[12]', 88, 220, 220, 140, { size: 120, weight: 800, stretch: 125, color: ICE, align: 'center', lineHeight: 1.1 }),
    H1('[Event or webinar name]', 88, 430, 904, 160, 60, NAVY),
    IC('clock', 88, 620, 44, NAVY), T('[Time]', 150, 616, 800, 52, { size: 32, weight: 600, vAlign: 'middle' }),
    IC('pin', 88, 690, 44, NAVY), T('[Place or online]', 150, 686, 800, 52, { size: 32, weight: 600, vAlign: 'middle' }),
    R(88, 780, 480, 90, NAVY, 45), T('Book your free place', 88, 780, 480, 90, { size: 28, weight: 700, color: ICE, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    footer(th, W, H),
  ] }]);
}

/* ---------- BLANK (no text) ---------- */
function blanks() {
  const W = 1080, H = 1080, lt = THEMES.light, dk = THEMES.dark, nt = THEMES.night;
  return [
    tpl('blank-sky', 'Apex sky + logo', 'blank', null, 'square', [{ bg: SKY, layers: [mark(lt, W), footer(lt, W, H)] }]),
    tpl('blank-navy', 'Navy + logo', 'blank', null, 'square', [{ bg: NAVY, layers: [mark(dk, W), footer(dk, W, H)] }]),
    tpl('blank-night', 'Night sky + logo', 'blank', null, 'square', [{ bg: NIGHT, layers: [stars(W, H, 16, 13), mark(nt, W), footer(nt, W, H)] }]),
    tpl('blank-photo', 'Your photo + logo', 'blank', null, 'square', [{ bg: NAVY, layers: [PH('Double-click to add your photo', 0, 0, W, H, { name: 'Photo' }), R(0, 600, W, 480, { type: 'linear', angle: 180, stops: [[0, 'rgba(11,37,48,0)'], [1, 'rgba(11,37,48,0.92)']] }, 0, { name: 'Fade' }), footer(dk, W, H)] }]),
    tpl('blank-split', 'Split navy / sky', 'blank', null, 'square', [{ bg: SKY, layers: [R(0, 0, 540, H, NAVY), I('brand:mark-light', 470, 66, 40, 49), I('brand:banner-light', 88, H - 120, 311, 40, { alignX: 0 }), T('{website}', 560, H - 120, 432, 40, { size: 24, weight: 600, letterSpacing: 0.04, align: 'right', vAlign: 'middle' })] }]),
    tpl('blank-card', 'Navy card on sky', 'blank', null, 'square', [{ bg: SKY, layers: [R(60, 60, 960, 960, NAVY, 40), mark(dk, W, 110), footer({ ...dk }, W, H - 40)] }]),
    tpl('blank-biglogo', 'Big logo', 'blank', null, 'square', [{ bg: NIGHT, layers: [I('brand:mark-light', 400, 300, 280, 343), I('brand:wordmark-light', 190, 720, 700, 34)] }]),
    tpl('blank-ice', 'Plain ice gradient', 'blank', null, 'square', [{ bg: ICEG, layers: [] }]),
  ];
}

/* ---------- other formats ---------- */
function storyTip() {
  const th = THEMES.light, W = 1080, H = 1920;
  return tpl('story-tip', 'Story – quick tip', 'grow', 'tip', 'story', [{ bg: th.bg, layers: [
    EB('Quick tip', 88, 200, 600, th.eyebrow), I(th.mark, W - 88 - 60, 180, 60, 73),
    H1('[Your tip\nheadline]', 88, 300, 904, 320, 96, NAVY),
    T('[One or two lines to explain the tip in plain English.]', 88, 660, 904, 160, { size: 40 }),
    checkRow('[Point one]', 900, th, { h: 130, size: 36 }), checkRow('[Point two]', 1050, th, { h: 130, size: 36 }), checkRow('[Point three]', 1200, th, { h: 130, size: 36 }),
    R(88, 1440, 904, 110, NAVY, 55), T('Send us a message', 88, 1440, 904, 110, { size: 36, weight: 700, color: ICE, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    R(88, H - 250, W - 176, 2, th.line), I(th.banner, 88, H - 220, 390, 50, { alignX: 0 }), T('{website}', W - 548, H - 220, 460, 50, { size: 28, weight: 600, align: 'right', vAlign: 'middle' }),
  ] }]);
}

function storyOffer() {
  const th = THEMES.dark, W = 1080, H = 1920;
  return tpl('story-offer', 'Story – offer', 'sell', 'offer', 'story', [{ bg: DUSK, layers: [
    EB('Limited offer', 88, 220, 600, CORAL), I(th.mark, W - 88 - 60, 200, 60, 73),
    T('[20]%', 70, 420, 940, 360, { size: 300, weight: 800, stretch: 125, color: ICE, lineHeight: 1.05 }),
    H1('Off [your service]', 88, 800, 904, 200, 80, CORAL),
    T('Ends [date]', 88, 1040, 904, 70, { size: 44, color: ICE }),
    R(88, 1400, 904, 130, CORAL, 65), T('Tap the link to claim', 88, 1400, 904, 130, { size: 40, weight: 700, align: 'center', vAlign: 'middle', lineHeight: 1 }),
    R(88, H - 250, W - 176, 2, th.line), I(th.banner, 88, H - 220, 390, 50, { alignX: 0 }), T('{website}', W - 548, H - 220, 460, 50, { size: 28, weight: 600, align: 'right', vAlign: 'middle', color: ICE }),
  ] }]);
}

function storyBlank() {
  const th = THEMES.light, W = 1080, H = 1920;
  return tpl('story-blank', 'Story – blank sky', 'blank', null, 'story', [{ bg: SKY, layers: [I(th.mark, W - 88 - 60, 200, 60, 73), R(88, H - 250, W - 176, 2, th.line), I(th.banner, 88, H - 220, 390, 50, { alignX: 0 }), T('{website}', W - 548, H - 220, 460, 50, { size: 28, weight: 600, align: 'right', vAlign: 'middle' })] }]);
}

function portraitList() {
  const th = THEMES.dark, W = 1080, H = 1350;
  const items = ['[Item one]', '[Item two]', '[Item three]', '[Item four]'];
  return tpl('portrait-list', 'Portrait – checklist', 'grow', 'list', 'portrait', [{ bg: th.bg, layers: [
    EB('Save this for later', 88, 80, 700, th.eyebrow), mark(th, W),
    H1('[Checklist\ntitle here]', 88, 140, 904, 200, 72, WHITE),
    items.map((t, i) => checkRow(t, 400 + i * 136, { ...th, card: DEEP, text: WHITE }, { h: 116 })).map((row) => { row[3].color = WHITE; return row; }),
    T('[Call to action, e.g. send us a message.]', 88, 980, 904, 100, { size: 30, color: ICE }),
    footer(th, W, H),
  ] }]);
}

function portraitQuote() {
  const th = THEMES.light, W = 1080, H = 1350;
  return tpl('portrait-quote', 'Portrait – bold statement', 'grow', 'myth', 'portrait', [{ bg: th.bg, layers: [
    EB('Food for thought', 88, 80, 700, th.eyebrow), mark(th, W),
    H1('A website nobody can find is just an expensive business card.', 88, 260, 904, 640, 84, NAVY, { vAlign: 'middle' }),
    T('Agree? Tell us below.', 88, 960, 904, 60, { size: 34, weight: 600 }),
    footer(th, W, H),
  ] }]);
}

function landscapeNews() {
  const th = THEMES.light, W = 1200, H = 628;
  return tpl('landscape-news', 'LinkedIn – announcement', 'announce', 'news', 'landscape', [{ bg: th.bg, layers: [
    I('brand:mark-navy', 880, 120, 240, 294, { opacity: 0.9 }),
    EB('Big news', 70, 60, 700, NAVY),
    H1('[Your headline\ngoes here]', 70, 120, 760, 220, 60, NAVY, { vAlign: 'middle' }),
    T('[One supporting line.]', 70, 360, 760, 60, { size: 30 }),
    R(70, 470, 1060, 2, th.line), I('brand:banner-navy', 70, 500, 280, 36, { alignX: 0 }), T('{website}', 650, 500, 480, 36, { size: 22, weight: 600, align: 'right', vAlign: 'middle' }),
  ] }]);
}

function landscapeBanner() {
  const W = 1200, H = 628;
  return tpl('landscape-banner', 'LinkedIn – brand banner', 'blank', null, 'landscape', [{ bg: SKY, layers: [
    H1('{business}', 70, 200, 760, 140, 64, NAVY, { align: 'center', vAlign: 'middle' }),
    T('{tagline}', 70, 350, 760, 50, { size: 26, letterSpacing: 0.18, uppercase: true, align: 'center' }),
    I('brand:mark-navy', 880, 120, 260, 318),
  ] }]);
}

export const BUILTIN_TEMPLATES = [
  tipCheck(), bigStat(), list5(), explain3(), mythCompare(), hotTake(), scamAlert(),
  stepsCarousel('guide-carousel', 'How-to carousel – 3 steps', 'guide', 'How to [do the thing] in 3 steps', 'Save this for later', [['[Step one title]', '[Explain the step in one or two short sentences. Keep it simple.]'], ['[Step two title]', '[Explain the step in one or two short sentences.]'], ['[Step three title]', '[Explain the step in one or two short sentences.]']], 'Need a hand?', 'We\'ll do it for you. Send us a message or visit {website}'),
  stepsCarousel('mistakes-carousel', 'Mistakes carousel – 3 mistakes', 'guide', '3 website mistakes costing you customers', 'Number 2 is the most common', [['No phone number at the top', 'Put your number and a contact button where people can see them straight away.'], ['Slow to load', 'Shrink big images and drop plugins you don\'t use. Aim for under 3 seconds.'], ['Not built for phones', 'Most visitors are on mobile. Check every page on your own phone.']], 'Want us to check yours?', 'Comment CHECK or message us. Free, no obligation.', 'mistakes'),
  portraitList(), portraitQuote(), storyTip(),
  poll4(), thisOrThat(), question(), fillBlank(),
  intro(), testimonial(), spotlight(), beforeAfter(), bts(), meetTeam(),
  offerSale(), offerCarousel(), pricing3(), servicePrice(), freebie(), productLaunch(), storyOffer(),
  news(), event(), hours(), christmas(), newYear(), landscapeNews(),
  ...blanks(), storyBlank(), landscapeBanner(),
];

export function blankDoc(formatId = 'square', bg = SKY) {
  const f = FORMATS[formatId];
  return { id: null, name: 'Untitled design', format: { id: f.id, w: f.w, h: f.h }, slides: [{ bg, bgImage: null, layers: [] }] };
}
