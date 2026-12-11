import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { Container, PageHero } from "@/components/ui";
import { ContactForm } from "@/components/Forms";
import { site, socials } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Got any <span className="mark">questions?</span>
          </>
        }
        intro="Our team is always here to help. Send us a message and we'll get back to you shortly."
      />
      <section className="py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl border border-line bg-card p-7 md:p-10">
            <ContactForm />
          </div>
          <aside className="space-y-5">
            <div className="rounded-3xl bg-brand p-7 text-white">
              <Mail size={22} />
              <p className="mt-4 font-display text-xl font-bold">Email us</p>
              <a href={`mailto:${site.email}`} className="mt-1 block break-all text-white/85 hover:text-white">
                {site.email}
              </a>
            </div>
            <div className="rounded-3xl border border-line bg-card p-7">
              <MessageCircle size={22} className="text-link" />
              <p className="mt-4 font-display text-xl font-bold">Join the conversation</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-brand hover:text-link"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
            <p className="px-2 text-[15px] text-muted">
              Looking for quick answers? Check the{" "}
              <Link href="/faq" className="font-semibold text-link hover:underline">
                FAQ
              </Link>
              .
            </p>
          </aside>
        </Container>
      </section>
    </>
  );
}
