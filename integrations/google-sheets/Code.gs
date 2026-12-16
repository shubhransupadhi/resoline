/**
 * Resoline Techbis: website lead receiver (Google Apps Script).
 *
 * Paste this into Extensions > Apps Script of the "Resoline Website Leads"
 * Google Sheet, then deploy it as a Web app (see SETUP.md next to this file).
 *
 * Script properties (Project Settings > Script properties):
 *   LEAD_SECRET   required. Same value as LEAD_SHEET_SECRET in Vercel.
 *   NOTIFY_EMAIL  optional. Comma-separated inboxes to alert. Defaults to the
 *                 Google account that owns the script.
 */

var SHEET_NAME = 'Leads';
var HEADERS = ['Received (IST)', 'Lead ID', 'Name', 'Email', 'Phone', 'Company',
               'Product / Solution', 'Project scope', 'Page', 'Status', 'Notes'];

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty('LEAD_SECRET');
    if (!secret || body.secret !== secret) return reply_({ ok: false, error: 'unauthorized' });

    var lead = body.lead || {};
    if (!lead.name || !lead.email) return reply_({ ok: false, error: 'missing fields' });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet = getSheet_();
      if (isDuplicate_(sheet, lead.id)) return reply_({ ok: true, duplicate: true });
      sheet.appendRow([
        Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm'),
        safe_(lead.id), safe_(lead.name), safe_(lead.email), safe_(lead.phone),
        safe_(lead.company), safe_(lead.product), safe_(lead.scope), safe_(lead.sourceUrl),
        'New', ''
      ]);
    } finally {
      lock.releaseLock();
    }

    notify_(lead, props.getProperty('NOTIFY_EMAIL'));
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: String(err && err.message || err) });
  }
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function isDuplicate_(sheet, id) {
  if (!id || sheet.getLastRow() < 2) return false;
  var start = Math.max(2, sheet.getLastRow() - 200);
  var ids = sheet.getRange(start, 2, sheet.getLastRow() - start + 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (ids[i][0] === id) return true;
  return false;
}

// Stop spreadsheet formula injection (=, +, -, @ at the start of a cell).
function safe_(v) {
  var s = String(v == null ? '' : v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function notify_(lead, to) {
  var recipients = to || Session.getEffectiveUser().getEmail();
  if (!recipients) return;
  var subject = 'New website enquiry: ' + (lead.product || 'General') + ' from ' + lead.name;
  var lines = [
    'A new quote request came in from resoline.in.',
    '',
    'Name:    ' + lead.name,
    'Email:   ' + lead.email,
    'Phone:   ' + lead.phone,
    'Company: ' + (lead.company || '-'),
    'Product: ' + (lead.product || '-'),
    '',
    'Project scope:',
    lead.scope || '-',
    '',
    'Page: ' + (lead.sourceUrl || '-'),
    'Lead ID: ' + (lead.id || '-'),
    '',
    'All leads: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ];
  MailApp.sendEmail({ to: recipients, subject: subject, body: lines.join('\n'), replyTo: lead.email });
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to authorise Sheets + Gmail and see a test row. */
function testLead() {
  var props = PropertiesService.getScriptProperties();
  var res = doPost({ postData: { contents: JSON.stringify({
    secret: props.getProperty('LEAD_SECRET'),
    lead: { id: 'test_' + Date.now(), name: 'Test Lead', email: 'test@example.com', phone: '+91 90000 00000',
            product: 'Setup test', scope: 'Delete this row.', sourceUrl: 'editor' }
  }) } });
  Logger.log(res.getContent());
}
