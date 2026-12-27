/* ABMATO — her ev basamağının Maarif Modeli matematik programındaki karşılığı: öğrenme çıktısı ve süreç bileşeni.
   Sıra, basamak sırasıdır (1. kod 1. basamak). İlkokul: '2.1.4.b' → MAT.2.1.4, b bileşeni. Okul öncesi: 'MAB.1.c@48-60' → çıktı, bileşen, yaş bandı.
   Kodlar, basamağın üç işi okunup programdaki öğrenme çıktısı ve süreç bileşeni metniyle karşılaştırılarak seçildi.
   Bağ ABMATO’nundur, MEB onayı değildir. scripts/yalniz-maarif-denetimi.mjs sayıyı, kodları ve bileşenleri her derlemede denetler. */
const LISTE = {
  sub:'MAB.4.c@36-48 MAB.1.c@36-48 MAB.1.b@36-48 MAB.1.c@36-48 MAB.1.c@48-60 MAB.1.c@48-60 MAB.1.c@60-72 1.1.2.a 1.1.2.b 1.1.2.b 2.1.2.a 2.2.4.b',
  count:'MAB.1.a@36-48 MAB.1.a@36-48 MAB.1.a@48-60 MAB.1.b@36-48 MAB.1.b@36-48 MAB.1.ç@48-60 MAB.1.ç@48-60 MAB.1.ç@60-72 MAB.1.b@60-72 MAB.1.d@60-72 1.1.5 1.1.5 1.2.2.b 2.1.4.b 1.2.2.b 2.1.2.a 3.1.1.c 1.1.2.b 2.1.4.a',
  comp:'MAB.4.c@36-48 MAB.4.d@48-60 MAB.4.c@36-48 MAB.1.d@48-60 MAB.4.d@48-60 MAB.4.d@48-60 MAB.4.d@48-60 1.1.4.a 1.1.7.b 1.1.4.a MAB.1.e@60-72 MAB.1.e@60-72 1.1.3 1.1.4.a 1.1.1.b MAB.1.e@60-72 2.1.6.b 2.1.3 2.1.3 3.1.8.b 3.1.3.a 3.1.8.b 2.1.6.a',
  add:'MAB.5.b@48-60 MAB.5.b@48-60 MAB.5.b@60-72 MAB.5.b@60-72 1.2.2.b 1.2.1.b 1.2.2.b 1.1.2.a 1.1.2.b 1.2.2.b 2.2.1.e 2.2.2.b',
  compose:'MAB.2.b@36-48 MAB.5.b@60-72 MAB.2.ç@60-72 MAB.5.c@48-60 1.2.4.a 1.2.2.b 1.1.2.b 1.2.2.b 2.2.1.g 2.1.2.b',
  multdiv:'MAB.5.c@60-72 MAB.5.c@48-60 MAB.5.c@60-72 2.2.4.a 2.2.5.b 2.2.4.b 2.2.5.b 3.2.4.b 2.2.4.a',
  frac:'MAB.4.d@48-60 2.1.7.a 2.1.7.b 3.1.10.b 3.1.11.a 3.1.11.b 3.1.11.b 4.1.6.b 4.1.11.a 2.1.7.b 2.1.7.b',
  pattern:'MAB.4.a@36-48 MAB.4.a@36-48 MAB.4.b@48-60 MAB.4.b@48-60 MAB.4.ç@60-72 1.1.6.b 1.2.2.b 1.2.3.a 1.2.3.b 2.2.4.b 3.1.7.c',
  shape2d:'MAB.4.c@36-48 MAB.3.c@48-60 MAB.9.a@36-48 MAB.3.c@48-60 MAB.9.a@48-60 MAB.9.d@48-60 MAB.10.a@60-72 MAB.10.a@48-60 1.3.3 MAB.10.a@48-60 3.3.2.ç 1.3.5.ç 4.3.5.a 1.3.5.a 1.3.2.ç 2.3.3.c 4.3.5.c 1.3.2.ç 1.3.5.c 4.3.2.b 3.3.2.b 4.3.7.b',
  comp2d:'MAB.10.b@36-48 MAB.2.b@36-48 MAB.2.c@48-60 MAB.2.a@60-72 MAB.2.b@60-72 2.3.3.b 1.3.4.a 2.3.3.a 2.3.3.b 2.3.3.c 2.3.3.a',
  disembed:'MAB.2.a@36-48 MAB.2.a@48-60 MAB.2.c@48-60 1.3.4.a 1.3.4.a',
  shape3d:'MAB.4.c@36-48 MAB.3.ç@60-72 2.3.1.ç 3.3.1.b 4.3.1.b 2.3.1.b 3.3.1.b',
  comp3d:'MAB.4.c@36-48 MAB.2.b@36-48 MAB.2.b@36-48 MAB.2.b@48-60 MAB.2.c@48-60 MAB.2.c@60-72 2.3.2.a 2.3.2.b 2.3.2.c',
  spviz:'MAB.3.a@48-60 MAB.3.c@48-60 MAB.3.c@48-60 2.3.4.b 2.3.4.b 1.3.1.a 2.3.4.b',
  sporient:'MAB.3.ç@48-60 MAB.3.ç@48-60 MAB.3.ç@48-60 MAB.3.d@60-72 MAB.7.b@60-72 MAB.3.d@60-72 MAB.9.e@60-72 1.3.1.b 1.3.1.b MAB.9.e@60-72',
  mlen:'MAB.4.c@36-48 MAB.4.d@48-60 MAB.4.d@48-60 MAB.4.d@48-60 MAB.4.d@48-60 1.1.8.a MAB.4.d@48-60 1.1.8.a 2.1.11.c 2.1.11.b 3.3.4.a 2.1.10.a',
  marea:'MAB.4.d@48-60 MAB.4.a@60-72 4.3.4.a 4.3.4.a 4.3.4.a 4.3.4.b 4.3.4.b 4.3.4.b',
  mvol:'MAB.4.c@36-48 MAB.4.c@36-48 MAB.4.d@48-60 2.3.5.c 2.3.5.a 2.2.4.a 2.3.2.b 2.2.4.b',
  mang:'MAB.4.c@36-48 MAB.10.a@60-72 4.3.7.a 4.3.6.b 4.3.7.c 4.3.7.b',
  classif:'MAB.4.c@36-48 MAB.11.c@48-60 MAB.11.c@48-60 MAB.11.c@48-60 MAB.11.ç@60-72 MAB.4.d@48-60 MAB.12.a@60-72 MAB.4.d@60-72 1.4.1.ç MAB.11.ç@60-72 2.4.1.e',
};
const coz = (x) => {
  const [a, yas] = x.split('@'), [, kod, harf] = a.match(yas ? /^(MAB\.\d+)\.([a-zçğ])$/ : /^(\d\.\d\.\d+)(?:\.([a-zçğ]))?$/);
  return { kod:yas ? kod : 'MAT.' + kod, harf:harf || null, yas:yas || null };
};
/** konu anahtarı → [{kod, harf, yas}], basamak sırasıyla. yas yalnız okul öncesinde bulunur; harf, bileşeni olmayan çıktılarda null’dır. */
export const BASAMAK_PROG = Object.fromEntries(Object.entries(LISTE).map(([k, s]) => [k, s.split(' ').map(coz)]));
