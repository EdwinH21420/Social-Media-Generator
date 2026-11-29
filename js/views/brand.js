import { store, save, addImage, getAssetURL, removeAsset } from '../store.js';
import { BUILTIN_LOGOS, FONTS, BRAND_GRADIENTS } from '../defaults.js';
import { h, esc, $, $$, ICON, toast, pickFile, confirmBox } from '../util.js';

export function render(main) {
  const b = store.db.brand;
  const page = h(`<div class="page">
    <div class="page-head"><div><h1>Brand kit</h1><p>Your details, colours, fonts and logos. Templates pull from here automatically.</p></div><button class="btn primary" data-save>${ICON.check} Save changes</button></div>
    <div class="grid2" style="align-items:start">
      <div class="card"><h2>Business details</h2>
        <p class="small muted">Anywhere a template says {website}, {business}, {location} and so on, these are used. Change them once and every design updates.</p>
        <div class="grid2" style="gap:0 12px">
          ${[['name', 'Business name'], ['tagline', 'Tagline'], ['website', 'Website'], ['location', 'Location'], ['email', 'Email'], ['phone', 'Phone'], ['handle', 'Social handle']].map(([k, l]) => `<label class="field"><span>${l} <code>{${k === 'name' ? 'business' : k}}</code></span><input type="text" data-k="${k}" value="${esc(b[k] || '')}"></label>`).join('')}
        </div>
        <label class="field"><span>Tone of voice (a reminder for you when writing)</span><textarea data-k="voice" rows="2" style="min-height:60px">${esc(b.voice || '')}</textarea></label>
      </div>
      <div style="display:flex;flex-direction:column;gap:16px">
        <div class="card"><h2>Colours</h2><p class="small muted">These appear as swatches in the editor.</p><div data-cols></div><button class="btn sm" data-addc>${ICON.plus} Add colour</button>
          <h3 style="margin:16px 0 8px">Brand gradients</h3><div class="swatches" data-grads></div></div>
        <div class="card"><h2>Fonts</h2><div class="grid2">
          <label class="field"><span>Headings</span><select data-k="headingFont">${FONTS.map((f) => `<option ${f === b.headingFont ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
          <label class="field"><span>Body text</span><select data-k="bodyFont">${FONTS.map((f) => `<option ${f === b.bodyFont ? 'selected' : ''}>${f}</option>`).join('')}</select></label></div>
          <div data-fp style="background:var(--grad);border-radius:12px;padding:18px;color:#0B2530"></div>
          <p class="small muted" style="margin-top:8px">New text you add uses these. The built-in templates use Archivo, the font from your logo.</p></div>
        <div class="card"><h2>Logos</h2><div class="logogrid" data-logos></div><button class="btn sm" style="margin-top:10px" data-ul>${ICON.upload} Upload a logo</button></div>
      </div>
    </div></div>`);
  main.append(page);

  const draft = JSON.parse(JSON.stringify(b));
  const fp = () => { $('[data-fp]', page).innerHTML = `<div style="font-family:'${draft.headingFont}';font-weight:800;font-stretch:125%;text-transform:uppercase;font-size:28px;line-height:1.1">${esc(draft.name)}</div><div style="font-family:'${draft.bodyFont}';font-size:16px;margin-top:6px">${esc(draft.tagline)} · ${esc(draft.website)}</div>`; };
  $$('[data-k]', page).forEach((i) => (i.oninput = () => { draft[i.dataset.k] = i.value; fp(); }));
  fp();

  const cols = () => {
    const box = $('[data-cols]', page); box.innerHTML = '';
    draft.colours.forEach((c, i) => {
      const r = h(`<div class="colour-row"><input type="color" value="${c.hex}" aria-label="Colour"><input type="text" value="${esc(c.name)}" aria-label="Colour name"><input type="text" value="${esc(c.hex)}" aria-label="Colour code"><button class="icon-btn" aria-label="Remove colour">${ICON.trash}</button></div>`);
      const [pick, name, hex] = $$('input', r);
      pick.oninput = () => { c.hex = pick.value.toUpperCase(); hex.value = c.hex; };
      name.oninput = () => (c.name = name.value);
      hex.onchange = () => { if (/^#[0-9a-f]{6}$/i.test(hex.value)) { c.hex = hex.value.toUpperCase(); pick.value = c.hex; } else toast('Use a 6-digit colour code like #0B2530', 'warn'); };
      $('button', r).onclick = () => { draft.colours.splice(i, 1); cols(); };
      box.append(r);
    });
  };
  cols();
  $('[data-addc]', page).onclick = () => { draft.colours.push({ name: 'New colour', hex: '#7895B7' }); cols(); };
  $('[data-grads]', page).innerHTML = BRAND_GRADIENTS.map((g) => { const st = g.fill.stops.map(([o, c]) => `${c} ${o * 100}%`).join(','); return `<span class="sw grad" title="${esc(g.name)}" style="width:70px;height:40px;background:${g.fill.type === 'radial' ? `radial-gradient(circle at 50% 30%, ${st})` : `linear-gradient(${g.fill.angle}deg, ${st})`}"></span>`; }).join('');

  const logos = () => {
    const box = $('[data-logos]', page); box.innerHTML = '';
    BUILTIN_LOGOS.forEach((l) => box.append(h(`<button title="${esc(l.name)}" style="cursor:default"><img src="assets/${l.id.slice(6)}.png" alt="${esc(l.name)}"></button>`)));
    store.db.assets.filter((a) => a.kind === 'logo').forEach((a) => {
      const bt = h(`<button title="${esc(a.name)}"><img alt=""><span class="icon-btn del" aria-label="Delete">${ICON.x}</span></button>`);
      getAssetURL(a.id).then((u) => u && ($('img', bt).src = u));
      $('.del', bt).onclick = async () => { if (await confirmBox('Delete logo?', 'Designs using it will show an empty frame.', 'Delete', true)) { await removeAsset(a.id); logos(); } };
      box.append(bt);
    });
  };
  logos();
  $('[data-ul]', page).onclick = async () => { const f = await pickFile('image/png,image/svg+xml,image/webp,image/jpeg'); if (f) { await addImage(f, 'logo'); logos(); toast('Logo added. Find it in the editor under Brand.'); } };

  $('[data-save]', page).onclick = () => { store.db.brand = JSON.parse(JSON.stringify(draft)); save(); toast('Brand kit saved'); };
}
