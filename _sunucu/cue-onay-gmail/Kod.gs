/**
 * LampOff Cue bekleme listesi: onay e-postası (Gmail + Apps Script). TASLAK, kurulmadı.
 * Yalnız e-posta başlıklarını görür (gmail.metadata); içerik okuyamaz, posta silemez, değiştiremez.
 * Loglara ve kayıtlara e-posta adresi, konu ya da hata metni yazılmaz.
 */
const AYAR = {
  GONDEREN_AD: "LampOff",
  YANIT: "info@lampofflighting.com",
  GUNLUK_SINIR: 100,
  TUR_SINIRI: 20,       // tek çalışmada en çok gönderim
  SURE_SINIRI: 240000,  // ms; Google 6 dakikada keser
  KAYIT_SINIRI: 5000,   // Script Properties toplam 500 KB
  OKUMA_DENEMESI: 12,
};
const MODLAR = ["KAPALI", "KURU", "TEST", "ACIK"];
// İç test: yalnız kendi Gmail kutumuzun lampoff.info+cue-xx@gmail.com takma adresleri
const IC_TEST = /^lampoff\.info\+cue-[a-z0-9]{1,12}@gmail\.com$/;
const ADRES = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** Bir kez elle çalıştırılır. Başlangıç noktasını "şimdi" yapar; önceki e-postalar hiçbir zaman işlenmez. */
function kurulum() {
  kilitli_(function (p) {
    if (!p.getProperty("ANAHTAR")) p.setProperty("ANAHTAR", Utilities.getUuid() + Utilities.getUuid());
    const hepsi = p.getProperties();
    Object.keys(hepsi).filter(function (k) { return k.indexOf("b:") === 0; }).forEach(function (k) { p.deleteProperty(k); });
    p.setProperties({ KONUM: String(Gmail.Users.getProfile("me").historyId), MOD: "KURU" });
    p.deleteProperty("DUR");
  });
  durum();
}

/** Acil durdurma. */
function kapat() { PropertiesService.getScriptProperties().setProperty("MOD", "KAPALI"); }

/** Yalnız sayılar: adres göstermez. */
function durum() {
  const h = PropertiesService.getScriptProperties().getProperties(), say = {};
  Object.keys(h).forEach(function (k) { if (k.indexOf("k:") === 0) { const d = h[k].split("|")[0]; say[d] = (say[d] || 0) + 1; } });
  const o = { mod: h.MOD || "KAPALI", dur: h.DUR || "", bekleyen: Object.keys(h).filter(function (k) { return k.indexOf("b:") === 0; }).length, kayitlar: say, sayac: JSON.parse(h.SAYAC || "{}") };
  console.log(JSON.stringify(o));
  return o;
}

/** Zamanlayıcının çağırdığı işlev (5 dakikada bir). */
function calistir() { kilitli_(tur_); }

function kilitli_(is) {
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(1000)) return;
  try { is(PropertiesService.getScriptProperties()); } finally { kilit.releaseLock(); }
}

