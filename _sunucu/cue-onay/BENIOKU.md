# LampOff Cue bekleme listesi: otomatik onay e-postası

**Durum: taslak. Kurulmadı, hiçbir müşteriye e-posta gitmedi. `main` dalına alınmaz** (sitedeki her dosya yayınlanır).

## Nasıl çalışır
Form değişmez. Kayıt bugün olduğu gibi FormSubmit üzerinden info@lampofflighting.com adresine gelir. Bu adresi zaten Cloudflare karşılıyor. Küçük bir program gelen her e-postayı önce eskisi gibi Gmail'e iletir, sonra bakar: gerçekten bir Cue kaydı mı? Öyleyse kişiye kendi dilinde bir kez onay e-postası gider. Kayıt bize ulaşmadıysa onay da gitmez.

## Kontroller
- Kaynak: gönderen submissions@formsubmit.co ve Cloudflare'in yazdığı DMARC ya da hizalı DKIM sonucu "pass".
- Site adresi, liste=cue, ürün, sayfa diliyle konu dili, izin kutusu, spam kontrolü, kayıt numarası, geçerli tek adres.
- Tekrar: kayıt numarası ve adres ayrı ayrı benzersiz. Aynı kişi ikinci e-postayı almaz.
- Hata: yalnız geçici hatada 5 dk, 30 dk, 2 sa, 12 sa, 24 sa sonra yeniden dener. Sonuç belirsizse yeniden göndermez, elle bakılır.
- Geri dönen, reddedilen, şikâyet edilen e-posta kayda işlenir. Loglarda e-posta adresi yazmaz.
- Açık adres en çok 7 gün durur, sonra yalnız tek yönlü özet kalır.
- Günde en çok 100 e-posta. Formu başkasının adresiyle dolduran olursa o kişi en çok bir e-posta alır.
- "LampOff Cue" konusuyla doğrudan yazanlara otomatik yanıt gitmez, elle doğrulanacak diye işaretlenir. Diğer postalara dokunulmaz.
- Test kayıtları ("- TEST" konusu, +test ve @lampofflighting.com adresleri) müşteri yanıtı almaz.
- MOD: `kapali` (başlangıç), `test` (yalnız izinli iç adresler), `acik`. Kapalıyken gelenler sonradan toplu e-posta almaz.

## Denendi
`npm test`: 53 test. Ayrıca Cloudflare'in yerel çalışma ortamında (wrangler dev) 11 dil, tekrar, sahte kaynak ve Studio kaydı denendi; dışarı e-posta çıkmadı.

## Henüz denenmedi
Gerçek FormSubmit e-postasındaki DKIM/DMARC satırı görülmedi. Kurulumda ilk iç testte bakılacak; uymuyorsa sistem kimseye yanıt vermez, posta iletimi sürer.

## Kurulum (Melis'in kararından sonra)
1. Cloudflare hesabında Workers Paid planı. Ücretsiz plan yalnız doğrulanmış kendi adreslerimize gönderir; iç test ücretsiz yapılabilir.
2. Email Sending'e `posta.lampofflighting.com` alt alanını ekle. Ana alan eklenmez: Cloudflare DMARC kaydı yoksa `p=reject` ekler, info@ adına başka yerden giden postayı etkileyebilir.
3. D1 veritabanı + `sema.sql`, olay kuyruğu, gizli `OZET_ANAHTARI`, `ILET` adresi. `MOD=test`.
4. info@ yönlendirmesini bu programa çevir. Geri dönüş: yönlendirmeyi eski Gmail adresine almak yeter.
5. İç adreslerle 11 dil denemesi, sonra gizlilik ve rıza metni yayını, sonra `MOD=acik`.

## Gizlilik ve rıza metni (yayınlanmadı, onay ister)
Bugünkü metin adresin yalnız çıkışta "bir kez" haber vermek için kullanılacağını söylüyor. Onay e-postası için 11 dilde değişmesi gerekir. Türkçe öneri:
- Gizlilik: "Bunları yalnızca kaydını aldığımızı bildirmek ve LampOff Cue yayınlandığında sana haber vermek için kullanırız; […] Onay e-postasını Cloudflare aracılığıyla göndeririz."
- Kutu: "…e-posta adresimin yalnızca kayıt onayı ve LampOff Cue duyurusu için kullanılmasına…"
