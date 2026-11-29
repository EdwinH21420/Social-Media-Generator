// The design editor: canvas preview, drag/resize, layers, properties, carousel slides and export.
import { store, save, addImage, getAssetURL, removeAsset, findPost } from '../store.js';
import { BRAND_GRADIENTS, BUILTIN_LOGOS, FONTS, GROUPS } from '../defaults.js';
import { FORMATS, blankDoc } from '../templates.js';
import { renderSlide, drawThumb, ensureFonts, fitTextSize, CANVAS_ICONS, loadImage, exportSlide } from '../render.js';
import { h, esc, $, $$, ICON, clone, uid, modal, confirmBox, toast, pickFile, promptBox, debounce, clamp, downloadBlob, today, PLATFORMS, fmtDate } from '../util.js';
import { findTemplate, docFromTemplate, downloadDesign, postFileBase, typeOptions, typeName, postLabel } from './shared.js';

const TOKENS = [['{business}', 'Business name'], ['{website}', 'Website'], ['{location}', 'Location'], ['{tagline}', 'Tagline'], ['{phone}', 'Phone'], ['{email}', 'Email'], ['{handle}', 'Social handle']];
const WEIGHTS = [[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'Semibold'], [700, 'Bold'], [800, 'Extra bold'], [900, 'Black']];
let clipboard = null;

