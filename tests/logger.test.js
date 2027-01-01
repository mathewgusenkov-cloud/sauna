(async () => {
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); globalThis.__fail = 1; } else console.log("ok   " + m); };
CFG.logUrl = "https://script.google.com/macros/s/TEST/exec"; logOn = null; api = { deviceId: "dev1" };

const tick = () => { logTick(0); };
// idle: nothing logged
S.rep.active = false; S.temp = 20; tick();
ok(logOn === true, "logs on the wall tablet with a URL set");
ok(LOGQ.filter(r => r.k !== "hb").length === 0, "nothing logged while the sauna is off");
// start, then 30 minutes of 10 s polls climbing 20 -> 90 C
S.rep.active = true; S.active = true; S.target = 90; S.rep.target = 90; S.heatOn = true; S.remaining = 240;
for (let i = 0; i <= 180; i++) { S.temp = Math.min(90, 20 + i * 0.5); tick(); __T += 10000; }
const starts = LOGQ.filter(r => r.k === "start"), samples = LOGQ.filter(r => r.k === "s");
ok(starts.length === 1, "one start record");
ok(samples.length >= 29 && samples.length <= 31, "about one sample a minute (" + samples.length + ")");
ok(samples.every(r => r.id === starts[0].id && typeof r.c === "number" && r.tgt === 90), "samples carry session id, temp and target");
// stop
S.rep.active = false; S.active = false; tick();
const end = LOGQ.find(r => r.k === "end");
ok(end && end.min === 30 && end.peak === 90 && end.tgt === 90 && end.startC === 20, "end summary: " + JSON.stringify(end));
ok(end.why === "panel", "end reason recorded"); ok(end.readyMin === 23 && end.eta0 != null && end.eta0Min <= 3, "ready time and first estimate recorded");
ok(sess === null && JSON.parse(__ls.get("sauna.sess")) === null, "session cleared");
// target raised mid-session: the summary logs the target it ran at (Dec 18 logged 174 with a 199 peak)
S.rep.active = true; S.active = true; S.rep.target = 79; S.target = 79; S.temp = 30; tick(); __T += 61000;
S.rep.target = 102; S.target = 102; for (let i = 0; i < 5; i++) { S.temp += 5; tick(); __T += 61000; }
S.rep.active = false; S.active = false; tick();
const end2 = LOGQ.filter(r => r.k === "end").pop();
ok(end2 && end2.tgt === 102, "end summary keeps the raised target (102), not the start one (79): " + (end2 && end2.tgt));
// 1.8.2: first guess scored at the target it got ready at (Dec 23: guessed for 221F, ready at 180F)
S.rep.active = true; S.active = true; S.atTemp = false; S.onTime = 240; S.remaining = 240; S.rep.target = 105; S.target = 105; S.temp = 17; tick(); const g221 = sess.eta0; __T += 60 * 60000;
S.rep.target = 82; S.target = 82; S.temp = 81; tick(); __T += 60000;
S.rep.active = false; S.active = false; tick();
const end3 = LOGQ.filter(r => r.k === "end").pop();
ok(end3.readyMin === 60 && end3.eta0 === Math.round(minutesToReady(17, 82, 0)) && end3.eta0 < g221, "guess re-worked for the target it got ready at (" + g221 + " -> " + end3.eta0 + " min)");
S.rep.active = true; S.active = true; S.remaining = 240; S.rep.target = 105; S.target = 105; S.temp = 17; tick(); __T += 60 * 60000;
S.rep.target = 82; S.target = 82; S.temp = 90; tick(); __T += 60000; S.rep.active = false; S.active = false; tick();
const end4 = LOGQ.filter(r => r.k === "end").pop();
ok(end4.readyMin === 60 && end4.eta0 === null && end4.eta0Min === null, "target dropped below the room: guess left blank");
// 1.8.4: a normal session set to 180F (82C, same as the dry-out temp) logs that target; dry-out settings arriving with the stop don't replace it
S.rep.active = true; S.active = true; S.onTime = 240; S.remaining = 240; S.rep.target = 91; S.target = 91; S.temp = 90; tick(); __T += 61000;
S.rep.target = 82; S.target = 82; tick(); __T += 61000; S.rep.active = false; S.active = false; tick();
const end5 = LOGQ.filter(r => r.k === "end").pop();
ok(end5.tgt === 82, "summary logs a 180F target in a normal session: " + end5.tgt);
S.rep.active = true; S.active = true; S.rep.target = 91; S.target = 91; tick(); __T += 61000;
S.rep.active = false; S.active = false; S.rep.target = 82; S.target = 82; S.onTime = 60; tick(); S.onTime = 240;
const end6 = LOGQ.filter(r => r.k === "end").pop();
ok(end6.tgt === 91, "dry-out settings seen with the stop leave the session's target alone: " + end6.tgt);
// a reload mid-session keeps the session going
S.rep.active = true; S.temp = 40; tick(); const id2 = sess.id; __T += 61000; tick();
ok(JSON.parse(__ls.get("sauna.sess")).id === id2, "running session saved so a reload continues it");
S.rep.active = false; S.active = false; tick();
// sending: batches leave the queue only when the sheet says ok
await new Promise(r => setTimeout ? r() : r()); await logFlush(); await new Promise(r => r());
for (let i = 0; i < 5 && LOGQ.length; i++) { logSending = false; logWaitUntil = 0; await logFlush(); }
ok(__sent.length > 0 && __sent[0].body.dev === "dev1" && __sent[0].body.ver === VERSION && __sent[0].body.recs.length <= 200, "batch posted with device, version, <=200 records");
ok(LOGQ.length === 0, "queue empties after the sheet confirms");
// a failed send keeps the records
LOGQ.push({ t: 1, k: "s" }); const saved = fetch; fetch = async () => ({ ok: false, status: 500, json: async () => null }); logSending = false; logWaitUntil = 0; await logFlush();
ok(LOGQ.length === 1 && logWaitUntil > now(), "failed send keeps records and backs off"); fetch = saved;
// glitches
log("stop NOT confirmed"); log("start confirmed");
ok(LOGQ.filter(r => r.k === "err").length === 1, "a glitch line is sent, a normal line is not");
// commands
const before = LOGQ.length; logRec("cmd", { p: { active: 1 }, why: "t", ok: 1 }); ok(LOGQ.length === before + 1, "commands queue");
// demo never logs
api = new MockHarvia(true); const n = LOGQ.length; S.rep.active = true; tick(); __T += 61000; tick(); ok(LOGQ.length === n, "demo mode never logs");
// the heater limits are untouched
ok(CFG.maxC === 105 && CFG.dryC === 82 && CFG.dryMin === 50 && CFG.sessionMin === 240, "heater limits unchanged");
console.log(globalThis.__fail ? "SOME FAILED" : "ALL PASSED");
})().catch(e => console.log("TEST CRASH", e.stack));
