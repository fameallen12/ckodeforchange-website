"use server";

import { revalidatePath } from "next/cache";
import { fillSms, isAcceptingApplications, normalizePhone, type Course } from "@/lib/courses";
import { programs } from "@/lib/site";
import { sendOnChannels } from "@/lib/sms";
import { getPublicClient } from "@/lib/supabase/public";

export type ApplyState = { error?: string; fieldErrors?: Record<string, string>; done?: boolean; name?: string };

const clean = (v: FormDataEntryValue | null, max = 200) => String(v ?? "").trim().slice(0, max);
const phoneOk = (p: string) => /^\+?[\d\s-]{9,16}$/.test(p) && p.replace(/\D/g, "").length >= 9;

export async function applyToCourse(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  // A hidden field real people never fill in: stops simple spam bots
  if (clean(formData.get("website"))) return { done: true };

  const supabase = getPublicClient();
  if (!supabase) return { error: "Applications aren't available right now. Please try again later." };

  const courseId = clean(formData.get("course_id"), 64);
  const { data: course } = await supabase
    .from("courses")
    .select("id, slug, title, status, deadline, start_date, schedule, town, ask_guardian, ask_experience, sms_received")
    .eq("id", courseId)
    .maybeSingle();
  if (!course) return { error: "This course could not be found." };
  if (!isAcceptingApplications(course as Course)) return { error: "Applications for this course have closed." };

  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 20);
  const ageRaw = clean(formData.get("age"), 3);
  const age = ageRaw ? Number(ageRaw) : null;
  const reason = clean(formData.get("reason"), 1500);
  const guardianName = clean(formData.get("guardian_name"), 120);
  const guardianPhone = clean(formData.get("guardian_phone"), 20);
  const under18 = age !== null && age < 18;
  const whatsapp = formData.get("whatsapp") === "on";

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Please enter your full name.";
  if (!phoneOk(phone)) fieldErrors.phone = "Please enter a phone number we can text, e.g. 024 123 4567.";
  if (age === null || !Number.isInteger(age) || age < 5 || age > 100) fieldErrors.age = "Please enter your age.";
  if (reason.length < 50) fieldErrors.reason = "Please tell us a bit more (at least 50 characters).";
  if (course.ask_guardian && under18) {
    if (guardianName.length < 2) fieldErrors.guardian_name = "Please enter your parent or guardian's name.";
    if (!phoneOk(guardianPhone)) fieldErrors.guardian_phone = "Please enter your parent or guardian's phone number.";
  }
  if (formData.get("agree") !== "on") fieldErrors.agree = "Please tick this box to continue.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, error: "Please check the highlighted fields." };

  const { error } = await supabase.from("applications").insert({
    course_id: course.id,
    name,
    phone: normalizePhone(phone),
    age,
    town: clean(formData.get("town"), 120) || null,
    school: clean(formData.get("school"), 160) || null,
    experience: course.ask_experience ? clean(formData.get("experience"), 40) || null : null,
    reason,
    heard_from: clean(formData.get("heard_from"), 60) || null,
    guardian_name: under18 && guardianName ? guardianName : null,
    guardian_phone: under18 && guardianPhone ? normalizePhone(guardianPhone) : null,
    whatsapp,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "This phone number has already applied for this course. We'll text you when we've reviewed it." };
    }
    console.error("Application failed:", error.message);
    return { error: "Sorry, something went wrong. Please try again." };
  }

  // "We received your application": by SMS, and on WhatsApp if they use it.
  // Each channel is skipped quietly while it isn't set up.
  if (course.sms_received?.trim()) {
    const report = await sendOnChannels(
      { sms: true, whatsapp },
      fillSms(course.sms_received, course, { name }),
      [phone],
      [phone],
    );
    for (const [channel, r] of Object.entries(report)) {
      if (r && !r.ok && !r.off) console.error(`Received message (${channel}) failed:`, r.error);
    }
  }

  revalidatePath("/admin", "layout");
  return { done: true, name: name.split(/\s+/)[0] };
}

export type AlertState = { error?: string; done?: boolean };

export async function joinSmsAlerts(_prev: AlertState, formData: FormData): Promise<AlertState> {
  if (clean(formData.get("website"))) return { done: true };
  const supabase = getPublicClient();
  if (!supabase) return { error: "This isn't available right now. Please try again later." };
  const phone = clean(formData.get("phone"), 20);
  const program = clean(formData.get("program"), 40) || "any";
  if (!phoneOk(phone)) return { error: "Please enter a phone number we can text, e.g. 024 123 4567." };
  if (program !== "any" && !programs.some((p) => p.id === program)) return { error: "Please choose a program." };
  const { error } = await supabase.from("sms_alerts").insert({ phone: normalizePhone(phone), program });
  if (error && error.code !== "23505") {
    console.error("SMS alert sign-up failed:", error.message);
    return { error: "Sorry, something went wrong. Please try again." };
  }
  return { done: true };
}
