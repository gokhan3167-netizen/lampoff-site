#!/usr/bin/env python3
"""LampOff Asistanı (yapay zeka değil): assets/asistan/<dil>.json = {m: hazır cevaplar, b: aranacak site bölümleri}
  python3 _araclar/asistan_bilgi.py       (site metni ya da cevap şablonu değiştiğinde yeniden çalıştır)
Cevaplar _araclar/asistan/<dil>.txt içinde, satır sırası anahtar.txt ile aynı. Ürün durumu değişince 11 dosya da güncellenir.
Panelin sabit yazıları assets/asistan.js içindeki /*M*/ ... /*M*/ arasına yazılır."""
import json, re
from pathlib import Path
from bs4 import BeautifulSoup as B
K = Path(__file__).resolve().parent.parent
DIL = 'tr en de fr es pt zh ja ru fa ar'.split()
AD = {'download': 'indir', 'guide': 'kilavuz', 'pro/features': 'pro/ozellikler', 'releases': 'surumler', 'convert': 'donustur'}
def yol(d, s): return (AD.get(s, s) if d == 'tr' else f'{d}/{s}'.rstrip('/')) .strip('/') + '/' if (d != 'tr' or s) else ''
def ana(d, s):
    p = K / yol(d, s) / 'index.html'
    b = B(p.read_text('utf-8'), 'html.parser'); m = b.find('main') or b.body
    for t in m(['script', 'style', 'svg', 'form', 'select', 'nav', 'figure', 'button', 'input']): t.decompose()
    return m
def yaz(e):
    t = e.get_text('' , strip=False) if e else ''
    return re.sub(r' +([.,;:!?。，、؛،])(?=\s|$)', r'\1', re.sub(r'[ \t\r\n]+', ' ', t)).strip()
def blok(e):
    """Bölümün başlık dışındaki metni: paragraf ve maddeler satır satır."""
    r = []
    for t in e.find_all(['p', 'li', 'div', 'dt', 'dd']):
        if t.name == 'div' and not (set(t.get('class') or []) & {'hex', 'htip'}): continue
        if t.find_parent(['p', 'li']) : continue
        if t.name in ('p', 'li') and t.find_parent('div', class_=['hex', 'htip']): continue
        if t.name == 'dt': continue
        for b in t.find_all('b'):
            if 'hex' in (t.get('class') or []) or 'htip' in (t.get('class') or []): b.append(': ')
        x = yaz(t)
        if t.name == 'dd':
            dt = t.find_previous_sibling('dt'); x = f'{yaz(dt)}: {x}' if dt else x
        if t.name == 'li' and not re.search(r'[.!?。؟]$', x): x = '• ' + x
        if x and x not in r: r.append(x)
    return '\n'.join(r)
