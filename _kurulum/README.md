# Sahne kütüphanesi: işleyiş ve kurulum

Sunucu kodu ve veritabanı yok. Sayfalar statik, sahne listesi `sahneler/veri.json` dosyasında,
dosyalar Cloudflare R2'de. Başvurular, bildirimler ve çizim talepleri FormSubmit ile
info@lampofflighting.com adresine e-posta olarak gelir.

- Sayfalar: `/sahneler/` (TR) ve `/en/venues/` (EN). Üretici: `python3 _kurulum/sahneler_sayfalar.py`
  (menü ve altbilgi studio/ sayfalarından kopyalanır; studio değişince tekrar çalıştırın).
- Kod: `assets/sahneler.js`, stil: `assets/sahneler.css`, 3D görüntüleyici: `assets/sahne3d.js` (kaynağı `_kurulum/sahne3d/`).
- Ayar: `assets/sahneler-config.js` içindeki `files` = R2 adresi.

## Bir başvuru geldiğinde

1. E-postadaki **alan_adi_eslesmesi** satırına bakın.
   - `EVET`: gönderenin e-postası sahnenin web sitesiyle aynı alan adında. Bu adrese kısa bir teyit e-postası atmak yeterli.
   - `HAYIR`: sahnenin **kendi web sitesindeki** telefonu arayıp gönderenin orada çalıştığını teyit edin. Formdaki telefona değil, sitedeki numaraya güvenin.
2. Dosya bağlantısını açın: en az bir PDF var mı, kişisel veri, tahliye veya güvenlik planı, tanınabilir yüz var mı?
3. Ölçüler mantıklı mı (form 2–120 m dışını zaten kabul etmez)?
4. Uygunsa yayınlayın (aşağıda), uygun değilse gerekçesiyle gönderene yazın.

## Sahne yayınlama

1. Dosyaları R2'deki depoya, sahnenin kısa adıyla bir klasöre yükleyin: `kadikoy-sahne-istanbul/plan.pdf`.
   Dosya adlarında Türkçe karakter ve boşluk kullanmayın.
2. `sahneler/veri.json` içindeki `sahneler` listesine bir kayıt ekleyin:

```json
{
  "slug": "kadikoy-sahne-istanbul",
  "name": "Kadıköy Sahne",
  "name_en": "Kadikoy Stage",
  "city": "İstanbul", "country": "TR", "type": "theatre",
  "w": 14, "d": 10, "h": 8.5,
  "rigging": "16 motor noktası, her biri 500 kg",
  "power": "2 × 125 A CEE",
  "inventory": "12 × LED wash, grandMA3 light",
  "notes": "Yükleme kapısı 3 × 4 m",
  "contact_email": "teknik@kadikoysahne.com",
  "website": "https://kadikoysahne.com",
  "verified": true,
  "lampoff": false,
  "updated": "2026-12-10",
  "files": [
    { "kind": "plan", "title": "Sahne planı 2026.pdf", "path": "kadikoy-sahne-istanbul/plan.pdf", "size": 2400000 },
    { "kind": "cad", "title": "Plan.dwg", "path": "kadikoy-sahne-istanbul/plan.dwg" },
    { "kind": "model3d", "title": "3D model", "path": "kadikoy-sahne-istanbul/model.glb" }
  ]
}
```

- `type`: theatre, concert, club, outdoor, multi, tv, other.
- `kind`: plan, rider, cad, mvr, model3d, photo, other. `size` bayt cinsinden, isteğe bağlı.
- `verified: true` yalnızca sahneyle teyit edildiyse ("Sahne doğruladı" rozeti çıkar).
- `lampoff: true` çizimi LampOff hazırladıysa ve sahne onayladıysa.
- `rigging_en`, `power_en`, `inventory_en`, `notes_en` yazılırsa İngilizce sayfada onlar görünür.
- Yayından kaldırmak için kaydı silin ya da `"yayinda": false` ekleyin; R2'deki dosyaları da silin.
- 3D model metre biriminde, Y ekseni yukarı GLB olmalı (sitedeki Dönüştürücü'nün çıktısı böyle). 10 MB altında tutun.
- Kaydettikten sonra JSON'un bozulmadığını kontrol edin: `python3 -m json.tool sahneler/veri.json`.

R2 henüz kurulmadıysa (`files` boş) dosyalar `sahneler/dosyalar/` klasöründen okunur. Bu sadece birkaç küçük dosya için;
sitenin toplam boyutunu büyütmemek için asıl yer R2.

## Cloudflare kurulumu (bir kerelik, Melis)

Hesap, alan adı ve faturalama sahibin elinde olmalı; şifre veya anahtar kimseyle paylaşılmaz.

1. ✅ **Hesap (yapıldı, 10 Ara 2026):** cloudflare.com'da ücretsiz hesap açın, iki adımlı doğrulamayı açın.
2. ✅ **Alan adı (yapıldı, 10 Ara 2026):** Ad sunucuları Turkticaret'te Cloudflare'e çevrildi. Kayıtlar şimdilik
   yalnız DNS (proxy kapalı, site hâlâ GitHub Pages'te). Email Routing açık; SPF hem Cloudflare'i hem Turkticaret'i kapsıyor.
   "Add a domain" ile lampofflighting.com'u ekleyin (Free plan). Cloudflare mevcut DNS kayıtlarını okur.
   Sonra alan adını aldığınız firmanın (Turkticaret) panelinde ad sunucularını Cloudflare'in verdiği iki adresle
   değiştirin. Geçiş birkaç saat sürebilir.
   **E-posta:** info@ gelen postası Cloudflare Email Routing ile Gmail'e yönlendirilir. Bu yüzden MX kayıtları
   mx.turkticaret.net'ten Cloudflare'in `route*.mx.cloudflare.net` kayıtlarına geçer ve SPF (TXT) kaydına Cloudflare
   eklenir. Turkticaret SMTP yalnız gönderim için kalabilir (SPF'de onun kaydı da durmalı).
   Bu adımlar e-posta kurulumuyla birlikte bir kez yapılır; site ve R2 için ayrıca DNS taşınmaz.
3. **Site:** "Workers & Pages" bölümünden GitHub'daki lampoff-site deposunu bağlayın (derleme komutu yok, çıktı klasörü
   kök). Her push'ta site kendiliğinden yayınlanır. Sonra özel alan adı olarak lampofflighting.com'u ekleyin ve
   GitHub Pages'teki özel alan adını kaldırın.
4. **R2:** R2'yi etkinleştirin, `lampoff-sahneler` adında bir depo (bucket) açın. Ayarlar > Public access >
   Custom domain ile `dosya.lampofflighting.com` adresini bağlayın.
5. **CORS** (3D modelin sitede açılması için): depo ayarları > CORS policy:

```json
[
  {
    "AllowedOrigins": ["https://lampofflighting.com", "https://www.lampofflighting.com"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 86400
  }
]
```

6. `assets/sahneler-config.js` içinde `files: 'https://dosya.lampofflighting.com/'` yazın.

Ücretler (Aralık 2026): R2 10 GB'a kadar ücretsiz, sonrası GB başına aylık yaklaşık 0,02 $; indirme ücretsiz.
Site barındırma ücretsiz.

## İleride: sahneler kendisi yüklesin

Başvuru sayısı elle yürütülemeyecek kadar artarsa aynı R2 deposunun önüne küçük bir Cloudflare Worker yazılır
(e-posta ile doğrulama, yükleme izni, onay listesi). Sayfalar ve veri biçimi aynı kalır.
