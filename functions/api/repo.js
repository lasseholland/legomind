// Lets the online editor read and save the site in GitHub. Only signed-in Cloudflare Access users get through.
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const part = (s) => JSON.parse(new TextDecoder().decode(b64(s)));
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const ALLOWED = /^(js\/(data|i18n)\.js|((en|ru)\/)?[a-z0-9-]+\.html|img\/[\w.-]+\.(png|jpe?g|webp|gif))$/i;

async function signedIn(request, env) {
  try {
    const [h, p, s] = request.headers.get('Cf-Access-Jwt-Assertion').split('.');
    const iss = `https://${env.TEAM_DOMAIN}`, claims = part(p);
    if (claims.iss !== iss || ![].concat(claims.aud).includes(env.ACCESS_AUD) || !(claims.exp > Date.now() / 1000)) return null;
    const { keys } = await (await fetch(iss + '/cdn-cgi/access/certs')).json();
    const jwk = keys.find(k => k.kid === part(h).kid);
    const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
    const key = await crypto.subtle.importKey('jwk', jwk, alg, false, ['verify']);
    return await crypto.subtle.verify(alg, key, b64(s), new TextEncoder().encode(`${h}.${p}`)) ? claims : null;
  } catch { return null; }
}

export async function onRequest({ request, env }) {
  const user = await signedIn(request, env);
  if (!user) {
    // temporary: shows why the login was refused
    const jwt = request.headers.get('Cf-Access-Jwt-Assertion');
    let c = {};
    try { c = part(jwt.split('.')[1]); } catch {}
    return reply(403, { error: 'Pole sisse logitud', token: !!jwt, iss: c.iss, aud: c.aud, TEAM_DOMAIN: env.TEAM_DOMAIN || null, ACCESS_AUD: env.ACCESS_AUD || null });
  }
  const branch = env.BRANCH || 'main';
  const gh = async (path, body, method = body ? 'POST' : 'GET', raw) => {
    const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/${path}`, {
      method, body: body && JSON.stringify(body),
      headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, 'User-Agent': 'legomind-editor', Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }
    });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    return raw ? r.text() : r.json();
  };
  try {
    const head = (await gh(`git/ref/heads/${branch}`)).object.sha;
    if (request.method === 'GET') {
      const path = new URL(request.url).searchParams.get('path');
      if (!path) return reply(200, { head });
      if (!ALLOWED.test(path)) return reply(400, { error: 'Keelatud fail' });
      return reply(200, { text: await gh(`contents/${path}?ref=${head}`, null, 'GET', true) });
    }
    if (request.method !== 'POST' || !request.headers.get('Content-Type')?.startsWith('application/json')) return reply(405, { error: 'Vale päring' });
    const { base, files } = await request.json();
    if (base !== head) return reply(409, { error: 'Keegi teine salvestas vahepeal. Kopeeri oma muudatused ja laadi leht uuesti.' });
    const tree = [];
    for (const f of files) {
      if (!ALLOWED.test(f.path)) return reply(400, { error: 'Keelatud fail: ' + f.path });
      const entry = { path: f.path, mode: '100644', type: 'blob' };
      if (f.base64) entry.sha = (await gh('git/blobs', { content: f.base64, encoding: 'base64' })).sha;
      else entry.content = f.text;
      tree.push(entry);
    }
    const old = await gh(`git/commits/${head}`);
    const next = await gh('git/trees', { base_tree: old.tree.sha, tree });
    const commit = await gh('git/commits', { message: `Editor: ${user.email}`, tree: next.sha, parents: [head] });
    await gh(`git/refs/heads/${branch}`, { sha: commit.sha, force: false }, 'PATCH');
    return reply(200, { head: commit.sha });
  } catch (e) { return reply(502, { error: e.message }); }
}
