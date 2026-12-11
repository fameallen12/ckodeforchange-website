---
# ───────────────────────────────────────────────────────────────
#  EXAMPLE POST — copy this file to start a new blog post.
#  The file name becomes the web address: my-project.md → /blog/my-project
#
#  title     – the post's headline
#  date      – YYYY-MM-DD (when it happened, or when it starts if upcoming)
#  status    – completed | ongoing | upcoming
#  location  – optional, e.g. "Kpando, Volta Region"
#  summary   – one or two sentences shown on the blog list
#  cover     – optional image, e.g. /gallery/kpando-class-1.jpg
#  draft     – true = only visible while running `npm run dev`
#              Delete this line (or set false) to publish.
# ───────────────────────────────────────────────────────────────
title: "Example project: how to write a post"
date: 2026-12-01
status: ongoing
location: "Your community, Region"
summary: "This is a sample post showing how blog posts work. It only appears while you run the site on your computer."
cover: /img/desk.webp
draft: true
---

Write the story of the project here in plain text. Leave a blank line between paragraphs.

## Use headings like this

You can use **bold**, *italics* and [links](https://example.com).

- Bullet points
- work like this

Things worth covering in a project post:

1. **The community** and why you went there
2. **What you taught** and who took part
3. **What learners built** or achieved
4. **What's next**, or how people can help

Photos in `content/gallery.ts` that have `project: "example-project"` appear automatically at the bottom of this post.
