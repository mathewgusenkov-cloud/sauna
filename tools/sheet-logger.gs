/**
 * Goose Sauna session log: Google Apps Script web app that receives the wall tablet's records
 * and writes them into this spreadsheet. Paste into Extensions > Apps Script of the "Goose Sauna Log" sheet,
 * then Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. Put the /exec URL in CFG.logUrl.
 *
 * Safety: write-only. There is no way to read the sheet through this URL. The first tablet that posts is
 * remembered, and records from any other device id are refused. Batches are size-limited and checked.
 * Nothing here can reach the heater.
 */
const TABS = {
  Samples: ["Time", "Session", "Temp °F", "Target °F", "Heating", "Ready", "Ready in (min)", "Time left (min)", "Status", "Dry-out"],
  Sessions: ["Started", "Ended", "Minutes", "Start °F", "Target °F", "Peak °F", "Peak at (min)", "Ready at (min)", "First guess (min)", "Guess made at (min)", "Guess off by (min)", "Ended by", "Panel version"],
  Events: ["Time", "Kind", "Session", "Detail", "Panel version"],
};
const F = c => (typeof c === "number" ? Math.round((c * 9) / 5 + 32) : "");
const when = t => new Date(t);
const reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: "bad json" }); }
  if (!body || body.v !== 1 || !Array.isArray(body.recs) || body.recs.length > 500) return reply({ ok: false, error: "bad batch" });
  const dev = String(body.dev || "").slice(0, 64), ver = String(body.ver || "").slice(0, 16);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const props = PropertiesService.getScriptProperties();
    const known = props.getProperty("DEVICE");
    if (!known) props.setProperty("DEVICE", dev); else if (known !== dev) return reply({ ok: false, error: "unknown device" });
    let lastN = Number(props.getProperty("LAST_N") || 0), lastT = Number(props.getProperty("LAST_T") || 0);
    const ss = SpreadsheetApp.getActiveSpreadsheet(), rows = { Samples: [], Sessions: [], Events: [] };
    for (const r of body.recs) {
      if (!r || typeof r.t !== "number" || typeof r.k !== "string") continue;
      if (r.n <= lastN && r.t <= lastT) continue;   // already written (the tablet re-sent a batch); a reset tablet restarts n but its times are newer
      lastN = Number(r.n) || 0; lastT = Math.max(lastT, r.t);
      if (r.k === "s") rows.Samples.push([when(r.t), when(r.id), F(r.c), F(r.tgt), r.heat ? "yes" : "", r.rdy ? "yes" : "", r.eta == null ? "" : r.eta, r.rem == null ? "" : r.rem, r.st == null ? "" : r.st, r.dry ? "yes" : ""]);
      else if (r.k === "end") rows.Sessions.push([when(r.id), when(r.t), r.min, F(r.startC), F(r.tgt), F(r.peak), num(r.peakMin), num(r.readyMin), num(r.eta0), num(r.eta0Min),
        r.readyMin != null && r.eta0 != null && r.eta0Min != null ? r.readyMin - r.eta0Min - r.eta0 : "", String(r.why || ""), ver]);
      else rows.Events.push([when(r.t), r.k, r.id ? when(r.id) : "", JSON.stringify(strip(r)).slice(0, 2000), ver]);
    }
    for (const name in rows) if (rows[name].length) {
      const sh = tab(ss, name), at = sh.getLastRow() + 1, need = at + rows[name].length - 1;
      if (need > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), need - sh.getMaxRows() + 1000);   // a new tab has 1000 rows; writing past the end throws
      sh.getRange(at, 1, rows[name].length, TABS[name].length).setValues(rows[name]);
    }
    props.setProperties({ LAST_N: String(lastN), LAST_T: String(lastT) });
    return reply({ ok: true, n: body.recs.length });
  } finally { lock.releaseLock(); }
}
function num(x) { return x == null ? "" : x; }
function strip(r) { const o = Object.assign({}, r); delete o.n; delete o.t; delete o.k; delete o.id; return o; }
function tab(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight("bold"); sh.setFrozenRows(1); }
  return sh;
}
/** Run once by hand after a tablet is replaced, so the new tablet is accepted. */
function forgetTablet() { PropertiesService.getScriptProperties().deleteAllProperties(); }
