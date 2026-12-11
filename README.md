# CKODE FOR CHANGE — website

Built with Next.js and Tailwind CSS.

## Run it on your computer

You need Node.js 20 or newer (https://nodejs.org).

```bash
npm install      # first time only
npm run dev      # then open http://localhost:3000
```

The page reloads automatically when you save a file.

## Where to edit things

| What | File |
| --- | --- |
| All text: programs, team, FAQ, stats, social links, email | `lib/site.ts` |
| Home page layout | `app/page.tsx` |
| Other pages | `app/about`, `app/programs`, `app/faq`, `app/contact`, `app/register` |
| Navigation and footer | `components/Header.tsx`, `components/Footer.tsx` |
| Colours and fonts | `app/globals.css` |
| Images | `public/` (team photos in `public/team/`) |
| Blog posts | `content/blog/` (one `.md` file per post) |
| Gallery photos | `content/gallery.ts` + image files in `public/gallery/` |

## Adding a blog post

1. Copy `content/blog/example-project.md` and rename it, e.g. `kpando-coding-camp.md`.
   The file name becomes the address: `/blog/kpando-coding-camp`.
2. Fill in the settings at the top: `title`, `date`, `status` (`completed`, `ongoing` or `upcoming`),
   `location`, `summary` and an optional `cover` photo.
3. Write the story below the `---` line. Blank lines separate paragraphs, `## ` starts a heading,
   `**bold**` makes bold text.
4. Remove the `draft: true` line to publish it. Drafts only show while you run `npm run dev`.

The blog page groups posts into **Happening now**, **Coming up** and **Completed**, and the three
newest posts also appear on the home page.

## Adding gallery photos

1. Put the photo in `public/gallery/`. Use a JPG under about 500 KB; resize big phone photos first.
2. Add an entry at the top of the list in `content/gallery.ts`:
   ```ts
   { src: "/gallery/kpando-class-1.jpg", alt: "Students at their first coding class", caption: "Kpando, March 2026", project: "kpando-coding-camp" },
   ```
   `project` is optional. Set it to a blog post's file name to also show the photo at the bottom of that post.
3. Delete the two example entries (marked `draft: true`) once you have real photos.

## Dark mode

The moon/sun button in the header switches themes. The site opens in light mode by default and
remembers a visitor's choice if they switch to dark. All theme colours are in `app/globals.css`.

## Forms

The contact, register and newsletter forms send entries to `ckodeforchange@gmail.com` through FormSubmit.
The very first submission sends an activation email to that inbox. Open it and click **Activate** once.

## Deploy on Vercel

Push this folder to GitHub, then on Vercel: **Add New → Project → import the repo**.
Vercel detects Next.js automatically; no settings needed. If the repo also contains the old HTML site,
set **Root Directory** to `ckode-next`.
