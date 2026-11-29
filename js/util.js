// Small shared helpers used across the app.

export const uid = (p = '') => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
export const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function debounce(fn, ms) {
  let t;
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  d.flush = (...a) => { clearTimeout(t); fn(...a); };
  return d;
}

// Build DOM from an HTML string. Returns the first element.
export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/* ---------- Dates (all local, ISO yyyy-mm-dd strings) ---------- */
export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const startOfWeek = (d) => { const x = new Date(d); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); x.setHours(0, 0, 0, 0); return x; }; // Monday
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const weekdayIdx = (d) => (d.getDay() + 6) % 7; // 0 = Monday
export function fmtDate(s, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return parseISO(s).toLocaleDateString('en-GB', opts);
}

/* ---------- Toasts ---------- */
export function toast(msg, kind = 'ok', ms = 2600) {
  let wrap = $('#toasts');
  if (!wrap) { wrap = h('<div id="toasts"></div>'); document.body.append(wrap); }
  const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`);
  wrap.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms);
}

/* ---------- Modals ---------- */
export function modal({ title = '', body = '', wide = false, actions = [], onClose } = {}) {
  const m = h(`<div class="modal-back"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close aria-label="Close">${ICON.x}</button></div>
    <div class="modal-body"></div><div class="modal-foot"></div></div></div>`);
  const bodyEl = $('.modal-body', m);
  if (typeof body === 'string') bodyEl.innerHTML = body; else if (body) bodyEl.append(body);
  const foot = $('.modal-foot', m);
  const close = () => { m.remove(); document.removeEventListener('keydown', onKey); onClose && onClose(); };
  const onKey = (e) => { if (e.key === 'Escape' && document.body.lastElementChild === m) close(); };
  actions.forEach((a) => {
    const b = h(`<button class="btn ${a.kind || ''}">${esc(a.label)}</button>`);
    b.onclick = async () => { const r = a.onClick ? await a.onClick(m) : undefined; if (r !== false) close(); };
    foot.append(b);
  });
  if (!actions.length) foot.remove();
  $('[data-close]', m).onclick = close;
  m.addEventListener('pointerdown', (e) => { if (e.target === m) m.dataset.down = '1'; });
  m.addEventListener('click', (e) => { if (e.target === m && m.dataset.down) close(); delete m.dataset.down; });
  document.addEventListener('keydown', onKey);
  document.body.append(m);
  return { el: m, body: bodyEl, close };
}

export function confirmBox(title, text, okLabel = 'OK', danger = false) {
  return new Promise((res) => {
    modal({
      title, body: `<p>${esc(text)}</p>`, onClose: () => res(false),
      actions: [{ label: 'Cancel', onClick: () => res(false) }, { label: okLabel, kind: danger ? 'danger' : 'primary', onClick: () => { res(true); } }],
    });
  });
}

export function promptBox(title, label, value = '') {
  return new Promise((res) => {
    let done = false;
    const m = modal({
      title, body: `<label class="field"><span>${esc(label)}</span><input type="text" value="${esc(value)}"></label>`,
      onClose: () => { if (!done) res(null); },
      actions: [{ label: 'Cancel' }, { label: 'OK', kind: 'primary', onClick: (el) => { done = true; res($('input', el).value.trim()); } }],
    });
    const inp = $('input', m.body); inp.focus(); inp.select();
    inp.onkeydown = (e) => { if (e.key === 'Enter') { done = true; res(inp.value.trim()); m.close(); } };
  });
}

/* ---------- Files ---------- */
export function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function pickFile(accept = 'image/*', multiple = false) {
  return new Promise((res) => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept; i.multiple = multiple;
    i.onchange = () => res(multiple ? [...i.files] : i.files[0] || null);
    i.click();
  });
}

export const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'post';

// Base64 helpers that work with any unicode text / bytes.
export function bytesToB64(bytes) {
  let s = ''; const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(s);
}
export const textToB64 = (t) => bytesToB64(new TextEncoder().encode(t));
export function b64ToBytes(b64) {
  const s = atob(b64.replace(/\s/g, '')); const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Copied to clipboard'); }
  catch { const ta = h('<textarea></textarea>'); ta.value = t; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Copied to clipboard'); }
}

/* ---------- Minimal ZIP writer (stored, no compression) ---------- */
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export async function makeZip(files) { // files: [{name, blob}]
  const parts = []; const central = []; let offset = 0;
  const enc = new TextEncoder();
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer());
    const name = enc.encode(f.name); const crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(8, 0, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
    lh.setUint16(26, name.length, true);
    parts.push(lh.buffer, name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
    ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    central.push(ch.buffer, name);
    offset += 30 + name.length + data.length;
  }
  const csize = central.reduce((s, p) => s + (p.byteLength ?? p.length), 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, csize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}

/* ---------- UI icons (inline SVG, 24 viewbox, stroke) ---------- */
const s = (d, extra = '') => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  home: s('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>'),
  cal: s('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  grid: s('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
  brush: s('<path d="M14 4l6 6-8 8H6v-6z"/><path d="M11 7l6 6"/>'),
  tag: s('<path d="M4 12V4h8l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.3"/>'),
  palette: s('<path d="M12 3a9 9 0 1 0 0 18c1.3 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
  gear: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  x: s('<path d="M6 6l12 12M18 6L6 18"/>'),
  left: s('<path d="M15 5l-7 7 7 7"/>'),
  right: s('<path d="M9 5l7 7-7 7"/>'),
  up: s('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  down: s('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  undo: s('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  redo: s('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
  dl: s('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  upload: s('<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'),
  copy: s('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  trash: s('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  eye: s('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: s('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/>'),
  lock: s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  unlock: s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>'),
  text: s('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),
  square: s('<rect x="4" y="4" width="16" height="16" rx="3"/>'),
  circle: s('<circle cx="12" cy="12" r="8"/>'),
  image: s('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
  star: s('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  layers: s('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
  check: s('<path d="M5 12l5 5 9-10"/>'),
  sync: s('<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>'),
  cloud: s('<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A4 4 0 0 1 17.5 18z"/>'),
  edit: s('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  dup: s('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>'),
  alignL: s('<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>'),
  alignC: s('<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>'),
  alignR: s('<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>'),
  menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  list: s('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
  wand: s('<path d="M4 20L16 8M14 4v2M18 6h2M18 2l-1 1M20 10h-2"/>'),
  send: s('<path d="M4 12l16-8-6 16-3-7z"/>'),
};

export const PLATFORMS = {
  fb: { id: 'fb', name: 'Facebook', short: 'FB', color: '#4B8BF5', limit: 63206, fold: 480, tags: '1–3 hashtags' },
  ig: { id: 'ig', name: 'Instagram', short: 'IG', color: '#E1749C', limit: 2200, fold: 125, tags: 'max 5 hashtags' },
  li: { id: 'li', name: 'LinkedIn', short: 'IN', color: '#56B4D3', limit: 3000, fold: 210, tags: '3–5 hashtags' },
};

export function platformBadges(list = []) {
  return list.map((p) => `<span class="pbadge" style="--pc:${PLATFORMS[p]?.color}" title="${PLATFORMS[p]?.name}">${PLATFORMS[p]?.short}</span>`).join('');
}
