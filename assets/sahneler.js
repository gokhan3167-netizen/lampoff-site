// LampOff sahne çizimleri kütüphanesi (liste, sahne sayfası, yükleme, talep, yönetim).
// Statik sayfa + Supabase. Ayar: assets/sahneler-config.js
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';

const L = document.documentElement.lang === 'en' ? 'en' : 'tr';
const T = {
  tr: {
    off: 'Sahne kütüphanesi hazırlanıyor. Çok yakında burada olacak.',
    loading: 'Yükleniyor…', none: 'Bu filtreyle eşleşen sahne yok.',
    all: 'Tümü', search: 'Sahne ya da şehir ara',
    types: { theatre: 'Tiyatro', concert: 'Konser salonu', club: 'Kulüp', outdoor: 'Açık hava', multi: 'Çok amaçlı salon', tv: 'TV stüdyosu', other: 'Diğer' },
    kinds: { plan: 'Sahne planı', rider: 'Teknik şartname', cad: 'CAD çizimi (DWG/DXF)', mvr: 'MVR', model3d: '3D model (GLB)', photo: 'Fotoğraf', other: 'Diğer' },
    v3: { title: '3D sahne', orbit: 'Döndür', walk: 'İçinde gez', lights: 'Işıklar', full: 'Tam ekran', loading: '3D model yükleniyor…', fwd: 'İleri', back: 'Geri', left: 'Sola', right: 'Sağa',
      orbitHint: 'Sürükleyerek döndürün, tekerlek ya da iki parmakla yaklaşın.', walkHint: 'Sürükleyerek etrafa bakın; W A S D, oklar ya da alttaki tuşlarla yürüyün.',
      noGl: 'Bu cihaz 3D görüntülemeyi desteklemiyor. Modeli indirip LampOff’ta açabilirsiniz.', app: 'LampOff’ta açmak için modeli indirin, uygulamada İçe aktar ile açın.', dl: '3D modeli indir', get: 'LampOff’u indir' },
    add3d: '3D model ekle (GLB)', added3d: '3D model eklendi.',
    w: 'Genişlik', d: 'Derinlik', h: 'Yükseklik', m: 'm', dims: 'Sahne ölçüleri', tech: 'Teknik bilgiler',
    kshort: { plan: 'PDF', rider: 'PDF', cad: 'DWG/DXF', mvr: 'MVR', model3d: '3D', photo: 'Fotoğraf', other: 'Dosya' },
    openPdf: 'PDF’i aç', openPhoto: 'Fotoğrafı aç', dl: 'indir', noFiles: 'Henüz dosya yok.',
    warnShort: 'Bilgiler sahneden gelir. Asma, yük ve elektrik değerlerini kurulumdan önce sahneyle teyit edin.',
    rigging: 'Asma noktaları ve yük', power: 'Elektrik', inventory: 'Mevcut ışık parkı', notes: 'Notlar',
    contact: 'Teknik iletişim', website: 'Web sitesi', files: 'Çizimler ve dosyalar', download: 'İndir', open: 'Aç',
    lampoffMade: 'Çizim LampOff tarafından hazırlandı, sahne onayladı',
    notFound: 'Bu sahne bulunamadı ya da yayından kaldırıldı.',
    disclaimer: 'Bu bilgiler sahne tarafından verilmiştir. LampOff doğruluğunu garanti etmez. Asma noktası, yük ve elektrik değerlerini kurulumdan önce mutlaka sahneyle teyit edin.',
    report: 'Hatalı ya da izinsiz içerik bildir', reportSent: 'Bildiriminiz alındı. En kısa sürede inceleyeceğiz.',
    reasons: { copyright: 'Telif / izinsiz yükleme', wrong: 'Bilgi yanlış ya da eski', personal: 'Kişisel veri içeriyor', security: 'Güvenlik açısından hassas', other: 'Diğer' },
    err: 'Bir hata oldu. Biraz sonra tekrar deneyin ya da info@lampofflighting.com adresine yazın.',
    loginTitle: 'Önce e-postanızı doğrulayın', loginText: 'E-posta adresinize tek kullanımlık bir giriş bağlantısı göndereceğiz. Şifre yok.',
    loginBtn: 'Giriş bağlantısı gönder', loginSent: 'Bağlantı gönderildi. E-postanızdaki bağlantıya bu cihazdan dokunun.',
    signedAs: 'Giriş yapılan adres:', signOut: 'Çıkış',
    sent: 'Teşekkürler! Sahneniz onay kuyruğuna alındı. İnceledikten sonra yayına alacağız ve size e-postayla haber vereceğiz.',
    uploading: 'Dosyalar yükleniyor…', tooBig: 'Bir dosya 50 MB sınırını aşıyor:', badExt: 'Bu dosya türü kabul edilmiyor:',
    needPdf: 'En az bir PDF (sahne planı ya da teknik şartname) ekleyin.',
    reqSent: 'Talebiniz alındı. En geç 3 iş günü içinde size dönüş yapacağız.',
    adminOnly: 'Bu sayfa yalnızca yöneticiler içindir.', pending: 'Onay bekleyen sahneler', reports: 'Bildirimler', requests: 'Çizim talepleri',
    approve: 'Onayla ve yayınla', reject: 'Reddet', remove: 'Yayından kaldır', reasonQ: 'Gerekçe (yükleyene iletilecek):',
    markLampoff: 'LampOff hazırladı etiketi', handled: 'İşlendi', empty: 'Boş.', published: 'Yayında',
    mailReject: 'Sahne başvurunuz hakkında', submitter: 'Yükleyen', ip: 'IP',
  },
  en: {
    off: 'The venue library is being prepared. Coming soon.',
    loading: 'Loading…', none: 'No venues match this filter.',
    all: 'All', search: 'Search venue or city',
    types: { theatre: 'Theatre', concert: 'Concert hall', club: 'Club', outdoor: 'Outdoor', multi: 'Multi-purpose hall', tv: 'TV studio', other: 'Other' },
    kinds: { plan: 'Stage plan', rider: 'Technical specification', cad: 'CAD drawing (DWG/DXF)', mvr: 'MVR', model3d: '3D model (GLB)', photo: 'Photo', other: 'Other' },
    v3: { title: '3D venue', orbit: 'Orbit', walk: 'Walk inside', lights: 'Lights', full: 'Full screen', loading: 'Loading 3D model…', fwd: 'Forward', back: 'Back', left: 'Left', right: 'Right',
      orbitHint: 'Drag to rotate, scroll or pinch to zoom.', walkHint: 'Drag to look around; walk with W A S D, the arrow keys or the buttons below.',
      noGl: 'This device cannot show 3D. Download the model and open it in LampOff.', app: 'To open it in LampOff, download the model and use Import in the app.', dl: 'Download 3D model', get: 'Get LampOff' },
    add3d: 'Add 3D model (GLB)', added3d: '3D model added.',
    w: 'Width', d: 'Depth', h: 'Height', m: 'm', dims: 'Stage dimensions', tech: 'Technical details',
    kshort: { plan: 'PDF', rider: 'PDF', cad: 'DWG/DXF', mvr: 'MVR', model3d: '3D', photo: 'Photo', other: 'File' },
    openPdf: 'Open PDF', openPhoto: 'Open photo', dl: 'download', noFiles: 'No files yet.',
    warnShort: 'Information comes from the venue. Confirm rigging, load and power figures with the venue before load-in.',
    rigging: 'Rigging points and loads', power: 'Power', inventory: 'House lighting inventory', notes: 'Notes',
    contact: 'Technical contact', website: 'Website', files: 'Drawings and files', download: 'Download', open: 'Open',
    lampoffMade: 'Drawing prepared by LampOff, approved by the venue',
    notFound: 'This venue was not found or has been removed.',
    disclaimer: 'This information was provided by the venue. LampOff does not guarantee its accuracy. Always confirm rigging, load and power figures with the venue before load-in.',
    report: 'Report wrong or unauthorised content', reportSent: 'Thank you, your report was received. We will review it shortly.',
    reasons: { copyright: 'Copyright / uploaded without permission', wrong: 'Wrong or outdated information', personal: 'Contains personal data', security: 'Security-sensitive', other: 'Other' },
    err: 'Something went wrong. Please try again later or write to info@lampofflighting.com.',
    loginTitle: 'First, verify your email', loginText: 'We will send a one-time sign-in link to your email. No password.',
    loginBtn: 'Send sign-in link', loginSent: 'Link sent. Open the link in your email on this device.',
    signedAs: 'Signed in as:', signOut: 'Sign out',
    sent: 'Thank you! Your venue is in the review queue. We will publish it after review and let you know by email.',
    uploading: 'Uploading files…', tooBig: 'A file is over the 50 MB limit:', badExt: 'This file type is not accepted:',
    needPdf: 'Add at least one PDF (stage plan or technical specification).',
    reqSent: 'Your request was received. We will get back to you within 3 business days.',
    adminOnly: 'This page is for administrators only.', pending: 'Pending venues', reports: 'Reports', requests: 'Drawing requests',
    approve: 'Approve and publish', reject: 'Reject', remove: 'Unpublish', reasonQ: 'Reason (sent to the uploader):',
    markLampoff: 'Prepared by LampOff badge', handled: 'Handled', empty: 'Empty.', published: 'Published',
    mailReject: 'About your venue submission', submitter: 'Uploader', ip: 'IP',
  },
}[L];

