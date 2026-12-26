(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
// 1.8.3: the heater's "at temp" flag (status bit 32) stays on after the target is raised, so it can't be trusted past a raise
const tick = (active, tgt, temp, sc) => { applyState({ reported: { active, targetTemp: tgt, onTime: 240, statusCodes: sc }, timestamp: __T }, { data: { temperature: temp, heatOn: 1, remainingTime: 200 }, timestamp: __T }); __T += 10000; };
S.phase = "idle";
tick(1, 93, 92, 202028); ok(isReady(), "92 with target 93: ready");
tick(1, 93, 82, 202028); ok(isReady(), "82 with target 93 (door opened): still ready");
tick(1, 97, 82, 202028); ok(!isReady() && eta() != null, "82 with target raised to 97: not ready, ready in " + eta() + " min");
renderView(); ok(!$("tReady").classList.contains("hidden"), "after the raise the Ready at line comes back: " + $("tReadyV").textContent);
tick(1, 93, 82, 202028); ok(isReady(), "82 with target back at 93: ready");
tick(1, 97, 96, 202028); ok(isReady(), "96 with target 97: ready again");
tick(0, 97, 60, 0); ok(!isReady(), "off: not ready");
tick(1, 99, 88, 202028); ok(isReady(), "panel opened mid-session, flag already on: ready at 88 with target 99");
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})();
