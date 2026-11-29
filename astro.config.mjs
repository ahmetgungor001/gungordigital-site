import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Yasal sayfalar ve eski içerik sayfaları da sitemap'e girer.
export default defineConfig({
  site: 'https://gungordigital.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
