// info@lampofflighting.com'a gelen her e-postayı ÖNCE eskisi gibi iletir, sonra geçerli Cue kaydına bir kez onay e-postası yollar.
import PostalMime from "postal-mime";
import { karar } from "./karar.js";
import { eposta } from "./metin.js";

const DK = 60_000, BEKLE = [5, 30, 120, 720, 1440]; // dakika
const GECICI = new Set(["E_RATE_LIMIT_EXCEEDED", "E_DAILY_LIMIT_EXCEEDED", "E_INTERNAL_SERVER_ERROR", "E_EMAIL_SENDING_NOT_READY"]);
const yaz = (olay, ek = {}) => console.log(JSON.stringify({ olay, ...ek })); // e-posta adresi asla loglanmaz
const simdi = (env) => env.SAAT?.() ?? Date.now();
const mod = (env) => (["test", "acik"].includes(env.MOD) ? env.MOD : "kapali");
const testler = (env) => (env.TEST_ALICILAR ?? "").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);

async function ozet(env, s) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.OZET_ANAHTARI), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function kaydet(env, k) {
  const t = simdi(env), m = mod(env);
  // Yalnız o an gönderilebilecek kayıt sıraya girer. Sistem kapalıyken gelenler sonradan toplu e-posta almaz.
  const uygun = m === "acik" ? k.tur === "kayit" : m === "test" && k.tur === "test" && testler(env).includes(k.eposta);
  // kayit_no ve eposta_ozet ayrı ayrı UNIQUE: aynı kayıt ya da aynı adres ikinci kez e-posta almaz.
  const r = await env.DB.prepare("INSERT INTO onay (kayit_no, eposta_ozet, eposta, dil, tur, durum, olusturma, sonraki) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING id")
    .bind(k.kayitNo, await ozet(env, k.tur === "test" ? k.eposta + "|" + k.kayitNo : k.eposta), uygun ? k.eposta : null, k.dil, k.tur, uygun ? "bekliyor" : "gonderilmedi", t, uygun ? t : null).first();
  yaz(r ? "kayit" : "tekrar", { id: r?.id, dil: k.dil, tur: k.tur });
  return r && uygun ? r.id : null;
}

export async function gonder(env, id) {
  const m = mod(env), t = simdi(env);
  if (m === "kapali") return "kapali";
  const s = await env.DB.prepare("SELECT * FROM onay WHERE id=?").bind(id).first();
  if (!s?.eposta || s.durum !== "bekliyor") return "atla";
  // Test modunda yalnız izinli iç adreslere, açık modda yalnız gerçek kayıtlara gider.
  if (m === "test" ? s.tur !== "test" || !testler(env).includes(s.eposta) : s.tur !== "kayit") return "atla";
  const gun = await env.DB.prepare("SELECT COUNT(*) n FROM onay WHERE gonderim > ?").bind(t - 1440 * DK).first();
  if (gun.n >= Number(env.GUNLUK_SINIR ?? 100)) { yaz("gunluk-sinir"); return "sinir"; }
  // Önce sahiplen: aynı anda iki çalışma aynı satırı alamaz.
  const al = await env.DB.prepare("UPDATE onay SET durum='gonderiliyor', deneme=deneme+1, gonderim=? WHERE id=? AND durum='bekliyor' RETURNING deneme").bind(t, id).first();
  if (!al) return "atla";
  try {
    const r = await env.EMAIL.send({ from: { email: env.GONDEREN, name: "LampOff" }, to: s.eposta, replyTo: env.YANIT, headers: { "X-Auto-Response-Suppress": "All" }, ...eposta(s.dil) });
    await env.DB.prepare("UPDATE onay SET durum='gonderildi', mesaj_no=?, hata=NULL WHERE id=?").bind(r.messageId, id).run();
    yaz("gonderildi", { id, dil: s.dil });
    return "gonderildi";
  } catch (e) {
    const kod = e?.code ?? "";
    // Kod yoksa e-postanın çıkıp çıkmadığı bilinmez: ikinci kez göndermemek için durur, elle bakılır.
    let durum = kod ? "basarisiz" : "belirsiz", sonraki = null;
    if (GECICI.has(kod) && al.deneme <= BEKLE.length) { durum = "bekliyor"; sonraki = t + BEKLE[al.deneme - 1] * DK; }
    if (kod === "E_RECIPIENT_SUPPRESSED") durum = "geri-dondu";
    await env.DB.prepare("UPDATE onay SET durum=?, sonraki=?, hata=?, gonderim=NULL WHERE id=?").bind(durum, sonraki, kod || "bilinmeyen", id).run();
    yaz("hata", { id, kod: kod || "bilinmeyen", durum, deneme: al.deneme });
    return durum;
  }
}

export default {
  async email(message, env) {
    // İletme en önemli iş: başarısızsa hata fırlatılır, gönderen sunucu yeniden dener.
    const ham = await new Response(message.raw).arrayBuffer();
    await message.forward(env.ILET);
    try {
      const k = karar(await PostalMime.parse(ham));
      if (k.tur === "yok" || k.tur === "elle") { if (k.neden !== "form-degil") yaz(k.tur, { neden: k.neden }); return; }
      let id;
      for (let i = 0; ; i++) { try { id = await kaydet(env, k); break; } catch (e) { if (i === 2) throw e; } }
      if (id) await gonder(env, id);
    } catch (e) { yaz("isleme-hatasi", { ad: e?.name }); } // iletme zaten yapıldı, asıl posta etkilenmez
  },

  async scheduled(_, env) {
    const t = simdi(env);
    // 15 dakikadır "gonderiliyor" kalan satır yarıda kesilmiştir; çift göndermemek için belirsiz sayılır.
    await env.DB.prepare("UPDATE onay SET durum='belirsiz', hata='yarida' WHERE durum='gonderiliyor' AND gonderim < ?").bind(t - 15 * DK).run();
    const { results } = await env.DB.prepare("SELECT id FROM onay WHERE durum='bekliyor' AND sonraki <= ? ORDER BY id LIMIT 20").bind(t).all();
    for (const { id } of results) await gonder(env, id);
    // Açık adres yalnız gerektiği sürece durur; 7 gün sonra tek yönlü özet kalır.
    await env.DB.prepare("UPDATE onay SET eposta=NULL, durum=CASE durum WHEN 'bekliyor' THEN 'suresi-doldu' ELSE durum END WHERE eposta IS NOT NULL AND olusturma < ?").bind(t - 7 * 1440 * DK).run();
  },

  // Cloudflare Email Sending olayları: teslim, geri dönüş, şikâyet. Aynı olay iki kez gelse de sonuç değişmez.
  async queue(batch, env) {
    const D = { "message.delivered": "teslim", "message.bounced": "geri-dondu", "message.complained": "sikayet", "message.rejected": "reddedildi", "message.failed": "basarisiz" };
    for (const m of batch.messages) {
      const durum = D[m.body?.type?.replace("cf.email.sending.", "")], no = m.body?.payload?.messageId;
      try {
        if (durum && no) {
          const r = await env.DB.prepare("UPDATE onay SET durum=?, hata=? WHERE mesaj_no=? AND durum<>'sikayet' AND NOT (durum='geri-dondu' AND ?='teslim') RETURNING id").bind(durum, m.body.payload.delivery?.smtpStatusCode ?? null, no, durum).first();
          if (r) yaz(durum, { id: r.id });
        }
        m.ack();
      } catch { m.retry(); }
    }
  },
};
