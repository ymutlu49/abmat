/* “Derine inme” denetimi — build sırasında çalışır.  node scripts/derin-denetimi.mjs
   Kapsam, biçim, sınıf sınırları ve yanıtların doğruluğu. Sayılabilen her yanıt burada yeniden hesaplanır. */
import { getOutcomesByGrade } from '../js/core/tymm.js';
import * as D from '../js/data/derin.js';

const say = (n, f) => Array.from({ length:n + 1 }, (_, i) => i).filter(f), carp = (...L) => L.reduce((A, B) => A.flatMap((a) => B.map((b) => [...a, b])), [[]]);
const rakamli = (R) => (n) => [...String(n)].every((h) => R.includes(h));
const evet = () => true, yuvar = (n, k) => Math.floor(n / k + .5) * k, rakamTop = (n) => [...String(n)].reduce((t, x) => t + +x, 0);
/** Kartlardan yazılabilen ayrı diziler */
const dizi = (K, n) => n ? [...new Set([...K].flatMap((k, i) => dizi(K.slice(0, i) + K.slice(i + 1), n - 1).map((d) => k + d)))] : [''];
/** 6 bitişik kareden kaç ayrı küp açınımı çıkar? Bütün altı karelik şekiller kurulur, küpün üstünde yuvarlanarak sınanır. */
function kupAcinimi(){
  const Y = [[1, 0], [-1, 0], [0, 1], [0, -1]], duz = (L) => { const x = Math.min(...L.map((k) => k[0])), y = Math.min(...L.map((k) => k[1])); return L.map(([a, b]) => `${a - x},${b - y}`).sort().join(' '); };
  const coz = (s) => s.split(' ').map((k) => k.split(',').map(Number)), en = (L) => { const H = []; for(let i = 0; i < 4; i++){ L = L.map(([a, b]) => [b, -a]); H.push(duz(L), duz(L.map(([a, b]) => [-a, b]))); } return H.sort()[0]; };
  let S = new Set(['0,0']);
  for(let i = 1; i < 6; i++) S = new Set([...S].flatMap((s) => { const L = coz(s); return L.flatMap(([a, b]) => Y.map(([x, y]) => [a + x, b + y])).filter(([a, b]) => !L.some(([c, d]) => c === a && d === b)).map((k) => en([...L, k])); }));
  // Zar durumu [alt, kuzey, doğu]; karşılıklı yüzler 0-5, 1-4, 2-3
  const cevir = ([a, k, d], [x, y]) => x === 1 ? [d, k, 5 - a] : x === -1 ? [5 - d, k, a] : y === 1 ? [k, 5 - a, d] : [5 - k, a, d];
  return [...S].filter((s) => { const L = coz(s), D = new Map([[L[0].join(), [0, 1, 2]]]), Q = [L[0]]; while(Q.length){ const [a, b] = Q.pop(); for(const [x, y] of Y){ const k = [a + x, b + y]; if(L.some((q) => q.join() === k.join()) && !D.has(k.join())){ D.set(k.join(), cevir(D.get([a, b].join()), [x, y])); Q.push(k); } } } return new Set([...D.values()].map((z) => z[0])).size === 6; }).length;
}
const bitisik = (m) => m.replace(/(\d)\u00a0(?=\d{3})/g, '$1');
/** Hesaplanan sayı, sorunun “ne duymalı” metninde yazan sayıyla aynı olmalı: [soru, hesap, metindeki kalıp] */
const HESAP = [
  ['MAT.1.1.1:1', say(20, rakamli('012')), /^7 sayı var: 0, 1, 2, 10, 11, 12 ve 20\.$/, 7],
  ['MAT.1.1.2:0', say(7, (k) => k && k < 7), /^6 türlü/, 6],
  ['MAT.1.1.3:0', say(20, (n) => n && n - 3 + 1 === 3), /^5 kişi/, 1],
  ['MAT.1.1.5:1', say(20, (n) => n && !(n % 5)), /^Beşer sayarsa: 4 sayı\. İkişer sayınca 10 sayı/, 4],
  ['MAT.1.2.2:0', say(10, (a) => a <= 10 - a), /^6 ikili/, 6],
  ['MAT.1.2.4:0', carp([3, 5, 8], [3, 5, 8], [3, 5, 8], [1, -1]).filter(([a, b, c, s]) => new Set([a, b, c]).size === 3 && a + s * b === c), /^4 işlem/, 4],
  ['MAT.1.1.9:0', carp(say(4, () => 1), say(2, () => 1), say(1, () => 1)).filter(([b, o, y]) => b * 5 + o * 10 + y * 20 === 20), /^4 türlü/, 4],
  ['MAT.1.3.4:0', [...Array(4), ...Array(4)], /^8 üçgen: 4 küçük, .* 4 büyük/, 8],
  ['MAT.2.1.1:0', say(99, (n) => n > 9 && rakamli('35')(n)), /^4 sayı: 33, 35, 53 ve 55\.$/, 4],
  ['MAT.2.1.2:0', say(9, (o) => o * 10 <= 34), /^4 türlü/, 4],
  ['MAT.2.1.3:0', say(100, (n) => Math.round(n / 10) * 10 === 40), /^35’ten 44’e kadar 10 sayı/, 10],
  ['MAT.2.1.4:0', say(20, (n) => n && !(n % 4) && !(n % 2)), /4, 8, 12, 16, 20\./, 5],
  ['MAT.2.1.4:1', say(30, (n) => n && !(n % 3) && !(n % 5)), /^2 sayı var: 15 ve 30\.$/, 2],
  ['MAT.2.2.4:0', say(12, (n) => n && !(12 % n)), /6 diziliş: 1, 2, 3, 4, 6 ve 12 sıra/, 6],
  ['MAT.2.1.8:0', carp(say(4, () => 1), say(2, () => 1)).filter(([y, e]) => y * 25 + e * 50 === 100), /^3 türlü/, 3],
  ['MAT.2.3.6:1', carp([0, 1], [0, 1], [0, 1], [0, 1]).filter((L) => L.reduce((t, x) => t + x, 0) === 2), /^6 yol/, 6],
  // 3. sınıf. Tek sayılık hesaplar da yazılabilir: [soru, sayı, kalıp, sayı]
  ['MAT.3.1.2:0', dizi('258', 3), /^6 sayı: 258, 285, 528, 582, 825 ve 852\./, 6],
  ['MAT.3.1.2:1', 493 - 473, /^20 artar, 493 olur/, 20],
  ['MAT.3.1.3:0', say(1000, (n) => yuvar(n, 100) === 400), /^350’den 449’a kadar 100 sayı/, 100],
  ['MAT.3.1.4:0', say(90, (n) => n && !(n % 9) && rakamTop(n) === 9), /9, 18, 27, 36, 45, 54, 63, 72, 81, 90\.$/, 10],
  ['MAT.3.1.4:1', say(60, (n) => n && !(n % 6) && !(n % 8)), /^2 sayı var: 24 ve 48\.$/, 2],
  ['MAT.3.1.15:0', carp(say(4, evet), say(2, evet)).filter(([a, b]) => a * 250 + b * 500 === 1000), /^3 türlü/, 3],
  ['MAT.3.1.16:0', carp(say(10, evet), say(4, evet), say(2, evet)).filter(([a, b, c]) => a * 20 + b * 50 + c * 100 === 200), /^6 türlü/, 6],
  ['MAT.3.2.1:1', 612 - 298, /yakın olmalı: 314\.$/, 314],
  ['MAT.3.2.2:0', Math.max(...dizi('4567', 4).map((d) => +d.slice(0, 2) + +d.slice(2))), /^En çok 139: /, 139],
  ['MAT.3.2.2:1', 500 - 236, /Doğrusu 264\.$/, 264],
  ['MAT.3.2.4:0', (30 % 7) * 10 + 31 % 7, /^Herkese 4 düşer, 2 artar\. .* yine 4 düşer, 3 artar\.$/, 23],
  ['MAT.3.2.5:0', (3 + 5) * 2 * 100 + 3 * 2 + 5, /ekleyince 16, önce çarpınca 11/, 1611],
  ['MAT.3.2.5:1', say(50, (n) => ((n + 4) * 2 - 8) / 2 === n), /^Evet\./, 51],
  ['MAT.3.2.6:1', Math.ceil(34 / 5), /7 masa gerekir\.$/, 7],
  ['MAT.3.2.8:1', say(24, (n) => n && !(24 % n)), /^1 × 24, 2 × 12, 3 × 8 ve bunların tersleri/, 8],
  ['MAT.3.4.1:0', 7 + 6, /13 kişi başka/, 13],
  // 4. sınıf
  ['MAT.4.1.2:0', Math.max(...dizi('003377', 6).map(Number)), /^En büyüğü 773300,/, 773300],
  ['MAT.4.1.2:0', Math.min(...dizi('003377', 6).filter((d) => d[0] !== '0').map(Number)), /en küçüğü 300377\./, 300377],
  ['MAT.4.1.2:1', 53218 - 52318, /^53218 olur, 900 artar/, 900],
  ['MAT.4.1.3:0', say(9999, (n) => yuvar(n, 1000) === 4000), /^En küçüğü 3500, en büyüğü 4499\./, 1000],
  ['MAT.4.1.3:1', yuvar(yuvar(yuvar(2449, 10), 100), 1000) - yuvar(2449, 1000), /2450, 2500, 3000 çıkar\. Doğrudan 2000/, 1000],
  ['MAT.4.1.4:0', Math.min(...carp(say(4, evet), say(9, evet)).filter(([b, y]) => [1, -1].some((i) => 2300 + b * 1000 + i * y * 100 === 5000)).map(([b, y]) => b + y)), /^2 biner, 7 yüzer 9 adım eder\. 3 biner ileri, 3 yüzer geri giderse 6 adım yeter\.$/, 6],
  ['MAT.4.1.5:0', 4 + 9 * 3, /^31 çubuk/, 31],
  ['MAT.4.1.6:1', say(20, (a) => a >= 5 && a / 5 < 2), /^5 kesir: 5\/5, 6\/5, 7\/5, 8\/5 ve 9\/5\./, 5],
  ['MAT.4.1.7:0', say(12, (p) => p > 2 && !(p % 2)), /^5 kesir: 2\/4, 3\/6, 4\/8, 5\/10 ve 6\/12\./, 5],
  ['MAT.4.1.9:0', say(9, (a) => a > 2 && a < 7), /^4 kesir: 3\/9, 4\/9, 5\/9 ve 6\/9\./, 4],
  ['MAT.4.1.10:1', 8 / 2 * 5, /beş parça 20 kalem/, 20],
  ['MAT.4.1.11:1', say(7, (a) => a && a <= 7 - a), /^3 ikili/, 3],
  ['MAT.4.1.13:1', 3450 / 10, /^345 santimetre ya da 3450 milimetre/, 345],
  ['MAT.4.2.5:1', Math.floor(617 / 6) * 10 + 617 % 6, /bölüm 102, kalan 5\.$/, 1025],
  ['MAT.4.2.6:1', (5 * 3 + 6) / 3 * 10 + (5 * 3 + 9) / 3, /^İlkinde 15, 21, 7 olur\. 9 eklenirse 15, 24, 8 olur/, 78],
  ['MAT.4.3.1:0', kupAcinimi(), /^11 ayrı açınım/, 11],
  ['MAT.4.3.2:1', carp(say(12, Boolean), say(12, Boolean), say(12, Boolean)).filter(([a, b, c]) => a <= b && b <= c && a + b + c === 12 && a + b > c), /^3 üçgen: kenarları 4, 4, 4 ya da 5, 5, 2 ya da 3, 4, 5/, 3],
  ['MAT.4.3.3:0', say(10, (a) => a && a <= 10 - a), /^5 dikdörtgen: 1 ile 9, 2 ile 8, 3 ile 7, 4 ile 6, 5 ile 5/, 5],
  ['MAT.4.3.4:1', (3 * 3) * 10 + 1 * 5, /çevresi de 12 birimdir\. Biri 9, öbürü 5 kare/, 95],
  ['MAT.4.3.7:1', say(12, (s) => s && [30, 60, 300, 330].includes(s * 30)), /^4 saatte: 1, 2, 10 ve 11\./, 4],
];
/** Sınıfın sayı sınırını bilerek aşan metin yok; para ve ritmik sayma programda 100’e çıkar */
const ENCOK = { 1:20, 2:100, 3:1000, 4:999999 };
/** Sınırı bilerek aşan yanlış yazım: 305 yerine 3005 */
const ASAN = { 'MAT.3.1.1:1':['3005'] };
/** “10 050” bir sayıdır; “1 tam 1/4” ve “3/8” kesirdir */
const say2 = (y) => Function(`return ${y.replace(/(\d+) tam (\d+\/\d+)/g, '($1+$2)').replace(/(\d+)\/(\d+)(?!\))/g, '($1/$2)').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')}`)();
const TERIM = '\\d+(?: tam \\d+\\/\\d+|\\/\\d+)?', ESITLIK = new RegExp(`(?<![\\d/])${TERIM}(?: [+−×÷] ${TERIM})* = ${TERIM}(?: [+−×÷] ${TERIM})*(?![/\\d])`, 'g');

