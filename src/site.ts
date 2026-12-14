// Site settings now live in src/data/settings.json, which the admin panel (/admin) edits.
import s from './data/settings.json';

export const SITE = s.site;
export const CHAMP = s.championship;
export const NAV = s.nav.map((n) => [n.href, n.label] as [string, string]);
export const FOOTER = s.footer;
import { readFileSync } from 'node:fs';
/** Address of each built-in page, by its file in src/data/pages. */
export const PAGE_ROUTES: Record<string, string> = {
  about: '/about', live: '/live', community: '/community', contact: '/contact', join: '/join',
  championship: '/championship', 'championship-join': '/championship/join', results: '/results', winners: '/winners',
  markets: '/markets', videos: '/videos', learn: '/learn', certificate: '/learn/certificate', blog: '/blog', faq: '/faq',
  glossary: '/glossary', 'position-size': '/tools/position-size', calendar: '/tools/calendar', journal: '/tools/journal', legal: '/legal',
};
/** A page is off when its admin entry has "Show this page on the site" unticked (hidden: true). */
const pageOff = (name: string) => {
  try {
    const ext = name === 'legal' ? 'md' : 'json';
    const t = readFileSync(new URL(`./data/pages/${name}.${ext}`, 'file://' + process.cwd() + '/src/'), 'utf8');
    return ext === 'md' ? /^hidden:\s*true\s*$/m.test(t.split(/^---\s*$/m)[1] ?? '') : JSON.parse(t).hidden === true;
  } catch { return false; }
};
/** Built-in pages switched off in the admin panel: they send visitors to the home page and drop out of the menu, footer and sitemap. */
export const HIDDEN: string[] = [
  ...((s as { hiddenPages?: string[] }).hiddenPages ?? []).map((h) => '/' + h.replace(/^\/+|\/+$/g, '')),
  ...Object.entries(PAGE_ROUTES).filter(([n]) => pageOff(n)).map(([, r]) => r),
];
export const isHidden = (href: string) => { const p = href.split('#')[0].replace(/\/+$/, '') || '/'; return p !== '/' && HIDDEN.some((h) => p === h || p.startsWith(h + '/')); };
export const STRIP = s.strip;
/** Student login. Settings (admin panel) or PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY at build time. Empty = login shows "coming soon". */
const sb = (s.site as { supabase?: { url?: string; anonKey?: string } }).supabase ?? {};
export const SUPABASE = {
  url: (import.meta.env.PUBLIC_SUPABASE_URL as string) || sb.url || '',
  anonKey: (import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string) || sb.anonKey || '',
};
