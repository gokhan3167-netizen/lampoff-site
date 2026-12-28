// Gelen e-posta geçerli bir Cue kaydı mı? Yan etkisi yok, yalnız karar verir.
import { DILLER } from "./metin.js";

const GONDEREN = "submissions@formsubmit.co";
const EPOSTA = /^[^\s@<>"',;:()[\]\\]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;
const coz = (s) => s.replace(/<[^>]*>/g, "").replace(/&#0?39;|&#x27;/gi, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();

/** Kaynak doğrulama: yalnız Cloudflare'in en üste yazdığı ilk Authentication-Results satırı geçerli. */
export function kaynakDogru(basliklar, alan) {
  const ilk = basliklar.find((h) => h.key === "authentication-results")?.value;
  if (!ilk || ilk.split(";")[0].trim().split(/\s+/)[0].toLowerCase() !== "mx.cloudflare.net") return false;
  const bolum = ilk.replace(/\([^)]*\)/g, " ").toLowerCase().split(";").map((x) => x.trim());
  const uygun = (d) => d === alan || d?.endsWith("." + alan);
  if (bolum.some((b) => /^dmarc=pass\b/.test(b) && uygun(b.match(/header\.from=([^\s]+)/)?.[1] ?? alan))) return true;
  return bolum.some((b) => /^dkim=pass\b/.test(b) && uygun(b.match(/header\.(?:d=|i=@?)([^\s]+)/)?.[1]));
}

/** FormSubmit tablosu → {ad: değer}. Aynı ad iki kez gelirse null (şüpheli). */
export function alanlar(html = "") {
  const o = Object.create(null);
  for (const [, ad, deger] of html.matchAll(/<strong>([^<]*)<\/strong>\s*<\/td>\s*<td[^>]*>\s*<pre[^>]*>([\s\S]*?)<\/pre>/g)) {
    if (coz(ad) in o) return null;
    o[coz(ad)] = coz(deger);
  }
  return o;
}

/** p: postal-mime çıktısı. Sonuç: {tur: "kayit"|"test"|"elle"|"yok", neden, ...} */
export function karar(p) {
  const kimden = p.from?.address?.toLowerCase() ?? "", konu = (p.subject ?? "").trim();
  const yok = (neden) => ({ tur: "yok", neden });
  if (kimden !== GONDEREN) return dogrudan(p, kimden, konu) ?? yok("form-degil");
  const k = konu.match(/^LampOff Cue bekleme listesi \(([a-z]{2})\)( - TEST)?$/);
  if (!k) return yok("baska-form");
  if (!kaynakDogru(p.headers, "formsubmit.co")) return yok("kaynak-dogrulanmadi");
  if (!/submitted your form on https:\/\/lampofflighting\.com\//.test(p.html ?? "")) return yok("site-eslesmedi");
  const a = alanlar(p.html);
  if (!a) return yok("cift-alan");
  if (a.liste !== "cue" || a.urun !== "LampOff Cue") return yok("urun-eslesmedi");
  if (!DILLER.includes(a.dil) || a.dil !== k[1]) return yok("dil-eslesmedi");
  if (a.kvkk_rizasi !== "evet") return yok("izin-yok");
  if (!/^lampoff-insan-\d{1,7}$/.test(a.kontrol ?? "")) return yok("spam-kontrolu");
  if (!/^[a-z0-9]{6,12}-[a-z0-9]{2,12}$/.test(a.gonderim_no ?? "")) return yok("kayit-no-yok");
  const eposta = (a.email ?? "").toLowerCase();
  if (eposta.length > 120 || !EPOSTA.test(eposta)) return yok("eposta-gecersiz");
  const test = !!k[2] || /\+test[^@]*@/.test(eposta) || eposta.endsWith("@lampofflighting.com");
  return { tur: test ? "test" : "kayit", kayitNo: a.gonderim_no, eposta, dil: a.dil };
}

/** "LampOff Cue" konusuyla doğrudan yazan kişi: otomatik yanıt YOK, elle doğrulanmak üzere yalnız işaretlenir. */
function dogrudan(p, kimden, konu) {
  if (konu.toLowerCase() !== "lampoff cue") return null;
  const v = (ad) => p.headers.find((h) => h.key === ad)?.value ?? "";
  if ((v("auto-submitted") && v("auto-submitted").toLowerCase() !== "no") || v("list-id") || v("list-unsubscribe") || /bulk|list|junk/i.test(v("precedence"))) return null;
  if (!EPOSTA.test(kimden) || !kaynakDogru(p.headers, kimden.split("@")[1])) return null;
  return { tur: "elle", neden: "dogrudan-eposta" };
}
