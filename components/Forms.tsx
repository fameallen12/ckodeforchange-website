"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { programs, site } from "@/lib/site";
import { getBrowserClient } from "@/lib/supabase/browser";
import { supabaseConfigured } from "@/lib/supabase/env";

type Status = "idle" | "sending" | "sent" | "error";

export type SubmissionType = "registration" | "mentor" | "contact" | "newsletter" | "volunteer";

// Saves each form entry to the admin dashboard (Supabase) and emails it to the
// Ckode For Change inbox (FormSubmit) at the same time. It counts as sent if either works.
function useSubmit(type: SubmissionType, subject: string) {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");

    // Fields with several ticked boxes (same name) are joined into one line
    const data: Record<string, string> = {};
    new FormData(form).forEach((value, key) => {
      const v = String(value).trim();
      data[key] = data[key] ? `${data[key]}, ${v}` : v;
    });

    const saveToDashboard = async () => {
      if (!supabaseConfigured) throw new Error("Supabase not configured");
      const { name, email, phone, ...rest } = data;
      const { error } = await getBrowserClient()
        .from("submissions")
        .insert({ type, name: name || null, email: email || null, phone: phone || null, data: rest });
      if (error) throw error;
    };

    const sendEmail = async () => {
      const res = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _subject: subject, _template: "table", _captcha: "false" }),
      });
      if (!res.ok) throw new Error(String(res.status));
    };

    const results = await Promise.allSettled([saveToDashboard(), sendEmail()]);
    results.forEach((r) => r.status === "rejected" && console.warn("Form delivery issue:", r.reason));

    if (results.some((r) => r.status === "fulfilled")) {
      form.reset();
      setStatus("sent");
    } else {
      setStatus("error");
    }
  }

  return { status, onSubmit };
}

const field =
  "w-full rounded-xl border border-line bg-card px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
const label = "mb-1.5 block text-sm font-medium text-ink";

function SubmitButton({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={status === "sending"}
      className="w-full rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
    >
      {status === "sending" ? "Sending…" : children}
    </button>
  );
}

function ErrorNote() {
  return (
    <p className="text-sm text-red-700" role="alert">
      Something went wrong sending your message. Please try again, or email us at{" "}
      <a className="underline" href={`mailto:${site.email}`}>
        {site.email}
      </a>
      .
    </p>
  );
}

function Success({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-brand/20 bg-brand-soft p-8 text-center" role="status">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand text-white">
        <Check size={24} />
      </span>
      <p className="mt-4 font-display text-2xl font-bold">{title}</p>
      <p className="mt-2 text-muted">{body}</p>
    </div>
  );
}

export function ContactForm() {
  const { status, onSubmit } = useSubmit("contact", "New message from the Ckode For Change website");
  if (status === "sent")
    return <Success title="Message sent" body="Thanks for reaching out. We'll get back to you shortly." />;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className={label}>Name</label>
          <input id="c-name" name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="c-email" className={label}>Email</label>
          <input id="c-email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="c-msg" className={label}>Message</label>
        <textarea id="c-msg" name="message" rows={6} required className={field} />
      </div>
      {status === "error" && <ErrorNote />}
      <SubmitButton status={status}>Send message</SubmitButton>
    </form>
  );
}

