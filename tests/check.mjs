// Run with:  node tests/check.mjs
// Static checks on the panel file, then the behavior tests in a simulated tablet (no browser, no heater, no network).
import fs from "node:fs"; import { execFileSync } from "node:child_process"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let bad = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) bad++; };
const tablet = fs.readFileSync(path.join(root, "index.html"), "utf8"), phone = fs.readFileSync(path.join(root, "phone/index.html"), "utf8");
ok(tablet === phone, "tablet and phone files are identical (run tools/sync.sh after editing index.html)");
const scripts = [...tablet.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((s, i) => { try { new Function(s); ok(true, "script " + i + " parses"); } catch (e) { ok(false, "script " + i + " parses: " + e.message); } });
const app = scripts[scripts.length - 1];
const ver = (app.match(/const VERSION = "([\d.]+)"/) || [])[1];
ok(!!ver && tablet.includes("build " + ver), "header comment matches VERSION " + ver);
ok(fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8").includes("## " + ver), "CHANGELOG has an entry for " + ver);
ok(!/if \(false\b/.test(app), "no switched-off code paths left in");
ok(tablet.includes("SAUNA PANEL"), "nightly reload marker present");
// heater limits: these go to the heater, so a change must be deliberate. Update this line only on purpose.
const cfg = k => (app.match(new RegExp("\\b" + k + ": ([\\d.]+)")) || [])[1];
ok(cfg("maxC") === "105" && cfg("dryC") === "82" && cfg("dryMin") === "50" && cfg("sessionMin") === "240", "heater limits unchanged (maxC 105, dryC 82, dryMin 50, sessionMin 240)");
for (const t of ["logger", "trace-notice", "misc", "drypredry", "readyat", "readylatch", "restart"]) {
  const out = execFileSync(process.execPath, [path.join(root, "tests/harness.mjs"), path.join(root, "index.html"), path.join(root, "tests/" + t + ".test.js")], { encoding: "utf8" });
  const lines = out.split("\n").filter(l => /^(ok|FAIL|TEST CRASH|ALL PASSED|SOME FAILED)/.test(l)); lines.forEach(l => /^(ok|FAIL)/.test(l) && console.log("     " + l));
  ok(out.includes("ALL PASSED"), t + " behavior tests");
}
{ let out = ""; try { out = execFileSync(process.execPath, [path.join(root, "tests/sheet-logger.test.mjs")], { encoding: "utf8" }); } catch (e) { out = String(e.stdout); }
  out.split("\n").filter(l => /^(ok|FAIL)/.test(l)).forEach(l => console.log("     " + l)); ok(out.includes("ALL PASSED"), "sheet receiver tests"); }
console.log(bad ? bad + " FAILED" : "all checks passed"); process.exit(bad ? 1 : 0);
