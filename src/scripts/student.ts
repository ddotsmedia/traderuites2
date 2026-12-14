// Supabase client for the student login. Loaded only on pages that need it, and only when keys are set.
import type { SupabaseClient } from '@supabase/supabase-js';
let client: Promise<SupabaseClient | null> | undefined;
export function getClient(url: string, key: string) {
  if (!url || !key) return Promise.resolve(null);
  return (client ??= import('@supabase/supabase-js').then((m) => m.createClient(url, key)).catch(() => null));
}
const local = (): string[] => { try { return JSON.parse(localStorage.getItem('trl-done') || '[]'); } catch { return []; } };
/** Merge this browser's finished lessons with the student's saved ones, save both ways, return the full list. */
export async function syncProgress(sb: SupabaseClient, userId: string) {
  const { data } = await sb.from('lesson_progress').select('lesson_id');
  const remote = (data ?? []).map((r: { lesson_id: string }) => r.lesson_id);
  const mine = local();
  const add = mine.filter((id) => !remote.includes(id));
  if (add.length) await sb.from('lesson_progress').upsert(add.map((lesson_id) => ({ user_id: userId, lesson_id })), { onConflict: 'user_id,lesson_id' });
  const all = [...new Set([...remote, ...mine])];
  try { localStorage.setItem('trl-done', JSON.stringify(all)); } catch {}
  return all;
}
