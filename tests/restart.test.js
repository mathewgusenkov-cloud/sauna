(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
// 1.8.5: the Xenio starts on the session length it already holds; a start sent with onTime 240 right after a dry-out still runs 60 min
const H = { active: 0, targetTemp: 82, onTime: 60, rem: 0 }, starts = [];
sendCmd = async (p, why) => { if ("active" in p) { if (p.active) { starts.push(p); H.rem = H.onTime; } H.active = p.active ? 1 : 0; }   // clock comes from what it already held
  if ("targetTemp" in p) H.targetTemp = p.targetTemp; if ("onTime" in p) H.onTime = p.onTime; return true; };
const poll = () => { applyState({ reported: { active: H.active, targetTemp: H.targetTemp, onTime: H.onTime, statusCodes: 0 }, timestamp: wall() }, { data: { temperature: 30, heatOn: H.active, remainingTime: H.rem }, timestamp: wall() }); S.repFrom = now(); checkPending(); };
const run = sec => { for (let i = 0; i < sec; i++) { __T += 1000; poll(); } };
const reset = (on, tgt) => { Object.assign(H, { active: 0, targetTemp: tgt, onTime: on, rem: 0 }); starts.length = 0; dry = null; startPrep = null; delete pending.active; S.phase = "idle"; S.active = false; S.rep.active = false; hold.active = 0; hold.target = 0; onTimeFixAt = now(); poll(); S.target = tgt; };   // onTimeFixAt: the idle fix-up after a dry-out hasn't had its chance yet (Jan 1: restart 5 sec after the cancel)
Object.assign(S, { signedIn: true, lastOk: now(), online: true, deviceOk: true, door: false }); store.set("preDry", 91);

reset(60, 82); start(); run(20);
ok(starts.length === 1, "restart after a cancelled dry-out: one start sent (" + starts.length + ")");
ok(H.rem === 240 && H.targetTemp === 91, "it runs 4 hr at the session's target: " + H.rem + " min, " + H.targetTemp + "C");

reset(60, 82); start(); __T += 1000; stop(); run(20);
ok(starts.length === 0, "stopped 1 sec into the wait: no start ever sent (" + starts.length + ")");

reset(240, 91); start();
ok(starts.length === 1 && starts[0].onTime === 240, "4 hr already set: the start goes out at once");

reset(60, 82); H.onTime = 60; let seen = 0; const real = sendCmd; sendCmd = async (p, why) => { if ("onTime" in p && !("active" in p)) { seen++; return true; } return real(p, why); };   // heater never takes the 4 hr setting
start(); run(14); const early = starts.length; run(3);
ok(early === 0 && starts.length === 1, "heater never reports 4 hr: it still starts once, after 15 sec (" + early + " then " + starts.length + ")");
sendCmd = real;

reset(240, 91); dry = { t: CFG.dryC, on: CFG.dryOnTime, stage: "starting" }; S.target = CFG.dryC; start();
ok(starts.length === 1 && starts[0].onTime === 60 && starts[0].targetTemp === CFG.dryC, "a dry-out start still goes out at 60 min, 180F");
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})();