export function NewsletterForm() {
  const { status, onSubmit } = useSubmit("newsletter", "New newsletter subscriber — Ckode For Change website");
  if (status === "sent")
    return <p className="font-medium text-sun" role="status">You're subscribed. Thanks for joining us!</p>;

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
      <label htmlFor="n-email" className="sr-only">Email address</label>
      <input
        id="n-email"
        name="email"
        type="email"
        required
        placeholder="Your email address"
        className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-white placeholder:text-white/50 outline-none focus:border-sun"
      />
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-sun px-6 py-3 font-semibold text-night transition-colors hover:bg-[#e8952a] disabled:opacity-60"
      >
        {status === "sending" ? "Subscribing…" : "Subscribe"}
      </button>
      {status === "error" && <p className="text-sm text-red-300">Couldn't subscribe — please try again.</p>}
    </form>
  );
}

export function MentorForm() {
  const { status, onSubmit } = useSubmit("mentor", "New mentor application — Ckode For Change website");
  if (status === "sent")
    return (
      <Success
        title="Application received!"
        body="Thank you for offering your time and skills. Our team will review your application and get in touch about next steps."
      />
    );

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <fieldset className="space-y-4">
        <legend className="mb-3 font-display text-lg font-bold">About you</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="m-name" className={label}>Full name</label>
            <input id="m-name" name="name" required autoComplete="name" className={field} />
          </div>
          <div>
            <label htmlFor="m-email" className={label}>Email</label>
            <input id="m-email" name="email" type="email" required autoComplete="email" className={field} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="m-phone" className={label}>Phone / WhatsApp</label>
            <input id="m-phone" name="phone" type="tel" required autoComplete="tel" className={field} />
          </div>
          <div>
            <label htmlFor="m-location" className={label}>City / town</label>
            <input id="m-location" name="location" required className={field} />
          </div>
        </div>
        <div>
          <label htmlFor="m-role" className={label}>What do you do now?</label>
          <input
            id="m-role"
            name="current_role"
            required
            placeholder="e.g. Software developer at …, final-year CS student, graphic designer"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="m-links" className={label}>
            LinkedIn, GitHub or portfolio <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="m-links" name="links" type="url" placeholder="https://" className={field} />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 font-display text-lg font-bold">How you'd like to help</legend>
        <div>
          <p className={label}>Which areas could you mentor in? Tick all that apply.</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {[...programs.map((p) => p.title), "Career guidance", "Something else"].map((t) => (
              <label
                key={t}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-[15px] transition has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
              >
                <input type="checkbox" name="areas" value={t} className="size-4 accent-[#087095]" />
                {t}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="m-exp" className={label}>Experience in this area</label>
            <select id="m-exp" name="experience" required defaultValue="" className={field}>
              <option value="" disabled>Select…</option>
              <option>Still studying it</option>
              <option>Less than 2 years</option>
              <option>2–5 years</option>
              <option>More than 5 years</option>
            </select>
          </div>
          <div>
            <label htmlFor="m-time" className={label}>Time you can give</label>
            <select id="m-time" name="availability" required defaultValue="" className={field}>
              <option value="" disabled>Select…</option>
              <option>1–2 hours a week</option>
              <option>3–5 hours a week</option>
              <option>More than 5 hours a week</option>
              <option>Occasional workshops only</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="m-format" className={label}>How would you mentor?</label>
          <select id="m-format" name="format" defaultValue="Either" className={field}>
            <option>Online</option>
            <option>In person</option>
            <option>Either</option>
          </select>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 font-display text-lg font-bold">A little more</legend>
        <div>
          <label htmlFor="m-why" className={label}>Why do you want to mentor with Ckode For Change?</label>
          <textarea id="m-why" name="motivation" rows={4} required className={field} />
        </div>
        <div>
          <label htmlFor="m-heard" className={label}>
            How did you hear about us? <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="m-heard" name="heard_from" className={field} />
        </div>
      </fieldset>

      {status === "error" && <ErrorNote />}
      <SubmitButton status={status}>Submit application</SubmitButton>
    </form>
  );
}

export function VolunteerForm({ role }: { role: string }) {
  const { status, onSubmit } = useSubmit("volunteer", `New volunteer application (${role}) — Ckode For Change website`);
  if (status === "sent")
    return (
      <Success
        title="Application received!"
        body={`Thank you for applying to be our ${role}. The founders will read your application and get in touch by WhatsApp or email.`}
      />
    );

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="role" value={role} />
      <fieldset className="space-y-4">
        <legend className="mb-3 font-display text-lg font-bold">About you</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="v-name" className={label}>Full name</label>
            <input id="v-name" name="name" required autoComplete="name" className={field} />
          </div>
          <div>
            <label htmlFor="v-email" className={label}>Email</label>
            <input id="v-email" name="email" type="email" required autoComplete="email" className={field} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="v-phone" className={label}>Phone / WhatsApp</label>
            <input id="v-phone" name="phone" type="tel" required autoComplete="tel" className={field} />
          </div>
          <div>
            <label htmlFor="v-location" className={label}>City / town</label>
            <input id="v-location" name="location" required className={field} />
          </div>
        </div>
        <div>
          <label htmlFor="v-now" className={label}>What do you do now?</label>
          <input
            id="v-now"
            name="current_role"
            required
            placeholder="e.g. Student at …, teacher, working at …, looking for work"
            className={field}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 font-display text-lg font-bold">You and this role</legend>
        <div>
          <label htmlFor="v-why" className={label}>Why do you want this role?</label>
          <textarea id="v-why" name="motivation" rows={4} required className={field} />
        </div>
        <div>
          <label htmlFor="v-skills" className={label}>What experience or skills would you bring?</label>
          <textarea
            id="v-skills"
            name="skills"
            rows={3}
            required
            placeholder="Anything relevant: school clubs, church or community work, jobs, things you've made or organised"
            className={field}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="v-time" className={label}>Time you can give</label>
            <select id="v-time" name="availability" required defaultValue="" className={field}>
              <option value="" disabled>Select…</option>
              <option>1–2 hours a week</option>
              <option>3–5 hours a week</option>
              <option>More than 5 hours a week</option>
            </select>
          </div>
          <div>
            <label htmlFor="v-start" className={label}>When could you start?</label>
            <select id="v-start" name="start" required defaultValue="" className={field}>
              <option value="" disabled>Select…</option>
              <option>Right away</option>
              <option>Within a month</option>
              <option>In 1–3 months</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="v-links" className={label}>
            LinkedIn, portfolio or work you&apos;re proud of <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="v-links" name="links" placeholder="https://" className={field} />
        </div>
        <div>
          <label htmlFor="v-heard" className={label}>
            How did you hear about us? <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="v-heard" name="heard_from" className={field} />
        </div>
      </fieldset>

      {status === "error" && <ErrorNote />}
      <SubmitButton status={status}>Submit application</SubmitButton>
    </form>
  );
}