const EXT_KIND = { pdf: 'plan', dwg: 'cad', dxf: 'cad', mvr: 'mvr', glb: 'model3d', jpg: 'photo', jpeg: 'photo', png: 'photo', webp: 'photo' };
const MAX = 50 * 1024 * 1024;
const root = document.querySelector('[data-s-page]');
const page = root?.dataset.sPage;
const links = JSON.parse(root?.dataset.sLinks || '{}');
const cfg = window.LAMPOFF_SAHNE || {};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const msg = (el, text, ok) => { el.textContent = text; el.className = 'ymsg ' + (ok ? 'ok' : 'err'); el.hidden = false; };
const slugify = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const fmtSize = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const venueUrl = (slug) => links.venue + '?s=' + encodeURIComponent(slug);

if (!root) { /* sayfa bu betiği kullanmıyor */ }
else if (!cfg.url || !cfg.anonKey) { root.innerHTML = `<p class="s-off">${esc(T.off)}</p>`; }
else {
  const sb = createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
  const run = { list, venue, add, request, admin }[page];
  run && run(sb).catch((e) => { console.error(e); root.innerHTML = `<p class="ymsg err">${esc(T.err)}</p>`; });
}

// ---------- Liste ----------
async function list(sb) {
  root.innerHTML = `<div class="s-filter"><input type="search" class="s-q" placeholder="${esc(T.search)}" aria-label="${esc(T.search)}">
    <select class="s-type" aria-label="type"><option value="">${esc(T.all)}</option>${Object.entries(T.types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></div>
    <p class="s-load">${esc(T.loading)}</p><div class="s-grid"></div>`;
  const { data, error } = await sb.from('venues')
    .select('slug,name,city,country,venue_type,stage_width_m,stage_depth_m,prepared_by_lampoff,venue_files(kind)')
    .eq('status', 'approved').order('city').order('name').limit(1000);
  if (error) throw error;
  const grid = root.querySelector('.s-grid'), q = root.querySelector('.s-q'), ty = root.querySelector('.s-type');
  root.querySelector('.s-load').remove();
  const draw = () => {
    const term = q.value.trim().toLocaleLowerCase(L);
    const rows = data.filter((v) => (!ty.value || v.venue_type === ty.value) &&
      (!term || (v.name + ' ' + v.city).toLocaleLowerCase(L).includes(term)));
    grid.innerHTML = rows.length ? rows.map((v) => `<a class="s-card" href="${esc(venueUrl(v.slug))}">
      <b>${esc(v.name)}</b><span>${esc(v.city)}${v.country !== 'TR' ? ', ' + esc(v.country) : ''} · ${esc(T.types[v.venue_type] || '')}</span>
      ${v.stage_width_m && v.stage_depth_m ? `<small>${esc(T.dims)}: ${v.stage_width_m} × ${v.stage_depth_m} ${T.m}</small>` : ''}
      <span class="s-chips">${[...new Set((v.venue_files || []).map((f) => T.kshort[f.kind] || T.kshort.other))].map((k) => `<i>${esc(k)}</i>`).join('')}</span>
      ${v.prepared_by_lampoff ? `<em class="s-badge">${L === 'en' ? 'Drawn by LampOff' : 'LampOff çizdi'}</em>` : ''}</a>`).join('') : `<p class="yempty">${esc(T.none)}</p>`;
  };
  q.addEventListener('input', draw); ty.addEventListener('change', draw); draw();
}

