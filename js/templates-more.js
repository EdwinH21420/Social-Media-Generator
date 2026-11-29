// More templates: the same layouts in several Apex colour schemes, plus extra carousels, stories,
// portrait and LinkedIn layouts. Each layout is a function of a palette, so every scheme stays on-brand.
import { NAVY, DEEP, PANEL, STEEL, MIST, ICE, CORAL, WHITE, SKY, ICEG, NIGHT, DUSK, T, H1, EB, R, C, I, PH, IC, footer, stars, tpl } from './tpl-kit.js';

export const PALETTES = {
  sky: { name: 'Apex sky', bg: SKY, text: NAVY, sub: NAVY, eyebrow: NAVY, accent: NAVY, onAccent: ICE, card: 'rgba(255,255,255,0.62)', cardText: NAVY, icon: NAVY, faint: 'rgba(11,37,48,0.16)', mark: 'brand:mark-navy', banner: 'brand:banner-navy', line: 'rgba(11,37,48,0.25)', site: NAVY, ph: 'rgba(255,255,255,0.55)' },
  navy: { name: 'Navy', bg: NAVY, text: WHITE, sub: ICE, eyebrow: MIST, accent: ICE, onAccent: NAVY, card: DEEP, cardText: WHITE, icon: ICE, faint: 'rgba(222,249,254,0.14)', mark: 'brand:mark-light', banner: 'brand:banner-light', line: 'rgba(255,255,255,0.2)', site: ICE, ph: ICEG },
  night: { name: 'Night', bg: NIGHT, text: WHITE, sub: ICE, eyebrow: MIST, accent: ICE, onAccent: NAVY, card: 'rgba(222,249,254,0.1)', cardText: WHITE, icon: ICE, faint: 'rgba(222,249,254,0.14)', mark: 'brand:mark-light', banner: 'brand:banner-light', line: 'rgba(255,255,255,0.2)', site: ICE, ph: ICEG, stars: true },
  coral: { name: 'Coral', bg: { type: 'linear', angle: 150, stops: [[0, '#F7C3B9'], [1, CORAL]] }, text: NAVY, sub: NAVY, eyebrow: NAVY, accent: NAVY, onAccent: '#FBE3DE', card: 'rgba(255,255,255,0.5)', cardText: NAVY, icon: NAVY, faint: 'rgba(11,37,48,0.14)', mark: 'brand:mark-navy', banner: 'brand:banner-navy', line: 'rgba(11,37,48,0.3)', site: NAVY, ph: 'rgba(255,255,255,0.5)' },
  ice: { name: 'Ice white', bg: { type: 'linear', angle: 160, stops: [[0, WHITE], [1, ICE]] }, text: NAVY, sub: '#2E4A5A', eyebrow: '#4A6372', accent: NAVY, onAccent: ICE, card: WHITE, cardText: NAVY, icon: NAVY, faint: 'rgba(11,37,48,0.1)', shadow: true, mark: 'brand:mark-navy', banner: 'brand:banner-navy', line: 'rgba(11,37,48,0.15)', site: NAVY, ph: MIST },
  steel: { name: 'Steel blue', bg: { type: 'linear', angle: 160, stops: [[0, '#56739A'], [1, '#34506F']] }, text: WHITE, sub: ICE, eyebrow: ICE, accent: NAVY, onAccent: ICE, card: 'rgba(11,37,48,0.3)', cardText: WHITE, icon: ICE, faint: 'rgba(255,255,255,0.14)', mark: 'brand:mark-white', banner: 'brand:banner-white', line: 'rgba(255,255,255,0.3)', site: WHITE, ph: MIST },
  dusk: { name: 'Dusk', bg: DUSK, text: WHITE, sub: ICE, eyebrow: CORAL, accent: CORAL, onAccent: NAVY, card: 'rgba(11,37,48,0.5)', cardText: WHITE, icon: ICE, faint: 'rgba(242,166,154,0.18)', mark: 'brand:mark-light', banner: 'brand:banner-light', line: 'rgba(255,255,255,0.2)', site: ICE, ph: ICEG },
  paper: { name: 'Paper', bg: '#F3F6F8', text: NAVY, sub: '#2E4A5A', eyebrow: '#4A6372', accent: CORAL, onAccent: NAVY, card: WHITE, cardText: NAVY, icon: NAVY, faint: 'rgba(11,37,48,0.08)', shadow: true, mark: 'brand:mark-navy', banner: 'brand:banner-navy', line: 'rgba(11,37,48,0.15)', site: NAVY, ph: MIST },
};
export const SCHEMES = Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, p.name]));

