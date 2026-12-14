# To do

All site content is in `src/site.ts`. Placeholders show on the site with a dashed "placeholder" tag.

## Facts to confirm

- [ ] Figures removed as unverifiable (minutes viewed, project and lab counts, line counts). Add any back with a public source to link.
- [ ] Draft label ("Researcher, engineer, teacher") and two-line bio.
- [ ] HarnessGateway's start year (2026) is a guess.
- [ ] CBTS line says "Built and led professional services"; confirm that wording is accurate.
- [ ] Update the résumé PDF, LinkedIn and cdovey.dev to match the titles and lines now on the site.
- [ ] Featured works: the six in `featured` are draft picks. Replace with your own.
- [ ] Services name shown as "O'Dovey".
- [ ] HarnessGateway links point at GitHub until it has a working site.

## Needed from Chase

- [ ] Substack address: the site uses `cdovey.substack.com`. Your Substack profile is already `@chasedovey`; consider changing the publication address to match, then update `substack` in `src/site.ts`.
- [ ] YouTube and Google Scholar links (`links`)
- [ ] Headshot (`headshot`)
- [ ] Résumé PDF (`resume`)
- [ ] Import the 19 cdovey.dev essays into Substack with their original dates, then update their links in `works`.
- [ ] Articles are not automatic: Substack refuses requests from GitHub's build servers. Add one line to `works` per new article (see WORKS.md).
- [ ] Tag repos on GitHub with `showcase` (and `featured`), and give each a description. Then delete the hand-added Repo lines from `works`.
- [ ] YouTube channel ID and podcast feed address (`sources`).

## Stubs to replace as the work lands

- [ ] Paper: first preprint
- [ ] Book: first book
- [ ] Audio: first episode
- [ ] Video: YouTube channel

## Before launch on chasedovey.com

- [ ] Finish the Substack import, so nothing links to cdovey.dev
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
