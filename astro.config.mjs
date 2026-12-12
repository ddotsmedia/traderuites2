import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE, isHidden } from './src/site.ts';

// SITE.url is needed for the sitemap and absolute share links. Set it in src/site.ts.
export default defineConfig({
  site: SITE.url || 'https://example.com',
  trailingSlash: 'ignore',
  build: { format: 'directory', assets: 'assets' },
  integrations: SITE.url ? [sitemap({ filter: (u) => !isHidden(new URL(u).pathname) })] : [],
});
