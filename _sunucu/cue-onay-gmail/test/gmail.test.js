import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import vm from "node:vm";

const oku = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const AR = `mx.google.com; dkim=pass header.i=@lampofflighting.com header.s=cf2024-1 header.b=a; dkim=pass header.i=@formsubmit.co header.s=mail header.b=b; arc=pass (i=1 spf=pass dkim=pass dmarc=pass fromdomain=formsubmit.co); spf=pass (google.com: x) smtp.mailfrom="SRS0=C=pk=formsubmit.co=submissions@lampofflighting.com"; dmarc=pass (p=NONE sp=NONE dis=NONE) header.from=formsubmit.co`;
const CF = "mx.cloudflare.net; dkim=pass header.d=formsubmit.co; dmarc=pass header.from=formsubmit.co";
export function ileti(o = {}) {
  const b = { From: "FormSubmit <submissions@formsubmit.co>", To: "info@lampofflighting.com", "Reply-To": "kisi@example.com", Subject: `LampOff Cue bekleme listesi (${o.dil ?? "tr"})`, ...o.b };
  const headers = Object.entries(b).filter(([, v]) => v != null).map(([name, value]) => ({ name, value }));
  return { labelIds: o.et ?? ["INBOX"], payload: { headers: [...(o.ar ?? [AR, CF]).map((value) => ({ name: "Authentication-Results", value })), ...headers, ...(o.ek ?? [])] } };
}
function kur(mod = "ACIK") {
  const P = new Map(), O = { kutu: [], giden: [], log: [], kalan: 100, saat: Date.parse("2026-12-28T10:00:00Z"), yazma: null, okunan: [] };
  const yaz = (k, v) => { O.yazma?.(k, v); P.set(k, String(v)); };
  const p = { getProperty: (k) => P.get(k) ?? null, setProperty: yaz, setProperties: (o) => Object.entries(o).forEach(([k, v]) => yaz(k, v)), deleteProperty: (k) => P.delete(k), getProperties: () => Object.fromEntries(P) };
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(O.saat); } static now() { return O.saat; } }
  const hata = (code) => Object.assign(new Error(code === 404 ? "Requested entity was not found." : "Backend"), { details: { code } });
  const c = vm.createContext({
    Date: D, console: { log: (x) => O.log.push(x) },
    PropertiesService: { getScriptProperties: () => p }, LockService: { getScriptLock: () => ({ tryLock: () => !O.kilitli, releaseLock() {} }) },
    Utilities: { getUuid: () => "u-1", computeHmacSha256Signature: (a, k) => [...createHmac("sha256", k).update(a).digest()], base64EncodeWebSafe: (b) => Buffer.from(b).toString("base64url"), formatDate: (d) => new Date(+d + 108e5).toISOString().slice(0, 10) },
    MailApp: { getRemainingDailyQuota: () => O.kalan, sendEmail: (to, konu, metin, x) => { O.gonderOnce?.(); if (O.hata) throw new Error(O.hata); O.kalan--; O.giden.push({ to, konu, metin, ...x }); } },
    Gmail: { Users: {
      getProfile: () => ({ historyId: O.kutu.length }),
      History: { list: (_, a) => { if (O.gecmisHata) throw hata(O.gecmisHata); assert.deepEqual([...a.historyTypes], ["messageAdded"]); const s = Number(a.startHistoryId), bas = Number(a.pageToken ?? s), son = Math.min(bas + 10, O.kutu.length); return { history: O.kutu.slice(bas, son).map((m, i) => ({ messagesAdded: [{ message: { id: "m" + (bas + i), labelIds: m.labelIds } }] })), historyId: O.kutu.length, nextPageToken: son < O.kutu.length ? String(son) : undefined }; } },
      Messages: { get: (_, id, a) => { assert.equal(a.format, "metadata"); O.okunan.push(id); if (O.okuHata) throw hata(O.okuHata); return O.kutu[+id.slice(1)]; } },
    } },
  });
  vm.runInContext(oku("Metin.gs") + oku("Kod.gs"), c);
  O.P = P; O.c = c; O.tur = () => c.calistir(); O.kayit = () => [...P].filter(([k]) => k.startsWith("k:")).map(([, v]) => v.split("|")[0]); O.sira = () => [...P.keys()].filter((k) => k.startsWith("b:")).length;
  O.eski = () => { c.kurulum(); P.set("MOD", mod); O.log.length = 0; };
  return O;
}
const hazir = (mod, ...m) => { const o = kur(mod); o.eski(); o.kutu.push(...m); return o; };

