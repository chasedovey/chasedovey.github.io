import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://chasedovey.com',
  integrations: [sitemap()],
  markdown: {
    // Diagrams are drawn in the browser; everything else is highlighted at build time.
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
