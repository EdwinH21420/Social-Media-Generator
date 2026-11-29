import { store, save, postType } from '../store.js';
import { GROUPS } from '../defaults.js';
import { h, esc, $, $$, ICON, iso, parseISO, today, startOfWeek, addDays, DAY_SHORT, DAY_NAMES, MONTHS, weekdayIdx, fmtDate, modal, toast, PLATFORMS, platformBadges, uid } from '../util.js';
import { postCard, openPost, typeColor, typeName, postLabel, typeOptions, thumbCanvas, STATUS } from './shared.js';

const state = { view: localStorage.getItem('asc-calview') || 'month', cursor: new Date(), platforms: new Set(['fb', 'ig', 'li']), showPosted: true };

export function render(main, params) {
  if (params.view) state.view = params.view;
  if (params.date) state.cursor = parseISO(params.date);

  const page = h(`<div class="page">
    <div class="page-head"><div><h1>Calendar</h1><p>Plan what goes out, when, and where.</p></div>
      <div class="row"><button class="btn" data-plan>${ICON.list} Posting plan</button><button class="btn" data-fill>${ICON.wand} Fill from posting plan</button><button class="btn primary" data-new>${ICON.plus} New post</button></div></div>
    <div class="row" style="margin-bottom:16px">
      <button class="icon-btn" data-prev aria-label="Previous">${ICON.left}</button>
      <button class="btn sm" data-today>Today</button>
      <button class="icon-btn" data-next aria-label="Next">${ICON.right}</button>
      <h2 data-title style="min-width:220px"></h2>
      <span class="spacer"></span>
      <div class="row" data-pf style="gap:6px"></div>
      <div class="seg" data-views><button data-v="month">Month</button><button data-v="week">Week</button><button data-v="list">List</button></div>
    </div>
    <div data-body></div>
    <div class="row small muted" style="margin-top:14px;gap:16px" data-legend></div>
  </div>`);
  main.append(page);

  $('[data-legend]', page).innerHTML = Object.entries(GROUPS).filter(([k]) => k !== 'blank').map(([, g]) => `<span class="tag" style="--tc:${g.color}">${esc(g.name)}</span>`).join('') +
    Object.entries(STATUS).map(([k, v]) => `<span class="status ${k}">${v}</span>`).join('') + '<span>Drag posts to move them to another day.</span>';

  const draw = () => {
    $$('[data-views] button', page).forEach((b) => b.classList.toggle('on', b.dataset.v === state.view));
    $('[data-pf]', page).innerHTML = Object.values(PLATFORMS).map((p) => `<button class="chip ${state.platforms.has(p.id) ? 'on' : ''}" data-p="${p.id}" title="Show ${p.name} posts">${p.name}</button>`).join('');
    const body = $('[data-body]', page); body.innerHTML = '';
    const c = state.cursor;
    if (state.view === 'month') { $('[data-title]', page).textContent = `${MONTHS[c.getMonth()]} ${c.getFullYear()}`; body.append(monthView()); }
    else if (state.view === 'week') { const m = startOfWeek(c); const s = addDays(m, 6); $('[data-title]', page).textContent = `${m.getDate()} ${MONTHS[m.getMonth()].slice(0, 3)} – ${s.getDate()} ${MONTHS[s.getMonth()].slice(0, 3)} ${s.getFullYear()}`; body.append(weekView()); }
    else { $('[data-title]', page).textContent = 'Upcoming posts'; body.append(listView()); }
  };

  const visible = (p) => !p.platforms.length || p.platforms.some((x) => state.platforms.has(x));
  const postsOn = (d) => store.db.posts.filter((p) => p.date === d && visible(p)).sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  const makeDrop = (el, d) => {
    el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('drop'); });
    el.addEventListener('dragleave', () => el.classList.remove('drop'));
    el.addEventListener('drop', (e) => {
      e.preventDefault(); el.classList.remove('drop');
      const p = store.db.posts.find((x) => x.id === e.dataTransfer.getData('text/plain'));
      if (p && p.date !== d) { p.date = d; save(); toast(`Moved to ${fmtDate(d)}`); draw(); }
    });
  };

  function chip(p) {
    const st = { planned: '#6A8C9B', draft: '#F2C14E', ready: '#B3CBE0', posted: '#7FD1B9' }[p.status];
    const c = h(`<div class="chipost ${p.status}" draggable="true" tabindex="0" role="button" style="--tc:${typeColor(p.typeId)};--sc:${st}" title="${esc(postLabel(p))} · ${STATUS[p.status]}">
      <span class="sd"></span><span class="nm">${esc(postLabel(p))}</span><span class="pdots">${p.platforms.map((k) => `<i style="background:${PLATFORMS[k].color}" title="${PLATFORMS[k].name}"></i>`).join('')}</span></div>`);
    c.ondragstart = (e) => { e.dataTransfer.setData('text/plain', p.id); e.dataTransfer.effectAllowed = 'move'; };
    c.onclick = () => openPost(p.id, draw);
    c.onkeydown = (e) => { if (e.key === 'Enter') openPost(p.id, draw); };
    return c;
  }

  function monthView() {
    const wrap = h('<div></div>');
    wrap.append(h(`<div class="cal-head">${DAY_NAMES.map((d) => `<div>${d.slice(0, 3)}</div>`).join('')}</div>`));
    const grid = h('<div class="month"></div>');
    const first = new Date(state.cursor.getFullYear(), state.cursor.getMonth(), 1);
    let d = startOfWeek(first);
    const t = today();
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
    const end = addDays(startOfWeek(last), 6);
    while (d <= end) {
      const k = iso(d);
      const cell = h(`<div class="cell ${d.getMonth() !== first.getMonth() ? 'other' : ''} ${k === t ? 'today' : ''}"><div class="num"><b>${d.getDate()}</b><button class="icon-btn add" aria-label="Add post on ${k}">${ICON.plus}</button></div></div>`);
      $('.add', cell).onclick = (e) => { e.stopPropagation(); openPost({ date: k }, draw); };
      cell.ondblclick = (e) => { if (e.target === cell || e.target.classList.contains('num')) openPost({ date: k }, draw); };
      postsOn(k).forEach((p) => cell.append(chip(p)));
      makeDrop(cell, k);
      grid.append(cell);
      d = addDays(d, 1);
    }
    wrap.append(grid);
    return wrap;
  }

  function weekView() {
    const cols = h('<div class="weekcols"></div>');
    const mon = startOfWeek(state.cursor); const t = today();
    for (let i = 0; i < 7; i++) {
      const k = iso(addDays(mon, i));
      const col = h(`<div class="col ${k === t ? 'today' : ''}"><h3><span>${DAY_SHORT[i]} <b>${+k.slice(8)}</b></span><button class="icon-btn" style="width:28px;height:28px" aria-label="Add post">${ICON.plus}</button></h3></div>`);
      $('button', col).onclick = () => openPost({ date: k }, draw);
      postsOn(k).forEach((p) => { const c = postCard(p); c.draggable = true; c.ondragstart = (e) => e.dataTransfer.setData('text/plain', p.id); c.onclick = () => openPost(p.id, draw); col.append(c); });
      makeDrop(col, k);
      cols.append(col);
    }
    return cols;
  }

  function listView() {
    const wrap = h(`<div class="listview"><div class="row" style="margin-bottom:14px"><label class="check"><input type="checkbox" data-past ${state.showPast ? 'checked' : ''}> Show past posts</label><label class="check"><input type="checkbox" data-posted ${state.showPosted ? 'checked' : ''}> Show posted</label></div><div data-l></div></div>`);
    $('[data-past]', wrap).onchange = (e) => { state.showPast = e.target.checked; draw(); };
    $('[data-posted]', wrap).onchange = (e) => { state.showPosted = e.target.checked; draw(); };
    const t = today();
    const list = store.db.posts.filter((p) => visible(p) && (state.showPast || p.date >= t) && (state.showPosted || p.status !== 'posted'))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const box = $('[data-l]', wrap);
    if (!list.length) { box.append(h('<div class="empty">No posts to show. Use <b>Fill from posting plan</b> or <b>New post</b> to get started.</div>')); return wrap; }
    let lastDate = null; let group;
    for (const p of list) {
      if (p.date !== lastDate) { lastDate = p.date; group = h(`<div class="lday"><h3>${esc(fmtDate(p.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${p.date === t ? ' · Today' : ''}</h3></div>`); box.append(group); }
      const cap = (p.caption?.main || '').trim();
      const row = h(`<div class="lrow" style="--tc:${typeColor(p.typeId)}" tabindex="0" role="button"><div class="thumb">${p.design ? '' : ICON.image}</div>
        <div><div class="row" style="gap:8px;margin-bottom:4px"><b>${esc(postLabel(p))}</b><span class="tag" style="--tc:${typeColor(p.typeId)}">${esc(typeName(p.typeId))}</span>${platformBadges(p.platforms)}</div>
        <div class="cap">${cap ? esc(cap) : '<i>No caption yet</i>'}</div></div>
        <div style="text-align:right"><div class="status ${p.status}">${STATUS[p.status]}</div><div class="small muted">${esc(p.time || '')}</div>${p.design && p.design.slides.length > 1 ? `<div class="small muted">${p.design.slides.length} slides</div>` : ''}</div></div>`);
      if (p.design) $('.thumb', row).append(thumbCanvas(p.design, 96));
      row.onclick = () => openPost(p.id, draw);
      row.onkeydown = (e) => { if (e.key === 'Enter') openPost(p.id, draw); };
      group.append(row);
    }
    return wrap;
  }

  // toolbar
  const step = (dir) => {
    const c = state.cursor;
    state.cursor = state.view === 'week' ? addDays(c, 7 * dir) : new Date(c.getFullYear(), c.getMonth() + dir, 1);
    draw();
  };
  $('[data-prev]', page).onclick = () => step(-1);
  $('[data-next]', page).onclick = () => step(1);
  $('[data-today]', page).onclick = () => { state.cursor = new Date(); draw(); };
  $('[data-views]', page).onclick = (e) => { const b = e.target.closest('button'); if (b) { state.view = b.dataset.v; localStorage.setItem('asc-calview', state.view); draw(); } };
  $('[data-pf]', page).onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p; state.platforms.has(k) ? state.platforms.delete(k) : state.platforms.add(k); if (!state.platforms.size) state.platforms.add(k); draw(); };
  $('[data-new]', page).onclick = () => openPost({ date: state.view === 'month' && state.cursor.getMonth() !== new Date().getMonth() ? iso(new Date(state.cursor.getFullYear(), state.cursor.getMonth(), 1)) : today() }, draw);
  $('[data-plan]', page).onclick = () => editPlan(draw);
  $('[data-fill]', page).onclick = () => fillFromPlan(state.cursor, draw);
  draw();
}

