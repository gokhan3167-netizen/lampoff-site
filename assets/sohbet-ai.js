/* LampOff AI sohbet paneli (ÖNİZLEME, hiçbir sayfaya bağlı değil; canlıdaki panel assets/sohbet.js, ona dokunulmaz)
   Önce assets/sohbet-motor.js yüklenir. Ayar: window.LampOffSohbet = {
     sor: function (istem) -> Promise<metin>   gerçek yapay zeka; yoksa cevaplar site içi aramadan gelir ve panel bunu yazar
     onizleme: true                            "Ekibe yaz" formu hiçbir yere göndermez
     bilgi: 'assets/sohbet/'                   bilgi dosyalarının adresi
     dene: 'limit' | 'hata'                    yalnız deneme için } */
(function () {
  'use strict';
  if (document.getElementById('lo-chat')) return;
  var O = window.LampOffSohbet = window.LampOffSohbet || {};

  var FORM = 'https://formsubmit.co/ajax/info@lampofflighting.com';
  var DISCORD = 'https://discord.gg/7mk7hGd4tH';
  var INSTA = 'https://www.instagram.com/lampoff.lighting/';

  var Y = {"tr": {"ad": "LampOff AI", "rozet": "Önizleme: yapay zeka değil, site içi arama", "kay": "Kaynak", "ekip": "Ekibe yaz", "hi": "Merhaba! LampOff ürünleri hakkında merak ettiğini yaz, birlikte bakalım.", "yerelNot": "Cevaplar LampOff sitesinden gelir. Yazdıkların tarayıcından çıkmaz. ", "bekle": "Yeni soru için bir dakika bekler misin? Acelesi varsa “Ekibe yaz” ile sorabilirsin.", "hata": "Şu an cevap veremiyorum. Biraz sonra yeniden dene ya da “Ekibe yaz” ile sor.", "gonderme": "Önizleme: mesaj gönderilmedi.", "chips": ["Hangi ürünler var?", "Remote testine nasıl katılırım?", "Cue ne zaman çıkacak?", "Pro iPhone’da var mı?"], "erken": "Henüz gönderilmedi. Düğme birkaç saniye içinde yeniden açılacak, yazdıkların duruyor.", "hazir": "Şimdi gönderebilirsin.", "belirsiz": "Gönderimin ulaşıp ulaşmadığını şu an doğrulayamıyoruz; bize ulaşmış olabilir. Lütfen yeniden gönderme. Yazdıkların formda duruyor. Emin olmak istersen {m} adresine yaz."},
    "en": {"ad": "LampOff AI", "rozet": "Preview: site search, not AI", "kay": "Source", "ekip": "Write to the team", "hi": "Hi! Ask me anything about the LampOff products and we’ll look at it together.", "yerelNot": "Answers come from the LampOff site. What you type stays in your browser. ", "bekle": "Could you wait a minute before the next question? If it’s urgent, use “Write to the team”.", "hata": "I can’t answer right now. Try again shortly or use “Write to the team”.", "gonderme": "Preview: the message was not sent.", "chips": ["Which products are there?", "How do I join the Remote test?", "When is Cue coming out?", "Is Pro on iPhone?"], "erken": "Not sent yet. The button will be back in a few seconds, and what you entered is still here.", "hazir": "You can send it now.", "belirsiz": "We can’t confirm right now whether this reached us; it may have. Please don’t send it again. What you entered is still in the form. To make sure, write to {m}."},
    "de": {"ad": "LampOff AI", "rozet": "Vorschau: Website-Suche, keine KI", "kay": "Quelle", "ekip": "Dem Team schreiben", "hi": "Hallo! Frag mich, was du über die LampOff-Produkte wissen möchtest.", "yerelNot": "Die Antworten stammen von der LampOff-Website. Deine Eingaben bleiben im Browser. ", "bekle": "Kannst du bis zur nächsten Frage eine Minute warten? Wenn es eilt, nutze „Dem Team schreiben“.", "hata": "Ich kann gerade nicht antworten. Versuch es gleich noch einmal oder nutze „Dem Team schreiben“.", "gonderme": "Vorschau: Die Nachricht wurde nicht gesendet.", "chips": ["Welche Produkte gibt es?", "Wie nehme ich am Remote-Test teil?", "Wann erscheint Cue?", "Gibt es Pro für iPhone?"], "erken": "Noch nicht gesendet. Der Button ist in ein paar Sekunden wieder aktiv, deine Eingaben bleiben erhalten.", "hazir": "Jetzt kannst du senden.", "belirsiz": "Wir können gerade nicht bestätigen, ob es angekommen ist; möglicherweise ist es schon da. Bitte sende es nicht noch einmal. Deine Eingaben stehen weiter im Formular. Wenn du sichergehen willst, schreib an {m}."},
    "fr": {"ad": "LampOff AI", "rozet": "Aperçu : recherche sur le site, sans IA", "kay": "Source", "ekip": "Écrire à l’équipe", "hi": "Bonjour ! Dis-moi ce que tu veux savoir sur les produits LampOff.", "yerelNot": "Les réponses viennent du site LampOff. Ce que tu écris reste dans ton navigateur. ", "bekle": "Peux-tu attendre une minute avant la prochaine question ? Si c’est urgent, passe par « Écrire à l’équipe ».", "hata": "Je ne peux pas répondre pour le moment. Réessaie dans un instant ou passe par « Écrire à l’équipe ».", "gonderme": "Aperçu : le message n’a pas été envoyé.", "chips": ["Quels produits avez-vous ?", "Comment participer au test de Remote ?", "Quand sort Cue ?", "Pro existe-t-il sur iPhone ?"], "erken": "Pas encore envoyé. Le bouton sera de nouveau actif dans quelques secondes, et la saisie est conservée.", "hazir": "L’envoi est maintenant possible.", "belirsiz": "Impossible de confirmer pour l’instant si l’envoi nous est parvenu ; il est peut-être déjà arrivé. Merci de ne pas le renvoyer. La saisie reste dans le formulaire. Pour en avoir le cœur net, un e-mail à {m} suffit."},
    "es": {"ad": "LampOff AI", "rozet": "Vista previa: búsqueda en el sitio, sin IA", "kay": "Fuente", "ekip": "Escribir al equipo", "hi": "¡Hola! Pregúntame lo que quieras saber sobre los productos LampOff.", "yerelNot": "Las respuestas salen del sitio de LampOff. Lo que escribes no sale de tu navegador. ", "bekle": "¿Puedes esperar un minuto antes de la siguiente pregunta? Si es urgente, usa «Escribir al equipo».", "hata": "Ahora no puedo responder. Inténtalo en un momento o usa «Escribir al equipo».", "gonderme": "Vista previa: el mensaje no se ha enviado.", "chips": ["¿Qué productos hay?", "¿Cómo participo en la prueba de Remote?", "¿Cuándo sale Cue?", "¿Pro está en iPhone?"], "erken": "Aún no se ha enviado. El botón volverá a activarse en unos segundos y tus datos siguen aquí.", "hazir": "Ya puedes enviarlo.", "belirsiz": "Ahora mismo no podemos confirmar si nos ha llegado; es posible que sí. Por favor, no lo envíes otra vez. Tus datos siguen en el formulario. Si quieres asegurarte, escribe a {m}."},
    "pt": {"ad": "LampOff AI", "rozet": "Prévia: busca no site, sem IA", "kay": "Fonte", "ekip": "Escrever para a equipe", "hi": "Olá! Pergunte o que quiser saber sobre os produtos LampOff.", "yerelNot": "As respostas vêm do site da LampOff. O que você escreve não sai do seu navegador. ", "bekle": "Pode esperar um minuto antes da próxima pergunta? Se for urgente, use “Escrever para a equipe”.", "hata": "Não consigo responder agora. Tente de novo daqui a pouco ou use “Escrever para a equipe”.", "gonderme": "Prévia: a mensagem não foi enviada.", "chips": ["Quais produtos existem?", "Como participo do teste do Remote?", "Quando sai o Cue?", "O Pro está no iPhone?"], "erken": "Ainda não foi enviado. O botão volta em alguns segundos e o que você preencheu continua aqui.", "hazir": "Agora você pode enviar.", "belirsiz": "No momento não conseguimos confirmar se chegou até nós; pode ter chegado. Por favor, não envie de novo. O que você preencheu continua no formulário. Para ter certeza, escreva para {m}."},
    "zh": {"ad": "LampOff AI", "rozet": "预览：站内搜索，不是 AI", "kay": "来源", "ekip": "联系团队", "hi": "你好！想了解 LampOff 产品的什么，直接问我吧。", "yerelNot": "回答来自 LampOff 网站，你输入的内容不会离开浏览器。", "bekle": "下一个问题请稍等一分钟。如果着急，可以点“联系团队”。", "hata": "现在无法回答。请稍后再试，或点“联系团队”。", "gonderme": "预览：消息未发送。", "chips": ["有哪些产品？", "如何参加 Remote 测试？", "Cue 什么时候发布？", "iPhone 上有 Pro 吗？"], "erken": "尚未发送。按钮几秒后恢复可用，你填写的内容仍然保留。", "hazir": "现在可以发送了。", "belirsiz": "目前无法确认我们是否已收到，可能已经收到。请不要重复发送。你填写的内容仍保留在表单中。如需确认，请写信至 {m}。"},
    "ja": {"ad": "LampOff AI", "rozet": "プレビュー：AI ではなくサイト内検索", "kay": "出典", "ekip": "チームに連絡", "hi": "こんにちは！LampOff 製品について、気になることを聞いてください。", "yerelNot": "回答は LampOff のサイトの内容です。入力した内容はブラウザの外に送られません。", "bekle": "次の質問まで 1 分ほどお待ちください。お急ぎの場合は「チームに連絡」をご利用ください。", "hata": "今は回答できません。少し待ってからもう一度試すか、「チームに連絡」をご利用ください。", "gonderme": "プレビュー：メッセージは送信されていません。", "chips": ["どんな製品がありますか？", "Remote のテストに参加するには？", "Cue はいつリリースされますか？", "Pro は iPhone で使えますか？"], "erken": "まだ送信されていません。数秒後にもう一度ボタンを押せます。入力内容はそのまま残っています。", "hazir": "送信できるようになりました。", "belirsiz": "届いたかどうかを現在確認できません。すでに届いている可能性があります。再送信はお控えください。入力内容はフォームに残っています。確認したい場合は {m} までご連絡ください。"},
    "ru": {"ad": "LampOff AI", "rozet": "Предпросмотр: поиск по сайту, не ИИ", "kay": "Источник", "ekip": "Написать команде", "hi": "Здравствуйте! Спросите, что вам интересно о продуктах LampOff.", "yerelNot": "Ответы взяты с сайта LampOff. То, что вы пишете, не покидает браузер. ", "bekle": "Подождите минуту до следующего вопроса. Если срочно, нажмите «Написать команде».", "hata": "Сейчас я не могу ответить. Попробуйте чуть позже или нажмите «Написать команде».", "gonderme": "Предпросмотр: сообщение не отправлено.", "chips": ["Какие продукты есть?", "Как попасть в тест Remote?", "Когда выйдет Cue?", "Есть ли Pro на iPhone?"], "erken": "Ещё не отправлено. Кнопка снова станет активной через несколько секунд, введённые данные сохранены.", "hazir": "Теперь можно отправить.", "belirsiz": "Сейчас мы не можем подтвердить, дошло ли сообщение; возможно, оно уже у нас. Пожалуйста, не отправляйте его повторно. Введённые данные остались в форме. Чтобы убедиться, напишите на {m}."},
    "fa": {"ad": "LampOff AI", "rozet": "پیش‌نمایش: جست‌وجوی سایت، نه هوش مصنوعی", "kay": "منبع", "ekip": "نوشتن به تیم", "hi": "سلام! هرچه می‌خواهی دربارهٔ محصولات LampOff بپرس.", "yerelNot": "پاسخ‌ها از سایت LampOff می‌آیند. نوشته‌هایت از مرورگر خارج نمی‌شوند. ", "bekle": "برای پرسش بعدی یک دقیقه صبر می‌کنی؟ اگر عجله داری از «نوشتن به تیم» استفاده کن.", "hata": "الان نمی‌توانم پاسخ بدهم. کمی بعد دوباره امتحان کن یا از «نوشتن به تیم» استفاده کن.", "gonderme": "پیش‌نمایش: پیام ارسال نشد.", "chips": ["چه محصولاتی دارید؟", "چطور در تست Remote شرکت کنم؟", "Cue کی منتشر می‌شود؟", "آیا Pro روی iPhone هست؟"], "erken": "هنوز ارسال نشده است. دکمه تا چند ثانیهٔ دیگر دوباره فعال می‌شود و نوشته‌ها سر جایشان می‌مانند.", "hazir": "اکنون می‌توانید ارسال کنید.", "belirsiz": "فعلاً نمی‌توانیم تأیید کنیم که به دست ما رسیده است یا نه؛ شاید رسیده باشد. لطفاً دوباره ارسال نکنید. نوشته‌ها در فرم باقی مانده‌اند. برای اطمینان به {m} بنویسید."},
    "ar": {"ad": "LampOff AI", "rozet": "معاينة: بحث في الموقع وليس ذكاءً اصطناعيًا", "kay": "المصدر", "ekip": "اكتب إلى الفريق", "hi": "مرحبًا! اسألني عمّا تريد معرفته عن منتجات LampOff.", "yerelNot": "الإجابات من موقع LampOff، وما تكتبه لا يغادر متصفحك. ", "bekle": "هل يمكنك الانتظار دقيقة قبل السؤال التالي؟ إن كان الأمر عاجلًا فاستخدم «اكتب إلى الفريق».", "hata": "لا أستطيع الإجابة الآن. حاول بعد قليل أو استخدم «اكتب إلى الفريق».", "gonderme": "معاينة: لم تُرسَل الرسالة.", "chips": ["ما هي منتجات LampOff؟", "كيف أنضم إلى اختبار Remote؟", "متى يصدر Cue؟", "هل يتوفر Pro على iPhone؟"], "erken": "لم يُرسَل بعد. سيعود الزر للعمل خلال ثوانٍ، وما كتبته محفوظ هنا.", "hazir": "يمكنك الإرسال الآن.", "belirsiz": "لا يمكننا الآن تأكيد ما إذا كان قد وصل إلينا، وربما وصل. يُرجى عدم إرساله مرة أخرى. ما كتبته ما زال في النموذج. للتأكد راسلنا على {m}."}};
  var L = {
    tr: { name: 'LampOff asistanı', ai: 'Yapay zeka · anında cevap', team: 'Genelde aynı gün dönüyoruz', open: 'Bize yazın', close: 'Kapat', reset: 'Yeni sohbet',
      ask: 'Sorunu yaz…', send: 'Gönder', typing: 'Yazıyor', human: 'Bize yaz', mail: 'E-posta',
      legal: 'Cevaplar yapay zekadan gelir, hata olabilir. Mesajın cevap üretmek için ABD’deki yapay zeka hizmetine aktarılır; göndererek buna onay verirsin. Kişisel bilgi yazma. ', priv: 'Gizlilik',
      fIntro: 'Mesajını bırak, info@ adresinden e-postayla dönelim.', fMsg: 'Mesajın', fMail: 'E-posta adresin',
      fOk: '<a href="{p}" target="_blank" rel="noopener">Gizlilik politikasını</a> okudum; mesajımın FormSubmit üzerinden ABD’deki sunuculara aktarılmasına açıkça onay veriyorum.',
      sent: 'Teşekkürler! Mesajın bize ulaştı, e-postana cevap vereceğiz.', fail: 'Gönderilemedi. Tekrar dene ya da info@lampofflighting.com adresine yaz.', },
    en: { name: 'LampOff assistant', ai: 'AI · instant answers', team: 'We usually reply the same day', open: 'Message us', close: 'Close', reset: 'New chat',
      ask: 'Type your question…', send: 'Send', typing: 'Typing', human: 'Write to us', mail: 'Email',
      legal: 'Answers come from AI and may contain mistakes. Your message is sent to an AI service in the USA to generate a reply; by sending it you consent to this. Don’t share personal details. ', priv: 'Privacy',
      fIntro: 'Leave a message and we’ll reply by email from info@.', fMsg: 'Your message', fMail: 'Your email',
      fOk: 'I have read the <a href="{p}" target="_blank" rel="noopener">privacy policy</a> and explicitly consent to my message being transferred to servers in the USA through FormSubmit.',
      sent: 'Thanks! We got your message and will reply by email.', fail: 'Couldn’t send it. Try again or write to info@lampofflighting.com.', },
    de: { name: 'LampOff-Assistent', ai: 'KI · sofortige Antworten', team: 'Wir antworten meist am selben Tag', open: 'Schreib uns', close: 'Schließen', reset: 'Neuer Chat',
      ask: 'Deine Frage…', send: 'Senden', typing: 'Schreibt', human: 'Schreib uns', mail: 'E-Mail',
      legal: 'Antworten stammen von einer KI und können Fehler enthalten. Deine Nachricht wird zur Beantwortung an einen KI-Dienst in den USA übermittelt; mit dem Senden willigst du ein. Gib keine persönlichen Daten ein. ', priv: 'Datenschutz',
      fIntro: 'Hinterlass eine Nachricht, wir antworten per E-Mail von info@.', fMsg: 'Deine Nachricht', fMail: 'Deine E-Mail',
      fOk: 'Ich habe die <a href="{p}" target="_blank" rel="noopener">Datenschutzerklärung</a> gelesen und willige ausdrücklich ein, dass meine Nachricht über FormSubmit an Server in den USA übermittelt wird.',
      sent: 'Danke! Deine Nachricht ist angekommen, wir antworten per E-Mail.', fail: 'Senden fehlgeschlagen. Versuch es erneut oder schreib an info@lampofflighting.com.', },
    fr: { name: 'Assistant LampOff', ai: 'IA · réponses immédiates', team: 'Nous répondons généralement le jour même', open: 'Écrivez-nous', close: 'Fermer', reset: 'Nouvelle discussion',
      ask: 'Écris ta question…', send: 'Envoyer', typing: 'Écrit', human: 'Écrivez-nous', mail: 'E-mail',
      legal: 'Les réponses viennent d’une IA et peuvent contenir des erreurs. Ton message est transmis à un service d’IA aux États-Unis pour générer la réponse ; en l’envoyant, tu y consens. N’indique pas de données personnelles. ', priv: 'Confidentialité',
      fIntro: 'Laisse un message, nous te répondrons par e-mail depuis info@.', fMsg: 'Ton message', fMail: 'Ton e-mail',
      fOk: 'J’ai lu la <a href="{p}" target="_blank" rel="noopener">politique de confidentialité</a> et je consens expressément au transfert de mon message vers des serveurs aux États-Unis via FormSubmit.',
      sent: 'Merci ! Ton message nous est parvenu, nous répondrons par e-mail.', fail: 'Échec de l’envoi. Réessaie ou écris à info@lampofflighting.com.', },
    es: { name: 'Asistente de LampOff', ai: 'IA · respuestas al instante', team: 'Solemos responder el mismo día', open: 'Escríbenos', close: 'Cerrar', reset: 'Nuevo chat',
      ask: 'Escribe tu pregunta…', send: 'Enviar', typing: 'Escribiendo', human: 'Escríbenos', mail: 'Correo',
      legal: 'Las respuestas las genera una IA y pueden contener errores. Tu mensaje se envía a un servicio de IA en EE. UU. para generar la respuesta; al enviarlo, lo consientes. No compartas datos personales. ', priv: 'Privacidad',
      fIntro: 'Déjanos un mensaje y te responderemos por correo desde info@.', fMsg: 'Tu mensaje', fMail: 'Tu correo',
      fOk: 'He leído la <a href="{p}" target="_blank" rel="noopener">política de privacidad</a> y doy mi consentimiento expreso para que mi mensaje se transfiera a servidores en EE. UU. mediante FormSubmit.',
      sent: '¡Gracias! Recibimos tu mensaje y te responderemos por correo.', fail: 'No se pudo enviar. Inténtalo de nuevo o escribe a info@lampofflighting.com.', },
    pt: { name: 'Assistente LampOff', ai: 'IA · respostas na hora', team: 'Costumamos responder no mesmo dia', open: 'Fale conosco', close: 'Fechar', reset: 'Nova conversa',
      ask: 'Digite sua pergunta…', send: 'Enviar', typing: 'Digitando', human: 'Fale conosco', mail: 'E-mail',
      legal: 'As respostas vêm de uma IA e podem conter erros. Sua mensagem é enviada a um serviço de IA nos EUA para gerar a resposta; ao enviá-la, você consente. Não compartilhe dados pessoais. ', priv: 'Privacidade',
      fIntro: 'Deixe uma mensagem e responderemos por e-mail a partir de info@.', fMsg: 'Sua mensagem', fMail: 'Seu e-mail',
      fOk: 'Li a <a href="{p}" target="_blank" rel="noopener">política de privacidade</a> e consinto expressamente com a transferência da minha mensagem para servidores nos EUA via FormSubmit.',
      sent: 'Obrigado! Recebemos sua mensagem e responderemos por e-mail.', fail: 'Não foi possível enviar. Tente de novo ou escreva para info@lampofflighting.com.', },
    zh: { name: 'LampOff 助手', ai: 'AI · 即时回答', team: '我们通常当天回复', open: '联系我们', close: '关闭', reset: '新对话',
      ask: '输入你的问题…', send: '发送', typing: '正在输入', human: '写信给我们', mail: '邮件',
      legal: '回答由 AI 生成，可能有误。你的消息会发送到位于美国的 AI 服务以生成回答；发送即表示你同意。请勿填写个人信息。', priv: '隐私',
      fIntro: '留下消息，我们会从 info@ 通过电子邮件回复。', fMsg: '你的消息', fMail: '你的电子邮件',
      fOk: '我已阅读<a href="{p}" target="_blank" rel="noopener">隐私政策</a>，并明确同意我的消息通过 FormSubmit 传输到位于美国的服务器。',
      sent: '谢谢！我们已收到你的消息，会通过电子邮件回复。', fail: '发送失败。请重试或写信至 info@lampofflighting.com。', },
    ja: { name: 'LampOff アシスタント', ai: 'AI · すぐに回答', team: '通常は当日中に返信します', open: 'お問い合わせ', close: '閉じる', reset: '新しいチャット',
      ask: '質問を入力…', send: '送信', typing: '入力中', human: 'メッセージを送る', mail: 'メール',
      legal: '回答は AI によるもので、誤りを含む場合があります。回答の生成のためメッセージは米国の AI サービスに送信されます。送信することで同意したものとみなされます。個人情報は入力しないでください。', priv: 'プライバシー',
      fIntro: 'メッセージを残してください。info@ からメールでお返事します。', fMsg: 'メッセージ', fMail: 'メールアドレス',
      fOk: '<a href="{p}" target="_blank" rel="noopener">プライバシーポリシー</a>を読み、メッセージが FormSubmit を通じて米国のサーバーへ転送されることに明示的に同意します。',
      sent: 'ありがとうございます！メッセージを受け取りました。メールでお返事します。', fail: '送信できませんでした。もう一度お試しいただくか、info@lampofflighting.com までご連絡ください。', },
    ru: { name: 'Ассистент LampOff', ai: 'ИИ · мгновенные ответы', team: 'Обычно отвечаем в тот же день', open: 'Напишите нам', close: 'Закрыть', reset: 'Новый чат',
      ask: 'Ваш вопрос…', send: 'Отправить', typing: 'Печатает', human: 'Напишите нам', mail: 'Почта',
      legal: 'Ответы даёт ИИ, в них возможны ошибки. Для ответа сообщение передаётся ИИ-сервису в США; отправляя его, вы соглашаетесь на это. Не указывайте личные данные. ', priv: 'Конфиденциальность',
      fIntro: 'Оставьте сообщение, и мы ответим по почте с адреса info@.', fMsg: 'Ваше сообщение', fMail: 'Ваш e-mail',
      fOk: 'Я прочитал(а) <a href="{p}" target="_blank" rel="noopener">политику конфиденциальности</a> и явно соглашаюсь на передачу моего сообщения на серверы в США через FormSubmit.',
      sent: 'Спасибо! Сообщение получено, мы ответим по электронной почте.', fail: 'Не удалось отправить. Попробуйте ещё раз или напишите на info@lampofflighting.com.', },
    fa: { name: 'دستیار LampOff', ai: 'هوش مصنوعی · پاسخ فوری', team: 'معمولاً همان روز پاسخ می‌دهیم', open: 'به ما پیام دهید', close: 'بستن', reset: 'گفتگوی تازه',
      ask: 'سؤالتان را بنویسید…', send: 'ارسال', typing: 'در حال نوشتن', human: 'به ما پیام دهید', mail: 'ایمیل',
      legal: 'پاسخ‌ها را هوش مصنوعی می‌دهد و ممکن است خطا داشته باشد. پیام شما برای تولید پاسخ به یک سرویس هوش مصنوعی در آمریکا فرستاده می‌شود؛ با ارسال آن موافقت می‌کنید. اطلاعات شخصی ننویسید. ', priv: 'حریم خصوصی',
      fIntro: 'پیام بگذارید تا از info@ با ایمیل پاسخ دهیم.', fMsg: 'پیام شما', fMail: 'ایمیل شما',
      fOk: '<a href="{p}" target="_blank" rel="noopener">سیاست حفظ حریم خصوصی</a> را خواندم و صراحتاً با انتقال پیامم از طریق FormSubmit به سرورهایی در آمریکا موافقم.',
      sent: 'ممنون! پیامتان به ما رسید و با ایمیل پاسخ می‌دهیم.', fail: 'ارسال نشد. دوباره تلاش کنید یا به info@lampofflighting.com بنویسید.', },
    ar: { name: 'مساعد LampOff', ai: 'ذكاء اصطناعي · إجابات فورية', team: 'نرد عادةً في اليوم نفسه', open: 'راسلنا', close: 'إغلاق', reset: 'محادثة جديدة',
      ask: 'اكتب سؤالك…', send: 'إرسال', typing: 'يكتب', human: 'راسلنا', mail: 'البريد',
      legal: 'الإجابات من الذكاء الاصطناعي وقد تحتوي على أخطاء. تُرسل رسالتك إلى خدمة ذكاء اصطناعي في الولايات المتحدة لإنشاء الرد؛ وبإرسالها توافق على ذلك. لا تكتب بيانات شخصية. ', priv: 'الخصوصية',
      fIntro: 'اترك رسالة وسنرد عليك بالبريد من info@.', fMsg: 'رسالتك', fMail: 'بريدك الإلكتروني',
      fOk: 'قرأت <a href="{p}" target="_blank" rel="noopener">سياسة الخصوصية</a> وأوافق صراحةً على نقل رسالتي إلى خوادم في الولايات المتحدة عبر FormSubmit.',
      sent: 'شكراً! وصلتنا رسالتك وسنرد عليك بالبريد الإلكتروني.', fail: 'تعذّر الإرسال. حاول مرة أخرى أو راسلنا على info@lampofflighting.com.', }
  };

  var lang = (document.documentElement.lang || 'tr').slice(0, 2).toLowerCase();
  if (!L[lang]) lang = 'en';
  var t = L[lang], y = Y[lang];
  var me = document.currentScript && document.currentScript.src;
  var root = me ? me.replace(/assets\/sohbet-ai\.js.*$/, '') : '/';
  var privHref = (O.site || root) + (lang === 'tr' ? 'gizlilik.html' : lang + '/privacy.html') + '#sohbet';
  var gercek = typeof O.sor === 'function';
  var motor = new LampOffMotor(function (d) { return fetch((O.bilgi || root + 'assets/sohbet/') + d + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); }, lang);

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
    '#lo-chat .chips{display:flex;flex-wrap:wrap;gap:7px;margin-inline-start:34px;animation:lcIn .45s .1s both}#lo-chat .chips button{background:rgba(242,154,31,.06);border:1px solid rgba(242,154,31,.28);color:#F5D9AE;border-radius:999px;padding:8px 13px;font:inherit;font-size:13px;cursor:pointer;transition:.2s}#lo-chat .chips button:hover{background:rgba(242,154,31,.16);border-color:var(--am);color:#fff}' +
    '#lo-chat .lc-f{display:flex;align-items:flex-end;gap:6px;margin:6px 12px 10px;padding:5px;padding-inline-start:14px;background:#08090b;border:1px solid rgba(255,255,255,.09);border-radius:16px;transition:.2s}' +
    '#lo-chat .lc-f:focus-within{border-color:rgba(242,154,31,.7);box-shadow:0 0 0 4px rgba(242,154,31,.12)}' +
    '#lo-chat .lc-f textarea{flex:1;display:block;resize:none;height:40px;min-height:40px;max-height:120px;line-height:20px;background:none;color:#F2F2EE;border:0;outline:0;padding:10px 0;font:inherit;font-size:16px}#lo-chat .lc-f textarea::placeholder{color:#6f747b}' +
    '#lo-chat .lc-f button{flex:none;width:40px;height:40px;border-radius:12px;border:0;background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;cursor:pointer;display:grid;place-items:center;transition:.2s}#lo-chat .lc-f button:disabled{opacity:.45}#lo-chat .lc-f svg{width:19px;height:19px}#lo-chat[dir=rtl] .lc-f svg{transform:scaleX(-1)}' +
    '#lo-chat .lc-q{display:flex;justify-content:center;flex-wrap:wrap;gap:2px;padding:0 6px 4px}#lo-chat .lc-q a,#lo-chat .lc-q button{display:flex;align-items:center;gap:4px;padding:6px 7px;border:0;border-radius:999px;color:#a7acb3;text-decoration:none;background:none;font:inherit;font-size:12.5px;cursor:pointer;transition:.2s}#lo-chat .lc-q a:hover,#lo-chat .lc-q button:hover{background:rgba(255,255,255,.05);color:#fff}#lo-chat .lc-q svg{width:14px;height:14px}' +
    '#lo-chat .lc-legal{font-size:11px;color:#8b9098;padding:0 16px 12px;line-height:1.35;text-align:center}#lo-chat .lc-legal a{color:#8b9098}' +
    '#lo-chat .lc-mail{display:grid;gap:8px;margin-inline-start:34px;background:#16181c;border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:12px;animation:lcIn .35s both}' +
    '#lo-chat .lc-mail div{font-size:13.5px}#lo-chat .lc-mail input[type=email],#lo-chat .lc-mail textarea{width:100%;background:#08090b;color:#F2F2EE;border:1px solid rgba(255,255,255,.09);border-radius:11px;padding:9px 11px;font:inherit;font-size:16px}#lo-chat .lc-mail textarea{resize:vertical;min-height:80px}' +
    '#lo-chat .lc-mail input:focus,#lo-chat .lc-mail textarea:focus{outline:0;border-color:var(--am)}' +
    '#lo-chat .lc-mail label{display:flex;gap:8px;font-size:12px;color:#9aa0a8;line-height:1.4}#lo-chat .lc-mail label input{margin-top:2px;accent-color:#F29A1F}#lo-chat .lc-mail label a{color:var(--am2)}' +
    '#lo-chat .lc-mail button{background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;border:0;border-radius:11px;padding:10px;font:inherit;font-weight:700;cursor:pointer}#lo-chat .lc-mail button:disabled{opacity:.6}#lo-chat .lc-hp{position:absolute;left:-9999px}' +
    '#lo-chat .lc-k{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:-4px 0 4px;margin-inline-start:34px;font-size:13px;color:#8b9098}#lo-chat .lc-k a{color:var(--am2);text-decoration:underline;text-underline-offset:2px}#lo-chat .lc-e{background:none;border:1px solid var(--am);color:var(--am2);border-radius:999px;padding:7px 14px;font:inherit;font-size:13.5px;cursor:pointer}#lo-chat .lc-e:hover{background:rgba(242,154,31,.14)}#lo-chat .lc-b2{font-size:13px;color:#f2c15f}#lo-chat .lc-b2:empty{display:none}#lo-chat :focus-visible{outline:2px solid var(--am2);outline-offset:2px}' +
    '@media (max-width:600px){#lo-chat .lc-r span{display:none}#lo-chat .lc-r{padding:10px}#lo-chat{right:14px;bottom:14px}#lo-chat[dir=rtl]{left:14px}#lo-chat .lc-b{width:56px;height:56px}#lo-chat .lc-p{bottom:70px}}' +
    '@media print{#lo-chat{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#lo-chat .lc-b,#lo-chat .m,#lo-chat .chips,#lo-chat .m.t i{animation:none}#lo-chat .lc-p{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(d, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I_MAIL = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>';

  var w = document.createElement('div'); w.id = 'lo-chat'; w.dir = lang === 'ar' || lang === 'fa' ? 'rtl' : 'ltr';
  w.innerHTML =
    '<div class="lc-p" role="dialog" aria-label="' + esc(y.ad) + '" id="lc-panel">' +
      '<div class="lc-h"><span class="lc-av"><img src="' + LOGO + '" alt="" width="42" height="42"></span><span class="lc-ti"><b>' + esc(y.ad) + '</b><small>' + esc(gercek ? t.ai : y.rozet) + '</small></span>' +
        '<button type="button" class="lc-r" id="lc-reset" aria-label="' + esc(t.reset) + '" hidden>' + ic('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>') + '<span>' + esc(t.reset) + '</span></button>' +
        '<button type="button" class="lc-x" aria-label="' + esc(t.close) + '">×</button></div>' +
      '<div class="lc-log" id="lc-log" aria-live="polite"></div>' +
      '<form class="lc-f" id="lc-f"><textarea id="lc-q" rows="1" maxlength="1000" placeholder="' + esc(t.ask) + '" aria-label="' + esc(t.ask) + '"></textarea><button type="submit" aria-label="' + esc(t.send) + '">' + ic('<path d="M4 12l16-8-6 16-2.5-6.5z"/>') + '</button></form>' +
      '<div class="lc-q"><button type="button" id="lc-human">' + ic(I_MAIL) + esc(y.ekip) + '</button>' +
        '<a href="' + DISCORD + '" target="_blank" rel="noopener">' + ic('<path d="M7 7.5c3.3-1.3 6.7-1.3 10 0 1.6 2.6 2.4 5.4 2.2 8.4-1.4 1.1-2.9 1.8-4.4 2.2l-.9-1.6M7 7.5C5.4 10.1 4.6 12.9 4.8 15.9c1.4 1.1 2.9 1.8 4.4 2.2l.9-1.6"/>') + 'Discord</a>' +
        '<a href="' + INSTA + '" target="_blank" rel="noopener">' + ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/>') + 'Instagram</a>' +
        '<a href="mailto:info@lampofflighting.com">' + ic(I_MAIL) + esc(t.mail) + '</a></div>' +
      '<div class="lc-legal">' + esc(gercek ? t.legal : y.yerelNot) + '<a href="' + privHref + '" target="_blank" rel="noopener">' + esc(t.priv) + '</a></div>' +
    '</div>' +
    '<button type="button" class="lc-b" aria-expanded="false" aria-controls="lc-panel" aria-label="' + esc(t.open) + '">' +
      ic('<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.1A8 8 0 1 1 20 11.5z"/><circle cx="8.6" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.4" cy="11.5" r="1" fill="currentColor" stroke="none"/>', 'c') +
      ic('<path d="M6 6l12 12M18 6L6 18"/>', 'x') + '</button>' +
    '<span class="lc-tip" aria-hidden="true">' + esc(t.open) + '</span>';
  document.body.appendChild(w);

  var $ = function (id) { return document.getElementById(id); };
  var btn = w.querySelector('.lc-b'), log = $('lc-log'), f = $('lc-f'), q = $('lc-q'), rs = $('lc-reset'), go = f.querySelector('button');
  var hist = [], sonSoru = '', busy = false, opened = false;

  function bubble(cls, text) { var d = document.createElement('div'); d.className = 'm ' + cls; d.dir = 'auto'; if (text != null) setText(d, text); log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  // Cevap düz metin olarak yazılır; yalnız https bağlantıları tıklanır olur (HTML işlenmez)
  function setText(el, text) {
    el.textContent = '';
    String(text).split(/(https:\/\/[^\s)<>"']+)/).forEach(function (p, i) {
      if (i % 2) { var u = p.replace(/[.,;:!?]+$/, ''), a = document.createElement('a'); a.href = u; a.textContent = u; a.target = '_blank'; a.rel = 'noopener'; el.appendChild(a); if (u.length < p.length) el.appendChild(document.createTextNode(p.slice(u.length))); }
      else if (p) el.appendChild(document.createTextNode(p));
    });
  }
  function start() {
    log.textContent = ''; hist = []; sonSoru = ''; rs.hidden = true;
    bubble('a', y.hi);
    {
      var c = document.createElement('div'); c.className = 'chips';
      y.chips.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x; c.appendChild(b); });
      log.appendChild(c);
    }
  }
  function tog(on) {
    w.classList.toggle('on', on); w.classList.remove('hint'); btn.setAttribute('aria-expanded', on);
    if (on) { if (!opened) { opened = true; start(); } setTimeout(function () { q.focus(); }, 160); }
  }
  btn.addEventListener('click', function () { tog(!w.classList.contains('on')); });
  w.querySelector('.lc-x').addEventListener('click', function () { tog(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && w.classList.contains('on')) { tog(false); btn.focus(); } });
  rs.addEventListener('click', function () { if (busy) return; start(); q.value = ''; q.focus(); });
  try { if (!sessionStorage.getItem('lcHint')) { sessionStorage.setItem('lcHint', '1'); setTimeout(function () { w.classList.add('hint'); setTimeout(function () { w.classList.remove('hint'); }, 4000); }, 5000); } } catch (e) {}

  // ---- Sohbet ----
  function ask(text) {
    text = String(text || '').trim(); if (!text || busy) return;
    var ch = log.querySelector('.chips'); if (ch) ch.remove();
    busy = true; go.disabled = true; q.value = ''; q.style.height = '40px'; sonSoru = text; rs.hidden = false;
    bubble('u', text); hist.push({ role: 'user', content: text.slice(0, 1000) });
    var out = bubble('a t'); out.innerHTML = '<i></i><i></i><i></i>'; out.setAttribute('aria-label', t.typing);
    var once = hist.filter(function (m) { return m.role === 'user'; }).slice(-2, -1)[0];
    cevapla(text, once && once.content)
      .then(function (a) {
        if (!a || !a.metin) throw {};
        bitir(out, a.metin); hist.push({ role: 'assistant', content: a.metin }); ek(out, a);
      })
      .catch(function (e) { bitir(out, e && e.limit ? y.bekle : y.hata); hist.pop(); ek(out, { ekip: true }); })
      .then(function () { busy = false; go.disabled = false; log.scrollTop = Math.max(0, out.offsetTop - 90); });
  }
  function bitir(o, s) { o.className = 'm a'; o.removeAttribute('aria-label'); setText(o, s); }
  /* Dakikada en çok 8 soru; gerçek yapay zekada 25 sn cevap gelmezse hata iletisi */
  var zaman = [];
  function cevapla(text, once) {
    var n = Date.now(); zaman = zaman.filter(function (z) { return n - z < 60000; });
    if (O.dene === 'limit' || zaman.length >= 8) return Promise.reject({ limit: 1 });
    if (O.dene === 'hata') return Promise.reject({});
    zaman.push(n);
    if (!gercek) return motor.yerel(text, once);
    return motor.istem(hist).then(function (i) {
      var sure = new Promise(function (_, red) { setTimeout(function () { red({}); }, 25000); });
      return Promise.race([O.sor(i), sure]).then(function (c) { return motor.coz(i, c); });
    });
  }
  /* Cevabın altı: kaynak sayfalar ve gerekirse "Ekibe yaz" */
  function ek(out, a) {
    var k = document.createElement('div'); k.className = 'lc-k'; out.insertAdjacentElement('afterend', k);
    (a.kaynak || []).forEach(function (x, i) {
      if (!i) { var b = document.createElement('span'); b.textContent = y.kay + ':'; k.appendChild(b); }
      var l = document.createElement('a'); l.href = x.u; l.target = '_blank'; l.rel = 'noopener'; l.textContent = x.t; l.dir = 'auto'; k.appendChild(l);
    });
    if (a.ekip) { var e = document.createElement('button'); e.type = 'button'; e.className = 'lc-e'; e.textContent = y.ekip; e.addEventListener('click', ekipForm); k.appendChild(e); }
    if (!k.childNodes.length) k.remove();
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); ask(q.value); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(q.value); } });
  q.addEventListener('input', function () { q.style.height = '40px'; q.style.height = Math.min(q.scrollHeight, 120) + 'px'; });
  log.addEventListener('click', function (e) { if (e.target.matches('.chips button')) ask(e.target.textContent); });

  // ---- "Bize yaz" mesaj formu (FormSubmit → info@) ----
  /* Aynı alanlar ve aynı rıza metni; ziyaretçinin son sorusu kutuya yazılır, göndermeden önce görür ve değiştirir */
  function ekipForm() {
    rs.hidden = false; var v = log.querySelector('.lc-mail'); if (v) v.remove();
    var s = hist.filter(function (m) { return m.role === 'user'; }).slice(-1)[0]; mailForm(true);
    var m = log.querySelector('.lc-mail textarea'); if (!m.value) m.value = sonSoru || (s ? s.content : '');
  }
  $('lc-human').addEventListener('click', ekipForm);
  function mailForm(focus) {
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
      var ok = function () { d.replaceWith(Object.assign(document.createElement('div'), { className: 'm a', textContent: t.sent })); };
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
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    if (focus) d.querySelector('textarea').focus();
  }
})();
