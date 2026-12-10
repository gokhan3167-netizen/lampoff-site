#!/usr/bin/env python3
"""Sahne kütüphanesi sayfalarını üretir (TR + EN).

Üst menü ve altbilgi studio/ sayfalarından kopyalanır, bağlantılar yeni sayfanın
konumuna göre yeniden yazılır. Çalıştırma: python3 _kurulum/sahneler_sayfalar.py
"""
import posixpath
import re
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://lampofflighting.com'
VER = '9'

SRC = {'tr': '/studio/', 'en': '/en/studio/'}
BASE = {'tr': '/sahneler/', 'en': '/en/venues/'}
SUB = {  # sayfa anahtarı -> (tr yolu, en yolu)
    'list': ('', ''), 'venue': ('sahne/', 'venue/'), 'add': ('ekle/', 'add/'),
    'request': ('talep/', 'request/'), 'terms': ('kosullar/', 'terms/'),
}
PRIVACY = {'tr': '/gizlilik.html#sahneler', 'en': '/en/privacy.html#venues'}


def url(lang, key):
    return BASE[lang] + SUB[key][0 if lang == 'tr' else 1]


def rel(from_url, to_url):
    """Bir site yolundan ötekine göreli bağlantı."""
    to = urlsplit(to_url)
    frm_dir = from_url if from_url.endswith('/') else posixpath.dirname(from_url) + '/'
    r = posixpath.relpath(to.path, frm_dir)
    if to.path.endswith('/') and not r.endswith('/'):
        r += '/'
    if r == './':
        r = './'
    return r + (('?' + to.query) if to.query else '') + (('#' + to.fragment) if to.fragment else '')


def shell(lang, page_url):
    html = (ROOT / SRC[lang].strip('/') / 'index.html').read_text(encoding='utf-8')
    head_links = re.search(r'<link href="[^"]*fonts\.css".*?</head>', html, re.S).group(0)
    header = re.search(r'<header class="top">.*?</header>', html, re.S).group(0)
    footer = re.search(r'<footer class="ft">.*?</footer>', html, re.S).group(0)

    def fix(m):
        attr, val = m.group(1), m.group(2)
        if re.match(r'^(https?:|mailto:|#|data:)', val):
            return m.group(0)
        absu = urljoin(SITE + SRC[lang], val)
        return f'{attr}="{rel(page_url, urlsplit(absu).path + ("?" + urlsplit(absu).query if urlsplit(absu).query else "") + ("#" + urlsplit(absu).fragment if urlsplit(absu).fragment else ""))}"'

    head_links, header, footer = (re.sub(r'(href|src)="([^"]*)"', fix, x) for x in (head_links, header, footer))
    # Dil seçici: yalnız TR ve EN
    other = 'en' if lang == 'tr' else 'tr'
    key = next(k for k, v in SUB.items() if url(lang, k) == page_url)
    tr_u, en_u = url('tr', key), url('en', key)
    cur = ' aria-current="true"'
    lg = (f'<a href="{rel(page_url, tr_u)}" hreflang="tr" lang="tr"{cur if lang == "tr" else ""}>Türkçe</a>'
          f'<a href="{rel(page_url, en_u)}" hreflang="en" lang="en"{cur if lang == "en" else ""}>English</a>')
    header = re.sub(r'<div class="lgrid">.*?</div>', f'<div class="lgrid">{lg}</div>', header, flags=re.S)
    footer = re.sub(r'<div class="wrap flangs">.*?</div>',
                    f'<div class="wrap flangs"><a href="{rel(page_url, url(other, key))}" hreflang="{other}" lang="{other}">{"English" if other == "en" else "Türkçe"}</a></div>',
                    footer, flags=re.S)
    head_links = head_links.replace('</head>', '')
    return head_links, header, footer, tr_u, en_u


def page(lang, key, title, desc, body, robots='index,follow', script=True):
    p = url(lang, key)
    head_links, header, footer, tr_u, en_u = shell(lang, p)
    links = {k: rel(p, url(lang, k)) for k in SUB}
    links['privacy'] = rel(p, PRIVACY[lang])
    links['app'] = rel(p, '/indir/' if lang == 'tr' else '/en/download/')
    links['data'] = rel(p, '/sahneler/veri.json')
    links['files'] = rel(p, '/sahneler/dosyalar/')
    links['foto'] = rel(p, '/assets/sahne-foto/')
    import json
    data = json.dumps(links, ensure_ascii=False).replace('"', '&quot;')
    body = body.replace('{{links}}', data)
    for k, v in links.items():
        body = body.replace('{{' + k + '}}', v)
    a = rel(p, '/assets/')
    scripts = (f'<script src="{a}sahneler-config.js?v={VER}"></script><script type="module" src="{a}sahneler.js?v={VER}"></script>' if script else '')
    out = f'''<!doctype html><html lang="{lang}" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title><meta name="description" content="{desc}"><meta name="robots" content="{robots}"><link rel="canonical" href="{SITE}{p}">
<link rel="alternate" hreflang="tr" href="{SITE}{tr_u}"><link rel="alternate" hreflang="en" href="{SITE}{en_u}"><link rel="alternate" hreflang="x-default" href="{SITE}{en_u}">
<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{SITE}{p}"><meta property="og:image" content="{SITE}/assets/og.png"><meta name="twitter:card" content="summary_large_image">
{head_links}<link rel="stylesheet" href="{a}sahneler.css?v={VER}"></head><body class="l-{lang}"><a class="skip" href="#main">{"İçeriğe geç" if lang == "tr" else "Skip to content"}</a>{header}{body}
{footer}
<script src="{a}site.js?v=3ara" defer></script>{scripts}
</body></html>
'''
    dest = ROOT / p.strip('/') / 'index.html'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(out, encoding='utf-8')
    print('yazıldı', dest.relative_to(ROOT))


def steps(items):
    return '<ol class="s-steps">' + ''.join(f'<li><span><b>{a}</b>{b}</span></li>' for a, b in items) + '</ol>'


