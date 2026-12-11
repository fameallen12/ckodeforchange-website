import type { Metadata } from "next";
import { ButtonLink, Container, PageHero } from "@/components/ui";
import FaqList from "@/components/FaqList";

export const metadata: Metadata = { title: "FAQ" };

export default function Faq() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title={
          <>
            Questions, <span className="mark">answered</span>
          </>
        }
        intro="Everything you need to know about our programs, who they're for and how to get involved."
      />
      <section className="py-20">
        <Container className="max-w-3xl">
          <FaqList />
          <div className="mt-12 text-center">
            <p className="text-muted">Didn't find your answer?</p>
            <div className="mt-4">
              <ButtonLink href="/contact">Ask us directly</ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
