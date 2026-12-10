// LampOff sahne çizimleri kütüphanesi (liste, sahne sayfası, ekleme, talep, bildirim).
// Sunucu yok: yayındaki sahneler sahneler/veri.json dosyasından okunur, dosyalar Cloudflare R2'de durur
// (adres: assets/sahneler-config.js). Formlar FormSubmit ile info@ adresine e-posta olarak gelir.
// Yeni sahne nasıl eklenir: _kurulum/README.md

const L = document.documentElement.lang === 'en' ? 'en' : 'tr';
const T = {
  tr: {
    loading: 'Yükleniyor…', none: 'Bu filtreyle eşleşen sahne yok.', emptyLib: 'Henüz yayında sahne yok. İlk sahneyi siz ekleyin!',
    all: 'Tümü', search: 'Sahne ya da şehir ara',
    types: { theatre: 'Tiyatro', concert: 'Konser salonu', club: 'Kulüp', outdoor: 'Açık hava', multi: 'Çok amaçlı salon', tv: 'TV stüdyosu', other: 'Diğer' },
    kinds: { plan: 'Sahne planı', rider: 'Teknik şartname', cad: 'CAD çizimi (DWG/DXF)', mvr: 'MVR', model3d: '3D model (GLB)', photo: 'Fotoğraf', other: 'Diğer' },
    v3: { title: '3D sahne', reset: 'Başa dön', lights: 'Işıklar', full: 'Tam ekran', loading: '3D model yükleniyor…',
      orbitHint: 'Sürükle: döndür · Tekerlek: imlecin olduğu yere yaklaş, içeri gir · Sağ tık: kaydır',
      noGl: 'Bu cihaz 3D görüntülemeyi desteklemiyor. Modeli indirip LampOff’ta açabilirsiniz.', app: 'LampOff’ta açmak için modeli indirin, uygulamada İçe aktar ile açın.', dl: '3D modeli indir', get: 'LampOff’u indir' },
    w: 'Genişlik', d: 'Derinlik', h: 'Yükseklik', m: 'm', dims: 'Sahne ölçüleri', tech: 'Teknik bilgiler',
    kshort: { plan: 'PDF', rider: 'PDF', cad: 'DWG/DXF', mvr: 'MVR', model3d: '3D', photo: 'Fotoğraf', other: 'Dosya' },
    openPdf: 'PDF’i aç', openPhoto: 'Fotoğrafı aç', dl: 'indir', noFiles: 'Henüz dosya yok.',
    warnShort: 'Bilgiler sahneden gelir. Asma, yük ve elektrik değerlerini kurulumdan önce sahneyle teyit edin.',
    rigging: 'Asma noktaları ve yük', power: 'Elektrik', inventory: 'Mevcut ışık parkı', notes: 'Notlar',
    contact: 'Teknik iletişim', website: 'Web sitesi', files: 'Çizimler ve dosyalar', updated: 'Son güncelleme',
    lampoffMade: 'Çizim LampOff tarafından hazırlandı, sahne onayladı', lampoffShort: 'LampOff çizdi',
    verified: 'Doğrulandı', verifiedBy: 'Sahne onaylı', verifiedLong: 'Bu bilgileri sahnenin kendisi doğruladı.',
    unverified: 'Bu bilgiler henüz sahne tarafından doğrulanmadı.',
    notFound: 'Bu sahne bulunamadı ya da yayından kaldırıldı.',
    report: 'Hatalı ya da izinsiz içerik bildir', reportSent: 'Bildiriminiz alındı. En kısa sürede inceleyeceğiz.',
    reasons: { copyright: 'Telif / izinsiz yükleme', wrong: 'Bilgi yanlış ya da eski', personal: 'Kişisel veri içeriyor', security: 'Güvenlik açısından hassas', other: 'Diğer' },
    err: 'Bir hata oldu. Biraz sonra tekrar deneyin ya da info@lampofflighting.com adresine yazın.',
    sending: 'Gönderiliyor…',
    sent: 'Teşekkürler! Başvurunuz bize ulaştı. Sahneyle teyit edip dosyaları kontrol ettikten sonra yayına alacağız ve size e-postayla haber vereceğiz.',
    reqSent: 'Talebiniz alındı. En geç 3 iş günü içinde size dönüş yapacağız.',
    dimWarn: 'Ölçüler alışılmadık görünüyor. Metre cinsinden yazdığınızdan emin olun.',
  },
  en: {
    loading: 'Loading…', none: 'No venues match this filter.', emptyLib: 'No venues published yet. Be the first to add yours!',
    all: 'All', search: 'Search venue or city',
    types: { theatre: 'Theatre', concert: 'Concert hall', club: 'Club', outdoor: 'Outdoor', multi: 'Multi-purpose hall', tv: 'TV studio', other: 'Other' },
    kinds: { plan: 'Stage plan', rider: 'Technical specification', cad: 'CAD drawing (DWG/DXF)', mvr: 'MVR', model3d: '3D model (GLB)', photo: 'Photo', other: 'Other' },
    v3: { title: '3D venue', reset: 'Reset view', lights: 'Lights', full: 'Full screen', loading: 'Loading 3D model…',
      orbitHint: 'Drag: rotate · Scroll: zoom towards the pointer, go inside · Right-drag: pan',
      noGl: 'This device cannot show 3D. Download the model and open it in LampOff.', app: 'To open it in LampOff, download the model and use Import in the app.', dl: 'Download 3D model', get: 'Get LampOff' },
    w: 'Width', d: 'Depth', h: 'Height', m: 'm', dims: 'Stage dimensions', tech: 'Technical details',
    kshort: { plan: 'PDF', rider: 'PDF', cad: 'DWG/DXF', mvr: 'MVR', model3d: '3D', photo: 'Photo', other: 'File' },
    openPdf: 'Open PDF', openPhoto: 'Open photo', dl: 'download', noFiles: 'No files yet.',
    warnShort: 'Information comes from the venue. Confirm rigging, load and power figures with the venue before load-in.',
    rigging: 'Rigging points and loads', power: 'Power', inventory: 'House lighting inventory', notes: 'Notes',
    contact: 'Technical contact', website: 'Website', files: 'Drawings and files', updated: 'Last updated',
    lampoffMade: 'Drawing prepared by LampOff, approved by the venue', lampoffShort: 'Drawn by LampOff',
    verified: 'Verified', verifiedBy: 'By the venue', verifiedLong: 'The venue itself has verified this information.',
    unverified: 'This information has not been verified by the venue yet.',
    notFound: 'This venue was not found or has been removed.',
    report: 'Report wrong or unauthorised content', reportSent: 'Thank you, your report was received. We will review it shortly.',
    reasons: { copyright: 'Copyright / uploaded without permission', wrong: 'Wrong or outdated information', personal: 'Contains personal data', security: 'Security-sensitive', other: 'Other' },
    err: 'Something went wrong. Please try again later or write to info@lampofflighting.com.',
    sending: 'Sending…',
    sent: 'Thank you! We have received your submission. We will publish it after confirming with the venue and checking the files, and let you know by email.',
    reqSent: 'Your request was received. We will get back to you within 3 business days.',
    dimWarn: 'These dimensions look unusual. Please make sure they are in metres.',
  },
}[L];