for (const dil of ["tr", "en", "de", "fr", "es", "pt", "zh", "ja", "ru", "fa", "ar"]) test(`${dil}: gerçek kayıt kendi dilinde bir e-posta alır`, () => {
  const o = hazir("ACIK", ileti({ dil })); o.tur(); o.tur();
  assert.equal(o.giden.length, 1); const g = o.giden[0];
  assert.equal(g.to, "kisi@example.com"); assert.equal(g.replyTo, "info@lampofflighting.com"); assert.equal(g.name, "LampOff");
  assert.match(g.htmlBody, new RegExp(`lang="${dil}" dir="${/ar|fa/.test(dil) ? "rtl" : "ltr"}"`)); assert.deepEqual(o.kayit(), ["gonderildi"]); assert.equal(o.sira(), 0);
});
test("kurulumdan önceki iletiler hiç okunmaz", () => { const o = kur(); o.kutu.push(ileti(), ileti({ b: { "Reply-To": "eski@example.com" } })); o.eski(); o.tur(); assert.equal(o.okunan.length, 0); assert.equal(o.giden.length, 0); });

const RED = {
  "form-degil": [{ b: { From: "submissions@formsubmit.co.kotu.com" } }, { b: { From: '"submissions@formsubmit.co" <a@kotu.com>' } }, { ek: [{ name: "From", value: "submissions@formsubmit.co" }] }, { b: { From: "Biri <biri@example.com>", Subject: "LampOff Cue" } }],
  "baska-form": [{ b: { Subject: "LampOff Studio bekleme listesi (ja)" } }, { b: { Subject: "Re: LampOff Cue bekleme listesi (tr)" } }, { b: { Subject: "Sohbet" } }, { b: { Subject: null } }],
  "dil-yok": [{ dil: "it" }],
  "alici-farkli": [{ b: { To: "baska@example.com" } }, { b: { To: "info@lampofflighting.com, x@y.com" } }],
  "kaynak-dogrulanmadi": [{ ar: [] }, { ar: [CF] }, { ar: ["mx.google.com; dkim=fail header.i=@formsubmit.co; dmarc=fail header.from=formsubmit.co", AR] }, { ar: ["mx.google.com; dkim=pass header.i=@kotu.com; dmarc=pass header.from=formsubmit.co"] }, { ar: ["mx.google.com; dkim=pass header.i=@formsubmit.co; dmarc=pass header.from=kotu.com"] }, { ar: ["mx.google.com; dkim=pass header.i=@formsubmit.co.kotu.com; dmarc=pass header.from=formsubmit.co"] }, { ar: ['mx.google.com; spf=pass smtp.mailfrom="x; dkim=pass header.i=@formsubmit.co; dmarc=pass header.from=formsubmit.co"; dmarc=fail header.from=formsubmit.co'] }],
  "eposta-gecersiz": [{ b: { "Reply-To": null } }, { b: { "Reply-To": "yok" } }, { b: { "Reply-To": "a@b.co, c@d.co" } }, { b: { "Reply-To": "a@b.co\r\nBcc: c@d.co" } }, { b: { "Reply-To": "submissions@formsubmit.co" } }, { ek: [{ name: "Reply-To", value: "c@d.co" }] }],
};
for (const [neden, L] of Object.entries(RED)) L.forEach((x, i) => test(`ret ${neden} ${i + 1}`, () => { const o = hazir("ACIK", ileti(x)); o.tur(); assert.equal(o.giden.length, 0); assert.equal(o.c.durum().sayac[neden], 1); assert.deepEqual(o.kayit(), []); }));
test("spam, çöp ve kendi gönderdiklerimizin başlığı bile okunmaz", () => { const o = hazir("ACIK", ...["SPAM", "TRASH", "SENT", "DRAFT"].map((e) => ileti({ et: [e] }))); o.tur(); assert.equal(o.okunan.length, 0); });