/* ---------- weekly posting plan ---------- */
function editPlan(onDone) {
  const plan = JSON.parse(JSON.stringify(store.db.plan || {}));
  const body = h(`<div><p class="muted">Choose what type of post you want on each day of the week. <b>Fill from posting plan</b> then adds these to your calendar as planned posts, ready for you to design.</p><div data-days></div></div>`);
  const draw = () => {
    const box = $('[data-days]', body); box.innerHTML = '';
    DAY_NAMES.forEach((dn, i) => {
      const slots = plan[i] || [];
      const row = h(`<div class="card" style="padding:12px 14px;margin-bottom:8px"><div class="row"><b style="width:110px">${dn}</b><div data-s style="flex:1;display:flex;flex-direction:column;gap:8px"></div><button class="btn sm" data-add>${ICON.plus} Add</button></div></div>`);
      const s = $('[data-s]', row);
      if (!slots.length) s.append(h('<span class="muted small">No post</span>'));
      slots.forEach((sl, j) => {
        const r = h(`<div class="row" style="gap:8px"><select style="width:auto;min-width:200px">${typeOptions(sl.typeId)}</select><input type="time" value="${sl.time || '09:00'}" style="width:auto">
          ${Object.values(PLATFORMS).map((p) => `<label class="check small"><input type="checkbox" data-p="${p.id}" ${sl.platforms.includes(p.id) ? 'checked' : ''}>${p.short}</label>`).join('')}
          <button class="icon-btn" aria-label="Remove">${ICON.trash}</button></div>`);
        $('select', r).onchange = (e) => (sl.typeId = e.target.value);
        $('input[type=time]', r).onchange = (e) => (sl.time = e.target.value);
        $$('[data-p]', r).forEach((cb) => (cb.onchange = () => (sl.platforms = $$('[data-p]', r).filter((c) => c.checked).map((c) => c.dataset.p))));
        $('.icon-btn', r).onclick = () => { slots.splice(j, 1); plan[i] = slots; draw(); };
        s.append(r);
      });
      $('[data-add]', row).onclick = () => { (plan[i] ||= []).push({ typeId: 'tip', platforms: ['fb', 'ig', 'li'], time: '09:00' }); draw(); };
      box.append(row);
    });
  };
  draw();
  modal({ title: 'Weekly posting plan', body, wide: true, actions: [{ label: 'Cancel' }, { label: 'Save plan', kind: 'primary', onClick: () => { store.db.plan = plan; save(); toast('Posting plan saved'); onDone && onDone(); } }] });
}