const SQ = 1080;
const head = (p, label, W = SQ) => [EB(label, 88, 80, W - 300, p.eyebrow), I(p.mark, W - 128, 66, 40, 49, { name: 'Logo mark' })];
const card = (x, y, w, h, p, r = 22, o = {}) => R(x, y, w, h, p.card, r, { ...(p.shadow ? { shadow: { color: 'rgba(11,37,48,0.12)', blur: 30, y: 10 } } : {}), ...o });
const btn = (text, x, y, w, h, p) => [R(x, y, w, h, p.accent, h / 2, { name: 'Button' }), T(text, x, y, w, h, { size: Math.round(h * 0.34), weight: 700, color: p.onAccent, align: 'center', vAlign: 'middle', lineHeight: 1, name: 'Button text' })];
const bg = (p, W, H) => (p.stars ? stars(W, H, 12, 17) : []);
const sfoot = (p, W, H) => [R(88, H - 250, W - 176, 2, p.line), I(p.banner, 88, H - 220, 390, 50, { alignX: 0 }), T('{website}', W - 548, H - 220, 460, 50, { size: 28, weight: 600, align: 'right', vAlign: 'middle', color: p.site })];
const lfoot = (p) => [R(70, 500, 1060, 2, p.line), I(p.banner, 70, 530, 280, 36, { alignX: 0 }), T('{website}', 650, 530, 480, 36, { size: 22, weight: 600, align: 'right', vAlign: 'middle', color: p.site })];

// Build one template per colour scheme from a layout.
function make(id, name, group, typeId, schemes, layout, format = 'square', extra = {}) {
  return schemes.map((s) => {
    const p = PALETTES[s];
    const slides = layout(p).map((sl) => ({ bg: sl.bg || p.bg, layers: sl.layers || sl }));
    return tpl(`${id}-${s}`, `${name} · ${p.name}`, group, typeId, format, slides, { theme: s, ...extra });
  });
}

/* ---------------- square layouts ---------------- */
const stats3 = (p) => [[bg(p, SQ, SQ), head(p, 'Results'),
  H1('What we delivered for [client]', 88, 128, 904, 130, 50, p.text),
  ['[3×]', '[+40%]', '[24/7]'].map((n, i) => {
    const y = 290 + i * 190;
    return [card(88, y, 904, 170, p), T(n, 120, y, 360, 170, { size: 92, weight: 800, stretch: 125, color: p.cardText, vAlign: 'middle', lineHeight: 1 }),
      T(['[faster page loads]', '[more enquiries]', '[monitoring and backups]'][i], 500, y, 460, 170, { size: 30, weight: 600, color: p.cardText, vAlign: 'middle' })];
  }),
  footer(p, SQ, SQ)]];

const quoteCentered = (p) => [[bg(p, SQ, SQ), head(p, 'Words to work by'),
  T('“', 88, 150, 904, 200, { size: 240, weight: 800, stretch: 125, color: p.accent, align: 'center', lineHeight: 0.8 }),
  T('[A short, punchy quote that sums up how you work.]', 120, 340, 840, 360, { size: 54, weight: 700, color: p.text, align: 'center', vAlign: 'middle', lineHeight: 1.2 }),
  R(490, 730, 100, 4, p.accent),
  T('— [Name]', 88, 760, 904, 44, { size: 28, weight: 600, color: p.sub, align: 'center' }),
  footer(p, SQ, SQ)]];

const tipNumber = (p) => [[bg(p, SQ, SQ), head(p, 'Tip of the week'),
  T('#1', 80, 130, 600, 270, { size: 250, weight: 800, stretch: 125, color: p.accent, lineHeight: 1 }),
  H1('[Your tip headline in a few words]', 88, 420, 904, 200, 60, p.text),
  T('[Explain the tip in one or two short sentences. Keep it simple and useful.]', 88, 640, 904, 170, { size: 32, color: p.sub }),
  footer(p, SQ, SQ)]];

const photoSplit = (p) => [[PH('Double-click to add your photo', 0, 0, 540, SQ, { name: 'Photo', phFill: p.ph }),
  EB('Behind the scenes', 600, 120, 400, p.eyebrow), I(p.mark, SQ - 128, 66, 40, 49),
  H1('[Your headline here]', 600, 260, 420, 320, 52, p.text, { vAlign: 'middle' }),
  T('[A line or two about the photo and why it matters.]', 600, 600, 420, 170, { size: 28, color: p.sub }),
  btn('{website}', 600, 800, 420, 80, p),
  I(p.banner, 600, 960, 300, 38, { alignX: 0 })]];

const photoTop = (p) => [[PH('Double-click to add your photo', 0, 0, SQ, 560, { name: 'Photo', phFill: p.ph }),
  I(p.mark, SQ - 128, 600, 40, 49), EB('[Label]', 88, 610, 700, p.eyebrow),
  H1('[Your headline here]', 88, 656, 904, 140, 56, p.text),
  T('[One supporting line.]', 88, 810, 904, 90, { size: 28, color: p.sub }),
  footer(p, SQ, SQ)]];

const features3 = (p) => [[bg(p, SQ, SQ), head(p, 'Why choose us'),
  H1('Built for small businesses', 88, 128, 904, 130, 54, p.text),
  [['code', 'Custom-coded', 'No templates, no bloat. Built around your business.'], ['shield', 'Secure by default', 'SSL, updates and backups looked after for you.'], ['server', 'Managed UK hosting', 'Fast, reliable hosting, with the techy bits handled for you.']].map(([ic, t, d], i) => {
    const y = 310 + i * 190;
    return [C(88, y + 14, 100, p.accent), IC(ic, 113, y + 39, 50, p.onAccent), T(t, 220, y, 770, 56, { size: 34, weight: 700, color: p.text, vAlign: 'middle' }), T(d, 220, y + 60, 770, 100, { size: 26, color: p.sub })];
  }),
  footer(p, SQ, SQ)]];