// ---------- Sahne sayfası ----------
async function venue(sb) {
  const slug = new URLSearchParams(location.search).get('s') || '';
  root.innerHTML = `<p>${esc(T.loading)}</p>`;
  const { data: v, error } = await sb.from('venues').select('*').eq('slug', slug).maybeSingle();
  if (error) throw error;
  if (!v || v.status !== 'approved') { root.innerHTML = `<p class="yempty">${esc(T.notFound)}</p>`; return; }
  const { data: files, error: fe } = await sb.from('venue_files').select('*').eq('venue_id', v.id).order('kind').order('created_at');
  if (fe) throw fe;
  document.title = v.name + ' – ' + v.city + ' · LampOff';
  const urls = await signAll(sb, files);
  const firstPdf = files.find((f) => /\.pdf$/i.test(f.path));
  const photos = files.filter((f) => f.kind === 'photo');
  const model = files.find((f) => f.kind === 'model3d');
  const txt = (label, val) => val ? `<div class="row"><dt>${esc(label)}</dt><dd>${esc(val).replace(/\n/g, '<br>')}</dd></div>` : '';
  const tiles = [[T.w, v.stage_width_m], [T.d, v.stage_depth_m], [T.h, v.stage_height_m]].filter((x) => x[1] != null);
  const ext = (p) => p.split('.').pop().toLowerCase();
  const btn = (f) => /\.pdf$/i.test(f.path) ? T.openPdf : f.kind === 'photo' ? T.openPhoto : ext(f.path).toUpperCase() + ' ' + T.dl;
  root.innerHTML = `
    <p class="kicker">${esc(v.city)}${v.country !== 'TR' ? ', ' + esc(v.country) : ''} · ${esc(T.types[v.venue_type] || '')}</p>
    <h1>${esc(v.name)}</h1>
    ${v.prepared_by_lampoff ? `<p class="s-badge big">${esc(T.lampoffMade)}</p>` : ''}
    ${tiles.length ? `<div class="s-stats">${tiles.map((x) => `<div><b>${x[1]} ${T.m}</b><span>${esc(x[0])}</span></div>`).join('')}</div>` : ''}
    ${model && urls[model.path] ? `<h2>${esc(T.v3.title)}</h2><div class="s-3d"></div>
      <p class="tnote s-3dapp">${esc(T.v3.app)} <a href="${esc(urls[model.path])}" download>${esc(T.v3.dl)}</a> · <a href="${esc(links.app)}">${esc(T.v3.get)}</a></p>` : ''}
    <h2>${esc(T.files)}</h2>
    ${files.length ? `<ul class="s-files">${files.map((f) => `<li><span class="s-ftype">${esc(T.kshort[f.kind] || ext(f.path).toUpperCase())}</span><span><b>${esc(f.title || f.path.split('/').pop())}</b><small>${esc(T.kinds[f.kind] || '')}${f.size_bytes ? ' · ' + fmtSize(f.size_bytes) : ''}</small></span>
      ${urls[f.path] ? `<a class="btn" href="${esc(urls[f.path])}" target="_blank" rel="noopener">${esc(btn(f))}</a>` : ''}</li>`).join('')}</ul>` : `<p class="tnote">${esc(T.noFiles)}</p>`}
    ${firstPdf && urls[firstPdf.path] ? `<iframe class="s-pdf" src="${esc(urls[firstPdf.path])}" title="${esc(firstPdf.title || 'PDF')}" loading="lazy"></iframe>` : ''}
    ${photos.length ? `<div class="s-photos">${photos.filter((p) => urls[p.path]).map((p) => `<img src="${esc(urls[p.path])}" alt="${esc(p.title || v.name)}" loading="lazy">`).join('')}</div>` : ''}
    <h2>${esc(T.tech)}</h2>
    <p class="s-warn">${esc(T.warnShort)}</p>
    <dl class="req">
      ${txt(T.rigging, v.rigging)}${txt(T.power, v.power)}${txt(T.inventory, v.lighting_inventory)}${txt(T.notes, v.notes)}
      ${v.contact_email ? `<div class="row"><dt>${esc(T.contact)}</dt><dd><a href="mailto:${esc(v.contact_email)}">${esc(v.contact_email)}</a></dd></div>` : ''}
      ${v.website ? `<div class="row"><dt>${esc(T.website)}</dt><dd><a href="${esc(v.website)}" rel="noopener nofollow ugc" target="_blank">${esc(v.website)}</a></dd></div>` : ''}
    </dl>
    <p class="tnote s-req-link"><a href="${esc(links.request)}">${esc(L === 'en' ? 'Want LampOff to draw your venue? Request a drawing.' : 'Sahnenizin çizimini LampOff hazırlasın mı? Talep gönderin.')}</a></p>
    <details class="s-report"><summary>${esc(T.report)}</summary>${reportForm()}</details>`;
  bindReport(sb, root.querySelector('.s-report form'), v.id);
  const box3d = root.querySelector('.s-3d');
  if (box3d) {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) { box3d.innerHTML = `<p class="tnote">${esc(T.v3.noGl)}</p>`; return; }
    try { (await import(new URL('./sahne3d.js', import.meta.url).href)).mount(box3d, urls[model.path], T.v3); }
    catch (e) { console.error(e); box3d.innerHTML = `<p class="tnote">${esc(T.v3.noGl)}</p>`; }
  }
}

