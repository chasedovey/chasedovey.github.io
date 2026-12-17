# Works: where they are published and how they reach the site

Articles are published on this site first. Every other type is hosted on the platform built for it, and the site lists everything in one place. Substack, X and LinkedIn are delivery channels: each article is sent through them with a link back here.

## The six types

| Medium | Type | What it covers | Published on |
|---|---|---|---|
| Written | Paper | Research papers and preprints | arXiv |
| Written | Book | Open or published books | Its own site, or the publisher |
| Written | Article | Essays and blog posts | **This site**, at `/writing/` |
| Spoken | Audio | Podcast episodes | A podcast host |
| Spoken | Video | Talks, lectures and video courses | YouTube |
| Built | Repo | Code, tools, products, text courses, models and datasets | GitHub, or Hugging Face |

## How each type reaches the site

| Type | The site reads | Appears |
|---|---|---|
| Article | The Markdown files in `src/content/writing/` | Automatically |
| Video | The YouTube channel feed | Automatically, once the channel ID is set |
| Audio | The podcast feed | Automatically, once the feed address is set |
| Repo | GitHub repos tagged `showcase`; public Hugging Face models, datasets and spaces | Automatically |
| Paper | The `works` list in `src/site.ts` | When you add a line |
| Book | The `works` list in `src/site.ts` | When you add a line |

### Publishing an article

To start a new essay, copy [`templates/essay.md`](templates/essay.md). It lays out the standard format: introduction, body, an optional counterargument, and conclusion.

1. Add a Markdown file to `src/content/writing/`. The file name becomes the address: `five-primitives.md` is published at `/writing/five-primitives/`.
2. Start it with a title, a one-sentence description and a date. The description is shown under the title, on the Writing page, in search results and in link previews. Write it as a plain statement of what the piece is, not as a pitch:

   ```md
   ---
   title: "The Five Primitives of an Agent Harness"
   description: "One sentence that says what the article covers."
   date: 2027-01-15
   ---
   ```

3. Push. The article is live about a minute later, and it appears in Works, on the Writing page and in the feed at `/rss.xml`.
4. Send it out: paste it into Substack with a first line linking to the original, then post the link on X and LinkedIn.

To set the picture shown when an article is shared, add `image: /writing/<name>/share.png` to its settings and put the file under `public/`. Add `draft: true` to keep an article off the site. To preview drafts on your own machine, build with `SHOW_DRAFTS=1 npm run build`. Code blocks are highlighted, and a code block marked `mermaid` is drawn as a diagram.

Articles on sites that own the text, such as the Pluralsight blog, stay there and are linked from the `works` list.

Anything published on someone else's platform (a guest podcast, a talk on an event's channel, an article on another site) is also added by hand to the `works` list.

The site rebuilds on every push and once a day at about 10:23 UTC, so a new work appears within a day. To update it sooner, open the repo's Actions tab, choose "Deploy to GitHub Pages", and press "Run workflow".

## Featuring a work

Featured works show as cards at the top of the Works section.

| To feature | Do this |
|---|---|
| A repo | Add the topic `featured` to it on GitHub (as well as `showcase`) |
| An article | Add its address, such as `/writing/anatomy-of-an-agent-loop/`, to the `featured` list in `src/site.ts` |
| Anything else | Add its link to the same list |

The order of the `featured` list is the order of the cards. Four to six works best.

## Showing and hiding

| To | Do this |
|---|---|
| Show a repo | Add the topic `showcase` to it on GitHub, and give it a description |
| Hide something a feed brought in | Add its link to the `hidden` list in `src/site.ts` |
| Change a work's one-line description | Add an entry for it in `works` with the same link and your own `text` |

## Settings

All of these are in `sources` in `src/site.ts`.

| Setting | Meaning |
|---|---|
| `youtubeChannelId` | The YouTube channel ID, which starts with `UC` |
| `podcastFeed` | The podcast's RSS feed address |
| `githubOwners` | The GitHub accounts and organizations to search |
| `githubShowTopic`, `githubFeatureTopic` | The topic names that list and feature a repo |
| `huggingFaceAuthors` | The Hugging Face accounts and organizations to list |

## If a platform is down

Each build saves what it fetched to `src/data/works-cache.json`. If a platform cannot be reached, the build uses the saved copy for that platform, so the page never loses a section. The build log says which sources were live and which used the saved copy.

## Good to know

- GitHub pauses scheduled runs in a repo that has had no activity for 60 days. Any push, or pressing "Run workflow", starts them again.
- A work that appears both in a feed and in the `works` list is shown once.
