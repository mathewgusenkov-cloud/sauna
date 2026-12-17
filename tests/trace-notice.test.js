(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
// heater log: polls where only the clock fields move are skipped, real changes are kept, a keep-alive every 5 min
const st = r => ({ data: { getDeviceState: { desired: "{}", reported: JSON.stringify(r), timestamp: String(__T) } } });
TRACE.length = 0; traceLast = "";
const writesBefore = [...__ls.keys()].length;
let saves = 0; const realSet = store.set; store.set = (k, v) => { if (k === "trace") saves++; return realSet.call(store, k, v); };
for (let i = 0; i < 30; i++) { const r = { active: 1, targetTemp: 90, remainingTime: 240 - i, wifiRSSI: -50 - (i % 3), msgId: i }; const d = { temperature: 80, heatOn: 1, remainingTime: 240 - i, timestamp: __T };
  traceLast === "" ; const key = JSON.stringify([quiet(r), quiet(d)]); if (key !== traceLast || now() - traceAt > 300000) { traceLast = key; traceAt = now(); trace("heater", { state: r, data: d }); } __T += 10000; }
ok(TRACE.length === 1, "30 polls with only the clock moving = 1 heater line (" + TRACE.length + ")");
ok(saves === 0, "heater lines wait for the once-a-minute save");
traceSave(); ok(saves === 1 && traceDirty === false, "the minute save writes once");
trace("sent", { payload: { active: 0 } }); ok(saves === 2, "commands save at once");
store.set = realSet;
// the sticky notice clears itself once the sauna reports off, and only that notice
const shown = () => $("notice").classList.contains("show");
notify("The sauna may still be on", "x", 30000, "maybeOn"); ok(noticeId === "maybeOn" && shown(), "may-still-be-on notice up");
applyState({ reported: { active: 0 }, timestamp: __T }, { data: { temperature: 60 }, timestamp: __T });
ok($("noticeT").textContent === "The sauna is off", "replaced by 'The sauna is off' (" + $("noticeT").textContent + ")");
notify("Couldn't reach the sauna", "y"); applyState({ reported: { active: 0 }, timestamp: __T }, { data: {}, timestamp: __T });
ok($("noticeT").textContent === "Couldn't reach the sauna", "other notices are left alone");
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})().catch(e => console.log("TEST CRASH", e.stack));