const doDont = (p) => {
  const box = (y, h, ok, label, text) => [card(88, y, 904, h, p), C(124, y + 34, 64, ok ? (p.accent === CORAL ? NAVY : p.accent) : CORAL), IC(ok ? 'check' : 'cross', 140, y + 50, 32, ok ? (p.accent === CORAL ? ICE : p.onAccent) : NAVY, { stroke: 3 }),
    T(label, 210, y + 38, 600, 56, { size: 30, weight: 800, stretch: 125, uppercase: true, color: p.cardText, vAlign: 'middle' }), T(text, 124, y + 124, 840, h - 150, { size: 34, weight: 600, color: p.cardText })];
  return [[bg(p, SQ, SQ), head(p, 'Do this, not that'), H1('[Topic] done right', 88, 128, 904, 80, 54, p.text),
    box(250, 300, true, 'Do', 'Put your phone number at the top of every page.'),
    box(580, 300, false, 'Don\'t', 'Hide your contact details on a separate page.'),
    footer(p, SQ, SQ)]];
};

const timeline3 = (p) => [[bg(p, SQ, SQ), head(p, 'How it works'),
  H1('From idea to live in 3 steps', 88, 128, 904, 130, 50, p.text),
  R(110, 330, 4, 520, p.faint),
  [['Free chat', 'We talk about your business and what you need.'], ['Design & build', 'We code your site and share it with you as we go.'], ['Go live', 'We launch it, host it and look after it for you.']].map(([t, d], i) => {
    const y = 320 + i * 190;
    return [C(88, y, 48, p.accent), T(String(i + 1), 88, y, 48, 48, { size: 24, weight: 800, color: p.onAccent, align: 'center', vAlign: 'middle', lineHeight: 1 }),
      T(t, 170, y - 4, 820, 56, { size: 36, weight: 700, color: p.text, vAlign: 'middle' }), T(d, 170, y + 56, 820, 90, { size: 27, color: p.sub })];
  }),
  footer(p, SQ, SQ)]];

const yesNo = (p) => [[bg(p, SQ, SQ), head(p, 'Quick question'),
  H1('[Your yes or no question here?]', 88, 200, 904, 420, 68, p.text, { align: 'center', vAlign: 'middle' }),
  btn('Yes', 140, 660, 380, 120, p),
  R(560, 660, 380, 120, p.card, 60), T('No', 560, 660, 380, 120, { size: 40, weight: 700, color: p.cardText, align: 'center', vAlign: 'middle', lineHeight: 1 }),
  T('Comment YES or NO', 88, 820, 904, 50, { size: 28, weight: 600, color: p.sub, align: 'center' }),
  footer(p, SQ, SQ)]];

const faq = (p) => [[bg(p, SQ, SQ), head(p, 'You asked'),
  card(88, 190, 780, 240, p, [30, 30, 30, 6]),
  T('[Your customer\'s question goes here?]', 128, 190, 700, 240, { size: 38, weight: 700, color: p.cardText, vAlign: 'middle', lineHeight: 1.25 }),
  R(212, 470, 780, 400, p.accent, [30, 30, 6, 30]),
  T('[Your answer in two or three plain-English sentences. Helpful first, salesy second.]', 252, 470, 700, 400, { size: 32, weight: 500, color: p.onAccent, vAlign: 'middle' }),
  footer(p, SQ, SQ)]];

const mythFact = (p) => [[bg(p, SQ, SQ), head(p, 'Myth vs fact'),
  card(88, 180, 904, 310, p),
  T('Myth', 124, 210, 400, 34, { size: 22, weight: 700, letterSpacing: 0.3, uppercase: true, color: p.cardText, opacity: 0.7 }),
  T('"You need to spend thousands to get a good website."', 124, 254, 840, 210, { size: 40, weight: 600, color: p.cardText, opacity: 0.75, lineHeight: 1.25 }),
  R(88, 520, 904, 360, p.accent, 22),
  T('Fact', 124, 552, 400, 34, { size: 22, weight: 700, letterSpacing: 0.3, uppercase: true, color: p.onAccent }),
  T('A fast, custom-coded site for a small business costs less than you think. Ask us for a quote.', 124, 596, 840, 260, { size: 40, weight: 700, color: p.onAccent, lineHeight: 1.25 }),
  footer(p, SQ, SQ)]];

const services3 = (p) => [[bg(p, SQ, SQ), head(p, 'What we do'),
  H1('Web & cyber solutions', 88, 128, 904, 80, 54, p.text),
  [['code', 'Websites', 'Custom-coded sites that load fast and work on every device.'], ['server', 'Hosting', 'Managed UK hosting with SSL and backups included.'], ['shield', 'Cyber security', 'Checks and fixes to keep your business safe online.']].map(([ic, t, d], i) => {
    const x = 88 + i * 309;
    return [card(x, 270, 285, 600, p), C(x + 28, 300, 96, p.accent), IC(ic, x + 52, 324, 48, p.onAccent),
      H1(t, x + 28, 430, 240, 80, 28, p.cardText, { lineHeight: 1.1 }), T(d, x + 28, 520, 235, 320, { size: 25, color: p.cardText })];
  }),
  footer(p, SQ, SQ)]];