function tur_(p) {
  const basla = Date.now(), h = p.getProperties(), mod = h.MOD || "KAPALI";
  if (h.DUR || !h.KONUM || !h.ANAHTAR) return;
  if (MODLAR.indexOf(mod) < 0) return dur_(p, "bilinmeyen-mod");

  // Önceki çalışma gönderim sırasında kesildiyse sonuç bilinmiyor: bir daha gönderilmez.
  Object.keys(h).forEach(function (k) {
    if (k.indexOf("k:") === 0 && h[k].split("|")[0] === "gidiyor") { h[k] = "belirsiz|" + basla; p.setProperty(k, h[k]); }
  });

  const yeni = yeniler_(p, h);
  if (!yeni) return;
  // Kapalıyken gelenler atlanır; sonradan toplu yanıt almazlar.
  if (mod === "KAPALI") {
    Object.keys(h).filter(function (k) { return k.indexOf("b:") === 0; }).forEach(function (k) { p.deleteProperty(k); });
    p.setProperty("KONUM", yeni.konum);
    return;
  }
  // Önce sıraya yaz, sonra konumu ilerlet: arada kesilirse kayıp da çift gönderim de olmaz.
  const ek = {};
  yeni.idler.forEach(function (id) { if (!h["b:" + id]) ek["b:" + id] = h["b:" + id] = "0"; });
  if (Object.keys(ek).length) p.setProperties(ek);
  p.setProperty("KONUM", yeni.konum);

  const sayac = JSON.parse(h.SAYAC || "{}");
  let giden = 0, ustUste = 0;
  const say = function (ad) { sayac[ad] = (sayac[ad] || 0) + 1; };
  const bitir = function (neden) { p.setProperty("SAYAC", JSON.stringify(sayac)); if (neden) dur_(p, neden); };

  const sira = Object.keys(h).filter(function (k) { return k.indexOf("b:") === 0; });
  for (let i = 0; i < sira.length; i++) {
    const b = sira[i];
    if (Date.now() - basla > AYAR.SURE_SINIRI || giden >= AYAR.TUR_SINIRI) break;
    let m;
    try {
      m = Gmail.Users.Messages.get("me", b.slice(2), { format: "metadata", metadataHeaders: ["From", "To", "Reply-To", "Subject", "Authentication-Results"] });
    } catch (e) {
      const n = Number(h[b]) + 1;
      if (kod_(e) === 404) p.deleteProperty(b);
      else if (n >= AYAR.OKUMA_DENEMESI) { p.deleteProperty(b); say("okunamadi"); }
      else p.setProperty(b, String(n));
      continue;
    }
    const s = karar_((m.payload && m.payload.headers) || [], m.labelIds || []);
    if (s.tur === "yok") { say(s.neden); p.deleteProperty(b); continue; }

    const icTest = IC_TEST.test(s.eposta);
    if (mod === "KURU") { say("kuru-" + s.tur); p.deleteProperty(b); continue; }
    if (mod === "TEST" && !icTest) { say("test-modunda-atlandi"); p.deleteProperty(b); continue; }
    if (mod === "ACIK" && s.tur === "test") { say("test-kaydi"); p.deleteProperty(b); continue; }

    const k = "k:" + ozet_(s.eposta, h.ANAHTAR);
    if (h[k]) { say("tekrar"); p.deleteProperty(b); continue; }
    if (Object.keys(h).filter(function (x) { return x.indexOf("k:") === 0; }).length >= AYAR.KAYIT_SINIRI) return bitir("kayit-siniri");

    const gun = Utilities.formatDate(new Date(), "Europe/Istanbul", "yyyy-MM-dd");
    const g = (h.GUN || "").split("|"), bugun = g[0] === gun ? Number(g[1]) : 0;
    if (bugun >= AYAR.GUNLUK_SINIR || MailApp.getRemainingDailyQuota() < 1) { say("sinir-bekliyor"); break; } // sırada kalır

    h[k] = "gidiyor|" + Date.now(); h.GUN = gun + "|" + (bugun + 1);
    const once = {}; once[k] = h[k]; once.GUN = h.GUN;
    p.setProperties(once);
    let son;
    try {
      const t = epostaMetni(s.dil);
      MailApp.sendEmail(s.eposta, t.subject, t.text, { htmlBody: t.html, name: AYAR.GONDEREN_AD, replyTo: AYAR.YANIT });
      son = "gonderildi"; giden++; ustUste = 0;
    } catch (e) {
      const y = String((e && e.message) || "");
      if (/too many times|quota|limit exceeded/i.test(y)) { // kesin gitmedi: kaydı aç, sırada beklet
        p.deleteProperty(k); say("google-kotasi"); break;
      }
      son = /invalid (email|recipient)|no recipient/i.test(y) ? "red" : "belirsiz";
      if (son === "belirsiz") ustUste++;
    }
    h[k] = son + "|" + Date.now();
    p.setProperty(k, h[k]); p.deleteProperty(b); say(son);
    if (ustUste >= 3) return bitir("ust-uste-hata");
  }
  bitir();
}

