/* Ödevdeki işlemi anlatan adımlar doğru mu? Yüzlerce işlem için her eşitlik yeniden hesaplanır. Hata varsa derleme durur. */
import { islemAnlat, islemCoz, islemYaz, benzerIslem, islemSinif } from '../js/core/islem-anlat.js';
import { islemCizim } from '../js/data/islem-cizim.js';
import { fileURLToPath } from 'node:url';

const say = (s) => +s.replace(/\u00A0/g, '');
/** “20 × 3 + 4” gibi soldan sağa; önce çarpma */
const hesap = (y) => y.split(' + ').reduce((t, p) => t + (p.includes(' − ') ? p.split(' − ').map(say).reduce((a, b) => a - b) : p.split(' × ').map(say).reduce((a, b) => a * b)), 0);
export function islemDenetimi(){
  const hata = new Set(), T = [], r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  for(let a = 0; a <= 20; a++) for(let b = 0; b <= 20; b++){ T.push(['+', a, b]); if(b <= a) T.push(['−', a, b]); if(a <= 12 && b <= 12) T.push(['×', a, b]); if(b) T.push(['÷', a * 3 + r(0, 2), b]); }
  for(let i = 0; i < 900; i++){ const x = r(1, 10 ** r(2, 5)), y = r(1, 10 ** r(1, 5)); T.push(['+', x, y], ['−', Math.max(x, y), Math.min(x, y)], ['×', x % 1000, y % 100], ['÷', x % 1000 + 1, r(2, 9)], ['×', r(1, 9) * 10 ** r(0, 3), r(1, 9) * 10 ** r(1, 3)], ['÷', r(1, 99) * 10 ** r(1, 3), 10 ** r(1, 3)]); }
  for(let p = 2; p <= 12; p++) for(let a = 0; a <= p; a++) for(let b = 0; b <= p; b++) T.push(['+', a, b, p], ['−', a, b, p]);
  for(let p = 2; p <= 12; p++) for(let i = 0; i < 20; i++){ const a = r(1, 2 * p), b = r(1, 2 * p); T.push(['+', a, b, p], ['−', Math.max(a, b), Math.min(a, b), p]); } // bütünü aşan kesirler
  for(let i = 0; i < 40; i++) T.push(['×', r(2, 40), 10], ['×', 10, r(2, 40)], ['×', r(1000, 9999), r(1000, 9999)]);
  let n = 0, resim = 0;
  for(const [op, a, b, p] of T){
    const x = p ? { op, a, b, p, q:p } : { op, a, b }, ad = islemYaz(x), y = islemAnlat(x), e = (m) => hata.add(`${ad}: ${m}`);
    const c = islemCoz(ad); if(!c || c.a !== a || c.b !== b || c.op !== op) e('yazılınca okunmuyor');
    if(y.uyari){ if(!(op === '÷' && a < b) && !(p && b > a) && !(op === '×' && a * b > 9999999)) e(`gereksiz uyarı: ${y.uyari}`); continue; }
    n++;
    const S = [y.sor, ...y.adim, y.kon, y.not].filter(Boolean), hep = S.join(' ');
    if(/undefined|NaN|Infinity|\[object|null/.test(hep)) e('bozuk metin');
    for(const s of S) for(const m of s.replace(/\d+\/\d+/g, '').match(/[\d\u00A0]+(?: [+−×] [\d\u00A0]+)+ = [\d\u00A0]+/g) || []){ const [sol, sag] = m.split(' = '); if(hesap(sol) !== say(sag)) e(`yanlış eşitlik ${m}`); }
    for(const s of S.flatMap((t) => t.split(/(?<=[.!?])\s+/))) if(s.replace(/ [+−×÷=] /g, ' ').split(/\s+/).length > 14) e(`uzun cümle: ${s}`);
    if(/(?<!10)\d[’'](?:de|da|den|dan|e|a|i|ı|u|ü|in|ın|un|ün|si|sı)\b/.test(hep.replace(/10’[aeu]n?/g, ''))) e('değişken sayıya ek');
    const t = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : Math.floor(a / b), son = y.adim.join(' ').replace(/\u00A0/g, '');
    if(!new RegExp(`(?<!\\d)${t}(?!\\d)`).test(son) && !(p && t === p)) e(`sonuç ${t} adımlarda yok`);
    if(op === '÷' && a % b && !son.includes(`kalan ${a % b}`)) e('kalan söylenmiyor');
    if(y.adim.length > 9) e(`${y.adim.length} adım`);
    // resim: bozuk değil, telefona sığıyor, boyalı parça sayısı işlemle aynı
    const g = islemCizim(x, y);
    if(g){ resim++;
      if(/undefined|NaN|Infinity|null/.test(g.join(' '))) e('resim bozuk');
      for(const [, w] of g[0].matchAll(/viewBox="0 0 ([\d.]+)/g)) if(w > 345) e(`resim ${w} genişlikte, yazısı okunmaz`);
      for(const s of g[1].split(/(?<=[.!?])\s+/)) if(s.split(' ').length > 12) e(`resim alt yazısı uzun: ${s}`);
      if(/(?<!10)\d[’'](?:de|da|den|dan|e|a|i|ı|u|ü)\b/.test(g[1])) e('resim alt yazısında değişken sayıya ek');
      const yesil = (g[0].match(/og-a og-(?:i3|k1)/g) || []).length, tur = (g[0].match(/og-b og-(?:i3|k1)/g) || []).length, iste = p ? (op === '+' ? [a, b] : [a - b, b]) : { 'Eş grupları sayma':[t, 0], '10 katından bir grup eksiltme':[t, Math.min(a, b)], '10 katının yarısı':[t, 0], '5 katından yararlanma':[5 * b, t - 5 * b], 'Çarpmayı düşünme':[t * b, a % b] }[y.yol];
      if(iste && (yesil !== iste[0] || tur !== iste[1])) e(`resimde ${yesil} ve ${tur} parça boyalı, ${iste.join(' ve ')} olmalı`);
      if(y.yol === 'Onluk sayma' && !(g[1] === `${t / 10} tane onluk.` && y.adim[0].startsWith(`${t / 10} tane onluk`))) e(`resimde ${g[1]}`);
      if(y.yol === 'Eş grupları sayma' && !g[1].endsWith(`her sırada ${y.adim[1].match(/\d+/)[0]} tane.`)) e(`adımla resim ayrı: ${g[1]}`);
      if(y.yol === 'Parçalayıp toplama' && g[0].includes('↓')){ const e1 = a % 10 + b % 10 > 9, e2 = Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 + e1 > 9; if(/10 birlik/.test(g[1]) !== e1 || /1 yüzlük/.test(g[1]) !== e2) e(`elde sözü: ${g[1]}`); }
      if(y.yol === 'Parçalayıp toplama' && g[0].includes('og-tablo')){ // her sütun: elde + üst + alt, sonuç rakamını ve soldaki eldeyi verir
        const R = [...g[0].matchAll(/<tr>(.*?)<\/tr>/g)].slice(1).map(([, r]) => [...r.matchAll(/<td>(.*?)<\/td>/g)].slice(1).map((m) => +m[1] || 0)), K = R.length === 4 ? R : [R[0].map(() => 0), ...R];
        if(K[0].some((_, i) => { const s = K[0][i] + K[1][i] + K[2][i]; return s % 10 !== K[3][i] || (i ? K[0][i - 1] : 0) !== Math.floor(s / 10); })) e('elde tablosu tutmuyor');
      }
      if(y.alan && y.alan[0].reduce((s, m) => s + m * y.alan[1], 0) !== (op === '×' ? t : t * b)) e('alan parçaları tutmuyor');
    }
    if(n % 7 === 0){ const z = benzerIslem(x); if(islemAnlat(z).yol !== y.yol || +islemSinif(z) > +islemSinif(x)) e(`benzeri başka yolda: ${islemYaz(z)}`); }
  }
  return { hata:[...hata], n, resim };
}
if(process.argv[1] === fileURLToPath(import.meta.url)){
  const s = islemDenetimi(); if(s.hata.length){ console.error(`HATA (${s.hata.length}):\n- ` + s.hata.slice(0, 40).join('\n- ')); process.exit(1); }
  console.log(`✓ İşlem denetimi: ${s.n} işlem, her adım yeniden hesaplandı, ${s.resim} işlemin resmi sayıldı, hata yok`);
}
