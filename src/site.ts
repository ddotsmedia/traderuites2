// Site settings now live in src/data/settings.json, which the admin panel (/admin) edits.
import s from './data/settings.json';

export const SITE = s.site;
export const CHAMP = s.championship;
export const NAV = s.nav.map((n) => [n.href, n.label] as [string, string]);
export const FOOTER = s.footer;
export const STRIP = s.strip;