export function derinDenetimi(){
  const hata = [], kodlar = D.DERIN_SINIF.flatMap(([g]) => +g).flatMap((g) => getOutcomesByGrade(g).map((o) => o.code)), gorulen = new Set();
  for(const k of kodlar) if(!D.DERIN[k]) hata.push(`${k}: soru yok`);
  for(const k in D.DERIN) if(!kodlar.includes(k)) hata.push(`${k}: bu sınıfların çıktısı değil`);
  const cumle = (yer, m) => { for(const c of m.split(/(?<=[.?!:”;])\s+/)) if(c.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length > 12) hata.push(`${yer} uzun cümle: ${c}`); };
  const bicim = (yer, m) => { if(!/[.?!”]$/.test(m) || /['"]|kazanım|\s-\s|\d-\d/.test(m)) hata.push(`${yer} biçim: ${m}`); cumle(yer, m); };
  for(const [kod, L] of Object.entries(D.DERIN)){
    if(L.length !== 2 || L[0][0] === L[1][0]) hata.push(`${kod}: iki ayrı türden iki soru olmalı`);
    L.forEach(([tur, ...M], i) => {
      const yer = `${kod}:${i}`; M = M.map((m) => bitisik(m));
      if(!D.TUR[tur] || M.length !== 3) hata.push(`${yer}: tür ya da alan eksik`);
      if(gorulen.has(M[0])) hata.push(`${yer}: soru yineleniyor`); gorulen.add(M[0]);
      M.forEach((m) => bicim(yer, m));
      // Çocuğa “sen”, büyüğe “siz”
      if(/(?<!\p{L})(bulun|sorun|deneyin|bakın|sayın|çizin|yapın|yazın|katlayın|toplayın|söyleyin|kurun|seçin|ekleyin|ölçün|boyayın|gösterin|düşünün|başlayın)(?!\p{L})/u.test(M[0] + ' ' + M[1])) hata.push(`${yer}: çocuğa “siz” denmiş`);
      for(const n of M.join(' ').match(/\d+/g) || []) if(+n > ENCOK[kod[4]] && !ASAN[yer]?.includes(n)) hata.push(`${yer}: ${n} sınıf sınırını aşıyor`);
      // Yazılı her eşitlik doğru olmalı; soruda bilerek yanlış yazılan yalnız “yanlışı bul” sorusunda durur
      for(const [m, x] of [[M[2], 1], [M[1], 1], [M[0], tur !== 'hata']]) if(x) for(const e of m.match(ESITLIK) || []){
        const [a, b] = e.split(' = ').map(say2);
        if(Math.abs(a - b) > 1e-9) hata.push(`${yer}: yanlış eşitlik ${e}`);
      }
      for(const k of M.join(' ').match(/\d+\/\d+/g) || []){ if(+kod[4] < 3) hata.push(`${yer}: kesir 3. sınıftan önce yazılmaz ${k}`); if(+k.split('/')[1] > 20) hata.push(`${yer}: payda büyük ${k}`); }
    });
  }
  for(const [k, L, kalip, n] of HESAP){ const s = D.derinSoru(k), x = Array.isArray(L) ? L.length : L; if(!s || x !== n || !kalip.test(bitisik(s.duy))) hata.push(`${k}: yanıt hesapla uyuşmuyor (${x})`); }
  // “Hepsini bul” türünde kesin sayı verilen her yanıt hesaplanmış olmalı
  for(const k of D.derinHepsi()){ const s = D.derinSoru(k); if(s.tur === 'kac' && /^\d+ (tür|sayı|işlem|ikili|yol|üçgen|kesir|dikdörtgen|saat|ayrı açınım|diziliş)/.test(s.duy) && !HESAP.some(([h]) => h === k)) hata.push(`${k}: sayılı yanıt hesaplanmamış`); }
  for(const t in D.TUR) for(const [g] of D.DERIN_SINIF) if(D.derinHepsi(g).filter((k) => D.derinSoru(k).tur === t).length < 3) hata.push(`${g}. sınıfta “${D.TUR[t][1]}” sorusu az`);
  [D.GIRIS, D.NEDEN, ...D.NASIL.map((x) => x[1]), ...D.UYARI.map((x) => x[1]), ...D.CEP, ...Object.values(D.TUR).map((x) => x[2])].forEach((m) => bicim('açıklama', m));
  for(const m of D.KANIT) if(/['"]|kazanım/.test(m)) hata.push(`kanıt biçimi: ${m}`);
  if(D.KAYNAK.some(([ad]) => !D.KANIT.some((m) => m.includes(ad)))) hata.push('kaynak metinde geçmiyor');
  return hata;
}
if(process.argv[1]?.endsWith('derin-denetimi.mjs')){
  const h = derinDenetimi(), G = D.DERIN_SINIF.map(([g]) => g);
  console.log(h.length ? '✗ ' + h.join('\n✗ ') : `✓ derine inme: ${G.map((g) => `${g}. sınıf ${D.derinHepsi(g).length}`).join(', ')} soru; ${HESAP.length} yanıt hesaplandı`);
  for(const t in D.TUR) console.log(D.TUR[t][1], ...G.map((g) => D.derinHepsi(g).filter((k) => D.derinSoru(k).tur === t).length));
  process.exit(h.length ? 1 : 0);
}
