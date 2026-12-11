// Username and password login for the /admin panel.
// Sveltia CMS opens /admin/auth in a popup ("Sign In with GitHub"). After a correct username and
// password, this page hands the CMS a GitHub token that only the server knows, using the same
// popup protocol as an OAuth login. Settings come from the environment:
//   ADMIN_USER (default "admin"), ADMIN_PASSWORD, CMS_GITHUB_TOKEN (fine-grained, Contents: read and write).
import { createServer } from 'node:http';
import { timingSafeEqual, createHash } from 'node:crypto';

const USER = process.env.ADMIN_USER || 'admin';
const PASS = process.env.ADMIN_PASSWORD || '';
const TOKEN = process.env.CMS_GITHUB_TOKEN || '';
const PORT = Number(process.env.AUTH_PORT || 3000);
const WINDOW = 15 * 60 * 1000, PER_IP = 5, GLOBAL = 30;
const fails = new Map(); let globalFails = [];

const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const recent = (list) => list.filter((t) => Date.now() - t < WINDOW);
const ipOf = (req) => String(req.headers['x-real-ip'] || req.socket.remoteAddress || '');

const page = (body, script = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Admin sign in · Trade Route</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0d12;color:#e8eaf0;font:16px/1.5 system-ui,sans-serif}
form,.box{width:min(92vw,360px);display:grid;gap:14px;padding:28px;border:1px solid #262b36;border-radius:14px;background:#12151c}
h1{margin:0 0 4px;font-size:20px}label{display:grid;gap:6px;font-size:14px;color:#a7adbb}
input{font:inherit;padding:11px 12px;border-radius:9px;border:1px solid #333a48;background:#0b0d12;color:inherit}
button{font:inherit;font-weight:700;padding:12px;border:0;border-radius:9px;background:#f5b638;color:#111;cursor:pointer}.err{color:#ff7b7b;margin:0;font-size:14px}
</style></head><body>${body}${script ? `<script>${script}</script>` : ''}</body></html>`;

const form = (msg = '') => page(`<form method="post" action="/admin/auth"><h1>Trade Route admin</h1>
${msg ? `<p class="err">${esc(msg)}</p>` : ''}
<label>Username<input name="username" autocomplete="username" required autofocus></label>
<label>Password<input name="password" type="password" autocomplete="current-password" required></label>
<button type="submit">Sign in</button></form>`);

// Decap/Sveltia popup handshake: announce, wait for the CMS to answer, then send the token to the same origin.
const success = () => {
  const msg = 'authorization:github:success:' + JSON.stringify({ token: TOKEN, provider: 'github' });
  return page('<div class="box"><h1>Signed in</h1><p>You can close this window.</p></div>', `
const msg = ${JSON.stringify(msg).replace(/</g, '\\u003c')};
const send = (e) => { if (e.origin !== location.origin) return; window.opener.postMessage(msg, location.origin); window.removeEventListener('message', send); setTimeout(() => window.close(), 300); };
if (window.opener) { window.addEventListener('message', send); window.opener.postMessage('authorizing:github', location.origin); }`);
};

const send = (res, code, html) => {
  res.writeHead(code, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' });
  res.end(html);
};

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname !== '/admin/auth') return send(res, 404, 'Not found');
  if (!PASS || !TOKEN) return send(res, 503, page('<div class="box"><h1>Admin login is not set up</h1><p>Add ADMIN_PASSWORD and CMS_GITHUB_TOKEN to the server settings.</p></div>'));
  if (req.method === 'GET') return send(res, 200, form());
  if (req.method !== 'POST') return send(res, 405, 'Method not allowed');
  const ip = ipOf(req), mine = recent(fails.get(ip) || []);
  globalFails = recent(globalFails);
  if (mine.length >= PER_IP || globalFails.length >= GLOBAL) return send(res, 429, form('Too many attempts. Try again in 15 minutes.'));
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 4096) req.destroy(); });
  req.on('end', () => {
    const f = new URLSearchParams(body), u = f.get('username') || '', p = f.get('password') || '';
    if (same(u, USER) && same(p, PASS)) { fails.delete(ip); return send(res, 200, success()); }
    fails.set(ip, [...mine, Date.now()]); globalFails.push(Date.now());
    setTimeout(() => send(res, 401, form('Wrong username or password.')), 800);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`admin-auth on 127.0.0.1:${PORT}`));
