// App data: kept in this browser (IndexedDB) and synced to the private GitHub data repo.
import { defaultDB } from './defaults.js';
import { GitHub } from './github.js';
import { uid, debounce, modal, toast, bytesToB64, b64ToBytes, clone } from './util.js';
import { setAssetResolver } from './render.js';

const DB_PATH = 'data/db.json';
const CFG_KEY = 'asc-github';
const META_KEY = 'asc-meta';

/* ---------- IndexedDB key/value ---------- */
let idbP;
function idb() {
  if (!idbP) idbP = new Promise((res, rej) => {
    const r = indexedDB.open('apex-social', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return idbP;
}
async function kv(mode, fn) { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('kv', mode); const r = fn(t.objectStore('kv')); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error); }); }
const idbGet = (k) => kv('readonly', (s) => s.get(k));
const idbSet = (k, v) => kv('readwrite', (s) => s.put(v, k));
const idbDel = (k) => kv('readwrite', (s) => s.delete(k));

/* ---------- store ---------- */
const listeners = {};
export const store = {
  db: null,
  status: 'local', // local | saving | saved | error | offline | pulling
  statusMsg: '',
  gh: null,
  on(ev, fn) { (listeners[ev] ||= []).push(fn); },
  off(ev, fn) { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); },
  emit(ev, d) { (listeners[ev] || []).forEach((f) => f(d)); },
};

const meta = Object.assign({ sha: null, dirty: false }, JSON.parse(localStorage.getItem(META_KEY) || '{}'));
const saveMeta = () => localStorage.setItem(META_KEY, JSON.stringify(meta));

function setStatus(s, msg = '') { store.status = s; store.statusMsg = msg; store.emit('status', s); }

export function getConfig() { try { return JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); } catch { return null; } }
export function setConfig(cfg) {
  if (cfg) localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); else localStorage.removeItem(CFG_KEY);
  store.gh = cfg ? new GitHub(cfg) : null;
  meta.sha = null; saveMeta();
}

// Make sure older saved data has every key newer versions expect.
function migrate(db) {
  const d = defaultDB();
  for (const k of Object.keys(d)) if (db[k] === undefined) db[k] = d[k];
  for (const k of Object.keys(d.brand)) if (db.brand[k] === undefined) db.brand[k] = d.brand[k];
  return db;
}

export async function initStore() {
  let db = null;
  try { db = await idbGet('db'); } catch (e) { console.warn(e); }
  store.db = migrate(db || defaultDB());
  const cfg = getConfig();
  store.gh = cfg ? new GitHub(cfg) : null;
  setAssetResolver(getAssetURL);
  if (store.gh) await pull({ quiet: true });
  else setStatus('local');
  window.addEventListener('beforeunload', (e) => { if (meta.dirty && store.gh) { pushSoon.flush(); e.preventDefault(); e.returnValue = ''; } });
}

// Call after any change to store.db
let changeCount = 0; // bumps on every save, so a push knows if more changes arrived while it ran

export function save() {
  changeCount++;
  store.db.updatedAt = Date.now();
  idbSet('db', store.db).catch((e) => console.error(e));
  meta.dirty = true; saveMeta();
  store.emit('change');
  if (store.gh) { setStatus('saving', 'Saving…'); pushSoon(); }
}

const pushSoon = debounce(() => push(), 1500);

let pushing = null;
export async function push() {
  if (!store.gh) return;
  while (pushing) { await pushing; if (!meta.dirty) return; }
  pushing = (async () => {
    try {
      setStatus('saving', 'Saving to GitHub…');
      await uploadPendingAssets();
      const startedAt = changeCount;
      const text = JSON.stringify(store.db, null, 1);
      try {
        meta.sha = await store.gh.put(DB_PATH, text, meta.sha, `Update plan ${new Date().toLocaleString('en-GB')}`);
      } catch (e) {
        if (!e.conflict) throw e;
        // Someone (another computer) saved in between. Ask which copy to keep.
        await resolveConflict();
        return;
      }
      meta.dirty = changeCount !== startedAt; saveMeta();
      if (meta.dirty) { pushSoon(); return; } // more edits came in while saving
      setStatus('saved', 'Saved to GitHub');
    } catch (e) {
      console.error(e);
      setStatus(navigator.onLine ? 'error' : 'offline', navigator.onLine ? `Not saved to GitHub: ${e.message}` : 'Offline – saved on this computer');
    }
  })();
  await pushing; pushing = null;
}

export async function pull({ quiet = false } = {}) {
  if (!store.gh) return;
  setStatus('pulling', 'Loading from GitHub…');
  try {
    const remote = await store.gh.getText(DB_PATH);
    if (!remote) { // first run: create the file
      meta.sha = null; meta.dirty = true; saveMeta();
      await push();
      return;
    }
    if (meta.dirty && meta.sha && remote.sha !== meta.sha) { await resolveConflict(remote); return; }
    if (meta.dirty && (meta.sha === remote.sha || !meta.sha)) {
      if (!meta.sha) { await resolveConflict(remote); return; }
      meta.sha = remote.sha; await push(); return;
    }
    store.db = migrate(JSON.parse(remote.text));
    await idbSet('db', store.db);
    meta.sha = remote.sha; meta.dirty = false; saveMeta();
    setStatus('saved', 'Up to date with GitHub');
    store.emit('change'); store.emit('reload');
    if (!quiet) toast('Loaded latest from GitHub');
  } catch (e) {
    console.error(e);
    setStatus(navigator.onLine ? 'error' : 'offline', navigator.onLine ? `Could not load from GitHub: ${e.message}` : 'Offline – using the copy on this computer');
  }
}

