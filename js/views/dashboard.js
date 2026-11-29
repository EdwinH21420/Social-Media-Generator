import { store } from '../store.js';
import { h, esc, $, ICON, iso, today, startOfWeek, addDays, DAY_SHORT, fmtDate } from '../util.js';
import { postCard, openPost, typeColor, postLabel, STATUS } from './shared.js';

export function render(main) {
  const draw = () => {
    const posts = store.db.posts;
    const t = today();
    const mon = startOfWeek(new Date());
    const monthKey = t.slice(0, 7);
    const upcoming = posts.filter((p) => p.date >= t && p.status !== 'posted').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const needDesign = upcoming.filter((p) => !p.design).length;
    const ready = upcoming.filter((p) => p.status === 'ready').length;
    const postedMonth = posts.filter((p) => p.status === 'posted' && p.date?.startsWith(monthKey)).length;
    const overdue = posts.filter((p) => p.date < t && p.status !== 'posted').sort((a, b) => a.date.localeCompare(b.date));
    const hour = new Date().getHours();
    const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    main.innerHTML = '';
    const page = h(`<div class="page">
      <div class="page-head"><div><h1>${hello}</h1><p>Here's what's coming up for ${esc(store.db.brand.name)}.</p></div>
        <div class="row"><a class="btn" href="#/calendar">${ICON.cal} Open calendar</a><button class="btn primary" data-new>${ICON.plus} Plan a post</button></div></div>
      <div class="stats">
        <div class="stat"><b>${upcoming.length}</b><span>Posts planned ahead</span></div>
        <div class="stat"><b>${needDesign}</b><span>Still need a design</span></div>
        <div class="stat"><b>${ready}</b><span>Ready to post</span></div>
        <div class="stat"><b>${postedMonth}</b><span>Posted this month</span></div>
      </div>
      <div data-today></div>
      <div class="row" style="margin:6px 0 12px"><h2>This week</h2><span class="spacer"></span><a class="btn ghost sm" href="#/calendar?view=week">Week view ${ICON.right}</a></div>
      <div class="week" data-week></div>
      <div class="grid2" style="margin-top:22px" data-bottom></div>
    </div>`);
    main.append(page);
    $('[data-new]', page).onclick = () => openPost(null, draw);

    const next = upcoming[0];
    const todays = posts.filter((p) => p.date === t && p.status !== 'posted');
    if (todays.length || overdue.length) {
      const box = h(`<div class="card" style="margin-bottom:22px;border-color:var(--steel)"><h2>${todays.length ? `To post today (${todays.length})` : 'Missed posts'}</h2><div class="row" data-l style="align-items:stretch"></div></div>`);
      [...todays, ...overdue.slice(0, 4)].forEach((p) => { const c = postCard(p); c.style.width = '210px'; if (p.date < t) c.prepend(h(`<span class="small" style="color:var(--bad)">Was due ${fmtDate(p.date)}</span>`)); $('[data-l]', box).append(c); });
      $('[data-today]', page).append(box);
    }

    const wk = $('[data-week]', page);
    for (let i = 0; i < 7; i++) {
      const d = iso(addDays(mon, i));
      const col = h(`<div class="day ${d === t ? 'today' : ''}"><h3>${DAY_SHORT[i]}<b>${+d.slice(8)}</b></h3></div>`);
      posts.filter((p) => p.date === d).sort((a, b) => (a.time || '').localeCompare(b.time || '')).forEach((p) => col.append(postCard(p)));
      const add = h(`<button class="btn ghost sm" style="margin-top:auto">${ICON.plus}</button>`);
      add.setAttribute('aria-label', 'Plan a post on ' + d);
      add.onclick = () => openPost({ date: d }, draw);
      col.append(add);
      wk.append(col);
    }

    const bottom = $('[data-bottom]', page);
    const nextBox = h(`<div class="card"><h2>Up next</h2></div>`);
    if (next) {
      nextBox.append(h(`<p><span class="tag" style="--tc:${typeColor(next.typeId)}">${esc(fmtDate(next.date, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${esc(next.time || '')}</span></p>`));
      const c = postCard(next); c.style.maxWidth = '280px'; nextBox.append(c);
      nextBox.append(h(`<p class="small muted" style="margin-top:10px">Status: ${STATUS[next.status]}</p>`));
    } else nextBox.append(h(`<div class="empty">Nothing planned yet. Open the calendar and use <b>Fill from posting plan</b> to plan a whole month in one click.</div>`));
    const tips = h(`<div class="card"><h2>How to use this</h2><ol class="steps">
      <li><b>Plan</b>Set which type of post goes on which day in <a href="#/calendar">Calendar → Posting plan</a>, then fill a month in one click.</li>
      <li><b>Make</b>Click a planned post, choose a template and edit the words. Your logo, colours and website are already on it.</li>
      <li><b>Write</b>Pick a saved caption and hashtag set, and tweak it for each platform.</li>
      <li><b>Post</b>Download the image, copy the caption, post it, then mark it as posted.</li></ol></div>`);
    bottom.append(nextBox, tips);
  };
  draw();
}
