(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
const steps = {}; for (let k = 10; k < 110; k++) steps[k] = [1, 8]; store.set("climb", steps);   // learned: 1 min per °C
const fix0 = 1.14, fixNow = () => store.get("fix", {}).cold[0];
// run one heat-up: start at 20 C aiming for tgt0, change the target to tgt1 at temp `atC`, climb 0.8 C/min until ready
function heat(tgt0, tgt1, atC) {
  store.set("fix", { cold: [fix0, 8] }); S.active = true; S.atTemp = false; S.temp = 20; S.target = tgt0; S.lastOk = now();
  store.set("guess", { cold: true, startC: 20, made: wall(), at: 0 }); climb = null;
  for (let i = 0; i < 400; i++) { if (tgt1 != null && S.temp >= atC) S.target = tgt1; learnClimb(); const g = store.get("guess", null); if (g.done) return g;
    __T += 60000; S.lastOk = now(); S.temp = Math.round((S.temp + 0.8) * 10) / 10; }
  return store.get("guess", null); }
let g = heat(105, 90, 60);   // Dec 19: guess made for 221F, target turned down to 194F on the way up
ok(g.tgt === 105 && g.bad === true, "guess keeps the 105 C (221F) target it was made for and is thrown out when the target is turned down");
ok(Math.abs(fixNow() - fix0) < 1e-9, "a turned-down target doesn't drag the correction down (stays x1.14, got x" + fixNow().toFixed(3) + ")");
g = heat(90, null);           // steady target: still learns
ok(g.done && !g.bad && fixNow() !== fix0, "same target all the way: guess is scored and the correction learns (x" + fixNow().toFixed(3) + ")");
g = heat(90, 105, 60);        // target turned up: scored when the room hits the target the guess was for
ok(g.done && !g.bad && g.tgt === 90 && S.temp < 95, "target turned up: guess checked when the room hit its own 90 C (at " + S.temp + " C), not 105 C");
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})();
