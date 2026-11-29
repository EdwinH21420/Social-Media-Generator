import { store, save } from '../store.js';
import { GROUPS } from '../defaults.js';
import { h, esc, $, $$, ICON, modal, confirmBox, toast, uid, copyText } from '../util.js';
import { typeOptions, typeColor, typeName } from './shared.js';

let tab = 'captions';
let typeFilter = '';

export function render(main) {
  const page = h(`<div class="page">
    <div class="page-head"><div><h1>Captions &amp; hashtags</h1><p>Your saved captions, hashtag sets, text for designs, and post types.</p></div></div>
    <div class="seg" data-tabs style="margin-bottom:18px"><button data-t="captions">Captions</button><button data-t="hashtags">Hashtag sets</button><button data-t="snippets">Saved text for designs</button><button data-t="types">Post types</button></div>
    <div data-body></div></div>`);
  main.append(page);
  const draw = () => {
    $$('[data-tabs] button', page).forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    const body = $('[data-body]', page); body.innerHTML = '';
    ({ captions, hashtags, snippets, types })[tab](body, draw);
  };
  $('[data-tabs]', page).onclick = (e) => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; draw(); } };
  draw();
}

function captions(body, redraw) {
  const wrap = h(`<div style="display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:20px;align-items:start">
    <div><div class="row" style="margin-bottom:14px"><select data-f style="width:auto"><option value="">All post types</option>${typeOptions(typeFilter)}</select><span class="spacer"></span><button class="btn primary" data-new>${ICON.plus} New caption</button></div><div data-l></div></div>
    <div class="card"><h2>Captions that work</h2>
      <ol class="steps small">
        <li><b>Hook in line one</b>Instagram shows about 125 characters before "more", LinkedIn about 210. Make the first line earn the tap.</li>
        <li><b>One idea per post</b>One tip, one offer, one story. Short lines and white space.</li>
        <li><b>Plain English</b>Write how you'd explain it to a customer face to face.</li>
        <li><b>Ask for something</b>Comment, save, share, or message. Comments like "Comment CHECK" are easy wins.</li>
        <li><b>Hashtags last</b>Instagram now allows a maximum of 5. Use 3–5 relevant ones. LinkedIn: 3–5. Facebook: 1–3.</li>
      </ol>
      <p class="small muted">Use <code>{website}</code>, <code>{business}</code> and <code>{location}</code> in captions. They are swapped for your details from the Brand kit when you copy.</p>
      <p class="small muted">Use [SQUARE BRACKETS] for bits to fill in each time.</p></div></div>`);
  body.append(wrap);
  $('[data-f]', wrap).onchange = (e) => { typeFilter = e.target.value; redraw(); };
  $('[data-new]', wrap).onclick = () => editCaption(null, redraw);
  const list = store.db.captions.filter((c) => !typeFilter || c.typeId === typeFilter);
  const box = $('[data-l]', wrap);
  if (!list.length) box.append(h('<div class="empty">No captions here yet.</div>'));
  list.forEach((c) => {
    const it = h(`<div class="lib-item"><div class="row"><b>${esc(c.title)}</b><span class="tag" style="--tc:${typeColor(c.typeId)}">${esc(typeName(c.typeId))}</span><span class="spacer"></span>
      <button class="btn sm ghost" data-a="copy">${ICON.copy} Copy</button><button class="btn sm" data-a="edit">${ICON.edit} Edit</button><button class="icon-btn" data-a="del" aria-label="Delete">${ICON.trash}</button></div><pre>${esc(c.text)}</pre></div>`);
    it.onclick = async (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'copy') copyText(c.text);
      if (a === 'edit') editCaption(c, redraw);
      if (a === 'del' && (await confirmBox('Delete caption?', `"${c.title}" will be removed.`, 'Delete', true))) { store.db.captions = store.db.captions.filter((x) => x !== c); save(); redraw(); }
    };
    box.append(it);
  });
}