const bookCall = (p) => [[bg(p, SQ, SQ), head(p, 'Let\'s talk'),
  H1('Ready for a website that works for you?', 88, 150, 904, 340, 66, p.text, { vAlign: 'middle' }),
  btn('Book a free call', 88, 530, 520, 100, p),
  [['globe', '{website}'], ['chat', '{handle}'], ['pin', 'Based in {location}']].map(([ic, t], i) => [IC(ic, 88, 690 + i * 70, 40, p.icon), T(t, 150, 684 + i * 70, 840, 52, { size: 30, weight: 600, color: p.text, vAlign: 'middle' })]),
  footer(p, SQ, SQ)]];

const countdown = (p) => [[bg(p, SQ, SQ), head(p, 'Last chance'),
  T('[3]', 88, 150, 904, 340, { size: 320, weight: 800, stretch: 125, color: p.accent, align: 'center', lineHeight: 1 }),
  H1('Days left', 88, 500, 904, 80, 64, p.text, { align: 'center' }),
  T('to claim [your offer]. Ends [date].', 88, 600, 904, 100, { size: 32, color: p.sub, align: 'center' }),
  btn('Claim now', 290, 750, 500, 100, p),
  footer(p, SQ, SQ)]];

const priceBadge = (p) => [[bg(p, SQ, SQ), head(p, 'New package'),
  PH('Product image or screenshot', 88, 170, 904, 480, { radius: 24, phFill: p.ph }),
  C(760, 110, 240, p.accent, { shadow: { color: 'rgba(0,0,0,0.3)', blur: 30, y: 10 } }),
  T('From\n£[XX]', 760, 110, 240, 240, { size: 44, weight: 800, stretch: 125, color: p.onAccent, align: 'center', vAlign: 'middle', lineHeight: 1.05 }),
  H1('[Package name]', 88, 690, 904, 70, 54, p.text),
  T('[What\'s included, in one line.]', 88, 770, 904, 90, { size: 28, color: p.sub }),
  footer(p, SQ, SQ)]];

const eventStrip = (p) => [[bg(p, SQ, SQ), head(p, 'Join us'),
  H1('[Free webinar: your topic here]', 88, 140, 904, 270, 64, p.text, { vAlign: 'middle' }),
  card(88, 450, 904, 190, p),
  [['calendar', 'Date', '[Date]'], ['clock', 'Time', '[Time]'], ['pin', 'Where', '[Online]']].map(([ic, l, v], i) => {
    const x = 124 + i * 290;
    return [IC(ic, x, 482, 40, p.cardText), T(l, x, 536, 260, 30, { size: 18, weight: 600, letterSpacing: 0.2, uppercase: true, color: p.cardText, opacity: 0.75 }), T(v, x, 568, 260, 50, { size: 30, weight: 700, color: p.cardText })];
  }),
  btn('Save your place', 88, 700, 480, 96, p),
  footer(p, SQ, SQ)]];

const testimonialPhoto = (p) => [[bg(p, SQ, SQ), head(p, 'Client love'),
  C(380, 140, 320, p.accent, { opacity: 0.35 }), PH('Client photo', 395, 155, 290, 290, { radius: 145, phFill: p.ph }),
  [0, 1, 2, 3, 4].map((i) => IC('star', 424 + i * 48, 480, 40, p.accent)),
  T('"[Their words about working with you, in one to three sentences.]"', 120, 540, 840, 240, { size: 36, weight: 600, color: p.text, align: 'center', vAlign: 'middle', lineHeight: 1.3 }),
  H1('[Client name]', 88, 796, 904, 40, 26, p.text, { align: 'center' }),
  T('[Business], [Town]', 88, 842, 904, 40, { size: 22, color: p.sub, align: 'center' }),
  footer(p, SQ, SQ)]];

const caseResults = (p) => [[bg(p, SQ, SQ), head(p, 'Case study'),
  H1('[Client name]', 88, 128, 904, 80, 64, p.text),
  T('[What they do, and what they needed from their website.]', 88, 216, 904, 90, { size: 28, color: p.sub }),
  PH('Screenshot of their new site', 88, 320, 904, 320, { radius: 22, phFill: p.ph }),
  [['[+X%]', '[enquiries]'], ['[Xs]', '[load time]'], ['[X]', '[pages built]']].map(([n, l], i) => {
    const x = 88 + i * 309;
    return [card(x, 670, 285, 200, p), T(n, x, 690, 285, 90, { size: 56, weight: 800, stretch: 125, color: p.cardText, align: 'center', vAlign: 'middle', lineHeight: 1 }), T(l, x + 10, 790, 265, 60, { size: 22, color: p.cardText, align: 'center' })];
  }),
  footer(p, SQ, SQ)]];

