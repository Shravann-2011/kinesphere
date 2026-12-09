/* Sends website form submissions to the Google Apps Script web app, which
   saves them to the enquiries Google Sheet and emails the team.
   Script + setup: integrations/google-sheets/. */

import { toast } from "sonner";
import { ENQUIRY_ENDPOINT } from "./site-data";

export type EnquiryForm = "booking" | "contact" | "business" | "forgood";

/** Name of the hidden spam-trap input (see HoneypotField). */
export const HONEYPOT_NAME = "website";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const WHATSAPP_FALLBACK = "https://wa.me/919008449909";

type Payload = {
  form: EnquiryForm;
  fields: Record<string, string>;
  hp: string;
  page: string;
  file?: { name: string; type: string; data: string };
};

/** Reads the spam-trap value from a form element. People never see the
    field, so anything in it means a bot filled the form. */
export function readHoneypot(form: HTMLFormElement | null | undefined): string {
  if (!form) return "";
  const v = new FormData(form).get(HONEYPOT_NAME);
  return typeof v === "string" ? v : "";
}

/** Sends one submission. Resolves only once the Sheet has saved it; throws
    otherwise, so callers never show a success the team didn't receive. */
export async function sendEnquiry(
  form: EnquiryForm,
  fields: Record<string, string>,
  opts: { honeypot?: string; file?: File | null } = {},
): Promise<void> {
  if (!ENQUIRY_ENDPOINT) throw new Error("Enquiry endpoint is not configured");

  const payload: Payload = {
    form,
    fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, String(v ?? "").trim()])),
    hp: opts.honeypot ?? "",
    page: window.location.pathname,
  };
  if (opts.file) {
    if (opts.file.size > MAX_FILE_BYTES) throw new Error("File too large");
    payload.file = {
      name: opts.file.name,
      type: opts.file.type || "application/octet-stream",
      data: await toBase64(opts.file),
    };
  }

  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), opts.file ? 60_000 : 25_000);
  try {
    // text/plain keeps this a "simple" cross-origin request, so the browser
    // doesn't send a CORS preflight, which Apps Script can't answer.
    const res = await fetch(ENQUIRY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    if (!res.ok || !data?.ok) throw new Error("Enquiry was not saved");
  } finally {
    window.clearTimeout(timer);
  }
}

/** Shown when a submission fails: the visitor keeps what they typed and gets
    a direct way to reach the team instead. */
export function enquiryFailedToast() {
  toast.error("Sorry, that didn't go through.", {
    description: "Please try again in a moment, or message us on WhatsApp.",
    action: {
      label: "WhatsApp",
      onClick: () => window.open(WHATSAPP_FALLBACK, "_blank", "noopener"),
    },
    duration: 10_000,
  });
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}