STEPS = {
    'tr': {
        'list': [('Sahne gönderir', 'Planını, şartnamesini, DWG ya da MVR dosyasını formla iletir.'), ('LampOff teyit eder', 'Sahneyle teyit eder, dosyaları kontrol edip yayınlarız.'), ('Herkes bakar', 'Işıkçılar ve prodüksiyonlar ücretsiz görür ve indirir.')],
        'request': [('Formu doldurun', 'Sahnenizi ve neye ihtiyacınız olduğunu yazın.'), ('Size dönelim', '3 iş günü içinde kapsam ve fiyatla.'), ('Çizelim', 'Planı, şartnameyi ve MVR dosyasını hazırlayıp onayınıza sunalım.'), ('Yayınlayalım', 'Onaylarsanız kütüphanede “LampOff çizdi” etiketiyle görünür.')],
    },
    'en': {
        'list': [('A venue submits', 'Its plan, tech spec, DWG or MVR file, via the form.'), ('LampOff verifies', 'We confirm with the venue, check the files and publish.'), ('Anyone can view', 'Designers and productions view and download for free.')],
        'request': [('Fill in the form', 'Tell us about your venue and what you need.'), ('We reply', 'Within 3 business days, with scope and price.'), ('We draw', 'Plan, tech spec and MVR file, sent for your approval.'), ('We publish', 'Once you approve, it appears in the library with a “Drawn by LampOff” badge.')],
    },
}


def hero(kicker, h1, lead, extra=''):
    return f'<div class="dlhero"><div class="wrap"><p class="kicker">{kicker}</p><h1>{h1}</h1><p class="lead">{lead}</p>{extra}</div></div>'


TYPES = {
    'tr': [('theatre', 'Tiyatro'), ('concert', 'Konser salonu'), ('club', 'Kulüp'), ('outdoor', 'Açık hava'), ('multi', 'Çok amaçlı salon'), ('tv', 'TV stüdyosu'), ('other', 'Diğer')],
    'en': [('theatre', 'Theatre'), ('concert', 'Concert hall'), ('club', 'Club'), ('outdoor', 'Outdoor'), ('multi', 'Multi-purpose hall'), ('tv', 'TV studio'), ('other', 'Other')],
}

TX = {
 'tr': dict(
  list_title='Sahne çizimleri kütüphanesi – LampOff',
  list_desc='Türkiye ve dünyadaki sahnelerin planları, teknik şartnameleri ve DWG/MVR çizimleri. Sahneler kendi çizimlerini ekler, herkes ücretsiz bakar.',
  list_kicker='Sahne kütüphanesi', list_h1='Sahnelerin çizimleri tek yerde.',
  list_lead='Sahne planları, teknik şartnameler, DWG ve MVR dosyaları. Sahneler kendi çizimlerini ekler, biz kontrol edip yayınlarız, herkes ücretsiz bakar.',
  add_btn='Sahnenizi ekleyin', req_btn='Çizimi LampOff hazırlasın',
  venue_title='Sahne – LampOff sahne kütüphanesi', venue_desc='Sahne planı, teknik şartname ve çizimler.',
  add_title='Sahnenizi ekleyin – LampOff', add_desc='Sahnenizin planını ve teknik şartnamesini LampOff sahne kütüphanesine ekleyin.',
  add_kicker='Sahne kütüphanesi', add_h1='Sahnenizi ekleyin.',
  add_lead='Sahnenizin ölçülerini ve teknik bilgilerini girin; 3D modelini LampOff’ta biz çizelim. Sahnenizle teyit ettikten sonra yayınlarız. Yalnızca sahne adına yetkili kişiler başvurabilir.',
  req_title='Sahne çizimi talebi – LampOff', req_desc='Sahnenizin planını, teknik şartnamesini ve MVR dosyasını LampOff hazırlasın.',
  req_kicker='Sahne kütüphanesi', req_h1='Sahnenizin çizimini biz hazırlayalım.',
  req_lead='Güncel planınız yoksa ya da eski çizimlerinizin MVR ve LampOff formatında olmasını istiyorsanız, sahnenizi biz çizelim.',
  terms_title='Sahne kütüphanesi kullanım koşulları – LampOff', terms_desc='LampOff sahne kütüphanesine yükleme ve kullanım koşulları.',
 ),
 'en': dict(
  list_title='Venue drawings library – LampOff',
  list_desc='Stage plans, technical specifications and DWG/MVR drawings of venues in Turkey and worldwide. Venues add their own drawings, anyone can view them for free.',
  list_kicker='Venue library', list_h1='Venue drawings in one place.',
  list_lead='Stage plans, technical specifications, DWG and MVR files. Venues add their own drawings, we review and publish them, and anyone can view them for free.',
  add_btn='Add your venue', req_btn='Have LampOff draw it',
  venue_title='Venue – LampOff venue library', venue_desc='Stage plan, technical specification and drawings.',
  add_title='Add your venue – LampOff', add_desc='Add your venue’s stage plan and technical specification to the LampOff venue library.',
  add_kicker='Venue library', add_h1='Add your venue.',
  add_lead='Enter your venue’s measurements and technical details, and we draw its 3D model in LampOff. We publish after confirming with your venue. Only people authorised by the venue may submit.',
  req_title='Request a venue drawing – LampOff', req_desc='Have LampOff prepare your venue’s stage plan, technical specification and MVR file.',
  req_kicker='Venue library', req_h1='Let us draw your venue.',
  req_lead='No up-to-date plan, or want your old drawings in MVR and LampOff format? Let us draw your venue.',
  terms_title='Venue library terms of use – LampOff', terms_desc='Terms for uploading to and using the LampOff venue library.',
 ),
}


HONEY = '<input type="text" name="_honey" tabindex="-1" autocomplete="off" class="yhp" aria-hidden="true">'


def consent(lang, what_tr, what_en):
    if lang == 'tr':
        return f'<label class="ychk"><input type="checkbox" name="kvkk_rizasi" value="evet" required><span><a href="{{{{privacy}}}}" target="_blank">Aydınlatma metnini</a> okudum; {what_tr} FormSubmit aracılığıyla ABD’deki sunucular üzerinden LampOff’a e-postayla iletilmesine açık rıza veriyorum. <em class="s-req">zorunlu</em></span></label>'
    return f'<label class="ychk"><input type="checkbox" name="kvkk_rizasi" value="evet" required><span>I have read the <a href="{{{{privacy}}}}" target="_blank">privacy notice</a> and consent to {what_en} reaching LampOff by email via FormSubmit, whose servers are in the USA. <em class="s-req">required</em></span></label>'


REQNOTE_TR = 'Zorunlu alanlar <em class="s-req">zorunlu</em> etiketiyle işaretli: sahne ve sizin bilgileriniz, A, B, F ölçüleri ve en sondaki onaylar. Geri kalan her şey isteğe bağlı; bilirseniz yazın.'
REQNOTE_EN = 'Required fields are marked <em class="s-req">required</em>: venue and your details, measurements A, B, F and the confirmations at the end. Everything else is optional; fill it in if you know it.'


