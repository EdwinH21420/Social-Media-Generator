import { store, save, addImage } from '../store.js';
import { GROUPS } from '../defaults.js';
import { FORMATS } from '../templates.js';
import { SCHEMES } from '../templates-more.js';
import { h, esc, $, $$, ICON, modal, confirmBox, toast, pickFile, promptBox, uid, today } from '../util.js';
import { allTemplates, templateCard, thumbCanvas, docFromTemplate, typeOptions } from './shared.js';

const st = { group: 'all', fmt: 'all', q: '', scheme: 'all' };

export function render(main) {
  const page = h(`<div class="page">
    <div class="page-head"><div><h1>Templates</h1><p>Ready-made Apex designs, sorted by what they're for. Pick one to edit the words, or add your own.</p></div>
      <div class="row"><button class="btn" data-up>${ICON.upload} Upload my own template</button><button class="btn primary" data-blank>${ICON.plus} Blank design</button></div></div>
    <div class="row" style="margin-bottom:18px">
      <div class="seg" data-g></div><span class="spacer"></span>
      <input type="search" placeholder="Search templates" data-q style="width:200px" value="${esc(st.q)}">
      <select data-s style="width:auto" aria-label="Colour scheme"><option value="all">All colour schemes</option>${Object.entries(SCHEMES).map(([k, n]) => `<option value="${k}" ${st.scheme === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <select data-f style="width:auto"><option value="all">All sizes</option>${Object.values(FORMATS).map((f) => `<option value="${f.id}" ${st.fmt === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select>
    </div>
    <p class="muted small" data-desc></p>
    <div class="tgrid" data-list></div></div>`);
  main.append(page);
  const groups = [['all', 'All'], ...Object.entries(GROUPS).map(([k, g]) => [k, g.name]), ['mine', 'My templates']];
  $('[data-g]', page).innerHTML = groups.map(([k, n]) => `<button data-k="${k}">${esc(n)}</button>`).join('');

  const draw = () => {
    $$('[data-g] button', page).forEach((b) => b.classList.toggle('on', b.dataset.k === st.group));
    $('[data-desc]', page).textContent = GROUPS[st.group]?.desc || (st.group === 'mine' ? 'Templates you have saved or uploaded.' : `${allTemplates().length} templates in ${Object.keys(SCHEMES).length} colour schemes. Carousels show how many slides they have.`);
    let items = allTemplates();
    if (st.group === 'mine') items = store.db.templates; else if (st.group !== 'all') items = items.filter((t) => t.group === st.group);
    if (st.fmt !== 'all') items = items.filter((t) => t.format.id === st.fmt);
    if (st.scheme !== 'all') items = items.filter((t) => t.theme === st.scheme);
    if (st.q) items = items.filter((t) => t.name.toLowerCase().includes(st.q.toLowerCase()));
    const list = $('[data-list]', page); list.innerHTML = '';
    if (!items.length) list.append(h(`<div class="empty" style="grid-column:1/-1">${st.group === 'mine' ? 'You have no templates of your own yet.<br>Use <b>Upload my own template</b>, or open any design and choose <b>Save as my template</b>.' : 'No templates match.'}</div>`));
    items.forEach((t) => list.append(templateCard(t, () => preview(t, draw))));
  };
  $('[data-g]', page).onclick = (e) => { const b = e.target.closest('button'); if (b) { st.group = b.dataset.k; draw(); } };
  $('[data-f]', page).onchange = (e) => { st.fmt = e.target.value; draw(); };
  $('[data-q]', page).oninput = (e) => { st.q = e.target.value; draw(); };
  $('[data-s]', page).onchange = (e) => { st.scheme = e.target.value; draw(); };
  $('[data-blank]', page).onclick = () => newBlank();
  $('[data-up]', page).onclick = () => uploadTemplate();
  draw();
}

function preview(t, redraw) {
  const body = h(`<div class="post-grid"><div data-pv style="display:flex;flex-direction:column;gap:10px"></div><div>
    <p class="muted">${t.builtIn ? 'Built-in template. Using it makes a copy, so this original never changes.' : 'One of your own templates.'}</p>
    <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start">
      <button class="btn primary" data-use>${ICON.brush} Use this template</button>
      <button class="btn" data-plan>${ICON.cal} Use it for a post on a date…</button>
      ${t.builtIn ? '' : `<button class="btn" data-edit>${ICON.edit} Edit this template</button><button class="btn" data-ren>Rename</button><button class="btn danger" data-del>${ICON.trash} Delete template</button>`}
    </div></div></div>`);
  const pv = $('[data-pv]', body);
  pv.append(thumbCanvas(t, t.format.w >= t.format.h ? 460 : 300));
  if (t.slides.length > 1) { const row = h('<div class="row" style="gap:6px"></div>'); t.slides.forEach((_, i) => { const c = thumbCanvas(t, 80, i); c.style.borderRadius = '6px'; row.append(c); }); pv.append(row); }
  const m = modal({ title: t.name, body, wide: true });
  $('[data-use]', body).onclick = () => { m.close(); location.hash = `#/editor?template=${encodeURIComponent(t.id)}`; };
  $('[data-plan]', body).onclick = () => { m.close(); planWith(t); };
  if (!t.builtIn) {
    $('[data-edit]', body).onclick = () => { m.close(); location.hash = `#/editor?edit=${encodeURIComponent(t.id)}`; };
    $('[data-ren]', body).onclick = async () => { const n = await promptBox('Rename template', 'Name', t.name); if (n) { t.name = n; save(); m.close(); redraw(); } };
    $('[data-del]', body).onclick = async () => { if (await confirmBox('Delete template?', `"${t.name}" will be removed. Posts already made with it are not affected.`, 'Delete', true)) { store.db.templates = store.db.templates.filter((x) => x.id !== t.id); save(); m.close(); redraw(); toast('Template deleted'); } };
  }
}

function planWith(t) {
  const body = h(`<div class="grid2"><label class="field"><span>Date</span><input type="date" data-d value="${today()}"></label><label class="field"><span>Time</span><input type="time" data-t value="09:00"></label>
    <label class="field" style="grid-column:1/-1"><span>Type of post</span><select data-ty>${typeOptions(t.typeId || 'tip')}</select></label></div>`);
  modal({ title: 'Plan a post with this template', body, actions: [{ label: 'Cancel' }, { label: 'Create and edit', kind: 'primary', onClick: () => {
    const p = { id: uid('p'), date: $('[data-d]', body).value || today(), time: $('[data-t]', body).value, platforms: ['fb', 'ig', 'li'], typeId: $('[data-ty]', body).value, title: '', status: 'draft', caption: { main: '', fb: '', ig: '', li: '' }, hashtags: [], design: docFromTemplate(t), notes: '' };
    const cap = store.db.captions.find((c) => c.typeId === p.typeId); if (cap) p.caption.main = cap.text;
    store.db.posts.push(p); save();
    location.hash = `#/editor?post=${p.id}`;
  } }] });
}

function newBlank() {
  const body = h(`<div class="tgrid" style="grid-template-columns:repeat(2,1fr)"></div>`);
  const m = modal({ title: 'Blank design – choose a size', body });
  Object.values(FORMATS).forEach((f) => {
    const c = h(`<button class="tcard"><div class="pv" style="aspect-ratio:16/10"><div style="aspect-ratio:${f.w}/${f.h};height:${f.w >= f.h ? 'auto' : '85%'};width:${f.w >= f.h ? '80%' : 'auto'};background:var(--grad);border-radius:6px"></div></div><div class="meta"><b>${esc(f.name)}</b><span class="small muted">${esc(f.note)} · ${f.w}×${f.h}px</span></div></button>`);
    c.onclick = () => { m.close(); location.hash = `#/editor?new=${f.id}`; };
    body.append(c);
  });
}

// Upload a background design (e.g. from Canva) and turn it into a reusable template.
async function uploadTemplate() {
  const file = await pickFile('image/png,image/jpeg,image/webp');
  if (!file) return;
  const bmp = await createImageBitmap(file);
  const ratio = bmp.width / bmp.height;
  const best = Object.values(FORMATS).reduce((a, f) => (Math.abs(f.w / f.h - ratio) < Math.abs(a.w / a.h - ratio) ? f : a));
  const body = h(`<div>
    <label class="field"><span>Template name</span><input type="text" data-n value="${esc(file.name.replace(/\.[^.]+$/, ''))}"></label>
    <div class="grid2"><label class="field"><span>Size</span><select data-f>${Object.values(FORMATS).map((f) => `<option value="${f.id}" ${f.id === best.id ? 'selected' : ''}>${esc(f.name)} (${f.w}×${f.h})</option>`).join('')}</select></label>
    <label class="field"><span>Use</span><select data-g>${Object.entries(GROUPS).map(([k, g]) => `<option value="${k}" ${k === 'blank' ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label></div>
    <label class="field"><span>Best for this type of post (optional)</span><select data-ty><option value="">Any</option>${typeOptions('')}</select></label>
    <p class="small muted">Your image becomes the background. Next you can add text boxes on top, then save it as your template.</p></div>`);
  modal({ title: 'Upload my own template', body, actions: [{ label: 'Cancel' }, { label: 'Continue', kind: 'primary', onClick: async () => {
    const src = await addImage(file, 'template');
    const f = { ...FORMATS[$('[data-f]', body).value] };
    const t = { id: uid('mt'), name: $('[data-n]', body).value || 'My template', group: $('[data-g]', body).value, typeId: $('[data-ty]', body).value || null, builtIn: false, format: { id: f.id, w: f.w, h: f.h }, slides: [{ bg: '#0B2530', bgImage: { src, posX: 0.5, posY: 0.5 }, layers: [] }] };
    store.db.templates.unshift(t); save();
    toast('Template added. Now add your text boxes.');
    location.hash = `#/editor?edit=${t.id}`;
  } }] });
}