const bigWord = (p) => [[bg(p, SQ, SQ), head(p, 'Remember'),
  T('Speed.', 70, 230, 960, 300, { size: 220, weight: 800, stretch: 125, uppercase: true, color: p.text, lineHeight: 1, vAlign: 'middle' }),
  R(88, 560, 160, 8, p.accent),
  T('Visitors leave slow websites. Every second counts, so make yours fast.', 88, 600, 860, 160, { size: 38, weight: 500, color: p.sub }),
  footer(p, SQ, SQ)]];

const listicle5 = (p) => [[bg(p, SQ, SQ), head(p, 'Save this'),
  H1('5 signs you need a new website', 88, 128, 904, 130, 50, p.text),
  ['It doesn\'t work well on phones', 'It takes ages to load', 'You can\'t update it yourself', 'It looks dated next to competitors', 'It doesn\'t bring in enquiries'].map((t, i) => {
    const y = 290 + i * 96;
    return [C(88, y + 17, 46, p.accent), T(String(i + 1), 88, y + 17, 46, 46, { size: 24, weight: 800, color: p.onAccent, align: 'center', vAlign: 'middle', lineHeight: 1 }), T(t, 156, y, 836, 80, { size: 31, weight: 600, color: p.text, vAlign: 'middle' })];
  }),
  T('Sound familiar? Send us a message.', 88, 790, 904, 80, { size: 30, weight: 600, color: p.sub }),
  footer(p, SQ, SQ)]];

const badgeNew = (p) => [[bg(p, SQ, SQ), head(p, 'Announcement'),
  C(390, 150, 300, p.accent), T('New', 390, 150, 300, 300, { size: 76, weight: 800, stretch: 125, uppercase: true, color: p.onAccent, align: 'center', vAlign: 'middle', lineHeight: 1 }),
  H1('[What\'s new]', 88, 490, 904, 220, 64, p.text, { align: 'center', vAlign: 'middle' }),
  T('[One line about it.]', 88, 730, 904, 100, { size: 32, color: p.sub, align: 'center' }),
  footer(p, SQ, SQ)]];

const motivation = (p) => [[bg(p, SQ, SQ), EB('Monday motivation', 88, 90, 904, p.eyebrow, { align: 'center' }),
  IC('sparkle', 500, 170, 80, p.accent),
  T('[Your words to start the week.]', 110, 300, 860, 400, { size: 60, weight: 700, color: p.text, align: 'center', vAlign: 'middle', lineHeight: 1.2 }),
  T('Have a great week from the {business} team', 88, 760, 904, 60, { size: 26, color: p.sub, align: 'center' }),
  footer(p, SQ, SQ)]];

const contactCard = (p) => [[bg(p, SQ, SQ), head(p, 'Get in touch'),
  H1('Let\'s build something great', 88, 140, 904, 220, 66, p.text, { vAlign: 'middle' }),
  [['globe', '{website}'], ['chat', '{handle}'], ['pin', 'Based in {location}']].map(([ic, t], i) => {
    const y = 410 + i * 96;
    return [card(88, y, 904, 80, p, 18), IC(ic, 118, y + 20, 40, p.cardText), T(t, 182, y, 780, 80, { size: 30, weight: 600, color: p.cardText, vAlign: 'middle' })];
  }),
  btn('Send us a message', 88, 740, 520, 96, p),
  footer(p, SQ, SQ)]];

/* ---------------- carousels ---------------- */
function carousel(p, cover, coverSub, label, pages, ctaTitle, ctaText) {
  const total = pages.length + 2;
  const foot = (n) => [R(88, SQ - 146, SQ - 176, 2, p.line), I(p.banner, 88, SQ - 120, 311, 40, { alignX: 0 }), T(`${n}/${total}`, SQ - 288, SQ - 120, 200, 40, { size: 24, weight: 600, align: 'right', vAlign: 'middle', color: p.site })];
  return [
    [bg(p, SQ, SQ), head(p, label), H1(cover, 88, 240, 904, 400, 76, p.text, { vAlign: 'middle' }), T(coverSub, 88, 670, 904, 60, { size: 30, color: p.sub }),
      R(88, SQ - 146, SQ - 176, 2, p.line), I(p.banner, 88, SQ - 120, 311, 40, { alignX: 0 }), T('Swipe', SQ - 388, SQ - 120, 240, 40, { size: 24, weight: 600, align: 'right', vAlign: 'middle', color: p.site }), IC('arrow', SQ - 132, SQ - 118, 36, p.site, { stroke: 2.4 })],
    ...pages.map((pg, i) => [bg(p, SQ, SQ), pg(i), foot(i + 2)]),
    [bg(p, SQ, SQ), I(p.mark, 440, 150, 200, 245, { opacity: 0.9 }), H1(ctaTitle, 88, 430, 904, 190, 64, p.text, { align: 'center', vAlign: 'middle' }), T(ctaText, 140, 640, 800, 130, { size: 32, color: p.sub, align: 'center' }), foot(total)],
  ];
}
const tipsPage = (p, t, d, n) => () => [
  T(String(n).padStart(2, '0'), 80, 70, 500, 200, { size: 180, weight: 800, stretch: 125, color: p.faint, lineHeight: 1 }), I(p.mark, SQ - 128, 66, 40, 49),
  EB(`Tip ${n} of 5`, 88, 300, 600, p.eyebrow), H1(t, 88, 344, 904, 170, 58, p.text), T(d, 88, 540, 904, 280, { size: 36, weight: 500, color: p.sub })];