function editCaption(c, redraw) {
  const body = h(`<div><div class="grid2"><label class="field"><span>Name</span><input type="text" data-n value="${esc(c?.title || '')}" placeholder="e.g. Mobile check"></label>
    <label class="field"><span>Post type</span><select data-t>${typeOptions(c?.typeId || typeFilter || 'tip')}</select></label></div>
    <label class="field"><span>Caption</span><textarea data-x rows="12">${esc(c?.text || '')}</textarea></label><p class="small muted" data-cnt></p></div>`);
  const cnt = () => { const n = [...$('[data-x]', body).value].length; $('[data-cnt]', body).textContent = `${n} characters · Instagram max 2,200 · LinkedIn max 3,000`; };
  $('[data-x]', body).oninput = cnt; cnt();
  modal({ title: c ? 'Edit caption' : 'New caption', body, wide: true, actions: [{ label: 'Cancel' }, { label: 'Save', kind: 'primary', onClick: () => {
    const v = { title: $('[data-n]', body).value.trim() || 'Untitled', typeId: $('[data-t]', body).value, text: $('[data-x]', body).value };
    if (c) Object.assign(c, v); else store.db.captions.unshift({ id: uid('c'), ...v });
    save(); toast('Caption saved'); redraw();
  } }] });
}

function hashtags(body, redraw) {
  const wrap = h(`<div><div class="row" style="margin-bottom:14px"><p class="muted" style="margin:0">Group hashtags you use together. Add a whole set to a post with one click.</p><span class="spacer"></span><button class="btn primary" data-new>${ICON.plus} New set</button></div><div class="grid2" data-l></div></div>`);
  body.append(wrap);
  $('[data-new]', wrap).onclick = () => editSet(null, redraw);
  store.db.hashtagSets.forEach((s) => {
    const it = h(`<div class="lib-item" style="margin:0"><div class="row"><b>${esc(s.name)}</b><span class="small ${s.tags.length > 5 ? '' : 'muted'}" style="${s.tags.length > 5 ? 'color:var(--warn)' : ''}">${s.tags.length} tags${s.tags.length > 5 ? ' · Instagram only uses 5' : ''}</span><span class="spacer"></span>
      <button class="icon-btn" data-a="copy" aria-label="Copy">${ICON.copy}</button><button class="icon-btn" data-a="edit" aria-label="Edit">${ICON.edit}</button><button class="icon-btn" data-a="del" aria-label="Delete">${ICON.trash}</button></div>
      <div class="row" style="gap:6px;margin-top:8px">${s.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div></div>`);
    it.onclick = async (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'copy') copyText(s.tags.join(' '));
      if (a === 'edit') editSet(s, redraw);
      if (a === 'del' && (await confirmBox('Delete set?', `"${s.name}" will be removed.`, 'Delete', true))) { store.db.hashtagSets = store.db.hashtagSets.filter((x) => x !== s); save(); redraw(); }
    };
    $('[data-l]', wrap).append(it);
  });
}