def num(L, name, tr, en, hint_tr='', hint_en='', rng='0.2-200', letter='', req=False):
    tag = f'<i class="s-let">{letter}</i>' if letter else ''
    hint = f'<small class="s-hint">{L(hint_tr, hint_en)}</small>' if (hint_tr or hint_en) else ''
    star = (' <em class="s-req">' + L('zorunlu', 'required') + '</em>') if req else ''
    rq = ' required' if req else ''
    return f'<label><span>{tag}{L(tr, en)}{star}</span><span class="s-unit"><input name="{name}" inputmode="decimal" maxlength="8" data-range="{rng}"{rq}><em>m</em></span>{hint}</label>'


def diagram(L):
    t = lambda a, b: L(a, b)
    o = '#f29a1f'
    def dim(x1, y1, x2, y2, lab, lx, ly):  # ölçü çizgisi: uçlarda kısa dik çizgiler + harf
        if y1 == y2:
            ends = f'M{x1} {y1-5}v10M{x2} {y2-5}v10'
        else:
            ends = f'M{x1-5} {y1}h10M{x2-5} {y2}h10'
        return (f'<path d="M{x1} {y1}L{x2} {y2}{ends}" stroke="{o}" stroke-width="1.5" fill="none"/>'
                f'<circle cx="{lx}" cy="{ly}" r="10" fill="#0d0f12" stroke="{o}"/><text x="{lx}" y="{ly+4.5}" text-anchor="middle">{lab}</text>')
    g = '#5f6670'
    return f'''<figure class="s-diag" aria-label="{t("Ölçü çizimi", "Measurement drawing")}">
<svg viewBox="0 0 660 330" role="img"><title>{t("Sahne ölçüleri: üstten plan ve yandan kesit", "Stage measurements: plan and section")}</title>
<g fill="none" stroke="{g}" stroke-width="1.5">
<rect x="40" y="30" width="270" height="260"/>
<rect x="60" y="45" width="230" height="105" fill="#1a1d22"/>
<path d="M40 150H95M255 150H310" stroke="#eef1f4" stroke-width="4"/>
<rect x="115" y="150" width="120" height="18" fill="#1a1d22"/>
<path d="M75 215h200M75 237h200M75 259h200" stroke-dasharray="4 5"/>
<path d="M105 100h140" stroke="{o}" stroke-width="3"/>
</g>
<g font-family="sans-serif" font-size="12" font-weight="700" fill="{o}">
{dim(60, 38, 290, 38, "A", 175, 38)}
{dim(298, 45, 298, 168, "B", 298, 110)}
{dim(95, 142, 255, 142, "D", 175, 142)}
{dim(244, 150, 244, 168, "H", 262, 160)}
{dim(60, 125, 95, 125, "G", 78, 125)}
{dim(30, 168, 30, 290, "J", 30, 230)}
{dim(40, 300, 310, 300, "I", 175, 300)}
</g>
<g font-family="sans-serif" font-size="11" fill="#8b939c">
<text x="150" y="94">truss / bar</text><text x="150" y="70">{t("sahne", "stage")}</text><text x="150" y="250">{t("seyirci", "audience")}</text>
<text x="40" y="324">{t("Üstten plan", "Plan view")}</text><text x="380" y="324">{t("Yandan kesit", "Side section")}</text>
</g>
<g fill="none" stroke="{g}" stroke-width="1.5">
<path d="M390 40V230H520V270H640"/>
<path d="M520 40V95" stroke="#eef1f4" stroke-width="4"/>
<path d="M400 62H505" stroke="{o}" stroke-width="3"/>
</g>
<g font-family="sans-serif" font-size="12" font-weight="700" fill="{o}">
{dim(530, 230, 530, 270, "C", 548, 250)}
{dim(505, 95, 505, 230, "E", 505, 165)}
{dim(415, 62, 415, 230, "F", 415, 150)}
</g>
<g font-family="sans-serif" font-size="11" fill="#8b939c"><text x="430" y="222">{t("sahne", "stage")}</text><text x="560" y="262">{t("seyirci", "audience")}</text><text x="440" y="56">truss / bar</text><text x="528" y="60">portal</text></g>
</svg>
<figcaption>{t("Harfler aşağıdaki kutulara karşılık gelir. Emin olmadığınız ölçüyü boş bırakın; yaklaşık değer de işe yarar.", "Letters match the boxes below. Leave a measurement empty if you are not sure; an approximate value also helps.")}</figcaption></figure>'''


def rows(L, kind):
    if kind == 'rig':
        head = L('Asma hattı', 'Rigging line')
        cols = [('ad', L('Adı', 'Name'), L('Örn. ön truss', 'e.g. front truss'), 'text'),
                ('tip', L('Tipi', 'Type'), '', ['Truss', L('Sabit bar', 'Fixed bar'), L('Motorlu çubuk', 'Motorised bar'), L('El vinci', 'Hand winch'), L('Zincirli motor', 'Chain hoist')]),
                ('mesafe', L('Sahne kenarından (m)', 'From stage edge (m)'), L('arkaya +, öne −', 'upstage +, downstage −'), 'num'),
                ('uzunluk', L('Uzunluk (m)', 'Length (m)'), '', 'num'),
                ('yukseklik', L('Yükseklik (m)', 'Height (m)'), '', 'num'),
                ('kg', L('Taşıma (kg)', 'Capacity (kg)'), '', 'kg')]
        add = L('+ Hat ekle', '+ Add line')
    else:
        head = L('Cihaz', 'Fixture')
        cols = [('model', L('Marka / model', 'Make / model'), L('Örn. Robe MegaPointe', 'e.g. Robe MegaPointe'), 'text'),
                ('adet', L('Adet', 'Qty'), '', 'int'),
                ('konum', L('Nerede', 'Where'), '', [L('Ön truss', 'Front truss'), L('Orta truss', 'Mid truss'), L('Arka truss', 'Back truss'), L('Yan kule', 'Side tower'), L('Zemin', 'Floor'), 'FOH', L('Depoda', 'In storage')])]
        add = L('+ Cihaz ekle', '+ Add fixture')
    def cell(c):
        k, lab, ph, typ = c
        if isinstance(typ, list):
            inp = f'<select data-k="{k}">' + ''.join(f'<option>{o}</option>' for o in typ) + '</select>'
        else:
            im = ' inputmode="decimal"' if typ in ('num', 'kg', 'int') else ''
            inp = f'<input data-k="{k}"{im} maxlength="80" placeholder="{ph}">'
        return f'<label><span>{lab}</span>{inp}</label>'
    tpl = f'<div class="s-row" data-kind="{kind}">' + ''.join(cell(c) for c in cols) + f'<button type="button" class="s-del" aria-label="{L("Satırı sil", "Remove row")}">×</button></div>'
    return f'<div class="s-rows" data-kind="{kind}" data-head="{head}"><template>{tpl}</template></div><button type="button" class="btn s-addrow" data-kind="{kind}">{add}</button>'


