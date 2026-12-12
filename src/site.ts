// Site settings now live in src/data/settings.json, which the admin panel (/admin) edits.
import s from './data/settings.json';

export const SITE = s.site;
export const CHAMP = s.championship;
export const NAV = s.nav.map((n) => [n.href, n.label] as [string, string]);
export const FOOTER = s.footer;
/** Built-in pages switched off in the admin panel: they send visitors to the home page and drop out of the menu, footer and sitemap. */
export const HIDDEN: string[] = ((s as { hiddenPages?: string[] }).hiddenPages ?? []).map((h) => '/' + h.replace(/^\/+|\/+$/g, ''));
export const isHidden = (href: string) => { const p = href.split('#')[0].replace(/\/+$/, '') || '/'; return p !== '/' && HIDDEN.some((h) => p === h || p.startsWith(h + '/')); };
export const STRIP = s.strip;
