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
  // iy/ia: ilk yıl / ilk ay etiketi, o: "yılbaşına özel" satırı ({g} = son gün), sy/sa: sonraki dönem,
  // u: tutarların ABD fiyatı olduğu notu, ny/na: ülkeye özel tutar (yalnız tr),
  var M = {
    tr: { u: 'Dolar tutarları ABD fiyatıdır, ülkene göre değişir.', y: '%50', b: 'Yılbaşına özel: LampOff Pro’da ilk ay ya da ilk yıl %50 indirimli', g: 'Yalnız Google Play', h: 'Yılbaşına özel: ilk ay ya da ilk yıl yarı fiyatına',
      k: 'İndirim, 15 Ocak’a kadar Google Play’de başlatılan bütün yeni aboneliklerde geçerli; aboneliği bitmiş olup yeniden alanlar da yararlanır. Süren bir aboneliğin yenilemesinde geçerli değil, iPhone ve iPad’de de yok. İlk dönem bitince abonelik normal fiyattan yenilenir, istediğin zaman iptal edebilirsin. İndirim 7 günlük ücretsiz denemeden bağımsızdır; satın aldığın tarih sayılır. Denemen 15 Ocak’tan sonra bitiyorsa indirim için 15 Ocak bitmeden abone olman gerekir; o zaman ücretli dönem hemen başlar, kalan deneme günleri eklenmez. İndirimi görmek için LampOff 1.1’e güncelle.',
      d: 'Son gün {t}, 23.59 (Türkiye saati, UTC+3).', iy: 'ilk yıl', ia: 'ilk ay', o: 'Yılbaşına özel, 15 Ocak’a kadar', sy: 'Sonraki yıllar normal fiyat', sa: 'Sonraki aylar normal fiyat',
      ny: 'Türkiye’de ilk yıl 1.529,69 TL, sonra 3.059,99 TL', na: 'Türkiye’de ilk ay 217,45 TL, sonra 434,99 TL' },
    en: { u: 'Dollar amounts are US prices and vary by country.', y: '50%', b: 'New Year offer: 50% off your first month or first year of LampOff Pro', g: 'Google Play only', h: 'New Year offer: your first month or year at half price',
      k: 'The discount applies to every new subscription started on Google Play by 15 January, including when you come back after an earlier subscription has ended. It doesn’t apply to renewals of an active subscription, and it isn’t available on iPhone or iPad. After the first period the subscription renews at the regular price, and you can cancel at any time. The discount is separate from the 7-day free trial; what counts is the date you buy. If your trial ends after 15 January, you need to subscribe before 15 January is over to get the discount; the paid period then starts right away and remaining trial days are not added. Update to LampOff 1.1 to see the offer.',
      d: 'Ends {t}, 23:59 (Türkiye time, UTC+3).', iy: 'first year', ia: 'first month', o: 'New Year special, until {g}', sy: 'Regular price in the following years', sa: 'Regular price in the following months' },
    de: { u: 'Die Dollarbeträge sind US-Preise und je nach Land verschieden.', y: '50 %', b: 'Neujahrsangebot: 50 % Rabatt auf den ersten Monat oder das erste Jahr LampOff Pro', g: 'Nur bei Google Play', h: 'Neujahrsangebot: erster Monat oder erstes Jahr zum halben Preis',
      k: 'Der Rabatt gilt für jedes neue Abo, das bis zum 15. Januar bei Google Play abgeschlossen wird, auch wenn ein früheres Abo abgelaufen ist und du neu abonnierst. Für die Verlängerung eines laufenden Abos gilt er nicht, und auf iPhone und iPad gibt es ihn nicht. Nach dem ersten Zeitraum verlängert sich das Abo zum regulären Preis, kündigen kannst du jederzeit. Der Rabatt ist unabhängig von den 7 kostenlosen Testtagen; es zählt der Tag des Kaufs. Endet dein Test erst nach dem 15. Januar, musst du für den Rabatt noch bis zum Ablauf des 15. Januar abonnieren; der bezahlte Zeitraum beginnt dann sofort, restliche Testtage werden nicht angerechnet. Aktualisiere auf LampOff 1.1, um das Angebot zu sehen.',
      d: 'Endet am {t} um 23:59 Uhr (türkische Zeit, UTC+3).', iy: 'erstes Jahr', ia: 'erster Monat', o: 'Neujahrsangebot bis {g}', sy: 'Danach regulärer Jahrespreis', sa: 'Danach regulärer Monatspreis' },
    fr: { u: 'Les montants en dollars sont les prix des États-Unis et varient selon le pays.', y: '50 %', b: 'Offre du Nouvel An : -50 % sur le premier mois ou la première année de LampOff Pro', g: 'Uniquement sur Google Play', h: 'Offre du Nouvel An : premier mois ou première année à moitié prix',
      k: 'La remise s’applique à tout nouvel abonnement pris sur Google Play jusqu’au 15 janvier, y compris si ton ancien abonnement est terminé et que tu te réabonnes. Elle ne s’applique pas au renouvellement d’un abonnement en cours et n’existe pas sur iPhone ni iPad. Après la première période, l’abonnement se renouvelle au prix normal et tu peux le résilier à tout moment. La remise est indépendante des 7 jours d’essai gratuit : c’est la date d’achat qui compte. Si ton essai se termine après le 15 janvier, il faut t’abonner avant la fin du 15 janvier pour en profiter ; la période payante commence alors tout de suite et les jours d’essai restants ne sont pas ajoutés. Passe à LampOff 1.1 pour voir l’offre.',
      d: 'Jusqu’au {t} à 23 h 59 (heure de Turquie, UTC+3).', iy: 'la première année', ia: 'le premier mois', o: 'Spécial Nouvel An, jusqu’au {g}', sy: 'Prix normal les années suivantes', sa: 'Prix normal les mois suivants' },
    es: { u: 'Los importes en dólares son los precios de EE. UU. y varían según el país.', y: '50 %', b: 'Oferta de Año Nuevo: 50 % de descuento en el primer mes o el primer año de LampOff Pro', g: 'Solo en Google Play', h: 'Oferta de Año Nuevo: tu primer mes o tu primer año a mitad de precio',
      k: 'El descuento se aplica a todas las suscripciones nuevas iniciadas en Google Play hasta el 15 de enero, también si tu suscripción anterior terminó y vuelves a suscribirte. No se aplica a la renovación de una suscripción activa ni está disponible en iPhone ni iPad. Tras el primer periodo, la suscripción se renueva al precio normal y puedes cancelarla cuando quieras. El descuento es independiente de los 7 días de prueba gratis: cuenta la fecha de compra. Si tu prueba termina después del 15 de enero, tienes que suscribirte antes de que acabe el 15 de enero para obtenerlo; el periodo de pago empieza entonces de inmediato y los días de prueba restantes no se suman. Actualiza a LampOff 1.1 para ver la oferta.',
      d: 'Termina el {t} a las 23:59 (hora de Turquía, UTC+3).', iy: 'el primer año', ia: 'el primer mes', o: 'Especial de Año Nuevo, hasta el {g}', sy: 'Precio normal los años siguientes', sa: 'Precio normal los meses siguientes' },
    pt: { u: 'Os valores em dólar são os preços dos EUA e variam conforme o país.', y: '50%', b: 'Oferta de Ano Novo: 50% de desconto no primeiro mês ou no primeiro ano do LampOff Pro', g: 'Só no Google Play', h: 'Oferta de Ano Novo: primeiro mês ou primeiro ano pela metade do preço',
      k: 'O desconto vale para toda nova assinatura iniciada no Google Play até 15 de janeiro, inclusive se a sua assinatura anterior terminou e você assinar de novo. Não vale para a renovação de uma assinatura ativa e não está disponível no iPhone nem no iPad. Depois do primeiro período, a assinatura é renovada pelo preço normal, e você pode cancelar quando quiser. O desconto é independente dos 7 dias de teste grátis: o que conta é a data da compra. Se o seu teste terminar depois de 15 de janeiro, é preciso assinar antes do fim do dia 15 de janeiro para ter o desconto; o período pago começa na hora e os dias de teste restantes não são somados. Atualize para o LampOff 1.1 para ver a oferta.',
      d: 'Termina em {t}, às 23:59 (horário da Turquia, UTC+3).', iy: 'no primeiro ano', ia: 'no primeiro mês', o: 'Especial de Ano Novo, até {g}', sy: 'Preço normal nos anos seguintes', sa: 'Preço normal nos meses seguintes' },
    ru: { u: 'Суммы в долларах указаны для США и зависят от страны.', y: '50 %', b: 'Новогодняя скидка 50 % на первый месяц или первый год LampOff Pro', g: 'Только в Google Play', h: 'Новогодняя скидка: первый месяц или первый год за полцены',
      k: 'Скидка действует на все новые подписки, оформленные в Google Play по 15 января включительно, в том числе если прежняя подписка закончилась и вы оформляете её снова. На продление действующей подписки она не распространяется, на iPhone и iPad её нет. После первого периода подписка продлевается по обычной цене, отменить её можно в любое время. Скидка не связана с 7 бесплатными днями: важна дата покупки. Если пробный период закончится после 15 января, для скидки нужно оформить подписку до конца 15 января; платный период тогда начнётся сразу, а оставшиеся пробные дни не добавятся. Чтобы увидеть предложение, обновите LampOff до версии 1.1.',
      d: 'Действует до 23:59 {t} (время Турции, UTC+3).', iy: 'за первый год', ia: 'за первый месяц', o: 'Новогоднее предложение, по {g}', sy: 'Далее обычная цена за год', sa: 'Далее обычная цена за месяц' },
    zh: { u: '美元金额为美国价格，因国家或地区而异。', y: '50%', b: '新年优惠：LampOff Pro 首月或首年立减 50%', g: '仅限 Google Play', h: '新年优惠：首月或首年半价',
      k: '优惠适用于 1 月 15 日前（含当日）在 Google Play 新开通的所有订阅，之前的订阅已结束、重新订阅的用户同样适用。有效订阅的续订不适用，iPhone 和 iPad 也不适用。首个周期结束后按原价续订，可随时取消。优惠与 7 天免费试用无关，以购买日期为准。如果你的试用在 1 月 15 日之后才结束，需在 1 月 15 日结束前订阅才能享受优惠；付费周期会立即开始，剩余试用天数不会累加。请更新到 LampOff 1.1 以查看优惠。',
      d: '截止时间：{t} 23:59（土耳其时间，UTC+3）。', iy: '首年', ia: '首月', o: '新年特惠，截至 {g}', sy: '之后每年按原价续订', sa: '之后每月按原价续订' },
    ja: { u: 'ドル表示は米国での価格で、国によって異なります。', y: '50%', b: '新年キャンペーン：LampOff Pro の最初の 1 か月または 1 年が 50% オフ', g: 'Google Play 限定', h: '新年キャンペーン：最初の 1 か月または 1 年が半額',
      k: '割引は、1 月 15 日までに Google Play で始めたすべての新規サブスクリプションが対象です。以前のサブスクリプションが終了し、もう一度登録する方も対象になります。継続中のサブスクリプションの更新は対象外で、iPhone と iPad では利用できません。最初の期間が終わると通常価格で更新され、いつでも解約できます。割引は 7 日間の無料トライアルとは別のもので、購入日で決まります。トライアルの終了が 1 月 15 日より後になる場合、割引を受けるには 1 月 15 日中に登録する必要があります。その場合、有料期間はすぐに始まり、残りのトライアル日数は加算されません。割引を表示するには LampOff 1.1 に更新してください。',
      d: '{t} 23:59 まで（トルコ時間、UTC+3）。', iy: '最初の 1 年', ia: '最初の 1 か月', o: '新年限定、{g}まで', sy: '2 年目からは通常価格', sa: '2 か月目からは通常価格' },
    fa: { u: 'مبلغ‌های دلاری قیمت آمریکا است و در هر کشور فرق می‌کند.', y: '۵۰٪', b: 'تخفیف سال نو میلادی: ماه اول یا سال اول LampOff Pro با ۵۰٪ تخفیف', g: 'فقط در Google Play', h: 'تخفیف سال نو میلادی: ماه اول یا سال اول با نصف قیمت',
      k: 'این تخفیف برای همه اشتراک‌های تازه‌ای است که تا ۱۵ ژانویه در Google Play شروع شوند؛ اگر اشتراک قبلی‌ات تمام شده و دوباره اشتراک می‌گیری هم شامل تو می‌شود. تمدید اشتراک فعال را شامل نمی‌شود و روی iPhone و iPad نیست. پس از دوره اول، اشتراک با قیمت عادی تمدید می‌شود و هر زمان بخواهی می‌توانی لغوش کنی. این تخفیف به ۷ روز آزمایش رایگان ربطی ندارد و تاریخ خرید ملاک است. اگر آزمایش تو بعد از ۱۵ ژانویه تمام می‌شود، برای گرفتن تخفیف باید تا پایان ۱۵ ژانویه اشتراک بگیری؛ در این صورت دوره پولی بلافاصله شروع می‌شود و روزهای باقی‌مانده آزمایش اضافه نمی‌شوند. برای دیدن تخفیف، به LampOff 1.1 به‌روز کن.',
      d: 'تا {t}، ساعت ۲۳:۵۹ (به وقت ترکیه، UTC+3).', iy: 'سال اول', ia: 'ماه اول', o: 'ویژه سال نو میلادی، تا {g}', sy: 'سال‌های بعد با قیمت عادی', sa: 'ماه‌های بعد با قیمت عادی' },
    ar: { u: 'المبالغ بالدولار هي أسعار الولايات المتحدة وتختلف حسب البلد.', y: '50%', b: 'عرض رأس السنة: خصم 50% على الشهر الأول أو السنة الأولى من LampOff Pro', g: 'على Google Play فقط', h: 'عرض رأس السنة: الشهر الأول أو السنة الأولى بنصف السعر',
      k: 'يسري الخصم على كل اشتراك جديد يبدأ على Google Play حتى 15 يناير، ويشمل ذلك من انتهى اشتراكه السابق ويشترك من جديد. لا يسري على تجديد اشتراك قائم، وهو غير متاح على iPhone وiPad. بعد الفترة الأولى يتجدد الاشتراك بالسعر العادي، ويمكنك الإلغاء متى شئت. الخصم مستقل عن التجربة المجانية لمدة 7 أيام، والعبرة بتاريخ الشراء. إذا كانت تجربتك تنتهي بعد 15 يناير، فعليك الاشتراك قبل نهاية يوم 15 يناير للحصول على الخصم؛ وعندها تبدأ الفترة المدفوعة فورًا ولا تُضاف أيام التجربة المتبقية. حدّث إلى LampOff 1.1 ليظهر لك العرض.',
      d: 'ينتهي في {t}، الساعة 23:59 (بتوقيت تركيا، UTC+3).', iy: 'السنة الأولى', ia: 'الشهر الأول', o: 'خاص برأس السنة، حتى {g}', sy: 'ثم السعر السنوي العادي', sa: 'ثم السعر الشهري العادي' }
  };

  var dil = document.documentElement.lang.slice(0, 2), m = M[dil];
  if (!m) return;
  var yerel = { en: 'en-GB', pt: 'pt-BR', fa: 'fa-u-ca-gregory', ar: 'ar-u-ca-gregory-nu-latn' }[dil] || dil;
  function bicim(o) { o.timeZone = 'Europe/Istanbul'; return new Intl.DateTimeFormat(yerel, o); }
  var sonGun = new Date(son - 6e4);
  var bitis = bicim({ day: 'numeric', month: 'long', year: 'numeric' }).format(sonGun);
  var gun = bicim({ day: 'numeric', month: 'long' });
  var aralik = gun.format(new Date(bas)) + ' – ' + gun.format(sonGun);

  // Play Console'daki ABD tutarları: 49,99 -> 24,99 ve 6,99 -> 3,49 (sayfanın yazım biçimi ve rakamları korunur)
  function indirimli(yazi) {
    return yazi.replace(/49([.,])99/, '24$199').replace(/6([.,])99/, '3$149').replace('۴۹٫۹۹', '۲۴٫۹۹').replace('۶٫۹۹', '۳٫۴۹');
  }
  function tutar(eski, etiket) {
    return '<del><bdi>' + eski + '</bdi></del> <b><bdi>' + indirimli(eski) + '</bdi></b> <span>' + etiket + '</span>';
  }
  var ozel = m.o.replace('{g}', gun.format(sonGun));

  var ayrac = { fr: '\u00a0: ', zh: '：', ja: '：' }[dil] || ': ';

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
    '.pt del,.xfy del{color:var(--steel);white-space:nowrap}.pt del{font:600 24px/1 var(--cond)}.xdn strong{color:var(--ink)}.ybf{white-space:nowrap}' +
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
  ayrinti.append(el('span', '', 'LampOff 1.1'), ' · ', el('span', '', m.g), ' · ', el('span', '', aralik));
  ic.append(el('b', '', m.b), ayrinti);
  serit.append(ic);
  ekle(betik, 'beforebegin', serit);

  document.addEventListener('DOMContentLoaded', function () {
    var ana = document.querySelector('.xfy');
    if (ana) {
      var f = ana.querySelectorAll('bdi');
      degistir(ana, '<span class="ybf">' + tutar(f[0].textContent, m.ia) + '</span><i aria-hidden="true"></i><span class="ybf">' + tutar(f[1].textContent, m.iy) + '</span>');
      var alt = document.querySelector('.xdn');
      degistir(alt, '<strong>' + ozel + '</strong><br>' + alt.innerHTML + ' ' + m.u);
    }
    var kartlar = document.querySelector('.pfiyat .pfs');
    if (kartlar) {
      var kutu = el('div', 'ybp'), metin = el('div');
      metin.append(el('h3', '', m.h), el('p', '', m.k + ' ' + m.u), el('p', '', m.d.replace('{t}', bitis)));
      kutu.append(el('div', 'yby', m.y), metin);
      ekle(kartlar, 'beforebegin', kutu);
      [['iy', 'sy', 'ny'], ['ia', 'sa', 'na']].forEach(function (a, i) {
        var kart = kartlar.children[i], pt = kart.querySelector('.pt'), eski = pt.querySelector('bdi').textContent;
        degistir(pt, tutar(eski, m[a[0]]));
        degistir(kart.querySelector('.pd'), '<strong>' + ozel + '</strong><br>' + m[a[1]] + ayrac + '<bdi>' + eski + '</bdi>' + (m[a[2]] ? '<br>' + m[a[2]] : ''));
      });
    }
    if (location.hash === '#fiyat' && kartlar) document.getElementById('fiyat').scrollIntoView();
  });

  // Sayfa açıkken süre dolarsa da kalksın
  setTimeout(function () { geri.reverse().forEach(function (f) { f(); }); }, son - simdi);
})();
