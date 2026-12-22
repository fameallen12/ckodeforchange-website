import type { Metadata } from "next";
import { getAdmin } from "@/lib/admin";
import { smsEnabled, whatsappEnabled } from "@/lib/sms";
import CourseEditor from "@/components/admin/CourseEditor";

export const metadata: Metadata = { title: "New course" };

export default async function NewCourse() {
  const { supabase } = await getAdmin();
  if (!supabase) return null;
  const { data: posts } = await supabase.from("posts").select("id, title").order("date", { ascending: false });
  return <CourseEditor course={null} venue="" posts={posts ?? []} smsEnabled={smsEnabled} whatsappEnabled={whatsappEnabled} alertsCount={0} link="" />;
}
