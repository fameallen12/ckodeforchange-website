import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import type { Course } from "@/lib/courses";
import { smsEnabled, whatsappEnabled } from "@/lib/sms";
import CourseEditor from "@/components/admin/CourseEditor";

export const metadata: Metadata = { title: "Edit course" };

export default async function EditCourse({ params, searchParams }: PageProps<"/admin/courses/[id]">) {
  const { id } = await params;
  const { created } = await searchParams;
  const { supabase } = await getAdmin();
  if (!supabase) return null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [{ data }, { data: priv }, { data: posts }] = await Promise.all([
    supabase.from("courses").select("*").eq("id", id).maybeSingle(),
    supabase.from("course_private").select("venue").eq("course_id", id).maybeSingle(),
    supabase.from("posts").select("id, title").order("date", { ascending: false }),
  ]);
  if (!data) notFound();
  const course = data as Course;

  // People on the SMS alerts list who want this kind of course
  let alerts = supabase.from("sms_alerts").select("phone");
  alerts = course.program ? alerts.in("program", ["any", course.program]) : alerts.eq("program", "any");
  const { data: alertRows } = await alerts;
  const alertsCount = new Set((alertRows ?? []).map((r) => r.phone)).size;

  // Full link to the course page, for the SMS
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const link = `${proto}://${host}/courses/${course.slug}`;

  return (
    <CourseEditor
      course={course}
      venue={priv?.venue ?? ""}
      posts={posts ?? []}
      justCreated={Boolean(created)}
      smsEnabled={smsEnabled} whatsappEnabled={whatsappEnabled}
      alertsCount={alertsCount}
      link={link}
    />
  );
}
