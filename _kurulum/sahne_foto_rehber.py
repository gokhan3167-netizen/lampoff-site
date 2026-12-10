# Sahne başvuru formu: "Nasıl çekilir?" penceresi. Görseller 3D salon modelinden üretilir (_kurulum/sahne-foto/);
# aşağıdaki SVG çizimleri eski taslaktır, kullanılmıyor.
# sahneler_sayfalar.py içinden kullanılır. Her sahne 320×200 yatay telefon karesi.

W, H = 320, 200
C = dict(wall='#2a2e35', wall2='#353a42', floor='#4a4036', stage='#1f2226', drape='#14161a', red='#9a2433',
         truss='#c9cbd0', o='#f29a1f', dark='#0d0f12', panel='#cfd3d8', light='#fff3c4')


def _r(x, y, w, h, f, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}"{extra}/>'


def _p(pts, f, extra=''):
    return f'<polygon points="{pts}" fill="{f}"{extra}/>'


def _l(x1, y1, x2, y2, s, w=2, extra=''):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{s}" stroke-width="{w}"{extra}/>'


def _truss(x1, y, x2, h=6):
    out = _l(x1, y, x2, y, C['truss'], 1.2) + _l(x1, y + h, x2, y + h, C['truss'], 1.2)
    n = max(2, int((x2 - x1) / 10))
    for i in range(n):
        a = x1 + (x2 - x1) * i / n; b = x1 + (x2 - x1) * (i + 1) / n
        out += _l(a, y, b, y + h, C['truss'], .7)
    return out


def _fixture(x, y, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})">' + _r(-5, 0, 10, 3, '#222') + _r(-6, 3, 1.5, 8, '#222') + _r(4.5, 3, 1.5, 8, '#222')
            + _r(-4, 5, 8, 9, '#111') + _r(-2.5, 13, 5, 1.6, C['light']) + '</g>')


def _person(x, y, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="#6b7480"><circle cx="0" cy="-58" r="10"/>'
            '<path d="M-16 -44 h32 l6 40 h-10 l-2 46 h-8 l-2 -40 l-2 40 h-8 l-2 -46 h-10z"/></g>')


# ---- sahneler ----
def stage_from_house():
    s = _r(0, 0, W, H, C['wall'])
    s += _r(70, 40, 180, 90, C['wall2'])                                   # arka duvar
    s += _p('70,130 250,130 300,165 20,165', C['stage'])                    # sahne zemini
    s += _l(20, 165, 300, 165, C['o'], 2)                                   # sahne kenarı
    s += _p('0,0 40,0 40,165 0,180', C['drape']) + _p('280,0 320,0 320,180 280,165', C['drape'])   # portal / yan perdeler
    s += _r(0, 0, W, 22, C['drape'])                                        # bordür
    s += _p('70,40 90,40 90,130 70,130', C['drape']) + _p('230,40 250,40 250,130 230,130', C['drape'])   # kulis perdeleri
    s += _truss(60, 30, 260) + _truss(80, 52, 240, 4)
    for i in range(6):
        s += _fixture(85 + i * 30, 36, .8)
    s += _r(0, 165, W, 35, C['floor'])
    for r in range(2):
        for i in range(16):
            s += _r(4 + i * 20, 176 + r * 13, 16, 9, C['red'], ' rx="2"')
    return s


def house_from_stage():
    s = _r(0, 0, W, H, C['wall'])
    s += _p('0,0 70,40 70,140 0,200', C['wall2']) + _p('320,0 250,40 250,140 320,200', C['wall2'])   # yan duvarlar
    s += _r(70, 40, 180, 100, C['wall'])                                    # arka duvar
    s += _r(70, 62, 180, 6, '#555c66') + _r(70, 68, 180, 10, C['wall2'])    # balkon
    for i in range(18):
        s += _r(74 + i * 10, 56, 8, 6, C['red'])
    s += _p('0,200 70,140 250,140 320,200', C['floor'])
    for r in range(6):
        y = 146 + r * 9; x0 = 64 - r * 10; x1 = 256 + r * 10; n = 14 + r * 2
        for i in range(n):
            if abs(i - n / 2 + .5) < 1: continue
            s += _r(x0 + (x1 - x0) * i / n, y, (x1 - x0) / n - 2, 6, C['red'], ' rx="1"')
    s += _r(140, 128, 40, 10, '#202328') + _r(144, 124, 32, 4, C['o'])     # FOH
    s += _r(286, 120, 18, 34, '#1d4a2c')                                    # çıkış kapısı
    return s