async function signAll(sb, files) {
  const out = {};
  if (!files.length) return out;
  const { data, error } = await sb.storage.from('cizimler').createSignedUrls(files.map((f) => f.path), 3600);
  if (error) throw error;
  data.forEach((d) => { if (d.signedUrl) out[d.path] = d.signedUrl; });
  return out;
}

function reportForm() {
  return `<form class="sform" novalidate>
    <label><span>${L === 'en' ? 'Reason' : 'Neden'}</span><select name="reason" required>${Object.entries(T.reasons).map(([k, r]) => `<option value="${k}">${esc(r)}</option>`).join('')}</select></label>
    <label><span>${L === 'en' ? 'Details (which file, what is wrong, are you the rights holder?)' : 'Ayrıntı (hangi dosya, ne yanlış, hak sahibi misiniz?)'}</span><textarea name="message" required minlength="5" maxlength="4000"></textarea></label>
    <label><span>${L === 'en' ? 'Email for our reply (optional)' : 'Cevap için e-posta (isteğe bağlı)'}</span><input type="email" name="email" maxlength="120" autocomplete="email"></label>
    <p class="tnote">${L === 'en' ? 'Your email and IP address are kept only to handle this report. See the <a href="' + esc(links.privacy) + '">privacy policy</a>.' : 'E-posta ve IP adresiniz yalnızca bu bildirimi işlemek için saklanır. <a href="' + esc(links.privacy) + '">Gizlilik politikası</a>.'}</p>
    <button class="btn go" type="submit">${L === 'en' ? 'Send report' : 'Bildir'}</button><p class="ymsg" hidden></p></form>`;
}
function bindReport(sb, f, venueId) {
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const out = f.querySelector('.ymsg'), fd = new FormData(f);
    if (!f.reportValidity()) return;
    f.querySelector('button').disabled = true;
    const { error } = await sb.from('reports').insert({ venue_id: venueId, reason: fd.get('reason'), message: fd.get('message').trim(), reporter_email: fd.get('email').trim() || null });
    f.querySelector('button').disabled = false;
    if (error) { console.error(error); msg(out, T.err); } else { f.reset(); msg(out, T.reportSent, true); }
  });
}