const MT = {
  tr: { need: 'Sahnenizi çizebilmemiz için şu ölçüler gerekli: ', ok: 'Sahnenizi çizmeye yetiyor. Bildiğiniz diğer bilgiler modeli daha doğru yapar.', full: '3D model için her şey hazır. Teşekkürler!', none: '(yok)' },
  en: { need: 'To draw your venue we need these measurements: ', ok: 'Enough to draw your venue. Anything else you know makes the model more accurate.', full: 'Everything we need for the 3D model. Thank you!', none: '(none)' },
}[L];
const numVal = (v) => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : null; };

const FORM_URL = 'https://formsubmit.co/ajax/info@lampofflighting.com';
const root = document.querySelector('[data-s-page]');
const page = root?.dataset.sPage;
const links = JSON.parse(root?.dataset.sLinks || '{}');
const cfg = window.LAMPOFF_SAHNE || {};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const msg = (el, text, ok) => { el.textContent = text; el.className = 'ymsg ' + (ok ? 'ok' : 'err'); el.hidden = false; };
const fmtSize = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const venueUrl = (slug) => links.venue + '?s=' + encodeURIComponent(slug);
const nameOf = (v) => (L === 'en' && v.name_en) || v.name;
const textOf = (v, k) => (L === 'en' && v[k + '_en']) || v[k];
// Dosya adresi: tam adres aynen; değilse R2 köküne (config) göre; kök boşsa sitedeki sahneler/dosyalar/ klasörüne göre.
const fileUrl = (p) => /^https?:\/\//.test(p) ? p : (cfg.files ? cfg.files.replace(/\/?$/, '/') : new URL(links.files, location.href).href) + p.replace(/^\//, '');
// "Doğrulandı" damgası
const stamp = (v, small) => `<span class="s-stamp${small ? ' sm' : ''}" title="${esc(T.verifiedLong)}" role="img" aria-label="${esc(T.verified + ' – ' + T.verifiedLong)}"><b>✓ ${esc(T.verified)}</b>${small ? '' : `<small>${esc(T.verifiedBy)}${v.updated ? ' · ' + esc(new Date(v.updated).toLocaleDateString(L, { month: 'short', year: 'numeric' })) : ''}</small>`}</span>`;
const domainOf = (u) => { try { return new URL(/^https?:/.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };

async function loadData() {
  const r = await fetch(links.data + '?t=' + Math.floor(Date.now() / 300000), { cache: 'no-cache' });
  if (!r.ok) throw new Error('veri.json ' + r.status);
  const j = await r.json();
  return (j.sahneler || []).filter((v) => v.slug && v.name && v.yayinda !== false);
}

if (root) {
  const run = { list, venue, add, request }[page];
  run && run().catch((e) => { console.error(e); root.append(h(`<p class="ymsg err">${esc(T.err)}</p>`)); });
}

// ---------- FormSubmit gönderimi (site.js'teki yorum formuyla aynı spam önlemleri) ----------
function bindForm(f, subject, onOk, extra) {
  const t0 = Date.now(), out = f.querySelector('.ymsg'), btn = f.querySelector('button[type=submit]'), label = btn.textContent;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = {};
    new FormData(f).forEach((v, k) => { if (typeof v === 'string') d[k] = (d[k] ? d[k] + ', ' : '') + v.trim(); });
    if (d._honey || Date.now() - t0 < 4000) { onOk(); return; }   // bot: sessizce yok say
    Object.assign(d, { _subject: (location.pathname.indexOf('/lampoff-site-yedek/deneme/') === 0 ? '[DENEME] ' : '') + subject, _template: 'table', _captcha: 'false', dil: L, sayfa: location.href, kontrol: 'lampoff-insan-' + Math.round((Date.now() - t0) / 1000) }, extra ? extra(d) : {});
    delete d._honey;
    btn.disabled = true; btn.textContent = T.sending; out.hidden = true;
    try {
      const r = await fetch(FORM_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== 'true') throw new Error('formsubmit');
      onOk();
    } catch (err) { console.error(err); msg(out, T.err); }
    btn.disabled = false; btn.textContent = label;
  });
}

