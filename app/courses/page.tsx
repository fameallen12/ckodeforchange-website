import type { Metadata } from "next";
import { CourseCard, CourseRow } from "@/components/Courses";
import { SmsAlertsForm } from "@/components/CourseForms";
import { Container, Eyebrow, PageHero } from "@/components/ui";
import { getPublicCourses, groupCourses } from "@/lib/courses";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Courses",
  description: "Free courses and workshops from CKODE FOR CHANGE. Find one near you and apply.",
};

export default async function CoursesPage() {
  const { open, soon, past } = groupCourses(await getPublicCourses());

  return (
    <>
      <PageHero
        eyebrow="Courses & workshops"
        title={
          <>
            Learn a real skill, in a real class, <span className="mark">near you</span>
          </>
        }
        intro="Every course is free. Pick one that's open and tell us why you want to join. Our team reviews every application, and if you're accepted we'll send you the venue and start time by SMS or WhatsApp."
      />

      <section className="py-16 md:py-20">
        <Container>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="text-3xl font-bold">Open for applications</h2>
            {open.length > 0 && <p className="text-muted">Apply before the deadline</p>}
          </div>
          {open.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {open.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-line px-6 py-12 text-center">
              <p className="font-display text-xl font-bold">No courses are open right now</p>
              <p className="mx-auto mt-2 max-w-md text-muted">
                New courses are posted here regularly. Leave your number below and we&apos;ll text you when one opens.
              </p>
            </div>
          )}
        </Container>
      </section>

      {soon.length > 0 && (
        <section className="pb-16 md:pb-20">
          <Container>
            <h2 className="text-3xl font-bold">Coming soon</h2>
            <ul className="mt-8 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
              {soon.map((c) => (
                <CourseRow key={c.id} course={c} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      {past.length > 0 && (
        <section className="pb-16 md:pb-20">
          <Container>
            <h2 className="text-3xl font-bold">Past courses</h2>
            <ul className="mt-8 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
              {past.map((c) => (
                <CourseRow key={c.id} course={c} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section id="alerts" className="scroll-mt-20 bg-brand py-16 text-white md:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Eyebrow light>SMS alerts</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">Don&apos;t miss the next course</h2>
            <p className="mt-3 text-lg text-white/80">
              Leave your number and we&apos;ll send you an SMS when a new course opens.
            </p>
          </div>
          <SmsAlertsForm />
        </Container>
      </section>
    </>
  );
}
