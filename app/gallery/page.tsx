import type { Metadata } from "next";
import { ButtonLink, Container, PageHero } from "@/components/ui";
import PhotoGrid from "@/components/PhotoGrid";
import { getPhotos } from "@/lib/blog";

export const metadata: Metadata = { title: "Gallery" };

// Re-check the database for new photos at most once a minute (the dashboard also refreshes it instantly).
export const revalidate = 60;

export default async function Gallery() {
  const gallery = await getPhotos();

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title={
          <>
            Moments from our <span className="mark">projects</span>
          </>
        }
        intro="Classrooms, workshops and the learners who make it all worthwhile. Tap any photo to see it full size."
      />
      <section className="py-16 md:py-20">
        <Container>
          {gallery.length > 0 ? (
            <PhotoGrid photos={gallery} />
          ) : (
            <div className="rounded-3xl border border-dashed border-line p-12 text-center">
              <p className="font-display text-2xl font-bold">Photos coming soon</p>
              <p className="mx-auto mt-2 max-w-md text-muted">
                We're gathering pictures from our projects. Check back shortly, or read about our work on the blog.
              </p>
              <div className="mt-6">
                <ButtonLink href="/blog">Read the blog</ButtonLink>
              </div>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
