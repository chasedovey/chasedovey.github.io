# To do

All site content is in `src/site.ts`. Placeholders show on the site with a dashed "placeholder" tag.

## Facts to confirm

- [ ] Microsoft title: shown as a placeholder. The old résumé says "Senior Context Developer"; confirm the wording, then add it to `experience`.
- [ ] Figures removed as unverifiable (minutes viewed, project and lab counts, line counts). Add any back with a public source to link.
- [ ] Draft label ("Researcher, engineer, teacher") and two-line bio.
- [ ] Experience rows: titles, years and one-line descriptions are from the old résumé. HarnessGateway's start year (2026) is a guess.
- [ ] Certifications are from the old résumé; add verification links if you have them.
- [ ] Built list: HarnessGateway, TinyClaw and nanollama plus the five projects featured on cdovey.dev. Add or remove.
- [ ] Services name shown as "O'Dovey".
- [ ] HarnessGateway links point at GitHub until it has a working site.

## Needed from Chase

- [ ] Substack address: the site uses `cdovey.substack.com`. Your Substack profile is already `@chasedovey`; consider changing the publication address to match, then update `substack` in `src/site.ts`.
- [ ] X, YouTube, Hugging Face and Google Scholar links (`links`)
- [ ] Headshot (`headshot`)
- [ ] Résumé PDF (`resume`)
- [ ] Essays: all 19 are listed and link to cdovey.dev. Move the ones worth keeping into `src/content/writing/` and repoint their links.

## Stubs to replace as the work lands

- [ ] Written: first preprint
- [ ] Written: first book
- [ ] Spoken: first talk
- [ ] Spoken: YouTube channel and videos

## Before launch on chasedovey.com

- [ ] Move the essays over, so nothing links to cdovey.dev
- [ ] Add `public/CNAME` containing `chasedovey.com`
- [ ] Set the custom domain in the repo's Pages settings and verify the domain on the GitHub account
- [ ] Add GitHub's A records and the `www` CNAME at Namecheap
- [ ] Turn on "Enforce HTTPS" once the certificate is issued
- [ ] Subscribe through the dialog with a real address, then send a test post through Substack

## After launch

- [ ] Redirect cdovey.dev to the matching chasedovey.com pages
- [ ] Update every profile link to `https://chasedovey.com`

## Maintenance

- [ ] Update the action versions in `.github/workflows/deploy.yml` (Node 20 deprecation warning)
