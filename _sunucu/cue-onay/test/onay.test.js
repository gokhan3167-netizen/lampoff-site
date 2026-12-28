import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import PostalMime from "postal-mime";
import W, { gonder } from "../src/index.js";
import { karar, kaynakDogru } from "../src/karar.js";
import { METIN, DILLER, eposta } from "../src/metin.js";

const SEMA = readFileSync(new URL("../sema.sql", import.meta.url), "utf8");
function d1() {
  const db = new DatabaseSync(":memory:"); db.exec(SEMA);
  const prepare = (q) => { let b = []; const o = { bind: (...x) => ((b = x), o), first: async () => db.prepare(q).get(...b) ?? null, all: async () => ({ results: db.prepare(q).all(...b) }), run: async () => db.prepare(q).run(...b) }; return o; };
  return { prepare, hepsi: () => db.prepare("SELECT * FROM onay ORDER BY id").all() };
}
let sayac = 0;
const DOGRU = "mx.cloudflare.net; dkim=pass header.d=formsubmit.co header.s=x header.b=a; dmarc=pass header.from=formsubmit.co policy.dmarc=none; spf=pass";
// Gerçek FormSubmit e-postasının (28 Aralık testi) tablo yapısı
export function posta(o = {}) {
  const dil = o.dil ?? "tr", a = { liste: "cue", urun: "LampOff Cue", dil, email: "kisi@example.com", platform: "", kvkk_rizasi: "evet", gonderim_no: "my7frnb4-" + (++sayac + 100).toString(36), kontrol: "lampoff-insan-5", ...o.alan };
  const satir = Object.entries(a).filter(([, v]) => v !== undefined).map(([k, v]) => `<tr>\r\n<td style="b"><strong>${k}</strong></td>\r\n<td style="b">\r\n<pre style="margin: 0;white-space: pre-wrap">${v}</pre>\r\n</td></tr>`).join("\r\n") + (o.ekSatir ?? "");
  return [o.auth === null ? null : `Authentication-Results: ${o.auth ?? DOGRU}`, ...(o.basliklar ?? []), `From: ${o.kimden ?? "FormSubmit <submissions@formsubmit.co>"}`, "To: info@lampofflighting.com", `Subject: ${o.konu ?? `LampOff Cue bekleme listesi (${dil})`}`, "Message-ID: <x@y>", "MIME-Version: 1.0", "Content-Type: text/html; charset=utf-8", "", `<p>Someone just submitted your form on ${o.site ?? "https://lampofflighting.com/"}.</p><table>${satir}</table>`].filter((x) => x !== null).join("\r\n");
}
function ortam(ek = {}) {
  const env = { DB: d1(), MOD: "acik", TEST_ALICILAR: "ic@example.org", ILET: "kutu@example.org", GONDEREN: "cue@posta.lampofflighting.com", YANIT: "info@lampofflighting.com", OZET_ANAHTARI: "deneme", GUNLUK_SINIR: "100", t: 1e12, giden: [], ilet: [], ...ek };
  env.SAAT = () => env.t;
  env.EMAIL ??= { send: async (m) => { if (env.hata) { const e = env.hata; if (env.birKez) env.hata = null; throw e; } env.giden.push(m); return { messageId: "m" + env.giden.length }; } };
  return env;
}
const gelen = (env, ham) => W.email({ raw: new Blob([ham]).stream(), forward: async (x) => { if (env.iletHata) throw new Error("ilet"); env.ilet.push(x); } }, env);
const kod = (c) => Object.assign(new Error(c), { code: c });
const k = async (o) => karar(await PostalMime.parse(posta(o)));

