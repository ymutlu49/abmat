/* ABMATO — Yazdırılabilir malzemelerin çizimi.
   Sayfalar ilkel şekillerden oluşur; aynı sayfa hem PDF'e (generate-pdfs.mjs) hem sitedeki küçük resme (SVG) çizilir.
   Birim punto; sayfa 595 × 842 (dikey A4). Üst 84 punto başlığa, alt 40 punto künyeye ayrılır. */
import { MALZEME } from './js/data/malzeme.js';
import { KESIR, yildiz } from './js/data/masa.js';

export const EN = 595, BOY = 842, UST = 92, ML = 40, W = EN - 2 * ML;
const KOYU = '#37433C', YES = '#1F6B2A', TUR = '#DB7630', SAR = '#F0C869', ACIK = '#E8F5E9';
const RENK = [ACIK, '#FBEBDD', '#FBF1DD', '#E4F1F6'];

/* ilkeller */
const k = (x, y, w, h, o = {}) => ({ t:'k', x, y, w, h, c:KOYU, l:1, ...o });
const d = (x, y, r, o = {}) => ({ t:'d', x, y, r, c:KOYU, l:1, ...o });
const c = (x1, y1, x2, y2, o = {}) => ({ t:'c', x1, y1, x2, y2, c:KOYU, l:1, ...o });
const p = (yol, o = {}) => ({ t:'p', yol, c:KOYU, l:1, ...o });
const y = (x, yy, s, b, o = {}) => ({ t:'y', x, y:yy, s:String(s), b, d:KOYU, ...o });
const KES = { c:'#8A938C', l:.8, kes:1 };
const kart = (x, yy, w, h) => k(x, yy, w, h, { ...KES });
const say = (n, f = (i) => i) => Array.from({ length:n }, (_, i) => f(i));
const cokgen = (cx, cy, r, n, don = -90) => 'M' + say(n, (i) => { const a = (don + i * 360 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z';
const dilim = (cx, cy, r, i, n) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2; return `M${cx} ${cy}L${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}A${r} ${r} 0 0 1 ${cx + r * Math.cos(b)} ${cy + r * Math.sin(b)}Z`; };
const izgara = (sut, L, h, f, cerceve = 1) => L.flatMap((v, i) => { const w = W / sut, x = ML + (i % sut) * w, yy = UST + Math.floor(i / sut) * h; return [...(cerceve ? [kart(x, yy, w, h)] : []), ...f(v, x, yy, w, h)]; });

const onluk = (x, yy, b, n = 0, dolu = YES) => say(10, (i) => [k(x + (i % 5) * b, yy + Math.floor(i / 5) * b, b, b, { l:b > 30 ? 1.6 : .8 }), ...(i < n ? [d(x + (i % 5 + .5) * b, yy + (Math.floor(i / 5) + .5) * b, b * .34, { d:dolu, c:null })] : [])]).flat();

const sayiKarti = (n, x, yy, w, h) => [y(x + w / 2, yy + 50, n, 46, { k:1 }), ...(n > 10 ? [...onluk(x + w / 2 - 40, yy + 84, 16, 10), ...onluk(x + w / 2 - 40, yy + 120, 16, n - 10, TUR)] : onluk(x + w / 2 - 40, yy + 100, 16, n))];

/* bir bakışta: her sayı iki dizilişle (3×3 yerlerin sırası) */
const YER = { 1:[[4], [0]], 2:[[3, 5], [0, 8]], 3:[[0, 4, 8], [3, 4, 5]], 4:[[0, 2, 6, 8], [1, 3, 5, 7]], 5:[[0, 2, 4, 6, 8], [0, 1, 2, 6, 8]], 6:[[0, 2, 3, 5, 6, 8], [0, 1, 2, 6, 7, 8]] };

const para = (ad, x, yy, w, h, i) => /kuruş|^1 TL/.test(ad)
  ? [d(x + w / 2, yy + h / 2, 38, { ...KES, d:'#FBF1DD' }), d(x + w / 2, yy + h / 2, 32, { l:.8 }), y(x + w / 2, yy + h / 2 - 5, ad.split(' ')[0], 22, { k:1 }), y(x + w / 2, yy + h / 2 + 15, ad.split(' ')[1], 9)]
  : [k(x + 6, yy + 6, w - 12, h - 12, { ...KES, d:RENK[i % 4] }), y(x + w / 2, yy + h / 2 - 7, ad, 24, { k:1 }), y(x + w / 2, yy + h / 2 + 16, 'OYUN PARASI', 7.5)];

const saatYuzu = (cx, cy, r) => [d(cx, cy, r, { l:2, d:'#FFFFFF' }),
  ...say(60, (i) => { const a = i * Math.PI / 30, q = i % 5 ? .95 : .9; return c(cx + r * q * Math.cos(a), cy + r * q * Math.sin(a), cx + r * Math.cos(a), cy + r * Math.sin(a), { l:i % 5 ? .8 : 2 }); }),
  ...say(12, (i) => { const a = (i - 2) * Math.PI / 6; return y(cx + r * .76 * Math.cos(a), cy + r * .76 * Math.sin(a), i + 1, 26, { k:1 }); }),
  ...say(12, (i) => { const a = (i - 2) * Math.PI / 6; return y(cx + r * 1.08 * Math.cos(a), cy + r * 1.08 * Math.sin(a), (i + 1) * 5 % 60 || '00', 11, { d:'#95501F' }); }),
  d(cx, cy, 3, { d:KOYU })];

const dogru = (yy, L, b = 11) => { const x0 = ML + 24, w = W - 48, n = L.length - 1; return [c(x0 - 10, yy, x0 + w + 10, yy, { l:1.6 }), ...L.flatMap((v, i) => { const x = x0 + i * w / n; return [c(x, yy - (v === '' ? 5 : 9), x, yy + (v === '' ? 5 : 9), { l:1.2 }), ...(v === '' ? [] : [y(x, yy + 21, v, b, { k:1 })])]; })]; };
const dogrular = (D) => D.flatMap(([ad, L], i) => { const yy = UST + 6 + i * 134; return [kart(ML, yy, W, 122), y(ML + 12, yy + 16, ad, 10, { sol:1 }), ...dogru(yy + 66, L, L.length > 12 ? 11 : 15)]; });
const kesirler = (m, p) => say(m * p + 1, (i) => i % p ? `${i}/${p}` : i / p);

const ACINIM = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
/** Dikey dizideki çıkıntı yüzlerin kesilecek (kulakçıksız) dış kenarları */
const dis = (x, yy, w, h, alt) => alt ? [c(x, yy, x, yy + h, { l:1.4 }), c(x + w, yy, x + w, yy + h, { l:1.4 }), c(x, yy + h, x + w, yy + h, { l:1.4 })] : [c(x, yy, x, yy + h, { l:1.4 }), c(x + w, yy, x + w, yy + h, { l:1.4 }), c(x, yy, x + w, yy, { l:1.4 })];
/** b kenarlı küp açınımı; yuz(i, x, y): yüzün içi. Kulakçıklar iki yan yüzün üstünde ve altında, bir de uçta. */
const kup = (x0, y0, b, yuz = () => []) => {
  const kul = (x, yy, w, h) => w ? (h < 0 ? `M${x} ${yy}L${x + 12} ${yy + h}L${x + w - 12} ${yy + h}L${x + w} ${yy}` : `M${x} ${yy}L${x + 12} ${yy + h}L${x + w - 12} ${yy + h}L${x + w} ${yy}`) : '';
  const u = y0 + b, a = y0 + 2 * b;
  return [...[0, 2, 3].flatMap((i) => [p(kul(x0 + i * b, u, b, -18), { d:'#F4F6F3', l:.8 }), p(kul(x0 + i * b, a, b, 18), { d:'#F4F6F3', l:.8 })]),
    p(`M${x0 + 4 * b} ${u}L${x0 + 4 * b + 18} ${u + 12}L${x0 + 4 * b + 18} ${a - 12}L${x0 + 4 * b} ${a}`, { d:'#F4F6F3', l:.8 }),
    ...ACINIM.flatMap(([i, j], n) => [k(x0 + i * b, y0 + j * b, b, b, { d:'#FFFFFF', l:1.2, kat:1 }), ...yuz(n, x0 + i * b, y0 + j * b)]),
    ...dis(x0 + b, y0, b, b), ...dis(x0 + b, a, b, b, 1), c(x0, u, x0, a, { l:1.4 })];
};
/* karşılıklı yüzlerin toplamı 7: üst 1, alt 6; yan yüzler sırayla 2, 3, 5, 4 */
const ZAR = [1, 2, 3, 5, 4, 6], ZARYER = { ...Object.fromEntries(Object.entries(YER).map(([n, L]) => [n, L[0]])) };
const zarYuz = (b) => (n, x, yy) => ZARYER[ZAR[n]].map((q) => d(x + b * (.24 + .26 * (q % 3)), yy + b * (.24 + .26 * Math.floor(q / 3)), b * .085, { d:YES, c:null }));

const SEKIL = [
  ['üçgen', (x, yy) => p(cokgen(x, yy + 8, 54, 3))], ['üçgen', (x, yy) => p(`M${x - 62} ${yy + 34}L${x + 60} ${yy + 40}L${x - 30} ${yy - 30}Z`)], ['üçgen', (x, yy) => p(`M${x - 40} ${yy - 45}L${x - 40} ${yy + 45}L${x + 42} ${yy + 45}Z`)],
  ['kare', (x, yy) => k(x - 40, yy - 40, 80, 80)], ['kare', (x, yy) => p(cokgen(x, yy, 50, 4))], ['dikdörtgen', (x, yy) => k(x - 62, yy - 28, 124, 56)],
  ['dikdörtgen', (x, yy) => k(x - 16, yy - 56, 32, 112)], ['daire', (x, yy) => d(x, yy, 46)], ['daire', (x, yy) => d(x, yy, 24)],
  ['dörtgen', (x, yy) => p(`M${x - 58} ${yy + 34}L${x - 30} ${yy - 40}L${x + 50} ${yy - 26}L${x + 60} ${yy + 38}Z`)], ['beşgen', (x, yy) => p(cokgen(x, yy, 52, 5))], ['altıgen', (x, yy) => p(cokgen(x, yy, 50, 6, 0))],
];

const duvar = (L, yy0, h, yaz) => L.flatMap((n, j) => say(n, (i) => [k(ML + i * W / n, yy0 + j * h, W / n, h, { d:yaz ? RENK[j % 4] : '#FFFFFF', l:1 }), ...(yaz ? [y(ML + (i + .5) * W / n, yy0 + (j + .5) * h, n === 1 ? '1 bütün' : `1/${n}`, n > 8 ? 12 : 15, { k:1 })] : [])]).flat());

/* Sayı Yolu: kareler, çekilecek sayı kâğıtları ve taşlar */
const yildizCiz = (x, yy, r) => p('M' + say(10, (i) => { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r * .45 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(yy + q * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z', { d:SAR, c:null });
const tahta = (yol, son, sut, yy, h, b, yaz = String) => say(son, (i) => { const n = i + 1, w = W / sut, x = ML + (i % sut) * w, Y = yy + Math.floor(i / sut) * h, y0 = yildiz(yol, n);
  return [k(x, Y, w, h, { l:n === son ? 2.6 : 1.2, d:n === son ? ACIK : y0 ? '#FBF1DD' : '#FFFFFF' }), y(x + w / 2, Y + h / 2, yaz(n), b, { k:1 }), ...(y0 ? [h < 60 ? yildizCiz(x + w - 8, Y + 8, 5.5) : yildizCiz(x + w - 13, Y + 13, 8)] : [])]; }).flat();
const cekilis = (yy, L) => [y(ML, yy - 12, 'Kesin, kapalı bir deste yapın. Sırayla çekin.', 10, { sol:1 }), ...L.flatMap((v, i) => { const w = W / 6, x = ML + i * w; return [kart(x, yy, w, 62), y(x + w / 2, yy + 31, v, 24, { k:1 })]; })];
const taslar = (yy) => [ACIK, '#FBEBDD', '#FBF1DD', '#E4F1F6'].flatMap((r, i) => [d(ML + 34 + i * 74, yy, 25, { ...KES, d:r }), y(ML + 34 + i * 74, yy, i + 1, 18, { k:1 })]).concat(y(ML + 306, yy, 'Taşlar: kesin ya da düğme kullanın.', 10, { sol:1 }));

export const SAYFA = {
  'yol-tahtasi':() => [
    { yas:['oo', 1], not:'Taşlar 1 kutusunun önünde başlar. Yıldızda birbirinize bir soru sorun.', ic:[y(ML, UST + 10, '1’den 10’a. Yalnız 1 ve 2 kâğıtlarını kullanın.', 11, { sol:1, k:1 }), ...tahta('10', 10, 5, UST + 22, 72, 34), y(ML, UST + 194, '1’den 20’ye. Bütün kâğıtları kullanın.', 11, { sol:1, k:1 }), ...tahta('20', 20, 5, UST + 206, 72, 34), ...cekilis(UST + 532, [1, 1, 2, 2, 3, 3]), ...taslar(UST + 636)] },
    { yas:[1, 2, 3], not:'Taşlar 1 kutusunun önünde başlar. 10 çekince bir sıra aşağı inin.', ic:[...tahta('100', 100, 10, UST + 4, 50, 19), ...cekilis(UST + 540, [1, 2, 3, 10, 10, 20]), ...taslar(UST + 640)] },
    { yas:[3, 4], not:'Taşlar 1/4 kutusunun önünde başlar. Her sıra bir bütün eder.', ic:[...tahta('kesir', 20, 4, UST + 4, 94, 28, KESIR), ...cekilis(UST + 512, ['1/4', '1/4', '2/4', '2/4', '3/4', '3/4']), ...taslar(UST + 620)] }],
  'sayi-kartlari':() => [
    { not:'Kesikli çizgilerden kesin.', ic:izgara(4, say(12), 170, (n, x, yy, w, h) => sayiKarti(n, x, yy, w, h)) },
    { not:'Kesikli çizgilerden kesin.', ic:izgara(4, say(9, (i) => i + 12), 170, (n, x, yy, w, h) => sayiKarti(n, x, yy, w, h)) }],
  'onluk-kart':() => [{ not:'Kutulara düğme, fasulye ya da kesilmiş pullar koyun.', ic:[...onluk(ML + 7, UST + 10, 100), ...onluk(ML + 7, UST + 236, 100),
    ...say(20, (i) => [d(ML + 26 + (i % 10) * 51, UST + 490 + Math.floor(i / 10) * 60, 21, { d:i < 10 ? ACIK : '#FBEBDD', l:1 })]).flat()] }],
  'nokta-kartlari':() => [{ not:'Her sayının iki dizilişi var. Kesikli çizgilerden kesin.', ic:izgara(3, Object.entries(YER).flatMap(([, L]) => L), 170, (L, x, yy, w, h) => L.map((q) => d(x + w / 2 + (q % 3 - 1) * 42, yy + h / 2 + (Math.floor(q / 3) - 1) * 42, 14, { d:YES, c:null }))) }],
  'yuzluk-tablo':() => [0, 1].map((bos) => ({ not:bos ? 'Boş tablo: birkaç sayıyı siz yazın, kalanını çocuk bulsun.' : 'Beşer, onar sayarken boyayın.', ic:say(100, (i) => { const b = W / 10, x = ML + (i % 10) * b, yy = UST + 20 + Math.floor(i / 10) * b; return [k(x, yy, b, b, { l:1 }), ...(bos ? [] : [y(x + b / 2, yy + b / 2, i + 1, 19, { k:1 })])]; }).flat() })),
  'sayi-dogrusu':() => [{ not:'Şeritleri kesikli çizgilerden kesin.', ic:dogrular([['0’dan 10’a', say(11)], ['0’dan 20’ye', say(21)], ['0’dan 100’e, onar onar', say(11, (i) => i * 10)], ['Yalnız uçları belli: 0 ve 20', say(21, (i) => i % 20 ? '' : i)], ['Uçlarını siz yazın', say(11, () => '')]]) },
    { yas:[3, 4], not:'Kesirler, 3. ve 4. sınıf. Çizgileri değil, aralarındaki parçaları sayın.', ic:dogrular([['0’dan 1’e: çeyrekler', kesirler(1, 4)], ['0’dan 1’e: sekizde birler. Çeyreklerin altına koyup aynı yerleri bulun.', kesirler(1, 8)], ['0’dan 1’e: kesirleri siz yazın', say(7, (i) => i % 6 ? '' : i / 6)], ['0’dan 2’ye: çeyrekler. 1’i geçen kesirler', kesirler(2, 4)], ['0’dan 2’ye: kesirleri siz yazın', say(7, (i) => i % 3 ? '' : i / 3)]]) }],
  'kagit-saat':() => [{ not:'Kolları kesin. Ayaklı raptiyeyi yetişkin taksın, arkadaki uçları bantlasın.', ic:[...saatYuzu(EN / 2, UST + 232, 205),
    ...[['akrep: saati gösterir', 120, 18, TUR], ['yelkovan: dakikayı gösterir', 185, 12, YES]].flatMap(([ad, uz, kal, r], i) => { const yy = UST + 522 + i * 72, x = ML + 20; return [p(`M${x} ${yy - kal}L${x + uz} ${yy - kal}L${x + uz + 26} ${yy}L${x + uz} ${yy + kal}L${x} ${yy + kal}Z`, { d:r, c:null }), d(x + 16, yy, 3.5, { d:'#FFFFFF', c:null }), y(x + uz + 50, yy, ad, 12, { sol:1 })]; })] }],
  'oyun-parasi':() => [{ not:'Yalnız oyun içindir. Kesikli çizgilerden kesin.', ic:izgara(3, ['5 TL', '5 TL', '5 TL', '10 TL', '10 TL', '10 TL', '20 TL', '20 TL', '20 TL', '50 TL', '50 TL', '50 TL', '100 TL', '100 TL', '200 TL', ...say(6, () => '1 TL')], 98, (a, x, yy, w, h) => para(a, x, yy, w, h, ['5 TL', '10 TL', '20 TL', '50 TL', '100 TL', '200 TL'].indexOf(a)), 0) },
    { yas:[2, 3], not:'Kuruşlar 2. sınıftan sonra. 100 kuruş 1 lira eder.', ic:izgara(5, [...say(10, () => '1 TL'), ...say(10, () => '50 kuruş'), ...say(10, () => '25 kuruş'), ...say(5, () => '10 kuruş')], 98, (a, x, yy, w, h) => para(a, x, yy, w, h), 0) }],
  'basamak-seti':() => [{ not:'Kartları kesin, tablonun üstüne koyarak sayı kurun.', ic:[
    ...['yüzler', 'onlar', 'birler'].flatMap((a, i) => [k(ML + i * W / 3, UST + 6, W / 3, 30, { d:RENK[i], l:1.4 }), y(ML + (i + .5) * W / 3, UST + 21, a, 14, { k:1 }), k(ML + i * W / 3, UST + 36, W / 3, 190, { l:1.4 })]),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 5].flatMap((n, i) => { const w = W / 6, x = ML + (i % 6) * w, yy = UST + 250 + Math.floor(i / 6) * 130; return [kart(x, yy, w, 130), y(x + w / 2, yy + 65, n, 54, { k:1 })]; }),
    y(EN / 2, UST + 538, 'Okuyun: “… yüz … on …” diye söyleyip rakamla yazın.', 11)] },
    { yas:[4], not:'4. sınıf için altı basamaklı tablo.', ic:[['yüz binler', 'on binler', 'binler', 'yüzler', 'onlar', 'birler'].flatMap((a, i) => [k(ML + i * W / 6, UST + 40, W / 6, 34, { d:i < 3 ? RENK[1] : RENK[0], l:1.4 }), y(ML + (i + .5) * W / 6, UST + 57, a, 11, { k:1 }), ...say(4, (j) => k(ML + i * W / 6, UST + 74 + j * 130, W / 6, 130, { l:1.2 }))]).flat(), k(ML, UST + 10, W / 2, 30, { l:1.4 }), k(ML + W / 2, UST + 10, W / 2, 30, { l:1.4 }), y(ML + W / 4, UST + 25, 'binler bölüğü', 12, { k:1 }), y(ML + W * .75, UST + 25, 'birler bölüğü', 12, { k:1 })].flat() }],
  'onluk-bloklar':() => [{ not:'Kesip sayı kurun: yüzlük, onluk ve birlikler.', ic:[
    ...[0, 1].flatMap((i) => [k(ML + i * 262, UST + 6, 250, 250, { d:ACIK, l:1.6 }), ...say(9, (j) => [c(ML + i * 262, UST + 6 + (j + 1) * 25, ML + i * 262 + 250, UST + 6 + (j + 1) * 25, { l:.5 }), c(ML + i * 262 + (j + 1) * 25, UST + 6, ML + i * 262 + (j + 1) * 25, UST + 256, { l:.5 })]).flat()]),
    ...say(12, (i) => { const x = ML + i * 43.5; return [k(x, UST + 276, 25, 250, { d:'#FBEBDD', l:1.4 }), ...say(9, (j) => c(x, UST + 276 + (j + 1) * 25, x + 25, UST + 276 + (j + 1) * 25, { l:.5 }))]; }).flat(),
    ...say(24, (i) => k(ML + (i % 12) * 43.5, UST + 548 + Math.floor(i / 12) * 44, 25, 25, { d:'#FBF1DD', l:1.4 }))] }],
  'kesir-duvari':() => [{ not:'Önce bütün olarak bakın, sonra şerit şerit kesin.', ic:duvar([1, 2, 3, 4, 5, 6, 8, 10, 12], UST + 16, 68, 1) },
    { not:'Boş duvar: kesirleri çocuk yazsın.', ic:duvar([1, 2, 4, 8, 3, 6, 12, 5, 10], UST + 16, 68, 0) }],
  'kesir-daireleri':() => [{ not:'Dilimleri kesin; farklı dilimlerle bir bütün kurun.', ic:[1, 2, 3, 4, 6, 8].flatMap((n, j) => { const cx = ML + W / 4 + (j % 2) * W / 2, cy = UST + 112 + Math.floor(j / 2) * 222, r = 102; return n === 1 ? [d(cx, cy, r, { d:RENK[0], l:1.4 }), y(cx, cy, '1 bütün', 16, { k:1 })]
    : say(n, (i) => { const a = ((i + .5) / n) * 2 * Math.PI - Math.PI / 2; return [p(dilim(cx, cy, r, i, n), { d:RENK[j % 4], l:1.4 }), y(cx + r * .62 * Math.cos(a), cy + r * .62 * Math.sin(a), `1/${n}`, 15, { k:1 })]; }).flat(); }) }],
  'esitlik-kartlari':() => [['7 + 3', '6 + 4', '12 − 2', '8 + 1', '4 + 5', '12 − 3', '5 + 3', '6 + 2', '10 − 2', '5 + 5', '2 + 7', '4 + 4', '=', '=', '='], ['4 × 6', '3 × 8', '48 ÷ 2', '3 × 4', '2 × 6', '20 − 8', '6 × 6', '4 × 9', '40 − 4', '20 + 4', '36 ÷ 3', '30 + 6', '=', '=', '=']]
    .map((L, i) => ({ yas:i ? [3] : [1, 2], not:'Aynı eden iki kartın arasına = koyun. Bir seferde yalnız bir = kullanın.', ic:izgara(3, L, 126, (v, x, yy, w, h) => [y(x + w / 2, yy + h / 2 + (v === '=' ? 18 : 10), v, v === '=' ? 54 : 30)]) })),
  'sekil-kartlari':() => [{ not:'Adları yazmadık: önce çocuk anlatsın.', ic:izgara(3, SEKIL, 168, ([, f], x, yy, w, h) => [{ ...f(x + w / 2, yy + h / 2), d:ACIK, l:2 }]) }],
  tangram:() => [{ not:'Kalın çizgilerden kesin: 7 parça.', ic:(() => { const s = 500, x = ML + 7, yy = UST + 30, q = (a, b) => `${x + a * s / 4} ${yy + b * s / 4}`; const P = (L, i) => p('M' + L.map(([a, b]) => q(a, b)).join('L') + 'Z', { d:['#E8F5E9', '#FBEBDD', '#FBF1DD', '#E4F1F6', '#F0E7F6', '#E8F5E9', '#FBEBDD'][i], l:2.4 });
    return [P([[0, 0], [4, 0], [2, 2]], 0), P([[0, 0], [2, 2], [0, 4]], 1), P([[4, 0], [4, 2], [3, 1]], 2), P([[3, 1], [4, 2], [3, 3], [2, 2]], 3), P([[2, 2], [3, 3], [1, 3]], 4), P([[1, 3], [3, 3], [2, 4], [0, 4]], 5), P([[4, 2], [4, 4], [2, 4]], 6)]; })() }],
  'kareli-noktali':() => [{ not:'Kareler 1 santimetre.', ic:(() => { const b = 28.35, sx = 18, sy = 23; return [...say(sx + 1, (i) => c(ML + 2 + i * b, UST + 4, ML + 2 + i * b, UST + 4 + sy * b, { l:.6, c:'#8A938C' })), ...say(sy + 1, (i) => c(ML + 2, UST + 4 + i * b, ML + 2 + sx * b, UST + 4 + i * b, { l:.6, c:'#8A938C' }))]; })() },
    { not:'Noktaları birleştirerek şekil çizin.', ic:say(19 * 24, (i) => d(ML + 2 + (i % 19) * 28.35, UST + 4 + Math.floor(i / 19) * 28.35, 1.8, { d:KOYU, c:null })) }],
  'carpim-alani':() => [{ not:'Boş bir kâğıtla noktaların bir kısmını örtüp sorun: kaç sıra, her sırada kaç?', ic:say(100, (i) => d(ML + 32 + (i % 10) * 50 + (i % 10 > 4 ? 4 : 0), UST + 60 + Math.floor(i / 10) * 50 + (i > 49 ? 4 : 0), 15, { d:Math.floor(i / 50) ^ (i % 10 > 4) ? '#FBEBDD' : ACIK, l:1 })) },
    { not:'Bildiklerinizi yazın; kalanını noktalardan bulun.', ic:say(121, (i) => { const b = W / 11, s = i % 11, r = Math.floor(i / 11), x = ML + s * b, yy = UST + 30 + r * b, bas = !s || !r; return [k(x, yy, b, b, { d:bas ? ACIK : '#FFFFFF', l:1 }), ...(bas ? [y(x + b / 2, yy + b / 2, i ? s || r : '×', 18, { k:1 })] : [])]; }).flat() }],
  'cisim-acinimi':() => [{ not:'Düz çizgilerden kesin, kesikli çizgilerden katlayın, kulakçıkları yapıştırın.', ic:[...kup(ML + 40, UST + 20, 104, zarYuz(104)), y(EN / 2, UST + 380, 'Karşılıklı yüzlerin toplamı 7 eder. Yapıştırmadan önce denetleyin.', 11), ...kup(ML + 150, UST + 410, 72, zarYuz(72))] },
    { not:'Dikdörtgenler prizması: altı yüzün hangileri eş?', ic:(() => { const a = 150, b = 90, h = 70, x = ML + 40, yy = UST + 60, yuz = (X, Y, w, q, r) => k(X, Y, w, q, { d:r, l:1.2, kat:1 }), kl = (X, Y, w, s) => p(`M${X} ${Y}L${X + 12} ${Y + s}L${X + w - 12} ${Y + s}L${X + w} ${Y}`, { d:'#F4F6F3', l:.8 });
      return [kl(x, yy + b, h, -18), kl(x, yy + b + a, h, 18), kl(x + h + b, yy + b, h, -18), kl(x + h + b, yy + b + a, h, 18), kl(x + 2 * h + b, yy + b, b, -18), kl(x + 2 * h + b, yy + b + a, b, 18), p(`M${x + 2 * h + 2 * b} ${yy + b}L${x + 2 * h + 2 * b + 18} ${yy + b + 12}L${x + 2 * h + 2 * b + 18} ${yy + b + a - 12}L${x + 2 * h + 2 * b} ${yy + b + a}`, { d:'#F4F6F3', l:.8 }),
        yuz(x, yy + b, h, a, RENK[1]), yuz(x + h, yy + b, b, a, RENK[0]), yuz(x + h + b, yy + b, h, a, RENK[1]), yuz(x + 2 * h + b, yy + b, b, a, RENK[0]), yuz(x + h, yy + b - h, b, h, RENK[3]), yuz(x + h, yy + b + a, b, h, RENK[3]),
        ...dis(x + h, yy + b - h, b, h), ...dis(x + h, yy + b + a, b, h, 1), c(x, yy + b, x, yy + b + a, { l:1.4 })]; })() }],
  'cetele-grafik':() => [{ not:'Önce soruyu yazın, sonra kime soracağınıza karar verin.', ic:[y(ML, UST + 14, 'Sorumuz:', 13, { sol:1, k:1 }), c(ML + 66, UST + 22, ML + W, UST + 22), y(ML, UST + 52, 'Çetele', 13, { sol:1, k:1 }),
    ...say(5, (i) => [k(ML, UST + 66 + i * 34, 130, 34, { l:1, ...(i ? {} : { d:ACIK }) }), k(ML + 130, UST + 66 + i * 34, W - 210, 34, { l:1, ...(i ? {} : { d:ACIK }) }), k(ML + W - 80, UST + 66 + i * 34, 80, 34, { l:1, ...(i ? {} : { d:ACIK }) }), ...(i ? [] : [y(ML + 65, UST + 83, 'Cevap', 11, { k:1 }), y(ML + 130 + (W - 210) / 2, UST + 83, 'Her kişi için bir çizgi', 11, { k:1 }), y(ML + W - 40, UST + 83, 'Toplam', 11, { k:1 })])]).flat(),
    y(ML, UST + 264, 'Grafik: her kişi için bir kutu boyayın (en alttan başlayın)', 13, { sol:1, k:1 }),
    ...say(4, (i) => { const x = ML + 40 + i * 122; return [...say(10, (j) => k(x, UST + 566 - j * 30, 78, 30, { l:.9 })), c(x, UST + 618, x + 78, UST + 618, { l:.8 })]; }).flat(), ...say(10, (j) => y(ML + 22, UST + 581 - j * 30, j + 1, 11)),
    y(ML, UST + 646, 'Ne bulduk?', 13, { sol:1, k:1 }), c(ML + 84, UST + 654, ML + W, UST + 654)] }],
};

/** Bir malzemenin sayfaları; yaş verilirse yalnız o yaşa uyanlar (`yas` yazmayan sayfa malzemenin bütün yaşlarına uyar) */
export const sayfalar = (key, yas) => SAYFA[key]().filter((s) => yas === undefined || !s.yas || s.yas.includes(yas));

/** Her sınıfa bir set: aile yalnız çocuğuna uyan sayfaları bassın */
export const MALZEME_SET = [['okul-oncesi-seti', 'Okul öncesi', 'oo'], ...[1, 2, 3, 4].map((g) => [`${g}-sinif-seti`, `${g}. sınıf`, g])]
  .map(([slug, ad, yas]) => { const L = Object.keys(MALZEME).filter((k) => MALZEME[k].yas.includes(yas)); return { slug, ad:`${ad} seti`, kisa:ad, yas, L, sayfa:L.reduce((t, k) => t + sayfalar(k, yas).length, 0) }; });

/** Sayfanın küçük resmi */
export function sayfaSvg({ ic }, ad){
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), n = (v) => +(+v).toFixed(1);
  const st = (o) => `fill="${o.d || 'none'}"${o.c ? ` stroke="${o.c}" stroke-width="${o.l}"${o.kes ? ' stroke-dasharray="4 3"' : ''}` : ''}`;
  const bir = (o) => o.t === 'k' ? `<rect x="${n(o.x)}" y="${n(o.y)}" width="${n(o.w)}" height="${n(o.h)}" ${st(o)}/>` : o.t === 'd' ? `<circle cx="${n(o.x)}" cy="${n(o.y)}" r="${n(o.r)}" ${st(o)}/>`
    : o.t === 'c' ? `<line x1="${n(o.x1)}" y1="${n(o.y1)}" x2="${n(o.x2)}" y2="${n(o.y2)}" stroke="${o.c}" stroke-width="${o.l}"/>` : o.t === 'p' ? `<path d="${o.yol}" ${st(o)}/>`
    : `<text x="${n(o.x)}" y="${n(o.y)}" font-size="${o.b}" fill="${o.d}"${o.k ? ' font-weight="800"' : ''} text-anchor="${o.sol ? 'start' : 'middle'}" dominant-baseline="central">${esc(o.s)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ML - 14} ${UST - 14} ${W + 28} 720" role="img" aria-label="${ad}: sayfanın görünüşü" font-family="Nunito,sans-serif">${ic.map(bir).join('')}</svg>`;
}
/** Sayfayı pdfkit belgesine çizer */
export function sayfaPdf(doc, { ic }){
  const boya = (o) => { if(o.kes) doc.dash(4, { space:3 }); else if(o.kat) doc.dash(6, { space:3 }); if(o.d && o.c) doc.lineWidth(o.l).fillAndStroke(o.d, o.c); else if(o.d) doc.fill(o.d); else doc.lineWidth(o.l).stroke(o.c); doc.undash(); };
  for(const o of ic){
    if(o.t === 'k') boya((doc.rect(o.x, o.y, o.w, o.h), o));
    else if(o.t === 'd') boya((doc.circle(o.x, o.y, o.r), o));
    else if(o.t === 'p') boya((doc.path(o.yol), o));
    else if(o.t === 'c') doc.moveTo(o.x1, o.y1).lineTo(o.x2, o.y2).lineWidth(o.l).stroke(o.c);
    else { doc.font(o.k ? 'bold' : 'reg').fontSize(o.b); const w = doc.widthOfString(o.s); doc.fillColor(o.d).text(o.s, o.sol ? o.x : o.x - w / 2, o.y - o.b * .6, { lineBreak:false }); }
  }
}