const tips5 = (p) => carousel(p, '5 quick wins for your website', 'Save this for later', 'Swipe for tips', [
  ['Put your number at the top', 'People want to call you, not hunt for your details.'], ['Shrink your images', 'Big photos are one of the most common reasons sites are slow.'],
  ['One clear button per page', 'Tell visitors exactly what to do next.'], ['Check it on your phone', 'Most people will see your site on mobile first.'], ['Keep your hours up to date', 'On your website and your Google Business Profile.'],
].map(([t, d], i) => tipsPage(p, t, d, i + 1)), 'Want a hand?', 'We can do all five for you. Visit {website}');

const faqPage = (p, q, a) => () => [I(p.mark, SQ - 128, 66, 40, 49), EB('Question', 88, 80, 600, p.eyebrow),
  card(88, 150, 904, 260, p, [30, 30, 30, 6]), T(q, 128, 150, 824, 260, { size: 42, weight: 700, color: p.cardText, vAlign: 'middle', lineHeight: 1.2 }),
  EB('Answer', 88, 460, 600, p.eyebrow), T(a, 88, 510, 904, 330, { size: 36, weight: 500, color: p.text })];
const faqCarousel = (p) => carousel(p, 'Your website questions, answered', 'Swipe for the answers', 'FAQ', [
  faqPage(p, 'How long does a new website take?', '[Your answer, for example: most small business sites take 2 to 4 weeks.]'),
  faqPage(p, 'Do I need hosting?', 'Yes. Hosting is where your website lives online. We can manage it for you so you never have to think about it.'),
  faqPage(p, 'Can I update it myself?', '[Your answer: how clients make changes, or how you do it for them.]'),
], 'Got another question?', 'Ask us in the comments or send us a message.');

const casePage = (p, label, title, body, photo) => () => [I(p.mark, SQ - 128, 66, 40, 49), EB(label, 88, 80, 600, p.eyebrow),
  H1(title, 88, 128, 904, 140, 56, p.text),
  photo ? PH(photo, 88, 300, 904, 340, { radius: 22, phFill: p.ph }) : null,
  T(body, 88, photo ? 670 : 320, 904, photo ? 200 : 480, { size: 34, weight: 500, color: p.sub })];
const caseCarousel = (p) => carousel(p, 'How we helped [client name]', 'A quick case study', 'Case study', [
  casePage(p, 'The problem', '[What wasn\'t working]', '[Describe their old website or situation in two or three sentences.]'),
  casePage(p, 'What we did', '[The solution]', '[What you built or fixed.]', 'Screenshot of the new site'),
  casePage(p, 'The result', '[The difference it made]', '[Results in their words, or numbers you can share.]'),
], 'Want results like this?', 'Send us a message or visit {website}');

/* ---------------- stories 1080×1920 ---------------- */
const SW = 1080, SH = 1920;
const shead = (p, label) => [EB(label, 88, 200, 700, p.eyebrow), I(p.mark, SW - 148, 180, 60, 73)];
const storyPoll = (p) => [[bg(p, SW, SH), shead(p, 'Quick poll'),
  H1('[Your question here?]', 88, 380, 904, 540, 92, p.text, { align: 'center', vAlign: 'middle' }),
  btn('[Option A]', 88, 1020, 904, 140, p),
  R(88, 1190, 904, 140, p.card, 70), T('[Option B]', 88, 1190, 904, 140, { size: 48, weight: 700, color: p.cardText, align: 'center', vAlign: 'middle', lineHeight: 1 }),
  T('Or add the poll sticker here', 88, 1380, 904, 50, { size: 28, color: p.sub, align: 'center', opacity: 0.8 }),
  sfoot(p, SW, SH)]];
const storyQuote = (p) => [[bg(p, SW, SH), shead(p, 'Words to work by'),
  T('“', 88, 400, 904, 260, { size: 320, weight: 800, stretch: 125, color: p.accent, align: 'center', lineHeight: 0.8 }),
  T('[A short, punchy quote.]', 110, 660, 860, 560, { size: 80, weight: 700, color: p.text, align: 'center', vAlign: 'middle', lineHeight: 1.15 }),
  T('— [Name]', 88, 1260, 904, 60, { size: 36, weight: 600, color: p.sub, align: 'center' }),
  sfoot(p, SW, SH)]];
const storyCountdown = (p) => [[bg(p, SW, SH), shead(p, 'Last chance'),
  T('[3]', 88, 380, 904, 480, { size: 460, weight: 800, stretch: 125, color: p.accent, align: 'center', lineHeight: 1 }),
  H1('Days left', 88, 880, 904, 110, 90, p.text, { align: 'center' }),
  T('to claim [your offer]', 88, 1010, 904, 80, { size: 44, color: p.sub, align: 'center' }),
  btn('Tap the link to claim', 88, 1360, 904, 130, p),
  sfoot(p, SW, SH)]];