export async function render(main, params) {
  /* ---------- load the document ---------- */
  let mode = 'scratch', post = null, tmpl = null, doc;
  if (params.post) {
    post = findPost(params.post);
    if (!post) { main.append(h('<div class="page"><div class="empty">That post no longer exists. <a href="#/calendar">Back to calendar</a></div></div>')); return; }
    mode = 'post'; doc = clone(post.design) || blankDoc('square');
  } else if (params.edit) {
    tmpl = store.db.templates.find((t) => t.id === params.edit);
    if (!tmpl) { location.hash = '#/templates'; return; }
    mode = 'template'; doc = clone(tmpl);
  } else if (params.template) {
    const t = findTemplate(params.template);
    doc = t ? docFromTemplate(t) : blankDoc('square');
  } else if (params.scratch) {
    try { doc = JSON.parse(sessionStorage.getItem('asc-scratch')); } catch { doc = null; }
    doc ||= { ...blankDoc('square'), id: uid('d') };
  } else doc = { ...blankDoc(params.new || 'square'), id: uid('d') };
  doc.slides.forEach((s) => s.layers.forEach((L) => { L.id ||= uid('L'); }));

  const brand = () => store.db.brand;
  let slideIdx = 0, selId = null, dirty = !!params.scratch;
  let hist = [], fut = [], lastKey = null, lastT = 0;
  let scale = 1, zoom = 'fit', infos = {}, raf = 0, guides = [];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const S = () => doc.slides[slideIdx];
  const L = () => S().layers.find((x) => x.id === selId) || null;
  const W = doc.format.w, H = doc.format.h;

  /* ---------- layout ---------- */
  const ctxLabel = mode === 'post' ? `For: ${fmtDate(post.date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${esc(typeName(post.typeId))}` : mode === 'template' ? 'Editing your template' : 'New design – not saved yet';
  const ed = h(`<div class="editor">
    <div class="ed-top">
      <button class="icon-btn" data-back aria-label="Back">${ICON.left}</button>
      <input class="name" type="text" value="${esc(doc.name || 'Untitled design')}" aria-label="Design name">
      <span class="small muted">${ctxLabel} · ${W}×${H}</span>
      <span class="spacer"></span>
      <button class="icon-btn" data-undo aria-label="Undo (Ctrl+Z)" title="Undo (Ctrl+Z)">${ICON.undo}</button>
      <button class="icon-btn" data-redo aria-label="Redo (Ctrl+Y)" title="Redo (Ctrl+Y)">${ICON.redo}</button>
      <select data-zoom style="width:auto;min-height:36px" aria-label="Zoom"><option value="fit">Fit</option><option value="0.25">25%</option><option value="0.5">50%</option><option value="0.75">75%</option><option value="1">100%</option></select>
      <button class="btn" data-dl>${ICON.dl} Download</button>
      <button class="btn" data-more aria-label="More">${ICON.menu}</button>
      <button class="btn primary" data-save>${ICON.check} ${mode === 'post' ? 'Save to post' : mode === 'template' ? 'Save template' : 'Save…'}</button>
    </div>
    <div class="ed-left" style="grid-row:2/4"><div class="ed-tabs"><button data-tab="add">Add</button><button data-tab="text">Saved text</button><button data-tab="brand">Brand</button><button data-tab="layers">Layers</button></div><div class="ed-pane" data-pane></div></div>
    <div class="stage" data-stage><div class="stage-inner" data-inner><canvas data-cv></canvas><div class="overlay" data-ov></div></div></div>
    <div class="ed-right" style="grid-row:2/4" data-props></div>
    <div class="ed-bottom" data-slides></div>
  </div>`);
  main.append(ed);
  const cv = $('[data-cv]', ed), ctx = cv.getContext('2d'), ov = $('[data-ov]', ed), stage = $('[data-stage]', ed), inner = $('[data-inner]', ed);

  /* ---------- history ---------- */
  function begin(key) {
    const now = Date.now();
    if (!(key && key === lastKey && now - lastT < 900)) { hist.push(JSON.stringify({ doc, slideIdx })); if (hist.length > 100) hist.shift(); fut = []; }
    lastKey = key; lastT = now; dirty = true; updateTop();
  }
  function restore(snap) { const s = JSON.parse(snap); doc.slides = s.doc.slides; doc.name = s.doc.name; slideIdx = Math.min(s.slideIdx, doc.slides.length - 1); if (!L()) selId = null; refreshAll(); }
  const undo = () => { if (!hist.length) return; fut.push(JSON.stringify({ doc, slideIdx })); restore(hist.pop()); lastKey = null; dirty = true; };
  const redo = () => { if (!fut.length) return; hist.push(JSON.stringify({ doc, slideIdx })); restore(fut.pop()); lastKey = null; dirty = true; };
  function updateTop() { $('[data-undo]', ed).disabled = !hist.length; $('[data-redo]', ed).disabled = !fut.length; }

  /* ---------- sizing & painting ---------- */
  function fit() {
    const avail = { w: stage.clientWidth - 60, h: stage.clientHeight - 60 };
    scale = zoom === 'fit' ? Math.max(0.1, Math.min(avail.w / W, avail.h / H)) : +zoom;
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    cv.style.width = inner.style.width = W * scale + 'px';
    cv.style.height = inner.style.height = H * scale + 'px';
    paint();
  }
  function paint() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
      infos = renderSlide(ctx, doc, slideIdx, brand());
      drawOverlay();
      thumbsSoon();
    });
  }
  const px = (v) => v * scale + 'px';
  function drawOverlay(hoverId) {
    ov.innerHTML = '';
    for (const l of S().layers) {
      if (l.type === 'text' && !l.hidden && infos[l.id]?.overflow) {
        const b = h(`<div class="over-box"><span>Text doesn't fit</span></div>`);
        Object.assign(b.style, { left: px(l.x), top: px(l.y), width: px(l.w), height: px(l.h) });
        ov.append(b);
      }
    }
    if (hoverId && hoverId !== selId) {
      const l = S().layers.find((x) => x.id === hoverId);
      if (l) { const b = h('<div class="hover-box"></div>'); Object.assign(b.style, { left: px(l.x), top: px(l.y), width: px(l.w), height: px(l.h) }); ov.append(b); }
    }
    const l = L();
    if (l) {
      const b = h(`<div class="sel ${l.locked ? 'locked' : ''}"></div>`);
      Object.assign(b.style, { left: px(l.x) , top: px(l.y), width: px(l.w), height: px(l.h) });
      if (!l.locked) ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach((d) => {
        const hd = h(`<div class="hd" data-h="${d}"></div>`);
        const X = d.includes('w') ? 0 : d.includes('e') ? 100 : 50, Y = d.includes('n') ? 0 : d.includes('s') ? 100 : 50;
        Object.assign(hd.style, { left: `calc(${X}% - 7px)`, top: `calc(${Y}% - 7px)`, cursor: `${d}-resize` });
        b.append(hd);
      });
      ov.append(b);
    }
    for (const g of guides) { const e = h('<div class="guide"></div>'); Object.assign(e.style, g.v ? { left: px(g.p), top: 0, width: '1px', height: '100%' } : { top: px(g.p), left: 0, height: '1px', width: '100%' }); ov.append(e); }
  }
  const thumbsSoon = debounce(() => $$('.slidethumb canvas', ed).forEach((c, i) => drawThumb(c, doc, i, brand(), 64)), 350);

  /* ---------- pointer interaction ---------- */
  const toDoc = (e) => { const r = ov.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; };
  const inside = (l, p) => p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h;
  function hit(p) {
    const cur = L();
    if (cur && !cur.locked && !cur.hidden && inside(cur, p)) return cur;
    return [...S().layers].reverse().find((l) => !l.hidden && !l.locked && inside(l, p)) || null;
  }
  let drag = null;
  ov.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const p = toDoc(e);
    const handle = e.target.dataset?.h;
    if (handle && L()) { drag = { kind: 'resize', dir: handle, start: p, orig: { ...L() }, moved: false }; }
    else {
      const l = hit(p);
      if (!l) { if (selId) { selId = null; renderProps(); renderLayersIfOpen(); } drawOverlay(); return; }
      if (l.id !== selId) { selId = l.id; renderProps(); renderLayersIfOpen(); }
      drag = { kind: 'move', start: p, orig: { ...l }, moved: false };
    }
    ov.setPointerCapture(e.pointerId);
    drawOverlay();
  });
  ov.addEventListener('pointermove', (e) => {
    const p = toDoc(e);
    if (!drag) { const l = hit(p); ov.style.cursor = l ? 'move' : 'default'; drawOverlay(l?.id); return; }
    const l = L(); if (!l) return;
    const dx = p.x - drag.start.x, dy = p.y - drag.start.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 2 / scale) return;
    if (!drag.moved) { begin('drag-' + l.id + Date.now()); drag.moved = true; }
    const o = drag.orig;
    if (drag.kind === 'move') {
      let nx = Math.round(o.x + dx), ny = Math.round(o.y + dy);
      guides = [];
      if (!e.altKey) { const s = snap(l, nx, ny, o.w, o.h); nx = s.x; ny = s.y; guides = s.g; }
      l.x = nx; l.y = ny;
    } else {
      let { x, y, w, h: hh } = o; const d = drag.dir;
      if (d.includes('e')) w = o.w + dx;
      if (d.includes('s')) hh = o.h + dy;
      if (d.includes('w')) { w = o.w - dx; x = o.x + dx; }
      if (d.includes('n')) { hh = o.h - dy; y = o.y + dy; }
      const keep = e.shiftKey || ((l.type === 'image' || l.type === 'icon' || (l.type === 'ellipse' && o.w === o.h)) && d.length === 2);
      if (keep) {
        const r = o.w / o.h;
        if (Math.abs(w - o.w) / o.w > Math.abs(hh - o.h) / o.h) hh = w / r; else w = hh * r;
        if (d.includes('w')) x = o.x + o.w - w;
        if (d.includes('n')) y = o.y + o.h - hh;
      }
      if (w < 10) { if (d.includes('w')) x -= 10 - w; w = 10; }
      if (hh < 10) { if (d.includes('n')) y -= 10 - hh; hh = 10; }
      Object.assign(l, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(hh) });
    }
    paint(); syncGeom();
  });
  ov.addEventListener('pointerup', () => { drag = null; if (guides.length) { guides = []; drawOverlay(); } });
  ov.addEventListener('dblclick', async (e) => {
    const l = hit(toDoc(e)); if (!l) return;
    if (l.type === 'text') { const ta = $('[data-text]', ed); if (ta) { ta.focus(); ta.select(); } }
    if (l.type === 'image') replaceImage(l);
  });

  function snap(l, x, y, w, hh) {
    const T = 6 / scale;
    const xs = [0, W / 2, W, 88, W - 88], ys = [0, H / 2, H, 80, H - 80];
    for (const o of S().layers) if (o.id !== l.id && !o.hidden) { xs.push(o.x, o.x + o.w / 2, o.x + o.w); ys.push(o.y, o.y + o.h / 2, o.y + o.h); }
    const g = [];
    const best = (pos, size, targets) => { let r = null; for (const [off] of [[0], [size / 2], [size]]) for (const t of targets) { const d = Math.abs(pos + off - t); if (d < T && (!r || d < r.d)) r = { d, v: t - off, t }; } return r; };
    const bx = best(x, w, xs); if (bx) { x = Math.round(bx.v); g.push({ v: true, p: bx.t }); }
    const by = best(y, hh, ys); if (by) { y = Math.round(by.v); g.push({ v: false, p: by.t }); }
    return { x, y, g };
  }

  /* ---------- keyboard ---------- */
  const onKey = (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.querySelector('.modal-back');
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); return; }
    if (typing) return;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    const l = L();
    if (mod && e.key.toLowerCase() === 'c' && l) { clipboard = clone(l); toast('Copied'); return; }
    if (mod && e.key.toLowerCase() === 'v' && clipboard) { e.preventDefault(); addLayer({ ...clone(clipboard), x: clipboard.x + 20, y: clipboard.y + 20 }); return; }
    if (!l) return;
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicate(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeLayer(); return; }
    if (e.key === 'Escape') { selId = null; renderProps(); drawOverlay(); return; }
    const n = e.shiftKey ? 10 : 1;
    const mv = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[e.key];
    if (mv && !l.locked) { e.preventDefault(); begin('nudge' + l.id); l.x += mv[0]; l.y += mv[1]; paint(); syncGeom(); }
  };
  document.addEventListener('keydown', onKey);

  /* ---------- layer operations ---------- */
  function addLayer(l) {
    begin();
    l.id = uid('L');
    S().layers.push(l);
    selId = l.id;
    refreshAll();
    return l;
  }
  function removeLayer() { const l = L(); if (!l) return; begin(); S().layers = S().layers.filter((x) => x.id !== l.id); selId = null; refreshAll(); }
  function duplicate() { const l = L(); if (!l) return; addLayer({ ...clone(l), x: l.x + 24, y: l.y + 24, locked: false }); }
  function arrange(dir) {
    const arr = S().layers; const i = arr.findIndex((x) => x.id === selId); if (i < 0) return;
    begin(); const [l] = arr.splice(i, 1);
    const j = dir === 'front' ? arr.length : dir === 'back' ? 0 : clamp(i + (dir === 'up' ? 1 : -1), 0, arr.length);
    arr.splice(j, 0, l); refreshAll();
  }
  const center = (cx, cy) => ({ x: Math.round(cx), y: Math.round(cy) });
  function newText(kind) {
    const b = brand(); const dark = isDarkSlide();
    const col = dark ? '#FFFFFF' : '#0B2530';
    const base = { type: 'text', font: b.bodyFont || 'Archivo', align: 'left', color: col, lineHeight: 1.3, x: 88, w: W - 176 };
    const k = {
      heading: { text: 'Your headline', size: 64, weight: 800, stretch: 125, uppercase: true, lineHeight: 1.08, h: 150, font: b.headingFont || 'Archivo' },
      sub: { text: 'A short supporting line', size: 36, weight: 600, h: 100 },
      body: { text: 'Write your message here. Keep it short and clear.', size: 28, weight: 400, h: 120 },
      label: { text: 'Label', size: 22, weight: 500, letterSpacing: 0.32, uppercase: true, h: 36, color: dark ? '#B3CBE0' : '#0B2530' },
    }[kind];
    const l = { ...base, ...k };
    l.y = Math.round(H / 2 - l.h / 2);
    return addLayer(l);
  }
  function newButton() {
    const dark = isDarkSlide();
    begin();
    const bw = Math.min(480, W - 176), y = Math.round(H * 0.7);
    const r = { id: uid('L'), type: 'rect', x: 88, y, w: bw, h: 90, fill: dark ? '#F2A69A' : '#0B2530', radius: 45, name: 'Button' };
    const t = { id: uid('L'), type: 'text', text: 'Send us a message', x: 88, y, w: bw, h: 90, size: 30, weight: 700, align: 'center', vAlign: 'middle', color: dark ? '#0B2530' : '#DEF9FE', font: 'Archivo', lineHeight: 1, name: 'Button text' };
    S().layers.push(r, t); selId = t.id; refreshAll();
  }
  function isDarkSlide() {
    const bg = S().bg; const hex = typeof bg === 'string' ? bg : bg?.stops?.[bg.type === 'radial' ? 1 : 0]?.[1] || '#0B2530';
    const m = /^#?([0-9a-f]{6})/i.exec(hex); if (!m) return true;
    const n = parseInt(m[1], 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) < 140;
  }
  async function addImageLayer(src, opts = {}) {
    const img = await loadImage(src);
    const iw = img?.naturalWidth || 800, ih = img?.naturalHeight || 600;
    const s = Math.min((W * (opts.maxW || 0.6)) / iw, (H * 0.6) / ih, 1.5);
    const w = Math.round(iw * s), hh = Math.round(ih * s);
    addLayer({ type: 'image', src, x: Math.round((W - w) / 2), y: Math.round((H - hh) / 2), w, h: hh, fit: 'contain', name: opts.name });
  }
  async function replaceImage(l) {
    const choice = await chooseImage();
    if (!choice) return;
    begin(); l.src = choice; delete l.placeholder; if (!l.fit) l.fit = 'cover';
    await loadImage(choice); refreshAll();
  }

  // Lets you upload a new picture or pick one you've used before.
  function chooseImage({ logos = false } = {}) {
    return new Promise((resolve) => {
      let out = null;
      const body = h(`<div><div class="row" style="margin-bottom:14px"><button class="btn primary" data-u>${ICON.upload} Upload from computer</button><span class="muted small">JPG or PNG. Large photos are shrunk to 2000px automatically.</span></div><h3 style="margin-bottom:8px">Your images</h3><div class="logogrid" style="grid-template-columns:repeat(4,1fr)" data-l></div></div>`);
      const list = $('[data-l]', body);
      const items = [...(logos ? BUILTIN_LOGOS.map((b) => ({ src: b.id, url: `assets/${b.id.slice(6)}.png` })) : []), ...store.db.assets.slice().reverse().map((a) => ({ src: 'asset:' + a.id, id: a.id }))];
      if (!items.length) list.append(h('<span class="muted small">Nothing uploaded yet.</span>'));
      items.forEach((it) => {
        const b = h(`<button style="height:90px"><img alt=""></button>`);
        if (it.url) $('img', b).src = it.url; else getAssetURL(it.id).then((u) => u && ($('img', b).src = u));
        b.onclick = () => { out = it.src; m.close(); };
        list.append(b);
      });
      $('[data-u]', body).onclick = async () => { const f = await pickFile(); if (f) { out = await addImage(f); m.close(); } };
      const m = modal({ title: 'Choose an image', body, wide: true, onClose: () => resolve(out) });
    });
  }

  /* ---------- left panel ---------- */
  let tab = 'add';
  $('.ed-tabs', ed).onclick = (e) => { const b = e.target.closest('button'); if (b) { tab = b.dataset.tab; renderLeft(); } };
  function renderLayersIfOpen() { if (tab === 'layers') renderLeft(); }
  function renderLeft() {
    $$('.ed-tabs button', ed).forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    const pane = $('[data-pane]', ed); pane.innerHTML = '';
    if (tab === 'add') {
      const t = h(`<div><h3>Text</h3><div class="addgrid">
        <button class="addbtn" data-t="heading"><span class="big">Heading</span></button>
        <button class="addbtn" data-t="sub"><span style="font-size:15px;font-weight:700">Subheading</span></button>
        <button class="addbtn" data-t="body"><span>Body text</span></button>
        <button class="addbtn" data-t="label"><span style="letter-spacing:.2em;font-size:11px">LABEL</span></button>
        <button class="addbtn" data-t="button" style="grid-column:1/-1">Button / pill with text</button></div></div>`);
      t.onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; b.dataset.t === 'button' ? newButton() : newText(b.dataset.t); };
      const sh = h(`<div><h3>Shapes</h3><div class="addgrid">
        <button class="addbtn" data-s="card">${ICON.square} Card</button><button class="addbtn" data-s="rect">${ICON.square} Rectangle</button>
        <button class="addbtn" data-s="circle">${ICON.circle} Circle</button><button class="addbtn" data-s="line">— Line</button>
        <button class="addbtn" data-s="frame" style="grid-column:1/-1">${ICON.image} Image frame (fill later)</button></div></div>`);
      sh.onclick = (e) => {
        const b = e.target.closest('[data-s]'); if (!b) return;
        const dark = isDarkSlide();
        const d = { card: { type: 'rect', x: 88, y: H / 2 - 100, w: W - 176, h: 200, fill: dark ? '#14323F' : 'rgba(255,255,255,0.6)', radius: 22 },
          rect: { type: 'rect', x: W / 2 - 150, y: H / 2 - 100, w: 300, h: 200, fill: '#7895B7', radius: 0 },
          circle: { type: 'ellipse', x: W / 2 - 100, y: H / 2 - 100, w: 200, h: 200, fill: '#F2A69A' },
          line: { type: 'rect', x: 88, y: H / 2, w: W - 176, h: 2, fill: dark ? 'rgba(255,255,255,0.2)' : 'rgba(11,37,48,0.25)', name: 'Line' },
          frame: { type: 'image', src: null, placeholder: 'Double-click to add an image', x: W / 2 - 250, y: H / 2 - 180, w: 500, h: 360, fit: 'cover', radius: 22 } }[b.dataset.s];
        Object.assign(d, center(d.x, d.y)); addLayer(d);
      };
      const im = h(`<div><h3>Images</h3><button class="btn" style="width:100%;justify-content:center" data-up>${ICON.upload} Upload an image</button><div class="logogrid" style="margin-top:8px" data-imgs></div></div>`);
      $('[data-up]', im).onclick = async () => { const f = await pickFile(); if (f) addImageLayer(await addImage(f)); };
      const imgs = store.db.assets.filter((a) => a.kind !== 'template').slice(-12).reverse();
      imgs.forEach((a) => { const b = h('<button><img alt=""></button>'); getAssetURL(a.id).then((u) => u && ($('img', b).src = u)); b.onclick = () => addImageLayer('asset:' + a.id); $('[data-imgs]', im).append(b); });
      const ic = h(`<div><h3>Icons</h3><div class="icongrid"></div></div>`);
      Object.entries(CANVAS_ICONS).forEach(([k, v]) => {
        const d = typeof v === 'string' ? v : v.d; const fill = typeof v === 'object' && v.fill;
        const b = h(`<button title="${k}" aria-label="${k} icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`);
        b.onclick = () => addLayer({ type: 'icon', icon: k, x: W / 2 - 40, y: H / 2 - 40, w: 80, h: 80, color: isDarkSlide() ? '#DEF9FE' : '#0B2530', stroke: 1.8 });
        $('.icongrid', ic).append(b);
      });
      pane.append(t, sh, im, ic);
    }
    if (tab === 'text') {
      const info = h(`<div><h3>Your details</h3><p class="small muted" style="margin:0 0 8px">These update automatically if you change them in the Brand kit.</p></div>`);
      TOKENS.forEach(([tok, lab]) => {
        const val = tok === '{business}' ? brand().name : brand()[tok.slice(1, -1)];
        const b = h(`<button class="snip"><b class="small muted">${esc(lab)}</b><br>${esc(val || '(not set yet)')}</button>`);
        b.onclick = () => insertText(tok);
        info.append(b);
      });
      pane.append(info);
      const groups = {};
      store.db.snippets.forEach((s) => (groups[s.group] ||= []).push(s));
      Object.entries(groups).forEach(([g, arr]) => {
        const box = h(`<div><h3>${esc(g)}</h3></div>`);
        arr.forEach((s) => { const b = h(`<button class="snip" style="margin-bottom:6px">${esc(s.text)}</button>`); b.onclick = () => insertText(s.text, g); box.append(b); });
        pane.append(box);
      });
      pane.append(h('<p class="small muted">Add your own saved text on the <a href="#/library">Captions &amp; hashtags</a> page.</p>'));
    }
    if (tab === 'brand') {
      const lg = h(`<div><h3>Logos</h3><div class="logogrid" data-l></div><button class="btn sm" style="margin-top:8px" data-ul>${ICON.upload} Upload another logo</button></div>`);
      BUILTIN_LOGOS.forEach((b) => { const bt = h(`<button title="${esc(b.name)}"><img src="assets/${b.id.slice(6)}.png" alt="${esc(b.name)}"></button>`); bt.onclick = () => addImageLayer(b.id, { maxW: b.w > b.h * 3 ? 0.5 : 0.3, name: 'Logo' }); $('[data-l]', lg).append(bt); });
      store.db.assets.filter((a) => a.kind === 'logo').forEach((a) => {
        const bt = h(`<button><img alt=""><span class="icon-btn del" role="button" aria-label="Delete logo">${ICON.x}</span></button>`);
        getAssetURL(a.id).then((u) => u && ($('img', bt).src = u));
        bt.onclick = async (e) => { if (e.target.closest('.del')) { if (await confirmBox('Delete logo?', 'Designs that use it will show an empty frame.', 'Delete', true)) { await removeAsset(a.id); renderLeft(); } return; } addImageLayer('asset:' + a.id, { maxW: 0.4, name: 'Logo' }); };
        $('[data-l]', lg).append(bt);
      });
      $('[data-ul]', lg).onclick = async () => { const f = await pickFile('image/png,image/svg+xml,image/webp,image/jpeg'); if (f) { const src = await addImage(f, 'logo'); renderLeft(); addImageLayer(src, { maxW: 0.4, name: 'Logo' }); } };
      const cl = h(`<div><h3>Colours</h3><p class="small muted" style="margin:0 0 8px">Click to colour the selected item, or the background if nothing is selected.</p><div class="swatches" data-c></div><h3 style="margin-top:14px">Gradients</h3><div class="swatches" data-g></div></div>`);
      brand().colours.forEach((c) => { const s = h(`<button class="sw" style="background:${c.hex}" title="${esc(c.name)} ${c.hex}" aria-label="${esc(c.name)}"></button>`); s.onclick = () => applyColour(c.hex); $('[data-c]', cl).append(s); });
      BRAND_GRADIENTS.forEach((g) => { const s = h(`<button class="sw grad" style="background:${cssFill(g.fill)}" title="${esc(g.name)}" aria-label="${esc(g.name)}"></button>`); s.onclick = () => applyColour(clone(g.fill)); $('[data-g]', cl).append(s); });
      pane.append(lg, cl);
    }
    if (tab === 'layers') {
      const box = h(`<div><h3>Layers (top first)</h3><div data-ll></div><p class="small muted">Tip: lock big background items so clicks go to what's on top. Alt-drag turns off snapping.</p></div>`);
      [...S().layers].reverse().forEach((l) => {
        const r = h(`<div class="layer-row ${l.id === selId ? 'on' : ''}"><span class="lt">${ICON[{ text: 'text', rect: 'square', ellipse: 'circle', image: 'image', icon: 'star' }[l.type]]}</span><span class="ln">${esc(layerName(l))}</span>
          <button class="icon-btn" data-a="hide" aria-label="${l.hidden ? 'Show' : 'Hide'}">${l.hidden ? ICON.eyeOff : ICON.eye}</button><button class="icon-btn" data-a="lock" aria-label="${l.locked ? 'Unlock' : 'Lock'}">${l.locked ? ICON.lock : ICON.unlock}</button></div>`);
        if (l.hidden) r.style.opacity = 0.5;
        r.onclick = (e) => {
          const a = e.target.closest('[data-a]')?.dataset.a;
          if (a === 'hide') { begin(); l.hidden = !l.hidden; }
          else if (a === 'lock') { begin(); l.locked = !l.locked; }
          else selId = l.id;
          refreshAll();
        };
        $('[data-ll]', box).append(r);
      });
      if (!S().layers.length) $('[data-ll]', box).append(h('<p class="muted small">No layers yet.</p>'));
      pane.append(box);
    }
  }
  const layerName = (l) => l.name || (l.type === 'text' ? (l.text || '').split('\n')[0].slice(0, 28) || 'Text' : l.type === 'icon' ? `Icon: ${l.icon}` : l.type === 'image' ? (l.src?.startsWith('brand:') ? 'Logo' : l.src ? 'Image' : 'Image frame') : l.type === 'ellipse' ? 'Circle' : 'Shape');
  function insertText(text) {
    const l = L();
    if (l && l.type === 'text') { begin(); l.text = l.text ? l.text + (text.startsWith('{') ? ' ' : '\n') + text : text; refreshAll(); return; }
    const t = newText('body'); t.text = text; refreshAll();
  }
  function applyColour(fill) {
    const l = L();
    begin();
    if (!l) { S().bg = fill; }
    else if (l.type === 'text' || l.type === 'icon') l.color = typeof fill === 'string' ? fill : fill.stops[0][1];
    else if (l.type === 'rect' || l.type === 'ellipse') l.fill = fill;
    else if (l.type === 'image' && !l.src) l.phFill = fill;
    refreshAll();
  }

  /* ---------- right panel (properties) ---------- */
  function field(label, input) { const f = h(`<label class="field"><span>${esc(label)}</span></label>`); f.append(input); return f; }
  function num(l, key, { step = 1, min = -9999, max = 99999, hist = true } = {}) {
    const i = h(`<input type="number" step="${step}" min="${min}" max="${max}" value="${+(l[key] ?? 0).toFixed(step < 1 ? 2 : 0)}" data-n="${key}">`);
    i.oninput = () => { if (i.value === '') return; if (hist) begin('num-' + key + l.id); l[key] = clamp(+i.value, min, max); paint(); };
    return i;
  }
  function seg(options, value, onPick) {
    const s = h(`<div class="seg">${options.map(([v, label, title]) => `<button data-v="${v}" class="${String(v) === String(value) ? 'on' : ''}" title="${esc(title || '')}" aria-label="${esc(title || label)}">${label}</button>`).join('')}</div>`);
    s.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $$('button', s).forEach((x) => x.classList.toggle('on', x === b)); onPick(b.dataset.v); };
    return s;
  }
  function colourControl(value, onChange, { gradient = false, none = false } = {}) {
    const wrap = h('<div></div>');
    const draw = () => {
      wrap.innerHTML = '';
      const sw = h('<div class="swatches"></div>');
      if (none) { const n = h(`<button class="sw" title="None" aria-label="None" style="background:linear-gradient(135deg,transparent 45%,#F28B82 45%,#F28B82 55%,transparent 55%)"></button>`); n.onclick = () => { value = null; onChange(null); draw(); }; sw.append(n); }
      brand().colours.forEach((c) => { const b = h(`<button class="sw ${value === c.hex ? 'on' : ''}" style="background:${c.hex}" title="${esc(c.name)}" aria-label="${esc(c.name)}"></button>`); b.onclick = () => { value = c.hex; onChange(value); draw(); }; sw.append(b); });
      if (gradient) BRAND_GRADIENTS.forEach((g) => { const b = h(`<button class="sw grad" style="background:${cssFill(g.fill)}" title="${esc(g.name)}" aria-label="${esc(g.name)}"></button>`); b.onclick = () => { value = clone(g.fill); onChange(value); draw(); }; sw.append(b); });
      wrap.append(sw);
      if (value && typeof value === 'object') {
        const g = h(`<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px"><div class="row" style="gap:6px" data-st></div>${value.type !== 'radial' ? `<label class="row small muted" style="gap:8px">Angle <input type="range" min="0" max="360" value="${value.angle ?? 135}" data-ang style="flex:1"></label>` : ''}</div>`);
        value.stops.forEach((st, i) => { const c = h(`<input type="color" value="${toHex(st[1])}" aria-label="Gradient colour ${i + 1}">`); c.oninput = () => { st[1] = c.value; onChange(value, true); }; $('[data-st]', g).append(c); });
        const ang = $('[data-ang]', g); if (ang) ang.oninput = () => { value.angle = +ang.value; onChange(value, true); };
        wrap.append(g);
      } else {
        const r = h(`<div class="row" style="gap:6px;margin-top:8px"><input type="color" value="${toHex(value)}" aria-label="Custom colour"><input type="text" value="${esc(value || '')}" placeholder="#0B2530" aria-label="Colour code" style="flex:1"></div>`);
        $('input[type=color]', r).oninput = (e) => { value = e.target.value; $('input[type=text]', r).value = value; onChange(value, true); };
        $('input[type=text]', r).onchange = (e) => { value = e.target.value.trim(); onChange(value); };
        wrap.append(r);
      }
    };
    draw();
    return wrap;
  }

  function syncGeom() {
    const l = L(); if (!l) return;
    ['x', 'y', 'w', 'h'].forEach((k) => { const i = $(`[data-props] [data-n="${k}"]`, ed); if (i && document.activeElement !== i) i.value = Math.round(l[k]); });
  }

  function renderProps() {
    const P = $('[data-props]', ed); P.innerHTML = '';
    const l = L();
    if (!l) return renderSlideProps(P);
    const grp = (title) => { const g = h(`<div class="prop-group"><h3>${esc(title)}</h3></div>`); P.append(g); return g; };
    const top = h(`<div class="row" style="margin-bottom:12px;gap:6px"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(layerName(l))}</b>
      <button class="icon-btn" data-a="dup" title="Duplicate (Ctrl+D)" aria-label="Duplicate">${ICON.dup}</button>
      <button class="icon-btn ${l.locked ? 'on' : ''}" data-a="lock" title="${l.locked ? 'Unlock' : 'Lock in place'}" aria-label="Lock">${l.locked ? ICON.lock : ICON.unlock}</button>
      <button class="icon-btn" data-a="del" title="Delete" aria-label="Delete">${ICON.trash}</button></div>`);
    top.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'dup') duplicate(); if (a === 'del') removeLayer(); if (a === 'lock') { begin(); l.locked = !l.locked; refreshAll(); } };
    P.append(top);

    if (l.type === 'text') {
      const g = grp('Text');
      const ta = h(`<textarea data-text rows="4" style="min-height:96px">${esc(l.text)}</textarea>`);
      ta.oninput = () => { begin('text' + l.id); l.text = ta.value; paint(); };
      g.append(ta);
      const ins = h(`<select style="margin-top:8px"><option value="">Insert your details…</option>${TOKENS.map(([t, n]) => `<option value="${t}">${esc(n)}</option>`).join('')}</select>`);
      ins.onchange = () => { if (!ins.value) return; begin(); const pos = ta.selectionStart ?? ta.value.length; l.text = ta.value.slice(0, pos) + ins.value + ta.value.slice(ta.selectionEnd ?? pos); ta.value = l.text; ins.value = ''; paint(); };
      g.append(ins);
      const st = grp('Style');
      const font = h(`<select>${FONTS.map((f) => `<option ${f === l.font ? 'selected' : ''}>${f}</option>`).join('')}</select>`);
      font.onchange = async () => { begin(); l.font = font.value; await document.fonts?.load(`${l.weight || 400} 40px "${l.font}"`).catch(() => {}); paint(); };
      const wt = h(`<select>${WEIGHTS.map(([v, n]) => `<option value="${v}" ${+l.weight === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`);
      wt.onchange = () => { begin(); l.weight = +wt.value; paint(); };
      const pg = h('<div class="pgrid"></div>');
      pg.append(field('Font', font), field('Weight', wt), field('Size', num(l, 'size', { min: 6, max: 600 })));
      const fitB = h(`<button class="btn sm" style="align-self:end;min-height:40px">Fit text</button>`);
      fitB.title = 'Shrink the text until it fits its box';
      fitB.onclick = () => { begin(); l.size = fitTextSize(l, brand()); refreshAll(); };
      pg.append(fitB);
      st.append(pg);
      const toggles = h(`<div class="row" style="gap:12px;margin-top:10px">
        <label class="check small"><input type="checkbox" data-t="stretch" ${(l.stretch || 100) >= 120 ? 'checked' : ''}> Wide (Apex style)</label>
        <label class="check small"><input type="checkbox" data-t="uppercase" ${l.uppercase ? 'checked' : ''}> CAPITALS</label>
        <label class="check small"><input type="checkbox" data-t="italic" ${l.italic ? 'checked' : ''}> <i>Italic</i></label></div>`);
      $$('input', toggles).forEach((c) => (c.onchange = () => { begin(); const k = c.dataset.t; if (k === 'stretch') l.stretch = c.checked ? 125 : 100; else l[k] = c.checked; paint(); }));
      st.append(toggles);
      const al = h('<div class="row" style="gap:8px;margin-top:12px"></div>');
      al.append(seg([['left', ICON.alignL, 'Align left'], ['center', ICON.alignC, 'Centre'], ['right', ICON.alignR, 'Align right']], l.align || 'left', (v) => { begin(); l.align = v; paint(); }));
      al.append(seg([['top', 'Top', 'Text at top of box'], ['middle', 'Mid', 'Text in middle of box'], ['bottom', 'Bot', 'Text at bottom of box']], l.vAlign || 'top', (v) => { begin(); l.vAlign = v; paint(); }));
      st.append(al);
      const sp = h('<div class="pgrid" style="margin-top:12px"></div>');
      sp.append(field('Line spacing', num(l, 'lineHeight', { step: 0.05, min: 0.6, max: 3 })), field('Letter spacing', num(l, 'letterSpacing', { step: 0.01, min: -0.1, max: 1 })));
      st.append(sp);
      grp('Text colour').append(colourControl(l.color, (v, live) => { if (!live) begin(); else begin('tc' + l.id); l.color = v || '#0B2530'; paint(); }));
      const bg = grp('Highlight behind text');
      bg.append(colourControl(l.bg || null, (v, live) => { begin(live ? 'tb' + l.id : undefined); l.bg = v; if (v && !l.pad) l.pad = 16; paint(); }, { none: true, gradient: true }));
      const bp = h('<div class="pgrid" style="margin-top:8px"></div>'); bp.append(field('Padding', num(l, 'pad', { min: 0, max: 200 })), field('Corner radius', num(l, 'radius', { min: 0, max: 500 }))); bg.append(bp);
    }
    if (l.type === 'rect' || l.type === 'ellipse') {
      grp('Fill').append(colourControl(l.fill, (v, live) => { begin(live ? 'f' + l.id : undefined); l.fill = v; paint(); }, { gradient: true, none: true }));
      const o = grp('Outline & corners'); const pg = h('<div class="pgrid"></div>');
      if (l.type === 'rect') pg.append(field('Corner radius', num(l, 'radius', { min: 0, max: 2000 })));
      pg.append(field('Outline width', num(l, 'strokeWidth', { min: 0, max: 100 })));
      o.append(pg);
      const oc = colourControl(l.stroke || null, (v, live) => { begin(live ? 's' + l.id : undefined); l.stroke = v; const add = v && !l.strokeWidth; if (add) l.strokeWidth = 4; paint(); if (add) renderProps(); }, { none: true });
      o.append(h('<span class="small muted" style="display:block;margin:10px 0 6px">Outline colour</span>'), oc);
      const sh = h(`<label class="check small" style="margin-top:10px"><input type="checkbox" ${l.shadow ? 'checked' : ''}> Drop shadow</label>`);
      $('input', sh).onchange = (e) => { begin(); l.shadow = e.target.checked ? { color: 'rgba(0,0,0,0.45)', blur: 50, y: 20 } : null; paint(); };
      o.append(sh);
    }
    if (l.type === 'image') {
      const g = grp('Image');
      const rb = h(`<button class="btn" style="width:100%;justify-content:center">${ICON.image} ${l.src ? 'Replace image' : 'Add image'}</button>`);
      rb.onclick = () => replaceImage(l);
      g.append(rb);
      if (l.src) {
        const fitSel = seg([['contain', 'Show all'], ['cover', 'Fill frame']], l.fit || 'contain', (v) => { begin(); l.fit = v; paint(); renderProps(); });
        fitSel.style.marginTop = '10px'; g.append(fitSel);
        if (l.fit === 'cover') {
          const pos = h(`<div style="margin-top:10px"><label class="small muted">Move picture left/right<input type="range" min="0" max="1" step="0.01" value="${l.posX ?? 0.5}" data-k="posX"></label><label class="small muted">Move picture up/down<input type="range" min="0" max="1" step="0.01" value="${l.posY ?? 0.5}" data-k="posY"></label></div>`);
          $$('input', pos).forEach((r) => (r.oninput = () => { begin('pos' + l.id); l[r.dataset.k] = +r.value; paint(); }));
          g.append(pos);
        }
        const rm = h(`<button class="btn ghost sm" style="margin-top:8px">Turn back into empty frame</button>`);
        rm.onclick = () => { begin(); l.src = null; l.placeholder = 'Double-click to add an image'; refreshAll(); };
        g.append(rm);
      } else g.append(h('<p class="small muted" style="margin-top:8px">Empty frames show a dashed box. Add a picture before you download.</p>'));
      const pg = h('<div class="pgrid" style="margin-top:10px"></div>'); pg.append(field('Corner radius', num(l, 'radius', { min: 0, max: 2000 }))); g.append(pg);
    }
    if (l.type === 'icon') {
      const g = grp('Icon');
      const grid = h('<div class="icongrid"></div>');
      Object.entries(CANVAS_ICONS).forEach(([k, v]) => {
        const d = typeof v === 'string' ? v : v.d; const fill = typeof v === 'object' && v.fill;
        const b = h(`<button class="${l.icon === k ? 'on' : ''}" title="${k}" aria-label="${k}"><svg viewBox="0 0 24 24" width="18" height="18" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`);
        b.onclick = () => { begin(); l.icon = k; paint(); $$('button', grid).forEach((x) => x.classList.toggle('on', x === b)); };
        grid.append(b);
      });
      g.append(grid);
      const pg = h('<div class="pgrid" style="margin-top:10px"></div>'); pg.append(field('Line thickness', num(l, 'stroke', { step: 0.1, min: 0.5, max: 6 }))); g.append(pg);
      grp('Icon colour').append(colourControl(l.color, (v, live) => { begin(live ? 'ic' + l.id : undefined); l.color = v || '#0B2530'; paint(); }));
    }

    const pos = grp('Position & size');
    const pg = h('<div class="pgrid4"></div>');
    ['x', 'y', 'w', 'h'].forEach((k) => pg.append(field(k.toUpperCase(), num(l, k, { min: k === 'w' || k === 'h' ? 1 : -5000 }))));
    pos.append(pg);
    const ctr = h(`<div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" data-c="h">Centre across</button><button class="btn sm" data-c="v">Centre down</button></div>`);
    ctr.onclick = (e) => { const c = e.target.closest('[data-c]')?.dataset.c; if (!c) return; begin(); if (c === 'h') l.x = Math.round((W - l.w) / 2); else l.y = Math.round((H - l.h) / 2); paint(); syncGeom(); };
    pos.append(ctr);
    const op = h(`<label class="small muted" style="display:block;margin-top:12px">Opacity<input type="range" min="0" max="1" step="0.01" value="${l.opacity ?? 1}"></label>`);
    $('input', op).oninput = (e) => { begin('op' + l.id); l.opacity = +e.target.value; paint(); };
    pos.append(op);
    const arr = h(`<div class="row" style="gap:6px;margin-top:12px"><button class="btn sm" data-r="front">To front</button><button class="btn sm" data-r="up">${ICON.up}</button><button class="btn sm" data-r="down">${ICON.down}</button><button class="btn sm" data-r="back">To back</button></div>`);
    arr.onclick = (e) => { const r = e.target.closest('[data-r]')?.dataset.r; if (r) arrange(r); };
    pos.append(arr);
  }

  function renderSlideProps(P) {
    const s = S();
    P.append(h(`<p class="small muted" style="margin-top:0">Nothing selected. Click something on the design to edit it, or change the background here.</p>`));
    const g = h(`<div class="prop-group"><h3>Background</h3></div>`);
    g.append(colourControl(s.bg, (v, live) => { begin(live ? 'bg' : undefined); s.bg = v || '#0B2530'; paint(); }, { gradient: true }));
    P.append(g);
    const bi = h(`<div class="prop-group"><h3>Background photo</h3></div>`);
    const b = h(`<button class="btn" style="width:100%;justify-content:center">${ICON.image} ${s.bgImage?.src ? 'Change photo' : 'Add a photo'}</button>`);
    b.onclick = async () => { const src = await chooseImage(); if (!src) return; begin(); s.bgImage = { ...(s.bgImage || {}), src, overlay: s.bgImage?.overlay ?? 'rgba(11,37,48,0.45)' }; await loadImage(src); refreshAll(); };
    bi.append(b);
    if (s.bgImage?.src) {
      const dark = /rgba\(11,37,48,([\d.]+)\)/.exec(typeof s.bgImage.overlay === 'string' ? s.bgImage.overlay : '')?.[1] ?? 0;
      const c = h(`<div style="margin-top:10px"><label class="small muted">Darken photo<input type="range" min="0" max="0.95" step="0.01" value="${dark}" data-o></label>
        <label class="small muted">Move left/right<input type="range" min="0" max="1" step="0.01" value="${s.bgImage.posX ?? 0.5}" data-k="posX"></label>
        <label class="small muted">Move up/down<input type="range" min="0" max="1" step="0.01" value="${s.bgImage.posY ?? 0.5}" data-k="posY"></label>
        <button class="btn ghost sm" data-rm>${ICON.trash} Remove photo</button></div>`);
      $('[data-o]', c).oninput = (e) => { begin('ov'); s.bgImage.overlay = `rgba(11,37,48,${e.target.value})`; paint(); };
      $$('[data-k]', c).forEach((r) => (r.oninput = () => { begin('bp'); s.bgImage[r.dataset.k] = +r.value; paint(); }));
      $('[data-rm]', c).onclick = () => { begin(); s.bgImage = null; refreshAll(); };
      bi.append(c);
    }
    P.append(bi);
    const sl = h(`<div class="prop-group"><h3>Slide ${slideIdx + 1} of ${doc.slides.length}</h3><div class="row" style="gap:6px"><button class="btn sm" data-s="dup">${ICON.dup} Duplicate slide</button><button class="btn sm" data-s="add">${ICON.plus} Blank slide</button>${doc.slides.length > 1 ? `<button class="btn sm" data-s="left">${ICON.left}</button><button class="btn sm" data-s="right">${ICON.right}</button><button class="btn sm danger" data-s="del">${ICON.trash} Delete slide</button>` : ''}</div>
      <p class="small muted" style="margin-top:10px">Add more slides to make an Instagram or LinkedIn carousel (up to 20 on Instagram).</p></div>`);
    sl.onclick = (e) => { const a = e.target.closest('[data-s]')?.dataset.s; if (a) slideAction(a); };
    P.append(sl);
    P.append(h(`<div class="prop-group"><h3>Shortcuts</h3><p class="small muted" style="margin:0">Double-click text to edit it · Double-click an image frame to add a photo · Arrow keys nudge (Shift = 10px) · Ctrl+Z undo · Ctrl+D duplicate · Delete removes · Ctrl+S saves</p></div>`));
  }

  /* ---------- slides strip ---------- */
  function slideAction(a, i = slideIdx) {
    if (a === 'select') { slideIdx = i; selId = null; refreshAll(); return; }
    begin();
    if (a === 'dup') { const c = clone(doc.slides[i]); c.layers.forEach((l) => (l.id = uid('L'))); doc.slides.splice(i + 1, 0, c); slideIdx = i + 1; }
    if (a === 'add') { doc.slides.splice(i + 1, 0, { bg: clone(doc.slides[i].bg), bgImage: null, layers: [] }); slideIdx = i + 1; }
    if (a === 'del' && doc.slides.length > 1) { doc.slides.splice(i, 1); slideIdx = Math.max(0, i - 1); }
    if (a === 'left' && i > 0) { const [s] = doc.slides.splice(i, 1); doc.slides.splice(i - 1, 0, s); slideIdx = i - 1; }
    if (a === 'right' && i < doc.slides.length - 1) { const [s] = doc.slides.splice(i, 1); doc.slides.splice(i + 1, 0, s); slideIdx = i + 1; }
    selId = null; refreshAll();
  }
  function renderSlides() {
    const bar = $('[data-slides]', ed); bar.innerHTML = '';
    bar.append(h(`<span class="small muted" style="margin-right:4px">${doc.slides.length > 1 ? 'Carousel' : 'Slides'}</span>`));
    doc.slides.forEach((_, i) => {
      const b = h(`<button class="slidethumb ${i === slideIdx ? 'on' : ''}" aria-label="Slide ${i + 1}"><canvas></canvas><span>${i + 1}</span></button>`);
      b.onclick = () => slideAction('select', i);
      bar.append(b);
      drawThumb($('canvas', b), doc, i, brand(), 64);
    });
    const add = h(`<button class="btn sm">${ICON.plus} Add slide</button>`); add.onclick = () => slideAction('dup');
    add.title = 'Adds a copy of this slide';
    bar.append(add);
  }

  function refreshAll() { renderProps(); renderLeft(); renderSlides(); paint(); updateTop(); }

  /* ---------- save / download ---------- */
  function syncName() { doc.name = $('.name', ed).value.trim() || 'Untitled design'; }
  $('.name', ed).oninput = () => { dirty = true; syncName(); };
  async function doSave() {
    syncName();
    if (mode === 'post') {
      const p = findPost(post.id); if (!p) return toast('This post was deleted', 'err');
      p.design = clone(doc); if (p.status === 'planned') p.status = 'draft';
      save(); dirty = false; toast('Design saved to the post');
      return true;
    }
    if (mode === 'template') {
      const i = store.db.templates.findIndex((t) => t.id === tmpl.id);
      const t = { ...clone(doc), id: tmpl.id, builtIn: false, group: tmpl.group, typeId: tmpl.typeId, name: doc.name };
      if (i >= 0) store.db.templates[i] = t; else store.db.templates.unshift(t);
      save(); dirty = false; toast('Template saved');
      return true;
    }
    saveMenu();
    return false;
  }
  function saveMenu() {
    const body = h(`<div style="display:flex;flex-direction:column;gap:12px">
      <button class="btn primary" data-a="post" style="justify-content:flex-start">${ICON.cal} Add to calendar as a post</button>
      <button class="btn" data-a="tpl" style="justify-content:flex-start">${ICON.grid} Save as my template</button>
      <p class="small muted" style="margin:0">Only want the image? Use Download instead. Nothing is kept unless you save it here.</p></div>`);
    const m = modal({ title: 'Save this design', body });
    $('[data-a=post]', body).onclick = () => { m.close(); addToCalendar(); };
    $('[data-a=tpl]', body).onclick = () => { m.close(); saveAsTemplate(); };
  }
  function addToCalendar() {
    const body = h(`<div class="grid2"><label class="field"><span>Date</span><input type="date" data-d value="${today()}"></label><label class="field"><span>Time</span><input type="time" data-t value="09:00"></label>
      <label class="field" style="grid-column:1/-1"><span>Type of post</span><select data-ty>${typeOptions(findTemplate(doc.fromTemplate)?.typeId || 'tip')}</select></label>
      <div class="field" style="grid-column:1/-1"><span>Post on</span><div class="row">${Object.values(PLATFORMS).map((p) => `<label class="check"><input type="checkbox" data-p="${p.id}" checked> ${p.name}</label>`).join('')}</div></div></div>`);
    modal({ title: 'Add to calendar', body, actions: [{ label: 'Cancel' }, { label: 'Add', kind: 'primary', onClick: () => {
      syncName();
      const p = { id: uid('p'), date: $('[data-d]', body).value || today(), time: $('[data-t]', body).value, platforms: $$('[data-p]', body).filter((c) => c.checked).map((c) => c.dataset.p), typeId: $('[data-ty]', body).value, title: doc.name, status: 'draft', caption: { main: '', fb: '', ig: '', li: '' }, hashtags: [], design: clone(doc), notes: '' };
      const cap = store.db.captions.find((c) => c.typeId === p.typeId); if (cap) p.caption.main = cap.text;
      store.db.posts.push(p); save(); dirty = false;
      toast(`Added to ${fmtDate(p.date)}. Keep editing, or open the post to write the caption.`, 'ok', 4000);
      location.hash = `#/editor?post=${p.id}`;
    } }] });
  }
  async function saveAsTemplate() {
    syncName();
    const body = h(`<div><label class="field"><span>Template name</span><input type="text" data-n value="${esc(doc.name)}"></label>
      <div class="grid2"><label class="field"><span>Use</span><select data-g>${Object.entries(GROUPS).map(([k, g]) => `<option value="${k}" ${k === (findTemplate(doc.fromTemplate)?.group || 'grow') ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>
      <label class="field"><span>Best for</span><select data-ty><option value="">Any type</option>${typeOptions(findTemplate(doc.fromTemplate)?.typeId || '')}</select></label></div></div>`);
    modal({ title: 'Save as my template', body, actions: [{ label: 'Cancel' }, { label: 'Save template', kind: 'primary', onClick: () => {
      const t = { ...clone(doc), id: uid('mt'), name: $('[data-n]', body).value || doc.name, group: $('[data-g]', body).value, typeId: $('[data-ty]', body).value || null, builtIn: false };
      t.slides.forEach((s) => s.layers.forEach((l) => (l.id = uid('L'))));
      store.db.templates.unshift(t); save();
      if (mode === 'scratch') dirty = false;
      toast('Saved to My templates');
    } }] });
  }
  function downloadMenu(anchor, items) {
    $$('.menu').forEach((m) => m.remove());
    const r = anchor.getBoundingClientRect();
    const m = h('<div class="menu" role="menu"></div>');
    items.forEach((it) => { if (it === '-') { m.append(h('<hr>')); return; } const b = h(`<button role="menuitem">${it.icon || ''} ${esc(it.label)}</button>`); b.onclick = () => { m.remove(); it.run(); }; m.append(b); });
    Object.assign(m.style, { position: 'fixed', top: r.bottom + 6 + 'px', right: window.innerWidth - r.right + 'px' });
    document.body.append(m);
    setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  const base = () => (mode === 'post' ? postFileBase(findPost(post.id) || post) : (doc.name || 'design').toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  $('[data-dl]', ed).onclick = (e) => downloadMenu(e.currentTarget, [
    { label: doc.slides.length > 1 ? 'All slides (zip of PNGs)' : 'PNG (best quality)', icon: ICON.dl, run: () => downloadDesign(doc, base()) },
    ...(doc.slides.length > 1 ? [{ label: `This slide only (PNG)`, icon: ICON.image, run: async () => downloadBlob(await exportSlide(doc, slideIdx, brand()), `${base()}_${String(slideIdx + 1).padStart(2, '0')}.png`) }] : []),
    { label: 'JPG (smaller file)', icon: ICON.image, run: () => downloadDesign(doc, base(), 'image/jpeg') },
  ]);
  $('[data-more]', ed).onclick = (e) => downloadMenu(e.currentTarget, [
    { label: 'Save as my template', icon: ICON.grid, run: saveAsTemplate },
    ...(mode !== 'post' ? [{ label: 'Add to calendar as a post', icon: ICON.cal, run: addToCalendar }] : [{ label: 'Open the post (caption & hashtags)', icon: ICON.edit, run: async () => { if (dirty) await doSave(); location.hash = '#/calendar'; setTimeout(async () => (await import('./shared.js')).openPost(post.id), 50); } }]),
    '-',
    { label: 'Make a copy in another size', icon: ICON.dup, run: resizeCopy },
  ]);
  $('[data-save]', ed).onclick = () => doSave();
  $('[data-undo]', ed).onclick = undo;
  $('[data-redo]', ed).onclick = redo;
  $('[data-zoom]', ed).onchange = (e) => { zoom = e.target.value; fit(); };
  $('[data-back]', ed).onclick = () => history.length > 1 ? history.back() : (location.hash = mode === 'post' ? '#/calendar' : '#/templates');

  // Scales everything into a different format and opens it as a new design.
  function resizeCopy() {
    const body = h(`<div><p class="muted">Creates a new design in another size, with everything scaled to fit. You will probably want to tidy the layout afterwards.</p><select data-f>${Object.values(FORMATS).filter((f) => f.id !== doc.format.id).map((f) => `<option value="${f.id}">${esc(f.name)} (${f.w}×${f.h})</option>`).join('')}</select></div>`);
    modal({ title: 'Copy in another size', body, actions: [{ label: 'Cancel' }, { label: 'Make copy', kind: 'primary', onClick: () => {
      const f = FORMATS[$('[data-f]', body).value];
      const sx = f.w / W, sy = f.h / H, s = Math.min(sx, sy);
      const copy = clone(doc); copy.id = uid('d'); copy.name = `${doc.name} (${f.name})`; copy.format = { id: f.id, w: f.w, h: f.h };
      copy.slides.forEach((sl) => sl.layers.forEach((l) => {
        const cx = (l.x + l.w / 2) * sx, cy = (l.y + l.h / 2) * sy;
        const keep = l.type === 'image' || l.type === 'icon' || l.type === 'ellipse';
        l.w = Math.round(keep ? l.w * s : l.w * sx); l.h = Math.round(keep ? l.h * s : l.h * (l.type === 'text' ? s : sy));
        l.x = Math.round(cx - l.w / 2); l.y = Math.round(cy - l.h / 2);
        if (l.type === 'text') { l.size = Math.round(l.size * s); if (l.pad) l.pad = Math.round(l.pad * s); }
        if (l.radius && !Array.isArray(l.radius)) l.radius = Math.round(l.radius * s);
      }));
      sessionStorage.setItem('asc-scratch', JSON.stringify(copy));
      location.hash = `#/editor?scratch=${Date.now()}`;
    } }] });
  }

  /* ---------- go ---------- */
  const onImg = () => paint();
  window.addEventListener('asc-img', onImg);
  const ro = new ResizeObserver(() => { if (zoom === 'fit') fit(); });
  ro.observe(stage);
  ensureFonts(doc).then(paint);
  document.fonts?.addEventListener?.('loadingdone', onImg);
  refreshAll(); fit();

  // cleanup when leaving the editor
  return async () => {
    if (dirty) {
      const leave = await new Promise((res) => modal({ title: 'Unsaved changes', body: '<p>You have changes that are not saved. What would you like to do?</p>', onClose: () => res(null),
        actions: [{ label: 'Stay here', onClick: () => res(false) }, { label: 'Leave without saving', kind: 'danger', onClick: () => res(true) }, ...(mode !== 'scratch' ? [{ label: 'Save and leave', kind: 'primary', onClick: async () => { await doSave(); res(true); } }] : [])] }));
      if (!leave) return false;
    }
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('asc-img', onImg);
    document.fonts?.removeEventListener?.('loadingdone', onImg);
    ro.disconnect();
    $$('.menu').forEach((m) => m.remove());
  };
}

/* ---------- helpers ---------- */
function cssFill(f) {
  if (typeof f === 'string') return f;
  const st = f.stops.map(([o, c]) => `${c} ${Math.round(o * 100)}%`).join(', ');
  return f.type === 'radial' ? `radial-gradient(circle at ${(f.cx ?? 0.5) * 100}% ${(f.cy ?? 0.5) * 100}%, ${st})` : `linear-gradient(${f.angle ?? 180}deg, ${st})`;
}
function toHex(c) {
  if (!c || typeof c !== 'string') return '#0b2530';
  if (/^#[0-9a-f]{6}$/i.test(c)) return c;
  if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + [...c.slice(1)].map((x) => x + x).join('');
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);
  if (m) return '#' + [m[1], m[2], m[3]].map((v) => (+v).toString(16).padStart(2, '0')).join('');
  return '#0b2530';
}