SHOTS = [
 ("1 salon arkasından sahne", "1. Salonun arkasından sahneye", "1. From the back of the hall to the stage", "Tüm sahne ağzı ve iki yan görünsün", "The whole stage opening and both sides"),
 ("2 sahneden salona", "2. Sahneden salona doğru", "2. From the stage to the hall", "Koltuklar, balkon, FOH yeri", "Seating, balcony, FOH position"),
 ("3 kulislerden çapraz", "3. Sağ ve sol kulisten çapraz", "3. Diagonal from each wing", "Kulis genişliği ve perdeler", "Wing width and drapes"),
 ("4 yukarı grid/asma", "4. Yukarı: grid ve asma hatları", "4. Up: grid and hanging positions", "Truss, çubuk, motor ve asma noktaları", "Truss, bars, motors and rigging points"),
 ("5 arka duvar", "5. Sahnenin arka duvarı", "5. Stage back wall", "Perde, ekran ya da siklorama varsa", "Drape, screen or cyclorama if any"),
 ("6 güç panosu", "6. Güç panosu ve prizler", "6. Power distro and sockets", "Etiketler okunacak kadar yakın", "Close enough to read the labels"),
 ("7 yükleme yolu", "7. Yükleme kapısı ve sahneye giden yol", "7. Load-in door and route to stage", "Rampa, asansör, merdiven", "Ramp, lift, stairs"),
]


def shots(L):
    from sahne_foto_rehber import guide_html
    how = L('Nasıl çekilir?', 'How to shoot')
    items = ''.join(f'<div class="s-shot"><label class="ychk"><input type="checkbox" name="fotograflar" value="{v}"><span><b>{L(t1, e1)}</b><small>{L(t2, e2)}</small></span></label>'
                    f'<button type="button" class="s-howto" data-g="{i}">{how}</button></div>' for i, (v, t1, e1, t2, e2) in enumerate(SHOTS))
    return items + '</div>' + guide_html(L, SHOTS) + '<div hidden>'


