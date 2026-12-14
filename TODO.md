# To do

All site content is in `src/site.ts`. Placeholders show on the site with a dashed "placeholder" tag.

## Facts to confirm

- [ ] Microsoft title: left off the site. The old résumé says "Senior Context Developer"; confirm the wording, then add it to `timeline`.
- [ ] Figures removed as unverifiable (minutes viewed, project and lab counts, line counts). Add any back with a public source to link.
- [ ] Draft label ("Researcher, engineer, teacher") and two-line bio.
- [ ] Built list (HarnessGateway, TinyClaw, nanollama): confirm these are the right three.
- [ ] Services name shown as "O'Dovey".
- [ ] HarnessGateway links point at GitHub until it has a working site.

## Needed from Chase

- [ ] Substack address: the site uses `cdovey.substack.com`. Your Substack profile is already `@chasedovey`; consider changing the publication address to match, then update `substack` in `src/site.ts`.
- [ ] X, YouTube, Hugging Face and Google Scholar links (`links`)
- [ ] Headshot (`headshot`)
- [ ] Résumé PDF (`resume`)
- [ ] Which cdovey.dev posts to bring over, if any

## Stubs to replace as the work lands

- [ ] Written: first preprint
- [ ] Written: first book
- [ ] Spoken: first talk
- [ ] Spoken: YouTube channel and videos

## Before launch on chasedovey.com

- [ ] Delete `src/content/writing/sample-post.md`
- [ ] Publish at least one real post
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
