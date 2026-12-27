/* Ödevdeki işlemi anlatan adımlar doğru mu? Yüzlerce işlem için her eşitlik yeniden hesaplanır. Hata varsa derleme durur. */
import { islemAnlat, islemCoz, islemYaz, benzerIslem, islemSinif } from '../js/core/islem-anlat.js';
import { fileURLToPath } from 'node:url';

const say = (s) => +s.replace(/\u00A0/g, '');
/** “20 × 3 + 4” gibi soldan sağa; önce çarpma */
const hesap = (y) => y.split(' + ').reduce((t, p) => t + (p.includes(' − ') ? p.split(' − ').map(say).reduce((a, b) => a - b) : p.split(' × ').map(say).reduce((a, b) => a * b)), 0);
export function islemDenetimi(){
  const hata = new Set(), T = [], r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  for(let a = 0; a <= 20; a++) for(let b = 0; b <= 20; b++){ T.push(['+', a, b]); if(b <= a) T.push(['−', a, b]); if(a <= 12 && b <= 12) T.push(['×', a, b]); if(b) T.push(['÷', a * 3 + r(0, 2), b]); }
  for(let i = 0; i < 900; i++){ const x = r(1, 10 ** r(2, 5)), y = r(1, 10 ** r(1, 5)); T.push(['+', x, y], ['−', Math.max(x, y), Math.min(x, y)], ['×', x % 1000, y % 100], ['÷', x % 1000 + 1, r(2, 9)], ['×', r(1, 9) * 10 ** r(0, 3), r(1, 9) * 10 ** r(1, 3)], ['÷', r(1, 99) * 10 ** r(1, 3), 10 ** r(1, 3)]); }
  for(let p = 2; p <= 12; p++) for(let a = 0; a <= p; a++) for(let b = 0; b <= p; b++) T.push(['+', a, b, p], ['−', a, b, p]);
  let n = 0;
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
    if(n % 7 === 0){ const z = benzerIslem(x); if(islemAnlat(z).yol !== y.yol || +islemSinif(z) > +islemSinif(x)) e(`benzeri başka yolda: ${islemYaz(z)}`); }
  }
  return { hata:[...hata], n };
}
if(process.argv[1] === fileURLToPath(import.meta.url)){
  const s = islemDenetimi(); if(s.hata.length){ console.error(`HATA (${s.hata.length}):\n- ` + s.hata.slice(0, 40).join('\n- ')); process.exit(1); }
  console.log(`✓ İşlem denetimi: ${s.n} işlem, her adım yeniden hesaplandı, hata yok`);
}
