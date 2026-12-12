// Helpers for text edited in the admin panel.
import { CHAMP } from '../site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Replace {pool} and {winners} with the championship values. */
export const fill = (s = '', extra: Record<string, string | number> = {}) =>
  Object.entries({ pool: CHAMP.pool, winners: CHAMP.winners, ...extra }).reduce((t, [k, v]) => t.replaceAll(`{${k}}`, String(v)), s);
/** Inline text to HTML: keeps <em>, turns **bold** and [text](link) into tags, escapes everything else. */
export const md = (s = '', extra: Record<string, string | number> = {}) =>
  esc(fill(s, extra))
    .replace(/&lt;(\/?)em&gt;/g, '<$1em>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" style="color:var(--acc)">$1</a>');