// ---------- Liste ----------
async function list() {
  root.innerHTML = `<div class="s-filter"><input type="search" class="s-q" placeholder="${esc(T.search)}" aria-label="${esc(T.search)}">
    <select class="s-type" aria-label="type"><option value="">${esc(T.all)}</option>${Object.entries(T.types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></div>
    <p class="s-load">${esc(T.loading)}</p><div class="s-grid"></div>`;
  const data = (await loadData()).sort((a, b) => (a.city + a.name).localeCompare(b.city + b.name, L));
  const grid = root.querySelector('.s-grid'), q = root.querySelector('.s-q'), ty = root.querySelector('.s-type');
  root.querySelector('.s-load').remove();
  if (!data.length) { root.querySelector('.s-filter').remove(); grid.innerHTML = `<p class="yempty">${esc(T.emptyLib)} <a href="${esc(links.add)}">→</a></p>`; return; }
  const draw = () => {
    const term = q.value.trim().toLocaleLowerCase(L);
    const rows = data.filter((v) => (!ty.value || v.type === ty.value) &&
      (!term || (v.name + ' ' + (v.name_en || '') + ' ' + v.city).toLocaleLowerCase(L).includes(term)));
    grid.innerHTML = rows.length ? rows.map((v) => `<a class="s-card" href="${esc(venueUrl(v.slug))}">
      <b>${esc(nameOf(v))}</b><span>${esc(v.city)}${v.country && v.country !== 'TR' ? ', ' + esc(v.country) : ''} · ${esc(T.types[v.type] || '')}</span>
      ${v.w && v.d ? `<small>${esc(T.dims)}: ${v.w} × ${v.d} ${T.m}</small>` : ''}
      <span class="s-chips">${[...new Set((v.files || []).map((f) => T.kshort[f.kind] || T.kshort.other))].map((k) => `<i>${esc(k)}</i>`).join('')}</span>
      ${v.lampoff ? `<span class="s-badges"><em class="s-badge">${esc(T.lampoffShort)}</em></span>` : ''}${v.verified ? stamp(v, true) : ''}</a>`).join('') : `<p class="yempty">${esc(T.none)}</p>`;
  };
  q.addEventListener('input', draw); ty.addEventListener('change', draw); draw();
}

