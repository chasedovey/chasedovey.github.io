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

## Draft essay: "Every Agent Is Five Functions"

In `src/content/writing/every-agent-is-five-functions.md`, marked `draft: true`, so it is not on the site. Preview drafts locally with `SHOW_DRAFTS=1 npm run build`.

- [ ] Replace the five career examples with your real details: tickets and alerts (input handling), gathering facts before acting on a ticket (context assembly), scripted rules and autoscaling (decision making), shell commands and applying declared infrastructure (output handling), scheduled jobs and the orchestrator's reconciliation loop (control flow).
- [ ] Confirm the line between decision making and control flow reads the way you mean it.
- [ ] Confirm the plant example and the note that "decision making" claims nothing about awareness.
- [ ] Confirm the account of earlier work: cybernetics, the textbook agent types, sense-plan-act, observe-orient-decide-act, and CoALA.
- [ ] Decide whether to link the nineteen-harness deconstruction, which uses "model interface" where the essay says "decision making".
- [ ] After approval: remove `draft: true`, set the date, and bring the existing "Harness Engineering" article and the notebook in line with the five names.

## Article review: for Chase to confirm

All 24 articles were edited for accuracy, brevity and fit. These are the changes that go beyond a correction and need your say.

Changes to what you say you did
- [ ] Sandboxing: you wrote that you deny `ptrace`, `mount`, `keyctl` and the BPF syscalls. Docker's default profile already blocks three of those, so the text now keeps `ptrace` only. If your profile denies more, list it.
- [ ] Inference engines: the float16 overflow is now described as something you saw on MPS and not on CUDA. Confirm you tested on CUDA.
- [ ] Life of a Token: the layer ranges for what each layer contributes come from your own tracing and are kept, marked approximate.

New text that was not yours
- [ ] Attention: a new paragraph on Luong attention, and one sentence in the lookup analogy.
- [ ] Prompt injection: a sentence crediting Simon Willison with the term (September 2022).
- [ ] Detecting prompt injection: a worked base-rate example.
- [ ] Deep networks: two sentences on seed sensitivity (the 2-2-1 network failed on 17 of 30 seeds), and a mention of Linnainmaa (1970).
- [ ] Transformer: a few added facts (base model sizes, which models use learned positions, the Kaplan and Chinchilla scaling advice).
- [ ] Building Effective Agents: two points from the essay that you had not included.
- [ ] Evaluation harnesses: checking the test file is unchanged, and gating on a drop beyond run-to-run noise.
- [ ] Perceptron: a sentence on Rosenblatt's "back-propagating error correction procedure", which could not be confirmed.

Code that was changed
- [ ] Foundation models: the RLHF and PPO snippet was rewritten, and the fine-tuning loss now shifts labels by one position.
- [ ] MCP: the TypeScript now compiles under strict mode and sets `isError`; setup steps were added.
- [ ] Agent loop: an iterations counter was added, the stop message is now printed, and `grep` options were reordered. "200 lines" became "about 300", since the code is 299.
- [ ] Agent platform: the retry loop now increments its counter.
- [ ] Azure Container Registry: the image path in `az acr run` and the Flask host and port were fixed, so screenshot 4 no longer matches the code.
- [ ] AKS: both Terraform outputs are now marked sensitive.
- [ ] Prompt injection: the wrapper now strips the closing marker from untrusted content.

Opinions and estimates
- [ ] Opinions now marked as yours: attention as "the most important architectural idea", and "most production agents should be workflows".
- [ ] Foundation models: the timeline and cost figures are unsourced and are labelled as your rough estimates. Confirm or cut.
- [ ] Removed as unsourced: "the majority of attacks are low-effort", "a 7B model on curated data beats a 70B model on noisy data", and perplexity of 5 to 8.

Other
- [ ] Title changed: "Introducing DeepSeekR1" is now "Introducing DeepSeek-R1".
- [ ] DeepSeek article: its three images are DeepSeek's own or other published figures, kept with attribution. Confirm you are happy to reuse them.
- [ ] Figures in the five neural network articles were drawn for a dark site and still have dark backgrounds.
- [ ] Possible gap, left alone: the sandboxing threat table lists secrets in environment variables but no control addresses it. In detecting prompt injection, `injection_score` fails on an empty exemplar list.

## Needed from Chase

- [ ] Substack address: the site uses `cdovey.substack.com`. Your Substack profile is already `@chasedovey`; consider changing the publication address to match, then update `substack` in `src/site.ts`.
- [ ] YouTube and Google Scholar links (`links`)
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