const storyAsk = (p) => [[bg(p, SW, SH), shead(p, 'Ask us anything'),
  H1('Got a website question?', 88, 400, 904, 380, 96, p.text, { align: 'center', vAlign: 'middle' }),
  card(140, 860, 800, 340, p, 40), T('Add the question sticker here', 140, 860, 800, 340, { size: 36, color: p.cardText, align: 'center', vAlign: 'middle', opacity: 0.7 }),
  T('We\'ll answer the best ones this week.', 88, 1260, 904, 60, { size: 34, color: p.sub, align: 'center' }),
  sfoot(p, SW, SH)]];

/* ---------------- portrait 1080×1350 ---------------- */
const PW = 1080, PHh = 1350;
const portraitStat = (p) => [[bg(p, PW, PHh), head(p, 'Did you know?'),
  T('[XX%]', 80, 200, 920, 330, { size: 270, weight: 800, stretch: 125, color: p.accent, lineHeight: 1 }),
  T('[of people… your statistic in one short sentence.]', 88, 570, 904, 300, { size: 52, weight: 600, color: p.text, lineHeight: 1.2 }),
  T('Source: [where it comes from]', 88, 920, 904, 40, { size: 22, color: p.sub, opacity: 0.8 }),
  footer(p, PW, PHh)]];
const portraitPhoto = (p) => [[PH('Double-click to add your photo', 0, 0, PW, 760, { name: 'Photo', phFill: p.ph }),
  EB('[Label]', 88, 810, 700, p.eyebrow), I(p.mark, PW - 128, 796, 40, 49),
  H1('[Your headline here]', 88, 856, 904, 160, 60, p.text),
  T('[One supporting line.]', 88, 1030, 904, 100, { size: 30, color: p.sub }),
  footer(p, PW, PHh)]];
const portraitTips = (p) => [[bg(p, PW, PHh), head(p, 'Save this for later'),
  H1('[4 quick tips about your topic]', 88, 140, 904, 200, 64, p.text),
  ['[Tip one]', '[Tip two]', '[Tip three]', '[Tip four]'].map((t, i) => {
    const y = 400 + i * 140;
    return [card(88, y, 904, 116, p, 20), C(116, y + 32, 52, p.accent), IC('check', 128, y + 44, 28, p.onAccent, { stroke: 3 }), T(t, 196, y, 770, 116, { size: 32, weight: 600, color: p.cardText, vAlign: 'middle' })];
  }),
  T('[Call to action.]', 88, 990, 904, 90, { size: 30, color: p.sub }),
  footer(p, PW, PHh)]];

/* ---------------- LinkedIn landscape 1200×628 ---------------- */
const LW = 1200;
const liQuote = (p) => [[bg(p, LW, 628), I(p.mark, LW - 110, 50, 40, 49),
  T('“', 70, 40, 200, 160, { size: 180, weight: 800, stretch: 125, color: p.accent, lineHeight: 0.85 }),
  T('[A short quote or insight worth sharing.]', 70, 160, 1000, 230, { size: 48, weight: 700, color: p.text, vAlign: 'middle', lineHeight: 1.2 }),
  T('— [Name], {business}', 70, 410, 1000, 44, { size: 24, weight: 600, color: p.sub }), lfoot(p)]];
const liStats = (p) => [[bg(p, LW, 628), EB('This year', 70, 50, 700, p.eyebrow), I(p.mark, LW - 110, 40, 40, 49),
  H1('[Your year in numbers]', 70, 96, 1000, 70, 44, p.text),
  [['[XX]', '[websites launched]'], ['[XX]', '[happy clients]'], ['[XX%]', '[uptime]']].map(([n, l], i) => {
    const x = 70 + i * 360;
    return [card(x, 200, 340, 250, p), T(n, x, 230, 340, 110, { size: 84, weight: 800, stretch: 125, color: p.cardText, align: 'center', vAlign: 'middle', lineHeight: 1 }), T(l, x + 20, 350, 300, 80, { size: 24, color: p.cardText, align: 'center' })];
  }), lfoot(p)]];
const liEvent = (p) => [[bg(p, LW, 628), EB('Free webinar', 70, 50, 700, p.eyebrow), I(p.mark, LW - 110, 40, 40, 49),
  H1('[Your event title here]', 70, 100, 700, 220, 54, p.text, { vAlign: 'middle' }),
  T('[Date] · [Time] · [Online]', 70, 340, 700, 50, { size: 28, weight: 600, color: p.sub }),
  btn('Book your place', 70, 410, 360, 70, p),
  card(820, 110, 310, 330, p, 24), IC('calendar', 905, 160, 140, p.cardText, { stroke: 1.4 }), T('[12 Mar]', 820, 330, 310, 70, { size: 40, weight: 800, stretch: 125, color: p.cardText, align: 'center', vAlign: 'middle' }), lfoot(p)]];

