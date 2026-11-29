// Building blocks shared by every template file: colours, layer helpers, header/footer pieces.

export const FORMATS = {
  square: { id: 'square', name: 'Square 1:1', note: 'Instagram, Facebook, LinkedIn feed', w: 1080, h: 1080 },
  portrait: { id: 'portrait', name: 'Portrait 4:5', note: 'Instagram feed (takes up more screen)', w: 1080, h: 1350 },
  story: { id: 'story', name: 'Story 9:16', note: 'Stories and Reel covers', w: 1080, h: 1920 },
  landscape: { id: 'landscape', name: 'Landscape 1.91:1', note: 'LinkedIn and Facebook link posts', w: 1200, h: 628 },
};

export const NAVY = '#0B2530', DEEP = '#14323F', PANEL = '#1C3A47', STEEL = '#7895B7', MIST = '#B3CBE0', ICE = '#DEF9FE', CORAL = '#F2A69A', WHITE = '#FFFFFF';
export const SKY = { type: 'linear', angle: 135, stops: [[0, STEEL], [0.55, MIST], [1, ICE]] };
export const ICEG = { type: 'linear', angle: 135, stops: [[0, STEEL], [1, ICE]] };
export const MISTG = { type: 'linear', angle: 135, stops: [[0, MIST], [1, ICE]] };
export const NIGHT = { type: 'radial', cx: 0.5, cy: 0.3, r: 0.75, stops: [[0, '#1C4253'], [1, NAVY]] };
// Navy with a soft coral glow on the right, so text and buttons near the edges stay readable.
export const DUSK = { type: 'radial', cx: 0.95, cy: 0.42, r: 0.85, stops: [[0, '#D9968C'], [0.35, '#5A4E5C'], [0.75, '#16303C'], [1, NAVY]] };

export const THEMES = {
  light: { bg: SKY, text: NAVY, sub: NAVY, eyebrow: NAVY, card: 'rgba(255,255,255,0.6)', mark: 'brand:mark-navy', banner: 'brand:banner-navy', line: 'rgba(11,37,48,0.25)', site: NAVY },
  dark: { bg: NAVY, text: WHITE, sub: ICE, eyebrow: MIST, card: DEEP, mark: 'brand:mark-light', banner: 'brand:banner-light', line: 'rgba(255,255,255,0.2)', site: ICE },
  night: { bg: NIGHT, text: WHITE, sub: ICE, eyebrow: MIST, card: 'rgba(222,249,254,0.1)', mark: 'brand:mark-light', banner: 'brand:banner-light', line: 'rgba(255,255,255,0.2)', site: ICE },
};

/* ---------- layer helpers ---------- */
export const T = (text, x, y, w, h, o = {}) => ({ type: 'text', text, x, y, w, h, font: 'Archivo', size: 30, weight: 400, color: NAVY, lineHeight: 1.35, align: 'left', ...o });
export const H1 = (text, x, y, w, h, size, color, o = {}) => T(text, x, y, w, h, { size, color, weight: 800, stretch: 125, uppercase: true, lineHeight: 1.08, ...o });
export const EB = (text, x, y, w, color, o = {}) => T(text, x, y, w, 32, { size: 22, weight: 500, letterSpacing: 0.32, uppercase: true, color, lineHeight: 1.3, ...o });
export const R = (x, y, w, h, fill, radius = 0, o = {}) => ({ type: 'rect', x, y, w, h, fill, radius, ...o });
export const C = (x, y, d, fill, o = {}) => ({ type: 'ellipse', x, y, w: d, h: d, fill, ...o });
export const I = (src, x, y, w, h, o = {}) => ({ type: 'image', src, x, y, w, h, fit: 'contain', ...o });
export const PH = (label, x, y, w, h, o = {}) => ({ type: 'image', src: null, placeholder: label, x, y, w, h, fit: 'cover', ...o });
export const IC = (icon, x, y, s, color, o = {}) => ({ type: 'icon', icon, x, y, w: s, h: s, color, stroke: 1.8, ...o });

export const mark = (th, W, y = 66) => I(th.mark, W - 88 - 40, y, 40, 49, { name: 'Logo mark' });
export function footer(th, W, H) {
  const y = H - 120;
  return [
    R(88, y - 26, W - 176, 2, th.line, 0, { name: 'Footer line' }),
    I(th.banner, 88, y, 311, 40, { alignX: 0, name: 'Logo' }),
    T('{website}', W - 88 - 460, y, 460, 40, { size: 24, weight: 600, letterSpacing: 0.04, align: 'right', vAlign: 'middle', color: th.site, lineHeight: 1.2, name: 'Website' }),
  ];
}
export function stars(W, H, n = 14, seed = 7) {
  const out = []; let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < n; i++) { const d = 4 + rnd() * 6; out.push(C(rnd() * W, rnd() * H * 0.62, d, ICE, { opacity: 0.3 + rnd() * 0.3, name: 'Star' })); }
  return out;
}
export const checkRow = (text, y, th, o = {}) => [
  R(88, y, 904, o.h || 100, th.card, 20),
  C(116, y + ((o.h || 100) - 52) / 2, 52, NAVY),
  IC(o.icon || 'check', 127, y + ((o.h || 100) - 30) / 2, 30, ICE, { stroke: 3 }),
  T(text, 196, y, 770, o.h || 100, { size: o.size || 32, weight: 600, vAlign: 'middle', lineHeight: 1.25, color: th.text === WHITE ? NAVY : th.text }),
];
export const numRow = (n, text, y, th) => [
  R(88, y, 904, 80, th.card, 18),
  C(112, y + 17, 46, NAVY),
  T(String(n), 112, y + 17, 46, 46, { size: 26, weight: 800, color: ICE, align: 'center', vAlign: 'middle', lineHeight: 1 }),
  T(text, 182, y, 790, 80, { size: 29, weight: 600, vAlign: 'middle', lineHeight: 1.25, color: th.text }),
];

let counter = 0;
export function tpl(id, name, group, typeId, format, slides, extra = {}) {
  const f = FORMATS[format];
  return {
    id: 't-' + id, name, group, typeId, builtIn: true, format: { id: f.id, w: f.w, h: f.h },
    slides: slides.map((s) => ({ bg: s.bg, bgImage: s.bgImage || null, layers: s.layers.flat(Infinity).filter(Boolean).map((L) => ({ id: 'L' + (++counter), ...L })) })),
    theme: extra.theme || inferTheme(slides[0].bg),
    ...extra,
  };
}
export function inferTheme(bg) {
  if (bg === SKY || bg === ICEG || bg === MISTG) return 'sky';
  if (bg === NIGHT) return 'night';
  if (bg === DUSK) return 'dusk';
  if (bg === NAVY) return 'navy';
  return 'other';
}

