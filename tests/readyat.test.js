(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
store.set("climb", {}); modelK = null;
const m1 = minutesToReady(20, 90, null), m2 = minutesToReady(20, 101, null);
ok(isFinite(m1) && m1 > 30 && m1 < 150, "nothing learned yet: the curve still gives a time (20 -> 90 C: " + Math.round(m1) + " min)");
ok(m2 > m1, "a hotter target takes longer (" + Math.round(m2) + " > " + Math.round(m1) + " min)");
const steps = {}; for (let c = 20; c < 60; c++) steps[c] = [2.5, 8]; store.set("climb", steps); modelK = null;
ok(heatK() < CFG.heatK, "a slow room bends the curve slower for the steps not seen yet (k " + heatK().toFixed(4) + " < " + CFG.heatK + ")");
ok(minutesToReady(20, 90, null) > m1 + 30, "learned slow steps make the whole estimate longer");
// off screen: Hold to start gets the "ready at if started now" line
S.active = false; S.phase = "idle"; S.temp = 20; S.target = 90; renderExtras(false, 0, null, true);
ok(!$("pre").classList.contains("hidden") && /\d:\d\d/.test($("preV").textContent), "off: ready-at line shows under Hold to start: " + $("preV").textContent);
renderExtras(false, 0, null, false); ok($("pre").classList.contains("hidden"), "off and can't reach the sauna: no line");
S.active = true; renderExtras(false, 240, 40, true); ok($("pre").classList.contains("hidden") && !$("tReady").classList.contains("hidden") && /\d:\d\d/.test($("tReadyV").textContent), "on: Ready at under the target: " + $("tReadyV").textContent);
renderExtras(true, 240, null, true); ok($("tReady").classList.contains("hidden"), "on and ready: line under the target goes away");
// the clock doesn't flicker by a minute between readings
const a = readyAt("t", 40); __T += 10000; const b = readyAt("t", 40.6); __T += 10000; const c = readyAt("t", 44);
ok(a === b, "a 1-min wobble keeps the same time (" + a + ")"); ok(c !== a, "a real 4-min change moves it (" + c + ")");
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})();