def add_form(lang):
    tr = lang == 'tr'
    opts = ''.join(f'<option value="{v}">{v}</option>' for k, v in TYPES[lang])
    L = (lambda a, b: a if tr else b)
    why = lambda a, b: f'<p class="s-why">{L(a, b)}</p>'
    return f'''<form class="sform" novalidate>{HONEY}
<div class="s-meter" aria-live="polite"><div class="s-meter-top"><b>{L("3D model için bilgi", "Information for the 3D model")}</b><span class="s-meter-n">0/11</span></div><div class="s-meter-bar"><i></i></div><p class="s-meter-msg">{L("Bu bilgilerle sahnenizi LampOff’ta 3D olarak biz çizeriz; çizim göndermeniz gerekmez. Hepsini bilmeniz de gerekmez, ne kadar çok yazarsanız o kadar doğru kurarız.", "We draw your venue in 3D in LampOff from these details; you do not need to send drawings. You do not need to know everything either; the more you give, the more accurately we build it.")}</p></div>
<p class="s-reqnote">{L(REQNOTE_TR, REQNOTE_EN)}</p>
<fieldset><legend><span class="n">1</span>{L("Sahne", "Venue")}</legend>
<div class="yrow"><label><span>{L("Sahne adı", "Venue name")} <em class="s-req">{L("zorunlu", "required")}</em></span><input name="sahne_adi" required minlength="2" maxlength="120" placeholder="{L("Örn. Kadıköy Sahne", "e.g. Riverside Theatre")}"></label>
<label><span>{L("Sahne tipi", "Venue type")}</span><select name="sahne_tipi">{opts}</select></label></div>
<div class="yrow"><label><span>{L("Şehir", "City")} <em class="s-req">{L("zorunlu", "required")}</em></span><input name="sehir" required maxlength="80"></label>
<label><span>{L("Ülke", "Country")}</span><input name="ulke" maxlength="60" value="{L("Türkiye", "")}"></label></div>
<div class="yrow"><label><span>{L("Sahnenin web sitesi", "Venue website")} <em class="s-req">{L("zorunlu", "required")}</em></span><input type="url" name="web_sitesi" required maxlength="300" placeholder="https://"></label>
<label><span>{L("Sahnenin santral / iletişim telefonu", "Venue switchboard / public phone")}</span><input type="tel" name="sahne_telefonu" maxlength="40"></label></div>
</fieldset>
<fieldset><legend><span class="n">2</span>{L("Siz", "You")}<small>{L("yayınlanmaz, sadece teyit için", "not published, only for verification")}</small></legend>
<div class="yrow"><label><span>{L("Adınız", "Your name")} <em class="s-req">{L("zorunlu", "required")}</em></span><input name="gonderen_ad" required minlength="2" maxlength="120" autocomplete="name"></label>
<label><span>{L("Sahnedeki göreviniz", "Your role at the venue")} <em class="s-req">{L("zorunlu", "required")}</em></span><input name="gorev" required maxlength="120" placeholder="{L("Örn. teknik müdür", "e.g. technical manager")}"></label></div>
<label><span>{L("E-postanız", "Your email")} <em class="s-req">{L("zorunlu", "required")}</em><small class="s-hint">{L("Sahnenin alan adındaki kurumsal adresiniz teyidi hızlandırır.", "A company address on the venue’s domain speeds up verification.")}</small></span><input type="email" name="gonderen_email" required maxlength="120" autocomplete="email"></label>
</fieldset>
<fieldset><legend><span class="n">3</span>{L("Sahne ölçüleri", "Stage measurements")}<small>{L("yalnız A, B ve F zorunlu", "only A, B and F are required")}</small></legend>
{why("Üç ölçü yeter: genişlik (A), derinlik (B) ve asma yüksekliği (F). Metre cinsinden; yaklaşık değer de olur.", "Three measurements are enough: width (A), depth (B) and rig height (F). In metres; approximate is fine.")}
{diagram(L)}
<div class="yrow3">{num(L, "sahne_genislik", "Sahne genişliği", "Stage width", "Kullanılabilir sahne, duvardan duvara", "Usable stage, wall to wall", "1-120", "A", True)}
{num(L, "sahne_derinlik", "Sahne derinliği", "Stage depth", "Sahne kenarından arka duvara", "Stage edge to back wall", "1-120", "B", True)}
{num(L, "grid_yukseklik", "Asma (grid) yüksekliği", "Grid / rig height", "Sahne zemininden en yüksek asma noktasına", "Stage floor to highest rigging point", "2-60", "F", True)}</div>
<details class="s-more s-more-in"><summary>{L("Diğer ölçüler: sahne yüksekliği, portal, kulis (bilirseniz)", "Other measurements: stage height, proscenium, wings (if you know)")}</summary>
<div class="yrow">{num(L, "sahne_yuksekligi", "Sahne yüksekliği", "Stage height", "Seyirci zemininden sahne zeminine; düz zeminse 0", "Audience floor to stage floor; 0 if flat", "0-5", "C")}
{num(L, "kulis", "Yan kulis genişliği", "Wing width", "Bir taraf; iki taraf farklıysa notlara yazın", "One side; note it if the sides differ", "0-40", "G")}</div>
<label class="ychk"><input type="checkbox" name="portal_yok" value="evet" data-key="portal_yok"><span>{L("Portal (sahne ağzı) yok, açık sahne", "No proscenium, open stage")}</span></label>
<div class="yrow3 s-portal">{num(L, "portal_genislik", "Portal genişliği", "Proscenium width", "Sahne ağzının açıklığı", "Opening width", "1-80", "D")}
{num(L, "portal_yukseklik", "Portal yüksekliği", "Proscenium height", "Sahne zemininden portalın üstüne", "Stage floor to top of opening", "1-40", "E")}
{num(L, "onsahne", "Önsahne derinliği", "Apron depth", "Portalın önünde kalan kısım", "Part in front of the proscenium", "0-20", "H")}</div>
</details>
</fieldset>
<fieldset><legend><span class="n">4</span>{L("Fotoğraflar ve dosyalar", "Photos and files")}<small class="s-opt">{L("bilirseniz iyi olur", "good to have")}</small></legend>
{why("Çiziminiz yoksa sorun değil: ölçüler ve birkaç fotoğrafla sahnenizi LampOff’ta 3D olarak biz çizeriz. Fotoğraflar şekli, yerleşimi ve renkleri gösterir; ölçüleri yukarıdaki sayılardan alırız.", "No drawings? No problem: from the measurements and a few photos we draw your venue in 3D in LampOff. Photos show shape, layout and colours; sizes come from the numbers above.")}
<p class="s-hint">{L("Telefonla, yatay ve geniş açıyla çekin. Her maddenin yanındaki “Nasıl çekilir?” ile doğru ve yanlış örnekleri görebilirsiniz. Çektiklerinizi işaretleyin:", "Shoot with a phone, landscape and wide. Tap “How to shoot” next to each item to see right and wrong examples. Tick the ones you took:")} <button type="button" class="s-howto s-howto-all" data-g="0">{L("Örnekleri gör", "See examples")}</button></p>
<div class="s-shots">{shots(L)}</div>
<ul class="s-tips"><li>{L("Kadrajda kimse olmasın.", "Keep people out of the frame.")}</li><li>{L("Bir fotoğrafa şerit metre ya da boyunu bildiğiniz bir şey (ör. 2 m’lik truss, kapı) girerse ölçüleri daha iyi doğrularız.", "A tape measure or something of known size (e.g. a 2 m truss, a door) in a photo helps us check sizes.")}</li><li>{L("Varsa ölçekli plan (PDF/DWG), MVR ya da 3D modeli de ekleyin.", "Add a scaled plan (PDF/DWG), MVR or 3D model if you have one.")}</li><li>{L("Paylaşmayın: tahliye, güvenlik ya da bina sistemleri planları, kişisel veri.", "Do not share: evacuation, security or building-systems plans, personal data.")}</li></ul>
<label><span>{L("Fotoğraf ve dosyaların paylaşım bağlantısı (Google Drive, Dropbox, WeTransfer, iCloud…)", "Share link to photos and files (Google Drive, Dropbox, WeTransfer, iCloud…)")}</span><input type="url" name="dosya_baglantisi" maxlength="600" placeholder="https://"></label>
<p class="s-hint">{L("Bağlantı oluşturamıyorsanız fotoğrafları formu gönderdikten sonra info@lampofflighting.com adresine e-postayla atın, konuya sahne adını yazın.", "Can’t make a link? After submitting, email the photos to info@lampofflighting.com with the venue name in the subject.")}</p>
</fieldset>
<details class="s-more"><summary><b>{L("Daha fazlasını biliyor musunuz?", "Know more?")}</b> <span>{L("Salon, asma noktaları, elektrik, ışık parkı, yükleme. Hepsi isteğe bağlı; ne kadar çok yazarsanız model o kadar doğru olur.", "Hall, rigging, power, house lighting, load-in. All optional; the more you add, the more accurate the model.")}</span></summary>
<fieldset><legend><span class="n">+</span>{L("Salon", "Auditorium")}<small class="s-opt">{L("bilirseniz iyi olur", "good to have")}</small></legend>
{why("Seyirci alanı 3D'de salonu ve ışığın seyirciden nasıl göründüğünü kurmamızı sağlar.", "The audience area lets us build the hall and show how the light looks from the seats.")}
<div class="yrow3">{num(L, "salon_genislik", "Salon genişliği", "Hall width", "", "", "2-200", "I")}
{num(L, "salon_derinlik", "Salon derinliği", "Hall depth", "Sahne kenarından arka duvara", "Stage edge to back wall", "2-300", "J")}
{num(L, "tavan", "Salon tavan yüksekliği", "Hall ceiling height", "", "", "2-80")}</div>
<div class="yrow3"><label><span>{L("Koltuk / kapasite", "Seats / capacity")}</span><input name="kapasite" inputmode="numeric" maxlength="7" data-key="kapasite"></label>
<label><span>{L("Balkon", "Balcony")}</span><select name="balkon" data-key="balkon"><option value="">{L("Yok", "None")}</option><option>{L("1 balkon", "1 balcony")}</option><option>{L("2 ya da daha fazla", "2 or more")}</option></select></label>
{num(L, "foh_mesafe", "FOH masası mesafesi", "FOH position distance", "Sahne kenarından", "From stage edge", "1-150")}</div>
</fieldset>
<fieldset><legend><span class="n">+</span>{L("Asma noktaları ve trusslar", "Rigging and trusses")}<small class="s-opt">{L("bilirseniz iyi olur", "good to have")}</small></legend>
{why("Her truss ya da bar için bir satır ekleyin. Işıkları nereye asabileceğimizi bunlardan çıkarırız.", "Add one row per truss or bar. This tells us where lights can hang.")}
{rows(L, "rig")}
<div class="yrow"><label><span>{L("Motor / asma noktası sayısı", "Number of motor / rigging points")}</span><input name="nokta_sayisi" inputmode="numeric" maxlength="5" data-key="nokta_sayisi"></label>
<label><span>{L("Nokta başına taşıma (kg)", "Load per point (kg)")}</span><input name="nokta_kg" inputmode="numeric" maxlength="6"></label></div>
</fieldset>
<fieldset><legend><span class="n">+</span>{L("Elektrik", "Power")}<small class="s-opt">{L("bilirseniz iyi olur", "good to have")}</small></legend>
{why("Kaç cihaz bağlanabileceğini ve dimmer / dağıtım planını buna göre yaparız.", "We plan how many fixtures can be connected and the distribution from this.")}
<div class="yrow3"><label><span>{L("Işık için ana güç (A)", "Main lighting supply (A)")}</span><input name="guc_amper" inputmode="numeric" maxlength="6" data-key="guc_amper" placeholder="{L("Örn. 125", "e.g. 125")}"></label>
<label><span>{L("Faz", "Phases")}</span><select name="faz"><option>{L("3 faz", "3-phase")}</option><option>{L("1 faz", "1-phase")}</option><option value="">{L("Bilmiyorum", "Not sure")}</option></select></label>
<label><span>{L("Bağlantı tipleri", "Connectors")}</span><input name="soketler" maxlength="200" placeholder="{L("Örn. 2 × 125 A CEE, 4 × 32 A CEE", "e.g. 2 × 125 A CEE, 4 × 32 A CEE")}"></label></div>
<label><span>{L("Güç sahnenin neresinde?", "Where is the power on stage?")}</span><input name="guc_konum" maxlength="200" placeholder="{L("Örn. sahne solu arka köşe", "e.g. stage left, upstage corner")}"></label>
</fieldset>
<fieldset><legend><span class="n">+</span>{L("Mevcut ışık parkı ve kontrol", "House lighting and control")}<small class="s-opt">{L("bilirseniz iyi olur", "good to have")}</small></legend>
{why("Sahnenin kendi cihazlarını yazın; bunlar LampOff projesine hazır gelir.", "List the venue’s own fixtures; they come ready in the LampOff project.")}
{rows(L, "fix")}
<div class="yrow3"><label><span>{L("Işık masası", "Lighting console")}</span><input name="konsol" maxlength="120" data-key="konsol" placeholder="{L("Örn. grandMA3 light", "e.g. grandMA3 light")}"></label>
<label><span>{L("DMX hat / universe sayısı", "DMX lines / universes")}</span><input name="dmx" inputmode="numeric" maxlength="4"></label>
<label><span>{L("Ağ", "Network")}</span><select name="ag"><option value="">{L("Yok / bilmiyorum", "None / not sure")}</option><option>Art-Net</option><option>sACN</option><option>{L("İkisi de", "Both")}</option></select></label></div>
</fieldset>
<fieldset><legend><span class="n">+</span>{L("Yükleme ve erişim", "Load-in and access")}<small class="s-opt">{L("bilirseniz iyi olur", "good to have")}</small></legend>
<div class="yrow3">{num(L, "kapi_genislik", "Yükleme kapısı genişliği", "Load-in door width", "", "", "0.5-20")}
{num(L, "kapi_yukseklik", "Yükleme kapısı yüksekliği", "Load-in door height", "", "", "0.5-20")}
<label><span>{L("Sahneye ulaşım", "Access to stage")}</span><select name="erisim"><option>{L("Aynı seviye", "Same level")}</option><option>{L("Rampa", "Ramp")}</option><option>{L("Yük asansörü", "Goods lift")}</option><option>{L("Merdiven", "Stairs")}</option></select></label></div>
</fieldset>
</details>
<fieldset><legend><span class="n">5</span>{L("Son olarak", "Finally")}</legend>
<label><span>{L("Eklemek istediğiniz başka bir şey var mı?", "Anything else to add?")}</span><textarea name="notlar" maxlength="4000" placeholder="{L("Örn. sahne solu kulis daha dar, arka duvar siyah perde", "e.g. stage-left wing is narrower, black back drape")}"></textarea></label>
<label><span>{L("Sayfada yayınlanacak teknik iletişim e-postası (kurumsal adres önerilir)", "Technical contact email to publish (use a company address)")}</span><input type="email" name="yayinlanacak_email" maxlength="120"></label>
<label class="ychk"><input type="checkbox" name="yetki_beyani" value="evet" required><span>{L("Bu sahne adına başvurmaya yetkiliyim ve dosyaların hak sahibiyim ya da hak sahibinden izin aldım.", "I am authorised to submit on behalf of this venue, and I own the rights to these files or have permission from the rights holder.")} <em class="s-req">{L("zorunlu", "required")}</em></span></label>
<label class="ychk"><input type="checkbox" name="kosullar" value="evet" required><span>{L('<a href="{{terms}}" target="_blank">Kullanım koşullarını</a> okudum; dosyaların koşullardaki lisansla herkese açık yayınlanmasını kabul ediyorum.', 'I have read the <a href="{{terms}}" target="_blank">terms of use</a> and agree that the files are published under the licence in the terms.')} <em class="s-req">{L("zorunlu", "required")}</em></span></label>
{consent(lang, "bu formdaki bilgilerin", "the details in this form")}
</fieldset>
<button class="btn go" type="submit">{L("Gönder", "Submit")}</button><p class="ymsg" hidden></p>
</form>'''


