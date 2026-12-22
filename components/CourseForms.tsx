"use client";

import { useActionState, useState } from "react";
import { Check, MessageSquareText } from "lucide-react";
import { applyToCourse, joinSmsAlerts, type AlertState, type ApplyState } from "@/app/courses/actions";
import { experienceOptions, heardFromOptions } from "@/lib/courses";
import { programs } from "@/lib/site";

const field =
  "w-full rounded-xl border border-line bg-card px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-red-500";
const label = "mb-1.5 block text-sm font-medium text-ink";
const hint = "font-normal text-muted";

// Invisible to people; bots fill it in
function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
      <label>
        Website <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700 dark:text-red-400">
      {msg}
    </p>
  );
}

export function ApplyForm({
  courseId,
  courseTitle,
  askGuardian,
  askExperience,
  full,
}: {
  courseId: string;
  courseTitle: string;
  askGuardian: boolean;
  askExperience: boolean;
  full: boolean;
}) {
  const [state, action, sending] = useActionState<ApplyState, FormData>(applyToCourse, {});
  const [age, setAge] = useState("");
  const [reason, setReason] = useState("");
  const fe = state.fieldErrors ?? {};
  const under18 = age !== "" && Number(age) < 18;
  const invalid = (k: string) => (fe[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});

  if (state.done) {
    return (
      <div className="rounded-3xl border border-line bg-card p-8 text-center" role="status">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-soft text-link">
          <Check size={28} />
        </span>
        <h3 className="mt-5 text-2xl font-bold">Application sent{state.name ? `, ${state.name}` : ""}!</h3>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Thank you for applying to <strong className="text-ink">{courseTitle}</strong>. Our team will review it and
          message you to tell you if you have a place.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="relative space-y-5" noValidate>
      <Honeypot />
      <input type="hidden" name="course_id" value={courseId} />

      {full && (
        <p className="rounded-2xl bg-sun-soft px-4 py-3 text-sm font-medium text-sun-ink">
          All places are taken, but you can still apply. If someone drops out, we offer their place to the waitlist.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Full name</label>
          <input id="name" name="name" required autoComplete="name" placeholder="Ama Owusu" className={field} {...invalid("name")} />
          <FieldError id="name" msg={fe.name} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>
            Phone number <span className={hint}>(we reply by SMS or WhatsApp)</span>
          </label>
          <input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="024 123 4567" className={field} {...invalid("phone")} />
          <FieldError id="phone" msg={fe.phone} />
          <label className="mt-2 flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" name="whatsapp" defaultChecked className="size-4 accent-[#087095]" />
            I use WhatsApp on this number
          </label>
        </div>
        <div>
          <label htmlFor="age" className={label}>Age</label>
          <input
            id="age"
            name="age"
            type="number"
            inputMode="numeric"
            min={5}
            max={100}
            required
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className={field}
            {...invalid("age")}
          />
          <FieldError id="age" msg={fe.age} />
        </div>
        <div>
          <label htmlFor="town" className={label}>Town or community</label>
          <input id="town" name="town" placeholder="e.g. Ejisu" className={field} />
        </div>
        <div>
          <label htmlFor="school" className={label}>
            School or what you do <span className={hint}>(optional)</span>
          </label>
          <input id="school" name="school" placeholder="e.g. Form 2, Ejisu SHS" className={field} />
        </div>
        {askExperience && (
          <div>
            <label htmlFor="experience" className={label}>Have you done any coding before?</label>
            <select id="experience" name="experience" className={field} defaultValue={experienceOptions[0]}>
              {experienceOptions.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="reason" className={label}>Why do you want to take this course?</label>
        <p className="mb-2 text-sm text-muted">
          Tell us what you hope to learn and what you would like to do with it. Our team reads this carefully.
        </p>
        <textarea
          id="reason"
          name="reason"
          rows={6}
          required
          maxLength={1500}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className={field}
          {...invalid("reason")}
        />
        <div className="mt-1.5 flex justify-between gap-4 text-sm">
          <FieldError id="reason" msg={fe.reason} />
          <span className={`ml-auto shrink-0 ${reason.trim().length < 50 ? "text-muted" : "text-link"}`}>
            {reason.trim().length < 50 ? `${50 - reason.trim().length} more characters needed` : `${reason.length} / 1500`}
          </span>
        </div>
      </div>

      {askGuardian && under18 && (
        <fieldset className="rounded-2xl border border-dashed border-line p-5">
          <legend className="px-2 text-sm font-semibold">Parent or guardian</legend>
          <p className="mb-4 text-sm text-muted">Because you are under 18, we also need a parent or guardian we can contact.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="guardian_name" className={label}>Their name</label>
              <input id="guardian_name" name="guardian_name" className={field} {...invalid("guardian_name")} />
              <FieldError id="guardian_name" msg={fe.guardian_name} />
            </div>
            <div>
              <label htmlFor="guardian_phone" className={label}>Their phone number</label>
              <input id="guardian_phone" name="guardian_phone" type="tel" className={field} {...invalid("guardian_phone")} />
              <FieldError id="guardian_phone" msg={fe.guardian_phone} />
            </div>
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor="heard_from" className={label}>
          How did you hear about this course? <span className={hint}>(optional)</span>
        </label>
        <select id="heard_from" name="heard_from" className={field} defaultValue="">
          <option value="">Choose one</option>
          {heardFromOptions.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="flex items-start gap-3 text-[15px] leading-relaxed">
          <input type="checkbox" name="agree" className="mt-1 size-5 shrink-0 accent-[#087095]" {...invalid("agree")} />
          <span>
            I can attend all the sessions, and CKODE FOR CHANGE may contact me{under18 ? " and my parent or guardian" : ""} by
            SMS or WhatsApp about this course.
          </span>
        </label>
        <FieldError id="agree" msg={fe.agree} />
      </div>

      {state.error && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60 sm:w-auto"
      >
        {sending ? "Sending…" : "Submit application"}
      </button>
    </form>
  );
}

export function SmsAlertsForm({ defaultProgram = "any" }: { defaultProgram?: string }) {
  const [state, action, sending] = useActionState<AlertState, FormData>(joinSmsAlerts, {});

  if (state.done) {
    return (
      <p className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-4 font-medium" role="status">
        <Check size={20} className="text-sun" /> You&apos;re on the list. We&apos;ll text you when a new course opens.
      </p>
    );
  }

  return (
    <form action={action} className="relative grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <Honeypot />
      <div>
        <label htmlFor="alert-phone" className="mb-1.5 block text-sm font-medium">Phone number</label>
        <input
          id="alert-phone"
          name="phone"
          type="tel"
          required
          placeholder="024 123 4567"
          className="w-full rounded-xl border-0 bg-white px-4 py-3 text-[15px] text-night placeholder:text-slate-500 outline-none focus:ring-4 focus:ring-sun/40"
        />
      </div>
      <div>
        <label htmlFor="alert-program" className="mb-1.5 block text-sm font-medium">Interested in</label>
        <select
          id="alert-program"
          name="program"
          defaultValue={defaultProgram}
          className="w-full rounded-xl border-0 bg-white px-4 py-3 text-[15px] text-night outline-none focus:ring-4 focus:ring-sun/40"
        >
          <option value="any">Any course</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={sending}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-sun px-6 py-3 text-[15px] font-semibold text-night transition-colors hover:bg-[#e8952a] disabled:opacity-60"
      >
        <MessageSquareText size={18} /> {sending ? "Saving…" : "Text me"}
      </button>
      {state.error && (
        <p className="text-sm font-medium text-sun sm:col-span-3" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
