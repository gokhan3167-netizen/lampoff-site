/* LampOff Asistanı: sitenin bütün sayfalarındaki sohbet paneli (29 Aralık 2026; öncesi assets/sohbet.js, geri dönüş için duruyor)
   Yapay zeka yok: cevaplar assets/asistan/<dil>.json içindeki hazır şablonlardır, soru tarayıcıdan çıkmaz.
   Önce assets/asistan-motor.js yüklenir. Ayar: window.LampOffAsistan = {
     onizleme: true              "Ekibe yaz" formu hiçbir yere göndermez
     bilgi: 'assets/asistan/'    bilgi dosyalarının adresi
     dene: 'limit' | 'hata'      yalnız deneme için } */
(function () {
  'use strict';
  if (document.getElementById('lo-chat')) return;
  var O = window.LampOffAsistan = window.LampOffAsistan || {};

  var FORM = 'https://formsubmit.co/ajax/info@lampofflighting.com';
  var DISCORD = 'https://discord.gg/7mk7hGd4tH';
  var INSTA = 'https://www.instagram.com/lampoff.lighting/';

  var M = /*M*/{"tr":{"ad":"LampOff Asistanı","rozet":"Hazır cevaplar, yapay zeka değil","not":"Yazdıkların tarayıcından çıkmaz.","hi":"Merhaba! 👋 LampOff hakkında ne merak ediyorsun?","hata":"Şu an cevabı getiremedim. Biraz sonra yeniden dener misin?","limit":"Biraz hızlı gittik 🙂 Bir dakika sonra yeniden sorar mısın?","bGeri":"Geri","bUrunler":"Ürünleri göster","sTarih":"Ne zaman çıkacak?","sFiyat":"Fiyatı ne kadar?","sMasa":"Hangi masalarla çalışıyor?","sPro":"Pro ne yapıyor?","sProIphone":"iPhone’da var mı?","bHaber":"Haber ver","bKatil":"Katıl","bIndir":"İndir","bPro":"Pro’yu gör"},"en":{"ad":"LampOff Assistant","rozet":"Ready-made answers, not AI","not":"What you type stays in your browser.","hi":"Hi! 👋 What would you like to know about LampOff?","hata":"I couldn’t get the answer just now. Could you try again shortly?","limit":"That was quick 🙂 Could you ask again in a minute?","bGeri":"Back","bUrunler":"Show products","sTarih":"When is it coming out?","sFiyat":"How much is it?","sMasa":"Which consoles does it work with?","sPro":"What does Pro do?","sProIphone":"Is it on iPhone?","bHaber":"Notify me","bKatil":"Join","bIndir":"Download","bPro":"See Pro"},"de":{"ad":"LampOff-Assistent","rozet":"Vorbereitete Antworten, keine KI","not":"Was du schreibst, bleibt in deinem Browser.","hi":"Hallo! 👋 Was möchtest du über LampOff wissen?","hata":"Ich konnte die Antwort gerade nicht laden. Versuchst du es gleich noch einmal?","limit":"Das ging schnell 🙂 Fragst du in einer Minute noch einmal?","bGeri":"Zurück","bUrunler":"Produkte zeigen","sTarih":"Wann erscheint es?","sFiyat":"Was kostet es?","sMasa":"Mit welchen Pulten funktioniert es?","sPro":"Was kann Pro?","sProIphone":"Gibt es das für iPhone?","bHaber":"Bescheid geben","bKatil":"Teilnehmen","bIndir":"Herunterladen","bPro":"Pro ansehen"},"fr":{"ad":"Assistant LampOff","rozet":"Réponses préparées, sans IA","not":"Ce que tu écris reste dans ton navigateur.","hi":"Bonjour ! 👋 Que veux-tu savoir sur LampOff ?","hata":"Je n’ai pas pu charger la réponse. Tu peux réessayer dans un instant ?","limit":"On est allés un peu vite 🙂 Peux-tu redemander dans une minute ?","bGeri":"Retour","bUrunler":"Voir les produits","sTarih":"Quand est-ce que ça sort ?","sFiyat":"Combien ça coûte ?","sMasa":"Avec quelles consoles ça marche ?","sPro":"Que fait Pro ?","sProIphone":"C’est disponible sur iPhone ?","bHaber":"Me prévenir","bKatil":"Participer","bIndir":"Télécharger","bPro":"Voir Pro"},"es":{"ad":"Asistente de LampOff","rozet":"Respuestas preparadas, sin IA","not":"Lo que escribes no sale de tu navegador.","hi":"¡Hola! 👋 ¿Qué quieres saber sobre LampOff?","hata":"No he podido cargar la respuesta. ¿Lo intentas de nuevo en un momento?","limit":"Vamos un poco rápido 🙂 ¿Me lo preguntas otra vez en un minuto?","bGeri":"Atrás","bUrunler":"Ver productos","sTarih":"¿Cuándo sale?","sFiyat":"¿Cuánto cuesta?","sMasa":"¿Con qué consolas funciona?","sPro":"¿Qué hace Pro?","sProIphone":"¿Está en iPhone?","bHaber":"Avísame","bKatil":"Participar","bIndir":"Descargar","bPro":"Ver Pro"},"pt":{"ad":"Assistente LampOff","rozet":"Respostas prontas, sem IA","not":"O que você escreve não sai do navegador.","hi":"Olá! 👋 O que você quer saber sobre a LampOff?","hata":"Não consegui carregar a resposta. Pode tentar de novo daqui a pouco?","limit":"Fomos rápido demais 🙂 Pode perguntar de novo daqui a um minuto?","bGeri":"Voltar","bUrunler":"Ver produtos","sTarih":"Quando sai?","sFiyat":"Quanto custa?","sMasa":"Com quais mesas funciona?","sPro":"O que o Pro faz?","sProIphone":"Tem no iPhone?","bHaber":"Quero ser avisado","bKatil":"Participar","bIndir":"Baixar","bPro":"Ver o Pro"},"zh":{"ad":"LampOff 助手","rozet":"准备好的回答，不是 AI","not":"你输入的内容不会离开浏览器。","hi":"你好！👋 想了解 LampOff 的什么？","hata":"刚才没能取到回答。过一会儿再试试好吗？","limit":"有点太快了 🙂 一分钟后再问我好吗？","bGeri":"返回","bUrunler":"查看产品","sTarih":"什么时候发布？","sFiyat":"多少钱？","sMasa":"支持哪些控台？","sPro":"Pro 有什么功能？","sProIphone":"iPhone 能用吗？","bHaber":"通知我","bKatil":"参加","bIndir":"下载","bPro":"了解 Pro"},"ja":{"ad":"LampOff アシスタント","rozet":"用意した回答を表示、AI ではありません","not":"入力した内容はブラウザの外に出ません。","hi":"こんにちは！👋 LampOff について、何が気になりますか？","hata":"今は回答を読み込めませんでした。少ししてからもう一度試してもらえますか？","limit":"少し急ぎすぎました 🙂 1 分ほどしてから、もう一度聞いてもらえますか？","bGeri":"戻る","bUrunler":"製品を見る","sTarih":"いつリリースされますか？","sFiyat":"価格はいくらですか？","sMasa":"どの卓に対応していますか？","sPro":"Pro で何ができますか？","sProIphone":"iPhone で使えますか？","bHaber":"お知らせを受け取る","bKatil":"参加する","bIndir":"ダウンロード","bPro":"Pro を見る"},"ru":{"ad":"Ассистент LampOff","rozet":"Готовые ответы, не ИИ","not":"То, что вы пишете, не покидает браузер.","hi":"Здравствуйте! 👋 Что вы хотите узнать о LampOff?","hata":"Не удалось загрузить ответ. Попробуете ещё раз чуть позже?","limit":"Мы немного разогнались 🙂 Спросите ещё раз через минуту?","bGeri":"Назад","bUrunler":"Показать продукты","sTarih":"Когда выйдет?","sFiyat":"Сколько стоит?","sMasa":"С какими пультами работает?","sPro":"Что умеет Pro?","sProIphone":"Есть ли на iPhone?","bHaber":"Сообщить мне","bKatil":"Участвовать","bIndir":"Скачать","bPro":"Смотреть Pro"},"fa":{"ad":"دستیار LampOff","rozet":"پاسخ‌های آماده، نه هوش مصنوعی","not":"نوشته‌هایت از مرورگر خارج نمی‌شوند.","hi":"سلام! 👋 دربارهٔ LampOff چه می‌خواهی بدانی؟","hata":"الان نتوانستم پاسخ را بیاورم. کمی بعد دوباره امتحان می‌کنی؟","limit":"کمی تند رفتیم 🙂 یک دقیقهٔ دیگر دوباره می‌پرسی؟","bGeri":"بازگشت","bUrunler":"نمایش محصولات","sTarih":"کی منتشر می‌شود؟","sFiyat":"قیمتش چقدر است؟","sMasa":"با کدام میزها کار می‌کند؟","sPro":"Pro چه کار می‌کند؟","sProIphone":"روی iPhone هست؟","bHaber":"خبرم کن","bKatil":"شرکت می‌کنم","bIndir":"دانلود","bPro":"دیدن Pro"},"ar":{"ad":"مساعد LampOff","rozet":"إجابات جاهزة، وليست ذكاءً اصطناعيًا","not":"ما تكتبه لا يغادر متصفحك.","hi":"مرحبًا! 👋 ماذا تريد أن تعرف عن LampOff؟","hata":"لم أتمكن من جلب الإجابة الآن. هل تحاول بعد قليل؟","limit":"تسرّعنا قليلًا 🙂 هل تسألني مجددًا بعد دقيقة؟","bGeri":"رجوع","bUrunler":"عرض المنتجات","sTarih":"متى يصدر؟","sFiyat":"كم السعر؟","sMasa":"مع أي طاولات يعمل؟","sPro":"ماذا يقدم Pro؟","sProIphone":"هل يعمل على iPhone؟","bHaber":"أخبروني","bKatil":"انضم","bIndir":"تنزيل","bPro":"شاهد Pro"}}/*M*/;
  var Y = {"tr": {"ekip": "Ekibe yaz", "erken": "Henüz gönderilmedi. Düğme birkaç saniye içinde yeniden açılacak, yazdıkların duruyor.", "hazir": "Şimdi gönderebilirsin.", "belirsiz": "Gönderimin ulaşıp ulaşmadığını şu an doğrulayamıyoruz; bize ulaşmış olabilir. Lütfen yeniden gönderme. Yazdıkların formda duruyor. Emin olmak istersen {m} adresine yaz.", "gonderme": "Önizleme: mesaj gönderilmedi."}, "en": {"ekip": "Write to the team", "erken": "Not sent yet. The button will be back in a few seconds, and what you entered is still here.", "hazir": "You can send it now.", "belirsiz": "We can’t confirm right now whether this reached us; it may have. Please don’t send it again. What you entered is still in the form. To make sure, write to {m}.", "gonderme": "Preview: the message was not sent."}, "de": {"ekip": "Dem Team schreiben", "erken": "Noch nicht gesendet. Der Button ist in ein paar Sekunden wieder aktiv, deine Eingaben bleiben erhalten.", "hazir": "Jetzt kannst du senden.", "belirsiz": "Wir können gerade nicht bestätigen, ob es angekommen ist; möglicherweise ist es schon da. Bitte sende es nicht noch einmal. Deine Eingaben stehen weiter im Formular. Wenn du sichergehen willst, schreib an {m}.", "gonderme": "Vorschau: Die Nachricht wurde nicht gesendet."}, "fr": {"ekip": "Écrire à l’équipe", "erken": "Pas encore envoyé. Le bouton sera de nouveau actif dans quelques secondes, et la saisie est conservée.", "hazir": "L’envoi est maintenant possible.", "belirsiz": "Impossible de confirmer pour l’instant si l’envoi nous est parvenu ; il est peut-être déjà arrivé. Merci de ne pas le renvoyer. La saisie reste dans le formulaire. Pour en avoir le cœur net, un e-mail à {m} suffit.", "gonderme": "Aperçu : le message n’a pas été envoyé."}, "es": {"ekip": "Escribir al equipo", "erken": "Aún no se ha enviado. El botón volverá a activarse en unos segundos y tus datos siguen aquí.", "hazir": "Ya puedes enviarlo.", "belirsiz": "Ahora mismo no podemos confirmar si nos ha llegado; es posible que sí. Por favor, no lo envíes otra vez. Tus datos siguen en el formulario. Si quieres asegurarte, escribe a {m}.", "gonderme": "Vista previa: el mensaje no se ha enviado."}, "pt": {"ekip": "Escrever para a equipe", "erken": "Ainda não foi enviado. O botão volta em alguns segundos e o que você preencheu continua aqui.", "hazir": "Agora você pode enviar.", "belirsiz": "No momento não conseguimos confirmar se chegou até nós; pode ter chegado. Por favor, não envie de novo. O que você preencheu continua no formulário. Para ter certeza, escreva para {m}.", "gonderme": "Prévia: a mensagem não foi enviada."}, "zh": {"ekip": "联系团队", "erken": "尚未发送。按钮几秒后恢复可用，你填写的内容仍然保留。", "hazir": "现在可以发送了。", "belirsiz": "目前无法确认我们是否已收到，可能已经收到。请不要重复发送。你填写的内容仍保留在表单中。如需确认，请写信至 {m}。", "gonderme": "预览：消息未发送。"}, "ja": {"ekip": "チームに連絡", "erken": "まだ送信されていません。数秒後にもう一度ボタンを押せます。入力内容はそのまま残っています。", "hazir": "送信できるようになりました。", "belirsiz": "届いたかどうかを現在確認できません。すでに届いている可能性があります。再送信はお控えください。入力内容はフォームに残っています。確認したい場合は {m} までご連絡ください。", "gonderme": "プレビュー：メッセージは送信されていません。"}, "ru": {"ekip": "Написать команде", "erken": "Ещё не отправлено. Кнопка снова станет активной через несколько секунд, введённые данные сохранены.", "hazir": "Теперь можно отправить.", "belirsiz": "Сейчас мы не можем подтвердить, дошло ли сообщение; возможно, оно уже у нас. Пожалуйста, не отправляйте его повторно. Введённые данные остались в форме. Чтобы убедиться, напишите на {m}.", "gonderme": "Предпросмотр: сообщение не отправлено."}, "fa": {"ekip": "نوشتن به تیم", "erken": "هنوز ارسال نشده است. دکمه تا چند ثانیهٔ دیگر دوباره فعال می‌شود و نوشته‌ها سر جایشان می‌مانند.", "hazir": "اکنون می‌توانید ارسال کنید.", "belirsiz": "فعلاً نمی‌توانیم تأیید کنیم که به دست ما رسیده است یا نه؛ شاید رسیده باشد. لطفاً دوباره ارسال نکنید. نوشته‌ها در فرم باقی مانده‌اند. برای اطمینان به {m} بنویسید.", "gonderme": "پیش‌نمایش: پیام ارسال نشد."}, "ar": {"ekip": "اكتب إلى الفريق", "erken": "لم يُرسَل بعد. سيعود الزر للعمل خلال ثوانٍ، وما كتبته محفوظ هنا.", "hazir": "يمكنك الإرسال الآن.", "belirsiz": "لا يمكننا الآن تأكيد ما إذا كان قد وصل إلينا، وربما وصل. يُرجى عدم إرساله مرة أخرى. ما كتبته ما زال في النموذج. للتأكد راسلنا على {m}.", "gonderme": "معاينة: لم تُرسَل الرسالة."}};
  var L = {
    tr: { close: 'Kapat', reset: 'Yeni sohbet',
      ask: 'Sorunu yaz…', send: 'Gönder', typing: 'Yazıyor', priv: 'Gizlilik',
      fIntro: 'Mesajını bırak, info@ adresinden e-postayla dönelim.', fMsg: 'Mesajın', fMail: 'E-posta adresin',
      fOk: '<a href="{p}" target="_blank" rel="noopener">Gizlilik politikasını</a> okudum; mesajımın FormSubmit üzerinden ABD’deki sunuculara aktarılmasına açıkça onay veriyorum.',
      sent: 'Teşekkürler! Mesajın bize ulaştı, e-postana cevap vereceğiz.', fail: 'Gönderilemedi. Tekrar dene ya da info@lampofflighting.com adresine yaz.', },
    en: { close: 'Close', reset: 'New chat',
      ask: 'Type your question…', send: 'Send', typing: 'Typing', priv: 'Privacy',
      fIntro: 'Leave a message and we’ll reply by email from info@.', fMsg: 'Your message', fMail: 'Your email',
      fOk: 'I have read the <a href="{p}" target="_blank" rel="noopener">privacy policy</a> and explicitly consent to my message being transferred to servers in the USA through FormSubmit.',
      sent: 'Thanks! We got your message and will reply by email.', fail: 'Couldn’t send it. Try again or write to info@lampofflighting.com.', },
    de: { close: 'Schließen', reset: 'Neuer Chat',
      ask: 'Deine Frage…', send: 'Senden', typing: 'Schreibt', priv: 'Datenschutz',
      fIntro: 'Hinterlass eine Nachricht, wir antworten per E-Mail von info@.', fMsg: 'Deine Nachricht', fMail: 'Deine E-Mail',
      fOk: 'Ich habe die <a href="{p}" target="_blank" rel="noopener">Datenschutzerklärung</a> gelesen und willige ausdrücklich ein, dass meine Nachricht über FormSubmit an Server in den USA übermittelt wird.',
      sent: 'Danke! Deine Nachricht ist angekommen, wir antworten per E-Mail.', fail: 'Senden fehlgeschlagen. Versuch es erneut oder schreib an info@lampofflighting.com.', },
    fr: { close: 'Fermer', reset: 'Nouvelle discussion',
      ask: 'Écris ta question…', send: 'Envoyer', typing: 'Écrit', priv: 'Confidentialité',
      fIntro: 'Laisse un message, nous te répondrons par e-mail depuis info@.', fMsg: 'Ton message', fMail: 'Ton e-mail',
      fOk: 'J’ai lu la <a href="{p}" target="_blank" rel="noopener">politique de confidentialité</a> et je consens expressément au transfert de mon message vers des serveurs aux États-Unis via FormSubmit.',
      sent: 'Merci ! Ton message nous est parvenu, nous répondrons par e-mail.', fail: 'Échec de l’envoi. Réessaie ou écris à info@lampofflighting.com.', },
    es: { close: 'Cerrar', reset: 'Nuevo chat',
      ask: 'Escribe tu pregunta…', send: 'Enviar', typing: 'Escribiendo', priv: 'Privacidad',
      fIntro: 'Déjanos un mensaje y te responderemos por correo desde info@.', fMsg: 'Tu mensaje', fMail: 'Tu correo',
      fOk: 'He leído la <a href="{p}" target="_blank" rel="noopener">política de privacidad</a> y doy mi consentimiento expreso para que mi mensaje se transfiera a servidores en EE. UU. mediante FormSubmit.',
      sent: '¡Gracias! Recibimos tu mensaje y te responderemos por correo.', fail: 'No se pudo enviar. Inténtalo de nuevo o escribe a info@lampofflighting.com.', },
    pt: { close: 'Fechar', reset: 'Nova conversa',
      ask: 'Digite sua pergunta…', send: 'Enviar', typing: 'Digitando', priv: 'Privacidade',
      fIntro: 'Deixe uma mensagem e responderemos por e-mail a partir de info@.', fMsg: 'Sua mensagem', fMail: 'Seu e-mail',
      fOk: 'Li a <a href="{p}" target="_blank" rel="noopener">política de privacidade</a> e consinto expressamente com a transferência da minha mensagem para servidores nos EUA via FormSubmit.',
      sent: 'Obrigado! Recebemos sua mensagem e responderemos por e-mail.', fail: 'Não foi possível enviar. Tente de novo ou escreva para info@lampofflighting.com.', },
    zh: { close: '关闭', reset: '新对话',
      ask: '输入你的问题…', send: '发送', typing: '正在输入', priv: '隐私',
      fIntro: '留下消息，我们会从 info@ 通过电子邮件回复。', fMsg: '你的消息', fMail: '你的电子邮件',
      fOk: '我已阅读<a href="{p}" target="_blank" rel="noopener">隐私政策</a>，并明确同意我的消息通过 FormSubmit 传输到位于美国的服务器。',
      sent: '谢谢！我们已收到你的消息，会通过电子邮件回复。', fail: '发送失败。请重试或写信至 info@lampofflighting.com。', },
    ja: { close: '閉じる', reset: '新しいチャット',
      ask: '質問を入力…', send: '送信', typing: '入力中', priv: 'プライバシー',
      fIntro: 'メッセージを残してください。info@ からメールでお返事します。', fMsg: 'メッセージ', fMail: 'メールアドレス',
      fOk: '<a href="{p}" target="_blank" rel="noopener">プライバシーポリシー</a>を読み、メッセージが FormSubmit を通じて米国のサーバーへ転送されることに明示的に同意します。',
      sent: 'ありがとうございます！メッセージを受け取りました。メールでお返事します。', fail: '送信できませんでした。もう一度お試しいただくか、info@lampofflighting.com までご連絡ください。', },
    ru: { close: 'Закрыть', reset: 'Новый чат',
      ask: 'Ваш вопрос…', send: 'Отправить', typing: 'Печатает', priv: 'Конфиденциальность',
      fIntro: 'Оставьте сообщение, и мы ответим по почте с адреса info@.', fMsg: 'Ваше сообщение', fMail: 'Ваш e-mail',
      fOk: 'Я прочитал(а) <a href="{p}" target="_blank" rel="noopener">политику конфиденциальности</a> и явно соглашаюсь на передачу моего сообщения на серверы в США через FormSubmit.',
      sent: 'Спасибо! Сообщение получено, мы ответим по электронной почте.', fail: 'Не удалось отправить. Попробуйте ещё раз или напишите на info@lampofflighting.com.', },
    fa: { close: 'بستن', reset: 'گفتگوی تازه',
      ask: 'سؤالتان را بنویسید…', send: 'ارسال', typing: 'در حال نوشتن', priv: 'حریم خصوصی',
      fIntro: 'پیام بگذارید تا از info@ با ایمیل پاسخ دهیم.', fMsg: 'پیام شما', fMail: 'ایمیل شما',
      fOk: '<a href="{p}" target="_blank" rel="noopener">سیاست حفظ حریم خصوصی</a> را خواندم و صراحتاً با انتقال پیامم از طریق FormSubmit به سرورهایی در آمریکا موافقم.',
      sent: 'ممنون! پیامتان به ما رسید و با ایمیل پاسخ می‌دهیم.', fail: 'ارسال نشد. دوباره تلاش کنید یا به info@lampofflighting.com بنویسید.', },
    ar: { close: 'إغلاق', reset: 'محادثة جديدة',
      ask: 'اكتب سؤالك…', send: 'إرسال', typing: 'يكتب', priv: 'الخصوصية',
      fIntro: 'اترك رسالة وسنرد عليك بالبريد من info@.', fMsg: 'رسالتك', fMail: 'بريدك الإلكتروني',
      fOk: 'قرأت <a href="{p}" target="_blank" rel="noopener">سياسة الخصوصية</a> وأوافق صراحةً على نقل رسالتي إلى خوادم في الولايات المتحدة عبر FormSubmit.',
      sent: 'شكراً! وصلتنا رسالتك وسنرد عليك بالبريد الإلكتروني.', fail: 'تعذّر الإرسال. حاول مرة أخرى أو راسلنا على info@lampofflighting.com.', }
  };

  var lang = (document.documentElement.lang || 'tr').slice(0, 2).toLowerCase();
  if (!L[lang]) lang = 'en';
  var t = L[lang], y = Y[lang], m = M[lang];
  var me = document.currentScript && document.currentScript.src;
  var root = me ? me.replace(/assets\/asistan\.js.*$/, '') : '/';
  var privHref = (O.site || root) + (lang === 'tr' ? 'gizlilik.html' : lang + '/privacy.html') + '#sohbet';
  var motor = new LampOffMotor(function (d) { return fetch((O.bilgi || root + 'assets/asistan/') + d + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); }, lang);

  var LOGO = (O.logo || root + 'assets/logo-96.png');
  var css =
    '#lo-chat{position:fixed;right:22px;bottom:22px;z-index:9999;font-family:var(--body,"Barlow",system-ui,sans-serif);color:#F2F2EE;--am:#F29A1F;--am2:#FFB547;line-height:1.45}' +
    '#lo-chat *{box-sizing:border-box}#lo-chat[dir=rtl]{right:auto;left:22px}' +
    '#lo-chat .lc-b{position:relative;width:62px;height:62px;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 35% 30%,#FFC163,#F29A1F 55%,#D9780A);color:#14100a;display:grid;place-items:center;box-shadow:0 10px 30px rgba(242,154,31,.35),0 4px 12px rgba(0,0,0,.5);animation:lcP 2.8s ease-out infinite;transition:transform .25s cubic-bezier(.3,1.4,.5,1)}' +
    '#lo-chat .lc-b:hover{transform:scale(1.08)}#lo-chat .lc-b svg{width:28px;height:28px;transition:transform .3s,opacity .2s}' +
    '#lo-chat .lc-b .x{position:absolute;opacity:0;transform:rotate(-90deg)}#lo-chat.on .lc-b .c{opacity:0;transform:rotate(90deg)}#lo-chat.on .lc-b .x{opacity:1;transform:none}#lo-chat.on .lc-b{animation:none}' +
    '@keyframes lcP{0%{box-shadow:0 10px 30px rgba(242,154,31,.35),0 0 0 0 rgba(242,154,31,.5)}70%{box-shadow:0 10px 30px rgba(242,154,31,.35),0 0 0 18px rgba(242,154,31,0)}100%{box-shadow:0 10px 30px rgba(242,154,31,.35),0 0 0 0 rgba(242,154,31,0)}}' +
    '#lo-chat .lc-tip{position:absolute;right:74px;bottom:16px;white-space:nowrap;background:#141619;color:#F2F2EE;border:1px solid #2a2d33;padding:7px 12px;border-radius:10px;font-size:14px;pointer-events:none;opacity:0;transform:translateX(6px);transition:.25s}' +
    '#lo-chat[dir=rtl] .lc-tip{right:auto;left:74px}#lo-chat:not(.on) .lc-b:hover~.lc-tip,#lo-chat.hint:not(.on) .lc-tip{opacity:1;transform:none}' +
    '#lo-chat .lc-p{position:absolute;right:0;bottom:80px;width:min(390px,calc(100vw - 28px));height:min(620px,calc(100vh - 116px));display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(18,19,23,.97),rgba(10,11,13,.98));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.08);border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.7);overflow:hidden;opacity:0;visibility:hidden;transform:translateY(14px) scale(.96);transform-origin:bottom right;transition:opacity .22s,transform .3s cubic-bezier(.2,1.2,.4,1),visibility 0s .3s}' +
    '#lo-chat[dir=rtl] .lc-p{right:auto;left:0;transform-origin:bottom left}' +
    '#lo-chat.on .lc-p{opacity:1;visibility:visible;transform:none;transition:opacity .22s,transform .3s cubic-bezier(.2,1.2,.4,1)}' +
    '#lo-chat .lc-h{position:relative;display:flex;align-items:center;gap:12px;padding:16px 12px 14px 16px;overflow:hidden;border-bottom:1px solid rgba(255,255,255,.06)}' +
    '#lo-chat .lc-h:before{content:"";position:absolute;inset:-60px -40px auto auto;width:240px;height:200px;background:radial-gradient(closest-side,rgba(242,154,31,.32),transparent);pointer-events:none}' +
    '#lo-chat .lc-h:after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(242,154,31,.5),transparent)}' +
    '#lo-chat .lc-av{position:relative;flex:none}#lo-chat .lc-av img{width:42px;height:42px;border-radius:12px;display:block;box-shadow:0 0 0 2px rgba(242,154,31,.35),0 6px 16px rgba(0,0,0,.5)}' +
    '#lo-chat .lc-av:after{content:"";position:absolute;right:-2px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:#57C98A;border:2px solid #121317}' +
    '#lo-chat .lc-ti{position:relative;min-width:0}#lo-chat .lc-ti b{display:block;font-family:var(--cond,"Barlow Condensed","Barlow",sans-serif);font-size:19px;font-weight:600;color:#fff}#lo-chat .lc-ti small{display:block;color:#a7acb3;font-size:12.5px}' +
    '#lo-chat .lc-r{position:relative;margin-inline-start:auto;flex:none;white-space:nowrap;display:flex;align-items:center;gap:5px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);border-radius:999px;color:#d6d8db;font:inherit;font-size:12.5px;padding:6px 11px;cursor:pointer;transition:.2s}#lo-chat .lc-r:hover{border-color:var(--am);color:#fff}#lo-chat .lc-r svg{width:13px;height:13px}#lo-chat .lc-r[hidden]{display:none}' +
    '#lo-chat .lc-x{position:relative;flex:none;background:none;border:0;color:#9aa0a8;font-size:24px;line-height:1;cursor:pointer;width:38px;height:38px;border-radius:50%}#lo-chat .lc-x:hover{background:rgba(255,255,255,.06);color:#fff}#lo-chat .lc-r[hidden]+.lc-x{margin-inline-start:auto}' +
    '#lo-chat .lc-log{flex:1;overflow:auto;padding:18px 16px 10px;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:#2a2d33 transparent;overscroll-behavior:contain}' +
    '#lo-chat .m{max-width:84%;padding:11px 14px;font-size:14.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;animation:lcIn .35s cubic-bezier(.2,1,.4,1) both}' +
    '@keyframes lcIn{from{opacity:0;transform:translateY(8px)}}' +
    '#lo-chat .m.a{position:relative;margin-inline-start:34px;background:linear-gradient(180deg,#1b1d22,#17191d);border:1px solid rgba(255,255,255,.06);border-radius:6px 18px 18px 18px;align-self:flex-start;color:#ECEDEA}' +
    '#lo-chat[dir=rtl] .m.a{border-radius:18px 6px 18px 18px}#lo-chat[dir=rtl] .m.u{border-radius:6px 18px 18px 18px}' +
    '#lo-chat .m.a:before{content:"";position:absolute;inset-inline-start:-34px;top:0;width:26px;height:26px;border-radius:8px;background:url(' + LOGO + ') center/cover;box-shadow:0 0 0 1.5px rgba(242,154,31,.3)}' +
    '#lo-chat .m.u{background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;font-weight:500;border-radius:18px 6px 18px 18px;align-self:flex-end;box-shadow:0 6px 18px rgba(242,154,31,.18)}' +
    '#lo-chat .m.a a{color:var(--am2);text-decoration:underline;text-underline-offset:2px}' +
    '#lo-chat .m.t{display:flex;gap:5px;padding:14px 16px}#lo-chat .m.t i{width:7px;height:7px;border-radius:50%;background:#8b9098;animation:lcBo 1.2s infinite ease-in-out}#lo-chat .m.t i:nth-child(2){animation-delay:.15s}#lo-chat .m.t i:nth-child(3){animation-delay:.3s}' +
    '@keyframes lcBo{0%,60%,100%{transform:none;opacity:.5}30%{transform:translateY(-5px);opacity:1;background:#F29A1F}}' +
    '' +
    '#lo-chat .lc-f{display:flex;align-items:flex-end;gap:6px;margin:6px 12px 10px;padding:5px;padding-inline-start:14px;background:#08090b;border:1px solid rgba(255,255,255,.09);border-radius:16px;transition:.2s}' +
    '#lo-chat .lc-f:focus-within{border-color:rgba(242,154,31,.7);box-shadow:0 0 0 4px rgba(242,154,31,.12)}' +
    '#lo-chat .lc-f textarea{flex:1;display:block;resize:none;height:40px;min-height:40px;max-height:120px;line-height:20px;background:none;color:#F2F2EE;border:0;outline:0;padding:10px 0;font:inherit;font-size:16px}#lo-chat .lc-f textarea::placeholder{color:#6f747b}' +
    '#lo-chat .lc-f button{flex:none;width:40px;height:40px;border-radius:12px;border:0;background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;cursor:pointer;display:grid;place-items:center;transition:.2s}#lo-chat .lc-f button:disabled{opacity:.45}#lo-chat .lc-f svg{width:19px;height:19px}#lo-chat[dir=rtl] .lc-f svg{transform:scaleX(-1)}' +
    '#lo-chat .lc-q{display:flex;justify-content:center;flex-wrap:wrap;gap:2px;padding:0 6px 4px}#lo-chat .lc-q a,#lo-chat .lc-q button{display:flex;align-items:center;gap:4px;padding:6px 7px;border:0;border-radius:999px;color:#a7acb3;text-decoration:none;background:none;font:inherit;font-size:12.5px;cursor:pointer;transition:.2s}#lo-chat .lc-q a:hover,#lo-chat .lc-q button:hover{background:rgba(255,255,255,.05);color:#fff}#lo-chat .lc-q svg{width:14px;height:14px}' +
    '#lo-chat .lc-g{position:relative;flex:none;display:grid;place-items:center;width:40px;height:40px;margin-inline:-6px -4px;border:0;border-radius:50%;background:rgba(255,255,255,.05);color:#F2F2EE;cursor:pointer}#lo-chat .lc-g:hover{background:rgba(242,154,31,.2)}#lo-chat .lc-g svg{width:20px;height:20px}#lo-chat[dir=rtl] .lc-g svg{transform:scaleX(-1)}#lo-chat [hidden]{display:none!important}' +
    '#lo-chat .lc-v{flex:1;overflow:auto;padding:18px 16px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#2a2d33 transparent}#lo-chat .lc-v h3{margin:0;font-family:var(--cond,"Barlow Condensed","Barlow",sans-serif);font-size:22px;font-weight:600;color:#fff}#lo-chat .lc-v p{margin:0;font-size:15px}#lo-chat .lc-v .d{margin-inline-start:0}' +
    '#lo-chat .lc-ti b{font-size:17.5px;line-height:1.25}#lo-chat.alt .lc-av,#lo-chat.alt .lc-r{display:none}#lo-chat.alt .lc-x{margin-inline-start:auto}#lo-chat .lc-r{padding:6px 9px;font-size:12px}#lo-chat .lc-h{gap:9px}' +
    '#lo-chat .lc-u{display:flex;justify-content:space-between;align-items:center;min-height:48px;padding:8px 14px;border:1px solid rgba(255,255,255,.09);border-radius:14px;background:rgba(255,255,255,.03);color:#F2F2EE;font:inherit;font-size:15.5px;font-weight:500;text-align:start;cursor:pointer}#lo-chat .lc-u:hover{border-color:var(--am);background:rgba(242,154,31,.1)}#lo-chat .lc-u svg{width:16px;height:16px;color:var(--am2)}#lo-chat[dir=rtl] .lc-u svg{transform:scaleX(-1)}' +
    '#lo-chat .d{display:flex;flex-wrap:wrap;gap:8px;margin-inline-start:34px;animation:lcIn .35s both}#lo-chat .d>*{display:inline-flex;align-items:center;min-height:38px;border-radius:999px;padding:7px 15px;font:inherit;font-size:14px;cursor:pointer;text-decoration:none;background:rgba(242,154,31,.06);border:1px solid rgba(242,154,31,.35);color:#F5D9AE}#lo-chat .d>:hover{background:rgba(242,154,31,.18);border-color:var(--am);color:#fff}#lo-chat .d>.b{background:linear-gradient(135deg,#FFB547,#F29A1F);border-color:transparent;color:#16110a;font-weight:600}#lo-chat .d>.b:hover{color:#16110a;filter:brightness(1.07)}' +
    '#lo-chat .lc-legal{font-size:11px;color:#8b9098;padding:0 16px 12px;line-height:1.35;text-align:center}#lo-chat .lc-legal a{color:#8b9098}' +
    '#lo-chat .lc-mail{display:grid;gap:10px}' +
    '#lo-chat .lc-mail div{font-size:13.5px}#lo-chat .lc-mail input[type=email],#lo-chat .lc-mail textarea{width:100%;background:#08090b;color:#F2F2EE;border:1px solid rgba(255,255,255,.09);border-radius:11px;padding:9px 11px;font:inherit;font-size:16px}#lo-chat .lc-mail textarea{resize:vertical;min-height:80px}' +
    '#lo-chat .lc-mail input:focus,#lo-chat .lc-mail textarea:focus{outline:0;border-color:var(--am)}' +
    '#lo-chat .lc-mail label{display:flex;gap:8px;font-size:12px;color:#9aa0a8;line-height:1.4}#lo-chat .lc-mail label input{margin-top:2px;accent-color:#F29A1F}#lo-chat .lc-mail label a{color:var(--am2)}' +
    '#lo-chat .lc-mail button{background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;border:0;border-radius:11px;padding:10px;font:inherit;font-weight:700;cursor:pointer}#lo-chat .lc-mail button:disabled{opacity:.6}#lo-chat .lc-hp{position:absolute;left:-9999px}' +
    '#lo-chat .lc-b2{font-size:13px;color:#f2c15f}#lo-chat .lc-b2:empty{display:none}#lo-chat :focus-visible{outline:2px solid var(--am2);outline-offset:2px}' +
    '@media (max-width:600px){#lo-chat .lc-r span{display:none}#lo-chat .lc-r{padding:10px}#lo-chat{right:14px;bottom:14px}#lo-chat[dir=rtl]{left:14px}#lo-chat .lc-b{width:56px;height:56px}#lo-chat .lc-p{bottom:70px}}' +
    '@media print{#lo-chat{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#lo-chat .lc-b,#lo-chat .m,#lo-chat .d,#lo-chat .m.t i{animation:none}#lo-chat .lc-p{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(d, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }

  var I_GERI = '<path d="M19 12H5M11 6l-6 6 6 6"/>', I_ILERI = '<path d="M9 6l6 6-6 6"/>';
  var URUNLER = [['app', 'LampOff'], ['pro', 'LampOff Pro'], ['remote', 'LampOff Remote'], ['cue', 'LampOff Cue'], ['sound', 'LampOff Sound'], ['studio', 'LampOff Studio']];

  var w = document.createElement('div'); w.id = 'lo-chat'; w.dir = lang === 'ar' || lang === 'fa' ? 'rtl' : 'ltr';
  w.innerHTML =
    '<div class="lc-p" role="dialog" aria-label="' + esc(m.ad) + '" id="lc-panel">' +
      '<div class="lc-h"><button type="button" class="lc-g" id="lc-geri" aria-label="' + esc(m.bGeri) + '" title="' + esc(m.bGeri) + '" hidden>' + ic(I_GERI) + '</button>' +
        '<span class="lc-av"><img src="' + LOGO + '" alt="" width="42" height="42"></span><span class="lc-ti"><b>' + esc(m.ad) + '</b><small>' + esc(m.rozet) + '</small></span>' +
        '<button type="button" class="lc-r" id="lc-reset" aria-label="' + esc(t.reset) + '" title="' + esc(t.reset) + '" hidden>' + ic('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>') + '<span>' + esc(t.reset) + '</span></button>' +
        '<button type="button" class="lc-x" aria-label="' + esc(t.close) + '">×</button></div>' +
      '<div class="lc-log" id="lc-log" aria-live="polite"></div>' +
      '<div class="lc-v" id="lc-v" tabindex="-1" hidden></div>' +
      '<form class="lc-f" id="lc-f"><textarea id="lc-q" rows="1" maxlength="1000" placeholder="' + esc(t.ask) + '" aria-label="' + esc(t.ask) + '"></textarea><button type="submit" aria-label="' + esc(t.send) + '">' + ic('<path d="M4 12l16-8-6 16-2.5-6.5z"/>') + '</button></form>' +
      '<div class="lc-q">' +
        '<a href="' + DISCORD + '" target="_blank" rel="noopener">' + ic('<path d="M7 7.5c3.3-1.3 6.7-1.3 10 0 1.6 2.6 2.4 5.4 2.2 8.4-1.4 1.1-2.9 1.8-4.4 2.2l-.9-1.6M7 7.5C5.4 10.1 4.6 12.9 4.8 15.9c1.4 1.1 2.9 1.8 4.4 2.2l.9-1.6"/>') + 'Discord</a>' +
        '<a href="' + INSTA + '" target="_blank" rel="noopener">' + ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/>') + 'Instagram</a></div>' +
      '<div class="lc-legal"><span id="lc-not">' + esc(m.not) + ' </span><a href="' + privHref + '" target="_blank" rel="noopener">' + esc(t.priv) + '</a></div>' +
    '</div>' +
    '<button type="button" class="lc-b" aria-expanded="false" aria-controls="lc-panel" aria-label="' + esc(m.ad) + '">' +
      ic('<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.1A8 8 0 1 1 20 11.5z"/><circle cx="8.6" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.4" cy="11.5" r="1" fill="currentColor" stroke="none"/>', 'c') +
      ic('<path d="M6 6l12 12M18 6L6 18"/>', 'x') + '</button>' +
    '<span class="lc-tip" aria-hidden="true">' + esc(m.ad) + '</span>';
  document.body.appendChild(w);

  var $ = function (id) { return document.getElementById(id); };
  var btn = w.querySelector('.lc-b'), log = $('lc-log'), v = $('lc-v'), f = $('lc-f'), q = $('lc-q'), rs = $('lc-reset'), gr = $('lc-geri'), go = f.querySelector('button');
  var bag = {}, sonSoru = '', busy = false, opened = false, yigin = [], yer = 0, form = null, nesil = 0;

  function el(tag, cls, text) { var d = document.createElement(tag); if (cls) d.className = cls; if (text != null) d.textContent = text; return d; }
  function bubble(cls, text) { var d = el('div', 'm ' + cls, text); d.dir = 'auto'; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function start() {
    nesil++; busy = false; go.disabled = false; log.textContent = ''; bag = {}; sonSoru = ''; form = null; rs.hidden = true; q.value = ''; q.style.height = '40px'; kapat();
    bubble('a', m.hi);
    dugmeler(log, [{ t: m.bUrunler, git: 'urunler' }, { t: 'Remote', sor: 'LampOff Remote', urun: 'remote' }]);
  }
  function tog(on) {
    w.classList.toggle('on', on); w.classList.remove('hint'); btn.setAttribute('aria-expanded', on);
    if (on) { if (!opened) { opened = true; start(); } setTimeout(function () { (yigin.length ? gr : q).focus(); }, 160); }
  }
  btn.addEventListener('click', function () { tog(!w.classList.contains('on')); });
  w.querySelector('.lc-x').addEventListener('click', function () { tog(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && w.classList.contains('on')) { if (yigin.length) geri(); else { tog(false); btn.focus(); } } });
  rs.addEventListener('click', function () { start(); q.focus(); });
  try { if (!sessionStorage.getItem('lcHint')) { sessionStorage.setItem('lcHint', '1'); setTimeout(function () { w.classList.add('hint'); setTimeout(function () { w.classList.remove('hint'); }, 4000); }, 5000); } } catch (e) {}

  // ---- Görünümler: sohbet arkada aynen durur; geri oku bir önceki görünüme döner ----
  function ac(ciz) { if (!yigin.length) yer = log.scrollTop; yigin.push(ciz); goster(); }
  function goster() {
    var alt = yigin.length > 0; log.hidden = f.hidden = alt; w.classList.toggle('alt', alt); $('lc-not').hidden = yigin[yigin.length - 1] === ekipForm; v.hidden = gr.hidden = !alt; v.textContent = '';
    if (alt) { yigin[yigin.length - 1](); v.scrollTop = 0; }
  }
  function kapat() { yigin = []; goster(); }
  function geri() { yigin.pop(); goster(); if (yigin.length) gr.focus(); else { log.scrollTop = yer; q.focus(); } }
  gr.addEventListener('click', geri);

  function urunler() {
    URUNLER.forEach(function (x) { var b = el('button', 'lc-u', x[1]); b.type = 'button'; b.insertAdjacentHTML('beforeend', ic(I_ILERI)); b.addEventListener('click', function () { ac(function () { urun(x); }); }); v.appendChild(b); });
    gr.focus();
  }
  function urun(x) {
    v.appendChild(el('h3', '', x[1])); var p = el('p'); v.appendChild(p); gr.focus();
    motor.yerel(x[1], { dil: lang }).then(function (a) {
      if (!p.isConnected) return; p.textContent = a.metin;
      var s = x[0] === 'app' ? ['sFiyat'] : x[0] === 'pro' ? ['sFiyat', 'sProIphone'] : x[0] === 'remote' ? ['sTarih', 'sMasa'] : ['sTarih', 'sFiyat'];
      dugmeler(v, a.dugme.filter(function (d) { return d.u; }).concat(s.map(function (k) { return { t: m[k], sor: m[k], urun: x[0] }; })));
    }).catch(function () { p.textContent = m.hata; });
  }

  // ---- Sohbet ----
  function ask(text, urunu) {
    text = String(text || '').trim(); if (!text || busy) return;
    if (yigin.length) kapat();
    log.querySelectorAll('.d button').forEach(function (b) { var k = b.parentNode; b.remove(); if (!k.childNodes.length) k.remove(); });
    busy = true; go.disabled = true; sonSoru = text; rs.hidden = false; if (urunu) bag.urun = urunu;
    bubble('u', text.slice(0, 1000));
    var out = bubble('a t'), bu = nesil; out.innerHTML = '<i></i><i></i><i></i>'; out.setAttribute('aria-label', t.typing);
    cevapla(text).then(function (a) {
      if (bu !== nesil) return;
      bag = { dil: a.dil, urun: a.urun || bag.urun, dugme: a.dugme.filter(function (d) { return d.git !== 'urunler'; }), bos: /^(alakasiz|bilmem)$/.test(a.neden) ? (bag.bos || 0) + 1 : 0 };
      bitir(out, a.metin); dugmeler(log, a.dugme);
    }).catch(function (e) { if (bu !== nesil) return; bitir(out, e && e.limit ? m.limit : m.hata); if (!(e && e.limit)) dugmeler(log, [{ git: 'form' }]); })
      .then(function () { if (bu !== nesil) return; busy = false; go.disabled = false; if (yigin.length) yer = 1e6; else log.scrollTop = Math.max(0, out.offsetTop - 90); });
  }
  function bitir(o, s) { o.className = 'm a'; o.removeAttribute('aria-label'); o.textContent = s; }
  /* Dakikada en çok 8 yazılı soru */
  var zaman = [];
  function cevapla(text) {
    var n = Date.now(); zaman = zaman.filter(function (z) { return n - z < 60000; });
    if (O.dene === 'limit' || zaman.length >= 8) return Promise.reject({ limit: 1 });
    if (O.dene === 'hata') return Promise.reject({});
    zaman.push(n); return motor.yerel(text, bag);
  }
  /* Bağlantı, önerilen soru, ürün listesi ya da ekip formu düğmeleri */
  function dugmeler(yere, l) {
    if (!l.length) return; var k = el('div', 'd');
    l.forEach(function (x) {
      var b;
      if (x.u) { b = el('a', 'b', x.t); b.href = x.u; b.target = '_blank'; b.rel = 'noopener'; }
      else { b = el('button', x.git === 'form' ? 'b' : '', x.git === 'form' ? y.ekip : x.t); b.type = 'button'; b.addEventListener('click', function () { if (x.git) ac(x.git === 'form' ? ekipForm : urunler); else ask(x.sor, x.urun); }); }
      k.appendChild(b);
    });
    yere.appendChild(k); if (yere === log) log.scrollTop = log.scrollHeight;
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); if (busy || !q.value.trim()) return; var s = q.value; q.value = ''; q.style.height = '40px'; ask(s); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } });
  q.addEventListener('input', function () { q.style.height = '40px'; q.style.height = Math.min(q.scrollHeight, 120) + 'px'; });

  // ---- "Ekibe yaz" formu (FormSubmit → info@) ----
  /* Aynı alanlar ve aynı rıza metni; ziyaretçinin cevapsız sorusu kutuya yazılır, göndermeden önce görür ve değiştirir.
     Geri dönülünce yazılanlar kaybolmaz: aynı form yeniden gösterilir. */
  function ekipForm() {
    v.appendChild(el('h3', '', y.ekip)); if (!form) form = mailForm(); v.appendChild(form);
    var k = form.querySelector('textarea[name=mesaj]'); if (!k) { gr.focus(); return; }
    if (!k.value.trim() || k.value === form.soru) k.value = form.soru = sonSoru; k.focus();
  }
  function mailForm() {
    var d = document.createElement('form'), t0 = Date.now(); d.className = 'lc-mail'; d.noValidate = true;
    d.innerHTML = '<div>' + esc(t.fIntro) + '</div>' +
      '<input type="text" name="_honey" class="lc-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<textarea name="mesaj" required minlength="5" maxlength="2000" rows="3" placeholder="' + esc(t.fMsg) + '" aria-label="' + esc(t.fMsg) + '"></textarea>' +
      '<input type="email" name="email" required maxlength="120" autocomplete="email" placeholder="' + esc(t.fMail) + '" aria-label="' + esc(t.fMail) + '">' +
      '<label><input type="checkbox" name="kvkk_rizasi" value="evet" required><span>' + t.fOk.replace('{p}', privHref) + '</span></label>' +
      '<button type="submit">' + esc(t.send) + '</button><div class="lc-b2" role="status"></div>';
    d.addEventListener('submit', function (e) {
      e.preventDefault(); if (!d.reportValidity()) return;
      var b = d.querySelector('button[type=submit]');
      var ok = function () { var p = el('p', '', t.sent); p.setAttribute('role', 'status'); p.tabIndex = -1; setTimeout(function () { p.focus(); }, 0); d.replaceWith(p); form = null; };
      var n = d.querySelector('.lc-b2'), gecen = Date.now() - t0, de = function (x) { n.textContent = x.replace('{m}', 'info@lampofflighting.com'); };
      if (d._honey.value) { de(t.fail); return; }
      /* İlk 4 sn: istek atılmaz ve başarı gösterilmez (öbür formlarla aynı kural) */
      if (gecen < 4000) { b.disabled = true; de(y.erken); setTimeout(function () { b.disabled = false; de(y.hazir); }, 4050 - gecen); return; }
      if (O.onizleme) { de(y.gonderme); return; }
      b.disabled = true; de('');
      var kes = new AbortController(), za = setTimeout(function () { kes.abort(); }, 25000);
      fetch(FORM, { method: 'POST', signal: kes.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: 'LampOff sohbet mesajı (' + lang + ')', _template: 'table', _captcha: 'false', _replyto: d.email.value,
          mesaj: d.mesaj.value, email: d.email.value, sayfa: location.href, dil: lang, kvkk_rizasi: 'evet' }) })
        .then(function (r) { return r.json().catch(function () { throw 0; }); })
        .then(function (r) { if (r && (r.success === true || r.success === 'true')) ok(); else { b.disabled = false; de(t.fail); } })
        .catch(function () { de(y.belirsiz); })
        .then(function () { clearTimeout(za); });
    });
    return d;
  }
})();
