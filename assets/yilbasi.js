/* Google Play yılbaşı indirimi duyurusu (ana sayfa + Pro sayfası, 11 dil).
   BASLANGIC boşken hiçbir şey görünmez; yayına alınırken indirimin başladığı an yazılır.
   BITIS gelince duyuru kendiliğinden kalkar ve sayfa eski metinlerine döner.
   Tamamen kaldırmak için: bu dosyayı ve sayfalardaki yilbasi.js satırını sil. */
(function () {
  var BASLANGIC = '';                          // örn. '2026-12-29T00:00:00+03:00'
  var BITIS = '2027-01-16T00:00:00+03:00';     // 15 Ocak 2027 23:59 (TRT) dahil

  var bas = Date.parse(BASLANGIC), son = Date.parse(BITIS), simdi = Date.now();
  if (!(simdi >= bas && simdi < son)) return;

  // y: yüzde, b: şerit, h: başlık, k: koşullar, d: bitiş saati ({t} = tarih),
  // yil/ay: fiyat kartları, sy/sa: kartların ikinci satırı,
  // eski: denemeyi anlatan cümle, yeni: kampanyada onun yerine geçen, sss: deneme sorusunun cevabı
  var M = {
    tr: { y: '%50', b: 'Yılbaşı indirimi: LampOff Pro’da ilk ay ya da ilk yıl %50 indirimli', g: 'Yalnız Google Play', h: 'Yılbaşı indirimi: ilk ayın ya da ilk yılın yarı fiyatına',
      k: 'İndirim, daha önce LampOff aboneliği almamış kişiler için yalnız Google Play’de geçerli; iPhone ve iPad’de yok. İlk dönem bitince abonelik normal fiyattan yenilenir, istediğin zaman iptal edebilirsin. 7 günlük ücretsiz denemeyle birleşmez, ilk ödeme hemen alınır. İndirimi görmek için LampOff’u güncelle.',
      d: 'Son gün {t}, 23.59 (Türkiye saati, UTC+3).', yil: 'İlk yıl %50 indirimli', ay: 'İlk ay %50 indirimli', sy: 'Sonraki yıllar normal fiyat', sa: 'Sonraki aylar normal fiyat',
      eski: 'Yıllık planda ilk 7 gün ücretsiz.', yeni: 'Yeni abonelere ilk ay ya da ilk yıl %50 indirimli.', sss: 'Yılbaşı indirimi 7 günlük ücretsiz denemeyle birleşmez. İndirimli alımda ilk ödeme hemen alınır.' },
    en: { y: '50%', b: 'New Year offer: 50% off your first month or first year of LampOff Pro', g: 'Google Play only', h: 'New Year offer: your first month or year at half price',
      k: 'The discount is for people who have never had a LampOff subscription, and only on Google Play; it isn’t available on iPhone or iPad. After the first period the subscription renews at the regular price, and you can cancel at any time. It can’t be combined with the 7-day free trial, so the first payment is taken right away. Update LampOff to see the offer.',
      d: 'Ends {t}, 23:59 (Türkiye time, UTC+3).', yil: '50% off the first year', ay: '50% off the first month', sy: 'Regular price in the following years', sa: 'Regular price in the following months',
      eski: 'The yearly plan starts with 7 free days.', yeni: 'New subscribers get 50% off the first month or the first year.', sss: 'The New Year discount can’t be combined with the 7-day free trial. With the discount, the first payment is taken right away.' },
    de: { y: '50 %', b: 'Neujahrsangebot: 50 % Rabatt auf den ersten Monat oder das erste Jahr LampOff Pro', g: 'Nur bei Google Play', h: 'Neujahrsangebot: erster Monat oder erstes Jahr zum halben Preis',
      k: 'Der Rabatt gilt nur bei Google Play und für alle, die noch nie ein LampOff-Abo hatten; auf iPhone und iPad gibt es ihn nicht. Nach dem ersten Zeitraum verlängert sich das Abo zum regulären Preis, kündigen kannst du jederzeit. Er lässt sich nicht mit den 7 kostenlosen Testtagen kombinieren, die erste Zahlung wird sofort fällig. Aktualisiere LampOff, um das Angebot zu sehen.',
      d: 'Endet am {t} um 23:59 Uhr (türkische Zeit, UTC+3).', yil: 'Erstes Jahr 50 % günstiger', ay: 'Erster Monat 50 % günstiger', sy: 'Danach regulärer Jahrespreis', sa: 'Danach regulärer Monatspreis',
      eski: 'Das Jahresabo beginnt mit 7 kostenlosen Tagen.', yeni: 'Neue Abonnenten erhalten 50 % Rabatt auf den ersten Monat oder das erste Jahr.', sss: 'Der Neujahrsrabatt lässt sich nicht mit den 7 kostenlosen Testtagen kombinieren. Mit Rabatt wird die erste Zahlung sofort fällig.' },
    fr: { y: '50 %', b: 'Offre du Nouvel An : -50 % sur le premier mois ou la première année de LampOff Pro', g: 'Uniquement sur Google Play', h: 'Offre du Nouvel An : premier mois ou première année à moitié prix',
      k: 'La remise est réservée à celles et ceux qui n’ont jamais eu d’abonnement LampOff, uniquement sur Google Play ; elle n’existe pas sur iPhone ni iPad. Après la première période, l’abonnement se renouvelle au prix normal et tu peux le résilier à tout moment. Elle ne se cumule pas avec les 7 jours d’essai gratuit : le premier paiement est prélevé tout de suite. Mets LampOff à jour pour voir l’offre.',
      d: 'Jusqu’au {t} à 23 h 59 (heure de Turquie, UTC+3).', yil: '-50 % la première année', ay: '-50 % le premier mois', sy: 'Prix normal les années suivantes', sa: 'Prix normal les mois suivants',
      eski: 'L’abonnement annuel commence par 7 jours gratuits.', yeni: 'Pour un premier abonnement, -50 % sur le premier mois ou la première année.', sss: 'La remise du Nouvel An ne se cumule pas avec les 7 jours d’essai gratuit. Avec la remise, le premier paiement est prélevé tout de suite.' },
    es: { y: '50 %', b: 'Oferta de Año Nuevo: 50 % de descuento en el primer mes o el primer año de LampOff Pro', g: 'Solo en Google Play', h: 'Oferta de Año Nuevo: tu primer mes o tu primer año a mitad de precio',
      k: 'El descuento es para quienes nunca han tenido una suscripción a LampOff y solo en Google Play; no está disponible en iPhone ni iPad. Tras el primer periodo, la suscripción se renueva al precio normal y puedes cancelarla cuando quieras. No se combina con los 7 días de prueba gratis: el primer pago se cobra al momento. Actualiza LampOff para ver la oferta.',
      d: 'Termina el {t} a las 23:59 (hora de Turquía, UTC+3).', yil: '50 % menos el primer año', ay: '50 % menos el primer mes', sy: 'Precio normal los años siguientes', sa: 'Precio normal los meses siguientes',
      eski: 'El plan anual empieza con 7 días gratis.', yeni: 'En tu primera suscripción, 50 % de descuento en el primer mes o el primer año.', sss: 'El descuento de Año Nuevo no se combina con los 7 días de prueba gratis. Con el descuento, el primer pago se cobra al momento.' },
    pt: { y: '50%', b: 'Oferta de Ano Novo: 50% de desconto no primeiro mês ou no primeiro ano do LampOff Pro', g: 'Só no Google Play', h: 'Oferta de Ano Novo: primeiro mês ou primeiro ano pela metade do preço',
      k: 'O desconto vale só no Google Play e para quem nunca teve uma assinatura do LampOff; não está disponível no iPhone nem no iPad. Depois do primeiro período, a assinatura é renovada pelo preço normal, e você pode cancelar quando quiser. Ele não se soma aos 7 dias de teste grátis: o primeiro pagamento é cobrado na hora. Atualize o LampOff para ver a oferta.',
      d: 'Termina em {t}, às 23:59 (horário da Turquia, UTC+3).', yil: '50% de desconto no primeiro ano', ay: '50% de desconto no primeiro mês', sy: 'Preço normal nos anos seguintes', sa: 'Preço normal nos meses seguintes',
      eski: 'O plano anual começa com 7 dias grátis.', yeni: 'Na primeira assinatura, 50% de desconto no primeiro mês ou no primeiro ano.', sss: 'O desconto de Ano Novo não se soma aos 7 dias de teste grátis. Com o desconto, o primeiro pagamento é cobrado na hora.' },
    ru: { y: '50 %', b: 'Новогодняя скидка 50 % на первый месяц или первый год LampOff Pro', g: 'Только в Google Play', h: 'Новогодняя скидка: первый месяц или первый год за полцены',
      k: 'Скидка действует только в Google Play и для тех, у кого ещё не было подписки LampOff; на iPhone и iPad её нет. После первого периода подписка продлевается по обычной цене, отменить её можно в любое время. Скидка не суммируется с 7 бесплатными днями: первый платёж списывается сразу. Чтобы увидеть предложение, обновите LampOff.',
      d: 'Действует до 23:59 {t} (время Турции, UTC+3).', yil: 'Первый год со скидкой 50 %', ay: 'Первый месяц со скидкой 50 %', sy: 'Далее обычная цена за год', sa: 'Далее обычная цена за месяц',
      eski: 'Годовая подписка начинается с 7 бесплатных дней.', yeni: 'При первой подписке скидка 50 % на первый месяц или первый год.', sss: 'Новогодняя скидка не суммируется с 7 бесплатными днями. При покупке со скидкой первый платёж списывается сразу.' },
    zh: { y: '50%', b: '新年优惠：LampOff Pro 首月或首年立减 50%', g: '仅限 Google Play', h: '新年优惠：首月或首年半价',
      k: '优惠仅限 Google Play，适用于从未订阅过 LampOff 的用户；iPhone 和 iPad 不适用。首个周期结束后按原价续订，可随时取消。优惠不能与 7 天免费试用同时使用，首笔费用会立即收取。请将 LampOff 更新到最新版本以查看优惠。',
      d: '截止时间：{t} 23:59（土耳其时间，UTC+3）。', yil: '首年立减 50%', ay: '首月立减 50%', sy: '之后每年按原价续订', sa: '之后每月按原价续订',
      eski: '年度方案前 7 天免费。', yeni: '首次订阅可享首月或首年立减 50%。', sss: '新年优惠不能与 7 天免费试用同时使用。使用优惠购买时，首笔费用会立即收取。' },
    ja: { y: '50%', b: '新年キャンペーン：LampOff Pro の最初の 1 か月または 1 年が 50% オフ', g: 'Google Play 限定', h: '新年キャンペーン：最初の 1 か月または 1 年が半額',
      k: '割引は Google Play 限定で、LampOff のサブスクリプションを一度も登録したことがない方が対象です。iPhone と iPad では利用できません。最初の期間が終わると通常価格で更新され、いつでも解約できます。7 日間の無料トライアルとは併用できず、最初の料金はすぐに請求されます。割引を表示するには LampOff を最新版に更新してください。',
      d: '{t} 23:59 まで（トルコ時間、UTC+3）。', yil: '最初の 1 年が 50% オフ', ay: '最初の 1 か月が 50% オフ', sy: '2 年目からは通常価格', sa: '2 か月目からは通常価格',
      eski: '年額プランは最初の 7 日間無料です。', yeni: '初めての登録なら、最初の 1 か月または 1 年が 50% オフです。', sss: '新年の割引は 7 日間の無料トライアルとは併用できません。割引で購入すると、最初の料金はすぐに請求されます。' },
    fa: { y: '۵۰٪', b: 'تخفیف سال نو میلادی: ماه اول یا سال اول LampOff Pro با ۵۰٪ تخفیف', g: 'فقط در Google Play', h: 'تخفیف سال نو میلادی: ماه اول یا سال اول با نصف قیمت',
      k: 'این تخفیف فقط در Google Play و برای کسانی است که تا حالا اشتراک LampOff نداشته‌اند؛ روی iPhone و iPad نیست. پس از دوره اول، اشتراک با قیمت عادی تمدید می‌شود و هر زمان بخواهی می‌توانی لغوش کنی. با ۷ روز آزمایش رایگان جمع نمی‌شود و پرداخت اول همان لحظه انجام می‌شود. برای دیدن تخفیف، LampOff را به‌روز کن.',
      d: 'تا {t}، ساعت ۲۳:۵۹ (به وقت ترکیه، UTC+3).', yil: 'سال اول با ۵۰٪ تخفیف', ay: 'ماه اول با ۵۰٪ تخفیف', sy: 'سال‌های بعد با قیمت عادی', sa: 'ماه‌های بعد با قیمت عادی',
      eski: 'اشتراک سالانه با ۷ روز رایگان شروع می‌شود.', yeni: 'در اولین اشتراک، ماه اول یا سال اول ۵۰٪ تخفیف دارد.', sss: 'تخفیف سال نو با ۷ روز آزمایش رایگان جمع نمی‌شود. در خرید با تخفیف، پرداخت اول همان لحظه انجام می‌شود.' },
    ar: { y: '50%', b: 'عرض رأس السنة: خصم 50% على الشهر الأول أو السنة الأولى من LampOff Pro', g: 'على Google Play فقط', h: 'عرض رأس السنة: الشهر الأول أو السنة الأولى بنصف السعر',
      k: 'الخصم على Google Play فقط ولمن لم يسبق له الاشتراك في LampOff، وهو غير متاح على iPhone وiPad. بعد الفترة الأولى يتجدد الاشتراك بالسعر العادي، ويمكنك الإلغاء متى شئت. لا يُجمع الخصم مع التجربة المجانية لمدة 7 أيام، وتُحصَّل الدفعة الأولى فوراً. حدّث LampOff ليظهر لك العرض.',
      d: 'ينتهي في {t}، الساعة 23:59 (بتوقيت تركيا، UTC+3).', yil: 'خصم 50% على السنة الأولى', ay: 'خصم 50% على الشهر الأول', sy: 'ثم السعر السنوي العادي', sa: 'ثم السعر الشهري العادي',
      eski: 'يبدأ الاشتراك السنوي بـ 7 أيام مجاناً.', yeni: 'عند اشتراكك لأول مرة: خصم 50% على الشهر الأول أو السنة الأولى.', sss: 'لا يُجمع خصم رأس السنة مع التجربة المجانية لمدة 7 أيام. عند الشراء بالخصم تُحصَّل الدفعة الأولى فوراً.' }
  };

  var dil = document.documentElement.lang.slice(0, 2), m = M[dil];
  if (!m) return;
  var yerel = { en: 'en-GB', pt: 'pt-BR', fa: 'fa-u-ca-gregory', ar: 'ar-u-ca-gregory-nu-latn' }[dil] || dil;
  function bicim(o) { o.timeZone = 'Europe/Istanbul'; return new Intl.DateTimeFormat(yerel, o); }
  var sonGun = new Date(son - 6e4);
  var bitis = bicim({ day: 'numeric', month: 'long', year: 'numeric' }).format(sonGun);
  var gun = bicim({ day: 'numeric', month: 'long' });
  var aralik = gun.format(new Date(bas)) + ' – ' + gun.format(sonGun);

  var betik = document.currentScript;
  var pro = !!betik.closest('.propg');
  var stil = document.createElement('style');
  stil.textContent =
    '.yb{display:block;background:var(--amber);color:#16191D;text-decoration:none}' +
    '.yb:hover{background:var(--amber-2)}.yb:focus-visible{outline:3px solid #16191D;outline-offset:-5px}' +
    '.yb .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 18px;padding-top:11px;padding-bottom:11px;text-align:center}' +
    '.yb b{font:700 18px/1.3 var(--body)}.yb span span{white-space:nowrap;unicode-bidi:isolate}.yb .ybt{font:500 15px/1.4 var(--body)}' +
    '.ybp{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 28px;align-items:start;max-width:860px;margin-top:20px;padding:26px;border-radius:16px;background:var(--amber);color:#16191D}' +
    '.ybp .yby{font:700 clamp(64px,9vw,104px)/.85 var(--cond);white-space:nowrap}' +
    '.ybp h3{margin:0 0 8px;font:700 24px/1.2 var(--cond)}.ybp p{margin:0;font-size:15.5px;line-height:1.55}.ybp p+p{margin-top:8px;font-weight:600}' +
    '.l-fa .ybp .yby,.l-ar .ybp .yby{line-height:1.15}' +
    '@media(max-width:600px){.yb b{font-size:16px}.ybp{grid-template-columns:minmax(0,1fr);padding:22px 20px}}';
  document.head.appendChild(stil);

  function el(etiket, sinif, yazi) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (yazi) e.textContent = yazi;
    return e;
  }
  var geri = [function () { stil.remove(); }];
  function ekle(yer, konum, e) { yer.insertAdjacentElement(konum, e); geri.push(function () { e.remove(); }); }
  function degistir(e, html) { var eski = e.innerHTML; e.innerHTML = html; geri.push(function () { e.innerHTML = eski; }); }

  var serit = el('a', 'yb'), ic = el('div', 'wrap'), ayrinti = el('span', 'ybt');
  serit.href = pro ? '#fiyat' : 'pro/#fiyat';
  ayrinti.append(el('span', '', m.g), ' · ', el('span', '', aralik));
  ic.append(el('b', '', m.b), ayrinti);
  serit.append(ic);
  ekle(betik, 'beforebegin', serit);

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.propg .lead,.xdn').forEach(function (e) {
      if (e.innerHTML.indexOf(m.eski) >= 0) degistir(e, e.innerHTML.replace(m.eski, m.yeni));
    });
    var kartlar = document.querySelector('.pfiyat .pfs');
    if (kartlar) {
      var kutu = el('div', 'ybp'), metin = el('div');
      metin.append(el('h3', '', m.h), el('p', '', m.k), el('p', '', m.d.replace('{t}', bitis)));
      kutu.append(el('div', 'yby', m.y), metin);
      ekle(kartlar, 'beforebegin', kutu);
      var pd = kartlar.querySelectorAll('.pd');
      degistir(pd[0], '<strong>' + m.yil + '</strong><br>' + m.sy);
      degistir(pd[1], '<strong>' + m.ay + '</strong><br>' + m.sa);
    }
    document.querySelectorAll('.propg details p').forEach(function (e) {
      if (/[7۷]/.test(e.textContent)) degistir(e, m.sss);
    });
    if (location.hash === '#fiyat' && kartlar) document.getElementById('fiyat').scrollIntoView();
  });

  // Sayfa açıkken süre dolarsa da kalksın
  setTimeout(function () { geri.forEach(function (f) { f(); }); }, son - simdi);
})();