// ---------- Sahne sayfası ----------
async function venue() {
  const slug = new URLSearchParams(location.search).get('s') || '';
  root.innerHTML = `<p>${esc(T.loading)}</p>`;
  const v = (await loadData()).find((x) => x.slug === slug);
  if (!v) { root.innerHTML = `<p class="yempty">${esc(T.notFound)}</p>`; return; }
  const files = (v.files || []).map((f) => ({ ...f, url: fileUrl(f.path) }));
  document.title = nameOf(v) + ' – ' + v.city + ' · LampOff';
  const firstPdf = files.find((f) => /\.pdf$/i.test(f.path));
  const photos = files.filter((f) => f.kind === 'photo');
  const model = files.find((f) => f.kind === 'model3d');
  const txt = (label, val) => val ? `<div class="row"><dt>${esc(label)}</dt><dd>${esc(val).replace(/\n/g, '<br>')}</dd></div>` : '';
  const tiles = [[T.w, v.w], [T.d, v.d], [T.h, v.h]].filter((x) => x[1] != null);
  const ext = (p) => p.split('.').pop().toLowerCase();
  const btn = (f) => /\.pdf$/i.test(f.path) ? T.openPdf : f.kind === 'photo' ? T.openPhoto : ext(f.path).toUpperCase() + ' ' + T.dl;
  root.innerHTML = `
    <div class="s-head"><div><p class="kicker">${esc(v.city)}${v.country && v.country !== 'TR' ? ', ' + esc(v.country) : ''} · ${esc(T.types[v.type] || '')}</p>
    <h1>${esc(nameOf(v))}</h1></div>${v.verified ? stamp(v) : ''}</div>
    ${v.lampoff ? `<p class="s-badges"><span class="s-badge big">${esc(T.lampoffMade)}</span></p>` : ''}
    ${v.verified ? '' : `<p class="tnote">${esc(T.unverified)}</p>`}
    ${tiles.length ? `<div class="s-stats">${tiles.map((x) => `<div><b>${x[1]} ${T.m}</b><span>${esc(x[0])}</span></div>`).join('')}</div>` : ''}
    ${model ? `<h2>${esc(T.v3.title)}</h2><div class="s-3d"></div>
      <p class="tnote s-3dapp">${esc(T.v3.app)} <a href="${esc(model.url)}" download>${esc(T.v3.dl)}</a> · <a href="${esc(links.app)}">${esc(T.v3.get)}</a></p>` : ''}
    <h2>${esc(T.files)}</h2>
    ${files.length ? `<ul class="s-files">${files.map((f) => `<li><span class="s-ftype">${esc(T.kshort[f.kind] || ext(f.path).toUpperCase())}</span><span><b>${esc(f.title || f.path.split('/').pop())}</b><small>${esc(T.kinds[f.kind] || '')}${f.size ? ' · ' + fmtSize(f.size) : ''}</small></span>
      <a class="btn" href="${esc(f.url)}" target="_blank" rel="noopener">${esc(btn(f))}</a></li>`).join('')}</ul>` : `<p class="tnote">${esc(T.noFiles)}</p>`}
    ${firstPdf ? `<iframe class="s-pdf" src="${esc(firstPdf.url)}" title="${esc(firstPdf.title || 'PDF')}" loading="lazy"></iframe>` : ''}
    ${photos.length ? `<div class="s-photos">${photos.map((p) => `<img src="${esc(p.url)}" alt="${esc(p.title || nameOf(v))}" loading="lazy">`).join('')}</div>` : ''}
    <h2>${esc(T.tech)}</h2>
    <p class="s-warn">${esc(T.warnShort)}</p>
    <dl class="req">
      ${txt(T.rigging, textOf(v, 'rigging'))}${txt(T.power, textOf(v, 'power'))}${txt(T.inventory, textOf(v, 'inventory'))}${txt(T.notes, textOf(v, 'notes'))}
      ${v.contact_email ? `<div class="row"><dt>${esc(T.contact)}</dt><dd><a href="mailto:${esc(v.contact_email)}">${esc(v.contact_email)}</a></dd></div>` : ''}
      ${v.website ? `<div class="row"><dt>${esc(T.website)}</dt><dd><a href="${esc(v.website)}" rel="noopener nofollow" target="_blank">${esc(v.website)}</a></dd></div>` : ''}
      ${v.updated ? `<div class="row"><dt>${esc(T.updated)}</dt><dd>${esc(new Date(v.updated).toLocaleDateString(L))}</dd></div>` : ''}
    </dl>
    <p class="tnote s-req-link"><a href="${esc(links.request)}">${esc(L === 'en' ? 'Want LampOff to draw your venue? Request a drawing.' : 'Sahnenizin çizimini LampOff hazırlasın mı? Talep gönderin.')}</a></p>
    <details class="s-report"><summary>${esc(T.report)}</summary>${reportForm()}</details>`;
  const rf = root.querySelector('.s-report form');
  bindForm(rf, `Sahne kütüphanesi bildirimi: ${v.name}`, () => rf.replaceWith(h(`<p class="ymsg ok">${esc(T.reportSent)}</p>`)),
    () => ({ sahne: v.name + ' (' + v.slug + ')' }));
  const box3d = root.querySelector('.s-3d');
  if (box3d) {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) { box3d.innerHTML = `<p class="tnote">${esc(T.v3.noGl)}</p>`; return; }
    try { (await import(new URL('./sahne3d.js', import.meta.url).href)).mount(box3d, model.url, T.v3); }
    catch (e) { console.error(e); box3d.innerHTML = `<p class="tnote">${esc(T.v3.noGl)}</p>`; }
  }
}