function fillFromPlan(cursor, onDone) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  let last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const t = today();
  // Near the end of a month, plan into the next month too.
  if ((last - parseISO(t)) / 864e5 < 14 && iso(last) >= t) last = new Date(cursor.getFullYear(), cursor.getMonth() + 2, 0);
  const from = iso(first) < t ? t : iso(first);
  const body = h(`<div>
    <div class="grid2"><label class="field"><span>From</span><input type="date" data-from value="${from}"></label><label class="field"><span>To</span><input type="date" data-to value="${iso(last)}"></label></div>
    <label class="check" style="margin-bottom:8px"><input type="checkbox" data-cap checked> Add a suggested caption and hashtags to each one</label>
    <p class="small muted" data-info></p></div>`);
  const plan = store.db.plan || {};
  const compute = () => {
    const a = parseISO($('[data-from]', body).value), b = parseISO($('[data-to]', body).value);
    const out = [];
    for (let d = new Date(a); d <= b; d = addDays(d, 1)) {
      const k = iso(d);
      for (const sl of plan[weekdayIdx(d)] || []) if (!store.db.posts.some((p) => p.date === k && p.typeId === sl.typeId)) out.push({ date: k, ...sl });
    }
    return out;
  };
  const info = () => { try { const n = compute().length; $('[data-info]', body).textContent = Object.keys(plan).some((k) => plan[k]?.length) ? `${n} new planned post${n === 1 ? '' : 's'} will be added. Days that already have that type of post are skipped.` : 'Your posting plan is empty. Set it up first with the Posting plan button.'; } catch { } };
  $$('input[type=date]', body).forEach((i) => (i.onchange = info));
  info();
  modal({ title: 'Fill from posting plan', body, actions: [{ label: 'Cancel' }, { label: 'Add to calendar', kind: 'primary', onClick: () => {
    const items = compute(); const withCap = $('[data-cap]', body).checked;
    const used = {};
    items.forEach((it) => {
      const p = { id: uid('p'), date: it.date, time: it.time, platforms: [...it.platforms], typeId: it.typeId, title: '', status: 'planned', caption: { main: '', fb: '', ig: '', li: '' }, hashtags: [], design: null, notes: '' };
      if (withCap) {
        const caps = store.db.captions.filter((c) => c.typeId === it.typeId);
        if (caps.length) { const n = (used[it.typeId] = (used[it.typeId] ?? -1) + 1); p.caption.main = caps[n % caps.length].text; }
        p.hashtags = [...(suggestSet(it.typeId)?.tags || [])];
      }
      store.db.posts.push(p);
    });
    save(); toast(`Added ${items.length} planned post${items.length === 1 ? '' : 's'}`); onDone && onDone();
  } }] });
}

function suggestSet(typeId) {
  const g = postType(typeId)?.group;
  const map = { security: 'hs-cyber', explain: 'hs-host', service: 'hs-host', offer: 'hs-offer', freebie: 'hs-offer', seasonal: 'hs-xmas', about: 'hs-local', bts: 'hs-local' };
  const id = map[typeId] || (g === 'grow' ? 'hs-web' : 'hs-brand');
  return store.db.hashtagSets.find((s) => s.id === id) || store.db.hashtagSets[0];
}
