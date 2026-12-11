/**
 * Kinesphere website enquiries → Google Sheet + email notification.
 *
 * Paste this whole file into the Sheet's Extensions → Apps Script editor
 * (replacing the starter code), run `setup` once, then deploy as a web app.
 * Step-by-step instructions: integrations/google-sheets/README.md.
 *
 * Settings live in Project Settings → Script Properties, so they can change
 * without touching this code or redeploying:
 *   NOTIFY_EMAIL  who gets the notification emails (comma-separate several)
 */

const TIME_ZONE = "Asia/Kolkata";
const STATUSES = ["New", "Contacted", "Booked", "Closed"];
/** Written into the Sheet for any question the visitor left blank. */
const BLANK = "NA";
const STATUS_COLOURS = { New: "#fde68a", Contacted: "#bfdbfe", Booked: "#bbf7d0", Closed: "#e5e7eb" };
const MAX_FIELD = 2000;
/** Most submissions accepted per minute across the whole site (spam brake). */
const MAX_PER_MINUTE = 20;

/** One tab per website form. Each field: [key sent by the website, column title]. */
const FORMS = {
  booking: {
    tab: "Bookings",
    label: "Booking request",
    required: ["name", "phone"],
    fields: [
      ["service", "Service"],
      ["location", "Location"],
      ["date", "Preferred date"],
      ["time", "Preferred time"],
      ["name", "Name"],
      ["phone", "Mobile"],
      ["email", "Email"],
      ["contactBy", "Confirm by"],
      ["notes", "Customer note"],
    ],
    subject: (f) => `New booking request: ${f.name} · ${f.service} · ${f.date} ${f.time}`,
  },
  contact: {
    tab: "Contact",
    label: "Contact enquiry",
    required: ["name"],
    fields: [
      ["topic", "Topic"],
      ["name", "Name"],
      ["phone", "Phone"],
      ["email", "Email"],
      ["reply", "Reply by"],
      ["message", "Message"],
    ],
    subject: (f) => `New enquiry: ${f.name} · ${f.topic} · reply by ${f.reply || "any"}`,
  },
  business: {
    tab: "Business",
    label: "For Business enquiry",
    required: ["name", "company", "email"],
    fields: [
      ["company", "Company"],
      ["name", "Name"],
      ["email", "Work email"],
      ["phone", "Phone"],
      ["size", "Team size"],
      ["interest", "Interested in"],
      ["notes", "Notes"],
    ],
    subject: (f) => `New business enquiry: ${f.company} (${f.name})`,
  },
  forgood: {
    tab: "For Good",
    label: "Kinesphere for Good application",
    required: ["role", "name", "email", "phone"],
    fields: [
      ["role", "Applying as"],
      ["name", "Name"],
      ["email", "Email"],
      ["phone", "Phone"],
      ["age", "Age"],
      ["sport", "Sport"],
      ["level", "Level"],
      ["sponsorType", "Sponsor type"],
      ["company", "Organisation"],
      ["budget", "Monthly budget"],
      ["profession", "Profession"],
      ["availability", "Availability"],
      ["hours", "Hours / week"],
      ["support", "Support / expertise"],
      ["message", "Story / motivation"],
      ["link", "Work link"],
      ["social", "Social links"],
      ["cvLink", "CV / profile (Drive link)"],
    ],
    subject: (f) => `New For Good application (${f.role}): ${f.name}`,
  },
};

/* ------------------------------------------------------------ web app */

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const cfg = FORMS[body.form];
    if (!cfg) return reply({ ok: false, error: "unknown_form" });

    // Spam trap filled in: answer like a success so the bot moves on.
    if (body.hp) return reply({ ok: true });
    if (!underRateLimit()) return reply({ ok: false, error: "busy" });

    const f = {};
    const input = body.fields || {};
    cfg.fields.forEach(([key]) => (f[key] = clean(input[key])));

    const missing = cfg.required.filter((k) => !f[k]);
    if (missing.length || (!f.phone && !f.email)) return reply({ ok: false, error: "missing_fields" });

    const received = new Date();
    const sheet = ensureTab(SpreadsheetApp.getActive(), cfg);
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    let row;
    try {
      sheet.appendRow([received, "New", ...cfg.fields.map(([key]) => sheetSafe(f[key]) || BLANK), "", clean(body.page)]);
      row = sheet.getLastRow();
    } finally {
      lock.releaseLock();
    }

    // The enquiry is saved; a failed email must not turn that into an error.
    try {
      notify(cfg, f, received, sheet, row);
    } catch (err) {
      console.error("Notification email failed", err);
    }
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: "server" });
  }
}