def wing_diagonal():
    s = _r(0, 0, W, H, C['wall'])
    s += _p('0,150 320,120 320,200 0,200', C['stage'])
    for i, x in enumerate([40, 110, 170, 220, 262]):                        # kulis perdeleri derinliğe doğru
        h = 150 - i * 12
        s += _p(f'{x},{170 - h} {x + 28 - i * 4},{168 - h} {x + 28 - i * 4},{150 - i * 6} {x},{156 - i * 6}', C['drape'])
    s += _l(0, 150, 320, 120, C['o'], 2)
    s += _truss(30, 22, 300)
    for i in range(5):
        s += _fixture(60 + i * 50, 28, .8)
    s += _r(276, 70, 44, 52, '#1d2a3a')                                     # salon tarafı görünüyor
    return s


def grid_up():
    s = _r(0, 0, W, H, C['dark'])
    vx, vy = 160, -60
    for i in range(7):                                                      # perspektifte asma hatları
        y = 190 - i * 26
        x0 = 10 + i * 12; x1 = 310 - i * 12
        s += _truss(x0, y - 8, x1, 5 - i * .4) if i % 2 == 0 else _l(x0, y, x1, y, '#8d939c', 2)
        if i % 2 == 0:
            for k in range(4):
                s += _fixture(x0 + 30 + k * (x1 - x0 - 60) / 3, y - 3, .7 - i * .05)
    s += _l(20, 0, 60, 200, '#3a3f47', 3) + _l(300, 0, 260, 200, '#3a3f47', 3)     # yan duvar çizgileri
    s += _r(120, 6, 80, 8, '#2c3138')                                       # motor / zincir
    return s


def back_wall():
    s = _r(0, 0, W, H, C['wall'])
    s += _r(0, 0, W, 26, C['dark'])
    s += _truss(10, 30, 310)
    s += _r(20, 44, 280, 116, '#e7e2d6') + _r(20, 44, 280, 116, 'url(#cyc)')   # siklorama
    s += _r(0, 44, 20, 116, C['drape']) + _r(300, 44, 20, 116, C['drape'])
    s += _r(0, 160, W, 40, C['stage']) + _l(0, 160, 320, 160, '#3a3f47', 2)
    return s


def power():
    s = _r(0, 0, W, H, C['wall2'])
    s += _r(70, 20, 180, 160, C['panel'], ' rx="6"') + _r(78, 28, 164, 144, '#e9ecef', ' rx="3"')
    for i, (lab, col) in enumerate([('125A', '#d33'), ('63A', '#d33'), ('32A', '#d33'), ('32A', '#d33')]):
        x = 96 + i * 38
        s += f'<circle cx="{x}" cy="76" r="14" fill="{col}"/><circle cx="{x}" cy="76" r="8" fill="#7a1010"/>'
        s += f'<text x="{x}" y="108" fill="#222" font-size="11" text-anchor="middle" font-family="sans-serif">{lab}</text>'
    for i in range(6):
        s += _r(92 + i * 24, 126, 16, 26, '#333', ' rx="2"') + _r(96 + i * 24, 130, 8, 6, C['o'])
    s += '<text x="160" y="48" fill="#222" font-size="12" text-anchor="middle" font-family="sans-serif" font-weight="700">IŞIK DAĞITIM / LX</text>'
    return s


def loadin():
    s = _r(0, 0, W, H, C['wall'])
    s += _p('0,200 110,120 210,120 320,200', '#3b3f45')                   # rampa / koridor zemini
    s += _r(110, 30, 100, 90, '#5c6570') + _r(114, 34, 92, 86, '#77808b')   # kapı
    for i in range(6):
        s += _l(114, 40 + i * 14, 206, 40 + i * 14, '#66707b', 1.5)
    s += _r(40, 150, 46, 30, '#1b1d21', ' rx="3"') + _r(40, 150, 46, 5, C['o'])   # case
    s += _l(216, 120, 216, 30, C['o'], 2) + _l(212, 30, 220, 30, C['o'], 2) + _l(212, 120, 220, 120, C['o'], 2)
    s += '<text x="224" y="80" fill="#f29a1f" font-size="11" font-family="sans-serif">3,2 m</text>'
    return s


# yanlış örnek dönüşümleri
def zoom(scene, sx, cx, cy, rot=0):
    return f'<g transform="translate({W / 2} {H / 2}) rotate({rot}) scale({sx}) translate({-cx} {-cy})">{scene}</g>'


def dim(a):
    return _r(0, 0, W, H, '#000', f' opacity="{a}"')


def blur(scene):
    return f'<g filter="url(#bl)">{scene}</g>'