def uret(d):
    o = []
    def ek(i, s, t, x, h='', p='mobil'): 
        if x: o.append({'i': i, 'u': yol(d, s) + (f'#{h}' if h else ''), 't': t, 'x': x, 'p': p})
    m = ana(d, '')
    ek('ozet', '', yaz(m.h1), yaz(m.h1.find_next('p')) + '\n' + yaz(m.select_one('#tanitim h2').find_next('p')))
    for a in ('plan', '3d', 'patch', 'rider'):
        e = m.select_one(f'[id="{a}"] .xtxt'); ek('ana-' + a, '', yaz(e.h3), '\n'.join([yaz(e.p)] + ['• ' + yaz(l) for l in e('li')]), a)
    e = m.select_one('#paper'); ek('evrak', '', yaz(e.h2), blok(e), 'paper')
    e = m.select_one('#teknik')
    for i, dt in enumerate(e.find_all('dt')): ek(f'teknik-{i}', '', yaz(dt), yaz(dt.find_next_sibling('dd')), 'teknik')
    for i, q in enumerate(m.select('#sss details')): ek(f'sss-{i}', '', yaz(q.summary), yaz(q.p), 'sss')
    m = ana(d, 'pro')
    ek('pro', 'pro', 'LampOff Pro', yaz(m.h1.find_next('p')), '', 'pro')
    e = m.select_one('#fiyat'); ek('pro-fiyat', 'pro', yaz(e.h2), yaz(max(e('p'), key=lambda x: len(yaz(x)))), 'fiyat', 'pro')
    e = m.select_one('#grandma3'); ek('pro-ma3', 'pro', yaz(e.h2), yaz(e.p), 'grandma3', 'pro')
    for i, q in enumerate(m.select('.profaq details')): ek(f'psss-{i}', 'pro', yaz(q.summary), yaz(q.p), '', 'pro')
    for e in ana(d, 'pro/features').select('.ozl'): ek('ozl-' + e['id'], 'pro/features', yaz(e.h3), yaz(e.p), e['id'], 'pro')
    for s in ('studio', 'cue', 'remote', 'sound'):
        m = ana(d, s); w = m.select_one('.when'); l = w.find_next('p') if w else m.h1.find_next('p')
        ad = 'LampOff ' + s.capitalize()
        dur = yaz(w) if w else yaz(m.select_one('.hero .badge') or m.select_one('.kicker') or m.h1)
        ek(s, s, ad, yaz(l), '', s); o[-1]['d'] = dur.split('·')[-1].strip()
        for i, e in enumerate(m.select('.cs')):
            n = e.find_all('p'); ek(f'{s}-{i}', s, f'{ad}: {yaz(e.h2)}', '\n'.join(yaz(x) for x in n), '', s)
        for i, e in enumerate(m.select('.ckul article')): ek(f'{s}-k{i}', s, f'{ad}: {yaz(e.h3)}', yaz(e.p), '', s)
        if s == 'remote':
            e = m.select_one('#test'); ek('remote-test', s, yaz(e.h2), '\n'.join([yaz(e.h2.find_next('p'))] + [f'{i}. {yaz(l)}' for i, l in enumerate(e.select('ol li'), 1)]), 'test', s)
    m = ana(d, 'download'); ek('indir', 'download', yaz(m.h1), yaz(m.h1.find_next('p')))
    for a in ('android', 'ios'):
        e = m.select_one(f'#p-{a}'); ek('indir-' + a, 'download', yaz(e.h2), '\n'.join([yaz(e.p), blok(e.dl)]), 'android' if a == 'android' else '')
    e = ana(d, 'releases').select_one('#guncel'); ek('surum', 'releases', yaz(e.h2), yaz(e.select_one('header small')) + '\n' + yaz(e.select_one('.rsum')) + '\n' + '\n'.join('• ' + yaz(l) for l in e.select('#yenilikler li')))
    g = B((K / ('gizlilik.html' if d == 'tr' else f'{d}/privacy.html')).read_text('utf-8'), 'html.parser')
    o.append({'i': 'gizlilik', 'u': 'gizlilik.html' if d == 'tr' else f'{d}/privacy.html', 't': yaz(g.h1), 'x': yaz(next(p for p in (g.find('main') or g.body).find_all('p') if len(yaz(p)) > 30 and 'KVKK' not in yaz(p) and 'LampOff' in yaz(p))), 'p': 'mobil'})
    if d in ('tr', 'en'):
        m = ana(d, 'convert'); ek('donustur', 'convert', yaz(m.h1), yaz(m.h1.find_next('p')))
        for i, e in enumerate(m.select('.cvhow')): ek(f'donustur-{i}', 'convert', yaz(e.h2), blok(e))
        for e in ana(d, 'guide').find_all('section', id=True): ek('k-' + e['id'], 'guide', re.sub(r'^\d+ · ', '', yaz(e.h2)), blok(e), e['id'], 'kilavuz')
    return o
if __name__ == '__main__':
    (K / 'assets/asistan').mkdir(exist_ok=True); ilk = None; AN = (K / '_araclar/asistan/anahtar.txt').read_text().split(); UI = {}
    for d in DIL:
        o = uret(d); idl = [x['i'] for x in o if not x['i'].startswith(('k-', 'donustur'))]
        ilk = ilk or idl; assert idl == ilk, (d, set(ilk) ^ set(idl)); assert len(set(x['i'] for x in o)) == len(o)
        for x in o: assert (K / x['u'].split('#')[0]).exists(), x['u']
        L = (K / f'_araclar/asistan/{d}.txt').read_text('utf-8').splitlines(); assert len(L) == len(AN) and all(L), d; m = dict(zip(AN, L))
        for k in m: assert set(re.findall(r'\{\w\}', m[k])) == {'tarih': {'{p}'}, 'fiyatYok': {'{p}'}, 'testYok': {'{p}'}, 'bolum': {'{t}'}, 'ozApp': {'{t}'}, 'ozPro': {'{t}'}, 'ozYakin': {'{p}', '{t}'}}.get(k, set()), (d, k)
        UI[d] = {k: m[k] for k in 'ad rozet not hi hata limit bGeri bUrunler sTarih sFiyat sMasa sPro sProIphone bHaber bKatil bIndir bPro'.split()}
        s = json.dumps({'m': m, 'b': o}, ensure_ascii=False, separators=(',', ':')); (K / f'assets/asistan/{d}.json').write_text(s, 'utf-8'); print(d, len(o), len(s.encode()) // 1024, 'KB')
    p = K / 'assets/asistan.js'; j = p.read_text('utf-8'); a, _, c = j.split('/*M*/'); p.write_text(a + '/*M*/' + json.dumps(UI, ensure_ascii=False, separators=(',', ':')) + '/*M*/' + c, 'utf-8')
