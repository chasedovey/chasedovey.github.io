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
| Tagline, email, social links, newsletter embed, orgs | `src/site.ts` |
| A post | One Markdown file in `src/content/writing/` |
| Page text | `src/pages/*.astro` |
| Colors, fonts, layout | `src/layouts/Base.astro` |

## Before launch

- Fill the placeholders in `src/site.ts` (Substack embed URL, social links).
- Add the headshot and résumé on the About page.
- Delete `src/content/writing/sample-post.md`.
- Add `public/CNAME` containing `chasedovey.com`, then set the custom domain in the repo's Pages settings.
