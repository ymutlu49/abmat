/* ABMATO — Ödevdeki işlemin resmi: js/core/islem-anlat.js’in seçtiği yolu, sorunun kendi sayılarıyla çizer.
   Resmi yolu göstermeyen ya da telefonda okunmayacak kadar büyük olan işlemde null döner; süs çizilmez.
   Alt yazılar hem aileye hem çocuğa görünür; bu yüzden kimseye seslenmez. Denetim: scripts/islem-denetimi.mjs */
import { V } from './oyun-gorsel.js';
import { bs } from './oyun-cekirdek.js';

const ilk = (n, b = 0) => Array.from({ length:n }, (_, i) => b + i);
const ust = (...L) => `<div class="og-ust">${L.join('')}</div>`, OK = '<b aria-hidden="true">↓</b>';
const bas = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
/** Bölmelerin yazısı kutusuna sığıyor mu? */
const sigar = (T, ...L) => L.every((n) => n / T * 276 >= bs(n).length * 7.5 + 4);
const parca = (T, a, b) => sigar(T, a, b) ? V.bolmeler([[T, bs(T)]], [[a, bs(a)], [b, bs(b)]]) : '';
/** Alt alta basamak tablosu, en çok 9999 */
const tablo = (n, S) => { const u = String(n).length; return u > 4 ? '' : V.tablo(['', ...['Binlik', 'Yüzlük', 'Onluk', 'Birlik'].slice(-u)], S.map(([im, m]) => [im, ...String(m).padStart(u, ' ').split('').map((d) => d.trim())])); };
/** Üç kutudan uzun yol iki sıraya bölünür */
const yol = (L) => L.length <= 7 ? V.akis(L) : ust(V.akis(L.slice(0, 5)), V.akis(L.slice(4)));