def req_form(lang):
    tr = lang == 'tr'
    L = (lambda a, b: a if tr else b)
    return f'''<form class="sform" novalidate>{HONEY}
<div class="yrow"><label><span>{L("Sahne adı", "Venue name")} <em class="s-req">{L("zorunlu", "required")}</em></span><input name="sahne_adi" required minlength="2" maxlength="120"></label>
<label><span>{L("Şehir", "City")} <em class="s-req">{L("zorunlu", "required")}</em></span><input name="sehir" required maxlength="80"></label></div>
<div class="yrow"><label><span>{L("Adınız", "Your name")} <em class="s-req">{L("zorunlu", "required")}</em></span><input name="ad" required minlength="2" maxlength="120" autocomplete="name"></label>
<label><span>{L("Ülke", "Country")}</span><input name="ulke" maxlength="60" value="{L("Türkiye", "")}"></label></div>
<div class="yrow"><label><span>E-posta <em class="s-req">{L("zorunlu", "required")}</em></span><input type="email" name="email" required maxlength="120" autocomplete="email"></label>
<label><span>{L("Telefon (isteğe bağlı)", "Phone (optional)")}</span><input type="tel" name="telefon" maxlength="40" autocomplete="tel"></label></div>
<label><span>{L("Ne istiyorsunuz? (plan, teknik şartname, MVR, 3D model; sahnenin kabaca boyutu)", "What do you need? (plan, tech spec, MVR, 3D model; rough stage size)")} <em class="s-req">{L("zorunlu", "required")}</em></span><textarea name="istek" required minlength="5" maxlength="4000"></textarea></label>
<label class="ychk"><input type="checkbox" name="elde_cizim_var" value="evet"><span>{L("Elimizde eski çizim ya da ölçü var", "We have old drawings or measurements")}</span></label>
{consent(lang, "bilgilerimin bu talebe cevap vermek için kullanılmasına ve", "my details being used to answer this request and")}
<button class="btn go" type="submit">{L("Talebi gönder", "Send request")}</button><p class="ymsg" hidden></p>
</form>'''