for (const dil of ["tr", "en", "de", "fr", "es", "pt", "zh", "ja", "ru", "fa", "ar"]) test(`${dil}: geçerli kayıt kendi dilinde bir e-posta alır`, async () => {
  const env = ortam(); await gelen(env, posta({ dil }));
  assert.deepEqual(env.ilet, ["kutu@example.org"]); assert.equal(env.giden.length, 1);
  const m = env.giden[0]; assert.equal(m.to, "kisi@example.com"); assert.equal(m.subject, METIN[dil].k); assert.equal(m.replyTo, "info@lampofflighting.com");
  assert.match(m.html, new RegExp(`lang="${dil}" dir="${/ar|fa/.test(dil) ? "rtl" : "ltr"}"`)); assert.equal(env.DB.hepsi()[0].durum, "gonderildi");
});
test("11 dil tam, metinler farklı, ad / tarih / fiyat yok", () => {
  assert.equal(DILLER.length, 11); assert.equal(new Set(DILLER.map((d) => METIN[d].k)).size, 11);
  for (const d of DILLER) { const e = eposta(d); assert.ok(e.text.includes("LampOff Cue") && e.html.includes(METIN[d].n)); assert.doesNotMatch(e.text, /\d|undefined|[{}]|ASIO/); }
});

const RED = {
  "kaynak-dogrulanmadi": [{ auth: null }, { auth: "mx.cloudflare.net; dkim=fail header.d=formsubmit.co; dmarc=fail header.from=formsubmit.co" }, { auth: "mx.sahte.net; dmarc=pass header.from=formsubmit.co" }, { auth: "mx.cloudflare.net; dkim=pass header.d=kotu.com; dmarc=none" }, { auth: "mx.cloudflare.net; dmarc=fail", basliklar: [`Authentication-Results: ${DOGRU}`] }],
  "form-degil": [{ kimden: "submissions@formsubmit.co.kotu.com" }, { kimden: '"submissions@formsubmit.co" <a@kotu.com>' }],
  "baska-form": [{ konu: "LampOff Studio bekleme listesi (tr)" }, { konu: "Re: LampOff Cue bekleme listesi (tr)" }, { konu: "Sohbet mesajı" }],
  "site-eslesmedi": [{ site: "https://baska.com/" }, { site: "https://lampofflighting.com.kotu.com/" }],
  "urun-eslesmedi": [{ alan: { liste: "studio" } }, { alan: { urun: "LampOff Studio" } }, { alan: { urun: undefined } }],
  "dil-eslesmedi": [{ alan: { dil: "en" } }, { dil: "it" }],
  "izin-yok": [{ alan: { kvkk_rizasi: undefined } }, { alan: { kvkk_rizasi: "hayir" } }],
  "spam-kontrolu": [{ alan: { kontrol: undefined } }, { alan: { kontrol: "x" } }],
  "kayit-no-yok": [{ alan: { gonderim_no: undefined } }],
  "eposta-gecersiz": [{ alan: { email: "yok" } }, { alan: { email: "a@b.co, c@d.co" } }, { alan: { email: "a@b.co&#10;Bcc: c@d.co" } }],
  "cift-alan": [{ ekSatir: '<tr><td><strong>email</strong></td> <td><pre>baska@example.com</pre></td></tr>' }],
};
for (const [neden, L] of Object.entries(RED)) L.forEach((o, i) => test(`ret ${neden} ${i + 1}: iletilir ama yanıt ve kayıt yok`, async () => {
  assert.equal((await k(o)).neden, neden); const env = ortam(); await gelen(env, posta(o));
  assert.equal(env.ilet.length, 1); assert.equal(env.giden.length, 0); assert.equal(env.DB.hepsi().length, 0);
}));
test("DMARC kaydı olmasa da hizalı DKIM yeter", () => assert.ok(kaynakDogru([{ key: "authentication-results", value: "mx.cloudflare.net; dkim=pass header.d=formsubmit.co; dmarc=none" }], "formsubmit.co")));