export const MORE_TEMPLATES = [
  ...make('m-tipnum', 'Tip of the week – big number', 'grow', 'tip', ['sky', 'dusk', 'paper', 'navy'], tipNumber),
  ...make('m-listicle', 'Listicle – 5 signs', 'grow', 'list', ['navy', 'sky', 'coral', 'paper'], listicle5),
  ...make('m-dodont', 'Do this, not that', 'grow', 'myth', ['sky', 'navy', 'paper'], doDont),
  ...make('m-mythfact', 'Myth vs fact – stacked', 'grow', 'myth', ['dusk', 'ice', 'steel'], mythFact),
  ...make('m-bigword', 'One big word', 'grow', 'tip', ['coral', 'night', 'paper', 'steel'], bigWord),
  ...make('m-faq', 'FAQ – question & answer', 'grow', 'explain', ['sky', 'navy', 'paper'], faq),
  ...make('m-quote', 'Quote – centred', 'grow', 'tip', ['night', 'paper', 'steel', 'coral'], quoteCentered),
  ...make('m-tips5', 'Carousel – 5 quick wins', 'grow', 'guide', ['navy', 'sky'], tips5, 'square', { carousel: true }),
  ...make('m-faqcar', 'Carousel – FAQ', 'grow', 'guide', ['ice', 'dusk'], faqCarousel, 'square', { carousel: true }),
  ...make('m-yesno', 'Yes or no question', 'engage', 'poll', ['coral', 'navy', 'ice'], yesNo),
  ...make('m-motiv', 'Monday motivation', 'engage', 'poll', ['night', 'coral', 'sky'], motivation),
  ...make('m-stpoll', 'Story – poll', 'engage', 'poll', ['coral', 'navy'], storyPoll, 'story'),
  ...make('m-stask', 'Story – ask us anything', 'engage', 'poll', ['sky', 'navy'], storyAsk, 'story'),
  ...make('m-stats', 'Results – 3 big numbers', 'trust', 'spotlight', ['navy', 'ice', 'coral'], stats3),
  ...make('m-case', 'Case study – results', 'trust', 'spotlight', ['ice', 'navy', 'sky'], caseResults),
  ...make('m-testi', 'Testimonial with photo', 'trust', 'testimonial', ['paper', 'navy', 'coral'], testimonialPhoto),
  ...make('m-split', 'Photo split – half & half', 'trust', 'bts', ['navy', 'ice', 'coral'], photoSplit),
  ...make('m-phtop', 'Photo on top + headline', 'trust', 'bts', ['sky', 'navy', 'paper'], photoTop),
  ...make('m-casecar', 'Carousel – case study', 'trust', 'spotlight', ['navy', 'paper'], caseCarousel, 'square', { carousel: true }),
  ...make('m-stquote', 'Story – quote', 'trust', 'testimonial', ['night', 'paper'], storyQuote, 'story'),
  ...make('m-features', 'Why choose us – 3 features', 'sell', 'service', ['navy', 'ice', 'steel', 'sky'], features3),
  ...make('m-services', 'What we do – 3 services', 'sell', 'service', ['navy', 'sky', 'paper'], services3),
  ...make('m-timeline', 'How it works – 3 steps', 'sell', 'service', ['night', 'sky', 'coral'], timeline3),
  ...make('m-book', 'Book a free call', 'sell', 'freebie', ['coral', 'night', 'ice'], bookCall),
  ...make('m-contact', 'Get in touch – contact card', 'sell', 'freebie', ['navy', 'ice', 'steel'], contactCard),
  ...make('m-countdown', 'Countdown – days left', 'sell', 'offer', ['dusk', 'sky', 'navy'], countdown),
  ...make('m-price', 'Package with price badge', 'sell', 'offer', ['navy', 'ice', 'coral'], priceBadge),
  ...make('m-stcount', 'Story – countdown', 'sell', 'offer', ['dusk', 'sky'], storyCountdown, 'story'),
  ...make('m-badge', 'Announcement – NEW badge', 'announce', 'news', ['dusk', 'ice', 'sky'], badgeNew),
  ...make('m-event', 'Event – date, time & place', 'announce', 'news', ['sky', 'steel', 'night'], eventStrip),
  ...make('m-pstat', 'Portrait – big statistic', 'grow', 'tip', ['night', 'coral'], portraitStat, 'portrait'),
  ...make('m-pphoto', 'Portrait – photo + headline', 'trust', 'bts', ['navy', 'paper'], portraitPhoto, 'portrait'),
  ...make('m-ptips', 'Portrait – 4 tips', 'grow', 'list', ['sky', 'steel'], portraitTips, 'portrait'),
  ...make('m-liquote', 'LinkedIn – quote', 'grow', 'myth', ['navy', 'ice'], liQuote, 'landscape'),
  ...make('m-listats', 'LinkedIn – year in numbers', 'trust', 'spotlight', ['night', 'sky'], liStats, 'landscape'),
  ...make('m-lievent', 'LinkedIn – event', 'announce', 'news', ['steel', 'paper'], liEvent, 'landscape'),
];
