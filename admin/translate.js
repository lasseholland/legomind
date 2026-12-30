// Auto-translation (Estonian -> EN, RU) via the free MyMemory service. Runs on Salvesta.
(() => {
  const snap = new Map(), J = JSON.stringify;
  // data entries are tracked by object (survives reordering), interface texts by path
  function walk(v, path, isUi, cb) {
    if (!v || typeof v !== 'object') return;
    if (isLoc(v) && 'et' in v) return cb(isUi ? path : v, v);
    for (const [k, x] of Object.entries(v)) if (k !== 'ov' && k !== 'locale') walk(x, path + '.' + k, isUi, cb);
  }
  const each = (cb) => { walk(data, 'd', false, cb); walk(ui, 'u', true, cb); };
  window.snapshotTexts = () => { snap.clear(); each((key, v) => snap.set(key, { et: J(v.et), en: J(v.en), ru: J(v.ru) })); };

  async function ask(q, to) {
    const url = 'https://api.mymemory.translated.net/get?' + new URLSearchParams({ q, langpair: 'et|' + to, de: data.socials.email });
    const r = await (await fetch(url)).json(), t = r.responseData?.translatedText;
    if (Number(r.responseStatus) !== 200 || !t || /MYMEMORY WARNING/i.test(t)) throw new Error(r.responseDetails || 'Tõlge ebaõnnestus');
    return new DOMParser().parseFromString(t.replace(/</g, '&lt;'), 'text/html').body.textContent;
  }
  // keep HTML tags untouched, send text in pieces under the 500 byte limit
  async function translate(text, to) {
    let out = '';
    for (const part of String(text).split(/(<[^>]+>)/)) {
      if (part.startsWith('<') || !/\p{L}/u.test(part)) { out += part; continue; }
      const chunks = part.trim().match(/.{1,220}(\s|$)|\S+/gs), done = [];
      for (const c of chunks) done.push(await ask(c.trim(), to));
      out += part.match(/^\s*/)[0] + done.join(' ') + part.match(/\s*$/)[0];
    }
    return out;
  }
  window.autoTranslate = async () => {
    const jobs = [];
    each((key, v) => {
      const old = snap.get(key);
      if (!v.et?.length) return;
      for (const l of ['en', 'ru']) if (!v[l]?.length || (old && J(v.et) !== old.et && J(v[l]) === old[l])) jobs.push([key, v, l]);
    });
    let failed = 0, reason = '';
    for (const [i, [key, v, l]] of jobs.entries()) {
      $('state').textContent = `Tõlgin ${i + 1}/${jobs.length}…`;
      try {
        if (Array.isArray(v.et)) { const list = []; for (const x of v.et) list.push(await translate(x, l)); v[l] = list; }
        else v[l] = await translate(v.et, l);
      } catch (e) { failed++; reason = e.message; }
    }
    if (failed) alert(`${failed} teksti jäi tõlkimata (${reason}). Salvesta hiljem uuesti, enne kui lehe sulged.`);
    else snapshotTexts();
  };
  snapshotTexts();
})();
