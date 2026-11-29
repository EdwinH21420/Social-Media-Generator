// Tiny GitHub REST client for reading and writing files in your private data repo.
import { textToB64, bytesToB64, b64ToBytes } from './util.js';

export class GitHub {
  constructor({ owner, repo, branch = 'main', token }) {
    Object.assign(this, { owner: owner.trim(), repo: repo.trim(), branch: (branch || 'main').trim(), token: token.trim() });
  }

  async api(path, opts = {}, accept = 'application/vnd.github+json') {
    const res = await fetch(`https://api.github.com${path}`, {
      ...opts,
      headers: { Accept: accept, Authorization: `Bearer ${this.token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
      cache: 'no-store',
    });
    return res;
  }

  url(path) { return `/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`; }

  // Checks the token can see and write to the repo. Returns {ok, message}.
  async test() {
    try {
      const r = await this.api(`/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}`);
      if (r.status === 401) return { ok: false, message: 'GitHub rejected the token. Check you copied all of it and it has not expired.' };
      if (r.status === 404) return { ok: false, message: 'Repository not found. Check the owner and repo name, and that the token has access to this repo.' };
      if (!r.ok) return { ok: false, message: `GitHub error ${r.status}.` };
      const j = await r.json();
      if (j.permissions && !j.permissions.push) return { ok: false, message: 'The token can read the repo but cannot write to it. Give it "Contents: Read and write".' };
      if (!j.private) return { ok: true, warn: true, message: 'Connected, but this repo is PUBLIC. Make it private so your plans stay private.' };
      if (j.default_branch && j.default_branch !== this.branch) return { ok: true, warn: true, message: `Connected. Note: the repo's main branch is "${j.default_branch}", you entered "${this.branch}".` };
      return { ok: true, message: `Connected to ${j.full_name} (private).` };
    } catch (e) {
      return { ok: false, message: 'Could not reach GitHub. Check your internet connection.' };
    }
  }

  // Returns {text, sha} or null if the file does not exist.
  async getText(path) {
    const r = await this.api(`${this.url(path)}?ref=${encodeURIComponent(this.branch)}`);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`GitHub read failed (${r.status})`);
    const j = await r.json();
    let text;
    if (j.encoding === 'base64' && j.content) text = new TextDecoder().decode(b64ToBytes(j.content));
    else {
      const raw = await this.api(`${this.url(path)}?ref=${encodeURIComponent(this.branch)}`, {}, 'application/vnd.github.raw+json');
      text = await raw.text();
    }
    return { text, sha: j.sha };
  }

  async getBlob(path) {
    const r = await this.api(`${this.url(path)}?ref=${encodeURIComponent(this.branch)}`, {}, 'application/vnd.github.raw+json');
    if (!r.ok) return null;
    return r.blob();
  }

  async getSha(path) {
    const r = await this.api(`${this.url(path)}?ref=${encodeURIComponent(this.branch)}`);
    if (!r.ok) return null;
    return (await r.json()).sha;
  }

  // Create or update a file. content is a string (text) or Uint8Array (binary). Returns new sha.
  async put(path, content, sha, message) {
    const b64 = typeof content === 'string' ? textToB64(content) : bytesToB64(content);
    const body = { message: message || `Update ${path}`, content: b64, branch: this.branch };
    if (sha) body.sha = sha;
    const r = await this.api(this.url(path), { method: 'PUT', body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) { const e = new Error('conflict'); e.conflict = true; e.status = r.status; throw e; }
    if (!r.ok) throw new Error(`GitHub save failed (${r.status})`);
    return (await r.json()).content.sha;
  }
}
