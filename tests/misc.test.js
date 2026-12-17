(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
TRACE.length = 0;
for (let i = 0; i < 30; i++) { applyState({ reported: { active: 1, targetTemp: 90, remainingTime: 240 - i, wifiRSSI: -50 - i % 3, msgId: i, statusCodes: 0 }, timestamp: __T }, { data: { temperature: 80, heatOn: 1, remainingTime: 240 - i }, timestamp: __T }); __T += 10000; }
const h = TRACE.filter(e => e.k === "heater").length;
ok(h <= 2, "real applyState: 5 min of clock-only polls = " + h + " heater lines (was 30)");
for (let i = 0; i < 40; i++) { applyState({ reported: { active: 1, targetTemp: 90, statusCodes: 0 }, timestamp: __T }, { data: { temperature: 80, heatOn: 1 }, timestamp: __T }); __T += 10000; }
ok(TRACE.filter(e => e.k === "heater").length - h >= 1, "a keep-alive line still lands every 5 min");
applyState({ reported: { active: 1, targetTemp: 90, statusCodes: 0 }, timestamp: __T }, { data: { temperature: 81, heatOn: 1 }, timestamp: __T });
ok(TRACE[TRACE.length - 1].data.temperature === 81, "a real change is kept right away");
openSettings(); ok($("setWidget").classList.contains("hidden"), "widget-key button hidden on the wall tablet");
if (typeof process === "undefined") {} 
if (__ls.size >= 0) { const r = store.set("trace", [1]); ok(globalThis.__FULLMODE ? (r === false && store.full === true) : r === true, "a failed save reports itself (" + r + ")"); }
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})().catch(e => console.log("TEST CRASH", e.stack));
