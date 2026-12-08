import { SITE } from '../site';
export type Video = { id: string; title: string; date: string };
// Reads the channel's public feed (latest 15 uploads) when the site is built. Rebuild to refresh.
// If the feed can't be reached, pages fall back to a link to the channel.
let cache: Video[] | null = null;
export async function latestVideos(): Promise<Video[]> {
  if (cache) return cache;
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${SITE.youtubeChannelId}`, { signal: AbortSignal.timeout(8000) });
    const xml = r.ok ? await r.text() : '';
    const dec = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    cache = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
      id: (e.match(/<yt:videoId>(.*?)<\/yt:videoId>/) || [])[1] || '',
      title: dec((e.match(/<title>(.*?)<\/title>/) || [])[1] || ''),
      date: ((e.match(/<published>(.*?)<\/published>/) || [])[1] || '').slice(0, 10),
    })).filter((v) => v.id);
  } catch { cache = []; }
  return cache;
}