test("doğrudan 'LampOff Cue' e-postası elle doğrulanır, otomatik yanıt almaz", async () => {
  const o = { kimden: "Biri <biri@example.com>", konu: "LampOff Cue", auth: "mx.cloudflare.net; dmarc=pass header.from=example.com" };
  assert.equal((await k(o)).tur, "elle"); const env = ortam(); await gelen(env, posta(o)); assert.equal(env.giden.length, 0); assert.equal(env.ilet.length, 1);
  assert.equal((await k({ ...o, auth: "mx.cloudflare.net; dmarc=fail" })).tur, "yok");
  assert.equal((await k({ ...o, basliklar: ["Auto-Submitted: auto-replied"] })).tur, "yok"); assert.equal((await k({ ...o, konu: "Merhaba" })).tur, "yok");
});
test("test kayıtları açık modda müşteri yanıtı almaz", async () => {
  for (const o of [{ konu: "LampOff Cue bekleme listesi (tr) - TEST" }, { alan: { email: "info+test@lampofflighting.com" } }, { alan: { email: "a+test1@example.com" } }]) { const env = ortam(); await gelen(env, posta(o)); assert.equal(env.giden.length, 0); assert.equal(env.DB.hepsi()[0].durum, "gonderilmedi"); }
});
test("test modu: yalnız izinli iç adres, gerçek kişi asla", async () => {
  const env = ortam({ MOD: "test" }), T = "LampOff Cue bekleme listesi (tr) - TEST";
  await gelen(env, posta()); await gelen(env, posta({ konu: T, alan: { email: "yabanci@example.com" } })); await gelen(env, posta({ alan: { email: "ic@example.org" } })); assert.equal(env.giden.length, 0);
  await gelen(env, posta({ konu: T, alan: { email: "ic@example.org" } })); assert.deepEqual(env.giden.map((m) => m.to), ["ic@example.org"]);
});
test("kapalıyken gelen kayıt, sistem açılınca toplu e-posta almaz", async () => {
  for (const MOD of ["kapali", undefined, "yanlis"]) { const env = ortam({ MOD }); await gelen(env, posta()); env.MOD = "acik"; env.t += 6e5; await W.scheduled({}, env); assert.equal(env.giden.length, 0); assert.equal(env.DB.hepsi()[0].eposta, null); }
});
test("tekrar: aynı kayıt no, aynı adres (harf farkı dahil) ikinci e-postayı almaz", async () => {
  const env = ortam(), p = posta({ alan: { gonderim_no: "aaaaaaaa-bbbb" } }); await gelen(env, p); await gelen(env, p);
  await gelen(env, posta({ alan: { gonderim_no: "aaaaaaaa-bbbb", email: "baska@example.com" } })); await gelen(env, posta({ dil: "en", alan: { email: "KISI@Example.com" } })); assert.equal(env.giden.length, 1);
});
test("aynı anda 10 teslim ve 10 gönderim tek e-posta üretir", async () => {
  const env = ortam(), p = posta(); await Promise.all(Array.from({ length: 10 }, () => gelen(env, p))); await Promise.all(Array.from({ length: 10 }, () => gonder(env, 1))); assert.equal(env.giden.length, 1);
});
test("geçici hata: artan aralıkla yeniden dener, bir kez gönderir", async () => {
  const env = ortam({ hata: kod("E_RATE_LIMIT_EXCEEDED"), birKez: true }); await gelen(env, posta()); assert.equal(env.giden.length, 0);
  env.t += 4 * 6e4; await W.scheduled({}, env); assert.equal(env.giden.length, 0); env.t += 6e4; await W.scheduled({}, env); await W.scheduled({}, env); assert.equal(env.giden.length, 1);
});
test("sürekli geçici hata 6 denemede durur", async () => {
  let n = 0; const env = ortam({ EMAIL: { send: async () => { n++; throw kod("E_INTERNAL_SERVER_ERROR"); } } }); await gelen(env, posta());
  for (let i = 0; i < 40; i++) { env.t += 144e5; await W.scheduled({}, env); } assert.equal(n, 6); assert.equal(env.DB.hepsi()[0].durum, "basarisiz");
});
test("kalıcı hata ve belirsiz sonuç yeniden denenmez", async () => {
  for (const [h, d] of [[kod("E_RECIPIENT_NOT_ALLOWED"), "basarisiz"], [kod("E_RECIPIENT_SUPPRESSED"), "geri-dondu"], [new Error("bağlantı koptu"), "belirsiz"]]) { const env = ortam({ hata: h, birKez: true }); await gelen(env, posta()); env.t += 864e5; await W.scheduled({}, env); assert.equal(env.giden.length, 0); assert.equal(env.DB.hepsi()[0].durum, d); }
});
test("yarıda kesilen gönderim ikinci kez gönderilmez", async () => {
  const env = ortam({ EMAIL: { send: () => new Promise(() => {}) } }); gelen(env, posta()); await new Promise((r) => setTimeout(r, 50)); assert.equal(env.DB.hepsi()[0].durum, "gonderiliyor");
  env.t += 16 * 6e4; env.EMAIL = { send: async (m) => (env.giden.push(m), { messageId: "x" }) }; await W.scheduled({}, env); assert.equal(env.giden.length, 0); assert.equal(env.DB.hepsi()[0].durum, "belirsiz");
});
test("günlük sınır: fazlası ertesi gün gider", async () => {
  const env = ortam({ GUNLUK_SINIR: "2" }); for (let i = 0; i < 4; i++) await gelen(env, posta({ alan: { email: `k${i}@example.com` } })); assert.equal(env.giden.length, 2); env.t += 25 * 36e5; await W.scheduled({}, env); assert.equal(env.giden.length, 4);
});
test("teslim, geri dönüş, şikâyet işlenir; olay tekrarı ve geç gelen teslim sonucu bozmaz", async () => {
  const env = ortam(); await gelen(env, posta()); let ack = 0; const olay = (t, id = "m1") => ({ body: { type: "cf.email.sending.message." + t, payload: { messageId: id, delivery: { smtpStatusCode: "550" } } }, ack: () => ack++, retry: () => assert.fail() });
  await W.queue({ messages: [olay("delivered")] }, env); assert.equal(env.DB.hepsi()[0].durum, "teslim"); await W.queue({ messages: [olay("bounced"), olay("bounced"), olay("delivered"), olay("bounced", "yok")] }, env); assert.equal(env.DB.hepsi()[0].durum, "geri-dondu"); await W.queue({ messages: [olay("complained"), olay("delivered")] }, env); assert.equal(env.DB.hepsi()[0].durum, "sikayet"); assert.equal(ack, 7);
});
test("asıl posta korunur: veritabanı bozuksa yine iletilir, iletme bozuksa hata döner ve yanıt gitmez", async () => {
  const env = ortam(); env.DB = { prepare() { throw new Error("db"); } }; await gelen(env, posta()); assert.equal(env.ilet.length, 1); assert.equal(env.giden.length, 0);
  const e2 = ortam({ iletHata: true }); await assert.rejects(gelen(e2, posta())); assert.equal(e2.giden.length, 0); const e3 = ortam(); await gelen(e3, "bozuk"); assert.equal(e3.ilet.length, 1);
});
test("loglarda e-posta adresi yok, açık adres 7 gün sonra silinir", async (c) => {
  const L = []; c.mock.method(console, "log", (x) => L.push(x)); const env = ortam({ hata: kod("E_RATE_LIMIT_EXCEEDED"), birKez: true }); await gelen(env, posta()); env.t += 6e5; await W.scheduled({}, env); assert.ok(L.length >= 3); assert.doesNotMatch(L.join(), /@|kisi/);
  env.t += 8 * 864e5; await W.scheduled({}, env); assert.equal(env.DB.hepsi()[0].eposta, null); await gelen(env, posta()); assert.equal(env.giden.length, 1);
});