function reportForm() {
  return `<form class="sform" novalidate>
    <input type="text" name="_honey" tabindex="-1" autocomplete="off" class="yhp" aria-hidden="true">
    <label><span>${L === 'en' ? 'Reason' : 'Neden'}</span><select name="neden" required>${Object.values(T.reasons).map((r) => `<option>${esc(r)}</option>`).join('')}</select></label>
    <label><span>${L === 'en' ? 'Details (which file, what is wrong, are you the rights holder?)' : 'Ayrıntı (hangi dosya, ne yanlış, hak sahibi misiniz?)'}</span><textarea name="ayrinti" required minlength="5" maxlength="4000"></textarea></label>
    <label><span>${L === 'en' ? 'Email for our reply (optional)' : 'Cevap için e-posta (isteğe bağlı)'}</span><input type="email" name="email" maxlength="120" autocomplete="email"></label>
    <label class="ychk"><input type="checkbox" name="kvkk_rizasi" value="evet" required><span>${L === 'en'
      ? `I have read the <a href="${esc(links.privacy)}" target="_blank">privacy notice</a> and consent to this report reaching LampOff by email via FormSubmit, whose servers are in the USA.`
      : `<a href="${esc(links.privacy)}" target="_blank">Aydınlatma metnini</a> okudum; bildirimin FormSubmit aracılığıyla ABD’deki sunucular üzerinden LampOff’a e-postayla iletilmesine açık rıza veriyorum.`}</span></label>
    <button class="btn go" type="submit">${L === 'en' ? 'Send report' : 'Bildir'}</button><p class="ymsg" hidden></p></form>`;
}

