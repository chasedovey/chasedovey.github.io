# Works: where they are published and how they reach the site

The site does not host works. Each type is published on the platform built for it, and the site lists everything in one place.

## The six types

| Medium | Type | What it covers | Published on |
|---|---|---|---|
| Written | Paper | Research papers and preprints | arXiv |
| Written | Book | Open or published books | Its own site, or the publisher |
| Written | Article | Essays and blog posts | Substack |
| Spoken | Audio | Podcast episodes | A podcast host |
| Spoken | Video | Talks, lectures and video courses | YouTube |
| Built | Repo | Code, tools, products, text courses, models and datasets | GitHub, or Hugging Face |

## How each type reaches the site

| Type | The site reads | Appears |
|---|---|---|
| Article | The `works` list in `src/site.ts` | When you add a line (see below) |
| Video | The YouTube channel feed | Automatically, once the channel ID is set |
| Audio | The podcast feed | Automatically, once the feed address is set |
| Repo | GitHub repos tagged `showcase`; public Hugging Face models, datasets and spaces | Automatically |
| Paper | The `works` list in `src/site.ts` | When you add a line |
| Book | The `works` list in `src/site.ts` | When you add a line |

### Why articles are added by hand

The build does ask Substack for your feed, but Substack refuses requests that come from GitHub's build servers, so that source never succeeds there. Until that changes, add one line per article to the `works` list:

```ts
{ type: 'Article', date: '2027-01-15', title: 'The title', href: 'https://cdovey.substack.com/p/the-post' },
```

If Substack ever allows the request, articles will start appearing on their own and the hand-added lines are merged with them, so nothing shows twice.

Anything published on someone else's platform (a guest podcast, a talk on an event's channel, an article on another site) is also added by hand to the `works` list.

The site rebuilds on every push and once a day at about 10:23 UTC, so a new work appears within a day. To update it sooner, open the repo's Actions tab, choose "Deploy to GitHub Pages", and press "Run workflow".

## Featuring a work

Featured works show as cards at the top of the Works section.

| To feature | Do this |
|---|---|
| A repo | Add the topic `featured` to it on GitHub (as well as `showcase`) |
| Anything else | Add its link to the `featured` list in `src/site.ts` |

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
| `substackFeed` | The Substack feed address |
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