def terms(lang):
    if lang == 'tr':
        return '''<main id="main" class="doc"><h1>Sahne kütüphanesi kullanım koşulları</h1><p class="meta">Son güncelleme: 10 Aralık 2026</p>
<p>Bu koşullar lampofflighting.com/sahneler adresindeki sahne kütüphanesine (bundan sonra “kütüphane”) dosya gönderenler ve kütüphaneyi kullananlar için geçerlidir. Kütüphaneyi Melis Karaman (“LampOff”) işletir. İletişim: <a href="mailto:info@lampofflighting.com">info@lampofflighting.com</a>.</p>
<h2>LampOff’un rolü</h2><p>LampOff, sahnelerin kendi gönderdiği bilgi ve dosyaları kontrol edip yayınlar. Gönderilen içeriğin doğruluğundan ve hukuka uygunluğundan gönderen sorumludur. LampOff her başvuruyu yayından önce sahneyle teyit etmeye çalışır ve kontrol eder, ama bu kontrol içeriğin doğru ya da eksiksiz olduğunu garanti etmez.</p>
<h2>Kimler başvurabilir</h2><p>Yalnızca ilgili sahnenin işletmecisi ya da onun adına yetkili kişiler başvurabilir. Başvuran adını, sahnedeki görevini ve iletişim bilgilerini verir; sahne adına başvurma yetkisi olduğunu, dosyaların hak sahibi olduğunu ya da hak sahibinden (ör. çizimi yapan mimar veya tasarımcı) izin aldığını beyan eder. LampOff, sahnenin isteği ve onayıyla sahne adına çizim ve 3D model hazırlayıp yayınlayabilir; bunlar “LampOff tarafından hazırlandı” etiketiyle gösterilir. Bilgileri sahnenin kendisiyle (ör. kurumsal e-posta adresi ya da sahnenin herkese açık telefonu üzerinden) teyit ettiğimiz sahneler “Sahne doğruladı” etiketiyle gösterilir.</p>
<h2>Yüklenebilecek içerik</h2><ul><li>Sahne ve teknik alan planları, kesitler, teknik şartnameler, ışık ve ses parkı listeleri, DWG/DXF/MVR dosyaları, 3D modeller (GLB), sahne fotoğrafları.</li><li>Yüklenmemesi gerekenler: tahliye, güvenlik ve bina sistemleri planları; kişilerin tanınabildiği fotoğraflar; kişisel veri (yetkili kişi adı, kişisel telefon gibi); başkasına ait olup izni alınmamış çizimler; zararlı yazılım.</li></ul>
<h2>Lisans</h2><p>Gönderen, gönderdiği dosya ve bilgiler için LampOff’a dünya çapında, ücretsiz, münhasır olmayan, yükleme yayında kaldıkça süren bir lisans verir: içeriği barındırma, görüntüleme için biçimini dönüştürme (ör. önizleme), yüklenen planlardan sahnenin 3D modelini hazırlama ve bunları kütüphanede ve LampOff uygulamalarında herkese açık yayınlama. LampOff’un hazırladığı 3D model, sahne onayladıktan sonra yayınlanır. Ziyaretçiler, kütüphanedeki içeriği bir prodüksiyonu planlamak amacıyla görüntüleyebilir, indirebilir ve kendi çalışmalarında (ör. ışık planı, rider) kullanabilir. İçeriğin kendisini satmak, başka bir veritabanında toplu yeniden yayınlamak ya da sahneyi yanıltıcı biçimde temsil etmek yasaktır. Telif hakkı hak sahibinde kalır.</p>
<h2>Önemli güvenlik uyarısı</h2><p>Asma noktası, yük kapasitesi, elektrik ve ölçü bilgileri sahne tarafından verilir ve değişmiş olabilir. Bu bilgilere dayanarak kurulum yapmadan önce her zaman sahnenin teknik ekibiyle teyit edin. LampOff, kütüphanedeki bilgilerin kullanımından doğan zararlardan, kanunen sınırlanamayan haller dışında sorumlu değildir.</p>
<h2>Onay, ret ve kaldırma</h2><p>Hiçbir başvuru kendiliğinden yayınlanmaz. Bu koşullara uymayan, eksik ya da şüpheli başvuruları yayınlamayız ve gerekçesini gönderene e-postayla bildiririz. Yayındaki bir içerik hakkında sahne, hak sahibi ya da herhangi biri her sahne sayfasındaki “Hatalı ya da izinsiz içerik bildir” formuyla veya <a href="mailto:info@lampofflighting.com">info@lampofflighting.com</a> adresinden bildirimde bulunabilir. Usulüne uygun bildirimleri inceler, hukuka aykırı bulduğumuz içeriği yayından kaldırır ve kararımızı gerekçesiyle bildiririz. Kişilik hakkı ihlali başvurularına en geç 24 saat içinde cevap veririz. Kararımıza itiraz etmek için aynı adrese yazabilirsiniz.</p>
<h2>Kayıtlar</h2><p>Başvuru ve bildirim e-postalarını, yayınlanan içeriğin kaynağını gösterebilmek için içerik yayında kaldıkça saklarız. Kişisel verilerin işlenmesi için <a href="../../gizlilik.html#sahneler">gizlilik politikasına</a> bakın.</p>
<h2>Kötüye kullanım</h2><p>Koşulları tekrar tekrar ihlal edenlerin başvurularını kabul etmeyebiliriz.</p>
<h2>Değişiklikler ve uygulanacak hukuk</h2><p>Bu koşulları değiştirirsek güncel hâli bu sayfada yayınlanır. Bu koşullara Türkiye Cumhuriyeti hukuku uygulanır; tüketicilerin kendi ülkelerindeki zorunlu hakları saklıdır.</p></main>'''
    return '''<main id="main" class="doc"><h1>Venue library terms of use</h1><p class="meta">Last updated: 10 December 2026</p>
<p>These terms apply to anyone who submits to or uses the venue library at lampofflighting.com/en/venues (the “library”). The library is operated by Melis Karaman (“LampOff”), Turkey. Contact and single point of contact: <a href="mailto:info@lampofflighting.com">info@lampofflighting.com</a> (English or Turkish).</p>
<h2>LampOff’s role</h2><p>LampOff reviews and publishes information and files submitted by venues. The submitter is responsible for the accuracy and lawfulness of the content. LampOff tries to confirm every submission with the venue and reviews it before publication, but this review does not guarantee that content is correct or complete.</p>
<h2>Who may submit</h2><p>Only the venue operator or people authorised by it. The submitter gives their name, role at the venue and contact details, and confirms that they are authorised to submit on behalf of the venue and that they own the rights to the files or have permission from the rights holder (for example the architect or designer who made the drawing). At a venue’s request and with its approval, LampOff may prepare and publish drawings and 3D models on the venue’s behalf; these are shown with a “Prepared by LampOff” badge. Venues whose information we have confirmed with the venue itself (for example via a company email address or the venue’s public phone number) are shown with a “Verified by venue” badge.</p>
<h2>What may be uploaded</h2><ul><li>Stage and technical-area plans, sections, technical specifications, lighting and sound inventories, DWG/DXF/MVR files, 3D models (GLB), photos of the stage.</li><li>Not allowed: evacuation, security and building-systems plans; photos in which people can be recognised; personal data (such as a staff member’s name or private phone number); drawings owned by others without permission; malware.</li></ul>
<h2>Licence</h2><p>The submitter grants LampOff a worldwide, royalty-free, non-exclusive licence, lasting as long as the upload is published, to host the content, convert its format for display (e.g. previews), build a 3D model of the venue from the uploaded plans, and publish these openly in the library and in LampOff apps. A 3D model prepared by LampOff is published only after the venue approves it. Visitors may view and download library content and use it in their own work (e.g. lighting plots, riders) to plan a production. Selling the content itself, bulk republishing it in another database, or misrepresenting the venue is not allowed. Copyright stays with the rights holder.</p>
<h2>Important safety notice</h2><p>Rigging, load, power and dimension data are provided by the venue and may have changed. Always confirm them with the venue’s technical team before load-in. Except where liability cannot be limited by law, LampOff is not liable for damage arising from the use of library information.</p>
<h2>Review, rejection and removal</h2><p>Nothing is published automatically. We do not publish submissions that break these terms or are incomplete or suspicious, and tell the submitter why by email. Anyone (the venue, a rights holder or any other person) can report published content with the “Report wrong or unauthorised content” form on each venue page or by writing to <a href="mailto:info@lampofflighting.com">info@lampofflighting.com</a>. We review reports, remove content we find unlawful or in breach of these terms, and give a statement of reasons to the uploader and, where we have their email, the reporter. You can contest our decision by writing to the same address.</p>
<h2>Records</h2><p>We keep submission and report emails for as long as the related content is published, so we can show where it came from. For personal data, see the <a href="../../privacy.html#venues">privacy policy</a>.</p>
<h2>Abuse</h2><p>We may refuse submissions from repeat offenders.</p>
<h2>Changes and governing law</h2><p>If we change these terms, the current version is published on this page. These terms are governed by the laws of the Republic of Turkey; mandatory consumer rights in your own country are not affected.</p></main>'''


