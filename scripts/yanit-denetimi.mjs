/* Ödevdeki yanlış yanıt doğru okunuyor mu?
   Burada küçük bir “çocuk” işlemi kâğıtta basamak basamak, bilerek tek bir yanlış yolla yapar (rakam dizileriyle; uygulamanın hesabı kullanılmaz).
   Uygulama o yolu bulmalı, doğru yanıta “yanlış” dememeli, yanlış yanıta “doğru” dememeli. Metinlerdeki her eşitlik yeniden hesaplanır. Hata varsa derleme durur. */
import { islemAnlat, islemCoz, islemYaz } from '../js/core/islem-anlat.js';
import { ayirtEden, yanitBak, yanitDogru, yanitOku, yanlisYollar } from '../js/core/islem-yanlis.js';
import { islemCizim } from '../js/data/islem-cizim.js';
import { YANLIS } from '../js/data/rehber.js';
import { fileURLToPath } from 'node:url';

const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), D = (n) => [...String(n)].map(Number).reverse(), say = (L) => +[...L].reverse().join(''), dizi = (n, f) => Array.from({ length:n }, (_, i) => f(i));
/* ── Kâğıttaki çocuk ── */
function cikar(a, b, yol){ // sağdan sola, sütun sütun
  const A = D(a), B = D(b); while(B.length < A.length) B.push(0); const S = [];
  for(let i = 0; i < A.length; i++){
    let x = A[i], y = B[i];
    if(x < y){
      if(yol === 'kucuk'){ S.push(y - x); continue; }
      if(yol === 'sifir'){ if(x) return null; S.push(0); continue; }
      if(yol === 'kucukdus'){ S.push(y - x); if(!A[i + 1]) return null; A[i + 1]--; continue; }
      x += 10; if(yol !== 'dusmemis'){ let j = i + 1; while(A[j] === 0) A[j++] = 9; A[j]--; }
    }
    S.push(x - y);
  }
  return say(S);
}
function topla(a, b, yol){
  const A = D(a), B = D(b), n = Math.max(A.length, B.length), S = []; let e = 0;
  for(let i = 0; i < n; i++){ const t = (A[i] || 0) + (B[i] || 0) + (yol === 'elde' || yol === 'yanyana' ? 0 : e); if(yol === 'yanyana'){ S.push(t); continue; } S.push(t % 10); e = t > 9 ? 1 : 0; }
  if(e && yol !== 'yanyana' && yol !== 'elde') S.push(1);
  return say(S);
}
function carp(m, d, yol){ // alt alta, tek basamaklı çarpan
  const S = []; let e = 0; const M = D(m);
  M.forEach((x, i) => { if(yol === 'yanyana'){ S.push(x * d); return; } const t = yol === 'onceelde' ? (x + e) * d : x * d + (yol === 'elde' ? 0 : e); if(i === M.length - 1) S.push(t); else { S.push(t % 10); e = Math.floor(t / 10); } });
  return say(S);
}
function bol(a, b, yol){ // uzun bölme; “bolumsifir”: gruptan bir şey düşmeyince sıfır yazmadan geçer
  let q = '', k = 0; for(const x of String(a)){ if(yol === 'ayrirakam'){ q += Math.floor(+x / b); continue; } k = k * 10 + +x; const t = Math.floor(k / b); k -= t * b; if(t || q && yol !== 'bolumsifir') q += t; }
  return [+q || 0, k];
}
/* ── Soru kurucular: [işlem, yol, yanıt] ── */
const KUR = {
  kucuk(){ const n = r(2, 4), a = r(10 ** (n - 1), 10 ** n - 1), b = r(1, a); return ['−', a, b, cikar(a, b, 'kucuk')]; },
  dusmemis(){ const n = r(2, 4), a = r(10 ** (n - 1), 10 ** n - 1), b = r(1, a); return ['−', a, b, cikar(a, b, 'dusmemis')]; },
  sifir(){ const a = r(2, 9) * 10 + (Math.random() < .5 ? 0 : r(1, 5) * 100), b = r(11, a - 1); return ['−', a, b, cikar(a, b, 'sifir')]; },
  kucukdus(){ const a = r(21, 99), b = r(11, a - 1); return ['−', a, b, cikar(a, b, 'kucukdus')]; },
  geri(){ const a = r(5, 20), b = r(1, Math.min(9, a - 1)); return ['−', a, b, dizi(b, (i) => a - i).pop(), 'say']; },
  elde(){ const n = r(2, 4), a = r(10 ** (n - 1), 10 ** n - 1), b = r(10, 10 ** n - 1); return ['+', a, b, topla(a, b, 'elde')]; },
  yanyana(){ const a = r(12, 99), b = r(12, 99); return ['+', a, b, topla(a, b, 'yanyana')]; },
  ileri(){ const a = r(4, 15), b = r(1, 4); return ['+', a, b, dizi(b, (i) => a + i).pop(), 'say']; },
  hizalaT(){ const a = r(12, 89), b = r(2, 9); return ['+', a, b, a + +`${b}0`, 'hizala']; },
  hizalaC(){ const a = r(32, 99), b = r(1, 2); return ['−', a, b, a - +`${b}0`, 'hizala']; },
  eldeC(){ const m = r(12, 99), d = r(2, 9); return ['×', m, d, carp(m, d, 'elde'), 'elde']; },
  yanyanaC(){ const m = r(12, 99), d = r(3, 9); return ['×', m, d, carp(m, d, 'yanyana'), 'yanyana']; },
  onceelde(){ const m = r(12, 99), d = r(3, 9); return ['×', m, d, carp(m, d, 'onceelde')]; },
  grup(){ const a = r(3, 9), b = r(3, 9), n = b + (Math.random() < .5 ? 1 : -1); return ['×', a, b, dizi(n, () => a).reduce((x, y) => x + y)]; },
  kaydirma(){ const a = r(11, 99), b = r(11, 99); return a % 10 && b % 10 ? ['×', a, b, a * D(b)[0] + a * D(b)[1]] : null; },
  kosegen(){ const a = r(11, 99), b = r(11, 99); return a % 10 && b % 10 ? ['×', a, b, +`${D(a)[1] * D(b)[1]}00` + D(a)[0] * D(b)[0]] : null; },
  sifirsay(){ const a = r(2, 9) * 10, b = r(2, 9) * 10; return ['×', a, b, +`${D(a)[1] * D(b)[1]}0`]; },
  bolumsifir(){ const b = r(2, 9), q = r(1, 9) * 100 + r(1, 9), a = q * b; return ['÷', a, b, bol(a, b, 'bolumsifir')[0]]; },
  ayrirakam(){ const b = r(2, 9), q = r(11, 40), a = q * b; return ['÷', a, b, bol(a, b, 'ayrirakam')[0]]; },
  payda(){ const p = r(3, 12), a = r(1, p - 1), b = r(1, p - 1); return ['+', a, b, `${a + b}/${p + p}`, 'payda', p]; },
};
/** Eşitlikleri soldan sağa hesaplar: “52 − 20 = 32” */
const hesap = (y) => { const T = y.replace(/\u00A0/g, '').split(' '); let t = +T[0]; for(let i = 1; i < T.length; i += 2) t = { '+':t + +T[i + 1], '−':t - +T[i + 1], '×':t * +T[i + 1], '÷':t / +T[i + 1] }[T[i]]; return t; };
export function yanitDenetimi(tur = 250){
  const hata = new Set(), say1 = {}, METIN = (ad, L) => { for(const s of L.filter(Boolean)){
    const e = (m) => hata.add(`${ad}: ${m}`);
    if(/undefined|NaN|Infinity|null|\[object/.test(s)) e(`bozuk metin: ${s}`);
    for(const m of s.replace(/\d+\/\d+/g, '').match(/[\d\u00A0]+(?: [+−×÷] [\d\u00A0]+)+ = [\d\u00A0]+/g) || []){ const [sol, sag] = m.split(' = '); if(hesap(sol) !== +sag.replace(/\u00A0/g, '')) e(`yanlış eşitlik ${m}`); }
    for(const c of s.split(/(?<=[.!?:])\s+/)) if(c.replace(/\d[\d\u00A0]*(?: [+−×÷=] \d[\d\u00A0]*)+/g, 'işlem').split(/\s+/).length > 12) e(`uzun cümle: ${c}`);
    if(/(?<!10)\d[’'](?:de|da|den|dan|e|a|i|ı|u|ü|in|ın|un|ün|si|sı|ye|ya)\b/.test(s.replace(/\b10’dan/g, ''))) e(`değişken sayıya ek: ${s}`);
  } };
  const oku = (x, y) => yanitBak(x, yanitOku(y), islemAnlat(x).sor);
  let n = 0, ikinci = 0;
  for(const ad in KUR) for(let i = 0, k = 0; i < tur * 6 && k < tur; i++){
    const S = KUR[ad](); if(!S || S[3] === null) continue; const [op, a, b, s, id = ad, p] = S, x = p ? { op, a, b, p, q:p } : { op, a, b }, d = yanitDogru(x);
    if(!p && (s === d.s || !Number.isInteger(s) || s < 0)) continue; k++; n++;
    const soru = `${islemYaz(x)} = ${s}`, bak = oku(x, s), yol = yanlisYollar(x, '').filter((m) => p ? `${m.pay}/${m.payda}` === s : m.s === s && !m.k);
    if(bak.durum !== 'yanlis') hata.add(`${soru}: “${bak.durum}” dendi`);
    if(!yol.some((m) => m.id === id)) hata.add(`${soru}: ${id} yolu bulunamadı (${yol.map((m) => m.id)})`);
    const t = say1[ad] ||= [0, 0]; t[1]++; if(bak.neden.some((m) => m.id === id)) t[0]++; else ikinci++;
    METIN(soru, bak.neden.flatMap((m) => [m.dus, m.sor]));
    if(k % 9 === 0 && !p){ // benzer soru iki yolu ayırıyor mu?
      const L = bak.neden.map((m) => m.id), z = ayirtEden(x, L), zd = yanitDogru(z); if(z.op !== op || !Number.isInteger(zd.s) || zd.s < 0) hata.add(`${soru}: benzeri bozuk ${islemYaz(z)}`);
    }
  }
  // 52 − 27 = 35: iki yol; ayıran soru gerçekten ayırır ve çocuk iki yoldan ayrı sonuca varır
  for(let i = 0; i < tur; i++){ const a = r(4, 9) * 10 + r(0, 4), b = r(1, Math.floor(a / 10) - 2) * 10 + a % 10 + 5, x = { op:'−', a, b }, L = oku(x, cikar(a, b, 'kucuk')).neden.map((m) => m.id); if(L.join() !== 'kucuk,dusmemis'){ hata.add(`${a} − ${b}: iki yol beklenirdi, ${L}`); continue; } const z = ayirtEden(x, L), S = [cikar(z.a, z.b, 'kucuk'), cikar(z.a, z.b, 'dusmemis'), z.a - z.b]; if(new Set(S).size < 3) hata.add(`${islemYaz(z)} iki yolu ayırmıyor: ${S}`); }
  // doğru yanıta doğru, yanlış yanıta yanlış
  for(let i = 0; i < tur * 4; i++){
    const op = '+−×÷'[i % 4], u = 10 ** r(1, i % 4 > 1 ? 2 : 4); let a = r(0, u), b = r(0, op === '×' || op === '÷' ? 12 : u); if(op === '−' && b > a) [a, b] = [b, a]; if(op === '÷'){ b ||= 3; if(a && a < b) a += b; }
    const x = { op, a, b }, d = yanitDogru(x), gercek = op === '÷' && a % b ? `${Math.floor(a / b)} kalan ${a % b}` : String({ '+':a + b, '−':a - b, '×':a * b, '÷':a / b }[op]);
    if(oku(x, gercek).durum !== 'dogru') hata.add(`${islemYaz(x)} = ${gercek}: doğru yanıta “${oku(x, gercek).durum}” dendi`); if(op === '÷' && a % b && oku(x, String(d.s)).durum !== 'yarim') hata.add(`${islemYaz(x)}: kalansız yanıt yarım sayılmadı`);
    const y = d.s + r(1, 40) * (Math.random() < .5 ? 1 : -1); if(y >= 0 && y !== d.s && oku(x, y).durum !== 'yanlis') hata.add(`${islemYaz(x)} = ${y}: yanlış yanıta “${oku(x, y).durum}” dendi`);
    METIN(islemYaz(x), yanlisYollar(x, islemAnlat(x).sor).flatMap((m) => [m.dus, m.sor])); for(const m of yanlisYollar(x, '')) if(m.calis && !YANLIS.some((q) => q.id === m.calis)) hata.add(`çalışma yok: ${m.calis}`);
    const z = r(0, 60), k = oku(x, z); METIN(`${islemYaz(x)} = ${z}`, [k.soz, k.sor, ...k.neden.flatMap((m) => [m.dus, m.sor])]);
  }
  for(let p = 2; p <= 12; p++) for(let i = 0; i < 12; i++){ const op = i % 2 ? '+' : '−', a = r(1, p), b = r(1, op === '−' ? a : p), x = { op, a, b, p, q:p }, c = op === '+' ? a + b : a - b; for(const y of [`${c}/${p}`, `${c * 2}/${p * 2}`]) if(oku(x, y).durum !== 'dogru') hata.add(`${islemYaz(x)} = ${y}: doğru sayılmadı`); if(oku(x, `${c + 1}/${p}`).durum !== 'yanlis') hata.add(`${islemYaz(x)}: pay yanlışı görülmedi`); METIN(islemYaz(x), yanlisYollar(x, '').flatMap((m) => [m.dus, m.sor])); }
  // boş kutulu sorular
  let kutu = 0, resim = 0;
  for(let i = 0; i < tur * 4; i++){
    const op = '+−×÷'[i % 4], buyuk = r(0, 2); let a, b; if(op === '+'){ a = r(0, [9, 20, 400][buyuk]); b = r(1, [9, 20, 400][buyuk]); } else if(op === '−'){ a = r(2, [10, 20, 600][buyuk]); b = r(1, a); } else { a = r(1, 10); b = r(1, [5, 10, 30][buyuk]); if(op === '÷') [a, b] = [a * b, a]; }
    const c = { '+':a + b, '−':a - b, '×':a * b, '÷':a / b }[op], bos = i % 8 < 4 ? 'a' : 'b', kars = i % 5 === 0 && op === '+' && c > 3 ? r(1, c - 1) : 0, s = `${bos === 'a' ? '?' : a} ${op} ${bos === 'b' ? '?' : b}`, soru = kars ? `${kars} + ${c - kars} = ${s}` : i % 3 ? `${s} = ${c}` : `${c} = ${s}`, x = islemCoz(soru), y = bos === 'a' ? a : b, v = bos === 'a' ? b : a;
    if(!x || !x.bos){ hata.add(`${soru}: okunmadı`); continue; } if(x.yok){ if(!((op === '÷' && (!c || !b)) || op === '×' && !v)) hata.add(`${soru}: yanıtı yok dendi`); continue; }
    kutu++; const g = islemCoz(islemYaz(x)); if(islemYaz(g) !== islemYaz(x)) hata.add(`${soru}: yazılınca başka okunuyor`);
    if(yanitDogru(x).s !== y && !(op === '×' && !v)) hata.add(`${soru}: kutuya ${yanitDogru(x).s} dendi, ${y} olmalı`); if(oku(x, y).durum !== 'dogru') hata.add(`${soru}: ${y} doğru sayılmadı`);
    const A = islemAnlat(x); METIN(soru, [A.sor, ...A.adim, A.kon, A.not]); if(!new RegExp(`(^|\\D)${y}(\\D|$)`).test(A.adim.join(' ').replace(/\u00A0/g, ''))) hata.add(`${soru}: adımlarda ${y} yok`);
    const res = islemCizim(x, A); if(res){ resim++; if(/undefined|NaN|null/.test(res.join(' '))) hata.add(`${soru}: resim bozuk`); const Y = [...res[0].matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1].replace(/[^\d]/g, '')); if(op === '+' && (!Y.includes(String(v)) || !Y.includes(String(c)))) hata.add(`${soru}: resimde ${v} ile ${c} yok: ${Y}`); METIN(soru, [res[1]]); for(const [, w] of res[0].matchAll(/viewBox="0 0 ([\d.]+)/g)) if(w > 345) hata.add(`${soru}: resim ${w} genişlikte`); const kare = (res[0].match(/og-a og-(?:i3|k1)/g) || []).length; if((op === '×' || op === '÷') && kare !== (op === '×' ? c : a)) hata.add(`${soru}: resimde ${kare} kare`); }
    METIN(soru, yanlisYollar(x, A.sor).flatMap((m) => [m.dus, m.sor]));
    if(c && v){ const w = { '+':v + c, '−a':Math.abs(c - v), '−b':v + c, '×':v * c, '÷a':c / v, '÷b':v * c }[op === '−' || op === '÷' ? op + bos : op]; if(Number.isInteger(w) && w !== y){ const k = oku(x, w); if(k.durum !== 'yanlis' || !k.neden.some((m) => m.id === 'isaret' || m.id === 'sonuc')) hata.add(`${soru} → ${w}: işareti görüp yapmış denmedi (${k.neden.map((m) => m.id)})`); } }
    const z = ayirtEden(x, ['isaret']), zy = yanitDogru(z).s; if(z.bos !== x.bos || z.op !== x.op || !!z.karsi !== !!x.karsi || !Number.isInteger(zy) || zy < 0 || islemYaz(islemCoz(islemYaz(z))) !== islemYaz(z) || z.karsi && hesap(`${z.karsi.a} ${z.karsi.op} ${z.karsi.b}`) !== z.c) hata.add(`${soru}: benzeri bozuk ${islemYaz(z)}`);
  }
  // yazımlar
  for(const [q, y] of [['52-27=35', '35'], ['35 = 52 − 27', '35'], ['52-27=', undefined], ['52-27=?', undefined], ['2/8+3/8=5/16', '5/16'], ['50:4=12 kalan 2', '12 kalan 2']]){ const x = islemCoz(q); if(!x || x.yanit !== y) hata.add(`“${q}” yanıtı ${x?.yanit} okundu`); }
  for(const [q, y] of [['52 eksi 27', '52 − 27'], ['36+27 kaç eder?', '36 + 27'], ['36 + 27 = kaç', '36 + 27'], ['8 kere 7', '8 × 7'], ['8·7', '8 × 7'], ['ELLİ', null], ['5 + kaç = 12', '5 + ▢ = 12'], ['5 + = 12', '5 + ▢ = 12'], ['+ 5 = 12', '▢ + 5 = 12'], ['3 x = 12', '3 × ▢ = 12'], ['12 bölü 4 eşittir 3', '12 ÷ 4'], ['x - 4 = 6', '▢ − 4 = 6'], ['12 = 5 + ?', '5 + ▢ = 12'], ['kaç', null], ['çarpı', null], ['bölü', null], ['artı 5', null]]){ const x = islemCoz(q); if((x ? islemYaz(x) : null) !== y) hata.add(`“${q}” ${x ? islemYaz(x) : 'hiç'} okundu`); }
  for(const q of ['5+6=11-2=9', '5+3=4+4', '? + ? = 5', '5+?', 'kesir', '3/4', '=', '?', '= 5', '5 =', '5+3-2']) if(islemCoz(q)) hata.add(`“${q}” işlem sanıldı: ${JSON.stringify(islemCoz(q))}`);
  for(const [t, y] of [['35', { s:35 }], ['1 250', { s:1250 }], ['1.250', { s:1250 }], ['12 kalan 2', { s:12, k:2 }], ['12 k 2', { s:12, k:2 }], ['12,5', { s:12.5 }], ['5/16', { pay:5, payda:16 }], ['1 1/8', { pay:9, payda:8 }], ['1 bütün 1/8', { pay:9, payda:8 }], ['35 yazmış', { s:35 }], ['35?', { s:35 }], ['otuz', null], ['', null], ['-5', null]]) if(JSON.stringify(yanitOku(t)) !== JSON.stringify(y)) hata.add(`yanıt “${t}” ${JSON.stringify(yanitOku(t))} okundu`);
  return { hata:[...hata], n, kutu, resim, ikinci, say:say1 };
}
if(process.argv[1] === fileURLToPath(import.meta.url)){
  const s = yanitDenetimi(+process.argv[2] || 250); if(process.argv[3]) console.log(s.say); if(s.hata.length){ console.error(`HATA (${s.hata.length}):\n- ` + s.hata.slice(0, 40).join('\n- ')); process.exit(1); }
  console.log(`✓ Yanıt denetimi: ${s.n} yanlış yanıtın yolu bulundu (${s.n - s.ikinci} tanesi ekrandaki ilk iki olasılıkta), ${s.kutu} boş kutulu soru, ${s.resim} resim, hata yok`);
}
