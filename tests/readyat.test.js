(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
const f2cc = f => (f - 32) / 1.8, near = (a, b, d, m) => ok(Math.abs(a - b) <= d, m + " (" + Math.round(a) + " vs " + b + " min)");
// the model against the logged sessions (start temp, target, real minutes to ready)
near(minutesToReady(f2cc(66), f2cc(174), 0), 62, 5, "Dec 18: 66 -> 174F");
near(minutesToReady(f2cc(64), f2cc(205), 0), 76, 6, "Dec 20: 64 -> 205F");
// same answer on any panel: the phone opened 20 min in sees the same temp and the same heater timer as the wall
S.active = true; S.phase = "idle"; S.target = f2cc(198); S.temp = f2cc(100); S.onTime = 240; S.remaining = 220; S.atTemp = false;
const wallEta = eta(); ok(wallEta === eta(), "eta is the same for every panel at the same reading: " + wallEta + " min");
near(wallEta, Math.round((195.3 - 100) / CFG.heatRateF), 1, "past the warm-up lag, it's just the climb left");
S.remaining = 238; ok(eta() > wallEta, "in the first minutes the warm-up lag is added");
// off screen: "Ready at" under Hold to start; on: under the target
S.active = false; S.temp = f2cc(61); renderExtras(false, 0, null, true);
ok(!$("pre").classList.contains("hidden") && /\d:\d[05]/.test($("preV").textContent), "off: Ready at under Hold to start, to the nearest 5 min: " + $("preV").textContent);
renderExtras(false, 0, null, false); ok($("pre").classList.contains("hidden"), "off and can't reach the sauna: no line");
S.active = true; S.remaining = 220; renderExtras(false, 220, 40, true); ok($("pre").classList.contains("hidden") && !$("tReady").classList.contains("hidden"), "on: Ready at under the target: " + $("tReadyV").textContent);
renderExtras(true, 220, null, true); ok($("tReady").classList.contains("hidden"), "on and ready: line goes away");
// steady: a 2-min wobble keeps the time, a real 6-min change moves it
const a = readyAt("t", 40); __T += 10000; const b = readyAt("t", 41.5); __T += 10000; const c = readyAt("t", 47);
ok(a === b, "a small wobble keeps " + a); ok(c !== a, "a real change moves it to " + c);
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})();
