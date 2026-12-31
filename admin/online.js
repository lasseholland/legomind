// On the web (https) the editor saves to GitHub. Locally it keeps using the folder picker.
(() => {
  if (location.protocol !== 'https:') return;
  let head, staged = new Map();
  const api = async (url, options) => {
    const r = await fetch('/api/repo' + url, options), j = await r.json().catch(() => ({ error: 'HTTP ' + r.status + ' ' + (options?.method || 'GET') }));
    if (!r.ok || j.error) throw new Error(j.error || r.status);
    return j;
  };
  // looks like a local folder to editor.js
  const folder = (prefix) => ({
    name: 'GitHub (online)',
    getDirectoryHandle: async (n) => folder(prefix + n + '/'),
    getFileHandle: async (n) => {
      const path = prefix + n;
      return {
        getFile: async () => ({ text: async () => (await api('?path=' + encodeURIComponent(path))).text }),
        createWritable: async () => ({ write: async (data) => { if (!path.endsWith('.backup.js')) staged.set(path, data); }, close: async () => {} })
      };
    }
  });
  window.showDirectoryPicker = async () => { head = (await api('')).head; staged = new Map(); return folder(''); };
  const base64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(blob); });
  const localSave = save;
  $('save').onclick = async () => {
    if (!head) return alert('Ühendus puudub. Laadi leht uuesti.');
    $('save').disabled = true;
    try {
      await localSave();
      if (dirty || !staged.size) return;
      markDirty(true);
      const files = [];
      for (const [path, v] of staged) files.push(typeof v === 'string' ? { path, text: v } : { path, base64: await base64(new Blob([v])) });
      head = (await api('', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ base: head, files }) })).head;
      staged = new Map();
      markDirty(false);
      alert('Salvestatud! Muudatused on veebis mõne minuti pärast.');
    } catch (e) { alert('Salvestamine ebaõnnestus: ' + e.message); }
    finally { $('save').disabled = false; }
  };
  $('connect').hidden = true;
  connect();
})();