function editSet(s, redraw) {
  const body = h(`<div><label class="field"><span>Set name</span><input type="text" data-n value="${esc(s?.name || '')}"></label>
    <label class="field"><span>Hashtags (space or new line between each)</span><textarea data-x rows="5">${esc((s?.tags || []).join(' '))}</textarea></label>
    <p class="small muted">Tip: mix 1 branded tag (#ApexStudioCodes), 1–2 local tags (#SomersetBusiness) and 1–2 topic tags. Keep it to 5 so the same set works on Instagram.</p></div>`);
  modal({ title: s ? 'Edit hashtag set' : 'New hashtag set', body, actions: [{ label: 'Cancel' }, { label: 'Save', kind: 'primary', onClick: () => {
    const tags = [...new Set($('[data-x]', body).value.split(/[\s,]+/).filter(Boolean).map((t) => '#' + t.replace(/^#+/, '')))];
    const v = { name: $('[data-n]', body).value.trim() || 'My set', tags };
    if (s) Object.assign(s, v); else store.db.hashtagSets.push({ id: uid('hs'), ...v });
    save(); redraw();
  } }] });
}

function snippets(body, redraw) {
  const groups = {};
  store.db.snippets.forEach((s) => (groups[s.group] ||= []).push(s));
  const wrap = h(`<div><div class="row" style="margin-bottom:14px"><p class="muted" style="margin:0">Ready-made words you can drop onto designs from the editor's <b>Saved text</b> tab.</p><span class="spacer"></span><button class="btn primary" data-new>${ICON.plus} Add text</button></div><div class="grid2" data-l></div></div>`);
  body.append(wrap);
  $('[data-new]', wrap).onclick = () => editSnippet(null, Object.keys(groups), redraw);
  Object.entries(groups).forEach(([g, arr]) => {
    const card = h(`<div class="card"><h2>${esc(g)}</h2></div>`);
    arr.forEach((s) => {
      const r = h(`<div class="row" style="gap:6px;margin-bottom:6px"><span style="flex:1">${esc(s.text)}</span><button class="icon-btn" data-a="edit" aria-label="Edit">${ICON.edit}</button><button class="icon-btn" data-a="del" aria-label="Delete">${ICON.trash}</button></div>`);
      r.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'edit') editSnippet(s, Object.keys(groups), redraw); if (a === 'del') { store.db.snippets = store.db.snippets.filter((x) => x !== s); save(); redraw(); } };
      card.append(r);
    });
    $('[data-l]', wrap).append(card);
  });
}

function editSnippet(s, groups, redraw) {
  const body = h(`<div><label class="field"><span>Group</span><input type="text" data-g list="snipgroups" value="${esc(s?.group || groups[0] || 'Headline')}"><datalist id="snipgroups">${groups.map((g) => `<option value="${esc(g)}">`).join('')}</datalist></label>
    <label class="field"><span>Text</span><textarea data-x rows="3">${esc(s?.text || '')}</textarea></label></div>`);
  modal({ title: s ? 'Edit saved text' : 'Add saved text', body, actions: [{ label: 'Cancel' }, { label: 'Save', kind: 'primary', onClick: () => {
    const v = { group: $('[data-g]', body).value.trim() || 'Other', text: $('[data-x]', body).value.trim() };
    if (!v.text) return false;
    if (s) Object.assign(s, v); else store.db.snippets.push({ id: uid('s'), ...v });
    save(); redraw();
  } }] });
}

function types(body, redraw) {
  const wrap = h(`<div><div class="row" style="margin-bottom:14px"><p class="muted" style="margin:0">Post types are used in the calendar, the posting plan and to suggest templates and captions.</p><span class="spacer"></span><button class="btn primary" data-new>${ICON.plus} New post type</button></div><div class="grid3" data-l></div></div>`);
  body.append(wrap);
  $('[data-new]', wrap).onclick = () => editType(null, redraw);
  Object.entries(GROUPS).filter(([k]) => k !== 'blank').forEach(([g, G]) => {
    const card = h(`<div class="card"><h2 style="color:${G.color}">${esc(G.name)}</h2><p class="small muted">${esc(G.desc)}</p></div>`);
    store.db.postTypes.filter((t) => t.group === g).forEach((t) => {
      const used = store.db.posts.filter((p) => p.typeId === t.id).length;
      const r = h(`<div class="row" style="gap:6px;margin-bottom:4px"><span style="flex:1">${esc(t.name)} <span class="small muted">${used ? `· ${used} posts` : ''}</span></span><button class="icon-btn" data-a="edit" aria-label="Edit">${ICON.edit}</button><button class="icon-btn" data-a="del" aria-label="Delete">${ICON.trash}</button></div>`);
      r.onclick = async (e) => {
        const a = e.target.closest('[data-a]')?.dataset.a;
        if (a === 'edit') editType(t, redraw);
        if (a === 'del') {
          if (used) return toast(`${used} posts use this type. Change them first.`, 'warn');
          if (await confirmBox('Delete post type?', `"${t.name}" will be removed.`, 'Delete', true)) { store.db.postTypes = store.db.postTypes.filter((x) => x !== t); save(); redraw(); }
        }
      };
      card.append(r);
    });
    $('[data-l]', wrap).append(card);
  });
}

function editType(t, redraw) {
  const body = h(`<div><label class="field"><span>Name</span><input type="text" data-n value="${esc(t?.name || '')}"></label>
    <label class="field"><span>Group</span><select data-g>${Object.entries(GROUPS).filter(([k]) => k !== 'blank').map(([k, g]) => `<option value="${k}" ${t?.group === k ? 'selected' : ''}>${esc(g.name)} – ${esc(g.desc)}</option>`).join('')}</select></label></div>`);
  modal({ title: t ? 'Edit post type' : 'New post type', body, actions: [{ label: 'Cancel' }, { label: 'Save', kind: 'primary', onClick: () => {
    const v = { name: $('[data-n]', body).value.trim(), group: $('[data-g]', body).value };
    if (!v.name) return false;
    if (t) Object.assign(t, v); else store.db.postTypes.push({ id: uid('t'), ...v });
    save(); redraw();
  } }] });
}
