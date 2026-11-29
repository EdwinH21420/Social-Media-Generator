import { store, initStore } from './store.js';
import { $, ICON, h, esc } from './util.js';
import * as dashboard from './views/dashboard.js';
import * as calendar from './views/calendar.js';
import * as templates from './views/templates.js';
import * as editor from './views/editor.js';
import * as library from './views/library.js';
import * as brand from './views/brand.js';
import * as settings from './views/settings.js';

const ROUTES = {
  '': { view: dashboard, label: 'Home', icon: 'home' },
  calendar: { view: calendar, label: 'Calendar', icon: 'cal' },
  templates: { view: templates, label: 'Templates', icon: 'grid' },
  library: { view: library, label: 'Captions & hashtags', icon: 'tag' },
  brand: { view: brand, label: 'Brand kit', icon: 'palette' },
  settings: { view: settings, label: 'Settings & GitHub', icon: 'gear' },
  editor: { view: editor, hidden: true },
};

let cleanup = null;
let current = null;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  return { name: path.split('/')[0] || '', params: Object.fromEntries(new URLSearchParams(qs || '')) };
}

export function go(hash) { location.hash = hash; }

async function route() {
  const { name, params } = parseHash();
  const r = ROUTES[name] || ROUTES[''];
  if (cleanup) { const ok = await cleanup(); if (ok === false) { history.replaceState(null, '', current); return; } }
  cleanup = null; current = location.hash;
  $('#nav').querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.r === name || (name === 'editor' && a.dataset.r === 'templates')));
  const main = $('#main');
  main.innerHTML = '';
  document.body.classList.toggle('editing', name === 'editor');
  cleanup = (await r.view.render(main, params)) || null;
  main.focus({ preventScroll: true });
}

function renderNav() {
  $('#nav').innerHTML = Object.entries(ROUTES).filter(([, r]) => !r.hidden)
    .map(([k, r]) => `<a href="#/${k}" data-r="${k}" title="${esc(r.label)}" aria-label="${esc(r.label)}">${ICON[r.icon]}<span>${esc(r.label)}</span></a>`).join('');
}

function renderSync() {
  const el = $('#sync');
  const labels = { local: 'Saved on this computer only', saving: 'Saving…', saved: 'Saved to GitHub', error: 'Not saved to GitHub', offline: 'Offline', pulling: 'Loading…' };
  el.className = 'sync ' + store.status;
  el.innerHTML = `<span class="dot"></span><span>${esc(labels[store.status] || store.status)}${store.status === 'local' ? '<br><a href="#/settings">Connect GitHub</a>' : ''}${store.status === 'error' ? '<br><span class="small">Click to retry</span>' : ''}</span>`;
  el.title = store.statusMsg || labels[store.status];
}

async function boot() {
  renderNav();
  renderSync();
  store.on('status', renderSync);
  $('#sync').onclick = async (e) => {
    if (e.target.tagName === 'A') return;
    const { push, pull } = await import('./store.js');
    if (store.status === 'error' || store.status === 'offline') push(); else if (store.gh) pull();
  };
  // Load the brand font before drawing any designs, so previews use it from the start.
  if (document.fonts) await Promise.race([
    Promise.all(['400', '500', '600', '700', 'expanded 800'].map((w) => document.fonts.load(`${w} 40px "Archivo"`))).catch(() => {}),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
  await initStore();
  store.on('reload', () => { if (!location.hash.startsWith('#/editor')) route(); });
  window.addEventListener('hashchange', route);
  route();
}

boot().catch((e) => {
  console.error(e);
  document.body.append(h(`<div class="note warn" style="margin:20px">Something went wrong starting the app: ${esc(e.message)}</div>`));
});
