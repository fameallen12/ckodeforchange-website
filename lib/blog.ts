import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

export type ProjectStatus = "completed" | "ongoing" | "upcoming";

export type Post = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  status: ProjectStatus;
  summary: string;
  location?: string;
  cover?: string;
  draft: boolean;
  html: string;
};

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

// Drafts show up while you run `npm run dev`, but never on the live site.
const showDrafts = process.env.NODE_ENV === "development";

function readPost(file: string): Post {
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? "");
  return {
    slug: file.replace(/\.md$/, ""),
    title: String(data.title ?? "Untitled"),
    date,
    status: (["completed", "ongoing", "upcoming"].includes(data.status) ? data.status : "completed") as ProjectStatus,
    summary: String(data.summary ?? ""),
    location: data.location ? String(data.location) : undefined,
    cover: data.cover ? String(data.cover) : undefined,
    draft: data.draft === true,
    html: marked.parse(content, { async: false }) as string,
  };
}

export function getAllPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(readPost)
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export const statusLabel: Record<ProjectStatus, string> = {
  ongoing: "Ongoing",
  upcoming: "Upcoming",
  completed: "Completed",
};

export function formatDate(date: string) {
  const d = new Date(date + "T00:00:00");
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
