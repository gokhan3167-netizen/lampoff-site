#!/usr/bin/env python3
"""Google Play ve App Store'daki son LampOff sürümünü okur; sitede yoksa 11 dilde ekler.

Ne yapar:
  * Sürümler sayfalarının (surumler/, en/releases/ ...) en üstüne yeni sürümü,
    mağazadaki sürüm notlarıyla ekler ve "Son sürüm" etiketini taşır.
  * Sürüm iki mağazada farklıysa yenisi yazılır; notlar önce Play'den alınır.
  * İndir sayfalarındaki App Store satırı App Store'daki sürümü gösterir.
  * Ana sayfalardaki Teknik > Sürüm satırını, İndir sayfalarındaki sürüm
    numarasını ve schema.org softwareVersion değerini günceller.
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


def surum_tuple(s):
    return tuple(int(x) for x in re.findall(r'\d+', s))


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
    if not google:
        print('UYARI: Google Play okunamadı; yalnız App Store kullanılıyor.', file=sys.stderr)
    if not (apple or google):
        sys.exit('Mağazalar cevap vermedi; hiçbir şey değişmedi.')
    print('App Store:', apple and apple['version'], '| Google Play:', google and google['version'])
    guncelle(apple, google)
    if apple:  # en sonda: aşağıdaki toplu değişiklik bu satıra da dokunabilir
        app_store_satiri(apple['version'])


def guncelle(apple, google):
    # Sürüm aynıysa Play öne geçer: notları 11 dilin hepsinde var
    adaylar = [k for k in (google, apple) if k and k['version'] not in ATLA]
    if not adaylar:
        print('Mağazadaki sürüm atlanıyor (dağıtımı durduruldu); site değişmedi.')
        return
    ana = max(adaylar, key=lambda k: surum_tuple(k['version']))
    yeni_surum = ana['version']
    zaman = datetime.datetime.fromisoformat(ana['currentVersionReleaseDate'].replace('Z', '+00:00'))
    gun = (zaman + datetime.timedelta(hours=3)).date()  # Türkiye saati
    if '--tarih' in sys.argv:
        gun = datetime.date.fromisoformat(sys.argv[sys.argv.index('--tarih') + 1])
    tr_sayfa = oku('surumler/index.html')
    eski_surum = re.search(r'<section class="rel2"[^>]*><header class="rhd"><h2>([^<]+)</h2>', tr_sayfa).group(1)
    if surum_tuple(yeni_surum) <= surum_tuple(eski_surum):
        print(f'Site güncel ({eski_surum}).')
        return
    print(f'Yeni sürüm: {eski_surum} -> {yeni_surum} ({gun})')
    en_notlar = maddeler(ana.get('releaseNotes'))
    eski_tarih = {}
    for dil, (klasor, vitrin, mdil) in DILLER.items():
        yol = f'{klasor}/index.html'
        s = oku(yol)
        eski_tarih[dil] = re.search(r'<section class="rel2"[^>]*><header class="rhd"><h2>[^<]+</h2><small>([^<]+)</small>', s).group(1)
        notlar = []
        if google and google['version'] == yeni_surum:
            kayit = play(dil)
            if kayit and kayit['version'] == yeni_surum:
                notlar = maddeler(kayit['releaseNotes'])
        if not notlar and vitrin and apple and apple['version'] == yeni_surum:
            kayit = magaza(vitrin, mdil)
            if kayit and kayit.get('version') == yeni_surum:
                notlar = maddeler(kayit.get('releaseNotes'))
        if not notlar:
            print(f'  {dil}: mağazada bu dilde not yok, İngilizce kullanıldı')
            notlar = en_notlar
        s = re.sub(r'<span class="rlat">[^<]*</span>', '', s, count=1)
        i = s.find('<section class="rel2"')
        s = s[:i] + bolum(yeni_surum, gun, notlar, dil) + s[i:]
        yaz(yol, s)
        time.sleep(1)
    # Sürüm numarası geçen diğer sayfalar (sürümler sayfaları hariç)
    surum_klasorleri = {v[0] for v in DILLER.values()}
    for kok, _, dosyalar in os.walk(KOK):
        if '/.git' in kok or '/_araclar' in kok:
            continue
        for ad in dosyalar:
            if not ad.endswith('.html'):
                continue
            yol = os.path.relpath(os.path.join(kok, ad), KOK)
            if os.path.dirname(yol) in surum_klasorleri:
                continue
            s = oku(yol)
            if eski_surum not in s:
                continue
            dil = yol.split('/')[0] if yol.split('/')[0] in DILLER else 'tr'
            s = s.replace(f'{eski_surum} · {eski_tarih[dil]}', f'{yeni_surum} · {tarih(gun, dil)}')
            s = s.replace(eski_surum, yeni_surum)
            yaz(yol, s)
            print('  güncellendi:', yol)


if __name__ == '__main__':
    main()
