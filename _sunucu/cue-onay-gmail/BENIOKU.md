# LampOff Cue: onay e-postası, ücretsiz Gmail yolu

**Durum: taslak. Hiçbir hesaba kurulmadı, izin alınmadı, kimseye e-posta gitmedi. `main` dalına alınmaz.**
Form, spam koruması, Cloudflare, DNS ve e-posta yönlendirmesi değişmez.

## Nasıl çalışır
Kayıt bugün olduğu gibi FormSubmit → info@lampofflighting.com → lampoff.info@gmail.com yoluyla gelir. lampoff.info hesabındaki küçük bir Google Apps Script 5 dakikada bir yalnız yeni gelen e-postaların başlığına bakar. Gerçek Cue kaydıysa kişiye sayfasının dilinde bir kez onay gider.

Gönderen: LampOff <lampoff.info@gmail.com>. Yanıt adresi: info@lampofflighting.com. Alıcı: formu dolduran adres (FormSubmit bunu Reply-To başlığına yazar).

## Google izinleri (iki tane)
| İzin | Neden | Yapamadığı |
|---|---|---|
| `gmail.metadata` | Yeni e-postanın gönderen, alıcı, yanıt adresi, konu ve doğrulama başlığını okumak | E-posta içeriğini ve ekleri okuyamaz, arama yapamaz, silemez, etiketleyemez |
| `script.send_mail` | Onay e-postasını göndermek, kalan günlük hakkı görmek | Gelen kutusunu okuyamaz |

`gmail.metadata` teknik olarak kutudaki bütün e-postaların başlıklarına izin verir; Google tek etikete ya da tek gönderene sınırlı izin sunmuyor. Program kurulumdan önceki e-postaları hiç istemez.
İstenmeyenler: `gmail.readonly` (bütün içerik), `gmail.modify`, `mail.google.com` (tam erişim), dış bağlantı, Drive, zamanlayıcı yönetimi (zamanlayıcı elle eklenir).
Kaynak: developers.google.com/workspace/gmail/api/auth/scopes, …/users.messages/list, developers.google.com/apps-script/reference/mail/mail-app

## Kontroller
- Gönderen submissions@formsubmit.co, alıcı info@lampofflighting.com, Gmail'in kendi yazdığı DMARC ve formsubmit.co DKIM sonucu "pass". FormSubmit imzası konu, alıcı ve yanıt adresini de kapsıyor. 28 Aralık'taki gerçek test e-postasının başlığında doğrulandı.
- Konu tam olarak "LampOff Cue bekleme listesi (dil)". Studio, sohbet formu ve normal e-postalar dışarıda.
- **İzin kutusu:** içerik okunmadığı için e-postadaki "kvkk_rizasi evet" satırı ayrıca denetlenmez. Sayfadaki form kutu işaretlenmeden gönderilmiyor. Satırın da denetlenmesi istenirse `gmail.readonly` gerekir.
- Kişi başına bir e-posta. Adres yerine anahtarlı özeti saklanır; loglarda adres yok.
- Günde en çok 100 (Google'ın ücretsiz hesap sınırı da 100). Dolunca sırada bekler.
- Sonucu belirsiz gönderim yinelenmez. Art arda 3 belirsiz hata, bilinmeyen durum ya da bir haftadan uzun ara olursa program kendini durdurur, Google hesap sahibine hata bildirimi yollar.
- "- TEST" konusu, +test adresleri ve kendi adreslerimiz müşteri yanıtı almaz.
- Doğrudan "LampOff Cue" yazanlara otomatik yanıt gitmez; gelen kutusunda elle bakılır.
- Spam'e düşen kayıt sonradan gelen kutusuna taşınırsa otomatik yanıt almaz.

## Modlar (Script Properties → MOD)
`KURU`: yalnız sayar (kurulumdan sonraki başlangıç). `TEST`: yalnız lampoff.info+cue-xx@gmail.com. `ACIK`: gerçek kayıtlar. `KAPALI`: kapalı. Kapalı, kuru ya da test modunda gelen kayıtlar sonradan toplu yanıt almaz.

## Denendi
`npm test`: 53 test, sahte Gmail ile. Google'da çalıştırılmadı.

## Kurulum (her adımda Melis'in onayı)
1. script.google.com, lampoff.info hesabı: üç dosya, `appsscript.json` dahil. `kurulum` çalıştırılır; Google izin ekranını Melis onaylar. Ekranda yalnız yukarıdaki iki izin olmalı. "Doğrulanmamış uygulama" uyarısı çıkabilir.
2. Zamanlayıcı elle: `calistir`, 5 dakikada bir, hata bildirimi "hemen".
3. `KURU`: sayfadan bir iç kayıt, sayaç kontrolü.
4. `TEST`: 11 dilde lampoff.info+cue-tr@gmail.com … adresleriyle kayıt; varış, dil, yanıt adresi, tekrar kontrolü.
5. Gizlilik ve izin metni yayını (gizlilik-izin-11-dil.md), sonra `ACIK`. İkisi de ayrı onay.

Geri alma: `kapat`, zamanlayıcıyı sil, myaccount.google.com/connections adresinden izni kaldır.
Silme isteğinde Gönderilmiş klasöründeki onay e-postası da silinir. Cue duyurusundan sonra Script Properties temizlenir.
