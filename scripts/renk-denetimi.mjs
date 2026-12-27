/* Çizimlerde yan yana kullanılan renkler, kırmızı ya da yeşili göremeyenlerin gözünde de ayrılıyor mu?
   Alt yazılar “yeşil … turuncu …” diye konuştuğu için iki rengin yalnız tonu değil, açıklığı da farklı olmalı.
   Benzetim: Machado, Oliveira ve Fernandes (2009) tam eksiklik matrisleri; fark: CIE76. 17’nin altı derlemeyi durdurur. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const GOZ = { normal:null, protan:[[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]], deutan:[[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]] };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
const gor = (c, m) => m ? m.map((r) => Math.min(1, Math.max(0, r.reduce((t, a, i) => t + a * c[i], 0)))) : c;
const isik = (c) => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
const lab = (c) => { const f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * c[0] + .3576 * c[1] + .1805 * c[2]) / .9505), y = f(isik(c)), z = f((.0193 * c[0] + .1192 * c[1] + .9505 * c[2]) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
export const renkFarki = (a, b, goz = 'normal') => { const [p, q] = [a, b].map((h) => lab(gor(rgb(h), GOZ[goz]))); return Math.hypot(...p.map((x, i) => x - q[i])); };
export const karsitlik = (a, b) => { const [p, q] = [a, b].map((h) => isik(rgb(h))).sort((x, y) => y - x); return (p + .05) / (q + .05); };

export function renkDenetimi(){
  const hata = [], css = readFileSync(new URL('../css/oyun.css', import.meta.url), 'utf8'), pdf = readFileSync(new URL('../malzeme-cizim.mjs', import.meta.url), 'utf8');
  const al = (s, k) => new RegExp(`${k}[:=\\s']+(#[0-9A-Fa-f]{6})`).exec(s)?.[1], satir = (b) => css.split('\n').find((x) => x.startsWith(b)) || '';
  const T = { 'açık görünüm':['--og-a', '--og-b', '--og-m', '--og-bos', '--og-cizgi'].map((k) => al(satir(':root{--og-a'), k)), 'koyu görünüm':['--og-a', '--og-b', '--og-m', '--og-bos'].map((k) => al(satir('body.a11y-contrast.a11y-dark{--og-a'), k)), 'yazdırılan malzeme':[...['YES', 'TUR', 'SAR'].map((k) => al(pdf, k)), '#FFFFFF'] };
  for(const [ad, [a, b, m, zemin, cizgi]] of Object.entries(T)){
    if(!a || !b || !m || !zemin){ hata.push(`${ad}: çizim renkleri bulunamadı`); continue; }
    for(const goz of Object.keys(GOZ)) for(const [n, x, y] of [['yeşil ile turuncu', a, b], ['turuncu ile sarı', b, m]]){ const f = renkFarki(x, y, goz); if(f < 17) hata.push(`${ad}, ${goz} görüş: ${n} ayrılmıyor (fark ${f.toFixed(0)})`); }
    if(cizgi) for(const [n, x] of [['yeşil', a], ['turuncu', b]]) if(karsitlik(x, cizgi) < 2.4) hata.push(`${ad}: çizgi ${n} karelerin üstünde seçilmiyor (${karsitlik(x, cizgi).toFixed(2)})`);
    if(cizgi) for(const [n, yazi, x] of [['yeşilin', zemin, a], ['turuncunun', '#18211B', b]]) if(karsitlik(yazi, x) < 4.5) hata.push(`${ad}: ${n} üstündeki yazı okunmuyor (${karsitlik(yazi, x).toFixed(2)})`);
    for(const [n, x] of [['yeşil', a], ['turuncu', b]]) if(karsitlik(x, zemin) < 3) hata.push(`${ad}: ${n} zeminden ayrılmıyor (${karsitlik(x, zemin).toFixed(2)})`);
  }
  return hata;
}
if(process.argv[1] === fileURLToPath(import.meta.url)){ const H = renkDenetimi(); if(H.length){ console.error(`HATA:\n- ${H.join('\n- ')}`); process.exit(1); } console.log('✓ Renk denetimi: çizim renkleri renk körlüğünde de ayrılıyor'); }
