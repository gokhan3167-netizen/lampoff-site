#!/usr/bin/env python3
"""Google Play'deki son LampOff Android sürümünü okur; sitede yoksa 11 dilde ekler.

Ne yapar:
  * Sürümler sayfalarının (surumler/, en/releases/ ...) en üstüne yeni Android
    sürümünü Play'deki sürüm notlarıyla ekler ve "Son sürüm" etiketini taşır.
  * Ana sayfalardaki Teknik > Sürüm satırını, İndir sayfalarındaki Android sürüm
    numarasını ve schema.org softwareVersion değerini günceller.
  * iPhone/iPad'in numarası ayrıdır: App Store'daki sürüm yalnız İndir
    sayfalarındaki App Store satırına yazılır, Android numarasını değiştirmez.
  * Android numarası 7.12.x'ten sonra 1.1 ile yeniden başladı. İlk 1.x sürümünde
    üstte duran 7.x notları "Önceki sürümler" arşivine taşınır, silinmez.
Kullanım:  python3 _araclar/surum_guncelle.py [--kuru] [--tarih 2026-12-09]
           --kuru: dosya yazmaz; --tarih: mağaza tarihi yerine bu tarih yazılır
Kaynak:    Google Play mağaza sayfası ve https://itunes.apple.com/lookup
           (ikisi de herkese açık, anahtar gerekmez).
"""
import datetime, html, json, os, re, sys, time, urllib.request

APP_ID = '6833090337'
PLAY_ID = 'com.lampofflighting.app'
# Google Play sayfa dili (hl), ülke (gl)
PLAY = {'tr': ('tr', 'TR'), 'en': ('en', 'US'), 'de': ('de', 'DE'), 'fr': ('fr', 'FR'), 'es': ('es', 'ES'),
        'pt': ('pt-BR', 'BR'), 'zh': ('zh-CN', 'US'), 'ja': ('ja', 'JP'), 'ru': ('ru', 'KZ'),
        'fa': ('fa', 'US'), 'ar': ('ar', 'SA')}
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KURU = '--kuru' in sys.argv
# Dağıtımı durdurulan sürümler: mağaza sayfası gösterse bile siteye yazılmaz
ATLA = {'7.12.16'}

# dil: (sürümler sayfası, App Store vitrini, mağaza dili)
DILLER = {
    'tr': ('surumler', 'tr', 'tr_tr'), 'en': ('en/releases', 'us', 'en_us'),
    'de': ('de/releases', 'ch', 'de_ch'), 'fr': ('fr/releases', 'ca', 'fr_ca'),
    'es': ('es/releases', 'mx', 'es_mx'), 'pt': ('pt/releases', 'br', 'pt_br'),
    'zh': ('zh/releases', 'cn', 'zh_cn'), 'ja': ('ja/releases', 'jp', 'ja_jp'),
    'ru': ('ru/releases', 'kz', 'ru_ru'), 'fa': ('fa/releases', None, None),  # App Store'da Farsça metin yok: İngilizce
    'ar': ('ar/releases', 'sa', 'ar'),
}
AYLAR = {
    'tr': 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık',
    'en': 'January February March April May June July August September October November December',
    'de': 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember',
    'fr': 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre',
    'es': 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre',
    'pt': 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro',
    'ru': 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря',
    'fa': 'ژانویه فوریه مارس آوریل مه ژوئن ژوئیه اوت سپتامبر اکتبر نوامبر دسامبر',
    'ar': 'يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر',
}
SON = {'tr': 'Son sürüm', 'en': 'Latest', 'de': 'Aktuell', 'fr': 'Dernière', 'es': 'Última',
       'pt': 'Mais recente', 'zh': '最新', 'ja': '最新', 'ru': 'Последняя', 'fa': 'آخرین', 'ar': 'الأحدث'}
YENI = {'tr': 'Yenilikler', 'en': 'What’s new', 'de': 'Neu', 'fr': 'Nouveautés', 'es': 'Novedades',
        'pt': 'Novidades', 'zh': '新功能', 'ja': '新機能', 'ru': 'Новое', 'fa': 'تازه‌ها', 'ar': 'الجديد'}
DUZ = {'tr': 'İyileştirmeler ve düzeltmeler', 'en': 'Improvements and fixes',
       'de': 'Verbesserungen und Fehlerbehebungen', 'fr': 'Améliorations et corrections',
       'es': 'Mejoras y correcciones', 'pt': 'Melhorias e correções', 'zh': '改进与修复', 'ja': '改善と修正',
       'ru': 'Улучшения и исправления', 'fa': 'بهبودها و رفع اشکال‌ها', 'ar': 'تحسينات وإصلاحات'}