def glare(x, y):
    return f'<circle cx="{x}" cy="{y}" r="46" fill="url(#gl)"/>'


DEFS = ('<defs><filter id="bl"><feGaussianBlur stdDeviation="3.5"/></filter>'
        '<radialGradient id="gl"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".35" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
        '<linearGradient id="cyc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7dbf" stop-opacity=".55"/><stop offset="1" stop-color="#e7e2d6" stop-opacity="0"/></linearGradient></defs>')


# (doğru sahne, yanlış sahne, doğru notu TR/EN, yanlış notu TR/EN, ipuçları TR/EN)
GUIDE = [
    (stage_from_house, lambda: zoom(stage_from_house(), 2.3, 70, 90, -6) + _person(250, 200, 1.6),
     ('Salonun en arkasından, yatay ve geniş açı (0,5×). Sahne ağzı, iki yan ve sahne kenarı tamamen kadrajda.', 'From the very back, landscape, wide (0.5×). The whole opening, both sides and the stage edge in frame.'),
     ('Çok yakın ve eğik; sahnenin bir yanı kesilmiş, kadrajda kişi var.', 'Too close and tilted; one side is cut off and a person is in the shot.'),
     ('Çalışma ışıklarını açın.', 'Turn the work lights on.')),
    (house_from_stage, lambda: zoom(house_from_stage(), 2.6, 160, 160) + dim(.72),
     ('Sahnenin ön kenarından salona doğru; arka duvar, yan duvarlar, balkon ve FOH yeri görünsün.', 'From the stage edge towards the hall; back wall, side walls, balcony and FOH position visible.'),
     ('Karanlık ve dar: birkaç koltuk dışında salonun sınırları anlaşılmıyor.', 'Dark and narrow: apart from a few seats the hall’s limits can’t be seen.'),
     ('Salon ışıklarını açın, flaşı kapatın.', 'Turn the house lights on, flash off.')),
    (wing_diagonal, lambda: _r(0, 0, W, H, C['drape']) + ''.join(_l(14 + i * 22, 0, 14 + i * 22, 170, '#1d2025', 6) for i in range(15)) + _r(0, 170, W, 30, C['stage']) + _l(0, 170, W, 170, C['o'], 2),
     ('Kulisin köşesinden sahnenin karşı köşesine çapraz; perdeler ve derinlik görünsün. Her iki taraftan birer tane.', 'From one wing corner diagonally to the opposite corner; drapes and depth visible. One from each side.'),
     ('Düz bir perdeye bakıyor; kulisin genişliği ve derinlik anlaşılmıyor.', 'Facing a flat drape; wing width and depth can’t be seen.'),
     ('Kulisin en dış köşesinde durun.', 'Stand in the outermost corner of the wing.')),
    (grid_up, lambda: _r(0, 0, W, H, C['dark']) + '<g transform="translate(160 70) scale(6)">' + _fixture(0, 0) + '</g>',
     ('Sahnenin ortasından yukarı; tüm asma hatları, trusslar ve motorlar tek karede.', 'From centre stage straight up; all bars, trusses and motors in one shot.'),
     ('Tek bir cihaza yakın çekim; hatların sayısı ve aralığı görünmüyor.', 'Close-up of one fixture; number and spacing of the bars can’t be seen.'),
     ('Gerekirse iki kare çekin: ön yarı ve arka yarı.', 'If needed take two: front half and back half.')),
    (back_wall, lambda: zoom(back_wall(), 2.4, 160, 100),
     ('Arka duvarın tamamı: zeminden grid’e, bir kenardan öbürüne.', 'The whole back wall: floor to grid, side to side.'),
     ('Sadece ortası: zemin, üst kısım ve kenarlar yok.', 'Only the middle: no floor, top or edges.'),
     ('Siklorama, ekran ya da perde varsa açık/inik hâlde çekin.', 'If there is a cyc, screen or drape, shoot it down/on.')),
    (power, lambda: zoom(power(), .45, 160, 100) + glare(150, 90),
     ('Panoya önden ve yakından; etiketler ve soket tipleri okunabilsin.', 'Straight on and close; labels and socket types readable.'),
     ('Uzaktan ve flaşla: parlama var, etiketler okunmuyor.', 'From far away with flash: glare, labels unreadable.'),
     ('Flaşı kapatın, panoyla aynı hizada durun.', 'Flash off, stand level with the panel.')),
    (loadin, lambda: blur(zoom(loadin(), 3.2, 160, 80, 8)),
     ('Kapı ve sahneye giden yol tek karede; yanına şerit metre ya da case gibi boyu bilinen bir şey koyun.', 'Door and route to the stage in one shot; add a tape measure or a case of known size.'),
     ('Bulanık ve çok yakın; kapının boyu ve yol anlaşılmıyor.', 'Blurry and too close; door size and route can’t be seen.'),
     ('Rampa, asansör ya da merdiven varsa onu da çekin.', 'Also shoot any ramp, lift or stairs.')),
]