// ---------- Sahne ekle ----------
// Form, sahnenin 3D modelini kurmaya yetecek bilgiyi adım adım ister (Melis 10 Ara).
async function add() {
  const f = root.querySelector('form');
  // Ölçü kontrolü: olağan dışı değerlerde uyar (cm yazılmış olabilir).
  f.querySelectorAll('[data-range]').forEach((el) => el.addEventListener('input', () => {
    const x = numVal(el.value), [lo, hi] = el.dataset.range.split('-').map(Number);
    el.setCustomValidity(el.value.trim() && !(x >= lo && x <= hi) ? T.dimWarn : '');
  }));
  // Tekrar eklenen satırlar (asma hatları, ışık parkı)
  const addRow = (kind) => {
    const box = f.querySelector(`.s-rows[data-kind="${kind}"]`);
    box.append(box.querySelector('template').content.cloneNode(true));
    meter();
  };
  f.addEventListener('click', (e) => {
    const add = e.target.closest('.s-addrow'); if (add) { addRow(add.dataset.kind); return; }
    const del = e.target.closest('.s-del'); if (del) { del.closest('.s-row').remove(); meter(); }
  });
  const rowsOf = (kind) => [...f.querySelectorAll(`.s-rows[data-kind="${kind}"] .s-row`)]
    .map((r) => Object.fromEntries([...r.querySelectorAll('[data-k]')].map((i) => [i.dataset.k, i.value.trim()])))
    .filter((o) => Object.entries(o).some(([k, v]) => v && k !== 'tip' && k !== 'konum'));
  // Portal yoksa portal ölçülerini kapat
  const noPortal = f.elements.namedItem('portal_yok'), portal = f.querySelector('.s-portal');
  noPortal.addEventListener('change', () => { portal.hidden = noPortal.checked; meter(); });
  // Doluluk göstergesi
  const val = (n) => f.elements.namedItem(n)?.value.trim();
  const MUST = [['A', 'sahne_genislik'], ['B', 'sahne_derinlik'], ['F', 'grid_yukseklik']];
  const checks = () => [
    ...MUST.map(([, n]) => val(n)), val('sahne_yuksekligi'),
    noPortal.checked || (val('portal_genislik') && val('portal_yukseklik')),
    val('salon_genislik') && val('salon_derinlik'),
    rowsOf('rig').some((r) => r.mesafe || r.uzunluk || r.yukseklik), val('guc_amper'),
    rowsOf('fix').some((r) => r.model), val('kapi_genislik') || val('kapi_yukseklik'),
    val('dosya_baglantisi') || f.querySelector('[name=fotograflar]:checked'),
  ];
  const meterBox = f.querySelector('.s-meter');
  function meter() {
    const c = checks(), n = c.filter(Boolean).length;
    meterBox.querySelector('.s-meter-n').textContent = n + '/' + c.length;
    meterBox.querySelector('i').style.width = (n / c.length * 100) + '%';
    meterBox.classList.toggle('full', n === c.length);
    const miss = MUST.filter(([, k]) => !val(k)).map(([l]) => l);
    meterBox.classList.toggle('ok', !miss.length);
    meterBox.querySelector('.s-meter-msg').textContent = miss.length ? MT.need + miss.join(', ') : n === c.length ? MT.full : MT.ok;
  }
  // Kapalı bölümdeki hatalı alan görünür olsun
  f.addEventListener('invalid', (e) => { const d = e.target.closest('details'); if (d) d.open = true; }, true);
  // Fotoğraf rehberi: doğru / yanlış örnek penceresi
  const dlg = f.querySelector('.s-guide');
  if (dlg) {
    const steps = [...dlg.querySelectorAll('.s-g-step')];
    let gi = 0;
    const show = (i) => {
      gi = (i + steps.length) % steps.length;
      steps.forEach((s, k) => { s.hidden = k !== gi; });
      dlg.querySelector('.s-g-n').textContent = (gi + 1) + ' / ' + steps.length;
      dlg.scrollTop = 0;
    };
    f.querySelectorAll('.s-howto').forEach((b) => b.addEventListener('click', () => { show(+b.dataset.g); dlg.showModal(); }));
    dlg.querySelector('.s-g-x').addEventListener('click', () => dlg.close());
    dlg.querySelector('.s-g-prev').addEventListener('click', () => show(gi - 1));
    dlg.querySelector('.s-g-next').addEventListener('click', () => show(gi + 1));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }
  addRow('rig'); addRow('fix');
  f.addEventListener('input', meter); f.addEventListener('change', meter); meter();

  bindForm(f, 'Sahne kütüphanesi: yeni sahne başvurusu', () => f.replaceWith(h(`<p class="ymsg ok">${esc(T.sent)}</p>`)), (d) => {
    const me = (d.gonderen_email || '').split('@')[1] || '', site = domainOf(d.web_sitesi || '');
    const match = me && site && (me.toLowerCase() === site || me.toLowerCase().endsWith('.' + site) || site.endsWith('.' + me.toLowerCase()));
    const rig = rowsOf('rig'), fix = rowsOf('fix');
    const nums = ['sahne_genislik', 'sahne_derinlik', 'sahne_yuksekligi', 'portal_genislik', 'portal_yukseklik', 'onsahne', 'grid_yukseklik', 'kulis', 'salon_genislik', 'salon_derinlik', 'tavan', 'foh_mesafe', 'kapi_genislik', 'kapi_yukseklik'];
    const model = { olcu_m: Object.fromEntries(nums.map((k) => [k, numVal(d[k])]).filter(([, v]) => v != null)), portal: d.portal_yok ? 'yok' : 'var', balkon: d.balkon || 'yok',
      asma: rig.map((r) => ({ ...r, mesafe: numVal(r.mesafe), uzunluk: numVal(r.uzunluk), yukseklik: numVal(r.yukseklik), kg: numVal(r.kg) })),
      isik: fix.map((r) => ({ ...r, adet: numVal(r.adet) })) };
    return {
      alan_adi_eslesmesi: match ? 'EVET (e-posta ' + me + ' = site ' + site + ')' : 'HAYIR, sahneyi telefonla teyit et (e-posta ' + (me || '?') + ', site ' + (site || 'yok') + ')',
      dolu_bilgi: meterBox.querySelector('.s-meter-n').textContent,
      asma_hatlari: rig.length ? rig.map((r, i) => `${i + 1}) ${r.ad || '-'} · ${r.tip} · kenardan ${r.mesafe || '?'} m · ${r.uzunluk || '?'} m uzun · ${r.yukseklik || '?'} m yüksek · ${r.kg || '?'} kg`).join('\n') : MT.none,
      isik_parki: fix.length ? fix.map((r) => `${r.adet || '?'} × ${r.model || '?'} (${r.konum})`).join('\n') : MT.none,
      model_verisi: JSON.stringify(model),
    };
  });
}

// ---------- Çizim talebi ----------
async function request() {
  const f = root.querySelector('form');
  bindForm(f, 'Sahne kütüphanesi: çizim talebi', () => f.replaceWith(h(`<p class="ymsg ok">${esc(T.reqSent)}</p>`)));
}