# "hata düzeltmeleri" türü maddeler ikinci kutuya gider
DUZ_RE = re.compile(r'düzeltme|çökme|bug|crash|fehler|absturz|correc|corrig|erro|bogue|修正|修复|崩溃|クラッシュ|バグ|исправ|ошиб|اشکال|خطا|إصلاح|أخطاء', re.I)
FA_RAKAM = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')
IKON_YENI = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></i>'
IKON_DUZ = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.4-.6-.6-2.4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></i>'


def tarih(d, dil):
    if dil in ('zh', 'ja'):
        return f'{d.year}年{d.month}月{d.day}日'
    ay = AYLAR[dil].split()[d.month - 1]
    if dil == 'de': return f'{d.day}. {ay} {d.year}'
    if dil in ('es', 'pt'): return f'{d.day} de {ay} de {d.year}'
    if dil == 'ru': return f'{d.day} {ay} {d.year} г.'
    s = f'{d.day} {ay} {d.year}'
    return s.translate(FA_RAKAM) if dil == 'fa' else s


def magaza(vitrin, dil):
    url = f'https://itunes.apple.com/lookup?id={APP_ID}&country={vitrin}&lang={dil}'
    for deneme in range(4):
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                sonuc = json.load(r).get('results') or []
            return sonuc[0] if sonuc else None
        except Exception as e:  # Apple ara sıra boş cevap verir
            print('  tekrar:', vitrin, dil, e, file=sys.stderr)
            time.sleep(3 + deneme * 3)
    return None


def play_oku(sayfa):
    """Play sayfasının içindeki veriden sürüm, not ve tarihi alır; bulamazsa None."""
    surum = re.search(r'"141":\[\[\["(\d+(?:\.\d+)+)"\]\]', sayfa)
    notlar = re.search(r'"145":\[null,\[null,("(?:[^"\\]|\\.)*")\]\]', sayfa)
    zaman = re.search(r'"146":\[\["[^"]*",\[(\d+)', sayfa)
    if not (surum and zaman):
        return None
    metin = json.loads(notlar.group(1)) if notlar else ''
    metin = html.unescape(re.sub(r'<br\s*/?>', '\n', metin))
    an = datetime.datetime.fromtimestamp(int(zaman.group(1)), datetime.timezone.utc)
    return {'version': surum.group(1), 'releaseNotes': metin, 'currentVersionReleaseDate': an.isoformat()}


def play(dil):
    hl, gl = PLAY[dil]
    url = f'https://play.google.com/store/apps/details?id={PLAY_ID}&hl={hl}&gl={gl}'
    for deneme in range(3):
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                return play_oku(r.read().decode('utf-8'))
        except Exception as e:
            print('  tekrar: Play', dil, e, file=sys.stderr)
            time.sleep(3 + deneme * 3)
    return None


def maddeler(notlar):
    parcalar = re.split(r'\s*[•\n]\s*', notlar or '')
    return [p.strip(' -–') for p in parcalar if p.strip(' -–')]


def sira(s):
    """Sıralama anahtarı: 7.x eski numaralama, 1.1 ile başlayan yeni numaralama ondan sonra gelir."""
    v = tuple(int(x) for x in re.findall(r'\d+', s))
    return (v[0] < 7, v)


def arsivle(s, son_eski):
    """Üstte duran sürüm bölümlerini "Önceki sürümler" arşivinin başına taşır."""
    i = s.index('<section class="rel2"')
    a = s.index('<details class="rold">')
    j = s.index('</summary>', a) + len('</summary>')
    baslik = re.sub(r'(<small>[\d.]+ – )[\d.]+(</small>)', lambda m: m.group(1) + son_eski + m.group(2), s[a:j])
    return s[:i] + baslik + s[i:a] + s[j:]


def oku(yol):
    with open(os.path.join(KOK, yol), encoding='utf-8') as f:
        return f.read()


def yaz(yol, metin):
    if not KURU:
        with open(os.path.join(KOK, yol), 'w', encoding='utf-8') as f:
            f.write(metin)


def bolum(surum, gun, notlar, dil):
    yeni = [m for m in notlar if not DUZ_RE.search(m)]
    duz = [m for m in notlar if DUZ_RE.search(m)]
    if not yeni:
        yeni, duz = duz, []
    li = lambda ikon, m: f'<li>{ikon}<span>{html.escape(m, quote=False)}</span></li>'
    kutular = f'<div class="rbox"><h3>{YENI[dil]}</h3><ul>' + ''.join(li(IKON_YENI, m) for m in yeni) + '</ul></div>'
    if duz:
        kutular += f'<div class="rbox"><h3>{DUZ[dil]}</h3><ul>' + ''.join(li(IKON_DUZ, m) for m in duz) + '</ul></div>'
    ozet = html.escape(yeni[0] if yeni[0][-1] in '.。!?！？' else yeni[0] + '.', quote=False)
    kimlik = 'v' + surum.replace('.', '-')
    return (f'<section class="rel2" id="{kimlik}"><header class="rhd"><h2>{surum}</h2><small>{tarih(gun, dil)}</small>'
            f'<span class="rlat">{SON[dil]}</span></header><p class="rsum">{ozet}</p><div class="rcols">{kutular}</div></section>')


