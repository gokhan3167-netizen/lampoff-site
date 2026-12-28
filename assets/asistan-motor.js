/* LampOff Asistanı motoru. Yapay zeka değildir, ağa soru göndermez.
   Cevaplar assets/asistan/<dil>.json içindeki hazır kısa şablonlardır (m); site bölümleri (b) yalnız arama ve bağlantı içindir.
   Emin olmadığı soruda ürün anlatmaz, bilmediğini söyler. Üretim: python3 _araclar/asistan_bilgi.py */
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.LampOffMotor = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SITE = 'https://lampofflighting.com/', DILLER = ['tr', 'en', 'de', 'fr', 'es', 'pt', 'zh', 'ja', 'ru', 'fa', 'ar'];

  /* ---- metin hazırlığı ---- */
  function duz(s) {
    return String(s).replace(/İ/g, 'i').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670]/g, '')
      .replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/[\u200c\u200d\u0640]/g, '').replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[’‘`´]/g, "'").normalize('NFC');
  }
  var CJK = /[\u3040-\u30ff\u3400-\u9fff]/;
  function parca(s) {
    var o = [];
    (duz(s).match(/[\u3040-\u30ff\u3400-\u9fff]+|[\p{L}\p{N}]+/gu) || []).forEach(function (w) {
      if (CJK.test(w)) { if (w.length === 1) o.push(w); for (var i = 0; i < w.length - 1; i++) o.push(w.slice(i, i + 2)); return; }
      w = w.replace(/^(وال|بال|لل|ال)(?=.{3})/, '');
      if (w.length > 1 || /\d/.test(w)) o.push(w.length > 5 ? w.slice(0, 5) : w);
    });
    return o;
  }
  /* Soru kelimeleri: aramada anlam taşımaz */
  var DUR = {}; parca('lampoff app uygulama uygulamasi uygulamada var mi mu ne nedir nasil hangi icin ile ve bir bu su bana olur olarak yapabilir miyim yapilir yapabiliyor muyum edebilir istiyorum lazim gerekiyor zaman nerede neden kim acaba da de '
    + 'the a an is are do does can could i you it my of to in on for with and or what which how where when why who there have has need want please tell about me '
    + 'ist sind kann ich du man wie was welche wo wann warum der die das ein eine mit und oder fur zu im auf mein gibt es habe brauche bitte '
    + 'est ce que je tu puis peut on comment quel quelle quels ou quand pourquoi le la les un une des du et avec pour dans mon ma mes il y sur faire '
    + 'es son puedo puede como que cual donde cuando por el los las una con para en mi hay tiene hacer se '
    + 'sao posso pode qual onde quando porque o os as um uma com para em meu minha tem fazer eu voce '
    + 'можно ли как что какой какие где когда почему и или в на с для мне мой есть это я у '
    + 'آیا چه چطور چگونه کجا کی چرا است هست را در با برای من می از به که این '
    + 'هل ما ماذا کیف این متی لماذا هو هی فی علی مع من الی یمکن یمکننی ان لی هذا').forEach(function (x) { DUR[x] = 1; });
  '什么 怎么 如何 可以 吗 我想 是否 哪些 能不 不能 です ます ですか すか でき きま ます ません どう うや やっ って する には こと とは'.split(' ').forEach(function (x) { DUR[x] = 1; });

  /* Ziyaretçinin yazdığı dil; emin değilse sayfanın dili */
  var IZ = {
    tr: ' ve bir bu ne nasil nedir var mi mu icin hangi kac ucretsiz ucretli merhaba selam ne zaman indir masa isik uygulama tesekkurler nerede ',
    en: ' the is are what how when which can do does for with my free price hello hi thanks where i you will it have there tell ',
    de: ' der die das ist wie was wann kann ich fur mit und kostenlos hallo danke wo ein eine gibt es kostet mein nicht welche ',
    fr: ' le la les est comment quand quel quelle puis je pour avec gratuit bonjour merci ou un une des combien il sur mon ',
    es: ' el los las es como cuando cual puedo para con gratis hola gracias donde un una cuanto cuesta hay mi esta en ',
    pt: ' o os as e como quando qual posso para com gratis gratuito ola obrigado obrigada onde um uma quanto custa tem meu esta em nao voce do da dos no na participar teste quais quem ' };
  function dilBul(s, sayfa) {
    if (/[\u3040-\u30ff]/.test(s)) return 'ja';
    if (/[\u3400-\u9fff]/.test(s)) return sayfa === 'ja' ? 'ja' : 'zh';
    if (/[\u0400-\u04ff]/.test(s)) return 'ru';
    if (/[\u0600-\u06ff]/.test(s)) return /[پچژگکی\u200c]/.test(s) ? 'fa' : /[ةىكيأإ]|ال/.test(s) ? 'ar' : sayfa === 'fa' ? 'fa' : 'ar';
    var w = duz(s).match(/[a-z']+/g) || [], p = {}, k = null, en = 0;
    Object.keys(IZ).forEach(function (d) { p[d] = d === sayfa ? 0.5 : 0; w.forEach(function (x) { if (IZ[d].indexOf(' ' + x + ' ') >= 0) p[d]++; }); });
    if (/[ğşı]/i.test(s)) p.tr += 2; if (/[ß]/.test(s)) p.de += 2; if (/[ñ¿¡]/.test(s)) p.es += 2; if (/[ãõ]/.test(s)) p.pt += 2; if (/[èêœù]/.test(s)) p.fr += 1;
    Object.keys(p).forEach(function (d) { if (p[d] > en) { en = p[d]; k = d; } });
    return en >= 1 && k ? k : sayfa;
  }

  /* ---- konu kelimeleri (11 dil, duz() sonrası biçimiyle) ---- */
  function R(s) { return new RegExp(s, 'u'); }
  var K = {
    kim: R("(sen kim|kimsin|bot mu|robot|yapay zeka|gercek (biri|insan)|who are you|are you (a |an )?(ai|bot|robot|human|real)|wer bist du|bist du (eine? )?(ki|bot)|qui es-tu|tu es (un|une) (ia|robot|bot)|quien eres|eres (una? )?(ia|robot|bot)|quem e voce|voce e (um|uma) (ia|robo|bot)|你是谁|你是.{0,3}(ai|机器人|人工智能)|あなたは(誰|ai)|ai ですか|aiですか|кто ты|кто вы|ты бот|вы бот|تو کی هستی|هوش مصنوعی هستی|من انت|هل انت)"),
    nasilsin: R("nasilsin|naber|how are you|wie geht|ca va|comment vas|que tal|como estas|tudo bem|como vai|你好吗|元気|как дела|حالت چطور|کیف حالک"),
    evet: R("^(evet|olur|tamam|isterim|lutfen|hadi|yes|yeah|yep|sure|ok|okay|please|yes please|ja|gern|gerne|klar|oui|volontiers|d'accord|ja,? gerne?|ja,? bitte|si|claro|vale|sim|quero|好|好的|要|是|是的|可以|はい|お願いします|うん|да|давайте|хочу|конечно|بله|اره|باشه|حتما|نعم|اجل|حسنا|تمام)[\\s!.,。！،🙂👍]*$"),
    hayir: R("^(hayir|yok|gerek yok|istemem|no|nope|no thanks|not now|nein|nein danke|non|non merci|no gracias|nao|nao obrigad\\p{L}*|不|不用|不要|不用了|いいえ|結構です|нет|не надо|نه|نه ممنون|لا|لا شکرا)[\\s!.,。！،🙂]*$"),
    selam: R("^(merhaba|selam|gunaydin|iyi (gunler|aksamlar)|hi|hello|hey|good (morning|evening)|hallo|guten (tag|morgen|abend)|bonjour|salut|bonsoir|hola|buenas|buenos dias|ola|oi|bom dia|boa (tarde|noite)|你好|您好|嗨|こんにちは|こんばんは|はじめまして|привет|здравствуите|добрыи день|سلام|درود|مرحبا|السلام علیکم|اهلا)[\\s!.,。！،]*$"),
    rica: R("^(cok )?(tesekkur|sag ?ol|thank|thx|danke|vielen dank|merci|gracias|obrigad|谢谢|多谢|ありがと|спасибо|ممنون|مرسی|شکرا)"),
    ekip: R("ekibe|ekiple|insanla|temsilci|canli destek|size (nasil )?ulas|iletisim|talk to (a |some)|human|contact (you|the team)|customer support|kontakt|mit (einem|jemand)|contacter|parler a|humain|contactar|hablar con|soporte|falar com|suporte|contato|人工|客服|联系你们|联系团队|联系方式|問い合わせ|サポート|連絡|поддержк|связаться|оператор|پشتیبان|تماس|تیم شما|الدعم|التواصل|اتواصل"),
    gizli: R("gizlilik|kvkk|gdpr|kisisel veri|privacy|personal data|datenschutz|confidentialite|privacidad|privacidade|lgpd|隐私|プライバシ|個人情報|конфиденциальн|персональн|حریم خصوصی|الخصوصیه"),
    urunler: R("hangi urun|urunler|neler var|neler yap(iyor|tin)|products|which apps|produkte|produits|productos|produtos|哪些产品|什么产品|产品有|どんな製品|製品一覧|製品は|製品を|какие продукт|продукты|محصولات|چه محصول|منتجات"),
    fiyat: R("ucret|fiyat|kac para|ne kadar\\W*$|kac (tl|lira|dolar|euro)|parali|bedava|\\bprice|pricing|\\bcost|\\bfree\\b|how much|\\bpaid\\b|preis|koste|gratis|\\bprix|gratuit|payant|combien|coute|precio|cuesta|cuanto|gratuit|\\bpreco|custa|quanto|价格|多少钱|免费|收费|付费|費用|料金|価格|値段|いくら|無料|有料|(?<!\\p{L})цен|стоит|стоимост|бесплат|платн|قیمت|رایگان|پولی|سعر|مجان|بکم|یکلف|تکلفه"),
    tarih: R("ne zaman|cikis tarih|yayin tarih|cikacak|cikti mi|yayinlan|when |release date|coming out|released|launch|\\bwann|erschein|veroffentlich|\\bquand|sortie|date de|cuando|lanzamiento|fecha|quando|lancamento|什么时候|何时|多久|发布|上线|いつ|リリース|発売|когда|выидет|вышел|дата выхода|چه زمان|کی منتشر|منتشر|متی|موعد|اصدار"),
    iphone: R("iphone|ipad|\\bios\\b|app store|айфон|آیفون|ایفون"),
    android: R("android|google play|samsung|андроид|اندروید|اندروید"),
    masaustu: R("masaustu|windows|\\bmac\\b|macos|macbook|\\bpc\\b|bilgisayar|desktop|laptop|computer|rechner|ordinateur|ordenador|escritorio|computador|电脑|桌面|パソコン|デスクトップ|компьютер|настольн|десктоп|ноутбук|کامپیوتر|رایانه|دسکتاپ|حاسوب|کمبیوتر|سطح المکتب"),
    internet: R("internet|offline|cevrimdisi|hors ligne|hors connexion|sin conexion|sem conexao|离线|联网|网络|オフライン|ネット接続|ネット|интернет|офлаин|оффлаин|اینترنت|آفلاین|افلاین|انترنت|دون اتصال"),
    saklama: R("nerede sakla|nerede tut|saklan|hesap ac|hesap gerek|uyelik|(where|how).*(stored|saved|kept)|account|konto|gespeichert|\\bcompte|enregistres|stockes|cuenta|se guardan|\\bconta\\b|ficam salvos|sao salvos|账号|帐号|保存在|存储|アカウント|保存|аккаунт|хранят|حساب کاربری|ذخیره|حساب|تخزن|تحفظ"),
    aktar: R("\\bmvr|\\bcsv|sketchup|autocad|\\bdwg|\\bdxf|\\bskp|\\bobj\\b|baska (bir )?program|ice aktar|import|importier|导入|インポート|取り込|импорт|وارد کرد|استیراد"),
    konsol: R("konsol|\\bmasa(m|n|y|l|s|d)?|isik masa|grandma|\\bma ?[23]\\b|\\beos\\b|\\betc\\b|lighting (desk|console)|\\bconsole|lichtpult|\\bpult|pupitre|mesa de lu|consola|控台|調光卓|照明卓|コンソール|пульт|میز نور|کنسول|طاوله الاضاءه|وحده تحکم"),
    baskamasa: R("\\bhog\\b|avolites|\\btitan\\b|chamsys|magicq|chamsys"),
    dogruluk: R("\\blux|fotometri|photometr|fotometr|dogru mu|ne kadar dogru|accurate|accuracy|genau|precis[aeo]|exact|yuk hesab|truss yuk|truss load|照度|准确|精度|正確|люкс|точн|لوکس|دقیق|دقه"),
    dil: R("\\bdil(i|ler|leri|de|lerde|i var)?\\b|turkce|language|sprache|\\blangue|idioma|语言|語言|言語|(?<!\\p{L})язык|زبان|اللغ|لغه"),
    iptal: R("iptal|cancel|kundig|annuler|resilier|取消|退订|解約|キャンセル|отменит|отмена|لغو|الغاء"),
    cihaz: R("kac cihaz|kac telefon|how many (devices|phones)|wie viele gerat|combien d'appareil|cuantos dispositivo|quantos (dispositivo|aparelho)|几台|多少台|何台|скольк\\p{L}* устроиств|چند دستگاه|کم جهاز"),
    test: R("^(?!.*dmx)(?:.*\\btest\\p{L}*\\b.*(katil|ol|basvur|join|teilnehm|mitmach|particip|rejoind|inscri|unirme|apuntar)|.*(katil|basvur|join|teilnehm|mitmach|particip|rejoindre|inscri|unirme|apuntar).*\\b(test|prueba)|.*testci|.*tester|.*\\bbeta|.*kapali test|.*closed test|.*(测试|テスト|тест|تست|ازمایش|اختبار))"),
    indirim: R("indirim|kampanya|discount|promo|rabatt|remise|reduction|descuento|desconto|折扣|优惠|割引|скидк|تخفیف|خصم|\\biade|refund|erstatt|rembours|reembols|退款|返金|возврат ден|استرداد|بازگشت وجه"),
    indir: R("indir|yukle(n|r|y)|nasil kur|download|install|herunterlad|installier|telecharg|descarg|instalar|baixar|下载|安装|ダウンロード|インストール|скача|установ|دانلود|نصب|تحمیل|تنزیل|تثبیت|انزل"),
    surum: R("son surum|hangi surum|yeni ne|yenilik|latest version|which version|what's new|neueste version|neu(e|es) in|derniere version|nouveaute|ultima version|novedad|ultima versao|novidade|最新版|更新了|最新バージョン|新機能|последн\\p{L}* верси|что нового|اخرین نسخه|چه خبر|احدث اصدار|الجدید"),
    kilavuz: R("kilavuz|kullanma talimat|manual|user guide|\\bguide|handbuch|anleitung|guia|说明书|使用指南|マニュアル|取扱|ガイド|руководств|инструкц|راهنما|دلیل"),
    eklenti: R("eklenti|plug-?in|complemento|extension|插件|プラグイン|плагин|افزونه|اضافه|الاضافه"),
    rider: R("\\bpdf|yazdir|print|druck|imprim|impres|打印|印刷|печат|طباعه|چاپ|\\briders?\\b|раидер|رایدر|ライダー"),
    calisir: R("calis|uyum|baglan|destekl|work with|compatib|connect|support|verbind|kompatib|funktioniert|marche|fonctionne|connect|funciona|compatib|conect|兼容|连接|支持|対応|接続|つな|работает|совмест|подключ|поддерж|کار می|سازگار|وصل|یعمل|متوافق|یتصل")
  };
  var URUN = [
    ['pro', R("\\bpro\\b|プロ版|专业版|про верси|نسخه پرو|abonelik|abonne|subscri|\\babo\\b|suscrip|assinatura|订阅|サブスク|подписк|اشتراک")],
    ['remote', R("\\bremote\\b|リモート|ремоут|ریموت")],
    ['sound', R("\\bsound\\b|ses masa|ses plani|ses uygulama|mixing desk|sound desk|mischpult|console (de mixage|son)|mesa de (sonido|som|mezclas)|调音台|音響卓|ミキサー|микшер|микшерн|میکسر|میز صدا|طاوله الصوت|stage plot|input list")],
    ['studio', R("\\bstudio(?!\\s*(sablon|template))\\b|スタジオ|студи|استودیو")],
    ['cue', R("lampoff cue|cue lampoff")]
  ];

  function Motor(yukle, sayfa) { this.yukle = yukle; this.sayfa = DILLER.indexOf(sayfa) < 0 ? 'en' : sayfa; this.onbellek = {}; }
  Motor.DILLER = DILLER; Motor.SITE = SITE; Motor.dilBul = dilBul;
  Motor.prototype.bilgi = function (d) {
    var b = this;
    if (!b.onbellek[d]) b.onbellek[d] = Promise.resolve(b.yukle(d)).then(function (v) {
      var l = v.b, df = {}, n = l.length, by = {}, top = 0;
      l.forEach(function (x) { by[x.i] = x; x.b = {}; x.bt = {}; x.n = 0; function k(w, n) { x.b[w] = (x.b[w] || 0) + n; x.n += n; if (w.length === 5 && !CJK.test(w)) x.b['~' + w.slice(0, 4)] = (x.b['~' + w.slice(0, 4)] || 0) + n; } parca(x.t).forEach(function (w) { k(w, 4); x.bt[w] = 1; if (w.length === 5) x.bt['~' + w.slice(0, 4)] = 1; }); parca(x.x).forEach(function (w) { k(w, 1); }); top += x.n; Object.keys(x.b).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
      l.forEach(function (x) { x.n = 1.2 * (.4 + .6 * Math.min(4, x.n / (top / n))); });
      return { m: v.m, l: l, by: by, soz: soz(l), idf: function (w) { return Math.log(1 + n / (0.5 + (df[w] || 0))); } };
    }, function (e) { delete b.onbellek[d]; throw e; });
    return b.onbellek[d];
  };
  function ara(B, soru, suz) {
    var q = parca(soru).filter(function (w, i, a) { return !DUR[w] && a.indexOf(w) === i; }), top = 0, nasil = /nasil|\bhow\b/.test(duz(soru));
    q.forEach(function (w) { top += B.idf(w); });
    if (!q.length) return [];
    return B.l.filter(suz || function () { return true; }).map(function (x) {
      var p = 0, k = 0, m = 0, bas = 0; q.forEach(function (w) { var t = x.b[w], c = 1; if (!t && w.length === 5) { t = x.b['~' + w.slice(0, 4)]; c = .6; } if (t) { m++; if (x.bt[w] || x.bt['~' + w.slice(0, 4)]) bas += B.idf(w); if (q.length < 2 && c < 1) c = .3; k += B.idf(w) * c; p += c * B.idf(w) * t * 2.2 / (t + x.n); } });
      if (q.length > 1 && m < 2) k *= .7;
      p *= 1 + bas / top;
      if (nasil && x.p === 'kilavuz') p *= 1.3;
      return { x: x, p: p, k: k / top, q: q };
    }).filter(function (r) { return r.p > 0; }).sort(function (a, b) { return b.p * b.k - a.p * a.k; });
  }

  /* Bilgi dosyalarında geçen bütün kelimeler: sorudaki yabancı kelimeyi ayırmak için */
  function soz(l) { var o = {}, h = ''; l.forEach(function (x) { var t = duz(x.t + ' ' + x.x); h += t + '\n'; (t.match(/[\p{L}\p{N}]+/gu) || []).forEach(function (w) { o[w] = 1; for (var i = 4; i < w.length; i++) o['~' + w.slice(0, i)] = Math.max(o['~' + w.slice(0, i)] || 0, w.length); }); }); o.__ = h; return o; }
  function bilinir(B, w) { /* aynı kelime ya da aynı kökün çekimi (en çok 3-5 harf ek) */
    if (B.soz[w]) return true; if (/^\d+$/.test(w)) return true;
    for (var i = w.length - 1; i >= Math.max(4, w.length - 5); i--) if (B.soz[w.slice(0, i)] && w.length - i <= (i > 5 ? 5 : 3) || B.soz['~' + w.slice(0, i)] && i >= Math.max(5, w.length - 3)) return true;
    return !!B.soz['~' + w];
  }
  /* Konu ve ürün kelimeleri çıkınca sorudan geriye kalan anlamlı kelimeler */
  function kalan(B, s) {
    URUN.forEach(function (x) { s = sil(s, x[1]); }); Object.keys(K).forEach(function (k) { if (!/^(selam|evet|hayir|test|rica)$/.test(k)) s = sil(s, K[k]); });
    s = s.replace(/lampoff|\bcues?\b|キュー|\bapp\b|uygulama\p{L}*|\btests?\b|prueba|teste|测试|テスト|тест\p{L}*|تست|اختبار/gu, ' ');
    var o = [];
    (s.match(/[\u3040-\u30ff\u3400-\u9fff]+|[\p{L}\p{N}]+/gu) || []).forEach(function (w) {
      if (CJK.test(w)) { w.split(/[\u3040-\u309f]+|[的了吗呢是在我你有和与会能可以要想请什么怎多哪这那个上用]/).forEach(function (x) { if (x.length > 1) o.push({ w: x, b: B.soz.__.indexOf(x) >= 0 || x.length > 3 && B.soz.__.indexOf(x.slice(0, 2)) >= 0 && B.soz.__.indexOf(x.slice(-2)) >= 0 }); }); return; }
      if (w.length < 3 || DUR[w] || DUR[w.slice(0, 5)] || EK[w]) return; o.push({ w: w, b: bilinir(B, w) });
    });
    return o;
  }
  function sil(s, r) { return s.replace(new RegExp('(?:' + r.source.replace(/^\^\(\?!\.\*dmx\).*/, '$^') + ')[\\p{Script=Latin}\\p{Script=Cyrillic}\\p{Script=Arabic}]{0,8}', 'gu'), ' '); }
  var EK = {}; ('ben sen biz siz benim senin bizim sizin peki yani gibi daha cok once sonra simdi artik hala bunu sunu onu bunun onun seyi sey diye kadar olacak olan oldu etmek yapmak kullanmak kullan kullanabilir kullaniyor ay yil ayda yilda aylik yillik gun hafta tam acaba hani biraz tane ekran telefon telefonum telefonda telefonumda tablet tablette bugun yarin alabilir almak satin '
    + 'your yours our their this that these those they them then than just only also any some all more much many get gets got use using used will would should was were been being about into from out still already now soon today yet month monthly year yearly week day days phone phones tablet mobile buy able make makes made thing things really actually know find new '
    + 'grafik grafigi aciyor acar cikti olarak export exportieren exporter exportar 导出 作れますか '
    + 'hace hacer faz fazer sai sair kann macht fait faire does do yapiyor yapar умеет делает может یصدر تصدر یقدم یفعل می‌کند میکند indirebilir calisiyor calisir calisabilir masalarla masayla nedir gern gerne bitte danke quoi cest marche что такое чем цена цену سعر چیست چی این بگو کار میکند کار می‌کند یعمل تعمل بدون انزله انزل این اين هو هی ماذا کیف '
    + 'dein deine deinen mir mich dir dich uns euer ihr sie wir auch noch schon nur mehr viel monat jahr woche tag handy telefon kaufen nutzen benutzen verwenden konnen kannst wird werden jetzt heute bald soll dieser diese dieses eigentlich neu '
    + 'mes tes ses nos vos votre notre cette ces cela aussi encore deja plus mois jour annee semaine telephone acheter utiliser vous nous elle ils sont sera etre avoir fait maintenant bientot toi moi '
    + 'tus sus nos nuestro este esta esto estos ese esa eso tambien todavia ahora mas mes ano dia semana movil telefono comprar usar usarlo puede pueden sera ser estar tener quiero '
    + 'seu sua seus suas nosso este esta isso isto tambem ainda agora mais mes ano dia semana celular telefone comprar usar sera ser estar ter quero vai '
    + 'мне меня вас вам нам они она оно этот эта эти уже еще сеичас скоро телефон телефона телефоне месяц год день неделя купить использовать можно будет быть хочу могу '
    + 'خود شما تو ما ان این همین الان هنوز گوشی ماه سال روز هفته خرید استفاده کنم کنید دارد دارید شود می شود می‌شود بشود '
    + 'انا انت نحن هذه ذلک الان بعد هاتف الهاتف شهر سنه یوم شراء استخدام استخدم یکون سوف ارید').split(' ').forEach(function (x) { EK[duz(x)] = 1; });

  /* Cevap: { dil, metin, dugme: [{t, u} | {t, sor} | {t, git: 'form'|'urunler'}], urun, neden }
     bag (sohbet bağlamı): { urun, dugme, bos } — son konuşulan ürün, son öneri, art arda cevapsız sayısı */
  Motor.prototype.yerel = function (soru, bag) {
    var b = this, s = duz(soru).trim(), dil; bag = bag || {};
    dil = (K.evet.test(s) || K.hayir.test(s) || s.length < 5) && bag.dil ? bag.dil : dilBul(soru, bag.dil || b.sayfa);
    return b.bilgi(dil).then(function (B) {
      var M = B.m, by = B.by, is = function (k) { return K[k].test(s); };
      function c(k, d, urun, x) { var m = M[k]; Object.keys(x || {}).forEach(function (z) { m = m.replace('{' + z + '}', x[z]); }); return { dil: dil, metin: m, neden: k, urun: urun || null, dugme: (d || []).filter(Boolean).slice(0, 2) }; }
      function l(t, id, h) { var x = by[id]; return x && { t: M[t] || t, u: SITE + x.u.split('#')[0] + (h ? '#' + h : h === '' ? '' : x.u.indexOf('#') > 0 ? '#' + x.u.split('#')[1] : '') }; }
      function sor(k, p) { return { t: M[k], sor: M[k], urun: p }; }
      var Urunler = { t: M.bUrunler, git: 'urunler' }, Form = { t: 'ekip', git: 'form' }, Indir = l('bIndir', 'indir'), Pro = l('bPro', 'pro'), Haber = function (p) { return l('bHaber', p, 'haber'); }, Katil = l('bKatil', 'remote-test');
      var Mag = { t: 'App Store', u: 'https://apps.apple.com/app/id6833090337' };
      function ad(p) { return p === 'pro' ? 'LampOff Pro' : p === 'app' ? 'LampOff' : p.charAt(0).toUpperCase() + p.slice(1); }
      function yok(ilgili) { return ilgili || (bag.bos || 0) > 0 ? c('bilmem', [Form], bag.urun) : c('alakasiz', [Urunler], bag.urun); }

      if (is('selam')) return c('selam', [Urunler]);
      if (is('evet')) return bag.dugme && bag.dugme.length ? Object.assign(c('evet', [], bag.urun), { dugme: bag.dugme.slice(0, 1) }) : c('hangi', [Urunler]);
      if (is('hayir')) return c('tamam', [], bag.urun);
      if (is('rica') && s.length < 40) return c('rica', [], bag.urun);
      if (is('kim')) return c('kim', [Urunler]);
      if (is('nasilsin') && s.length < 40) return c('selam', [Urunler]);
      if (is('ekip')) return c('ekip', [Form], bag.urun);

      var u = URUN.filter(function (x) { return x[1].test(s); }).map(function (x) { return x[0]; }), acik = u.length > 0 || /lampoff|\bapp\b|uygulama/.test(s);
      if (!u.length && /\bcue\b|キュー/.test(s) && (s.replace(/[^\p{L}]/gu, '').length < 14 || is('tarih') || is('fiyat') || is('masaustu') || is('indir') || is('test'))) { u = ['cue']; acik = true; }
      var kl = kalan(B, s), yab = kl.filter(function (x) { return !x.b; }).length, genel = is('fiyat') || is('tarih') || is('iphone') || is('android') || is('indir') || is('test') || is('masaustu') || is('konsol') || is('cihaz') || is('iptal') || is('calisir') || is('internet');
      if (u.length > 1 && u.indexOf('pro') < 0) return c('hangi2', u.slice(0, 2).map(function (p) { return { t: ad(p), sor: ad(p) === 'Cue' ? 'LampOff Cue' : ad(p) }; }));
      if (is('indirim')) return yok(true);
      /* Güven eşiği: sorunun anlamlı kelimelerinin yarısı siteye yabancıysa cevap uydurulmaz */
      if (yab && yab * 2 >= kl.length && !(acik && genel && yab < 2)) return yok(acik);
      if (!u.length && (is('fiyat') || is('tarih')) && !acik && kl.length > 1) return yok(false);
      /* "Peki fiyatı?" gibi devam sorusu: ürün, sohbetin bağlamından gelir */
      if (!u.length && bag.urun && bag.urun !== 'app' && genel && !/lampoff/.test(s) && s.length < 60) u = [bag.urun];

      if (is('gizli')) return c('gizli', [l('bGor', 'gizlilik')]);
      if (is('eklenti') && (is('konsol') || /ma ?3|pro/.test(s))) return c('ma3', [l('bGor', 'pro-ma3')], 'pro');
      var p = u[0], r;
      if (p === 'pro') {
        if (is('iptal')) return c('iptal', [], 'pro');
        if (is('iphone')) return c('proIphone', [Mag], 'pro');
        if (is('fiyat')) return c('fiyatPro', [l('bGor', 'pro-fiyat')], 'pro');
        if (is('cihaz') || is('internet')) return c('proCihaz', [], 'pro');
        if (is('konsol') || is('indir') || is('android') || is('tarih') || is('baskamasa')) return is('baskamasa') ? c('remoteMasa', [Katil], 'remote') : c('pro', [Pro, sor('sFiyat', 'pro')], 'pro');
        r = kl.length && bul(function (x) { return /^ozl-/.test(x.i); }, .6, /lampoff|\bpro\b/ig);
        return r ? c('ozPro', [l('bGor', r.i)], 'pro', { t: r.t }) : c('pro', [Pro, sor('sFiyat', 'pro')], 'pro');
      }
      if (p) {
        var don = p === 'remote' ? Katil : Haber(p);
        if (is('test')) return p === 'remote' ? c('remote', [Katil, sor('sMasa', p)], p) : c('testYok', [don], p, { p: ad(p) });
        if (is('fiyat')) return c('fiyatYok', [don], p, { p: ad(p) });
        if (p === 'remote' && is('iphone')) return c('remoteIphone', [Katil], p);
        if (is('tarih')) return p === 'remote' ? c('remoteTarih', [Katil], p) : c('tarih', [don], p, { p: ad(p) });
        if (p === 'remote' && (is('konsol') || is('baskamasa') || is('calisir'))) return c('remoteMasa', [Katil], p);
        if (is('indir')) return p === 'remote' ? c('remote', [Katil], p) : c('tarih', [don], p, { p: ad(p) });
        if (is('iphone') || is('android') || is('masaustu')) return c(p, [don], p);
        r = kl.length && bul(function (x) { return x.p === p && x.i !== p && !/-(k\d|test)$/.test(x.i) && x.i !== 'remote-3'; }, .6, p === 'cue' ? /lampoff|\bcues?\b/ig : /lampoff|remote|sound|studio/ig);
        if (r) return c('ozYakin', [l('bGor', r.i)], p, { p: ad(p), t: r.t.replace(/^LampOff \w+\s*:\s*/, '') });
        if (kl.length > 1 && !is('calisir') && yab) return yok(true);
        return c(p, [don, sor('sTarih', p)], p);
      }
      if (is('baskamasa')) return c('remoteMasa', [Katil], 'remote');
      if (is('urunler')) return c('urunler', [Urunler]);
      if (is('cihaz')) return c('proCihaz', [], 'pro');
      if (is('iptal')) return c('iptal', [], 'pro');
      if (is('test')) return c('remote', [Katil, sor('sMasa', 'remote')], 'remote');
      if (is('fiyat')) return c('fiyatApp', [Indir, sor('sPro', 'pro')], 'app');
      if (is('dogruluk')) return c('dogruluk', [l('bGor', 'sss-5')], 'app');
      if (is('aktar')) return c('aktar', [by.donustur ? l('bDonustur', 'donustur') : { t: M.bDonustur, u: SITE + 'en/convert/' }], 'app');
      if (is('iphone')) return c('iphone', [Mag, sor('sPro', 'pro')], 'app');
      if (is('masaustu')) return c('masaustu', [Haber('studio')], 'studio');
      if (is('internet')) return c('internet', [Indir], 'app');
      if (is('tarih')) return acik ? c('urunler', [Urunler]) : c('hangi', [Urunler]);
      if (is('surum')) return c('surum', [l('bGor', 'surum')], 'app');
      if (is('dil') && kl.length < 2) return c('dil', [], 'app');
      if (is('indir') || is('android')) return c('indir', [Indir], 'app');
      if (is('saklama')) return c('saklama', [], 'app');
      if (is('konsol') && (is('calisir') || kl.length < 2)) return c('masaApp', [Pro], 'app');
      if (is('kilavuz') && kl.length < 2) return c('kilavuz', [kil()], 'app');
      if (is('rider') && kl.length < 2) return c('rider', [l('bGor', 'ana-rider')], 'app');
      if (!kl.length) return /lampoff/.test(s) ? c('app', [Indir, sor('sPro', 'pro')], 'app') : yok(false);
      r = bul(function (x) { return /^(ozl-|ana-|teknik-3|teknik-5|teknik-6|k-|donustur$)/.test(x.i); }, .6);
      if (r) return goster(r);
      if (dil === 'tr' || dil === 'en') return yok(!yab);
      return b.bilgi('en').then(function (E) { var g = ara(E, soru, function (x) { return x.p === 'kilavuz'; })[0]; return g && g.k >= .75 && g.p > 2.5 && g.q.length > 1 ? c('bolum', [{ t: M.bKilavuz, u: SITE + g.x.u }], 'app', { t: g.x.t }) : yok(!yab); });

      function kil() { return { t: M.bKilavuz, u: SITE + (dil === 'tr' ? 'kilavuz/' : 'en/guide/') }; }
      function goster(x) { return x.p === 'kilavuz' ? c('bolum', [Object.assign(l('bGor', x.i), { t: M.bKilavuz })], 'app', { t: x.t }) : x.p === 'pro' ? c('ozPro', [l('bGor', x.i)], 'pro', { t: x.t }) : x.i === 'donustur' ? c('aktar', [l('bDonustur', 'donustur')], 'app') : c('ozApp', [l('bGor', x.i)], 'app', { t: x.t }); }
      function bul(suz, e, at) { var a = ara(B, at ? soru.replace(at, ' ') : soru, suz)[0]; return a && a.k >= e && a.p > 2.2 ? a.x : null; }
    });
  };
  Motor.kalan = kalan; Motor.duz = duz;
  return Motor;
});