// ---------- Giriş (e-posta bağlantısı) ----------
async function requireLogin(sb, then) {
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    const bar = h(`<p class="tnote s-who">${esc(T.signedAs)} <b>${esc(session.user.email)}</b> · <a href="#" class="s-out">${esc(T.signOut)}</a></p>`);
    bar.querySelector('.s-out').addEventListener('click', async (e) => { e.preventDefault(); await sb.auth.signOut(); location.reload(); });
    return then(session, bar);
  }
  root.innerHTML = `<form class="sform s-login"><h2>${esc(T.loginTitle)}</h2><p class="tnote">${esc(T.loginText)}</p>
    <label><span>E-posta</span><input type="email" name="email" required maxlength="120" autocomplete="email"></label>
    <button class="btn go" type="submit">${esc(T.loginBtn)}</button><p class="ymsg" hidden></p></form>`;
  const f = root.querySelector('form');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    f.querySelector('button').disabled = true;
    const { error } = await sb.auth.signInWithOtp({ email: f.email.value.trim(), options: { emailRedirectTo: location.href.split('#')[0] } });
    f.querySelector('button').disabled = false;
    if (error) { console.error(error); msg(f.querySelector('.ymsg'), T.err); } else msg(f.querySelector('.ymsg'), T.loginSent, true);
  });
  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN') location.reload(); });
}