def app_store_satiri(surum):
    """İndir sayfalarındaki App Store sürüm satırını App Store'daki sürüme getirir."""
    for dil in DILLER:
        yol = 'indir/index.html' if dil == 'tr' else f'{dil}/download/index.html'
        s = oku(yol)
        y = re.sub(r'(<dd>App Store</dd></div><div class="row"><dt>[^<]*</dt><dd>)[\d.]+(</dd>)',
                   lambda m: m.group(1) + surum + m.group(2), s)
        if y != s:
            yaz(yol, y)
            print('  App Store satırı güncellendi:', yol)


def main():
    apple, google = magaza('us', 'en_us'), play('en')
    if not (apple or google):
        sys.exit('Mağazalar cevap vermedi; hiçbir şey değişmedi.')
    print('App Store:', apple and apple['version'], '| Google Play:', google and google['version'])
    if not google:
        print('UYARI: Google Play okunamadı; Android sürümüne dokunulmadı.', file=sys.stderr)
    elif google['version'] in ATLA:
        print('Play\'deki sürüm atlanıyor (dağıtımı durduruldu).')
    else:
        guncelle(google)
    if apple:
        app_store_satiri(apple['version'])


def guncelle(google):
    yeni_surum = google['version']
    zaman = datetime.datetime.fromisoformat(google['currentVersionReleaseDate'].replace('Z', '+00:00'))
    gun = (zaman + datetime.timedelta(hours=3)).date()  # Türkiye saati
    if '--tarih' in sys.argv:
        gun = datetime.date.fromisoformat(sys.argv[sys.argv.index('--tarih') + 1])
    ust = re.search(r'<section class="rel2"[^>]*><header class="rhd"><h2>([^<]+)</h2>', oku('surumler/index.html'))
    eski_surum = ust.group(1)
    if sira(yeni_surum) <= sira(eski_surum):
        print(f'Site güncel ({eski_surum}).')
        return
    print(f'Yeni sürüm: {eski_surum} -> {yeni_surum} ({gun})')
    yeniden = sira(yeni_surum)[0] and not sira(eski_surum)[0]  # 7.x -> 1.x geçişi
    # Bütün diller okunup hazırlanır, sonra yazılır: yarım kalmış güncelleme olmaz
    yazilacak = {}
    for dil, (klasor, _, _) in DILLER.items():
        kayit = play(dil)
        if kayit and kayit['version'] == yeni_surum and maddeler(kayit['releaseNotes']):
            notlar = maddeler(kayit['releaseNotes'])
        else:
            print(f'  {dil}: Play\'de bu dilde not yok, İngilizce kullanıldı')
            notlar = maddeler(google.get('releaseNotes'))
        if not notlar:
            sys.exit('Play\'de sürüm notu yok; site değişmedi.')
        yol = f'{klasor}/index.html'
        s = re.sub(r'<span class="rlat">[^<]*</span>', '', oku(yol), count=1)
        if yeniden:
            s = arsivle(s, eski_surum)
            i = s.index('<details class="rold">')
        else:
            i = s.index('<section class="rel2"')
        yazilacak[yol] = s[:i] + bolum(yeni_surum, gun, notlar, dil) + s[i:]
        # Numara yalnız bilinen yerlerde değişir: "1.1" gibi kısa numaralar SVG çizimlerinde de geçer
        t = tarih(gun, dil)
        ana = 'index.html' if dil == 'tr' else f'{dil}/index.html'
        indir = 'indir/index.html' if dil == 'tr' else f'{dil}/download/index.html'
        yazilacak[ana] = degistir(ana, oku(ana), [
            (r'(<dd>)[\d.]+ · [^·<]+( · Android )', yeni_surum + ' · ' + t),
            (r'("softwareVersion": ")[\d.]+(")', yeni_surum)])
        yazilacak[indir] = degistir(indir, oku(indir), [
            (r'(<p class="kicker">LampOff )[\d.]+( · Android</p>)', yeni_surum),
            (r'(<dd>)[\d.]+ · [^·<]+(</dd>)', yeni_surum + ' · ' + t)])
        time.sleep(1)
    for yol, s in yazilacak.items():
        yaz(yol, s)
        print('  güncellendi:', yol)


def degistir(yol, s, kurallar):
    for desen, yeni in kurallar:
        s, n = re.subn(desen, lambda m: m.group(1) + yeni + m.group(2), s)
        if n != 1:
            sys.exit(f'{yol}: sürüm yeri {n} kez bulundu ({desen}); site değişmedi.')
    return s


if __name__ == '__main__':
    main()
