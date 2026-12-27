/* LampOff salt-okunur plan sayfası.
   Uygulama (Salt-okunur link / QR) adresi şöyle kurar: /v/#v=1.<deflate-raw + base64url JSON> ya da 0.<base64url JSON>.
   Tarayıcı # sonrasını sunucuya göndermez; sayfa planı yalnız burada, cihazda açar.
   Linkteki her alan güvenilmez sayılır: yazılar textContent ile basılır, renk ve sayılar süzülür. */
(() => {
"use strict";
const DIL = window.LV_DIL, ADLAR = window.LV_ADLAR, TIP = window.LV_TIPLER, NESNE = window.LV_NESNE;
const $ = id => document.getElementById(id), NS = "http://www.w3.org/2000/svg";
const own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
const S = v => v == null || typeof v === "object" ? "" : String(v).slice(0, 2000);
const num = v => { v = +v; return isFinite(v) ? Math.max(-1e4, Math.min(1e4, v)) : 0; };
const hex = c => typeof c === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? c : "";
const arr = a => Array.isArray(a) ? a.filter(o => o && typeof o === "object") : [];

/* ---- dil ---- */
let dil = "en";
function dilSec() {
  let k = null; try { k = localStorage.getItem("lampoff-v-dil"); } catch (_) {}
  if (own(DIL, k)) return k;
  for (const l of navigator.languages || [navigator.language || ""]) { const s = l.toLowerCase().split("-")[0]; if (own(DIL, s)) return s; }
  return "en";
}
const L = k => DIL[dil][k];
const adet = n => { const f = L("n"); let k = "other"; try { k = new Intl.PluralRules(dil).select(n); } catch (_) {} return (f[k] || f.other).replace("{}", n); };
const tarih = d => { try { return new Intl.DateTimeFormat(dil === "ar" ? "ar-u-nu-latn" : dil === "fa" ? "fa-u-nu-latn" : dil, { dateStyle: "medium" }).format(d); } catch (_) { return d.toISOString().slice(0, 10); } };
const metre = v => { v = Math.round(v * 100) / 100; try { return v.toLocaleString(dil === "ar" || dil === "fa" ? "en" : dil); } catch (_) { return String(v); } };

/* ---- linki çöz ---- */
const SINIR = 20e6; // açılmış veri üst sınırı (bozuk ya da kötü niyetli link tarayıcıyı doldurmasın)
function b64(x) { const s = atob(x.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((x.length + 3) % 4)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
async function ac(u) {
  let d; try { d = new DecompressionStream("deflate-raw"); } catch (_) { throw "old"; }
  const w = d.writable.getWriter(); w.write(u).catch(() => {}); w.close().catch(() => {});
  const r = d.readable.getReader(), P = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > SINIR) { r.cancel().catch(() => {}); throw "bad"; } P.push(value); }
  const o = new Uint8Array(n); let i = 0; for (const p of P) { o.set(p, i); i += p.length; } return o;
}
async function coz(h) { let u = b64(h.slice(2)); if (h[0] === "1") u = await ac(u); return JSON.parse(new TextDecoder().decode(u)); }

/* ---- yalnız gösterilen alanlar kalsın ----
   Linkte ekrandaki listelerde olmayan bilgiler de gelebilir (rider notu, ses / input listesi, focus'u kimin bitirdiği…).
   Bunlar ne gösterilir ne de indirilen dosyaya yazılır. */
const UST = ["v", "stage", "pipes", "fixtures", "shapes", "texts", "meas", "groups", "fgroups", "objdefs", "customTypes", "nextId"];
const KUNYE = ["title", "venue", "date", "designer", "rev"];
function suz(P) {
  const o = {}; for (const k of UST) if (own(P, k) !== undefined) o[k] = P[k];
  for (const k of ["pipes", "fixtures", "shapes", "texts", "meas", "groups", "fgroups"]) o[k] = arr(o[k]);
  // Gerçek planlar bunun çok altında; daha büyüğü sayfayı kilitlemesin.
  if (o.fixtures.length > 5000 || o.pipes.length > 1000 || o.shapes.length + o.texts.length + o.meas.length > 5000) throw "bad";
  for (const f of o.fixtures) { delete f.fdone; delete f.fdoneAt; delete f.fdoneBy; delete f.kim; }
  const M = P.meta && typeof P.meta === "object" ? P.meta : {}; o.meta = {}; for (const k of KUNYE) o.meta[k] = S(own(M, k));
  o.stage = o.stage && typeof o.stage === "object" ? o.stage : { w: 12, d: 9 };
  if (typeof o.nextId !== "number") o.nextId = 1e6;
  return o;
}

/* ---- uygulamayla aynı kurallar ---- */
const chAd = c => { const n = +c; return Number.isInteger(n) && n >= 9e6 && n < 1e7 ? "C" + (n - 9e6) : S(c); };
const HAREKETLI = new Set(["wash", "spot", "beam"]);
const RENK = { profile: "#F29A1F", spot: "#FF5D8F", wash: "#5B9BFF", beam: "#B07CFF", par: "#FFC266", par64: "#FFC266", bar: "#43C59E", fresnel: "#F2D06B", pc: "#F2D06B", strobe: "#EDEDED", blinder: "#FFE08A", follow: "#FF7A45", hazer: "#8A9099", projector: "#8CB8FF", console: "#B9BEC6" };
const aciR = p => p.orient !== "v" && p.orient !== "z" ? num(p.ang) * Math.PI / 180 : 0;
function uclar(p) { const x = num(p.x), y = num(p.y), l = num(p.len) / 2; if (p.orient === "z") return [x, y, x, y]; const a = p.orient === "v" ? Math.PI / 2 : aciR(p), c = Math.cos(a) * l, s = Math.sin(a) * l; return [x - c, y - s, x + c, y + s]; }
function uzerinde(f, p) {
  if (f.fl && !f.tt) return false;
  const x = num(f.x), y = num(f.y), px = num(p.x), py = num(p.y), l = num(p.len) / 2 + .31;
  if (p.ring && f.rg != null && f.rg === p.ring.g) return Math.hypot(x - px, y - py) <= l;
  if (p.orient === "z") return Math.hypot(x - px, y - py) < .45;
  if (p.orient === "v") return Math.abs(x - px) < .03 && Math.abs(y - py) <= l;
  const a = aciR(p), dx = x - px, dy = y - py;
  return Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < .03 && Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) <= l;
}
let P = null, gizliGrup = new Set(), yer = new Map(), kule = new Map();
const gizli = o => !!o.hid || gizliGrup.has(o.grp);
const tipAd = f => { const c = arr(P.customTypes).find(t => t.key === f.type); return own(TIP[dil], f.type) || own(TIP.sabit, f.type) || (c && S(c.name)) || S(f.type); };
function model(f) { const m = S(f.model); if (!m) return tipAd(f); for (const l in ADLAR) for (const k in TIP[l]) if (TIP[l][k] === m) return TIP[dil][k]; return m; }
function adres(f) { // {u, a, son} ya da null
  if (f.ctl === "dim") { const d = +f.dim; return d > 0 ? { u: Math.floor((d - 1) / 512) + 1, a: (d - 1) % 512 + 1, n: 1 } : null; }
  const a = +f.addr; return f.ctl === "dmx" && a > 0 ? { u: +f.uni || 1, a, n: Math.max(0, +f.chn || 0) } : null;
}
const adresYaz = q => q.u + "." + String(q.a).padStart(3, "0");
function degisen(f) { // focus sırasında yazılan yeni patch; kayıtlı adresle aynıysa gösterilmez
  const t = S(f.hang).trim(); if (!t) return ""; const q = adres(f), m = t.match(/^(\d+)\s*[.\/:\-]\s*(\d+)$/), n = t.match(/^(\d+)$/);
  const y = m ? { u: +m[1], a: +m[2] } : n ? { u: q ? q.u : +f.uni || 1, a: +n[1] } : null;
  return !y ? t : q && q.u === y.u && q.a === y.a ? "" : adresYaz(y);
}
const gelRenk = g => g && typeof g === "object" ? hex(g.h) : "";
const gelKod = g => !g ? "" : typeof g === "object" ? (g.b === "C" ? S(g.c) : S(g.b) + S(g.c)) || S(g.n) : S(g);
const gelYazi = g => { const k = gelKod(g), n = g && typeof g === "object" ? S(g.n) : ""; return n && n !== k ? k + " " + n : k; };
const goboAd = g => !g ? "" : typeof g === "object" ? S(g.n || g.name) : S(g);
function yon(f) { const p = f.focus; if (p && !HAREKETLI.has(f.type) && isFinite(p.x) && isFinite(p.y)) { const x = p.x - num(f.x), y = p.y - num(f.y); if (Math.hypot(x, y) > .05) return Math.atan2(-x, y) * 180 / Math.PI; } return num(f.rot); }
function hazirla() {
  gizliGrup = new Set(P.groups.filter(g => g.h).map(g => g.id)); yer = new Map(); kule = new Map();
  for (const f of P.fixtures) yer.set(f, P.pipes.find(p => uzerinde(f, p)) || null);
  // Kuledeki fixture'lar planda üst üste biner; uygulamadaki gibi yandaki kutuda alt alta gösterilir.
  for (const p of P.pipes) { if (p.orient !== "z" || gizli(p)) continue; const F = P.fixtures.filter(f => !gizli(f) && yer.get(f) === p); if (F.length > 1) kule.set(p, F.sort((a, b) => num(b.z) - num(a.z) || num(a.num) - num(b.num))); }
}

/* ---- plan çizimi ---- */
const svg = $("plan"); let VB = null, TAM = null, yazilar = [];
function el(n, a, p) { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
function yaz(p, x, y, s, t, o) { t = S(t); if (!t) return null; o = o || {}; const e = el("text", { x, y, "font-size": s, fill: o.fill || "#F2F2EE", "font-weight": o.w || 500, "text-anchor": o.an || "middle", "dominant-baseline": "central" }, p); if (o.d) e.setAttribute("class", "d"); if (o.tr) e.setAttribute("transform", o.tr); e.textContent = t; if (o.k) yazilar.push([e, s, o.k]); return e; }
function acik(c, yedek) { c = hex(c); if (!c) return yedek; const h = c.length === 4 ? c.replace(/[0-9a-f]/gi, "$&$&") : c, v = parseInt(h.slice(1), 16); return (v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11 < 80 ? yedek : c; }
const dolgu = (c, y) => hex(c) || y;
function nesne(g, s) {
  const x = num(s.x1), y = num(s.y1), sc = num(s.sc) || 1, k = el("g", { transform: `translate(${x} ${y}) rotate(${num(s.rot)}) scale(${sc})` }, g), c = acik(s.c, "#8A9099"), a = { fill: c, "fill-opacity": .16, stroke: c, "stroke-width": .025 }; let r = .3;
  let B = own(NESNE, s.lib);
  if (!B) { const d = own(P.objdefs, s.lib); B = arr(d && d.p).slice(0, 200).map(i => i[0] === "b" ? ["b", i[1], i[2], i[4], i[5], i[8]] : ["c", i[1], i[2], i[4]]); }
  if (!B.length) B = [["b", 0, 0, .6, .6]];
  for (const b of B) { const X = num(b[1]), Y = num(b[2]);
    if (b[0] === "b") { const w = Math.abs(num(b[3])), h = Math.abs(num(b[4])); el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, transform: `translate(${X} ${Y}) rotate(${num(b[5])})`, ...a }, k); r = Math.max(r, Math.abs(Y) + h / 2); }
    else { const q = Math.abs(num(b[3])); el("circle", { cx: X, cy: Y, r: q, ...a }, k); r = Math.max(r, Math.abs(Y) + q); } }
  yaz(g, x, y + r * sc + .2, .22, s.t, { fill: "#B9BEC6", k: .3 });
}
function sembol(k, f) {
  const c = own(RENK, f.type) || "#F29A1F", g = dolgu(f.tint, "") || gelRenk(f.gel) || hex(f.col) || "#16191D", a = { fill: g, stroke: c, "stroke-width": .05 }, y = el("g", { transform: `rotate(${f.type === "bar" ? num(f.rot) : yon(f)})` }, k);
  if (f.type === "bar") el("rect", { x: -.5, y: -.1, width: 1, height: .2, rx: .04, ...a }, y);
  else if (f.type === "blinder" || f.type === "strobe" || f.type === "hazer") el("rect", { x: -.32, y: -.17, width: .64, height: .34, rx: .05, ...a }, y);
  else if (f.type === "console" || f.type === "projector") { el("rect", { x: -.4, y: -.27, width: .8, height: .54, rx: .05, ...a }, y); if (f.type === "projector") el("circle", { cy: .27, r: .1, ...a }, y); }
  else if (f.type === "profile" || f.type === "fresnel" || f.type === "pc" || f.type === "follow") el("path", { d: "M-.17 -.32H.17V0L.13 .34H-.13L-.17 0Z", "stroke-linejoin": "round", ...a }, y);
  else { el("circle", { r: .24, ...a }, y); if (!HAREKETLI.has(f.type)) el("line", { x1: 0, y1: .24, x2: 0, y2: .38, stroke: c, "stroke-width": .05 }, y); }
}
function ciz() {
  svg.replaceChildren(); yazilar = []; svg.setAttribute("aria-label", L("plan"));
  const g = el("g", {}, svg), W = num(P.stage.w) || 12, D = num(P.stage.d) || 9, R = "#B9BEC6";
  let x0 = -W / 2 - 1, x1 = W / 2 + 1, y0 = -1, y1 = D + 1; const kap = (x, y, r = 0) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  el("rect", { x: -W / 2, y: 0, width: W, height: D, fill: "#1E2227", stroke: "#4A515B", "stroke-width": .04 }, g);
  el("line", { x1: -W / 2, y1: D, x2: W / 2, y2: D, stroke: "#8A9099", "stroke-width": .06 }, g);
  yaz(g, W / 2 + .15, D + .1, .2, L("front"), { fill: "#8A9099", an: "start", d: 1 });
  for (const s of P.shapes) { if (gizli(s)) continue;
    const x = num(s.x1), y = num(s.y1), X = num(s.x2), Y = num(s.y2), c = acik(s.c, "#8A9099"), sw = Math.min(1, Math.abs(num(s.sw)) || .05), a = { fill: s.fill ? c : "none", "fill-opacity": .16, stroke: c, "stroke-width": sw }; if (s.dash) a["stroke-dasharray"] = `${sw * 5} ${sw * 3}`;
    if (s.type === "obj") { kap(x, y, 1); nesne(g, s); continue; }
    if (s.type === "person") { kap(x, y, .6); const k = el("g", { transform: `translate(${x} ${y}) rotate(${num(s.rot)})` }, g); el("ellipse", { rx: .27, ry: .13, fill: acik(s.c, "#3A86FF"), "fill-opacity": .8 }, k); el("circle", { r: .115, fill: "#F1D3BC", stroke: "#16191D", "stroke-width": .02 }, k); yaz(g, x, y + .42, .22, s.t, { fill: R, k: .3 }); continue; }
    if (s.type === "circle") { const r = Math.hypot(X - x, Y - y); kap(x, y, r); el("circle", { cx: x, cy: y, r, ...a }, g); yaz(g, x, y, .26, s.t, { fill: R, k: .36 }); continue; }
    kap(x, y); kap(X, Y);
    if (s.type === "line") { el("line", { x1: x, y1: y, x2: X, y2: Y, ...a }, g); yaz(g, (x + X) / 2, (y + Y) / 2 - .2, .22, s.t, { fill: R, k: .3 }); }
    else { el("rect", { x: Math.min(x, X), y: Math.min(y, Y), width: Math.abs(X - x), height: Math.abs(Y - y), ...a }, g); yaz(g, (x + X) / 2, (y + Y) / 2, .26, s.t, { fill: R, k: .36 }); }
  }
  for (const p of P.pipes) { if (gizli(p)) continue; const [a, b, c, e] = uclar(p); kap(a, b, .3); kap(c, e, .3);
    if (p.orient === "z") { const K = kule.get(p); el("rect", { x: a - .2, y: b - .2, width: .4, height: .4, fill: "#101215", stroke: "#C9CED6", "stroke-width": .05 }, g); el("path", { d: `M${a - .2} ${b - .2}l.4 .4M${a + .2} ${b - .2}l-.4 .4`, stroke: "#C9CED6", "stroke-width": .03 }, g);
      if (K) kuleKutu(g, p, K, kap); else yaz(g, a, b + .42, .24, p.name, { fill: R, k: .32 }); continue; }
    if (p.style === "pipe") el("line", { x1: a, y1: b, x2: c, y2: e, stroke: "#C9CED6", "stroke-width": .06, "stroke-linecap": "round" }, g);
    else { el("line", { x1: a, y1: b, x2: c, y2: e, stroke: "#C9CED6", "stroke-width": .26, "stroke-opacity": .3 }, g); el("line", { x1: a, y1: b, x2: c, y2: e, stroke: "#C9CED6", "stroke-width": .04, "stroke-dasharray": ".25 .12" }, g); }
    if (p.ring && p.ring.i) continue;
    const dik = p.orient === "v", ag = num(p.ang), yk = p.h && !p.ring ? " · " + metre(num(p.h)) + " m" : "";
    if (aciR(p)) { const t = Math.abs(ag) > 90 ? ag + 180 : ag, mx = (a + c) / 2 - Math.sin(aciR(p)) * .4, my = (b + e) / 2 + Math.cos(aciR(p)) * .4; yaz(g, mx, my, .24, S(p.name) + yk, { fill: R, k: .32, tr: `rotate(${t} ${mx} ${my})` }); }
    else { let X = a - .25; if (!dik) for (const q of P.pipes) if (q.orient === "v" && !gizli(q) && num(q.x) < X + .3 && num(q.x) > X - 2.2 && Math.abs(num(q.y) - b) < num(q.len) / 2 + .7) X = num(q.x) - .3; yaz(g, dik ? a : X, dik ? b - .35 : b, .24, S(p.name) + yk, { fill: R, an: dik ? "middle" : "end", k: .32 }); kap(dik ? a : X - 2.1, dik ? b - .5 : b); }
  }
  const fx = new Map(P.fixtures.map(f => [f.id, f])), nk = q => { const f = q && q.fid != null ? fx.get(q.fid) : null, o = f || q || {}; return [num(o.x), num(o.y)]; };
  for (const u of P.meas) { if (gizli(u)) continue; const q = arr(u.pts).slice(0, 500).map(nk), of = u.off == null ? .9 : num(u.off); let T = 0;
    for (let i = 1; i < q.length; i++) { const [ax, ay] = q[i - 1], [bx, by] = q[i], l = Math.hypot(bx - ax, by - ay); if (l < .05) continue; T += l; let nx = (by - ay) / l, ny = -(bx - ax) / l; if (ny > 1e-6 || Math.abs(ny) <= 1e-6 && nx > 0) { nx = -nx; ny = -ny; }
      const A = [ax + nx * of, ay + ny * of], B = [bx + nx * of, by + ny * of]; kap(...A, .3); kap(...B, .3); el("path", { d: `M${ax} ${ay}L${A}L${B}L${bx} ${by}`, fill: "none", stroke: "#8CB8FF", "stroke-width": .025, "stroke-opacity": .8 }, g);
      const m = u.man && Array.isArray(u.manS) ? S(u.manS[i - 1]) : "", mx = (A[0] + B[0]) / 2 + nx * .18, my = (A[1] + B[1]) / 2 + ny * .18;
      yaz(g, mx, my, .2, (q.length === 2 && u.name ? S(u.name) + ": " : "") + (m ? (/^[\d.,\s]+$/.test(m) ? m.trim() + " m" : m) : metre(l) + " m"), { fill: "#8CB8FF", an: Math.abs(nx) > .7 ? (nx < 0 ? "end" : "start") : "middle", k: .3, d: 1 }); }
    if (q.length > 2 && !u.man) yaz(g, q[q.length - 1][0] + .15, q[q.length - 1][1] - .2, .2, (u.name ? S(u.name) + ": " : "") + L("total") + " " + metre(T) + " m", { fill: "#8CB8FF", an: "start", d: 1, k: .3 }); }
  for (const t of P.texts) { if (gizli(t)) continue; const s = Math.min(5, Math.abs(num(t.s)) || .3), x = num(t.x), y = num(t.y); S(t.t).split("\n").slice(0, 60).forEach((q, i) => { yaz(g, x, y + i * s * 1.3, s, q, { an: "start", fill: acik(t.c, "#F2F2EE"), w: t.b ? 700 : 500 }); kap(x + q.length * s * .42, y + i * s * 1.3, .2); }); kap(x, y, .3); }
  const kd = new Set([].concat(...kule.values()));
  for (const f of P.fixtures) { if (gizli(f) || kd.has(f)) continue; const x = num(f.x), y = num(f.y); kap(x, y, .8); sembol(el("g", { transform: `translate(${x} ${y})` }, g), f);
    if (f.type !== "console") yaz(g, x, y - .52, .27, chAd(f.chan), { fill: "#FFC266", w: 700, k: .42 });
    const q = adres(f), p = yer.get(f), yan = p && p.orient === "v", sg = x < 0 ? -1 : 1, o = yan ? { an: sg < 0 ? "end" : "start" } : {}, X = yan ? x + sg * .5 : x; let Y = yan ? y - .1 : y + .52;
    for (const t of [q && adresYaz(q), gelKod(f.gel)]) if (t) { yaz(g, X, Y, .18, t, { ...o, fill: "#D5D9DF", d: 1, k: .22 }); Y += .2; } }
  const pay = .4; TAM = [x0 - pay, y0 - pay, x1 - x0 + 2 * pay, y1 - y0 + 2 * pay];
}
function kuleKutu(g, p, F, kap) {
  const x = num(p.x), y = num(p.y), sg = x < 0 ? -1 : 1, rh = .68, t = y - (F.length - 1) / 2 * rh, cx = x + sg * 1.05, a = x + sg * .5, b = x + sg * 3.5, ust = t - .5, alt = t + (F.length - 1) * rh + .5;
  el("line", { x1: x + sg * .2, y1: y, x2: a, y2: y, stroke: "#8A9099", "stroke-width": .025, "stroke-dasharray": ".1 .07" }, g);
  el("rect", { x: Math.min(a, b), y: ust, width: Math.abs(b - a), height: alt - ust, rx: .08, fill: "#101215", "fill-opacity": .9, stroke: "#8A9099", "stroke-width": .025 }, g);
  yaz(g, (a + b) / 2, ust - .2, .24, [S(p.name), "↑ " + metre(num(p.len)) + " m"].filter(Boolean).join(" · "), { fill: "#B9BEC6", k: .32 }); kap(a, ust - .4); kap(b, alt);
  F.forEach((f, i) => { const Y = t + i * rh; sembol(el("g", { transform: `translate(${cx} ${Y}) scale(.8)` }, g), f); const q = adres(f), an = sg > 0 ? "start" : "end", X = cx + sg * .45;
    yaz(g, X, Y - .12, .27, chAd(f.chan), { fill: "#FFC266", w: 700, an }); yaz(g, X, Y + .15, .18, [num(f.z) > 0 ? metre(num(f.z)) + " m" : "", q ? adresYaz(q) : "", gelKod(f.gel)].filter(Boolean).join(" · "), { fill: "#D5D9DF", an, d: 1 }); });
}

/* ---- yakınlaştırma ---- */
const olcek = () => { const r = svg.getBoundingClientRect(); return Math.min(r.width / VB[2], r.height / VB[3]) || 1; };
function gorunum(v) { VB = v; svg.setAttribute("viewBox", v.join(" ")); const s = olcek(); svg.classList.toggle("far", s < 34); for (const [e, b, m] of yazilar) e.setAttribute("font-size", Math.max(b, Math.min(m, 11 / s)).toFixed(3)); }
function yakin(k, cx, cy) { const [x, y, w, h] = VB; if (cx == null) { cx = x + w / 2; cy = y + h / 2; } const r = Math.min(Math.max(w * k, 1.5), TAM[2] * 3) / w; gorunum([cx - (cx - x) * r, cy - (cy - y) * r, w * r, h * r]); }
function nokta(X, Y) { const r = svg.getBoundingClientRect(), s = 1 / olcek(); return [VB[0] + VB[2] / 2 + (X - r.left - r.width / 2) * s, VB[1] + VB[3] / 2 + (Y - r.top - r.height / 2) * s]; }
function bagla() {
  const pt = new Map(); let ara = 0; const iki = () => { const [a, b] = [...pt.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  svg.addEventListener("wheel", e => { e.preventDefault(); yakin(Math.exp(Math.max(-200, Math.min(200, e.deltaY)) * .0015), ...nokta(e.clientX, e.clientY)); }, { passive: false });
  svg.addEventListener("pointerdown", e => { svg.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) ara = iki()[0]; });
  svg.addEventListener("pointermove", e => { const o = pt.get(e.pointerId); if (!o) return; if (pt.size === 1) { const s = 1 / olcek(); gorunum([VB[0] - (e.clientX - o[0]) * s, VB[1] - (e.clientY - o[1]) * s, VB[2], VB[3]]); } pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [d, x, y] = iki(); if (ara && d) yakin(ara / d, ...nokta(x, y)); ara = d; } });
  const bit = e => { pt.delete(e.pointerId); ara = 0; }; svg.addEventListener("pointerup", bit); svg.addEventListener("pointercancel", bit);
  $("zi").onclick = () => yakin(.75); $("zo").onclick = () => yakin(1 / .75); $("zf").onclick = () => gorunum(TAM.slice());
  addEventListener("resize", () => { if (VB && !$("vPlan").hidden) gorunum(VB); });
}

/* ---- listeler ---- */
function tablo(host, sut, sat) {
  if (!sat.length) { const p = document.createElement("p"); p.className = "msg"; p.textContent = L("empty"); host.replaceChildren(p); return; }
  const t = document.createElement("table"), h = t.createTHead().insertRow(), b = t.createTBody();
  for (const c of sut) { const e = document.createElement("th"); e.scope = "col"; e.textContent = c; h.appendChild(e); }
  for (const r of sat) { const tr = b.insertRow(); if (r.bas != null) { tr.className = "g"; const e = document.createElement("th"); e.colSpan = sut.length; e.scope = "colgroup"; const q = document.createElement("bdi"); q.textContent = r.bas; e.appendChild(q); tr.appendChild(e); continue; }
    r.forEach((v, i) => { const d = tr.insertCell(); d.className = i === 0 ? "n" : i === 1 ? "md" : ""; d.dataset.l = sut[i]; const o = v && typeof v === "object" ? v : { t: v }, y = S(o.t); if (o.sw && y) { const q = document.createElement("span"); q.className = "sw"; q.style.background = o.sw; d.appendChild(q); } if (y) { const q = document.createElement("bdi"); q.textContent = y; d.appendChild(q); } if (o.yeni) { const q = document.createElement("bdi"); q.className = "new"; q.dir = "ltr"; q.textContent = (y ? " " : "") + "→ " + o.yeni; d.appendChild(q); } }); }
  host.replaceChildren(t);
}
const sira = f => { const n = parseInt(f.chan, 10); return n > 0 ? n : 1e9; };
function listeler() {
  // Focus: uygulamadaki sıra (truss, sonra soldan sağa); hazer, projeksiyon, masa ve gizlenenler yok.
  const G = new Map(); for (const f of P.fixtures) { if (gizli(f) || ["hazer", "projector", "console"].includes(f.type)) continue; const p = yer.get(f); if (!G.has(p)) G.set(p, []); G.get(p).push(f); }
  const R = []; [...G].sort(([a], [b]) => (a ? 0 : 1) - (b ? 0 : 1) || (a && b ? num(a.y) - num(b.y) || num(a.x) - num(b.x) : 0)).forEach(([p, F]) => { R.push({ bas: p ? S(p.name) || "Truss" : L("floor") }); F.sort((a, b) => p && p.orient === "v" ? num(a.y) - num(b.y) : p && p.orient === "z" ? num(b.z) - num(a.z) : num(a.x) - num(b.x)).forEach(f => R.push([chAd(f.chan), model(f), S(f.purpose), { t: gelYazi(f.gel), sw: gelRenk(f.gel) }, goboAd(f.gobo), [S(f.fnote), S(f.note)].filter(Boolean).join(" · ")])); });
  tablo($("vFocus"), [L("ch"), L("model"), L("purp"), L("gel"), L("gobo"), L("note")], R);
  const U = new Map(); for (const f of P.fixtures) { const q = adres(f), u = q ? q.u : 1e9; if (!U.has(u)) U.set(u, []); U.get(u).push([f, q]); }
  const T = []; [...U].sort((a, b) => a[0] - b[0]).forEach(([u, F]) => { T.push({ bas: u === 1e9 ? L("noaddr") : L("uni") + " " + u }); F.sort((a, b) => (a[1] ? a[1].a : 0) - (b[1] ? b[1].a : 0) || sira(a[0]) - sira(b[0])).forEach(([f, q]) => T.push([chAd(f.chan), model(f), S(f.mode), { t: q ? (q.n > 1 ? q.a + "–" + (q.a + q.n - 1) : String(q.a)) : "", yeni: degisen(f) }, +f.chn > 0 && f.ctl !== "none" ? String(+f.chn) : ""])); });
  tablo($("vPatch"), [L("ch"), L("model"), L("mode"), L("addr"), L("chn")], T);
}

/* ---- sayfa ---- */
let durum = "load", paylas = null, sekme = "plan";
function mesaj() { const m = $("msg"); m.hidden = durum === "ok"; if (durum === "ok") return; const h = document.createElement("h2"); h.textContent = L(durum); m.replaceChildren(h); if (L(durum + "T")) { const p = document.createElement("p"); p.textContent = L(durum + "T"); m.appendChild(p); } }
function goster(t) { sekme = t; document.querySelectorAll("#tabs [data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === t)); $("vPlan").hidden = t !== "plan"; $("vFocus").hidden = t !== "focus"; $("vPatch").hidden = t !== "patch"; if (t === "plan") gorunum(VB || TAM.slice()); }
function dilUygula(d) {
  dil = d; document.documentElement.lang = d; document.documentElement.dir = d === "ar" || d === "fa" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i]").forEach(e => { e.textContent = L(e.dataset.i); }); document.querySelectorAll("[data-a]").forEach(e => { e.setAttribute("aria-label", L(e.dataset.a)); e.title = L(e.dataset.a); });
  $("lang").setAttribute("aria-label", L("lang")); $("lang").value = d; $("home").href = d === "tr" ? "../" : "../" + d + "/"; mesaj();
  if (!P) { document.title = "LampOff · " + L("ro"); return; }
  const M = P.meta, ad = M.title || "LampOff"; document.title = ad + " · LampOff"; $("ttl").textContent = ad;
  const gun = /^\d{4}-\d\d-\d\d$/.test(M.date) ? tarih(new Date(M.date + "T12:00")) : M.date;
  $("meta").replaceChildren(); [M.venue, gun, M.designer, M.rev, adet(P.fixtures.length), paylas ? L("shared").replace("{}", tarih(paylas)) : ""].filter(Boolean).forEach((t, i) => { if (i) $("meta").append(" · "); const b = document.createElement("bdi"); b.textContent = t; $("meta").append(b); });
  ciz(); listeler(); goster(sekme);
}
function indir() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(P)], { type: "application/json" })); a.download = (P.meta.title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").trim().slice(0, 80) || "LampOff") + ".loff"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
async function basla() {
  for (const k in ADLAR) { const o = document.createElement("option"); o.value = k; o.lang = k; o.textContent = ADLAR[k]; $("lang").appendChild(o); }
  $("lang").onchange = e => { try { localStorage.setItem("lampoff-v-dil", e.target.value); } catch (_) {} dilUygula(e.target.value); };
  dilUygula(dilSec()); addEventListener("hashchange", () => location.reload());
  if (!location.hash || location.hash === "#") { durum = "none"; mesaj(); return; }
  const h = (location.hash.match(/^#v=([01]\.[A-Za-z0-9_-]+)/) || [])[1];
  try { if (!h) throw "bad"; const v = await coz(h); if (!v || !Array.isArray(v.fixtures) || !Array.isArray(v.pipes)) throw "bad"; const d = new Date(+v.shr); paylas = v.shr && !isNaN(d) ? d : null; P = suz(v); hazirla(); durum = "ok"; $("tabs").hidden = $("dl").hidden = false; dilUygula(dil); }
  catch (e) { P = null; durum = e === "old" ? "old" : "bad"; $("tabs").hidden = $("dl").hidden = true; $("vPlan").hidden = true; mesaj(); return; }
  bagla(); $("dl").onclick = indir; document.querySelectorAll("#tabs [data-tab]").forEach(b => { b.onclick = () => goster(b.dataset.tab); });
}
basla();
})();
