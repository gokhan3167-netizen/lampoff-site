/* LampOff sohbet balonu
   Sağ altta yuvarlak düğme. Açılınca:
   - API adresi tanımlıysa yapay zeka asistanı (Cloudflare Worker, _kurulum/sohbet-worker.js) anında cevap verir;
   - "Bize yaz" ile kısa mesaj formu FormSubmit üzerinden info@ adresine gider.
   API boşsa ya da asistana ulaşılamazsa pencere doğrudan mesaj formuyla açılır. */
(function () {
  'use strict';
  if (document.getElementById('lo-chat')) return;

  // Worker kurulunca buraya adresi yazın (ör. 'https://asistan.lampofflighting.com/'). Boşken yalnız mesaj formu çalışır.
  var API = '';
  var FORM = 'https://formsubmit.co/ajax/info@lampofflighting.com';
  var DISCORD = 'https://discord.gg/7mk7hGd4tH';
  var INSTA = 'https://www.instagram.com/lampoff.lighting/';

  var L = {
    tr: { name: 'LampOff asistanı', ai: 'Yapay zeka · anında cevap', team: 'Genelde aynı gün dönüyoruz', open: 'Bize yazın', close: 'Kapat', reset: 'Yeni sohbet',
      hi: 'Merhaba! Ben LampOff’un yapay zeka asistanıyım. Uygulama, rider, patch ya da dosya aktarımıyla ilgili sorunu yaz, hemen cevaplayayım.',
      hiForm: 'Merhaba! Uygulama, rider ya da sahnen hakkında sorunu yaz, e-postana cevap verelim.',
      chips: ['Uygulama ücretli mi?', 'grandMA3’e nasıl aktarırım?', 'SketchUp çizimimi açabilir miyim?', 'Masaüstü sürümü ne zaman?'],
      ask: 'Sorunu yaz…', send: 'Gönder', typing: 'Yazıyor', human: 'Bize yaz', mail: 'E-posta',
      legal: 'Cevaplar yapay zekadan gelir, hata olabilir. Mesajın cevap üretmek için ABD’deki yapay zeka hizmetine aktarılır; göndererek buna onay verirsin. Kişisel bilgi yazma. ', priv: 'Gizlilik',
      fIntro: 'Mesajını bırak, info@ adresinden e-postayla dönelim.', fMsg: 'Mesajın', fMail: 'E-posta adresin',
      fOk: '<a href="{p}" target="_blank" rel="noopener">Gizlilik politikasını</a> okudum; mesajımın FormSubmit üzerinden ABD’deki sunuculara aktarılmasına açıkça onay veriyorum.',
      sent: 'Teşekkürler! Mesajın bize ulaştı, e-postana cevap vereceğiz.', fail: 'Gönderilemedi. Tekrar dene ya da info@lampofflighting.com adresine yaz.',
      busy: 'Şu an çok yoğunum, birazdan tekrar dener misin? İstersen “Bize yaz” ile de ulaşabilirsin.', down: 'Şu an cevap veremiyorum. Sorunu “Bize yaz” ile gönderirsen e-postayla döneriz.' },
    en: { name: 'LampOff assistant', ai: 'AI · instant answers', team: 'We usually reply the same day', open: 'Message us', close: 'Close', reset: 'New chat',
      hi: 'Hi! I’m LampOff’s AI assistant. Ask me anything about the app, riders, patching or importing files and I’ll answer right away.',
      hiForm: 'Hi! Ask us anything about the app, riders or your stage and we’ll reply by email.',
      chips: ['Is the app free?', 'How do I export to grandMA3?', 'Can I open my SketchUp model?', 'When is the desktop version coming?'],
      ask: 'Type your question…', send: 'Send', typing: 'Typing', human: 'Write to us', mail: 'Email',
      legal: 'Answers come from AI and may contain mistakes. Your message is sent to an AI service in the USA to generate a reply; by sending it you consent to this. Don’t share personal details. ', priv: 'Privacy',
      fIntro: 'Leave a message and we’ll reply by email from info@.', fMsg: 'Your message', fMail: 'Your email',
      fOk: 'I have read the <a href="{p}" target="_blank" rel="noopener">privacy policy</a> and explicitly consent to my message being transferred to servers in the USA through FormSubmit.',
      sent: 'Thanks! We got your message and will reply by email.', fail: 'Couldn’t send it. Try again or write to info@lampofflighting.com.',
      busy: 'I’m a bit busy right now. Could you try again in a moment? You can also use “Write to us”.', down: 'I can’t answer right now. Send your question with “Write to us” and we’ll reply by email.' },
    de: { name: 'LampOff-Assistent', ai: 'KI · sofortige Antworten', team: 'Wir antworten meist am selben Tag', open: 'Schreib uns', close: 'Schließen', reset: 'Neuer Chat',
      hi: 'Hallo! Ich bin der KI-Assistent von LampOff. Frag mich alles zur App, zu Ridern, zum Patch oder zum Import von Dateien – ich antworte sofort.',
      hiForm: 'Hallo! Schreib uns deine Frage zur App, zu Ridern oder zu deiner Bühne – wir antworten per E-Mail.',
      chips: ['Ist die App kostenlos?', 'Wie exportiere ich zu grandMA3?', 'Kann ich mein SketchUp-Modell öffnen?', 'Wann kommt die Desktop-Version?'],
      ask: 'Deine Frage…', send: 'Senden', typing: 'Schreibt', human: 'Schreib uns', mail: 'E-Mail',
      legal: 'Antworten stammen von einer KI und können Fehler enthalten. Deine Nachricht wird zur Beantwortung an einen KI-Dienst in den USA übermittelt; mit dem Senden willigst du ein. Gib keine persönlichen Daten ein. ', priv: 'Datenschutz',
      fIntro: 'Hinterlass eine Nachricht, wir antworten per E-Mail von info@.', fMsg: 'Deine Nachricht', fMail: 'Deine E-Mail',
      fOk: 'Ich habe die <a href="{p}" target="_blank" rel="noopener">Datenschutzerklärung</a> gelesen und willige ausdrücklich ein, dass meine Nachricht über FormSubmit an Server in den USA übermittelt wird.',
      sent: 'Danke! Deine Nachricht ist angekommen, wir antworten per E-Mail.', fail: 'Senden fehlgeschlagen. Versuch es erneut oder schreib an info@lampofflighting.com.',
      busy: 'Gerade ist viel los. Versuch es bitte gleich noch einmal oder nutze „Schreib uns“.', down: 'Ich kann gerade nicht antworten. Schick deine Frage über „Schreib uns“, wir antworten per E-Mail.' },
    fr: { name: 'Assistant LampOff', ai: 'IA · réponses immédiates', team: 'Nous répondons généralement le jour même', open: 'Écrivez-nous', close: 'Fermer', reset: 'Nouvelle discussion',
      hi: 'Bonjour ! Je suis l’assistant IA de LampOff. Pose-moi tes questions sur l’appli, les riders, le patch ou l’import de fichiers, je réponds tout de suite.',
      hiForm: 'Bonjour ! Pose-nous ta question sur l’appli, les riders ou ta scène, nous répondrons par e-mail.',
      chips: ['L’appli est-elle gratuite ?', 'Comment exporter vers grandMA3 ?', 'Puis-je ouvrir mon modèle SketchUp ?', 'Quand sort la version bureau ?'],
      ask: 'Écris ta question…', send: 'Envoyer', typing: 'Écrit', human: 'Écrivez-nous', mail: 'E-mail',
      legal: 'Les réponses viennent d’une IA et peuvent contenir des erreurs. Ton message est transmis à un service d’IA aux États-Unis pour générer la réponse ; en l’envoyant, tu y consens. N’indique pas de données personnelles. ', priv: 'Confidentialité',
      fIntro: 'Laisse un message, nous te répondrons par e-mail depuis info@.', fMsg: 'Ton message', fMail: 'Ton e-mail',
      fOk: 'J’ai lu la <a href="{p}" target="_blank" rel="noopener">politique de confidentialité</a> et je consens expressément au transfert de mon message vers des serveurs aux États-Unis via FormSubmit.',
      sent: 'Merci ! Ton message nous est parvenu, nous répondrons par e-mail.', fail: 'Échec de l’envoi. Réessaie ou écris à info@lampofflighting.com.',
      busy: 'Je suis très sollicité. Peux-tu réessayer dans un instant ? Tu peux aussi utiliser « Écrivez-nous ».', down: 'Je ne peux pas répondre pour le moment. Envoie ta question via « Écrivez-nous », nous répondrons par e-mail.' },
    es: { name: 'Asistente de LampOff', ai: 'IA · respuestas al instante', team: 'Solemos responder el mismo día', open: 'Escríbenos', close: 'Cerrar', reset: 'Nuevo chat',
      hi: '¡Hola! Soy el asistente de IA de LampOff. Pregúntame lo que quieras sobre la app, los riders, el patch o la importación de archivos y te respondo al momento.',
      hiForm: '¡Hola! Escríbenos tu pregunta sobre la app, los riders o tu escenario y te responderemos por correo.',
      chips: ['¿La app es gratis?', '¿Cómo exporto a grandMA3?', '¿Puedo abrir mi modelo de SketchUp?', '¿Cuándo sale la versión de escritorio?'],
      ask: 'Escribe tu pregunta…', send: 'Enviar', typing: 'Escribiendo', human: 'Escríbenos', mail: 'Correo',
      legal: 'Las respuestas las genera una IA y pueden contener errores. Tu mensaje se envía a un servicio de IA en EE. UU. para generar la respuesta; al enviarlo, lo consientes. No compartas datos personales. ', priv: 'Privacidad',
      fIntro: 'Déjanos un mensaje y te responderemos por correo desde info@.', fMsg: 'Tu mensaje', fMail: 'Tu correo',
      fOk: 'He leído la <a href="{p}" target="_blank" rel="noopener">política de privacidad</a> y doy mi consentimiento expreso para que mi mensaje se transfiera a servidores en EE. UU. mediante FormSubmit.',
      sent: '¡Gracias! Recibimos tu mensaje y te responderemos por correo.', fail: 'No se pudo enviar. Inténtalo de nuevo o escribe a info@lampofflighting.com.',
      busy: 'Ahora mismo estoy muy ocupado. ¿Puedes intentarlo en un momento? También puedes usar «Escríbenos».', down: 'Ahora no puedo responder. Envía tu pregunta con «Escríbenos» y te contestaremos por correo.' },
    pt: { name: 'Assistente LampOff', ai: 'IA · respostas na hora', team: 'Costumamos responder no mesmo dia', open: 'Fale conosco', close: 'Fechar', reset: 'Nova conversa',
      hi: 'Olá! Sou o assistente de IA da LampOff. Pergunte o que quiser sobre o app, riders, patch ou importação de arquivos e eu respondo na hora.',
      hiForm: 'Olá! Escreva sua pergunta sobre o app, riders ou seu palco e responderemos por e-mail.',
      chips: ['O app é gratuito?', 'Como exporto para o grandMA3?', 'Posso abrir meu modelo do SketchUp?', 'Quando sai a versão para desktop?'],
      ask: 'Digite sua pergunta…', send: 'Enviar', typing: 'Digitando', human: 'Fale conosco', mail: 'E-mail',
      legal: 'As respostas vêm de uma IA e podem conter erros. Sua mensagem é enviada a um serviço de IA nos EUA para gerar a resposta; ao enviá-la, você consente. Não compartilhe dados pessoais. ', priv: 'Privacidade',
      fIntro: 'Deixe uma mensagem e responderemos por e-mail a partir de info@.', fMsg: 'Sua mensagem', fMail: 'Seu e-mail',
      fOk: 'Li a <a href="{p}" target="_blank" rel="noopener">política de privacidade</a> e consinto expressamente com a transferência da minha mensagem para servidores nos EUA via FormSubmit.',
      sent: 'Obrigado! Recebemos sua mensagem e responderemos por e-mail.', fail: 'Não foi possível enviar. Tente de novo ou escreva para info@lampofflighting.com.',
      busy: 'Estou com muita demanda agora. Pode tentar de novo em instantes? Você também pode usar “Fale conosco”.', down: 'Não consigo responder agora. Envie sua pergunta por “Fale conosco” e responderemos por e-mail.' },
    zh: { name: 'LampOff 助手', ai: 'AI · 即时回答', team: '我们通常当天回复', open: '联系我们', close: '关闭', reset: '新对话',
      hi: '你好！我是 LampOff 的 AI 助手。关于应用、Rider、配接或文件导入的问题都可以问我，我会立即回答。',
      hiForm: '你好！请写下关于应用、Rider 或舞台的问题，我们会通过电子邮件回复。',
      chips: ['应用免费吗？', '如何导出到 grandMA3？', '能打开 SketchUp 模型吗？', '桌面版什么时候推出？'],
      ask: '输入你的问题…', send: '发送', typing: '正在输入', human: '写信给我们', mail: '邮件',
      legal: '回答由 AI 生成，可能有误。你的消息会发送到位于美国的 AI 服务以生成回答；发送即表示你同意。请勿填写个人信息。', priv: '隐私',
      fIntro: '留下消息，我们会从 info@ 通过电子邮件回复。', fMsg: '你的消息', fMail: '你的电子邮件',
      fOk: '我已阅读<a href="{p}" target="_blank" rel="noopener">隐私政策</a>，并明确同意我的消息通过 FormSubmit 传输到位于美国的服务器。',
      sent: '谢谢！我们已收到你的消息，会通过电子邮件回复。', fail: '发送失败。请重试或写信至 info@lampofflighting.com。',
      busy: '现在有点忙，请稍后再试，或使用“写信给我们”。', down: '暂时无法回答。请通过“写信给我们”发送问题，我们会邮件回复。' },
    ja: { name: 'LampOff アシスタント', ai: 'AI · すぐに回答', team: '通常は当日中に返信します', open: 'お問い合わせ', close: '閉じる', reset: '新しいチャット',
      hi: 'こんにちは！LampOff の AI アシスタントです。アプリ、ライダー、パッチ、ファイルの読み込みについて何でも聞いてください。すぐにお答えします。',
      hiForm: 'こんにちは！アプリ、ライダー、ステージについてのご質問をお書きください。メールでお返事します。',
      chips: ['アプリは無料？', 'grandMA3 への書き出し方は？', 'SketchUp のモデルを開ける？', 'デスクトップ版はいつ？'],
      ask: '質問を入力…', send: '送信', typing: '入力中', human: 'メッセージを送る', mail: 'メール',
      legal: '回答は AI によるもので、誤りを含む場合があります。回答の生成のためメッセージは米国の AI サービスに送信されます。送信することで同意したものとみなされます。個人情報は入力しないでください。', priv: 'プライバシー',
      fIntro: 'メッセージを残してください。info@ からメールでお返事します。', fMsg: 'メッセージ', fMail: 'メールアドレス',
      fOk: '<a href="{p}" target="_blank" rel="noopener">プライバシーポリシー</a>を読み、メッセージが FormSubmit を通じて米国のサーバーへ転送されることに明示的に同意します。',
      sent: 'ありがとうございます！メッセージを受け取りました。メールでお返事します。', fail: '送信できませんでした。もう一度お試しいただくか、info@lampofflighting.com までご連絡ください。',
      busy: '只今混み合っています。少し後でもう一度お試しいただくか、「メッセージを送る」をご利用ください。', down: '現在お答えできません。「メッセージを送る」からご質問をお送りください。メールでお返事します。' },
    ru: { name: 'Ассистент LampOff', ai: 'ИИ · мгновенные ответы', team: 'Обычно отвечаем в тот же день', open: 'Напишите нам', close: 'Закрыть', reset: 'Новый чат',
      hi: 'Привет! Я ИИ-ассистент LampOff. Спрашивайте о приложении, райдерах, патче или импорте файлов — отвечу сразу.',
      hiForm: 'Привет! Напишите вопрос о приложении, райдерах или вашей сцене, и мы ответим по электронной почте.',
      chips: ['Приложение бесплатное?', 'Как экспортировать в grandMA3?', 'Можно открыть модель SketchUp?', 'Когда выйдет версия для ПК?'],
      ask: 'Ваш вопрос…', send: 'Отправить', typing: 'Печатает', human: 'Напишите нам', mail: 'Почта',
      legal: 'Ответы даёт ИИ, в них возможны ошибки. Для ответа сообщение передаётся ИИ-сервису в США; отправляя его, вы соглашаетесь на это. Не указывайте личные данные. ', priv: 'Конфиденциальность',
      fIntro: 'Оставьте сообщение, и мы ответим по почте с адреса info@.', fMsg: 'Ваше сообщение', fMail: 'Ваш e-mail',
      fOk: 'Я прочитал(а) <a href="{p}" target="_blank" rel="noopener">политику конфиденциальности</a> и явно соглашаюсь на передачу моего сообщения на серверы в США через FormSubmit.',
      sent: 'Спасибо! Сообщение получено, мы ответим по электронной почте.', fail: 'Не удалось отправить. Попробуйте ещё раз или напишите на info@lampofflighting.com.',
      busy: 'Сейчас много запросов. Попробуйте чуть позже или воспользуйтесь «Напишите нам».', down: 'Сейчас не могу ответить. Отправьте вопрос через «Напишите нам», и мы ответим по почте.' },
    fa: { name: 'دستیار LampOff', ai: 'هوش مصنوعی · پاسخ فوری', team: 'معمولاً همان روز پاسخ می‌دهیم', open: 'به ما پیام دهید', close: 'بستن', reset: 'گفتگوی تازه',
      hi: 'سلام! من دستیار هوش مصنوعی LampOff هستم. هر سؤالی درباره برنامه، رایدر، پچ یا وارد کردن فایل دارید بپرسید، فوراً پاسخ می‌دهم.',
      hiForm: 'سلام! سؤالتان را درباره برنامه، رایدر یا صحنه بنویسید تا با ایمیل پاسخ دهیم.',
      chips: ['برنامه رایگان است؟', 'چطور به grandMA3 خروجی بگیرم؟', 'می‌توانم مدل SketchUp را باز کنم؟', 'نسخه دسکتاپ کی می‌آید؟'],
      ask: 'سؤالتان را بنویسید…', send: 'ارسال', typing: 'در حال نوشتن', human: 'به ما پیام دهید', mail: 'ایمیل',
      legal: 'پاسخ‌ها را هوش مصنوعی می‌دهد و ممکن است خطا داشته باشد. پیام شما برای تولید پاسخ به یک سرویس هوش مصنوعی در آمریکا فرستاده می‌شود؛ با ارسال آن موافقت می‌کنید. اطلاعات شخصی ننویسید. ', priv: 'حریم خصوصی',
      fIntro: 'پیام بگذارید تا از info@ با ایمیل پاسخ دهیم.', fMsg: 'پیام شما', fMail: 'ایمیل شما',
      fOk: '<a href="{p}" target="_blank" rel="noopener">سیاست حفظ حریم خصوصی</a> را خواندم و صراحتاً با انتقال پیامم از طریق FormSubmit به سرورهایی در آمریکا موافقم.',
      sent: 'ممنون! پیامتان به ما رسید و با ایمیل پاسخ می‌دهیم.', fail: 'ارسال نشد. دوباره تلاش کنید یا به info@lampofflighting.com بنویسید.',
      busy: 'الان سرم شلوغ است. لطفاً کمی بعد دوباره امتحان کنید یا از «به ما پیام دهید» استفاده کنید.', down: 'الان نمی‌توانم پاسخ دهم. سؤالتان را با «به ما پیام دهید» بفرستید تا با ایمیل پاسخ دهیم.' },
    ar: { name: 'مساعد LampOff', ai: 'ذكاء اصطناعي · إجابات فورية', team: 'نرد عادةً في اليوم نفسه', open: 'راسلنا', close: 'إغلاق', reset: 'محادثة جديدة',
      hi: 'مرحباً! أنا المساعد الذكي لـ LampOff. اسألني عن التطبيق أو الرايدر أو الباتش أو استيراد الملفات وسأجيبك فوراً.',
      hiForm: 'مرحباً! اكتب سؤالك عن التطبيق أو الرايدر أو مسرحك وسنرد عليك بالبريد الإلكتروني.',
      chips: ['هل التطبيق مجاني؟', 'كيف أصدّر إلى grandMA3؟', 'هل يمكنني فتح نموذج SketchUp؟', 'متى تصدر نسخة الحاسوب؟'],
      ask: 'اكتب سؤالك…', send: 'إرسال', typing: 'يكتب', human: 'راسلنا', mail: 'البريد',
      legal: 'الإجابات من الذكاء الاصطناعي وقد تحتوي على أخطاء. تُرسل رسالتك إلى خدمة ذكاء اصطناعي في الولايات المتحدة لإنشاء الرد؛ وبإرسالها توافق على ذلك. لا تكتب بيانات شخصية. ', priv: 'الخصوصية',
      fIntro: 'اترك رسالة وسنرد عليك بالبريد من info@.', fMsg: 'رسالتك', fMail: 'بريدك الإلكتروني',
      fOk: 'قرأت <a href="{p}" target="_blank" rel="noopener">سياسة الخصوصية</a> وأوافق صراحةً على نقل رسالتي إلى خوادم في الولايات المتحدة عبر FormSubmit.',
      sent: 'شكراً! وصلتنا رسالتك وسنرد عليك بالبريد الإلكتروني.', fail: 'تعذّر الإرسال. حاول مرة أخرى أو راسلنا على info@lampofflighting.com.',
      busy: 'لدي ضغط الآن. هل يمكنك المحاولة بعد قليل؟ يمكنك أيضاً استخدام «راسلنا».', down: 'لا أستطيع الرد الآن. أرسل سؤالك عبر «راسلنا» وسنرد بالبريد.' }
  };

  var lang = (document.documentElement.lang || 'tr').slice(0, 2).toLowerCase();
  if (!L[lang]) lang = 'en';
  var t = L[lang];
  var me = document.currentScript && document.currentScript.src;
  var root = me ? me.replace(/assets\/sohbet\.js.*$/, '') : '/';
  var privHref = root + (lang === 'tr' ? 'gizlilik.html' : lang + '/privacy.html') + '#sohbet';
  var ai = !!API;

  var LOGO = root + 'assets/logo-96.png';
  var css =
    '#lo-chat{position:fixed;right:22px;bottom:22px;z-index:9999;font-family:var(--body,"Barlow",system-ui,sans-serif);color:#F2F2EE;--am:#F29A1F;--am2:#FFB547;line-height:1.45}' +
    '#lo-chat *{box-sizing:border-box}[dir=rtl] #lo-chat{right:auto;left:22px}' +
    '#lo-chat .lc-b{position:relative;width:62px;height:62px;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 35% 30%,#FFC163,#F29A1F 55%,#D9780A);color:#14100a;display:grid;place-items:center;box-shadow:0 10px 30px rgba(242,154,31,.35),0 4px 12px rgba(0,0,0,.5);animation:lcP 2.8s ease-out infinite;transition:transform .25s cubic-bezier(.3,1.4,.5,1)}' +
    '#lo-chat .lc-b:hover{transform:scale(1.08)}#lo-chat .lc-b svg{width:28px;height:28px;transition:transform .3s,opacity .2s}' +
    '#lo-chat .lc-b .x{position:absolute;opacity:0;transform:rotate(-90deg)}#lo-chat.on .lc-b .c{opacity:0;transform:rotate(90deg)}#lo-chat.on .lc-b .x{opacity:1;transform:none}#lo-chat.on .lc-b{animation:none}' +
    '@keyframes lcP{0%{box-shadow:0 10px 30px rgba(242,154,31,.35),0 0 0 0 rgba(242,154,31,.5)}70%{box-shadow:0 10px 30px rgba(242,154,31,.35),0 0 0 18px rgba(242,154,31,0)}100%{box-shadow:0 10px 30px rgba(242,154,31,.35),0 0 0 0 rgba(242,154,31,0)}}' +
    '#lo-chat .lc-tip{position:absolute;right:74px;bottom:16px;white-space:nowrap;background:#141619;color:#F2F2EE;border:1px solid #2a2d33;padding:7px 12px;border-radius:10px;font-size:14px;pointer-events:none;opacity:0;transform:translateX(6px);transition:.25s}' +
    '[dir=rtl] #lo-chat .lc-tip{right:auto;left:74px}#lo-chat:not(.on) .lc-b:hover~.lc-tip,#lo-chat.hint:not(.on) .lc-tip{opacity:1;transform:none}' +
    '#lo-chat .lc-p{position:absolute;right:0;bottom:80px;width:min(390px,calc(100vw - 28px));height:min(620px,calc(100vh - 116px));display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(18,19,23,.97),rgba(10,11,13,.98));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.08);border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.7);overflow:hidden;opacity:0;visibility:hidden;transform:translateY(14px) scale(.96);transform-origin:bottom right;transition:opacity .22s,transform .3s cubic-bezier(.2,1.2,.4,1),visibility 0s .3s}' +
    '[dir=rtl] #lo-chat .lc-p{right:auto;left:0;transform-origin:bottom left}' +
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
    '[dir=rtl] #lo-chat .m.a{border-radius:18px 6px 18px 18px}[dir=rtl] #lo-chat .m.u{border-radius:6px 18px 18px 18px}' +
    '#lo-chat .m.a:before{content:"";position:absolute;inset-inline-start:-34px;top:0;width:26px;height:26px;border-radius:8px;background:url(' + LOGO + ') center/cover;box-shadow:0 0 0 1.5px rgba(242,154,31,.3)}' +
    '#lo-chat .m.u{background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;font-weight:500;border-radius:18px 6px 18px 18px;align-self:flex-end;box-shadow:0 6px 18px rgba(242,154,31,.18)}' +
    '#lo-chat .m.a a{color:var(--am2);text-decoration:underline;text-underline-offset:2px}' +
    '#lo-chat .m.t{display:flex;gap:5px;padding:14px 16px}#lo-chat .m.t i{width:7px;height:7px;border-radius:50%;background:#8b9098;animation:lcBo 1.2s infinite ease-in-out}#lo-chat .m.t i:nth-child(2){animation-delay:.15s}#lo-chat .m.t i:nth-child(3){animation-delay:.3s}' +
    '@keyframes lcBo{0%,60%,100%{transform:none;opacity:.5}30%{transform:translateY(-5px);opacity:1;background:#F29A1F}}' +
    '#lo-chat .chips{display:flex;flex-wrap:wrap;gap:7px;margin-inline-start:34px;animation:lcIn .45s .1s both}#lo-chat .chips button{background:rgba(242,154,31,.06);border:1px solid rgba(242,154,31,.28);color:#F5D9AE;border-radius:999px;padding:8px 13px;font:inherit;font-size:13px;cursor:pointer;transition:.2s}#lo-chat .chips button:hover{background:rgba(242,154,31,.16);border-color:var(--am);color:#fff}' +
    '#lo-chat .lc-f{display:flex;align-items:flex-end;gap:6px;margin:6px 12px 10px;padding:5px;padding-inline-start:14px;background:#08090b;border:1px solid rgba(255,255,255,.09);border-radius:16px;transition:.2s}' +
    '#lo-chat .lc-f:focus-within{border-color:rgba(242,154,31,.7);box-shadow:0 0 0 4px rgba(242,154,31,.12)}' +
    '#lo-chat .lc-f textarea{flex:1;display:block;resize:none;height:40px;min-height:40px;max-height:120px;line-height:20px;background:none;color:#F2F2EE;border:0;outline:0;padding:10px 0;font:inherit;font-size:16px}#lo-chat .lc-f textarea::placeholder{color:#6f747b}' +
    '#lo-chat .lc-f button{flex:none;width:40px;height:40px;border-radius:12px;border:0;background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;cursor:pointer;display:grid;place-items:center;transition:.2s}#lo-chat .lc-f button:disabled{opacity:.45}#lo-chat .lc-f svg{width:19px;height:19px}[dir=rtl] #lo-chat .lc-f svg{transform:scaleX(-1)}' +
    '#lo-chat .lc-q{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;padding:0 12px 4px}#lo-chat .lc-q a,#lo-chat .lc-q button{display:flex;align-items:center;gap:5px;padding:6px 10px;border:0;border-radius:999px;color:#a7acb3;text-decoration:none;background:none;font:inherit;font-size:12.5px;cursor:pointer;transition:.2s}#lo-chat .lc-q a:hover,#lo-chat .lc-q button:hover{background:rgba(255,255,255,.05);color:#fff}#lo-chat .lc-q svg{width:14px;height:14px}' +
    '#lo-chat .lc-legal{font-size:11px;color:#6a6f76;padding:0 16px 12px;line-height:1.35;text-align:center}#lo-chat .lc-legal a{color:#8b9098}' +
    '#lo-chat .lc-mail{display:grid;gap:8px;margin-inline-start:34px;background:#16181c;border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:12px;animation:lcIn .35s both}' +
    '#lo-chat .lc-mail div{font-size:13.5px}#lo-chat .lc-mail input[type=email],#lo-chat .lc-mail textarea{width:100%;background:#08090b;color:#F2F2EE;border:1px solid rgba(255,255,255,.09);border-radius:11px;padding:9px 11px;font:inherit;font-size:16px}#lo-chat .lc-mail textarea{resize:vertical;min-height:80px}' +
    '#lo-chat .lc-mail input:focus,#lo-chat .lc-mail textarea:focus{outline:0;border-color:var(--am)}' +
    '#lo-chat .lc-mail label{display:flex;gap:8px;font-size:12px;color:#9aa0a8;line-height:1.4}#lo-chat .lc-mail label input{margin-top:2px;accent-color:#F29A1F}#lo-chat .lc-mail label a{color:var(--am2)}' +
    '#lo-chat .lc-mail button{background:linear-gradient(135deg,#FFB547,#F29A1F);color:#16110a;border:0;border-radius:11px;padding:10px;font:inherit;font-weight:700;cursor:pointer}#lo-chat .lc-mail button:disabled{opacity:.6}#lo-chat .lc-hp{position:absolute;left:-9999px}' +
    '#lo-chat.form .lc-f,#lo-chat.form .lc-legal,#lo-chat.form #lc-human{display:none}' +
    '@media (max-width:600px){#lo-chat{right:14px;bottom:14px}[dir=rtl] #lo-chat{left:14px}#lo-chat .lc-b{width:56px;height:56px}#lo-chat .lc-p{bottom:70px}}' +
    '@media print{#lo-chat{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#lo-chat .lc-b,#lo-chat .m,#lo-chat .chips,#lo-chat .m.t i{animation:none}#lo-chat .lc-p{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(d, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I_MAIL = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>';

  var w = document.createElement('div'); w.id = 'lo-chat'; if (!ai) w.className = 'form';
  w.innerHTML =
    '<div class="lc-p" role="dialog" aria-label="' + esc(ai ? t.name : t.open) + '" id="lc-panel">' +
      '<div class="lc-h"><span class="lc-av"><img src="' + LOGO + '" alt="" width="42" height="42"></span><span class="lc-ti"><b>' + esc(ai ? t.name : 'LampOff') + '</b><small>' + esc(ai ? t.ai : t.team) + '</small></span>' +
        '<button type="button" class="lc-r" id="lc-reset" hidden>' + ic('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>') + '<span>' + esc(t.reset) + '</span></button>' +
        '<button type="button" class="lc-x" aria-label="' + esc(t.close) + '">×</button></div>' +
      '<div class="lc-log" id="lc-log" aria-live="polite"></div>' +
      '<form class="lc-f" id="lc-f"><textarea id="lc-q" rows="1" maxlength="1000" placeholder="' + esc(t.ask) + '" aria-label="' + esc(t.ask) + '"></textarea><button type="submit" aria-label="' + esc(t.send) + '">' + ic('<path d="M4 12l16-8-6 16-2.5-6.5z"/>') + '</button></form>' +
      '<div class="lc-q"><button type="button" id="lc-human">' + ic(I_MAIL) + esc(t.human) + '</button>' +
        '<a href="' + DISCORD + '" target="_blank" rel="noopener">' + ic('<path d="M7 7.5c3.3-1.3 6.7-1.3 10 0 1.6 2.6 2.4 5.4 2.2 8.4-1.4 1.1-2.9 1.8-4.4 2.2l-.9-1.6M7 7.5C5.4 10.1 4.6 12.9 4.8 15.9c1.4 1.1 2.9 1.8 4.4 2.2l.9-1.6"/>') + 'Discord</a>' +
        '<a href="' + INSTA + '" target="_blank" rel="noopener">' + ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/>') + 'Instagram</a>' +
        '<a href="mailto:info@lampofflighting.com">' + ic(I_MAIL) + esc(t.mail) + '</a></div>' +
      '<div class="lc-legal">' + esc(t.legal) + '<a href="' + privHref + '" target="_blank" rel="noopener">' + esc(t.priv) + '</a></div>' +
    '</div>' +
    '<button type="button" class="lc-b" aria-expanded="false" aria-controls="lc-panel" aria-label="' + esc(t.open) + '">' +
      ic('<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.1A8 8 0 1 1 20 11.5z"/><circle cx="8.6" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.4" cy="11.5" r="1" fill="currentColor" stroke="none"/>', 'c') +
      ic('<path d="M6 6l12 12M18 6L6 18"/>', 'x') + '</button>' +
    '<span class="lc-tip" aria-hidden="true">' + esc(t.open) + '</span>';
  document.body.appendChild(w);

  var $ = function (id) { return document.getElementById(id); };
  var btn = w.querySelector('.lc-b'), log = $('lc-log'), f = $('lc-f'), q = $('lc-q'), rs = $('lc-reset'), go = f.querySelector('button');
  var hist = [], busy = false, opened = false;

  function bubble(cls, text) { var d = document.createElement('div'); d.className = 'm ' + cls; if (text != null) setText(d, text); log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  // Cevap düz metin olarak yazılır; yalnız https bağlantıları tıklanır olur (HTML işlenmez)
  function setText(el, text) {
    el.textContent = '';
    String(text).split(/(https:\/\/[^\s)<>"']+)/).forEach(function (p, i) {
      if (i % 2) { var u = p.replace(/[.,;:!?]+$/, ''), a = document.createElement('a'); a.href = u; a.textContent = u; a.target = '_blank'; a.rel = 'noopener'; el.appendChild(a); if (u.length < p.length) el.appendChild(document.createTextNode(p.slice(u.length))); }
      else if (p) el.appendChild(document.createTextNode(p));
    });
  }
  function start() {
    log.textContent = ''; hist = []; rs.hidden = true;
    bubble('a', ai ? t.hi : t.hiForm);
    if (ai) {
      var c = document.createElement('div'); c.className = 'chips';
      t.chips.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x; c.appendChild(b); });
      log.appendChild(c);
    } else mailForm(false);
  }
  function tog(on) {
    w.classList.toggle('on', on); w.classList.remove('hint'); btn.setAttribute('aria-expanded', on);
    if (on) { if (!opened) { opened = true; start(); } setTimeout(function () { (ai ? q : log.querySelector('textarea') || btn).focus(); }, 160); }
  }
  btn.addEventListener('click', function () { tog(!w.classList.contains('on')); });
  w.querySelector('.lc-x').addEventListener('click', function () { tog(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && w.classList.contains('on')) { tog(false); btn.focus(); } });
  rs.addEventListener('click', function () { if (busy) return; start(); q.value = ''; q.focus(); });
  try { if (!sessionStorage.getItem('lcHint')) { sessionStorage.setItem('lcHint', '1'); setTimeout(function () { w.classList.add('hint'); setTimeout(function () { w.classList.remove('hint'); }, 4000); }, 5000); } } catch (e) {}

  // ---- Yapay zeka sohbeti ----
  function ask(text) {
    text = String(text || '').trim(); if (!text || busy) return;
    var ch = log.querySelector('.chips'); if (ch) ch.remove();
    busy = true; go.disabled = true; q.value = ''; rs.hidden = false;
    bubble('u', text); hist.push({ role: 'user', content: text.slice(0, 1000) });
    var out = bubble('a t'); out.innerHTML = '<i></i><i></i><i></i>'; out.setAttribute('aria-label', t.typing);
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: lang, page: location.pathname, messages: hist.slice(-10) }) })
      .then(function (r) { if (r.status === 429) throw { busy: 1 }; if (!r.ok) throw {}; return r.json(); })
      .then(function (d) {
        var a = d && typeof d.reply === 'string' && d.reply.trim(); if (!a) throw {};
        out.className = 'm a'; out.removeAttribute('aria-label'); setText(out, a); hist.push({ role: 'assistant', content: a });
      })
      .catch(function (e) { out.className = 'm a'; out.removeAttribute('aria-label'); setText(out, e && e.busy ? t.busy : t.down); hist.pop(); })
      .then(function () { busy = false; go.disabled = false; log.scrollTop = log.scrollHeight; });
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); ask(q.value); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(q.value); } });
  q.addEventListener('input', function () { q.style.height = '40px'; q.style.height = Math.min(q.scrollHeight, 120) + 'px'; });
  log.addEventListener('click', function (e) { if (e.target.matches('.chips button')) ask(e.target.textContent); });

  // ---- "Bize yaz" mesaj formu (FormSubmit → info@) ----
  $('lc-human').addEventListener('click', function () { if (!log.querySelector('.lc-mail')) { rs.hidden = false; mailForm(true); } });
  function mailForm(focus) {
    var d = document.createElement('form'), t0 = Date.now(); d.className = 'lc-mail'; d.noValidate = true;
    d.innerHTML = (ai ? '<div>' + esc(t.fIntro) + '</div>' : '') +
      '<input type="text" name="_honey" class="lc-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<textarea name="mesaj" required minlength="5" maxlength="2000" rows="3" placeholder="' + esc(t.fMsg) + '" aria-label="' + esc(t.fMsg) + '"></textarea>' +
      '<input type="email" name="email" required maxlength="120" autocomplete="email" placeholder="' + esc(t.fMail) + '" aria-label="' + esc(t.fMail) + '">' +
      '<label><input type="checkbox" name="kvkk_rizasi" value="evet" required><span>' + t.fOk.replace('{p}', privHref) + '</span></label>' +
      '<button type="submit">' + esc(t.send) + '</button>';
    d.addEventListener('submit', function (e) {
      e.preventDefault(); if (!d.reportValidity()) return;
      var b = d.querySelector('button[type=submit]');
      var ok = function () { d.replaceWith(Object.assign(document.createElement('div'), { className: 'm a', textContent: t.sent })); };
      // Bot: gizli alan dolu ya da 4 sn'den kısa sürede gönderim → sessizce başarılı göster
      if (d._honey.value || Date.now() - t0 < 4000) { ok(); return; }
      b.disabled = true;
      var chat = hist.length ? hist.map(function (m) { return (m.role === 'user' ? 'Ziyaretçi: ' : 'Asistan: ') + m.content; }).join('\n\n') : '';
      fetch(FORM, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: 'LampOff sohbet mesajı (' + lang + ')', _template: 'table', _captcha: 'false', _replyto: d.email.value,
          mesaj: d.mesaj.value, email: d.email.value, sayfa: location.href, dil: lang, kvkk_rizasi: 'evet', asistan_sohbeti: chat.slice(0, 4000) }) })
        .then(function (r) { return r.json(); })
        .then(function (r) { if (r && (r.success === true || r.success === 'true')) ok(); else throw 0; })
        .catch(function () { b.disabled = false; var m = d.querySelector('.lc-err') || d.appendChild(Object.assign(document.createElement('div'), { className: 'lc-err' })); m.style.color = '#FF5D8F'; m.textContent = t.fail; });
    });
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    if (focus) d.querySelector('textarea').focus();
  }
})();
