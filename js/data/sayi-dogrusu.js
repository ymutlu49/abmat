/* ABMATO — “Nerede?” oyunu: sayı doğrusunun aralıkları, hedefleri ve doğru yerin nedeni.
   Kesirler programdaki sıraya uyar: 0–1 aralığı 3. sınıf (MAT.3.1.10, 3.1.11), 1’i geçen kesirler 4. sınıf (MAT.4.1.6).
   Ekran: js/views/SayiDogrusuView.js */
import { r, bir, kar, al, kesir, tam } from './oyun-cekirdek.js';

/** m: doğrunun sonu · sinif: önerildiği en küçük sınıf (0: okul öncesi) · kesir: hedefler kesirdir */
export const ARALIK = {
  10:{ m:10, sinif:0 }, 20:{ m:20, sinif:1 }, 100:{ m:100, sinif:2 },
  1:{ m:1, sinif:3, kesir:true }, 2:{ m:2, sinif:4, kesir:true },
};
export const TUR = 6;
/** Çocuğun sınıfına göre ilk açılan aralık */
export const ilkAralik = (g) => ({ 0:10, 1:20, 2:100, 3:100, 4:1 })[g] ?? 100;

const YON = { 0:'0’a', 5:'5’e', 10:'10’a', 15:'15’e', 20:'20’ye', 25:'25’e', 50:'50’ye', 75:'75’e', 100:'100’e' };
const ARA = { 5:{ 20:'0 ile 10’un tam ortası' }, 15:{ 20:'10 ile 20’nin tam ortası' }, 25:{ 100:'0 ile 50’nin tam ortası' }, 75:{ 100:'50 ile 100’ün tam ortası' } };
/** Tam sayının yeri: önce ortaya, sonra yakın durağa bakılır. */
function sayiNeden(n, m){
  const o = m / 2; if(n === o) return `${o}, doğrunun tam ortası.`;
  if(ARA[n]?.[m]) return `${n}, ${ARA[n][m]}.`;
  const durak = (m === 10 ? [0, 5, 10] : [0, m / 4, o, 3 * m / 4, m]).sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0];
  return `Ortası ${o}. ${n} ortadan ${n > o ? 'büyük' : 'küçük'}; ${YON[durak]} yakın.`;
}
function kesirNeden(a, p, m, karma){
  const bas = `${m === 1 ? '0 ile 1 arası' : 'Her bütün'} ${p} eş parça.`;
  if(a === p) return `${bas} ${p} parça bir bütündür: ${kesir(p, p)} = 1`;
  if(a > p) return `${bas} ${karma ? `Bir bütün, sonra ${a - p} parça daha.` : `0’dan ${a} parça ilerle: 1’i geçer.`}`;
  return `${bas} 0’dan ${a} parça ilerle.${2 * a === p ? ' Yarımla aynı yer.' : a + 1 === p ? ' 1’e bir parça kalır.' : ''}`;
}
const say = (n, m) => ({ m, deger:n, yazi:String(n), ad:String(n), neden:sayiNeden(n, m) });
const kes = (a, p, m, karma = false) => ({ m, deger:a / p, a, p, karma, yazi:karma ? tam(1, a - p, p) : kesir(a, p), ad:karma ? `1 tam ${a - p}/${p}` : `${a}/${p}`, neden:kesirNeden(a, p, m, karma) });

/** Altı hedef. İlk üçünde doğrunun ortası yazılıdır; o turlarda ortadaki sayı sorulmaz. */
export function hedefler(k){
  const { m } = ARALIK[k];
  if(m > 2){ // her altıda birinden bir sayı: hedefler doğruya yayılır
    const L = kar([0, 1, 2, 3, 4, 5]).map((i) => r(Math.max(1, Math.ceil(i * m / 6 + (i ? .01 : 0))), Math.min(m - 1, Math.floor((i + 1) * m / 6)))), i = L.findIndex((n, j) => j < 3 && n === m / 2);
    if(i >= 0) [L[i], L[5]] = [L[5], L[i]];
    return L.map((n) => say(n, m));
  }
  if(m === 1){
    const birim = al([3, 4, 5, 6, 8, 10], 2).map((p) => [1, p]), son = [bir([3, 4, 5, 6, 8].filter((p) => !birim.some((x) => x[1] === p)))].map((p) => [p - 1, p]);
    const ara = al([[2, 5], [3, 5], [3, 8], [5, 8], [3, 10], [7, 10]], 2), yarim = [bir([[2, 4], [3, 6], [4, 8]])];
    const ilk = kar([birim[0], son[0], ara[0]]), geri = kar([birim[1], ara[1], yarim[0]]);
    return [...ilk, ...geri].map(([a, p]) => kes(a, p, 1));
  }
  const [b1, b2] = al([[5, 4], [7, 4], [4, 3], [5, 3], [3, 2], [7, 5], [9, 5]], 2), t = al([[5, 4], [7, 4], [4, 3], [5, 3], [3, 2], [6, 5], [8, 5]].filter((x) => ![b1, b2].some((y) => y[0] === x[0] && y[1] === x[1])), 2);
  const ilk = kar([kes(...bir([[1, 2], [3, 4], [1, 4], [2, 3]]), 2), kes(...b1, 2), kes(...t[0], 2, true)]), geri = kar([kes(...b2, 2), kes(...t[1], 2, true), kes(...bir([[2, 2], [4, 4], [5, 5]]), 2)]);
  return [...ilk, ...geri];
}
/** Tahminin yakınlığı, doğrunun uzunluğuna göre: 0 yerinde, 1 çok yakın, 2 yakın, 3 uzak */
export const yakinlik = (v, h) => { const d = Math.abs(v - h.deger) / h.m; return d <= .04 ? 0 : d <= .1 ? 1 : d <= .2 ? 2 : 3; };
