/**
 * Saves every website sign-up (free class, championship entry, contact) to this Google Sheet.
 * Setup, once (5 minutes):
 *  1. Create a Google Sheet. Extensions > Apps Script. Paste this file. Save.
 *  2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy.
 *  3. Copy the web app URL into SITE.signupEndpoint in src/site.ts, then rebuild.
 * Each form gets its own tab (join, champ, contact), created automatically.
 */
function doPost(e) {
  var p = e.parameter || {};
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tab = String(p.form || 'signups').replace(/[^a-z0-9_-]/gi, '').slice(0, 30) || 'signups';
  var sh = ss.getSheetByName(tab) || ss.insertSheet(tab);
  var skip = { form: 1, ref: 1, text: 1 };
  var keys = Object.keys(p).filter(function (k) { return !skip[k]; }).sort();
  if (sh.getLastRow() === 0) sh.appendRow(['Received', 'Reference'].concat(keys).concat(['Message']));
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  keys.forEach(function (k) { if (head.indexOf(k) < 0) { sh.getRange(1, head.length + 1).setValue(k); head.push(k); } });
  var row = head.map(function (h) {
    if (h === 'Received') return new Date();
    if (h === 'Reference') return p.ref || '';
    if (h === 'Message') return p.text || '';
    return p[h] || '';
  });
  sh.appendRow(row);
  return ContentService.createTextOutput('ok');
}
