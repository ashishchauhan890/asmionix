/**
 * Asmionix leads: receives form submissions from the website and adds them as rows.
 *
 * Setup (once): open the "Asmionix leads" sheet > Extensions > Apps Script (or a new project at
 * script.google.com), paste this file, set SHEET_ID (from the sheet's URL) and SECRET (the value of
 * SHEETS_WEBHOOK_SECRET), then Deploy > New deployment >
 * Web app, Execute as: Me, Who has access: Anyone. Copy the /exec URL into SHEETS_WEBHOOK_URL.
 *
 * Only the website's server calls this URL (never the browser), and every call must carry SECRET.
 */
const SECRET = 'PASTE_SHEETS_WEBHOOK_SECRET_HERE';

const SHEET_ID = 'PASTE_SHEET_ID_HERE';

const TABS = {
  audit: {
    name: 'Audit requests',
    headers: ['Submitted (IST)', 'Name', 'Email', 'Phone', 'Business', 'Country', 'Team size', 'Tasks to automate', 'Newsletter'],
    row: (d) => [new Date(), d.name, d.email, d.phone, d.business, d.country, d.team_size, d.tasks, d.newsletter ? 'Yes' : 'No'],
  },
  newsletter: {
    name: 'Newsletter',
    headers: ['Signed up (IST)', 'Email'],
    row: (d) => [new Date(), d.email],
  },
};

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: 'bad json' });
  }
  if (!body || body.secret !== SECRET) return reply({ ok: false, error: 'unauthorized' });
  const tab = TABS[body.kind];
  if (!tab || typeof body.data !== 'object') return reply({ ok: false, error: 'unknown kind' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two submissions at the same moment must not write the same row
  try {
    const sheet = getTab(tab);
    if (body.kind === 'newsletter' && emailExists(sheet, body.data.email)) {
      return reply({ ok: true, new: false });
    }
    sheet.appendRow(tab.row(body.data).map(safe));
    return reply({ ok: true, new: true });
  } finally {
    lock.releaseLock();
  }
}

function getTab(tab) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(tab.name);
  if (!sheet) {
    sheet = ss.insertSheet(tab.name);
    sheet.appendRow(tab.headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function emailExists(sheet, email) {
  const last = sheet.getLastRow();
  if (last < 2) return false;
  const want = String(email || '').toLowerCase();
  return sheet.getRange(2, 2, last - 1, 1).getValues().some((r) => String(r[0]).toLowerCase() === want);
}

// Text that starts with = + - @ would run as a formula in the sheet; store it as plain text.
function safe(v) {
  if (v instanceof Date) return v;
  const s = v == null ? '' : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