const CIZ = {
  'Büyükten başlama':({ a, b, t }) => { const B = Math.max(a, b), K = Math.min(a, b); return [V.sd(B - 1, t + 1, ilk(K + 1, B).map((n) => [n]), [B, 1, K]), `Büyük sayıdan ${K} adım ileri: ${t}.`]; },
  'Önce 10':(x) => CIZ['Önce onluğu doldurma'](x),
  'Önce onluğu doldurma':({ a, b, t }) => {
    const B = Math.max(a, b), on = Math.ceil(B / 10) * 10, e = on - B, r = t - on, Y = [[B, on, `+${e}`], [on, t, `+${r}`]];
    return [t < 100 ? V.sd(B - 1, t + 1, [[B], [on], [t]], null, e >= r ? Y : Y.reverse()) : V.akis([bs(B), `+${e}`, bs(on), `+${r}`, bs(t)]), 'Önce onluk dolar, sonra kalan eklenir.'];
  },
  'Aynı basamaktakileri toplama':({ a, b, t }) => [sigar(t, a, b) && V.bolmeler([[a, bs(a)], [b, bs(b)]], [[t, bs(t)]]), 'İki parça birleşince bütün olur.'],
  'Parçalayıp toplama':({ a, b, t }) => {
    const A = bas(a), B = bas(b), S = A.map((n, i) => n + B[i]), elde = S[1] > 9 || S[2] > 9;
    if(S[0] * 48 + S[1] * 8 + Math.ceil(S[2] / 5) * 9 < 300 && t < 600) return elde ? [ust(V.bloklar(...S), OK, V.blok(t)), S[2] > 9 && S[1] < 9 ? '10 birlik, 1 onluk oldu. Sayı değişmedi.' : S[2] > 9 ? '10 birlik 1 onluk, 10 onluk 1 yüzlük oldu.' : '10 onluk, 1 yüzlük oldu. Sayı değişmedi.'] : [ust(V.blok(a), '<b aria-hidden="true">+</b>', V.blok(b)), 'Onluklar onluklarla, birlikler birliklerle toplanır.'];
    // elde satırı: k basamağına sağdan 1 gelmişse yazılır
    const E = ilk(String(t).length).reverse().map((k) => k && a % 10 ** k + b % 10 ** k >= 10 ** k ? 1 : ' ').join('');
    return [tablo(t, [...(E.trim() ? [['<small>Elde</small>', E]] : []), ['', a], ['+', b], ['=', t]]), E.trim() ? '10 dolan basamak soldakine 1 verir.' : 'Her basamak kendi altındakiyle toplanır.'];
  },
  'Geri sayma':({ a, b, t }) => [V.sd(Math.max(0, t - 1), a + 1, ilk(b + 1, t).map((n) => [n]), [a, -1, b]), `${bs(a)} sayısından ${b} adım geri: ${t}.`],
  'Aradaki farkı sayma':({ a, b, t }) => [V.sd(Math.max(0, b - 1), a + 1, ilk(t + 1, b).map((n) => [n]), [b, 1, t]), `İki sayının arası ${t} adım.`],
  'Parçasını düşünme':({ a, b, t }) => [parca(a, b, t), `Bütün ${a}. Parçalardan biri ${b}, öbürü ${t}.`],
  'Önce 10’a inme':({ a, b, t }) => { const u = a - 10, r = b - u, Y = [[a, 10, `−${u}`], [10, t, `−${r}`]]; return [V.sd(t - 1, a + 1, [[t], [10], [a]], null, u >= r ? Y : Y.reverse()), 'Önce 10 kalır, sonra gerisi çıkar.']; },
  'Aynı basamaktakileri çıkarma':({ a, b, t }) => [parca(a, b, t), 'Bütünden bir parça gidince öbür parça kalır.'],
  'Basamak basamak çıkarma':({ a, b, t }) => [tablo(a, [['', a], ['−', b], ['=', t]]), 'Her basamak kendi altındakinden çıkar.'],
  'Onluk bozma':({ a }) => { const [, o, u] = bas(a); return [V.oncesonra(V.bloklar(0, o, u), V.bloklar(0, o - 1, u + 10)), `1 onluk 10 birlik oldu. İkisi de ${a}.`]; },
  'Araya ekleme':({ a, b }) => {
    const L = [bs(b)]; let s = b;
    for(let y = 10; y <= a; y *= 10){ const n = Math.ceil(s / y) * y; if(n > a) break; if(n > s){ L.push(`+${bs(n - s)}`, bs(n)); s = n; } }
    if(a > s) L.push(`+${bs(a - s)}`, bs(a));
    return [a < 10000 && yol(L), 'Okların üstündekilerin toplamı aradaki farktır.'];
  },
  'Onluk sayma':({ a, b }) => { const n = a * b / 10; return [n <= 10 && V.bloklar(0, n, 0), `${n} tane onluk.`]; },
  'Eş grupları sayma':({ a, b }) => { const [n, k] = a > 4 ? [b, a] : [a, b]; return [V.izg(k, n, ilk(a * b), { ad:`${n} sıra, her sırada ${k} kare` }), `${n} sıra, her sırada ${k} tane.`]; }, // adımlarda da küçük sayı grup olur
  '10 katından bir grup eksiltme':({ a, b }) => { const K = Math.min(a, b); return [V.izg(K, 10, ilk(9 * K), { iki:ilk(K, 9 * K), ad:`10 sıra, her sırada ${K} kare; son sıra öbür renkte` }), `10 sıranın sonuncusu fazla. Yeşil 9 sıra kalır, her sırada ${K} tane.`]; },
  '10 katının yarısı':({ a, b }) => { const B = a === 5 ? b : a; return [V.izg(B, 10, ilk(5 * B), { ad:`10 sıra, her sırada ${B} kare; yarısı boyalı` }), `10 sıranın yarısı yeşil: 5 sıra, her sırada ${B} tane.`]; },
  '5 katından yararlanma':({ a, b }) => [V.izg(b, a, ilk(5 * b), { iki:ilk((a - 5) * b, 5 * b), ad:`${a} sıra, her sırada ${b} kare; ilk 5 sıra bir renkte` }), `Yeşil 5 sıra ${5 * b}, turuncu ${a - 5} sıra ${(a - 5) * b} eder.`],
  'Parçalayıp çarpma':({ y }) => [y.alan && V.alan(...y.alan), 'Parçaların içindekiler toplanınca sonuç çıkar. Resim ölçekli değildir.'],
  'Çarpmayı düşünme':({ a, b }) => { const q = Math.floor(a / b), k = a % b; return [b <= 12 && V.izg(b, q + (k ? 1 : 0), ilk(q * b), { iki:ilk(k, q * b), ad:`her sırada ${b} kare, ${q} dolu sıra${k ? `, artan ${k} kare` : ''}` }), `Her sırada ${b} tane: ${q} dolu sıra${k ? `, turuncu ${k} artan` : ''}.`]; },
  'Parça parça bölme':({ a, b, y }) => [y.alan && V.alan(...y.alan), `Üsttekiler toplanınca bölüm çıkar.${a % b ? ` Artan ${a % b} resimde yok.` : ''} Resim ölçekli değildir.`],
};
/** y yeşil, t turuncu parça; bütünü aşan parçalar sıradaki şeride geçer */
const serit = (p, y, t) => { const kac = (n, i) => Math.min(p, Math.max(0, n - i * p)), L = ilk(Math.ceil((y + t) / p)).map((i) => V.ks(p, kac(y, i), 240, kac(y + t, i) - kac(y, i))); return L.length > 1 ? ust(...L) : L[0]; };
const kesir = ({ op, a, b, p }) => {
  const s = op === '+' ? a + b : a - b, cok = Math.max(a, s) > p ? ' Her şerit bir bütündür.' : ''; if(p > 12 || Math.max(a, s) > 3 * p) return null;
  if(op === '−') return [serit(p, s, b), (s ? `Turuncu ${b} parça gitti, yeşil ${s} parça kaldı.` : `Turuncu ${b} parçanın hepsi gitti.`) + cok];
  return [serit(p, a, b), cok && a < p && s < 2 * p ? `Turuncu parçalar önce bütünü doldurdu, ${s - p} parça arttı.` : `Yeşil ${a} parça, turuncu ${b} parça: hepsi ${s} parça.${cok}`];
};
/** x: işlem, y: islemAnlat(x) → [çizim, alt yazı] ya da null */
export function islemCizim(x, y){
  if(!y?.yol) return null;
  if(x.p) return x.b && x.a ? kesir(x) : null;
  const t = { '+':x.a + x.b, '−':x.a - x.b }[x.op], c = CIZ[y.yol]?.({ ...x, t, y });
  return c?.[0] ? c : null;
}
