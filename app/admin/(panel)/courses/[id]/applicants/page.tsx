import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import type { Application, Course } from "@/lib/courses";
import { smsEnabled, whatsappEnabled } from "@/lib/sms";
import ApplicantsReview from "@/components/admin/ApplicantsReview";

export const metadata: Metadata = { title: "Applicants" };

export default async function Applicants({ params }: PageProps<"/admin/courses/[id]/applicants">) {
  const { id } = await params;
  const { supabase } = await getAdmin();
  if (!supabase) return null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [{ data: course }, { data: priv }, { data: apps }] = await Promise.all([
    supabase.from("courses").select("*").eq("id", id).maybeSingle(),
    supabase.from("course_private").select("venue").eq("course_id", id).maybeSingle(),
    supabase.from("applications").select("*").eq("course_id", id).order("created_at", { ascending: true }).order("id"),
  ]);
  if (!course) notFound();

  return (
    <ApplicantsReview
      course={course as Course}
      venue={priv?.venue ?? ""}
      initial={(apps ?? []) as Application[]}
      smsEnabled={smsEnabled}
      whatsappEnabled={whatsappEnabled}
    />
  );
}
