// Pieces shared by several pages: post cards, the post editor window, the template picker, downloads.
import { store, save, postType, newPost, findPost } from '../store.js';
import { GROUPS } from '../defaults.js';
import { BUILTIN_TEMPLATES, FORMATS, blankDoc } from '../templates.js';
import { SCHEMES } from '../templates-more.js';
import { drawThumb, exportSlide, resolveTokens } from '../render.js';
import { h, esc, $, $$, modal, confirmBox, toast, ICON, PLATFORMS, platformBadges, fmtDate, clone, uid, copyText, downloadBlob, makeZip, slug, today } from '../util.js';

export const STATUS = { planned: 'Planned', draft: 'Designing', ready: 'Ready to post', posted: 'Posted' };
export const typeColor = (typeId) => GROUPS[postType(typeId)?.group]?.color || '#8FB0BF';
export const typeName = (typeId) => postType(typeId)?.name || 'Post';
export const postLabel = (p) => p.title || typeName(p.typeId);

export function allTemplates() { return [...store.db.templates, ...BUILTIN_TEMPLATES]; }
export function findTemplate(id) { return allTemplates().find((t) => t.id === id); }

export function thumbCanvas(doc, width = 200, idx = 0) {
  const c = document.createElement('canvas');
  c.style.width = width + 'px';
  requestAnimationFrame(() => drawThumb(c, doc, idx, store.db.brand, width));
  return c;
}