GENERAL = [('Telefonu yatay tutun, geniş açı (0,5×) kullanın.', 'Hold the phone landscape, use wide angle (0.5×).'),
           ('Işıklar açık olsun, flaş kapalı.', 'Lights on, flash off.'),
           ('Kadrajda kimse olmasın.', 'Keep people out of the frame.'),
           ('Boyu bilinen bir şey (2 m truss, kapı, case) ölçüleri doğrulamamıza yardım eder.', 'Something of known size (2 m truss, a door, a case) helps us check sizes.')]


_N = [0]


def svg(body, ok, L):
    # Her SVG kendi kimlikleriyle: gizli adımdaki tanımlara başvurmak Chrome'da kırpmayı bozuyor.
    _N[0] += 1; k = f'g{_N[0]}'
    for a in ('c', 'bl', 'gl', 'cyc'):
        body = body.replace(f'url(#{a})', f'url(#{a}{k})')
    defs = DEFS
    for a in ('bl', 'gl', 'cyc'):
        defs = defs.replace(f'id="{a}"', f'id="{a}{k}"')
    return _svg(body, ok, L, k, defs)


def _svg(body, ok, L, k, defs):
    col = '#3fd98a' if ok else '#ff5a5a'
    mark = ('<path d="M-6 0 l4 4 l8 -9" stroke="#0b0d10" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' if ok
            else '<path d="M-5 -5 l10 10 M5 -5 l-10 10" stroke="#0b0d10" stroke-width="3" stroke-linecap="round"/>')
    lab = L('Doğru', 'Right') if ok else L('Yanlış', 'Wrong')
    return (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{lab}"><clipPath id="c{k}"><rect width="{W}" height="{H}" rx="10"/></clipPath>{defs}'
            f'<g clip-path="url(#c{k})">{body}</g><rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="10" fill="none" stroke="{col}" stroke-width="3"/>'
            f'<g transform="translate(22 22)"><circle r="13" fill="{col}"/>{mark}</g></svg>')


def img(i, ok, L):
    """3D salon modelinden üretilmiş örnek görüntü (assets/sahne-foto/, üretici: _kurulum/sahne-foto/)."""
    lab = L('Doğru örnek', 'Right example') if ok else L('Yanlış örnek', 'Wrong example')
    return (f'<div class="s-g-img {"ok" if ok else "no"}"><img src="{{{{foto}}}}{i + 1}-{"ok" if ok else "no"}.jpg" loading="lazy" width="960" height="600" alt="{lab}">'
            f'<i aria-hidden="true">{"✓" if ok else "✕"}</i></div>')


def guide_html(L, shots):
    """shots: SHOTS listesi (başlıklar). <dialog> ve her adım için içerik döndürür."""
    steps = ''
    for i, ((good, bad, gt, bt, tip), (_, t1, e1, t2, e2)) in enumerate(zip(GUIDE, shots)):
        steps += (f'<section class="s-g-step" data-i="{i}" hidden><h3>{L(t1, e1)}</h3><p class="s-g-sub">{L(t2, e2)}</p>'
                  f'<div class="s-g-pair"><figure class="ok">{img(i, True, L)}<figcaption><b>{L("Doğru", "Right")}</b> {L(*gt)}</figcaption></figure>'
                  f'<figure class="no">{img(i, False, L)}<figcaption><b>{L("Yanlış", "Wrong")}</b> {L(*bt)}</figcaption></figure></div>'
                  f'<p class="s-g-tip">💡 {L(*tip)}</p></section>')
    gen = ''.join(f'<li>{L(a, b)}</li>' for a, b in GENERAL)
    return (f'<dialog class="s-guide" aria-label="{L("Fotoğraf nasıl çekilir", "How to take the photos")}">'
            f'<div class="s-g-head"><b>{L("Nasıl çekilir?", "How to shoot")}</b><span class="s-g-n"></span><button type="button" class="s-g-x" aria-label="{L("Kapat", "Close")}">×</button></div>'
            f'{steps}<ul class="s-g-gen">{gen}</ul>'
            f'<div class="s-g-nav"><button type="button" class="btn s-g-prev">← {L("Önceki", "Previous")}</button><button type="button" class="btn go s-g-next">{L("Sonraki", "Next")} →</button></div></dialog>')
