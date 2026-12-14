# To do

All site content is in `src/site.ts`. Placeholders show on the site with a dashed "placeholder" tag.

## Facts to confirm

- [ ] Figures removed as unverifiable (minutes viewed, project and lab counts, line counts). Add any back with a public source to link.
- [ ] HarnessGateway's start year (2026) is a guess.
- [ ] Résumé at `/resume/`: the summary is a draft, and certifications and skills are copied from the previous résumé. After any change to it, run `npm run resume` to regenerate the PDF.
- [ ] CBTS line says "Built and led professional services"; confirm that wording is accurate.
- [ ] Update LinkedIn to match the titles and lines now on the site.
- [ ] Featured works: the six in `featured` are draft picks. Replace with your own.
- [ ] Services name shown as "O'Dovey".
- [ ] HarnessGateway links point at GitHub until it has a working site.

## Needed from Chase

- [ ] Substack address: the site uses `cdovey.substack.com`. Your Substack profile is already `@chasedovey`; consider changing the publication address to match, then update `substack` in `src/site.ts`.
- [ ] YouTube and Google Scholar links (`links`)
- [ ] Review the 24 imported articles. Five were left out as drafts or announcements: see the list below.
- [ ] The three articles imported from Medium include images from the original posts; check you have the right to reuse each one.
- [ ] Tag repos on GitHub with `showcase` (and `featured`), and give each a description. Then delete the hand-added Repo lines from `works`.
- [ ] YouTube channel ID and podcast feed address (`sources`).

## Stubs to replace as the work lands

- [ ] Paper: first preprint
- [ ] Book: first book
- [ ] Audio: first episode
- [ ] Video: YouTube channel

## Before launch on chasedovey.com

- [ ] Add `public/CNAME` containing `chasedovey.com`
- [ ] Set the custom domain in the repo's Pages settings and verify the domain on the GitHub account
- [ ] Add GitHub's A records and the `www` CNAME at Namecheap
- [ ] Turn on "Enforce HTTPS" once the certificate is issued
- [ ] Subscribe through the dialog with a real address, then send a test post through Substack

## After launch

- [ ] Redirect cdovey.dev: each `/blog/<name>/` address goes to `/writing/<name>/` here (the names match)
- [ ] Take down the Medium posts and the odovey.com and lab blogs once this site is live, so there is one copy of each article
- [ ] Update every profile link to `https://chasedovey.com`

## Maintenance

- [ ] Update the action versions in `.github/workflows/deploy.yml` (Node 20 deprecation warning)

## Not imported

Left out on purpose. Say if any should come over.

- Drafts on cdovey.dev: "From Neurons to Transformers", "Red-Teaming Agentic Systems"
- Drafts on the O'Dovey blog: the seven-part GenAI Adoption Framework series
- Announcements: "Hello World", "Welcome to the O'Dovey AI Blog", "Welcome to Average Joes Lab"
- Seven Pluralsight articles: linked from Works, since Pluralsight owns the text
