import type { Metadata } from "next";
import { getAdmin } from "@/lib/admin";
import { programs } from "@/lib/site";
import { smsEnabled } from "@/lib/sms";
import { EmptyState, Notice, PageTitle } from "@/components/admin/ui";
import SmsAlertsList, { type AlertRow } from "@/components/admin/SmsAlertsList";

export const metadata: Metadata = { title: "SMS alerts list" };

export default async function SmsAlerts() {
  const { supabase } = await getAdmin();
  if (!supabase) return null;
  const { data, error } = await supabase.from("sms_alerts").select("*").order("created_at", { ascending: false }).limit(5000);
  const rows = ((data ?? []) as AlertRow[]).map((r) => ({
    ...r,
    programLabel: r.program === "any" ? "Any course" : (programs.find((p) => p.id === r.program)?.title ?? r.program),
  }));

  return (
    <>
      <PageTitle
        title="SMS alerts list"
        description="People who asked for a text when a new course opens. Send it from a course's page in Courses."
      />
      {error && (
        <Notice tone="error">
          The SMS alerts table isn&apos;t set up yet. Run <code>supabase/04_courses.sql</code> in the Supabase SQL Editor.
        </Notice>
      )}
      {!smsEnabled && !error && <Notice tone="error">SMS is off until an SMS account is connected (see the README).</Notice>}
      {!error && rows.length === 0 ? (
        <EmptyState title="Nobody yet" body="When visitors leave their number on the Courses page, they appear here." />
      ) : (
        !error && <SmsAlertsList rows={rows} />
      )}
    </>
  );
}