/** Son konumdan sonra gelen iletilerin numaraları. Gelen kutusunun eskisi hiç listelenmez. */
function yeniler_(p, h) {
  const gor = {}, idler = []; let sayfa, konum = h.KONUM, n = 0;
  try {
    do {
      const r = Gmail.Users.History.list("me", { startHistoryId: h.KONUM, historyTypes: ["messageAdded"], maxResults: 500, pageToken: sayfa });
      (r.history || []).forEach(function (x) {
        (x.messagesAdded || []).forEach(function (a) {
          const et = a.message.labelIds || [];
          if (gor[a.message.id] || ["SENT", "DRAFT", "SPAM", "TRASH"].some(function (e) { return et.indexOf(e) >= 0; })) return;
          gor[a.message.id] = 1; idler.push(a.message.id);
        });
      });
      konum = String(r.historyId || konum); sayfa = r.nextPageToken;
    } while (sayfa && ++n < 20);
  } catch (e) {
    if (kod_(e) === 404) dur_(p, "konum-eskidi"); // bir haftadan uzun ara: tahmin yürütme, dur
    return null;                                    // geçici hata: konum ilerlemez, sonraki turda yeniden
  }
  if (sayfa) { dur_(p, "cok-fazla-ileti"); return null; }
  return { idler: idler, konum: konum };
}

/** Yalnız başlıklara bakarak karar verir. Yan etkisi yok. */
function karar_(basliklar, etiketler) {
  const yok = function (neden) { return { tur: "yok", neden: neden }; };
  const v = function (ad) { return basliklar.filter(function (b) { return b.name.toLowerCase() === ad; }).map(function (b) { return String(b.value).trim(); }); };
  const adres = function (x) { const a = x.match(/<([^<>]*)>$/); return (a ? a[1] : x).trim().toLowerCase(); };
  const kimden = v("from"), kime = v("to"), yanit = v("reply-to"), konu = v("subject");

  if (kimden.length !== 1 || adres(kimden[0]) !== "submissions@formsubmit.co") return yok("form-degil");
  if (etiketler.indexOf("SPAM") >= 0 || etiketler.indexOf("TRASH") >= 0) return yok("spam-ya-da-cop");
  const k = konu.length === 1 && konu[0].match(/^LampOff Cue bekleme listesi \(([a-z]{2})\)( - TEST)?$/);
  if (!k) return yok("baska-form");
  if (!METIN[k[1]]) return yok("dil-yok");
  if (kime.length !== 1 || adres(kime[0]) !== AYAR.YANIT) return yok("alici-farkli");
  if (!kaynakDogru_(v("authentication-results")[0])) return yok("kaynak-dogrulanmadi");
  const eposta = yanit.length === 1 ? adres(yanit[0]) : "";
  if (eposta.length > 120 || !ADRES.test(eposta) || /@formsubmit\.co$/.test(eposta)) return yok("eposta-gecersiz");
  const test = !!k[2] || /\+test[^@]*@/.test(eposta) || /@lampofflighting\.com$/.test(eposta) || /^lampoff\.info(\+[^@]*)?@gmail\.com$/.test(eposta);
  return { tur: test ? "test" : "kayit", eposta: eposta, dil: k[1] };
}

/** Yalnız Gmail'in en üste yazdığı sonuç geçerli: formsubmit.co için DMARC ve DKIM birlikte "pass" olmalı. */
function kaynakDogru_(ilk) {
  if (!ilk || ilk.split(";")[0].trim().toLowerCase() !== "mx.google.com") return false;
  const b = ilk.replace(/"[^"]*"/g, " ").replace(/\([^)]*\)/g, " ").toLowerCase().split(";").map(function (x) { return x.trim(); });
  return b.some(function (x) { return /^dmarc=pass\b.*\bheader\.from=formsubmit\.co$/.test(x); }) &&
    b.some(function (x) { return /^dkim=pass\b.*\bheader\.(i=@|d=)formsubmit\.co(\s|$)/.test(x); });
}

function ozet_(eposta, anahtar) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(eposta, anahtar)).slice(0, 22);
}
function kod_(e) { return Number((e && e.details && e.details.code) || (/not found/i.test(String(e && e.message)) ? 404 : 0)); }

/** Kendini durdurur. Hata fırlatması Google'ın hesap sahibine hata bildirimi göndermesini sağlar. */
function dur_(p, neden) { p.setProperty("DUR", neden); throw new Error("Cue onay durdu: " + neden); }
