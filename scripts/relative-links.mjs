// Rewrites root links ("/learn") in dist/ to relative ones ("../learn/index.html"),
// so the site works from any sub-folder: GitHub Pages project sites, a USB stick, or a plain file server.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, sep, basename } from 'node:path';
const ROOT = 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const file of walk(ROOT).filter((f) => f.endsWith('.html'))) {
  const rel = relative(ROOT, file).split(sep);
  const up = '../'.repeat(rel.length - 1) || './';
  const html = readFileSync(file, 'utf8').replace(/(href|src)="\/(?!\/)([^"#]*)(#[^"]*)?"/g, (_, attr, path, hash = '') => {
    const target = path === '' ? 'index.html' : basename(path).includes('.') ? path : path.replace(/\/$/, '') + '/index.html';
    return `${attr}="${up}${target}${hash}"`;
  });
  writeFileSync(file, html);
}
console.log('relative links written');
