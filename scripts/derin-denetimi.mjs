/* “Derine inme” denetimi — build sırasında çalışır.  node scripts/derin-denetimi.mjs
   Kapsam, biçim, sınıf sınırları ve yanıtların doğruluğu. Sayılabilen her yanıt burada yeniden hesaplanır. */
import { getOutcomesByGrade } from '../js/core/tymm.js';
import * as D from '../js/data/derin.js';

const say = (n, f) => Array.from({ length:n + 1 }, (_, i) => i).filter(f), carp = (...L) => L.reduce((A, B) => A.flatMap((a) => B.map((b) => [...a, b])), [[]]);
const rakamli = (R) => (n) => [...String(n)].every((h) => R.includes(h));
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
];
/** Sınıfın sayı sınırını bilerek aşan metin yok; para ve ritmik sayma programda 100’e çıkar */
const ENCOK = { 1:20, 2:100 };

export function derinDenetimi(){
  const hata = [], kodlar = [1, 2].flatMap((g) => getOutcomesByGrade(g).map((o) => o.code)), gorulen = new Set();
  for(const k of kodlar) if(!D.DERIN[k]) hata.push(`${k}: soru yok`);
  for(const k in D.DERIN) if(!kodlar.includes(k)) hata.push(`${k}: 1. ya da 2. sınıf çıktısı değil`);
  const cumle = (yer, m) => { for(const c of m.split(/(?<=[.?!:”;])\s+/)) if(c.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length > 12) hata.push(`${yer} uzun cümle: ${c}`); };
  const bicim = (yer, m) => { if(!/[.?!”]$/.test(m) || /['"]|kazanım|\s-\s|\d-\d/.test(m)) hata.push(`${yer} biçim: ${m}`); cumle(yer, m); };
  for(const [kod, L] of Object.entries(D.DERIN)){
    if(L.length !== 2 || L[0][0] === L[1][0]) hata.push(`${kod}: iki ayrı türden iki soru olmalı`);
    L.forEach(([tur, ...M], i) => {
      const yer = `${kod}:${i}`;
      if(!D.TUR[tur] || M.length !== 3) hata.push(`${yer}: tür ya da alan eksik`);
      if(gorulen.has(M[0])) hata.push(`${yer}: soru yineleniyor`); gorulen.add(M[0]);
      M.forEach((m) => bicim(yer, m));
      // Çocuğa “sen”, büyüğe “siz”
      if(/\b(bulun|sorun|deneyin|bakın|sayın)[.?!]/.test(M[0] + ' ' + M[1])) hata.push(`${yer}: çocuğa “siz” denmiş`);
      for(const n of M.join(' ').match(/\d+/g) || []) if(+n > ENCOK[kod[4]]) hata.push(`${yer}: ${n} sınıf sınırını aşıyor`);
      // Yazılı her eşitlik doğru olmalı; soruda bilerek yanlış yazılan yalnız “yanlışı bul” sorusunda durur
      for(const [m, x] of [[M[2], 1], [M[1], 1], [M[0], tur !== 'hata']]) if(x) for(const e of m.match(/\d+(?: [+−×÷] \d+)* = \d+(?: [+−×÷] \d+)*/g) || []){
        const [a, b] = e.split(' = ').map((y) => Function(`return ${y.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')}`)());
        if(a !== b) hata.push(`${yer}: yanlış eşitlik ${e}`);
      }
    });
  }
  for(const [k, L, kalip, n] of HESAP){ const s = D.derinSoru(k); if(!s || L.length !== n || !kalip.test(s.duy)) hata.push(`${k}: yanıt hesapla uyuşmuyor (${L.length})`); }
  // “Hepsini bul” türünde kesin sayı verilen her yanıt hesaplanmış olmalı
  for(const k of D.derinHepsi()){ const s = D.derinSoru(k); if(s.tur === 'kac' && /^\d+ (tür|sayı|işlem|ikili|yol|üçgen)/.test(s.duy) && !HESAP.some(([h]) => h === k)) hata.push(`${k}: sayılı yanıt hesaplanmamış`); }
  for(const t in D.TUR) for(const [g] of D.DERIN_SINIF) if(D.derinHepsi(g).filter((k) => D.derinSoru(k).tur === t).length < 3) hata.push(`${g}. sınıfta “${D.TUR[t][1]}” sorusu az`);
  [D.GIRIS, D.NEDEN, ...D.NASIL.map((x) => x[1]), ...D.UYARI.map((x) => x[1]), ...D.CEP, ...Object.values(D.TUR).map((x) => x[2])].forEach((m) => bicim('açıklama', m));
  for(const m of D.KANIT) if(/['"]|kazanım/.test(m)) hata.push(`kanıt biçimi: ${m}`);
  if(D.KAYNAK.some(([ad]) => !D.KANIT.some((m) => m.includes(ad)))) hata.push('kaynak metinde geçmiyor');
  return hata;
}
if(process.argv[1]?.endsWith('derin-denetimi.mjs')){
  const h = derinDenetimi(), n = (g) => D.derinHepsi(g).length;
  console.log(h.length ? '✗ ' + h.join('\n✗ ') : `✓ derine inme: 1. sınıf ${n(1)}, 2. sınıf ${n(2)} soru; ${HESAP.length} yanıt hesaplandı`);
  for(const t in D.TUR) console.log(D.TUR[t][1], D.derinHepsi(1).filter((k) => D.derinSoru(k).tur === t).length, D.derinHepsi(2).filter((k) => D.derinSoru(k).tur === t).length);
  process.exit(h.length ? 1 : 0);
}