// ---------- Sahne ekle ----------
async function add(sb) {
  await requireLogin(sb, (session, bar) => {
    const tpl = document.getElementById('s-add-form');
    root.innerHTML = '';
    root.append(bar, tpl.content.cloneNode(true));
    const f = root.querySelector('form'), out = f.querySelector('.ymsg');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const fd = new FormData(f);
      const files = [...f.querySelector('input[type=file]').files];
      for (const file of files) {
        const ext = file.name.split('.').pop().toLowerCase();
        if (!EXT_KIND[ext]) return msg(out, T.badExt + ' ' + file.name);
        if (file.size > MAX) return msg(out, T.tooBig + ' ' + file.name);
      }
      if (!files.some((x) => /\.pdf$/i.test(x.name))) return msg(out, T.needPdf);
      const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        const id = crypto.randomUUID();
        const num = (k) => { const x = parseFloat(String(fd.get(k) || '').replace(',', '.')); return Number.isFinite(x) ? x : null; };
        const str = (k) => String(fd.get(k) || '').trim() || null;
        const row = {
          id, slug: (slugify(fd.get('name') + '-' + fd.get('city')) || 'sahne') + '-' + id.slice(0, 6),
          name: str('name'), city: str('city'), country: (str('country') || 'TR').toUpperCase(), venue_type: fd.get('venue_type'),
          stage_width_m: num('w'), stage_depth_m: num('d'), stage_height_m: num('h'),
          rigging: str('rigging'), power: str('power'), lighting_inventory: str('inventory'), notes: str('notes'),
          contact_email: str('contact_email'), website: str('website'),
          authority_confirmed: fd.get('authority') === 'on', license_accepted: fd.get('license') === 'on',
        };
        const { error } = await sb.from('venues').insert(row);
        if (error) throw error;
        msg(out, T.uploading, true);
        for (const file of files) {
          const ext = file.name.split('.').pop().toLowerCase();
          const base = slugify(file.name.replace(/\.[^.]+$/, '')) || 'dosya';
          const path = `${id}/${Date.now().toString(36)}-${base}.${ext}`;
          const up = await sb.storage.from('cizimler').upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
          if (up.error) throw up.error;
          const kind = ext === 'pdf' && /rider|sartname|şartname|spec|teknik/i.test(file.name) ? 'rider' : EXT_KIND[ext];
          const { error: e2 } = await sb.from('venue_files').insert({ venue_id: id, path, kind, title: file.name.slice(0, 120), size_bytes: file.size });
          if (e2) throw e2;
        }
        f.replaceWith(h(`<p class="ymsg ok">${esc(T.sent)}</p>`));
      } catch (err) {
        console.error(err); msg(out, T.err + (err?.message ? ' (' + err.message + ')' : '')); btn.disabled = false;
      }
    });
  });
}

// ---------- Çizim talebi ----------
async function request(sb) {
  const f = root.querySelector('form'), out = f.querySelector('.ymsg');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const fd = new FormData(f), s = (k) => String(fd.get(k) || '').trim() || null;
    f.querySelector('button').disabled = true;
    const { error } = await sb.from('drawing_requests').insert({
      venue_name: s('venue_name'), city: s('city'), country: (s('country') || 'TR').toUpperCase(),
      contact_name: s('contact_name'), contact_email: s('contact_email'), contact_phone: s('contact_phone'),
      what_needed: s('what_needed'), has_existing_drawings: fd.get('has_existing') === 'on', consent: fd.get('consent') === 'on',
    });
    f.querySelector('button').disabled = false;
    if (error) { console.error(error); msg(out, T.err); } else { f.replaceWith(h(`<p class="ymsg ok">${esc(T.reqSent)}</p>`)); }
  });
}

