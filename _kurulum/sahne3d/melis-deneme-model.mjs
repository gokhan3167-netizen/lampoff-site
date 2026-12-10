// Melis deneme başvurusundan (10 Ara 2026) çizilen sahne. Koordinat: metre, Y yukarı, sahne ön kenarı z=0, seyirci +z.
import { writeGLB } from '/home/user/lampoff-site/donustur/kaynak/glbw.mjs';
import fs from 'fs';
const groups = {};
function box(color, x0, y0, z0, x1, y1, z1) {
  const g = groups[color] ||= { pos: [], idx: [], srgb: color.split(',').map(Number) };
  const v = [[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
  for (const f of [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]]) { const s = g.pos.length / 3; for (const i of f) g.pos.push(...v[i]); g.idx.push(s, s+1, s+2, s, s+2, s+3); }
}
const C = { floor: '.30,.27,.25', stage: '.16,.16,.17', edge: '.85,.55,.15', wall: '.22,.22,.25', wall2: '.28,.27,.30',
  black: '.05,.05,.06', truss: '.78,.78,.80', seat: '.72,.14,.18', back: '.58,.10,.14', desk: '.22,.22,.24',
  fix: '.12,.12,.13', lens: '.85,.85,.95', stair: '.16,.16,.17', door: '.15,.35,.20' };
// Formdan: A=12 B=8 sahne yük.=1 F(grid)=10 G(kulis)=5 salon 15×9, tavan 10, portal yok, balkon yok
const A = 12, B = 8, SH = 1, F = 10, G = 5, SW = 15, SD = 9, TAV = 10;
const HX = A / 2 + G;               // sahne kutusu yarı genişliği (kulis dahil) = 11
// sahne kutusu
box(C.wall, -HX, 0, -B - .3, HX, SH + F + 1, -B);                     // arka duvar
box(C.wall2, -HX - .3, 0, -B, -HX, SH + F + 1, 0); box(C.wall2, HX, 0, -B, HX + .3, SH + .8, 0);   // kesit: sağ duvar alçak (içi görünsün)
box(C.stage, -HX, 0, -B, HX, SH, 0);                                   // sahne + kulisler
box(C.edge, -A / 2, SH, -.05, A / 2, SH + .02, 0);                     // oyun alanı ön kenarı
box(C.black, -A / 2 - .3, SH, -B, -A / 2, SH + F, -B + .2); box(C.black, A / 2, SH, -B, A / 2 + .3, SH + F, -B + .2);
for (const z of [-2.5, -5.5]) { box(C.black, -A / 2 - 1.5, SH, z, -A / 2, SH + F - 1, z + .15); box(C.black, A / 2, SH, z, A / 2 + 1.5, SH + F - 1, z + .15); }   // kulis perdeleri
box(C.wall, -HX, SH + F, -B, HX, SH + F + .3, 0);                      // grid
// salon (portal yok: sahne ile salon arası açık; salon sahneden dar ise kalan alan duvar)
box(C.floor, -SW / 2, -.05, 0, SW / 2, 0, SD);
box(C.wall2, -SW / 2 - .3, 0, 0, -SW / 2, TAV, SD); box(C.wall2, SW / 2, 0, 0, SW / 2 + .3, 1, SD);
box(C.wall, -SW / 2, 0, SD, SW / 2, 1, SD + .3);
box(C.wall, -HX, 0, -.3, -SW / 2, SH + F + 1, 0); box(C.wall, SW / 2, 0, -.3, HX, SH + .8, 0);
box(C.wall, -SW / 2, TAV, -.3, SW / 2, SH + F + 1, 0);                 // tavan üstü kalan alın
for (const x of [-SW / 2 + .05]) box(C.door, x, 0, SD - 2, x + .2, 2.4, SD - .8);
for (let i = 0; i < 3; i++) box(C.stair, A / 2 - 1.6, 0, .4 * i, A / 2 - .4, SH * (3 - i) / 3, .4 * (i + 1));   // sahne merdiveni
// asma hatları: Ön ve Orta, 12 m truss, 8 m (sahne zemininden)
function truss(x0, x1, y, z) {
  const t = .05, s = .3;
  for (const [dy, dz] of [[0, 0], [s, 0], [0, s], [s, s]]) box(C.truss, x0, y + dy, z + dz, x1, y + dy + t, z + dz + t);
  for (let x = x0; x <= x1; x += 1) { box(C.truss, x, y, z, x + t, y + s + t, z + t); box(C.truss, x, y, z + s, x + t, y + s + t, z + s + t); }
  for (const x of [x0 + .5, x1 - .5]) box(C.black, x, y + s, z + .15, x + .02, SH + F, z + .17);
}
const ONZ = -1, ORTAZ = -B / 2, TY = SH + 8;
truss(-A / 2, A / 2, TY, ONZ); truss(-A / 2, A / 2, TY, ORTAZ);
// 10 × Era 600 ön trussta (asılı, kafa aşağı)
for (let i = 0; i < 10; i++) {
  const x = -A / 2 + .6 + i * (A - 1.2) / 9;
  box(C.fix, x - .22, TY - .2, ONZ, x + .22, TY, ONZ + .3);           // gövde
  box(C.fix, x - .2, TY - .75, ONZ - .02, x - .16, TY - .2, ONZ + .32); box(C.fix, x + .16, TY - .75, ONZ - .02, x + .2, TY - .2, ONZ + .32); // boyunduruk
  box(C.fix, x - .14, TY - .85, ONZ - .05, x + .14, TY - .4, ONZ + .35); // kafa
  box(C.lens, x - .09, TY - .87, ONZ + .06, x + .09, TY - .85, ONZ + .24);
}
// seyirci: düz zemin, ortada koridor; FOH arka duvar önünde (formdaki 15 m salon derinliğini aşıyor)
const seat = (x, z) => { box(C.seat, x, 0, z, x + .5, .45, z + .5); box(C.back, x, .45, z + .4, x + .5, .95, z + .5); };
for (let r = 0; r < 5; r++) { const z = 1.6 + r * .9; for (let c = 0; c < 24; c++) { const x = -7.1 + c * .6; if (Math.abs(x + .25) < .8) continue; seat(x, z); } }
box(C.desk, -1.5, 0, SD - 2.2, 1.5, .9, SD - 1.2); box(C.black, -1.3, .9, SD - 2.1, 1.3, 1, SD - 1.4);
const prims = Object.values(groups).map((g) => ({ pos: Float32Array.from(g.pos), idx: g.idx, srgb: g.srgb }));
const glb = writeGLB(prims, 'melis-deneme-sahnesi');
fs.writeFileSync(process.argv[2], glb); console.log(glb.length);
