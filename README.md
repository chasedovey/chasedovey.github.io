# chasedovey.com

Personal site of Chase Dovey. Static site built with Astro and deployed to GitHub Pages.

## Run it

```bash
npm install
npm run dev
```

## Edit it

| To change | Edit |
|---|---|
| Bio, links, experience | `src/site.ts` |
| The résumé | `resume` in `src/site.ts`, then `npm run resume` to regenerate the PDF |
| An article | One Markdown file in `src/content/writing/` |
| Works: sources, featured, hidden, hand-added entries | `src/site.ts`, explained in [WORKS.md](WORKS.md) |
| Page layout | `src/pages/index.astro` |
| Colors, fonts, spacing | `src/layouts/Base.astro` |

## To do

Open items are tracked in [TODO.md](TODO.md).