test("aynı kişi (büyük harf, başka dil) ikinci e-postayı almaz", () => { const o = hazir("ACIK", ileti(), ileti({ dil: "en", b: { "Reply-To": "KISI@example.com" } })); o.tur(); o.kutu.push(ileti()); o.tur(); assert.equal(o.giden.length, 1); assert.equal(o.c.durum().sayac.tekrar, 2); });
test("KURU: sayar, göndermez; sonradan da göndermez", () => { const o = hazir("KURU", ileti()); o.tur(); assert.equal(o.c.durum().sayac["kuru-kayit"], 1); o.P.set("MOD", "ACIK"); o.tur(); assert.equal(o.giden.length, 0); });
test("KAPALI: sonradan toplu yanıt yok", () => { const o = hazir("KAPALI", ileti()); o.tur(); o.P.set("MOD", "ACIK"); o.tur(); assert.equal(o.giden.length, 0); assert.equal(o.okunan.length, 0); });
test("TEST: yalnız kendi kutumuzun takma adresleri", () => { const o = hazir("TEST", ileti(), ileti({ b: { "Reply-To": "lampoff.info+cue-tr@gmail.com" } }), ileti({ b: { "Reply-To": "lampoff.info+cue-tr@gmail.com.kotu.com" } })); o.tur(); assert.deepEqual(o.giden.map((g) => g.to), ["lampoff.info+cue-tr@gmail.com"]); });
test("ACIK: test kayıtları yanıt almaz", () => { const o = hazir("ACIK", ileti({ b: { Subject: "LampOff Cue bekleme listesi (tr) - TEST" } }), ...["info+test@lampofflighting.com", "a+test1@example.com", "lampoff.info+cue-tr@gmail.com"].map((x) => ileti({ b: { "Reply-To": x } }))); o.tur(); assert.equal(o.giden.length, 0); assert.equal(o.c.durum().sayac["test-kaydi"], 4); });
const cok = (n) => Array.from({ length: n }, (_, i) => ileti({ b: { "Reply-To": `k${i}@example.com` } }));
test("tur ve gün sınırı: 100'de durur, ertesi gün kalanı gönderir", () => { const o = hazir("ACIK", ...cok(50)); o.kalan = 1000; o.tur(); assert.equal(o.giden.length, 20); o.kutu.push(...cok(115).slice(50)); for (let i = 0; i < 9; i++) o.tur(); assert.equal(o.giden.length, 100); assert.equal(o.sira(), 15); o.saat += 864e5; o.tur(); assert.equal(o.giden.length, 115); assert.equal(new Set(o.giden.map((g) => g.to)).size, 115); });
test("Google kotası bitince bekler, sonra bir kez gönderir", () => { const o = hazir("ACIK", ileti()); o.kalan = 0; o.tur(); assert.equal(o.sira(), 1); o.kalan = 9; o.hata = "Service invoked too many times for one day: email."; o.tur(); assert.deepEqual(o.kayit(), []); o.hata = null; o.tur(); o.tur(); assert.equal(o.giden.length, 1); });
test("belirsiz hata: yeniden göndermez, üçüncüde kendini durdurur", () => { const o = hazir("ACIK", ...cok(5)); o.hata = "Internal kisi@example.com"; assert.throws(o.tur, /ust-uste-hata/); assert.deepEqual(o.kayit(), Array(3).fill("belirsiz")); o.hata = null; o.tur(); assert.equal(o.giden.length, 0); });
test("gönderim sırasında kesilirse ikinci kez gönderilmez", () => { const o = hazir("ACIK", ileti()); let kes = true; o.yazma = (k, v) => { if (kes && /^gonderildi/.test(v)) throw new Error("kesildi"); }; assert.throws(o.tur, /kesildi/); assert.equal(o.giden.length, 1); kes = false; o.tur(); o.tur(); assert.equal(o.giden.length, 1); assert.deepEqual(o.kayit(), ["belirsiz"]); });
test("sıraya yazma ile konum arasında kesilirse kayıp ve tekrar olmaz", () => { const o = hazir("ACIK", ileti()); let kes = true; o.yazma = (k) => { if (kes && k === "KONUM") throw new Error("kesildi"); }; assert.throws(o.tur); kes = false; o.tur(); o.tur(); assert.equal(o.giden.length, 1); });
test("geçici okuma hatası yeniden denenir; silinen ileti düşer", () => { const o = hazir("ACIK", ileti()); o.gecmisHata = 503; o.tur(); o.gecmisHata = null; o.okuHata = 503; o.tur(); assert.equal(o.sira(), 1); o.okuHata = null; o.tur(); assert.equal(o.giden.length, 1); o.kutu.push(ileti({ b: { "Reply-To": "b@example.com" } })); o.okuHata = 404; o.tur(); assert.equal(o.sira(), 0); });
test("geçmiş konumu eskirse durur, DUR varken hiçbir şey yapmaz", () => { const o = hazir("ACIK", ileti()); o.gecmisHata = 404; assert.throws(o.tur, /konum-eskidi/); o.gecmisHata = null; o.tur(); assert.equal(o.giden.length, 0); });
test("geçersiz alıcı bir kez denenir", () => { const o = hazir("ACIK", ileti()); o.hata = "Invalid email: x"; o.tur(); o.hata = null; o.tur(); assert.deepEqual(o.kayit(), ["red"]); assert.equal(o.giden.length, 0); });
test("aynı anda ikinci çalışma bir şey yapmaz", () => { const o = hazir("ACIK", ileti()); o.kilitli = true; o.tur(); assert.equal(o.giden.length, 0); });
test("adres ne logda ne kayıtta görünür", () => { const o = hazir("ACIK", ileti()); o.tur(); o.c.durum(); assert.doesNotMatch(JSON.stringify([o.log, [...o.P]]), /kisi|example\.com|@/); });
test("izinler yalnız iki tane; kod başka yetki isteyen hizmet kullanmaz", () => {
  assert.deepEqual(JSON.parse(oku("appsscript.json")).oauthScopes.map((s) => s.split("/").pop()), ["gmail.metadata", "script.send_mail"]);
  assert.doesNotMatch(oku("Kod.gs"), /GmailApp|UrlFetchApp|DriveApp|ScriptApp|SpreadsheetApp|Messages\.(send|modify|trash|remove|delete)/);
});
