// Canvas renderer: one code path for the editor preview, thumbnails and the final PNG export,
// so what you see is exactly what you download.

export const CANVAS_ICONS = {
  check: 'M5 12l5 5 9-10',
  cross: 'M6 6l12 12M18 6L6 18',
  clock: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 7v5l3 2',
  phone: 'M8.5 2.5h7a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2zM11 18.5h2',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  globe: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  building: 'M5.5 3h13a1.5 1.5 0 0 1 1.5 1.5V21H4V4.5A1.5 1.5 0 0 1 5.5 3zM8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3',
  shop: 'M4 9l1.5-5h13L20 9M4 9h16v1.5a2.7 2.7 0 0 1-5.3 0a2.7 2.7 0 0 1-5.4 0a2.7 2.7 0 0 1-5.3 0zM5 12v8h14v-8M10 20v-5h4v5',
  bolt: 'M13 3L4 14h7l-1 7 9-11h-7z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  lock: 'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V7a4 4 0 0 1 8 0v4',
  warning: 'M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17.5h.01',
  server: 'M4 4h16v6H4zM4 14h16v6H4zM7.5 7h.01M7.5 17h.01',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  cloud: 'M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A4 4 0 0 1 17.5 18z',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13zM15.5 15.5L20 20',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6z',
  wifi: 'M2 9a15 15 0 0 1 20 0M5 12.5a10.5 10.5 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0M12 19.5h.01',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  rocket: 'M12 15l-3-3c1.5-4.5 4.5-8 10-9-1 5.5-4.5 8.5-9 10zM9 12l-4 1 2-4h4M12 15l-1 4 4-2v-4M5 19c0-2 1-3 2-3',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  chat: 'M4 5h16v11H9l-5 4z',
  mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 6l9 7 9-7',
  calendar: 'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 21H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 5zM3.5 10h17M8 3v4M16 3v4',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z',
  users: 'M9 11a3.5 3.5 0 1 1 0-7a3.5 3.5 0 1 1 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.4c2 .8 3.5 2.8 3.5 5.6',
  gift: 'M4 9h16v4H4zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z',
  percent: 'M19 5L5 19M7 5a2 2 0 1 1 0 4a2 2 0 1 1 0-4zM17 15a2 2 0 1 1 0 4a2 2 0 1 1 0-4z',
  thumb: 'M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 2.5 2.5L12.5 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7',
  heart: 'M12 20s-7-4.4-9-9a4.9 4.9 0 0 1 9-3.5A4.9 4.9 0 0 1 21 11c-2 4.6-9 9-9 9z',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  arrow: 'M4 12h16M14 6l6 6-6 6',
  star: { d: 'M12 2.5l2.9 6.2 6.6.7-4.9 4.5 1.4 6.6L12 17.2l-6 3.3 1.4-6.6-4.9-4.5 6.6-.7z', fill: true },
  play: { d: 'M7 4.5v15l12-7.5z', fill: true },
  dot: { d: 'M12 6a6 6 0 1 1 0 12a6 6 0 1 1 0-12z', fill: true },
};
const pathCache = new Map();
const getPath = (d) => { if (!pathCache.has(d)) pathCache.set(d, new Path2D(d)); return pathCache.get(d); };

/* ---------- images ---------- */
const imgCache = new Map(); // src -> {img, ok, p}
let assetResolver = async () => null;
export function setAssetResolver(fn) { assetResolver = fn; }

export function srcToUrl(src) {
  if (!src) return Promise.resolve(null);
  if (src.startsWith('brand:')) return Promise.resolve(`assets/${src.slice(6)}.png`);
  if (src.startsWith('asset:')) return assetResolver(src.slice(6));
  return Promise.resolve(src); // data: or http
}

export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  let e = imgCache.get(src);
  if (!e) {
    e = { img: null, ok: false };
    e.p = srcToUrl(src).then((url) => new Promise((res) => {
      if (!url) return res(null);
      const im = new Image();
      im.onload = () => { e.img = im; e.ok = true; res(im); window.dispatchEvent(new CustomEvent('asc-img', { detail: src })); };
      im.onerror = () => res(null);
      im.src = url;
    })).catch(() => null);
    imgCache.set(src, e);
  }
  return e.p;
}
export function forgetImage(src) { imgCache.delete(src); }
const getImg = (src) => { const e = imgCache.get(src); if (!e) { loadImage(src); return null; } return e.ok ? e.img : null; };

