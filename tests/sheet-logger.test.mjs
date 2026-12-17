// Runs tools/sheet-logger.gs against a fake spreadsheet: device lock, duplicate batches, a reset tablet.
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const sheets = {}, props = {};
const mkSheet = name => { const rows = []; return { rows, getRange: (r, c, n, w) => ({ setValues: v => { if (r === 1) rows.header = v[0]; else rows.push(...v); return { setFontWeight() {} }; }, setFontWeight() {} }), getLastRow: () => rows.length + 1, setFrozenRows() {} }; };
const ctx = { JSON, Math, Date, String, Number, Object, Array,
  ContentService: { createTextOutput: t => ({ t, setMimeType() { return JSON.parse(t); } }), MimeType: { JSON: 1 } },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => (props[k] = v), setProperties: o => Object.assign(props, o), deleteAllProperties: () => { for (const k in props) delete props[k]; } }) },
  SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = mkSheet(n)) }) } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root, "tools/sheet-logger.gs"), "utf8"), ctx);
const post = b => ctx.doPost({ postData: { contents: JSON.stringify(b) } });
let bad = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) bad++; };
const T = 1_700_000_000_000, id = T;
const batch = [{ n: 1, t: T, k: "start", id, c: 20, tgt: 90 }, { n: 2, t: T + 60000, k: "s", id, c: 40, tgt: 90, heat: 1, eta: 25, rem: 239 }, { n: 3, t: T + 1800000, k: "end", id, min: 30, startC: 20, tgt: 90, peak: 90, peakMin: 23, readyMin: 23, eta0: 21, eta0Min: 2, why: "panel" }];
ok(post({ v: 1, dev: "tab1", ver: "1.6.0", recs: batch }).ok === true, "first batch accepted");
ok(sheets.Samples.rows.length === 1 && sheets.Samples.rows[0][2] === 104, "sample written in °F (40°C = 104°F)");
ok(sheets.Sessions.rows.length === 1 && sheets.Sessions.rows[0][5] === 194 && sheets.Sessions.rows[0][10] === 0, "session summary: peak 194°F, guess off by 0 min");
ok(sheets.Events.rows.length === 1, "start goes to Events");
post({ v: 1, dev: "tab1", ver: "1.6.0", recs: batch });
ok(sheets.Samples.rows.length === 1 && sheets.Sessions.rows.length === 1, "a re-sent batch is not written twice");
ok(post({ v: 1, dev: "other", ver: "1.6.0", recs: [{ n: 9, t: T + 9e6, k: "s", c: 1 }] }).ok === false, "another device is refused");
ok(post({ v: 1, dev: "tab1", ver: "1.6.0", recs: [{ n: 1, t: T + 9e6, k: "hb" }] }).ok === true && sheets.Events.rows.length === 2, "a reset tablet (numbers restart, newer times) is still written");
ok(post({ v: 1, dev: "tab1", recs: new Array(501).fill({}) }).ok === false && post("junk").ok === false, "oversized or bad batches refused");
console.log(bad ? "SOME FAILED" : "ALL PASSED"); process.exit(bad ? 1 : 0);
