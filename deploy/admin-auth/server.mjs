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
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;color:#f4f4fa;font:16px/1.5 Manrope,system-ui,sans-serif;background:radial-gradient(700px 400px at 100% 0%,rgba(240,67,138,.28),transparent 60%),radial-gradient(600px 400px at 0% 100%,rgba(61,220,151,.16),transparent 60%),linear-gradient(135deg,#1d1638,#0b0b14)}
form,.box{position:relative;width:min(92vw,380px);display:grid;gap:16px;padding:34px 30px 30px;border:1px solid rgba(167,139,250,.35);border-radius:22px;background:rgba(17,17,28,.82);backdrop-filter:blur(14px);box-shadow:0 30px 80px rgba(0,0,0,.45)}
form::before,.box::before{content:"";width:46px;height:46px;border-radius:14px;background:url(/favicon.svg) center/28px no-repeat,linear-gradient(135deg,#a78bfa,#f0438a);box-shadow:0 10px 26px rgba(167,139,250,.4)}
h1{margin:0 0 2px;font:600 24px/1.2 Fraunces,Georgia,serif}p{margin:0;color:#a3a3bd}label{display:grid;gap:6px;font-size:13px;font-weight:700;letter-spacing:.04em;color:#a3a3bd}
input{font:inherit;padding:12px 14px;border-radius:12px;border:1px solid rgba(244,244,250,.14);background:rgba(255,255,255,.04);color:inherit;transition:border-color .2s,box-shadow .2s}input:focus{outline:0;border-color:#a78bfa;box-shadow:0 0 0 4px rgba(167,139,250,.2)}
button{font:inherit;font-weight:800;padding:13px;border:0;border-radius:12px;background:linear-gradient(90deg,#a78bfa,#f0438a);color:#0b0b14;cursor:pointer;box-shadow:0 10px 26px rgba(240,67,138,.3);transition:transform .15s}button:hover{transform:translateY(-1px)}.err{color:#ff6b8a;margin:0;font-size:14px;padding:10px 12px;border-radius:10px;background:rgba(255,107,138,.1);border:1px solid rgba(255,107,138,.3)}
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
