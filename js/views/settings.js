import { store, getConfig, setConfig, pull, push, exportBackup, importBackup, resetAll } from '../store.js';
import { GitHub } from '../github.js';
import { h, esc, $, ICON, toast, downloadBlob, pickFile, confirmBox, today } from '../util.js';

export function render(main) {
  const cfg = getConfig() || {};
  const guessOwner = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '';
  const page = h(`<div class="page">
    <div class="page-head"><div><h1>Settings &amp; GitHub</h1><p>Save your plans to your private GitHub repo so they're there on any computer.</p></div></div>
    <div class="grid2" style="align-items:start">
      <div class="card">
        <h2>${ICON.cloud} GitHub connection</h2>
        <div data-state style="margin-bottom:14px"></div>
        <label class="field"><span>Your GitHub username</span><input type="text" data-o value="${esc(cfg.owner || guessOwner)}" placeholder="e.g. apexstudiocodes" autocomplete="off"></label>
        <label class="field"><span>Data repo name (the PRIVATE one)</span><input type="text" data-r value="${esc(cfg.repo || 'apex-social-data')}" autocomplete="off"></label>
        <label class="field"><span>Branch</span><input type="text" data-b value="${esc(cfg.branch || 'main')}" autocomplete="off"></label>
        <label class="field"><span>Access token</span><input type="password" data-t value="${esc(cfg.token || '')}" placeholder="github_pat_…" autocomplete="off"></label>
        <p class="small muted">The token is stored only in this browser on this computer. It never goes into your repo. On another computer, paste it in again.</p>
        <div class="row"><button class="btn primary" data-connect>${ICON.check} Test &amp; connect</button>${cfg.token ? `<button class="btn" data-sync>${ICON.sync} Load latest now</button><button class="btn danger" data-off>Disconnect</button>` : ''}</div>
      </div>
      <div class="card">
        <h2>First-time setup (about 5 minutes)</h2>
        <ol class="steps small">
          <li><b>Make the private data repo</b>On GitHub, click <b>+</b> → <b>New repository</b>. Name it <code>apex-social-data</code>, choose <b>Private</b>, tick <b>Add a README file</b>, then <b>Create repository</b>.</li>
          <li><b>Make a token</b>Go to <b>Settings</b> → <b>Developer settings</b> → <b>Personal access tokens</b> → <b>Fine-grained tokens</b> → <b>Generate new token</b>.
            Name: <i>Apex Social</i>. Expiration: up to 1 year. Repository access: <b>Only select repositories</b> → <code>apex-social-data</code>.
            Permissions → Repository permissions → <b>Contents: Read and write</b>. Generate, then copy the token.</li>
          <li><b>Paste it here</b>Fill in your username, the repo name and the token on the left, then click <b>Test &amp; connect</b>.</li>
          <li><b>Done</b>Everything you do now saves to GitHub automatically. The box at the bottom-left shows when it's saved.</li>
        </ol>
        <div class="note small">When the token expires, GitHub emails you. Make a new one the same way and paste it here.</div>
      </div>
      <div class="card">
        <h2>Backup</h2>
        <p class="small muted">Download everything (posts, designs, captions, uploaded images) as one file. Handy before big changes, or to move to another computer without GitHub.</p>
        <div class="row"><button class="btn" data-exp>${ICON.dl} Download backup</button><button class="btn" data-imp>${ICON.upload} Restore from backup</button></div>
      </div>
      <div class="card">
        <h2>Start again</h2>
        <p class="small muted">Puts the brand kit, captions, hashtags and post types back to how they started, and deletes all posts and your own templates. Uploaded images are kept.</p>
        <button class="btn danger" data-reset>${ICON.trash} Reset everything</button>
        <p class="small muted" style="margin-top:14px">${store.db.posts.length} posts · ${store.db.templates.length} of your own templates · ${store.db.assets.length} uploaded images</p>
      </div>
    </div></div>`);
  main.append(page);

  const showState = () => {
    const s = $('[data-state]', page);
    if (!store.gh) s.innerHTML = '<div class="note warn small">Not connected. Your work is only saved in this browser on this computer.</div>';
    else s.innerHTML = `<div class="note small"><b>Connected</b> to ${esc(store.gh.owner)}/${esc(store.gh.repo)}. ${esc(store.statusMsg || '')}</div>`;
  };
  showState();
  store.on('status', showState);

  $('[data-connect]', page).onclick = async (e) => {
    const c = { owner: $('[data-o]', page).value.trim(), repo: $('[data-r]', page).value.trim(), branch: $('[data-b]', page).value.trim() || 'main', token: $('[data-t]', page).value.trim() };
    if (!c.owner || !c.repo || !c.token) return toast('Fill in username, repo and token', 'warn');
    e.target.disabled = true; e.target.textContent = 'Checking…';
    const r = await new GitHub(c).test();
    e.target.disabled = false; e.target.innerHTML = `${ICON.check} Test &amp; connect`;
    if (!r.ok) { toast(r.message, 'err', 6000); return; }
    toast(r.message, r.warn ? 'warn' : 'ok', 5000);
    setConfig(c);
    await pull({ quiet: true });
    location.reload();
  };
  const sync = $('[data-sync]', page); if (sync) sync.onclick = () => pull();
  const off = $('[data-off]', page); if (off) off.onclick = async () => { if (await confirmBox('Disconnect GitHub?', 'Your work stays on GitHub and in this browser. New changes will only be saved on this computer until you reconnect.', 'Disconnect')) { setConfig(null); location.reload(); } };
  $('[data-exp]', page).onclick = async () => downloadBlob(await exportBackup(), `apex-social-backup-${today()}.json`);
  $('[data-imp]', page).onclick = async () => {
    const f = await pickFile('application/json,.json'); if (!f) return;
    if (!(await confirmBox('Restore backup?', 'This replaces everything in the app with the backup.', 'Restore', true))) return;
    try { await importBackup(f); toast('Backup restored'); } catch (err) { toast(err.message, 'err'); }
  };
  $('[data-reset]', page).onclick = async () => { if (await confirmBox('Reset everything?', 'All posts and your own templates will be deleted. This cannot be undone (unless you have a backup).', 'Reset', true)) { resetAll(); toast('Reset done'); } };

  return () => store.off('status', showState);
}
