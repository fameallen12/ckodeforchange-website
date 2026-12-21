import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ButtonLink, Container } from "@/components/ui";
import { PostMeta, StatusBadge } from "@/components/Blog";
import PhotoGrid from "@/components/PhotoGrid";
import { getPhotos, getPublishedPost, getPublishedPosts, renderMarkdown } from "@/lib/blog";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  const photos = await getPhotos(post.id);

  return (
    <article className="pb-20">
      <Container className="max-w-3xl pt-10 md:pt-14">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline">
          <ArrowLeft size={16} /> All posts
        </Link>
        <div className="mt-8 flex flex-wrap gap-2">
          <StatusBadge status={post.status} />
        </div>
        <h1 className="mt-5 text-4xl font-bold leading-[1.08] md:text-5xl">{post.title}</h1>
        {post.summary && <p className="mt-5 text-xl leading-relaxed text-muted">{post.summary}</p>}
        <div className="mt-6 border-b border-line pb-8">
          <PostMeta post={post} />
        </div>
      </Container>

      {post.cover_url && (
        <Container className="mt-10 max-w-5xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.cover_url} alt="" className="max-h-[560px] w-full rounded-[2rem] object-cover" />
        </Container>
      )}

      <Container className="mt-12 max-w-3xl">
        <div
          className="post-body"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }}
        />
      </Container>

      {photos.length > 0 && (
        <Container className="mt-16 max-w-5xl">
          <h2 className="mb-6 text-2xl font-bold">Photos from this project</h2>
          <PhotoGrid photos={photos} />
        </Container>
      )}

      <Container className="mt-20 max-w-3xl">
        <div className="flex flex-col items-start gap-5 rounded-3xl bg-sun-soft p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-2xl font-bold">Want to support projects like this?</p>
            <p className="mt-1 text-muted">Volunteer, mentor, or partner with us.</p>
          </div>
          <ButtonLink href="/contact">Get in touch</ButtonLink>
        </div>
      </Container>
    </article>
  );
}