export function typeOptions(sel) {
  return Object.entries(GROUPS).filter(([g]) => g !== 'blank').map(([g, G]) =>
    `<optgroup label="${esc(G.name)}">${store.db.postTypes.filter((t) => t.group === g).map((t) => `<option value="${t.id}" ${t.id === sel ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`).join('');
}

export function postCard(p, { thumb = true } = {}) {
  const el = h(`<div class="pcard ${p.status}" style="--tc:${typeColor(p.typeId)}" tabindex="0" role="button">
    <div class="row" style="gap:6px"><span class="status ${p.status}">${p.time || ''}</span><span class="spacer"></span>${platformBadges(p.platforms)}</div>
    <div class="t">${esc(postLabel(p))}</div></div>`);
  if (thumb && p.design) el.append(thumbCanvas(p.design, 160));
  if (!p.design) el.append(h(`<div class="small muted">${p.status === 'planned' ? 'Needs a design' : ''}</div>`));
  el.onclick = () => openPost(p.id);
  el.onkeydown = (e) => { if (e.key === 'Enter') openPost(p.id); };
  return el;
}

/* ---------- downloads ---------- */
export async function downloadDesign(doc, base = 'post', type = 'image/png') {
  const ext = type === 'image/png' ? 'png' : 'jpg';
  const brand = store.db.brand;
  if (doc.slides.length === 1) {
    downloadBlob(await exportSlide(doc, 0, brand, type), `${base}.${ext}`);
    return;
  }
  const files = [];
  for (let i = 0; i < doc.slides.length; i++) files.push({ name: `${base}_${String(i + 1).padStart(2, '0')}.${ext}`, blob: await exportSlide(doc, i, brand, type) });
  downloadBlob(await makeZip(files), `${base}_carousel.zip`);
  toast(`Downloaded ${files.length} slides as a zip`);
}
export const postFileBase = (p) => `${p.date || 'design'}_${slug(postLabel(p))}`;

/* ---------- captions ---------- */
export function composeCaption(p, platform) {
  const body = (p.caption?.[platform] || p.caption?.main || '').trim();
  let tags = p.hashtags || [];
  if (platform === 'ig') tags = tags.slice(0, 5);
  const txt = resolveTokens(body, store.db.brand);
  return tags.length ? `${txt}\n\n${tags.join(' ')}` : txt;
}

/* ---------- template picker ---------- */
export function pickTemplate({ typeId = null, title = 'Choose a template' } = {}) {
  return new Promise((resolve) => {
    let chosen = null;
    let group = 'suggested';
    let fmt = 'all';
    let scheme = 'all';
    const t = postType(typeId);
    const body = h(`<div>
      <div class="row" style="margin-bottom:14px">
        <div class="seg" data-g></div><span class="spacer"></span>
        <select data-sc style="width:auto" aria-label="Colour scheme"><option value="all">All colour schemes</option>${Object.entries(SCHEMES).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>
        <select data-f style="width:auto"><option value="all">All sizes</option>${Object.values(FORMATS).map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select>
      </div><div class="tgrid" data-list></div></div>`);
    const groups = [['suggested', t ? `Suggested for ${t.name}` : 'Suggested'], ['all', 'All'], ...Object.entries(GROUPS).map(([k, g]) => [k, g.name]), ['mine', 'My templates'], ['new', 'Blank canvas']];
    const seg = $('[data-g]', body);
    seg.innerHTML = groups.map(([k, n]) => `<button data-k="${k}">${esc(n)}</button>`).join('');
    const draw = () => {
      $$('button', seg).forEach((b) => b.classList.toggle('on', b.dataset.k === group));
      const list = $('[data-list]', body); list.innerHTML = '';
      if (group === 'new') {
        Object.values(FORMATS).forEach((f) => {
          const c = h(`<button class="tcard"><div class="pv"><div style="aspect-ratio:${f.w}/${f.h};width:${f.w >= f.h ? 80 : 80 * f.w / f.h}%;background:var(--grad);border-radius:6px"></div></div><div class="meta"><b>${esc(f.name)}</b><span class="small muted">${esc(f.note)} · ${f.w}×${f.h}</span></div></button>`);
          c.onclick = () => { chosen = { ...blankDoc(f.id), id: 'blank' }; m.close(); };
          list.append(c);
        });
        return;
      }
      let items = allTemplates();
      if (group === 'suggested') {
        const g = t?.group;
        items = items.filter((x) => x.typeId === typeId || (g && x.group === g));
        if (!items.length) items = allTemplates().filter((x) => x.group !== 'blank');
        items.sort((a, b) => (b.typeId === typeId) - (a.typeId === typeId));
      } else if (group === 'mine') items = store.db.templates;
      else if (group !== 'all') items = items.filter((x) => x.group === group);
      if (fmt !== 'all') items = items.filter((x) => x.format.id === fmt);
      if (scheme !== 'all') items = items.filter((x) => x.theme === scheme);
      if (!items.length) { list.append(h(`<div class="empty" style="grid-column:1/-1">${group === 'mine' ? 'No templates of your own yet. Open any design and choose Save as my template, or upload one on the Templates page.' : 'Nothing here for this size.'}</div>`)); return; }
      items.forEach((tp) => list.append(templateCard(tp, () => { chosen = tp; m.close(); })));
    };
    seg.onclick = (e) => { const b = e.target.closest('button'); if (b) { group = b.dataset.k; draw(); } };
    $('[data-f]', body).onchange = (e) => { fmt = e.target.value; draw(); };
    $('[data-sc]', body).onchange = (e) => { scheme = e.target.value; draw(); };
    const m = modal({ title, body, wide: true, onClose: () => resolve(chosen) });
    draw();
  });
}

export function templateCard(tp, onClick) {
  const g = GROUPS[tp.group];
  const c = h(`<button class="tcard"><div class="pv">${tp.slides.length > 1 ? `<span class="multi">${tp.slides.length} slides</span>` : ''}</div>
    <div class="meta"><b>${esc(tp.name)}</b><div class="row" style="gap:6px"><span class="tag" style="--tc:${g?.color || '#8FB0BF'}">${esc(g?.name || 'Mine')}</span><span class="small muted">${esc(FORMATS[tp.format.id]?.name || '')}${SCHEMES[tp.theme] ? ' · ' + esc(SCHEMES[tp.theme]) : ''}</span></div></div></button>`);
  const f = tp.format;
  const w = f.w >= f.h ? 190 : (190 * f.w) / f.h;
  $('.pv', c).prepend(thumbCanvas(tp, Math.round(w)));
  c.onclick = onClick;
  return c;
}

// Turn a template into a fresh design document.
export function docFromTemplate(tp) {
  const d = clone(tp);
  return { id: uid('d'), name: tp.id === 'blank' ? 'Untitled design' : tp.name, fromTemplate: tp.id, format: d.format, slides: d.slides.map((s) => ({ ...s, layers: s.layers.map((L) => ({ ...L, id: uid('L') })) })) };
}

/* ---------- post window ---------- */
export function openPost(idOrPost, onDone) {
  const existing = typeof idOrPost === 'string' ? findPost(idOrPost) : null;
  const isNew = !existing;
  const p = clone(existing || Object.assign({ id: uid('p'), date: today(), time: '09:00', platforms: ['fb', 'ig', 'li'], typeId: 'tip', title: '', status: 'planned', caption: { main: '', fb: '', ig: '', li: '' }, hashtags: [], design: null, notes: '' }, idOrPost || {}));
  p.caption = Object.assign({ main: '', fb: '', ig: '', li: '' }, p.caption);
  let capTab = 'main';

  const body = h(`<div class="post-grid">
    <div>
      <label class="field"><span>Post idea / title</span><input type="text" data-k="title" placeholder="e.g. Mobile check tip" value="${esc(p.title)}"></label>
      <div class="grid2" style="gap:12px">
        <label class="field"><span>Date</span><input type="date" data-k="date" value="${esc(p.date || '')}"></label>
        <label class="field"><span>Time</span><input type="time" data-k="time" value="${esc(p.time || '')}"></label>
        <label class="field"><span>Type of post</span><select data-k="typeId">${typeOptions(p.typeId)}</select></label>
        <label class="field"><span>Status</span><select data-k="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      </div>
      <div class="field"><span>Post on</span><div class="row">${Object.values(PLATFORMS).map((pl) => `<label class="check"><input type="checkbox" data-pl="${pl.id}" ${p.platforms.includes(pl.id) ? 'checked' : ''}> ${pl.name}</label>`).join('')}</div></div>
      <div class="field"><span class="row" style="justify-content:space-between"><span>Caption</span><span class="row" style="gap:6px"><button class="btn sm" data-act="lib">${ICON.tag} Use a saved caption</button></span></span>
        <div class="seg" data-captabs style="margin-bottom:6px"></div>
        <textarea data-cap rows="9"></textarea>
        <div class="small muted" data-caphint></div>
        <div class="counters" data-counts></div>
      </div>
      <div class="field"><span>Hashtags</span>
        <div class="tags-edit" data-tags></div>
        <div class="row" style="margin-top:8px;gap:6px" data-sets></div>
      </div>
      <label class="field"><span>Notes (only you see these)</span><textarea data-k="notes" rows="2" style="min-height:60px">${esc(p.notes || '')}</textarea></label>
    </div>
    <div>
      <div class="design-box" data-design></div>
      <div class="card" style="margin-top:14px;padding:14px">
        <h3 style="margin-bottom:10px">Copy, ready to paste</h3>
        <div class="row" data-copy></div>
        <p class="small muted" style="margin:10px 0 0">Copies the caption with hashtags for that platform (Instagram gets the first 5 hashtags only). Then download the image and post it.</p>
      </div>
    </div></div>`);

  // simple fields
  $$('[data-k]', body).forEach((inp) => inp.addEventListener('input', () => { p[inp.dataset.k] = inp.value; if (inp.dataset.k === 'typeId') drawDesign(); }));
  $$('[data-pl]', body).forEach((cb) => cb.onchange = () => { p.platforms = $$('[data-pl]', body).filter((c) => c.checked).map((c) => c.dataset.pl); drawCaption(); drawCopy(); });

  // caption
  const ta = $('[data-cap]', body);
  const drawCaption = () => {
    const tabs = [['main', 'All platforms'], ...p.platforms.map((k) => [k, PLATFORMS[k].name])];
    if (!tabs.find((t) => t[0] === capTab)) capTab = 'main';
    $('[data-captabs]', body).innerHTML = tabs.map(([k, n]) => `<button data-t="${k}" class="${k === capTab ? 'on' : ''}">${n}${k !== 'main' && p.caption[k] ? ' •' : ''}</button>`).join('');
    ta.value = p.caption[capTab] || '';
    ta.placeholder = capTab === 'main' ? 'Write your caption. Use {website}, {business} or {location} to drop in your details.' : `Leave empty to use the main caption on ${PLATFORMS[capTab].name}, or write a different version here.`;
    $('[data-caphint]', body).textContent = capTab === 'main' ? 'Tip: the first line is the hook. It is all most people see before "more".' : `Only used on ${PLATFORMS[capTab].name}.`;
    drawCounts();
  };
  const drawCounts = () => {
    $('[data-counts]', body).innerHTML = p.platforms.map((k) => {
      const pl = PLATFORMS[k]; const txt = composeCaption(p, k); const n = [...txt].length;
      const tagN = k === 'ig' ? Math.min(5, p.hashtags.length) : p.hashtags.length;
      const over = n > pl.limit; const warnTags = k === 'ig' && p.hashtags.length > 5;
      return `<span class="counter ${over ? 'over' : warnTags ? 'warn' : ''}" title="${pl.tags}. First ${pl.fold} characters show before 'more'.">${pl.short}: ${n.toLocaleString()} / ${pl.limit.toLocaleString()} · ${tagN} tags${warnTags ? ' (IG max 5)' : ''}</span>`;
    }).join('');
  };
  $('[data-captabs]', body).onclick = (e) => { const b = e.target.closest('button'); if (b) { capTab = b.dataset.t; drawCaption(); } };
  ta.oninput = () => { p.caption[capTab] = ta.value; drawCounts(); drawCopy(); };
  $('[data-act=lib]', body).onclick = async () => {
    const txt = await pickCaption(p.typeId);
    if (txt != null) { p.caption[capTab] = p.caption[capTab] ? p.caption[capTab] + '\n\n' + txt : txt; drawCaption(); drawCopy(); }
  };

  // hashtags
  const drawTags = () => {
    const box = $('[data-tags]', body);
    box.innerHTML = p.hashtags.map((t, i) => `<span class="chip on" data-i="${i}">${esc(t)} <span class="x" aria-label="Remove">✕</span></span>`).join('') + '<input type="text" placeholder="Type a hashtag and press Enter">';
    const inp = $('input', box);
    inp.onkeydown = (e) => {
      if ((e.key === 'Enter' || e.key === ' ' || e.key === ',') && inp.value.trim()) {
        e.preventDefault();
        inp.value.split(/[\s,]+/).filter(Boolean).forEach((t) => { t = '#' + t.replace(/^#+/, ''); if (!p.hashtags.includes(t)) p.hashtags.push(t); });
        drawTags(); drawCounts(); drawCopy(); $('[data-tags] input', body).focus();
      } else if (e.key === 'Backspace' && !inp.value && p.hashtags.length) { p.hashtags.pop(); drawTags(); drawCounts(); $('[data-tags] input', body).focus(); }
    };
    $$('.chip', box).forEach((c) => c.onclick = () => { p.hashtags.splice(+c.dataset.i, 1); drawTags(); drawCounts(); drawCopy(); });
  };
  $('[data-sets]', body).innerHTML = '<span class="small muted">Add a set:</span>' + store.db.hashtagSets.map((s) => `<button class="chip" data-s="${s.id}" title="${esc(s.tags.join(' '))}">${esc(s.name)}</button>`).join('') + '<button class="chip" data-s="clear">Clear</button>';
  $('[data-sets]', body).onclick = (e) => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    if (b.dataset.s === 'clear') p.hashtags = [];
    else store.db.hashtagSets.find((s) => s.id === b.dataset.s).tags.forEach((t) => { if (!p.hashtags.includes(t)) p.hashtags.push(t); });
    drawTags(); drawCounts(); drawCopy();
  };

  // copy buttons
  const drawCopy = () => {
    const box = $('[data-copy]', body); box.innerHTML = '';
    p.platforms.forEach((k) => { const b = h(`<button class="btn sm">${ICON.copy} ${PLATFORMS[k].name}</button>`); b.onclick = () => copyText(composeCaption(p, k)); box.append(b); });
    if (!p.platforms.length) box.append(h('<span class="small muted">Tick at least one platform.</span>'));
  };

  // design area
  const drawDesign = () => {
    const box = $('[data-design]', body); box.innerHTML = '';
    if (!p.design) {
      box.append(h(`<div style="text-align:center;padding:26px 10px"><p class="muted">No design yet for this post.</p></div>`));
      const b = h(`<button class="btn primary" style="align-self:center">${ICON.brush} Create the design</button>`);
      b.onclick = async () => {
        const tp = await pickTemplate({ typeId: p.typeId, title: `Choose a template for: ${postLabel(p)}` });
        if (!tp) return;
        p.design = docFromTemplate(tp);
        if (p.status === 'planned') p.status = 'draft';
        commit(); m.close();
        location.hash = `#/editor?post=${p.id}`;
      };
      box.append(b);
      return;
    }
    const main = h('<div class="main"></div>'); main.append(thumbCanvas(p.design, 380)); box.append(main);
    if (p.design.slides.length > 1) { const s = h('<div class="slides"></div>'); p.design.slides.forEach((_, i) => s.append(thumbCanvas(p.design, 92, i))); box.append(s); }
    const row = h('<div class="row"></div>');
    const ed = h(`<button class="btn primary">${ICON.edit} Edit design</button>`);
    ed.onclick = () => { commit(); m.close(); location.hash = `#/editor?post=${p.id}`; };
    const dl = h(`<button class="btn">${ICON.dl} Download${p.design.slides.length > 1 ? ' all' : ''}</button>`);
    dl.onclick = () => downloadDesign(p.design, postFileBase(p));
    const rm = h(`<button class="btn ghost sm">${ICON.trash} Remove</button>`);
    rm.onclick = async () => { if (await confirmBox('Remove design?', 'The design for this post will be deleted.', 'Remove', true)) { p.design = null; drawDesign(); } };
    row.append(ed, dl, h('<span class="spacer"></span>'), rm);
    box.append(row);
  };

  const commit = () => {
    const idx = store.db.posts.findIndex((x) => x.id === p.id);
    if (p.status === 'posted' && !p.postedAt) p.postedAt = Date.now();
    if (idx >= 0) store.db.posts[idx] = p; else store.db.posts.push(p);
    save();
  };

  const actions = [];
  if (!isNew) actions.push({ label: 'Delete post', kind: 'danger', onClick: async () => { if (!(await confirmBox('Delete this post?', 'This removes it from your calendar, including its design and caption.', 'Delete', true))) return false; store.db.posts = store.db.posts.filter((x) => x.id !== p.id); save(); toast('Post deleted'); onDone && onDone(); } });
  actions.push({ label: 'Cancel' });
  if (!isNew && p.status !== 'posted') actions.push({ label: 'Mark as posted', onClick: () => { p.status = 'posted'; commit(); toast('Nice one! Marked as posted.'); onDone && onDone(); } });
  actions.push({ label: isNew ? 'Add to calendar' : 'Save', kind: 'primary', onClick: () => { if (!p.date) { toast('Pick a date first', 'warn'); return false; } commit(); toast(isNew ? 'Added to your calendar' : 'Saved'); onDone && onDone(); } });

  const m = modal({ title: isNew ? 'Plan a new post' : `${fmtDate(p.date || today(), { weekday: 'long', day: 'numeric', month: 'long' })} · ${typeName(p.typeId)}`, body, wide: true, actions });
  drawCaption(); drawTags(); drawDesign(); drawCopy();
  return m;
}

export function pickCaption(typeId) {
  return new Promise((resolve) => {
    let out = null;
    const body = h(`<div><div class="row" style="margin-bottom:12px"><select data-t style="width:auto"><option value="">All post types</option>${typeOptions(typeId)}</select></div><div data-l></div></div>`);
    const draw = (tid) => {
      const list = store.db.captions.filter((c) => !tid || c.typeId === tid);
      $('[data-l]', body).innerHTML = list.length ? '' : '<div class="empty">No saved captions for this type yet. Add some on the Captions &amp; hashtags page.</div>';
      list.forEach((c) => {
        const it = h(`<div class="lib-item"><div class="row"><b>${esc(c.title)}</b><span class="tag" style="--tc:${typeColor(c.typeId)}">${esc(typeName(c.typeId))}</span><span class="spacer"></span><button class="btn sm primary">Use this</button></div><pre>${esc(c.text)}</pre></div>`);
        $('button', it).onclick = () => { out = c.text; m.close(); };
        $('[data-l]', body).append(it);
      });
    };
    $('[data-t]', body).onchange = (e) => draw(e.target.value);
    const m = modal({ title: 'Saved captions', body, wide: true, onClose: () => resolve(out) });
    $('[data-t]', body).value = store.db.captions.some((c) => c.typeId === typeId) ? typeId : '';
    draw($('[data-t]', body).value);
  });
}

export { newPost };
