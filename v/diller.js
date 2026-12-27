// Salt-okunur plan sayfasının yazıları, 11 dil. Terimler uygulamadaki çevirilerle aynıdır.
window.LV_ADLAR = { tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", es: "Español", pt: "Português", zh: "中文", ja: "日本語", ru: "Русский", fa: "فارسی", ar: "العربية" };
// Fixture tipleri (uygulamadaki sıra): wash, spot, beam, hazer, profile, follow, projector, console. Diğerleri her dilde aynı.
window.LV_TIPLER = {
  sabit: { par: "LED PAR", bar: "LED Bar", strobe: "Strobe", fresnel: "Fresnel", pc: "PC", par64: "PAR 64", blinder: "Blinder" },
  tr: { wash: "Hareketli Wash", spot: "Hareketli Spot", beam: "Hareketli Beam", hazer: "Hazer / Sis", profile: "Profil", follow: "Takip spotu", projector: "Projeksiyon", console: "Işık masası" },
  en: { wash: "Moving Wash", spot: "Moving Spot", beam: "Moving Beam", hazer: "Hazer / Fog", profile: "Profile", follow: "Followspot", projector: "Projector", console: "Lighting console" },
  de: { wash: "Moving Head Wash", spot: "Moving Head Spot", beam: "Moving Head Beam", hazer: "Hazer / Nebel", profile: "Profilscheinwerfer", follow: "Verfolger", projector: "Projektor", console: "Lichtstellpult" },
  fr: { wash: "Lyre Wash", spot: "Lyre Spot", beam: "Lyre Beam", hazer: "Hazer / Fumée", profile: "Découpe", follow: "Poursuite", projector: "Vidéoprojecteur", console: "Console lumière" },
  es: { wash: "Cabeza móvil Wash", spot: "Cabeza móvil Spot", beam: "Cabeza móvil Beam", hazer: "Hazer / Humo", profile: "Recorte", follow: "Cañón de seguimiento", projector: "Proyector", console: "Mesa de iluminación" },
  pt: { wash: "Moving head Wash", spot: "Moving head Spot", beam: "Moving head Beam", hazer: "Hazer / Fumo", profile: "Recorte", follow: "Canhão seguidor", projector: "Projetor", console: "Mesa de iluminação" },
  zh: { wash: "电脑灯 Wash", spot: "电脑灯 Spot", beam: "电脑灯 Beam", hazer: "Hazer / 烟机", profile: "成像灯", follow: "追光灯", projector: "投影机", console: "灯光控台" },
  ja: { wash: "ムービング Wash", spot: "ムービング Spot", beam: "ムービング Beam", hazer: "Hazer / スモーク", profile: "エリプソ", follow: "ピンスポット", projector: "プロジェクター", console: "照明卓" },
  ru: { wash: "Голова Wash", spot: "Голова Spot", beam: "Голова Beam", hazer: "Hazer / Дым", profile: "Профильный", follow: "Пушка", projector: "Проектор", console: "Световой пульт" },
  fa: { wash: "موینگ هد Wash", spot: "موینگ هد Spot", beam: "موینگ هد Beam", hazer: "Hazer / مه", profile: "پروفایل", follow: "فالو اسپات", projector: "پروژکتور ویدیو", console: "میز نور" },
  ar: { wash: "موفينج هيد Wash", spot: "موفينج هيد Spot", beam: "موفينج هيد Beam", hazer: "Hazer / ضباب", profile: "بروفايل", follow: "فولو سبوت", projector: "جهاز عرض", console: "طاولة الإضاءة" }
};
window.LV_DIL = {
  tr: {
    ro: "Salt-okunur", plan: "Plan", focus: "Focus listesi", patch: "Patch listesi", dl: ".loff indir", lang: "Dil", load: "Plan açılıyor…",
    foot: "Plan linkin içindedir, hiçbir sunucuya gönderilmez. Paylaşıldığı andaki hâlini gösterir. 3D görünüm için .loff dosyasını indirip LampOff uygulamasında aç. Linki alan herkes notları, plandaki yazıları ve grup adlarını da görebilir.",
    bad: "Bu link açılamadı", badT: "Link eksik kopyalanmış olabilir. Paylaşan kişiden linki yeniden iste.",
    old: "Tarayıcın bu linki açamıyor", oldT: "Tarayıcını güncelle (Chrome 103, Safari 16.4 veya Firefox 113 ve üzeri) ve linki yeniden aç.",
    none: "Bu adreste plan yok", noneT: "LampOff’tan paylaşılan planlar burada açılır. Sana gelen linkin tamamını aç.",
    ch: "Ch", model: "Fixture", purp: "Amaç", gel: "Filtre", gobo: "Gobo", note: "Not", mode: "Mod", addr: "Adres", chn: "Ch sayısı", uni: "Universe",
    floor: "Zemin", noaddr: "Adres yok", front: "Sahne önü", total: "Toplam", empty: "Planda fixture yok", shared: "Paylaşım: {}",
    zi: "Yakınlaştır", zo: "Uzaklaştır", zf: "Sığdır", n: { other: "{} fixture" }
  },
  en: {
    ro: "Read-only", plan: "Plot", focus: "Focus list", patch: "Patch list", dl: "Download .loff", lang: "Language", load: "Opening the plot…",
    foot: "The plot is inside the link and is not sent to any server. It shows the plot as it was when shared. For 3D, download the .loff file and open it in the LampOff app. Anyone with the link can also see the notes, the text on the plot and the group names.",
    bad: "This link couldn’t be opened", badT: "The link may have been copied incompletely. Ask the sender to share it again.",
    old: "Your browser can’t open this link", oldT: "Update your browser (Chrome 103, Safari 16.4, Firefox 113 or later) and open the link again.",
    none: "There is no plot at this address", noneT: "Plots shared from LampOff open here. Open the complete link you received.",
    ch: "Ch", model: "Fixture", purp: "Purpose", gel: "Filter", gobo: "Gobo", note: "Note", mode: "Mode", addr: "Address", chn: "Ch count", uni: "Universe",
    floor: "Floor", noaddr: "No address", front: "Downstage edge", total: "Total", empty: "No fixtures on this plot", shared: "Shared {}",
    zi: "Zoom in", zo: "Zoom out", zf: "Fit", n: { one: "{} fixture", other: "{} fixtures" }
  },
  de: {
    ro: "Nur lesen", plan: "Plan", focus: "Focus-Liste", patch: "Patchliste", dl: ".loff laden", lang: "Sprache", load: "Plan wird geöffnet…",
    foot: "Der Plan steckt im Link und wird an keinen Server gesendet. Er zeigt den Stand beim Teilen. Für 3D die .loff-Datei herunterladen und in der LampOff-App öffnen. Wer den Link hat, kann auch Notizen, Texte im Plan und Gruppennamen sehen.",
    bad: "Dieser Link lässt sich nicht öffnen", badT: "Der Link wurde vielleicht unvollständig kopiert. Lass ihn dir noch einmal schicken.",
    old: "Dein Browser kann diesen Link nicht öffnen", oldT: "Aktualisiere den Browser (ab Chrome 103, Safari 16.4 oder Firefox 113) und öffne den Link noch einmal.",
    none: "Unter dieser Adresse gibt es keinen Plan", noneT: "Hier öffnen sich Pläne, die aus LampOff geteilt wurden. Öffne den vollständigen Link, den du bekommen hast.",
    ch: "Ch", model: "Fixture", purp: "Zweck", gel: "Farbfilter", gobo: "Gobo", note: "Notiz", mode: "Modus", addr: "Adresse", chn: "Ch-Anzahl", uni: "Universe",
    floor: "Boden", noaddr: "Keine Adresse", front: "Bühnenvorderkante", total: "Gesamt", empty: "Keine Fixtures im Plan", shared: "Geteilt am {}",
    zi: "Vergrößern", zo: "Verkleinern", zf: "Einpassen", n: { one: "{} Fixture", other: "{} Fixtures" }
  },
  fr: {
    ro: "Lecture seule", plan: "Plan", focus: "Liste de focus", patch: "Liste de patch", dl: "Télécharger .loff", lang: "Langue", load: "Ouverture du plan…",
    foot: "Le plan est dans le lien et n’est envoyé à aucun serveur. Il montre l’état au moment du partage. Pour la 3D, télécharge le fichier .loff et ouvre-le dans l’appli LampOff. Toute personne qui a le lien peut aussi voir les notes, les textes du plan et les noms des groupes.",
    bad: "Impossible d’ouvrir ce lien", badT: "Le lien a peut-être été copié en partie. Demande à la personne de te le renvoyer.",
    old: "Ton navigateur ne peut pas ouvrir ce lien", oldT: "Mets ton navigateur à jour (Chrome 103, Safari 16.4, Firefox 113 ou plus récent), puis rouvre le lien.",
    none: "Aucun plan à cette adresse", noneT: "Les plans partagés depuis LampOff s’ouvrent ici. Ouvre le lien complet que tu as reçu.",
    ch: "Ch", model: "Fixture", purp: "Usage", gel: "Gélatine", gobo: "Gobo", note: "Note", mode: "Mode", addr: "Adresse", chn: "Nombre de Ch", uni: "Universe",
    floor: "Sol", noaddr: "Sans adresse", front: "Nez de scène", total: "Total", empty: "Aucun fixture sur ce plan", shared: "Partagé le {}",
    zi: "Zoom avant", zo: "Zoom arrière", zf: "Ajuster", n: { one: "{} fixture", other: "{} fixtures" }
  },
  es: {
    ro: "Solo lectura", plan: "Plano", focus: "Lista de focus", patch: "Lista de patch", dl: "Descargar .loff", lang: "Idioma", load: "Abriendo el plano…",
    foot: "El plano va dentro del enlace y no se envía a ningún servidor. Muestra cómo estaba al compartirlo. Para el 3D, descarga el archivo .loff y ábrelo en la app LampOff. Quien tenga el enlace también puede ver las notas, los textos del plano y los nombres de los grupos.",
    bad: "No se pudo abrir este enlace", badT: "Puede que el enlace se haya copiado incompleto. Pide que te lo envíen otra vez.",
    old: "Tu navegador no puede abrir este enlace", oldT: "Actualiza el navegador (Chrome 103, Safari 16.4, Firefox 113 o posterior) y vuelve a abrir el enlace.",
    none: "No hay ningún plano en esta dirección", noneT: "Aquí se abren los planos compartidos desde LampOff. Abre el enlace completo que recibiste.",
    ch: "Ch", model: "Fixture", purp: "Uso", gel: "Filtro", gobo: "Gobo", note: "Nota", mode: "Modo", addr: "Dirección", chn: "N.º de Ch", uni: "Universe",
    floor: "Suelo", noaddr: "Sin dirección", front: "Proscenio", total: "Total", empty: "No hay fixtures en el plano", shared: "Compartido el {}",
    zi: "Acercar", zo: "Alejar", zf: "Ajustar", n: { one: "{} fixture", other: "{} fixtures" }
  },
  pt: {
    ro: "Só leitura", plan: "Planta", focus: "Lista de focus", patch: "Lista de patch", dl: "Transferir .loff", lang: "Idioma", load: "A abrir a planta…",
    foot: "A planta vai dentro do link e não é enviada para nenhum servidor. Mostra como estava quando foi partilhada. Para o 3D, transfere o ficheiro .loff e abre-o na app LampOff. Quem tiver o link também pode ver as notas, os textos da planta e os nomes dos grupos.",
    bad: "Não foi possível abrir este link", badT: "O link pode ter sido copiado incompleto. Pede que to enviem outra vez.",
    old: "O teu navegador não consegue abrir este link", oldT: "Atualiza o navegador (Chrome 103, Safari 16.4, Firefox 113 ou mais recente) e volta a abrir o link.",
    none: "Não há nenhuma planta neste endereço", noneT: "As plantas partilhadas a partir do LampOff abrem aqui. Abre o link completo que recebeste.",
    ch: "Ch", model: "Fixture", purp: "Finalidade", gel: "Gelatina", gobo: "Gobo", note: "Nota", mode: "Modo", addr: "Endereço", chn: "N.º de Ch", uni: "Universe",
    floor: "Piso", noaddr: "Sem endereço", front: "Boca de cena", total: "Total", empty: "Não há fixtures na planta", shared: "Partilhado em {}",
    zi: "Aproximar", zo: "Afastar", zf: "Ajustar", n: { one: "{} fixture", other: "{} fixtures" }
  },
  zh: {
    ro: "只读", plan: "平面图", focus: "Focus 列表", patch: "配接表", dl: "下载 .loff", lang: "语言", load: "正在打开平面图…",
    foot: "平面图数据就在链接内，不会发送到任何服务器。显示的是分享时的状态。如需查看 3D，请下载 .loff 文件并在 LampOff 应用中打开。任何拿到链接的人也能看到备注、平面图上的文字和分组名称。",
    bad: "无法打开此链接", badT: "链接可能没有复制完整。请让对方重新分享。",
    old: "你的浏览器无法打开此链接", oldT: "请更新浏览器（Chrome 103、Safari 16.4、Firefox 113 或更高版本），然后重新打开链接。",
    none: "此地址没有平面图", noneT: "从 LampOff 分享的平面图会在这里打开。请打开你收到的完整链接。",
    ch: "Ch", model: "灯具", purp: "用途", gel: "色纸", gobo: "Gobo", note: "备注", mode: "模式", addr: "地址", chn: "Ch 数", uni: "Universe",
    floor: "地面", noaddr: "无地址", front: "台口线", total: "合计", empty: "平面图中没有灯具", shared: "分享于 {}",
    zi: "放大", zo: "缩小", zf: "适合窗口", n: { other: "{} 台灯具" }
  },
  ja: {
    ro: "閲覧専用", plan: "プラン", focus: "Focus リスト", patch: "パッチリスト", dl: ".loff を保存", lang: "言語", load: "プランを開いています…",
    foot: "プランのデータはリンクの中にあり、サーバーには送信されません。共有した時点の内容を表示します。3D で見るには .loff ファイルを保存して LampOff アプリで開いてください。リンクを受け取った人は誰でも、メモ、プラン上の文字、グループ名も見ることができます。",
    bad: "このリンクを開けませんでした", badT: "リンクが途中までしかコピーされていない可能性があります。もう一度共有してもらってください。",
    old: "お使いのブラウザではこのリンクを開けません", oldT: "ブラウザを更新して（Chrome 103、Safari 16.4、Firefox 113 以降）、もう一度リンクを開いてください。",
    none: "このアドレスにプランはありません", noneT: "LampOff から共有されたプランがここで開きます。受け取ったリンク全体を開いてください。",
    ch: "Ch", model: "灯体", purp: "用途", gel: "カラーフィルター", gobo: "Gobo", note: "メモ", mode: "モード", addr: "アドレス", chn: "Ch 数", uni: "Universe",
    floor: "床", noaddr: "アドレスなし", front: "舞台前端", total: "合計", empty: "プランに灯体がありません", shared: "共有日 {}",
    zi: "拡大", zo: "縮小", zf: "全体表示", n: { other: "灯体 {} 台" }
  },
  ru: {
    ro: "Только просмотр", plan: "План", focus: "Focus-лист", patch: "Патч-лист", dl: "Скачать .loff", lang: "Язык", load: "План открывается…",
    foot: "План находится внутри ссылки и никуда не отправляется. Показан таким, каким был в момент отправки. Чтобы посмотреть 3D, скачай файл .loff и открой его в приложении LampOff. Все, у кого есть ссылка, видят также заметки, надписи на плане и названия групп.",
    bad: "Не удалось открыть ссылку", badT: "Возможно, ссылка скопирована не полностью. Попроси прислать её ещё раз.",
    old: "Твой браузер не может открыть эту ссылку", oldT: "Обнови браузер (Chrome 103, Safari 16.4, Firefox 113 или новее) и открой ссылку снова.",
    none: "По этому адресу нет плана", noneT: "Здесь открываются планы, отправленные из LampOff. Открой полученную ссылку целиком.",
    ch: "Ch", model: "Прибор", purp: "Назначение", gel: "Фильтр", gobo: "Gobo", note: "Заметка", mode: "Режим", addr: "Адрес", chn: "Кол-во Ch", uni: "Universe",
    floor: "Пол", noaddr: "Нет адреса", front: "Авансцена", total: "Всего", empty: "На плане нет приборов", shared: "Отправлено {}",
    zi: "Приблизить", zo: "Отдалить", zf: "Вписать", n: { one: "{} прибор", few: "{} прибора", many: "{} приборов", other: "{} прибора" }
  },
  fa: {
    ro: "فقط‌خواندنی", plan: "پلان", focus: "فهرست focus", patch: "فهرست پچ", dl: "دانلود ‎.loff", lang: "زبان", load: "در حال باز کردن پلان…",
    foot: "اطلاعات پلان داخل لینک است و به هیچ سروری فرستاده نمی‌شود. پلان را همان‌طور که هنگام اشتراک‌گذاری بوده نشان می‌دهد. برای نمای سه‌بعدی، فایل ‎.loff را دانلود و در برنامهٔ LampOff باز کن. هر کسی که لینک را داشته باشد، یادداشت‌ها، نوشته‌های روی پلان و نام گروه‌ها را هم می‌بیند.",
    bad: "این لینک باز نشد", badT: "شاید لینک کامل کپی نشده باشد. از فرستنده بخواه دوباره آن را بفرستد.",
    old: "مرورگرت نمی‌تواند این لینک را باز کند", oldT: "مرورگر را به‌روز کن (Chrome 103، Safari 16.4، Firefox 113 یا جدیدتر) و لینک را دوباره باز کن.",
    none: "در این نشانی پلانی نیست", noneT: "پلان‌هایی که از LampOff به اشتراک گذاشته شده‌اند اینجا باز می‌شوند. لینکی را که گرفته‌ای کامل باز کن.",
    ch: "Ch", model: "چراغ", purp: "کاربرد", gel: "فیلتر رنگی", gobo: "Gobo", note: "یادداشت", mode: "حالت", addr: "آدرس", chn: "تعداد Ch", uni: "Universe",
    floor: "کف", noaddr: "بدون آدرس", front: "لبهٔ جلوی صحنه", total: "جمع", empty: "در این پلان چراغی نیست", shared: "اشتراک: {}",
    zi: "بزرگ‌نمایی", zo: "کوچک‌نمایی", zf: "جا دادن", n: { other: "{} چراغ" }
  },
  ar: {
    ro: "للقراءة فقط", plan: "المخطط", focus: "قائمة الـ focus", patch: "قائمة الباتش", dl: "تنزيل ‎.loff", lang: "اللغة", load: "جارٍ فتح المخطط…",
    foot: "بيانات المخطط داخل الرابط ولا تُرسل إلى أي خادم. يظهر المخطط كما كان وقت المشاركة. للعرض ثلاثي الأبعاد نزّل ملف ‎.loff وافتحه في تطبيق LampOff. يمكن لكل من لديه الرابط أن يرى أيضاً الملاحظات والنصوص على المخطط وأسماء المجموعات.",
    bad: "تعذّر فتح هذا الرابط", badT: "ربما نُسخ الرابط ناقصاً. اطلب من المُرسل مشاركته مرة أخرى.",
    old: "متصفحك لا يستطيع فتح هذا الرابط", oldT: "حدّث المتصفح (Chrome 103 أو Safari 16.4 أو Firefox 113 أو أحدث) ثم افتح الرابط من جديد.",
    none: "لا يوجد مخطط في هذا العنوان", noneT: "تُفتح هنا المخططات المشاركة من LampOff. افتح الرابط الكامل الذي وصلك.",
    ch: "Ch", model: "كشاف", purp: "الغرض", gel: "فلتر لوني", gobo: "Gobo", note: "ملاحظة", mode: "الوضع", addr: "العنوان", chn: "عدد Ch", uni: "Universe",
    floor: "الأرضية", noaddr: "بلا عنوان", front: "مقدمة المسرح", total: "المجموع", empty: "لا توجد كشافات في المخطط", shared: "تمت المشاركة {}",
    zi: "تكبير", zo: "تصغير", zf: "ملاءمة", n: { zero: "{} كشاف", one: "كشاف واحد", two: "كشافان", few: "{} كشافات", many: "{} كشافاً", other: "{} كشاف" }
  }
};
