// ─────────────────────────────────────────────────────────────
//  GALLERY PHOTOS
//
//  To add a photo:
//    1. Put the image file in  public/gallery/   (e.g. public/gallery/kpando-class-1.jpg)
//    2. Add an entry below with the same file name.
//
//  src      – "/gallery/<file name>"
//  alt      – a short description of what's in the photo (for screen readers)
//  caption  – optional text shown under the photo
//  project  – optional: the blog post's file name (without .md) this photo belongs to.
//             The photo then also appears at the bottom of that blog post.
//  draft    – true = only visible while running `npm run dev`, never on the live site.
//
//  Newest photos at the top. Delete the two example entries once you add real ones.
// ─────────────────────────────────────────────────────────────

export type Photo = {
  src: string;
  alt: string;
  caption?: string;
  project?: string;
  draft?: boolean;
};

const photos: Photo[] = [
  {
    src: "/img/desk.webp",
    alt: "Example photo",
    caption: "Example photo. Replace with a real one from a project.",
    project: "example-project",
    draft: true,
  },
  {
    src: "/img/laptop.webp",
    alt: "Example photo",
    caption: "Example photo. Replace with a real one from a project.",
    project: "example-project",
    draft: true,
  },
];

const showDrafts = process.env.NODE_ENV === "development";

export const gallery = photos.filter((p) => showDrafts || !p.draft);
