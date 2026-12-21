import type { Metadata } from "next";
import { ButtonLink, Container, PageHero } from "@/components/ui";
import { PostCard } from "@/components/Blog";
import { getPublishedPosts, type ProjectStatus } from "@/lib/blog";

export const metadata: Metadata = { title: "Blog" };

export const revalidate = 60;

const groups: { status: ProjectStatus; title: string; intro: string }[] = [
  { status: "ongoing", title: "Happening now", intro: "Projects we're running at the moment." },
  { status: "upcoming", title: "Coming up", intro: "Where we're headed next, and how you can get involved." },
  { status: "completed", title: "Completed projects", intro: "What we've done so far, and what came of it." },
];

export default async function Blog() {
  const posts = await getPublishedPosts();

  return (
    <>
      <PageHero
        eyebrow="Blog"
        title={
          <>
            Our projects, <span className="mark">past and future</span>
          </>
        }
        intro="Stories from the communities we've worked in: what we taught, what learners built, and where we're going next."
      />

      <section className="py-16 md:py-20">
        <Container className="space-y-20">
          {posts.length === 0 && (
            <div className="rounded-3xl border border-dashed border-line p-12 text-center">
              <p className="font-display text-2xl font-bold">Stories coming soon</p>
              <p className="mx-auto mt-2 max-w-md text-muted">
                We're writing up our projects. In the meantime, join our community to hear what we're up to.
              </p>
              <div className="mt-6">
                <ButtonLink href="/contact">Get in touch</ButtonLink>
              </div>
            </div>
          )}

          {groups.map((g) => {
            const list = posts.filter((p) => p.status === g.status);
            if (list.length === 0) return null;
            return (
              <div key={g.status}>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold md:text-4xl">{g.title}</h2>
                  <p className="mt-2 text-muted">{g.intro}</p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((p) => (
                    <PostCard key={p.id} post={p} />
                  ))}
                </div>
              </div>
            );
          })}
        </Container>
      </section>
    </>
  );
}
