/* Kinesphere website forms -> Google Sheet + email.
   Paste into the Kinesphere Google account's sheet: Extensions > Apps Script.
   Then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone). */

const TOKEN = "9f30f2e792ffe26c2300c025";                 // must match the token the website sends
const NOTIFY_EMAIL = "info@kinesphere.in";
const SHEET_NAME = "Requests";
const COLUMNS = [
  ["Received", "received"], ["Form", "form"], ["Name", "name"], ["Phone", "phone"],
  ["Email", "email"], ["Service", "service"], ["Centre", "centre"], ["Date", "date"],
  ["Time", "time"], ["Confirm by", "confirmBy"], ["Message", "message"], ["Consent", "consent"],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    // Wrong token, or the hidden "website" field filled in (bots do that): ignore quietly.
    if (d.token !== TOKEN || d.website) return reply({ ok: false });
    lock.waitLock(10000);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(COLUMNS.map((c) => c[0]));
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
      sh.getRange("D:D").setNumberFormat("@"); // keep phone numbers as text
    }
    d.received = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy, HH:mm");
    const row = COLUMNS.map((c) => clean(d[c[1]]));
    sh.appendRow(row);

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: "New website request: " + (d.form || "form") + " - " + (d.name || ""),
      body: COLUMNS.map((c, i) => c[0] + ": " + row[i]).join("\n") + "\n\nAll requests are in the Google Sheet.",
    });
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// Keep text short and stop spreadsheet formulas ("=", "+", "-", "@") from running.
function clean(v) {
  let s = v == null ? "" : String(v).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
