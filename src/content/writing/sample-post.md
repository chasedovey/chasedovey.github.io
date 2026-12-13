---
title: 'Sample post (placeholder)'
description: 'A stand-in so the post layout can be reviewed. Delete it before launch.'
date: 2026-12-13
---

This post exists only so you can see how writing looks on the site. Delete
`src/content/writing/sample-post.md` before launch.

## How posts work

Each post is one Markdown file in `src/content/writing/`. The file name becomes
the URL, so `agent-memory.md` is published at `/writing/agent-memory/`.

A post needs a title, a one-sentence description and a date at the top. Add
`draft: true` to keep it out of the published site.

## What the formatting looks like

Body text is set for reading, with a narrow column and generous line height.
Links look [like this](https://chasedovey.com), and inline code looks like `this`.

> Quotes are set off with a rule on the left.

```python
def loop(model, tools, goal):
    while not done(goal):
        act(model.decide(goal, tools))
```

- Lists are supported.
- So are numbered lists and tables.