function resolveConflict(remote) {
  return new Promise((done) => {
    modal({
      title: 'Two different versions',
      body: `<p>This computer has changes that are not on GitHub yet, and the copy on GitHub has also changed (maybe from another computer).</p><p>Which version do you want to keep?</p>`,
      onClose: () => done(),
      actions: [
        { label: 'Use the GitHub version', onClick: async () => {
          remote ||= await store.gh.getText(DB_PATH);
          store.db = migrate(JSON.parse(remote.text)); await idbSet('db', store.db);
          meta.sha = remote.sha; meta.dirty = false; saveMeta();
          setStatus('saved', 'Up to date with GitHub'); store.emit('change'); store.emit('reload'); done();
        } },
        { label: "Keep this computer's version", kind: 'primary', onClick: async () => {
          meta.sha = remote?.sha || (await store.gh.getSha(DB_PATH)); meta.dirty = true; saveMeta();
          pushing = null; await push(); done();
        } },
      ],
    });
  });
}

/* ---------- images ---------- */
const urlCache = new Map();
export async function getAssetURL(id) {
  if (urlCache.has(id)) return urlCache.get(id);
  let blob = await idbGet('img:' + id).catch(() => null);
  if (!blob && store.gh) {
    const a = store.db.assets.find((x) => x.id === id);
    if (a) { blob = await store.gh.getBlob(`assets/${a.id}.${a.ext}`).catch(() => null); if (blob) idbSet('img:' + id, blob); }
  }
  if (!blob) return null;
  const u = URL.createObjectURL(blob); urlCache.set(id, u); return u;
}

async function shrink(file, max = 2000) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * s), h = Math.round(bmp.height * s);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').drawImage(bmp, 0, 0, w, h);
  const keepPng = file.type === 'image/png' || file.type === 'image/svg+xml' || file.type === 'image/webp';
  const type = keepPng ? 'image/png' : 'image/jpeg';
  const blob = await new Promise((r) => c.toBlob(r, type, 0.88));
  return { blob, w, h, ext: keepPng ? 'png' : 'jpg' };
}

// Saves an uploaded image and returns its src string ("asset:<id>").
export async function addImage(file, kind = 'image') {
  const { blob, w, h, ext } = await shrink(file);
  const id = uid('img');
  await idbSet('img:' + id, blob);
  store.db.assets.push({ id, name: file.name || 'image', ext, w, h, kind, synced: false, added: Date.now() });
  save();
  return 'asset:' + id;
}

export async function removeAsset(id) {
  store.db.assets = store.db.assets.filter((a) => a.id !== id);
  await idbDel('img:' + id).catch(() => {});
  save();
}

async function uploadPendingAssets() {
  for (const a of store.db.assets.filter((x) => !x.synced)) {
    const blob = await idbGet('img:' + a.id);
    if (!blob) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    try { await store.gh.put(`assets/${a.id}.${a.ext}`, bytes, null, `Add image ${a.name}`); }
    catch (e) { if (!e.conflict) throw e; } // already there
    a.synced = true;
  }
}

/* ---------- backup ---------- */
export async function exportBackup() {
  const images = {};
  for (const a of store.db.assets) {
    const blob = await idbGet('img:' + a.id).catch(() => null);
    if (blob) images[a.id] = bytesToB64(new Uint8Array(await blob.arrayBuffer()));
  }
  return new Blob([JSON.stringify({ app: 'apex-social', exported: new Date().toISOString(), db: store.db, images })], { type: 'application/json' });
}

export async function importBackup(file) {
  const j = JSON.parse(await file.text());
  if (!j.db || j.app !== 'apex-social') throw new Error('This is not an Apex Social backup file.');
  for (const [id, b64] of Object.entries(j.images || {})) {
    const a = j.db.assets.find((x) => x.id === id);
    await idbSet('img:' + id, new Blob([b64ToBytes(b64)], { type: a?.ext === 'png' ? 'image/png' : 'image/jpeg' }));
    if (a) a.synced = false;
  }
  store.db = migrate(j.db);
  save(); store.emit('reload');
}

export function resetAll() { store.db = defaultDB(); save(); store.emit('reload'); }

/* ---------- convenience lookups ---------- */
export const postType = (id) => store.db.postTypes.find((t) => t.id === id);
export function findPost(id) { return store.db.posts.find((p) => p.id === id); }
export function newPost(fields = {}) {
  const p = Object.assign({ id: uid('p'), date: null, time: '09:00', platforms: ['fb', 'ig', 'li'], typeId: 'tip', title: '', status: 'planned', caption: { main: '', fb: '', ig: '', li: '' }, hashtags: [], design: null, notes: '' }, clone(fields));
  store.db.posts.push(p);
  return p;
}