def build():
    for lang in ('tr', 'en'):
        t = TX[lang]
        tr = lang == 'tr'
        ctas = f'<div class="s-intro"><a class="btn go" href="{{{{add}}}}">{t["add_btn"]}</a><a class="btn" href="{{{{request}}}}">{t["req_btn"]}</a></div>'
        page(lang, 'list', t['list_title'], t['list_desc'],
             '<main id="main" class="pg">' + hero(t['list_kicker'], t['list_h1'], t['list_lead'], ctas) +
             '<div class="wrap soonbody">' + steps(STEPS[lang]['list']) + '<div data-s-page="list" data-s-links="{{links}}"></div>'
             f'<p class="tnote">{"Yayınlanan bilgiler sahnelere aittir; kurulumdan önce sahneyle teyit edin." if tr else "Published information comes from the venues; confirm with the venue before load-in."} '
             f'<a href="{{{{terms}}}}">{"Kullanım koşulları" if tr else "Terms of use"}</a></p></div></main>')
        page(lang, 'venue', t['venue_title'], t['venue_desc'],
             '<main id="main" class="pg"><div class="wrap soonbody" style="padding-top:32px"><p><a href="{{list}}">← '
             + ('Tüm sahneler' if tr else 'All venues') + '</a></p><div data-s-page="venue" data-s-links="{{links}}"></div></div></main>')
        page(lang, 'add', t['add_title'], t['add_desc'],
             '<main id="main" class="pg">' + hero(t['add_kicker'], t['add_h1'], t['add_lead']) +
             '<div class="wrap soonbody"><div data-s-page="add" data-s-links="{{links}}">' + add_form(lang) + '</div>'
             f'<p class="tnote">{"Çiziminiz yok mu?" if tr else "No drawing yet?"} <a href="{{{{request}}}}">{t["req_btn"]}</a></p></div></main>')
        page(lang, 'request', t['req_title'], t['req_desc'],
             '<main id="main" class="pg">' + hero(t['req_kicker'], t['req_h1'], t['req_lead']) +
             '<div class="wrap soonbody">' + steps(STEPS[lang]['request']) + '<div data-s-page="request" data-s-links="{{links}}">' + req_form(lang) + '</div></div></main>')
        page(lang, 'terms', t['terms_title'], t['terms_desc'], terms(lang), script=False)


if __name__ == '__main__':
    build()
