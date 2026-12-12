// Copies the admin panel (Sveltia CMS) from node_modules into public/admin/cms so the site serves it itself.
import { cpSync, rmSync } from 'node:fs';
const to = 'public/admin/cms';
rmSync(to, { recursive: true, force: true });
cpSync('node_modules/@sveltia/cms/dist', to, { recursive: true, filter: (f) => !f.endsWith('.map') });
