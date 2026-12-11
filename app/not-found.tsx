import { ButtonLink, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="py-28">
      <Container className="text-center">
        <p className="font-display text-8xl font-bold text-link">404</p>
        <h1 className="mt-4 text-3xl font-bold">This page doesn't exist</h1>
        <p className="mt-3 text-muted">It may have moved when we rebuilt the site.</p>
        <div className="mt-8">
          <ButtonLink href="/">Back to home</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
