import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const tamirciRehberi = JSON.parse(readFileSync(new URL('./src/data/tamirci-rehberi.json', import.meta.url), 'utf8'));

// Yasal sayfalar ve eski içerik sayfaları da sitemap'e girer.
export default defineConfig({
  site: 'https://gungordigital.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') &&
        (tamirciRehberi.length > 0 || new URL(page).pathname !== '/tarsus/oto-tamircileri/'),
    }),
  ],
});
