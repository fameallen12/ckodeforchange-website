import "server-only";

// ─────────────────────────────────────────────────────────────────────
//  Sending SMS and WhatsApp messages, both through aigh.dev
//
//  Each channel stays OFF until its settings are added (in .env.local and
//  in Vercel). These are secrets — never start them with NEXT_PUBLIC_.
//
//  SMS:
//    AIGH_SMS_KEY           your SMS API key (starts with smp_)
//    AIGH_SMS_SENDER        your approved sender ID, e.g. CKODE (3–11 characters)
//
//  WhatsApp:
//    AIGH_WHATSAPP_KEY      your WhatsApp API key (starts with wap_)
//    AIGH_WHATSAPP_SESSION  the 12-character session ID of the connected phone
// ─────────────────────────────────────────────────────────────────────

const API = (process.env.AIGH_API_BASE || "https://aigh.dev/api/v1").replace(/\/$/, "");

const SMS_KEY = process.env.AIGH_SMS_KEY ?? "";
const SMS_SENDER = (process.env.AIGH_SMS_SENDER ?? "").trim();

const WA_KEY = process.env.AIGH_WHATSAPP_KEY ?? "";
const WA_SESSION = process.env.AIGH_WHATSAPP_SESSION ?? "";

export const smsEnabled = Boolean(SMS_KEY && SMS_SENDER);
export const whatsappEnabled = Boolean(WA_KEY && WA_SESSION);

export type Channel = "sms" | "whatsapp";
export type Channels = Partial<Record<Channel, boolean>>;
export type SendResult = { ok: boolean; off?: boolean; error?: string };
export type SendReport = Partial<Record<Channel, SendResult>>;

// 024 123 4567 / +233 24 123 4567 / 233241234567 → 233241234567
export function toInternational(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("233")) return digits;
  if (digits.startsWith("0")) return "233" + digits.slice(1);
  if (digits.length === 9) return "233" + digits;
  return digits;
}

const unique = (to: string | string[]) =>
  Array.from(new Set((Array.isArray(to) ? to : [to]).filter(Boolean).map(toInternational)));

// ── SMS ─────────────────────────────────────────────────────────────────

const SMS_ERRORS: Record<number, string> = {
  401: "the SMS API key is wrong or inactive",
  402: "out of SMS credits",
};

export async function sendSms(to: string | string[], message: string): Promise<SendResult> {
  const recipients = unique(to);
  if (recipients.length === 0) return { ok: false, error: "No phone number" };
  if (!smsEnabled) return { ok: false, off: true };
  try {
    // aigh.dev takes up to 100 numbers per request
    for (let i = 0; i < recipients.length; i += 100) {
      const res = await fetch(`${API}/sms/send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${SMS_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ recipients: recipients.slice(i, i + 100), message: message.slice(0, 5000), sender_id: SMS_SENDER }),
        cache: "no-store",
      });
      const body = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || body.success === false) {
        const sent = i > 0 ? ` (the first ${i} were sent)` : "";
        return { ok: false, error: (SMS_ERRORS[res.status] ?? body.message ?? `SMS service answered ${res.status}`) + sent };
      }
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not reach the SMS service" };
  }
}

// ── WhatsApp ────────────────────────────────────────────────────────────

const WA_ERRORS: Record<number, string> = {
  401: "the WhatsApp API key is wrong or inactive",
  402: "out of WhatsApp credits, or the phone isn't connected",
  404: "the WhatsApp phone isn't connected (scan the QR code again on aigh.dev)",
};

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

// One message per person (the API sends to one number at a time). A short
// pause between messages keeps the number from looking like a spammer.
export async function sendWhatsApp(to: string | string[], message: string): Promise<SendResult> {
  const recipients = unique(to);
  if (recipients.length === 0) return { ok: false, error: "No phone number" };
  if (!whatsappEnabled) return { ok: false, off: true };
  let failed = 0;
  let lastError = "";
  for (const [i, recipient] of recipients.entries()) {
    if (i > 0) await pause(400);
    try {
      const res = await fetch(`${API}/whatsapp/send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${WA_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ session_uuid: WA_SESSION, recipient, message: message.slice(0, 4096) }),
        cache: "no-store",
      });
      const body = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || body.success === false) {
        failed++;
        lastError = WA_ERRORS[res.status] ?? body.message ?? `WhatsApp service answered ${res.status}`;
        // The whole account or phone has a problem: no point trying the rest
        if (res.status in WA_ERRORS) break;
      }
    } catch (err) {
      failed++;
      lastError = err instanceof Error ? err.message : "Could not reach the WhatsApp service";
    }
  }
  if (failed === 0) return { ok: true };
  return { ok: false, error: failed < recipients.length ? `${failed} of ${recipients.length} failed: ${lastError}` : lastError };
}

// ── Both ────────────────────────────────────────────────────────────────

// Send the same text on each chosen channel. smsTo / whatsappTo can differ
// (e.g. guardians get SMS; WhatsApp only goes to numbers that use it).
export async function sendOnChannels(
  channels: Channels,
  message: string,
  smsTo: string[],
  whatsappTo: string[],
): Promise<SendReport> {
  const report: SendReport = {};
  const jobs: Promise<void>[] = [];
  if (channels.sms && smsTo.length) jobs.push(sendSms(smsTo, message).then((r) => void (report.sms = r)));
  if (channels.whatsapp && whatsappTo.length) jobs.push(sendWhatsApp(whatsappTo, message).then((r) => void (report.whatsapp = r)));
  await Promise.all(jobs);
  return report;
}

// "SMS sent · WhatsApp failed" — saved on the application and shown in the dashboard
export function summarise(report: SendReport) {
  const part = (label: string, r?: SendResult) => (r ? `${label} ${r.ok ? "sent" : r.off ? "off" : "failed"}` : null);
  return [part("SMS", report.sms), part("WhatsApp", report.whatsapp)].filter(Boolean).join(" · ") || null;
}