// ---------- Yönetim ----------
async function admin(sb) {
  await requireLogin(sb, async (session, bar) => {
    const { data: isAdmin } = await sb.rpc('is_admin');
    root.innerHTML = '';
    root.append(bar);
    if (!isAdmin) { root.append(h(`<p class="ymsg err">${esc(T.adminOnly)}</p>`)); return; }
    const box = h('<div></div>'); root.append(box);
    const draw = async () => {
      const [pv, pr, rp, rq, ap] = await Promise.all([
        sb.from('venues').select('*').eq('status', 'pending').order('created_at'),
        sb.from('venue_private').select('*'),
        sb.from('reports').select('*').is('handled_at', null).order('created_at'),
        sb.from('drawing_requests').select('*').in('status', ['new', 'contacted', 'in_progress']).order('created_at'),
        sb.from('venues').select('id,slug,name,city,prepared_by_lampoff').eq('status', 'approved').order('name'),
      ]);
      for (const r of [pv, pr, rp, rq, ap]) if (r.error) throw r.error;
      const priv = Object.fromEntries(pr.data.map((p) => [p.venue_id, p]));
      const allFiles = pv.data.length ? (await sb.from('venue_files').select('*').in('venue_id', pv.data.map((v) => v.id))).data || [] : [];
      const urls = await signAll(sb, allFiles);
      const names = Object.fromEntries(ap.data.map((v) => [v.id, v.name]));
      box.innerHTML = `
        <h2>${esc(T.pending)} (${pv.data.length})</h2>
        ${pv.data.map((v) => { const p = priv[v.id] || {}; const fs = allFiles.filter((f) => f.venue_id === v.id); return `
          <article class="s-adm" data-id="${v.id}">
            <h3>${esc(v.name)} · ${esc(v.city)} ${esc(v.country)}</h3>
            <p class="tnote">${esc(T.types[v.venue_type])} · ${[v.stage_width_m, v.stage_depth_m, v.stage_height_m].map((x) => x ?? '–').join(' × ')} m · ${new Date(v.created_at).toLocaleString(L)}</p>
            <p class="tnote">${esc(T.submitter)}: <a href="mailto:${esc(p.submitter_email)}">${esc(p.submitter_email)}</a> · ${esc(T.ip)}: ${esc(p.submit_ip)}</p>
            ${[['rigging', T.rigging], ['power', T.power], ['lighting_inventory', T.inventory], ['notes', T.notes], ['contact_email', T.contact], ['website', T.website]].filter(([k]) => v[k]).map(([k, lbl]) => `<p><b>${esc(lbl)}:</b> ${esc(v[k]).replace(/\n/g, '<br>')}</p>`).join('')}
            <ul class="s-files">${fs.map((f) => `<li><span>${esc(f.title)} <small>${esc(T.kinds[f.kind] || f.kind)} · ${fmtSize(f.size_bytes || 0)}</small></span>${urls[f.path] ? `<a class="btn" target="_blank" rel="noopener" href="${esc(urls[f.path])}">${esc(T.open)}</a>` : ''}</li>`).join('')}</ul>
            <label class="s-up3d">${esc(T.add3d)} <input type="file" accept=".glb" class="s-add3d" data-venue="${v.id}"></label>
            <label class="ychk"><input type="checkbox" class="s-lo"> <span>${esc(T.markLampoff)}</span></label>
            <div class="s-act"><button class="btn go" data-a="approve">${esc(T.approve)}</button><button class="btn" data-a="reject">${esc(T.reject)}</button></div>
          </article>`; }).join('') || `<p class="tnote">${esc(T.empty)}</p>`}
        <h2>${esc(T.reports)} (${rp.data.length})</h2>
        ${rp.data.map((r) => `<article class="s-adm" data-report="${r.id}"><p><b>${esc(T.reasons[r.reason])}</b> · ${esc(names[r.venue_id] || r.venue_id || '')} · ${new Date(r.created_at).toLocaleString(L)}</p>
          <p>${esc(r.message)}</p><p class="tnote">${r.reporter_email ? `<a href="mailto:${esc(r.reporter_email)}">${esc(r.reporter_email)}</a> · ` : ''}${esc(T.ip)}: ${esc(r.reporter_ip)}</p>
          <div class="s-act">${r.venue_id && names[r.venue_id] ? `<button class="btn" data-a="remove" data-venue="${r.venue_id}">${esc(T.remove)}</button>` : ''}<button class="btn" data-a="handled">${esc(T.handled)}</button></div></article>`).join('') || `<p class="tnote">${esc(T.empty)}</p>`}
        <h2>${esc(T.requests)} (${rq.data.length})</h2>
        ${rq.data.map((r) => `<article class="s-adm" data-req="${r.id}"><p><b>${esc(r.venue_name)}</b> · ${esc(r.city)} ${esc(r.country)} · ${new Date(r.created_at).toLocaleString(L)}</p>
          <p>${esc(r.what_needed)}</p><p class="tnote">${esc(r.contact_name)} · <a href="mailto:${esc(r.contact_email)}">${esc(r.contact_email)}</a>${r.contact_phone ? ' · ' + esc(r.contact_phone) : ''}${r.has_existing_drawings ? (L === 'en' ? ' · has existing drawings' : ' · elinde çizim var') : ''}</p>
          <select class="s-rqst">${Object.entries(L === 'en' ? { new: 'New', contacted: 'Contacted', in_progress: 'In progress', done: 'Done', declined: 'Declined' } : { new: 'Yeni', contacted: 'İletişime geçildi', in_progress: 'Hazırlanıyor', done: 'Tamamlandı', declined: 'Reddedildi' }).map(([s, lbl]) => `<option value="${s}" ${s === r.status ? 'selected' : ''}>${lbl}</option>`).join('')}</select></article>`).join('') || `<p class="tnote">${esc(T.empty)}</p>`}
        <h2>${esc(T.published)} (${ap.data.length})</h2>
        <ul class="s-files">${ap.data.map((v) => `<li data-venue="${v.id}"><span><a href="${esc(venueUrl(v.slug))}">${esc(v.name)}</a> <small>${esc(v.city)}${v.prepared_by_lampoff ? ' · LampOff' : ''}</small><label class="s-up3d">${esc(T.add3d)} <input type="file" accept=".glb" class="s-add3d" data-venue="${v.id}"></label></span><button class="btn" data-a="remove" data-venue="${v.id}">${esc(T.remove)}</button></li>`).join('')}</ul>`;
    };
    box.addEventListener('click', async (e) => {
      const b = e.target.closest('button[data-a]'); if (!b) return;
      const a = b.dataset.a; b.disabled = true;
      try {
        if (a === 'approve') {
          const art = b.closest('article');
          const { error } = await sb.from('venues').update({ status: 'approved', status_reason: null, prepared_by_lampoff: art.querySelector('.s-lo').checked }).eq('id', art.dataset.id);
          if (error) throw error;
        } else if (a === 'reject' || a === 'remove') {
          const id = b.dataset.venue || b.closest('article').dataset.id;
          const reason = prompt(T.reasonQ); if (!reason) { b.disabled = false; return; }
          const { error } = await sb.from('venues').update({ status: a === 'reject' ? 'rejected' : 'removed', status_reason: reason }).eq('id', id);
          if (error) throw error;
          // Reddedilen ya da kaldırılan sahnenin dosyalarını depodan sil (veri en aza indirme).
          const { data: fs } = await sb.from('venue_files').select('path').eq('venue_id', id);
          if (fs?.length) await sb.storage.from('cizimler').remove(fs.map((f) => f.path));
          const { data: p } = await sb.from('venue_private').select('submitter_email').eq('venue_id', id).maybeSingle();
          if (p?.submitter_email) location.href = `mailto:${p.submitter_email}?subject=${encodeURIComponent(T.mailReject)}&body=${encodeURIComponent(reason)}`;
          const rep = b.closest('article[data-report]');
          if (rep) await sb.from('reports').update({ handled_at: new Date().toISOString(), handled_note: a + ': ' + reason }).eq('id', rep.dataset.report);
        } else if (a === 'handled') {
          const { error } = await sb.from('reports').update({ handled_at: new Date().toISOString() }).eq('id', b.closest('article').dataset.report);
          if (error) throw error;
        }
        await draw();
      } catch (err) { console.error(err); alert(T.err + ' ' + (err.message || '')); b.disabled = false; }
    });
    box.addEventListener('change', async (e) => {
      if (e.target.matches('.s-add3d')) {
        const file = e.target.files[0], vid = e.target.dataset.venue; if (!file) return;
        if (!/\.glb$/i.test(file.name) || file.size > MAX) { alert(T.badExt + ' ' + file.name); return; }
        try {
          const path = `${vid}/${Date.now().toString(36)}-model.glb`;
          const up = await sb.storage.from('cizimler').upload(path, file, { contentType: 'model/gltf-binary', upsert: false });
          if (up.error) throw up.error;
          const { error } = await sb.from('venue_files').insert({ venue_id: vid, path, kind: 'model3d', title: file.name.slice(0, 120), size_bytes: file.size });
          if (error) throw error;
          alert(T.added3d); await draw();
        } catch (err) { console.error(err); alert(T.err + ' ' + (err.message || '')); }
        return;
      }
      if (!e.target.matches('.s-rqst')) return;
      const { error } = await sb.from('drawing_requests').update({ status: e.target.value }).eq('id', e.target.closest('article').dataset.req);
      if (error) alert(T.err);
    });
    await draw();
  });
}
