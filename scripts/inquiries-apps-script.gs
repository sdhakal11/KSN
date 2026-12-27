/**
 * KSN website inquiries -> Google Sheet
 *
 * Paste this into Extensions > Apps Script of a PRIVATE Google Sheet called "KSN Inquiries"
 * (not the public "KSN Website Data" sheet: customers' phone numbers must not be public).
 * Setup steps are in the README, section "Inquiry form".
 *
 * Every inquiry is added to the "All inquiries" tab and to a tab named after the branch,
 * so each branch can open its own tab. Change "New" in the Status column to "Called" etc.
 * It is also emailed to the Google account that owns the script.
 */

const ALL_TAB = "All inquiries";
const HEADERS = ["Date", "Branch", "Name", "Phone", "Village or town", "Machine", "Message", "Language", "Status"];

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Hidden field only bots fill in.
  if (p.website) return reply({ ok: true });

  const name = clean(p.name, 100);
  const phone = clean(p.phone, 30);
  const branch = clean(p.branch, 100);
  if (!name || !phone || !branch) return reply({ ok: false, error: "missing fields" });

  const row = [
    new Date(),
    branch,
    name,
    phone,
    clean(p.place, 100),
    clean(p.product, 150) || "General question",
    clean(p.message, 1000),
    p.lang === "en" ? "English" : "Nepali",
    "New",
  ];

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    tab(book, ALL_TAB).appendRow(row);
    tab(book, tabName(branch)).appendRow(row);
  } finally {
    lock.releaseLock();
  }
  notify(row);
  return reply({ ok: true });
}

/** Emails the inquiry to the script owner. A failed email never loses the saved row. */
function notify(row) {
  const [, branch, name, phone, place, machine, message] = row.map((v) => String(v).replace(/^'/, ""));
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: `New inquiry: ${name} (${branch})`,
      body: [
        `Branch: ${branch}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Village or town: ${place || "-"}`,
        `Machine: ${machine}`,
        "",
        message || "(no message)",
        "",
        `All inquiries: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
      ].join("\n"),
    });
  } catch (err) {
    console.error("Email failed: " + err);
  }
}

/** Opening the web app URL in a browser shows this, which confirms the deployment works. */
function doGet() {
  return reply({ ok: true, message: "KSN inquiry endpoint is running." });
}

function tab(book, name) {
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.getRange("A:A").setNumberFormat("yyyy-mm-dd hh:mm");
    sheet.getRange("D:D").setNumberFormat("@");
  }
  return sheet;
}

/** Sheet tab names can't contain : \ / ? * [ ] and are limited to 100 characters. */
function tabName(branch) {
  return branch.replace(/[:\\/?*\[\]]/g, "-").slice(0, 100);
}

/** Trims, shortens, and stops text starting with = + - @ from running as a formula. */
function clean(value, max) {
  const text = String(value || "").trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
