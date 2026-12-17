(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
const sentCmds = []; const realSend = sendCmd; sendCmd = (p, why) => { sentCmds.push({ p, why }); };
store.set("preDry", 79);                 // stale value left from an old dry-out (174F)
const tick = (rep, temp) => { applyState({ reported: Object.assign({ statusCodes: 0 }, rep), timestamp: __T }, { data: { temperature: temp, heatOn: 1 }, timestamp: __T }); __T += 10000; };
for (let i = 0; i < 6; i++) tick({ active: 1, targetTemp: 102, onTime: 240 }, 100);   // normal session at 216F
ok(store.get("preDry", null) === 102, "running session's target (102C / 216F) is remembered on this panel");
for (let i = 0; i < 6; i++) tick({ active: 1, targetTemp: 82, onTime: 60 }, 95);      // dry-out started on another panel
ok(store.get("preDry", null) === 102, "dry-out started elsewhere does not overwrite the remembered target");
__T += 120000; for (let i = 0; i < 3; i++) tick({ active: 0, targetTemp: 82, onTime: 60 }, 70);   // dry-out finished
const fix = sentCmds.find(c => c.why === "after dry-out");
ok(!!fix, "after the dry-out the panel sends its fix-up command");
ok(fix && fix.p.targetTemp === 102, "target restored to 102C (216F), not the stale 79C (174F): sent " + (fix && fix.p.targetTemp));
ok(fix && fix.p.onTime === 240, "next session length back to 4 hr");
sendCmd = realSend;
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})();
