// Simulated wall tablet for the tests: runs the panel file in Node with a stand-in page, a fake clock and a fake network.
// Usage: node tests/harness.mjs index.html tests/<name>.test.js
import vm from "node:vm"; import fs from "node:fs";
const html = fs.readFileSync(process.argv[2], "utf8");
const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
// a do-nothing object that stands in for any DOM or WebGL thing the panel touches
const fn = function () {}; const ANY = new Proxy(fn, { get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === "then") return undefined; if (k === "length") return 0; if (k === Symbol.iterator) return function* () {}; return ANY; }, apply() { return ANY; }, construct() { return ANY; }, set() { return true; } });
const els = new Map(); const mkEl = id => { const cls = new Set(); return new Proxy({ id, textContent: "", classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c), toggle: (c, on) => { (on === undefined ? !cls.has(c) : on) ? cls.add(c) : cls.delete(c); } } }, { get(t, k) { return k in t ? t[k] : ANY[k]; }, set(t, k, v) { t[k] = v; return true; } }); };
const doc = new Proxy({ getElementById: id => { if (!els.has(id)) els.set(id, mkEl(id)); return els.get(id); } }, { get(t, k) { return k in t ? t[k] : ANY[k]; } });
const ls = new Map(); const sent = [];
const ctx = { console, setTimeout: (f, ms) => 0, clearTimeout() {}, setInterval() { return 0; }, clearInterval() {}, Date: class extends Date { static now() { return ctx.__T; } }, Math, AbortController, AbortSignal, JSON, Promise, performance: { timeOrigin: 0, now: () => ctx.__T }, URL, URLSearchParams, TextEncoder, TextDecoder, crypto: globalThis.crypto, atob, btoa,
  localStorage: { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => { if (process.env.FULL && k === "sauna.trace") throw new Error("QuotaExceeded"); ls.set(k, String(v)); }, removeItem: k => ls.delete(k) },
  document: doc, navigator: { userAgent: "node" }, location: { search: "", href: "https://x/sauna/", reload() {} }, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {}, innerWidth: 800, innerHeight: 1280, devicePixelRatio: 1, screen: ANY, history: ANY, Image: function () { return ANY; }, ResizeObserver: function () { return ANY; }, getComputedStyle: () => ANY,
  fetch: async (url, opt) => { if (!String(url).includes("script.google")) throw new Error("offline"); sent.push({ url, body: JSON.parse(opt.body) }); return { ok: true, status: 200, json: async () => ({ ok: true }) }; } };
ctx.__T = 1_000_000_000_000; ctx.__FULLMODE = !!process.env.FULL; ctx.window = ctx; ctx.self = ctx; ctx.fully = { getBatteryLevel: () => 90 };
vm.createContext(ctx);
for (const b of blocks) { try { vm.runInContext(b, ctx); } catch (e) { console.log("boot threw (expected with a stub DOM):", String(e.message).slice(0, 100)); } }
ctx.__sent = sent; ctx.__ls = ls;
vm.runInContext(fs.readFileSync(process.argv[3], "utf8"), ctx);
