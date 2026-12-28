"""Gizlilik, izin kutusu ve form girişi için 11 dilde TASLAK değişiklik. Yayınlanmadı, Melis onayı ister.
python3 metin-taslak.py SITE         -> eski/yeni tabloyu gizlilik-izin-11-dil.md dosyasına yazar
python3 metin-taslak.py SITE uygula  -> SITE klasöründe uygular (yalnız onaydan sonra)"""
import pathlib, re, sys
# dil: amaç(eski, yeni) | Gmail cümlesinden sonra gelen eski metin, eklenecek cümle | kutu(eski, yeni) | form girişi(eski, yeni)
T = {
"tr": (("Bunları yalnızca LampOff Cue yayınlandığında sana bir kez haber vermek için kullanırız;", "Bunları yalnızca kaydını aldığımızı bildirmek ve LampOff Cue yayınlandığında sana haber vermek için kullanırız;"),
 ("Duyurudan sonra, en geç", "Onay e-postasını Google’ın Gmail hizmetiyle göndeririz; Google’ın sunucuları ABD’de ve başka ülkelerde bulunabilir. "),
 ("yalnızca LampOff Cue duyurusu için kullanılmasına ve FormSubmit aracılığıyla ABD’deki sunuculara aktarılmasına", "yalnızca LampOff Cue kayıt onayı ve duyurusu için kullanılmasına, FormSubmit ve Gmail aracılığıyla ABD’deki ve diğer ülkelerdeki sunuculara aktarılmasına"), None),
"en": (("We use them only to tell you once that LampOff Cue has been released;", "We use them only to confirm your registration and to tell you when LampOff Cue is released;"),
 ("Your address is deleted after", "We send the confirmation email with Google’s Gmail service; Google’s servers may be in the USA and other countries. "),
 ("only for the LampOff Cue announcement and transferred to servers in the USA through FormSubmit", "only for the LampOff Cue registration confirmation and announcement, and transferred to servers in the USA and other countries through FormSubmit and Gmail"),
 ("we’ll send you a single message when LampOff Cue is released.", "we’ll let you know when LampOff Cue is released.")),
"de": (("Wir verwenden sie nur, um dich einmal über das Erscheinen von LampOff Cue zu informieren;", "Wir verwenden sie nur, um deine Anmeldung zu bestätigen und dich über das Erscheinen von LampOff Cue zu informieren;"),
 ("Deine Adresse wird nach", "Die Bestätigung senden wir über den Google-Dienst Gmail; die Server von Google können in den USA und in anderen Ländern stehen. "),
 ("nur für die Ankündigung von LampOff Cue genutzt und über FormSubmit an Server in den USA übermittelt wird", "nur für die Anmeldebestätigung und die Ankündigung von LampOff Cue genutzt und über FormSubmit und Gmail an Server in den USA und in anderen Ländern übermittelt wird"),
 ("wir schicken dir eine einzige Nachricht, sobald LampOff Cue erscheint.", "wir sagen dir Bescheid, sobald LampOff Cue erscheint.")),
"fr": (("Nous les utilisons uniquement pour te prévenir une fois de la sortie de LampOff Cue ;", "Nous les utilisons uniquement pour confirmer ton inscription et te prévenir de la sortie de LampOff Cue ;"),
 ("Ton adresse est supprimée", "Nous envoyons l’e-mail de confirmation avec le service Gmail de Google, dont les serveurs peuvent se trouver aux États-Unis et dans d’autres pays. "),
 ("uniquement pour l’annonce de LampOff Cue et transféré vers des serveurs aux États-Unis via FormSubmit", "uniquement pour la confirmation d’inscription et l’annonce de LampOff Cue, et transféré vers des serveurs aux États-Unis et dans d’autres pays via FormSubmit et Gmail"),
 ("nous t’enverrons un seul message à la sortie de LampOff Cue.", "nous te préviendrons à la sortie de LampOff Cue.")),
"es": (("Los usamos solo para avisarte una vez cuando salga LampOff Cue;", "Los usamos solo para confirmar tu registro y avisarte cuando salga LampOff Cue;"),
 ("Tu dirección se borra", "Enviamos el correo de confirmación con Gmail, el servicio de Google, cuyos servidores pueden estar en EE. UU. y en otros países. "),
 ("solo para el aviso de LampOff Cue y se transfiera a servidores en EE. UU. a través de FormSubmit", "solo para la confirmación del registro y el aviso de LampOff Cue, y se transfiera a servidores en EE. UU. y en otros países a través de FormSubmit y Gmail"),
 ("te enviaremos un único mensaje cuando LampOff Cue esté disponible.", "te avisaremos cuando LampOff Cue esté disponible.")),
"pt": (("Usamos esses dados apenas para avisar você uma vez quando o LampOff Cue for lançado;", "Usamos esses dados apenas para confirmar seu cadastro e avisar você quando o LampOff Cue for lançado;"),
 ("Seu endereço é apagado", "Enviamos o e-mail de confirmação pelo Gmail, serviço do Google, cujos servidores podem ficar nos EUA e em outros países. "),
 ("apenas para o aviso do LampOff Cue e transferido para servidores nos EUA via FormSubmit", "apenas para a confirmação do cadastro e o aviso do LampOff Cue, e transferido para servidores nos EUA e em outros países via FormSubmit e Gmail"),
 ("enviaremos uma única mensagem quando o LampOff Cue for lançado.", "avisaremos quando o LampOff Cue for lançado.")),
"zh": (("我们只用它们在 LampOff Cue 发布时通知你一次；", "我们只用它们确认你的登记，并在 LampOff Cue 发布时通知你；"),
 ("通知发出后，", "确认邮件通过 Google 的 Gmail 服务发送，Google 的服务器可能位于美国及其他国家。"),
 ("仅用于 LampOff Cue 发布通知，并通过 FormSubmit 传输到位于美国的服务器", "仅用于 LampOff Cue 登记确认和发布通知，并通过 FormSubmit 和 Gmail 传输到位于美国及其他国家的服务器"),
 ("LampOff Cue 发布时我们会给你发一封通知邮件。", "LampOff Cue 发布时我们会通知你。")),
"ja": (("これらは LampOff Cue のリリース時に一度お知らせするためだけに使い、", "これらはご登録の確認と、LampOff Cue のリリースをお知らせするためだけに使い、"),
 ("アドレスはお知らせ後、", "確認メールは Google の Gmail で送信します。Google のサーバーは米国やその他の国にある場合があります。"),
 ("LampOff Cue のお知らせのためだけに使われ、FormSubmit を通じて米国のサーバーへ移転される", "LampOff Cue の登録確認とお知らせのためだけに使われ、FormSubmit と Gmail を通じて米国やその他の国のサーバーへ移転される"),
 ("LampOff Cue のリリース時に一度だけお知らせします。", "LampOff Cue のリリース時にお知らせします。")),
"ru": (("Мы используем их только для того, чтобы один раз сообщить о выходе LampOff Cue;", "Мы используем их только для того, чтобы подтвердить вашу заявку и сообщить о выходе LampOff Cue;"),
 ("Ваш адрес удаляется", "Письмо с подтверждением мы отправляем через Gmail, сервис Google; серверы Google могут находиться в США и других странах. "),
 ("только для уведомления о LampOff Cue и на его передачу на серверы в США через FormSubmit", "только для подтверждения заявки и уведомления о LampOff Cue и на его передачу на серверы в США и других странах через FormSubmit и Gmail"),
 ("мы пришлём одно письмо, когда LampOff Cue выйдет.", "мы сообщим, когда LampOff Cue выйдет.")),
"fa": (("از آن‌ها فقط برای یک بار اطلاع‌رسانی دربارهٔ انتشار LampOff Cue استفاده می‌کنیم؛", "از آن‌ها فقط برای تأیید ثبت‌نامت و اطلاع‌رسانی دربارهٔ انتشار LampOff Cue استفاده می‌کنیم؛"),
 ("نشانی تو پس از", "ایمیل تأیید را با سرویس Gmail گوگل می‌فرستیم؛ سرورهای گوگل ممکن است در آمریکا و کشورهای دیگر باشند. "),
 ("فقط برای اطلاع‌رسانی LampOff Cue استفاده و از طریق FormSubmit به سرورهایی در آمریکا منتقل شود", "فقط برای تأیید ثبت‌نام و اطلاع‌رسانی LampOff Cue استفاده و از طریق FormSubmit و Gmail به سرورهایی در آمریکا و کشورهای دیگر منتقل شود"),
 ("وقتی LampOff Cue منتشر شد فقط یک ایمیل برایت بفرستیم.", "وقتی LampOff Cue منتشر شد خبرت کنیم.")),
"ar": (("نستخدم هذه البيانات فقط لإبلاغك مرة واحدة عند إطلاق LampOff Cue؛", "نستخدم هذه البيانات فقط لتأكيد تسجيلك وإبلاغك عند إطلاق LampOff Cue؛"),
 ("يُحذف عنوانك", "نرسل رسالة التأكيد عبر خدمة Gmail من Google، وقد توجد خوادم Google في الولايات المتحدة وبلدان أخرى. "),
 ("لإعلان LampOff Cue فقط، ونقله إلى خوادم في الولايات المتحدة عبر FormSubmit", "لتأكيد التسجيل وإعلان LampOff Cue فقط، ونقله إلى خوادم في الولايات المتحدة وبلدان أخرى عبر FormSubmit وGmail"),
 ("وسنرسل إليك رسالة واحدة فقط عند إطلاق LampOff Cue.", "وسنُبلغك عند إطلاق LampOff Cue.")),
}
site, uygula = pathlib.Path(sys.argv[1]), "uygula" in sys.argv[2:]
o = ["# LampOff Cue: gizlilik ve izin metni taslağı, 11 dil\n\nYayınlanmadı. Onay e-postası açılmadan önce yayınlanması gerekir, çünkü bugünkü metin yalnızca bir kez, çıkışta yazılacağını söylüyor. Hukukçu kontrolünden geçmedi.\n"]
for d, (amac, gm, kutu, giris) in T.items():
    c, g = (site / ("cue/index.html" if d == "tr" else f"{d}/cue/index.html")), (site / ("gizlilik.html" if d == "tr" else f"{d}/privacy.html"))
    a, b = c.read_text("utf-8"), g.read_text("utf-8")
    bolum = re.search(r'<h2 id="cue-liste">.*?</p>', b, re.S)[0]
    assert bolum.count(amac[0]) == 1 and bolum.count(gm[0]) == 1, d
    yeni = bolum.replace(*amac).replace(gm[0], gm[1] + gm[0])
    form = re.search(r'<label class="ychk">.*?</label>', a, re.S)[0]
    assert form.count(kutu[0]) == 1 and (not giris or a.count(giris[0]) == 1), d
    a2 = a.replace(form, form.replace(*kutu)); a2 = a2.replace(*giris) if giris else a2
    duz = lambda x: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", x)).strip()
    o.append(f"## {d}\n\n**Gizlilik, bugün:** {amac[0]}\n\n**Yeni:** {amac[1]}\n\n**Eklenen:** {gm[1].strip()}\n\n**İzin kutusu, bugün:** {duz(form)}\n\n**Yeni:** {duz(form.replace(*kutu))}\n" + (f"\n**Formun üstü, bugün:** {giris[0]}\n\n**Yeni:** {giris[1]}\n" if giris else ""))
    if uygula: c.write_text(a2, "utf-8"); g.write_text(b.replace(bolum, yeni), "utf-8")
pathlib.Path(__file__).with_name("gizlilik-izin-11-dil.md").write_text("\n".join(o), "utf-8")