/* ---------- fonts ---------- */
export async function ensureFonts(doc) {
  if (!document.fonts) return;
  const want = new Set();
  for (const s of doc.slides) for (const L of s.layers) if (L.type === 'text') want.add(fontString(L, 40));
  await Promise.all([...want].map((f) => document.fonts.load(f).catch(() => {})));
}

function fontString(L, size) {
  const stretch = (L.stretch || 100) >= 120 ? 'expanded ' : '';
  return `${L.italic ? 'italic ' : ''}${stretch}${L.weight || 400} ${size}px "${L.font || 'Archivo'}", sans-serif`;
}
function setFont(ctx, L, size) {
  ctx.font = fontString(L, size);
  if ('fontStretch' in ctx) ctx.fontStretch = (L.stretch || 100) >= 120 ? 'expanded' : 'normal';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${(L.letterSpacing || 0) * size}px`;
}

/* ---------- tokens ---------- */
export function resolveTokens(text, brand = {}) {
  return String(text ?? '').replace(/\{(business|website|location|tagline|email|phone|handle)\}/g, (m, k) => {
    const v = k === 'business' ? brand.name : brand[k];
    return v || m;
  });
}

/* ---------- fills ---------- */
export function makeFill(ctx, fill, x, y, w, h) {
  if (!fill) return 'transparent';
  if (typeof fill === 'string') return fill;
  let g;
  if (fill.type === 'radial') {
    const cx = x + (fill.cx ?? 0.5) * w, cy = y + (fill.cy ?? 0.5) * h, r = (fill.r ?? 0.7) * Math.max(w, h);
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  } else {
    const a = ((fill.angle ?? 180) * Math.PI) / 180;
    const dx = Math.sin(a), dy = -Math.cos(a);
    const len = Math.abs(w * dx) + Math.abs(h * dy);
    const cx = x + w / 2, cy = y + h / 2;
    g = ctx.createLinearGradient(cx - (dx * len) / 2, cy - (dy * len) / 2, cx + (dx * len) / 2, cy + (dy * len) / 2);
  }
  for (const [o, c] of fill.stops || []) g.addColorStop(Math.max(0, Math.min(1, o)), c);
  return g;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  const rad = Array.isArray(r) ? r : [r || 0];
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, rad.map((v) => Math.max(0, Math.min(v, Math.min(w, h) / 2))));
  else ctx.rect(x, y, w, h);
}

/* ---------- text layout ---------- */
export function layoutText(ctx, L, brand, sizeOverride) {
  const size = sizeOverride || L.size || 32;
  let txt = resolveTokens(L.text, brand);
  if (L.uppercase) txt = txt.toUpperCase();
  setFont(ctx, L, size);
  const pad = L.pad || 0;
  const maxW = Math.max(10, L.w - pad * 2);
  const meas = (t) => ctx.measureText(t).width;
  const lines = [];
  let widest = 0;
  for (const para of txt.split('\n')) {
    const words = para.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (line && meas(test) > maxW) { lines.push(line); line = w; } else line = test;
    }
    lines.push(line);
  }
  for (const l of lines) widest = Math.max(widest, meas(l));
  const lh = size * (L.lineHeight || 1.2);
  return { lines, lh, size, height: lines.length * lh + pad * 2, widest, overflow: lines.length * lh + pad * 2 > L.h + 1 || widest > maxW + 2 };
}

// Largest font size (<= current) that fits the box.
export function fitTextSize(L, brand) {
  const ctx = document.createElement('canvas').getContext('2d');
  let s = L.size;
  while (s > 8 && layoutText(ctx, L, brand, s).overflow) s -= 1;
  return s;
}

function drawText(ctx, L, brand) {
  const lay = layoutText(ctx, L, brand);
  const pad = L.pad || 0;
  if (L.bg) { ctx.fillStyle = makeFill(ctx, L.bg, L.x, L.y, L.w, L.h); rr(ctx, L.x, L.y, L.w, L.h, L.radius || 0); ctx.fill(); }
  ctx.fillStyle = makeFill(ctx, L.color || '#000', L.x, L.y, L.w, L.h);
  const m = ctx.measureText('Hg');
  const asc = m.fontBoundingBoxAscent ?? lay.size * 0.9, desc = m.fontBoundingBoxDescent ?? lay.size * 0.25;
  const blockH = lay.lines.length * lay.lh;
  let top = L.y + pad;
  if (L.vAlign === 'middle') top = L.y + (L.h - blockH) / 2;
  else if (L.vAlign === 'bottom') top = L.y + L.h - pad - blockH;
  const ls = (L.letterSpacing || 0) * lay.size;
  ctx.textBaseline = 'alphabetic';
  const align = L.align || 'left';
  ctx.textAlign = align;
  let x = L.x + pad;
  if (align === 'center') x = L.x + L.w / 2 + ls / 2;
  if (align === 'right') x = L.x + L.w - pad + ls;
  lay.lines.forEach((line, i) => {
    const base = top + i * lay.lh + (lay.lh - (asc + desc)) / 2 + asc;
    ctx.fillText(line, x, base);
  });
  return lay;
}

/* ---------- layers ---------- */
function drawImageLayer(ctx, L) {
  const img = getImg(L.src);
  ctx.save();
  if (L.radius) { rr(ctx, L.x, L.y, L.w, L.h, L.radius); ctx.clip(); }
  if (img) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    if ((L.fit || 'contain') === 'cover') {
      const s = Math.max(L.w / iw, L.h / ih);
      const sw = L.w / s, sh = L.h / s;
      const px = L.posX ?? 0.5, py = L.posY ?? 0.5;
      ctx.drawImage(img, (iw - sw) * px, (ih - sh) * py, sw, sh, L.x, L.y, L.w, L.h);
    } else {
      const s = Math.min(L.w / iw, L.h / ih);
      const dw = iw * s, dh = ih * s;
      const ax = L.alignX ?? 0.5;
      ctx.drawImage(img, L.x + (L.w - dw) * ax, L.y + (L.h - dh) / 2, dw, dh);
    }
  } else if (!L.src || L.placeholder) {
    // empty image frame – shows where a photo goes
    ctx.fillStyle = makeFill(ctx, L.phFill || { type: 'linear', angle: 135, stops: [[0, '#7895B7'], [1, '#DEF9FE']] }, L.x, L.y, L.w, L.h);
    ctx.fillRect(L.x, L.y, L.w, L.h);
    ctx.setLineDash([14, 10]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(11,37,48,0.45)';
    rr(ctx, L.x + 10, L.y + 10, L.w - 20, L.h - 20, Math.max(0, (L.radius || 0) - 8)); ctx.stroke(); ctx.setLineDash([]);
    const label = { type: 'text', text: L.placeholder || 'Add an image', x: L.x + 20, y: L.y, w: L.w - 40, h: L.h, size: Math.max(14, Math.min(28, L.w / 12)), weight: 600, color: '#0B2530', align: 'center', vAlign: 'middle', lineHeight: 1.3 };
    drawText(ctx, label, {});
  }
  ctx.restore();
}

function drawIcon(ctx, L) {
  const def = CANVAS_ICONS[L.icon] || CANVAS_ICONS.check;
  const d = typeof def === 'string' ? def : def.d;
  const filled = typeof def === 'object' && def.fill;
  const s = Math.min(L.w, L.h) / 24;
  ctx.save();
  ctx.translate(L.x + (L.w - 24 * s) / 2, L.y + (L.h - 24 * s) / 2);
  ctx.scale(s, s);
  const p = getPath(d);
  if (filled) { ctx.fillStyle = L.color || '#0B2530'; ctx.fill(p); }
  else { ctx.strokeStyle = L.color || '#0B2530'; ctx.lineWidth = L.stroke || 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(p); }
  ctx.restore();
}

export function drawLayer(ctx, L, brand) {
  if (L.hidden) return null;
  ctx.save();
  ctx.globalAlpha = L.opacity ?? 1;
  if (L.shadow) { ctx.shadowColor = L.shadow.color || 'rgba(0,0,0,0.4)'; ctx.shadowBlur = L.shadow.blur ?? 40; ctx.shadowOffsetY = L.shadow.y ?? 16; }
  let info = null;
  if (L.type === 'rect' || L.type === 'ellipse') {
    if (L.type === 'rect') rr(ctx, L.x, L.y, L.w, L.h, L.radius || 0);
    else { ctx.beginPath(); ctx.ellipse(L.x + L.w / 2, L.y + L.h / 2, L.w / 2, L.h / 2, 0, 0, Math.PI * 2); }
    if (L.fill) { ctx.fillStyle = makeFill(ctx, L.fill, L.x, L.y, L.w, L.h); ctx.fill(); }
    ctx.shadowColor = 'transparent';
    if (L.stroke && L.strokeWidth) { ctx.strokeStyle = L.stroke; ctx.lineWidth = L.strokeWidth; if (L.dash) ctx.setLineDash([L.dash, L.dash * 0.7]); ctx.stroke(); }
  } else if (L.type === 'text') info = drawText(ctx, L, brand);
  else if (L.type === 'image') drawImageLayer(ctx, L);
  else if (L.type === 'icon') drawIcon(ctx, L);
  ctx.restore();
  return info;
}

export function drawBackground(ctx, slide, W, H) {
  ctx.fillStyle = makeFill(ctx, slide.bg || '#0B2530', 0, 0, W, H);
  ctx.fillRect(0, 0, W, H);
  const bi = slide.bgImage;
  if (bi && bi.src) {
    const img = getImg(bi.src);
    if (img) {
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const sw = W / s, sh = H / s;
      ctx.drawImage(img, (img.naturalWidth - sw) * (bi.posX ?? 0.5), (img.naturalHeight - sh) * (bi.posY ?? 0.5), sw, sh, 0, 0, W, H);
    }
    if (bi.overlay) { ctx.fillStyle = makeFill(ctx, bi.overlay, 0, 0, W, H); ctx.fillRect(0, 0, W, H); }
  }
}

// Draws a slide at its true size onto ctx (caller sets any scale transform first).
export function renderSlide(ctx, doc, idx, brand) {
  const { w: W, h: H } = doc.format;
  const slide = doc.slides[idx] || doc.slides[0];
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  drawBackground(ctx, slide, W, H);
  const infos = {};
  for (const L of slide.layers) infos[L.id] = drawLayer(ctx, L, brand);
  ctx.restore();
  return infos;
}

export function allImageSrcs(doc) {
  const out = new Set();
  for (const s of doc.slides) {
    if (s.bgImage?.src) out.add(s.bgImage.src);
    for (const L of s.layers) if (L.type === 'image' && L.src) out.add(L.src);
  }
  return [...out];
}

// Draw a small preview into an existing canvas element (keeps it crisp on HiDPI screens).
export function drawThumb(canvas, doc, idx, brand, cssWidth) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const { w: W, h: H } = doc.format;
  const cw = cssWidth || canvas.clientWidth || 240;
  const ch = (cw * H) / W;
  canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  canvas.style.aspectRatio = `${W} / ${H}`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform((cw * dpr) / W, 0, 0, (cw * dpr) / W, 0, 0);
  renderSlide(ctx, doc, idx, brand);
  // redraw once images/fonts arrive
  const pend = allImageSrcs(doc).filter((s) => !getImg(s));
  if (pend.length) Promise.all(pend.map(loadImage)).then(() => { if (canvas.isConnected) { ctx.setTransform((cw * dpr) / W, 0, 0, (cw * dpr) / W, 0, 0); renderSlide(ctx, doc, idx, brand); } });
}

// Full-resolution export of one slide.
export async function exportSlide(doc, idx, brand, type = 'image/png') {
  await ensureFonts(doc);
  await Promise.all(allImageSrcs(doc).map(loadImage));
  const c = document.createElement('canvas');
  c.width = doc.format.w; c.height = doc.format.h;
  const ctx = c.getContext('2d');
  renderSlide(ctx, doc, idx, brand);
  return new Promise((res) => c.toBlob(res, type, 0.92));
}