/** Visiting the web-app URL in a browser shows this, handy to check it's live. */
function doGet() {
  return reply({ ok: true, service: "Kinesphere enquiries" });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------- helpers */

function clean(v) {
  return String(v == null ? "" : v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_FIELD);
}

/** Stops typed text like "=HYPERLINK(...)" running as a formula in the Sheet.
    The leading apostrophe is hidden by Sheets, so "+91…" still reads normally. */
function sheetSafe(v) {
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function underRateLimit() {
  const cache = CacheService.getScriptCache();
  const key = "rate_" + Math.floor(Date.now() / 60000);
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const n = Number(cache.get(key) || 0) + 1;
    cache.put(key, String(n), 120);
    return n <= MAX_PER_MINUTE;
  } finally {
    lock.releaseLock();
  }
}

function notify(cfg, f, received, sheet, row) {
  const to = PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL");
  if (!to) throw new Error("NOTIFY_EMAIL script property is not set");

  const when = Utilities.formatDate(received, TIME_ZONE, "EEE d MMM yyyy, h:mm a");
  const link = `${sheet.getParent().getUrl()}#gid=${sheet.getSheetId()}&range=A${row}`;
  const rows = cfg.fields.filter(([key]) => f[key]);

  const html =
    `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">` +
    `<p style="margin:0 0 4px;color:#555">${esc(cfg.label)} · ${esc(when)}</p>` +
    `<table cellpadding="6" style="border-collapse:collapse;margin:12px 0">` +
    rows
      .map(([key, title]) => {
        const isLink = (key === "cvLink" || key === "link") && /^https:\/\//.test(f[key]);
        const val = isLink ? `<a href="${esc(f[key])}">${esc(f[key])}</a>` : esc(f[key]).replace(/\n/g, "<br>");
        return `<tr><td style="color:#555;vertical-align:top;white-space:nowrap">${esc(title)}</td><td><b>${val}</b></td></tr>`;
      })
      .join("") +
    `</table><p><a href="${esc(link)}">Open in the enquiries Sheet</a> to update its status.</p></div>`;
  const text =
    `${cfg.label} · ${when}\n\n` + rows.map(([key, title]) => `${title}: ${f[key]}`).join("\n") + `\n\nSheet: ${link}`;

  const msg = {
    to,
    // The time makes every subject unique, so Gmail shows each enquiry as its
    // own email instead of tucking it into an earlier conversation.
    subject: `${cfg.subject(f)} · ${Utilities.formatDate(received, TIME_ZONE, "d MMM, h:mm:ss a")}`
      .replace(/\s+/g, " ")
      .slice(0, 200),
    body: text,
    htmlBody: html,
    name: "Kinesphere website",
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) msg.replyTo = f.email;
  MailApp.sendEmail(msg);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/* ---------------------------------------------------------------- setup */

/** Creates the four tabs, or refreshes their header row after a column is
    renamed in FORMS below. Safe to run again: data rows are never touched. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(TIME_ZONE);
  Object.keys(FORMS).forEach((k) => {
    const sheet = ensureTab(ss, FORMS[k]);
    const headers = headersFor(FORMS[k]);
    const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    if (current.join("|") !== headers.join("|")) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      console.log(`Updated column titles on "${FORMS[k].tab}".`);
    }
  });

  const starter = ss.getSheetByName("Sheet1");
  if (starter && ss.getSheets().length > 1 && starter.getLastRow() === 0) ss.deleteSheet(starter);

  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("NOTIFY_EMAIL")) {
    console.warn("Add the NOTIFY_EMAIL script property (Project Settings → Script Properties).");
  }
  console.log("Setup done.");
}

function headersFor(cfg) {
  return ["Received", "Status", ...cfg.fields.map(([, title]) => title), "Team notes", "Page"];
}

function ensureTab(ss, cfg) {
  let sheet = ss.getSheetByName(cfg.tab);
  if (sheet) return sheet;

  sheet = ss.insertSheet(cfg.tab);
  const headers = headersFor(cfg);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0b1533").setFontColor("#ffffff");
  sheet.setFrozenRows(1);
  sheet.getRange("A:A").setNumberFormat("ddd d mmm yyyy, h:mm am/pm");
  sheet.setColumnWidth(1, 190);
  sheet.setColumnWidths(3, headers.length - 2, 160);
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, headers.length).setWrap(true).setVerticalAlignment("top");

  const status = sheet.getRange("B2:B");
  status.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build());
  sheet.setConditionalFormatRules(
    STATUSES.map((s) =>
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(STATUS_COLOURS[s]).setRanges([status]).build(),
    ),
  );
  return sheet;
}

/** One-off tidy-up: writes NA into blank answer cells of rows already in the
    Sheet (new rows get NA automatically). Leaves Status, Team notes and Page
    alone. Safe to run more than once. */
function fillBlanksWithNA() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(FORMS).forEach((k) => {
    const cfg = FORMS[k];
    const sheet = ss.getSheetByName(cfg.tab);
    if (!sheet || sheet.getLastRow() < 2) return;
    // Answer columns start at C (after Received and Status).
    const range = sheet.getRange(2, 3, sheet.getLastRow() - 1, cfg.fields.length);
    let filled = 0;
    const values = range.getValues().map((row) =>
      row.map((v) => {
        if (v === "" || v === null) {
          filled++;
          return BLANK;
        }
        return v;
      }),
    );
    if (filled) range.setValues(values);
    console.log(`${cfg.tab}: filled ${filled} blank cell(s) with ${BLANK}.`);
  });
}

/** Run from the editor to check the whole path: adds a test row to Contact
    and sends a test email. Delete the row afterwards. */
function sendTestEnquiry() {
  const res = doPost({
    postData: {
      contents: JSON.stringify({
        form: "contact",
        fields: { topic: "Test", name: "Test from setup", email: "test@example.com", reply: "Email", message: "If you can read this, it works." },
        page: "/test",
      }),
    },
  });
  console.log(res.getContent());
}
