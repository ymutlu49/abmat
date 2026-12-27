/* ABMATO — “Çocuğum hangi basamakta?” konuları.
   Basamakların kendisi js/data/home-trajectory.js, Maarif Modeli’ndeki karşılıkları js/data/basamak-program.js içindedir; ekran açılınca inerler.
   Burada yalnız aile dilindeki adlar, tema sırası ve programdaki konudan basamak listesine geçiş vardır. */
import { TRAJ_PROG } from './activity-curriculum.js';

/** anahtar → [simge, aile dilindeki ad, kısa açıklama] */
export const BASAMAK = {
  count:['🔢', 'Sayma', 'Sayıları sırayla söyleme, tek tek sayma'],
  sub:['👀', 'Bir bakışta kaç?', 'Az sayıda nesneyi saymadan söyleme'],
  comp:['⚖️', 'Hangisi çok?', 'Karşılaştırma, sıralama, tahmin'],
  compose:['🧩', 'Parça ve bütün', 'Bir sayının içindeki sayılar'],
  add:['➕', 'Toplama ve çıkarma', 'Eklemeyi fark etmekten iki basamaklı sayılara'],
  multdiv:['✖️', 'Çarpma ve bölme', 'Paylaştırmadan çarpmaya'],
  frac:['🍕', 'Kesirler', 'Yarımdan eş dilimleri toplamaya'],
  pattern:['🔁', 'Örüntü ve eşitlik', 'Yinelenen diziler, “iki yan aynı”'],
  shape2d:['🔺', 'Şekiller', 'Kare, üçgen, daire ve özellikleri'],
  comp2d:['🧱', 'Şekilleri birleştirme', 'Parçalardan yeni şekiller'],
  disembed:['🔍', 'Gizli şekli bulma', 'Karışık resimde bir şekli seçme'],
  shape3d:['📦', 'Kutu, top, silindir', 'Cisimleri tanıma'],
  comp3d:['🏗️', 'Bloklarla yapı', 'Dizme, kule, köprü'],
  spviz:['🔄', 'Kaydırma, çevirme, döndürme', 'Bir şeklin nasıl duracağını düşünme'],
  sporient:['🧭', 'Yön ve harita', 'Yer sözcükleri, yol, basit harita'],
  mlen:['📏', 'Uzunluk', 'Boy karşılaştırma ve ölçme'],
  marea:['🟩', 'Ne kadar yer kaplıyor?', 'Yüzeyi kaplama, alan'],
  mvol:['🥤', 'Ne kadar alıyor?', 'Sıvı ve kutu ile hacim'],
  mang:['📐', 'Köşe ve açı', 'Açılma, dönme, dik açı'],
  classif:['🗂️', 'Ayırma ve sayıp gösterme', 'Gruplama, çetele, grafik'],
};
/** Konuların Maarif Modeli matematik programındaki teması (1–4. sınıfta ortak dört tema). */
export const BASAMAK_TEMA = [
  ['1', ['count', 'sub', 'comp', 'frac', 'mlen']],
  ['2', ['add', 'compose', 'multdiv', 'pattern']],
  ['3', ['shape2d', 'shape3d', 'comp2d', 'comp3d', 'disembed', 'spviz', 'sporient', 'marea', 'mvol', 'mang']],
  ['4', ['classif']],
];
const OO_KONU = { 'MAB.1':'count', 'MAB.2':'comp2d', 'MAB.3':'shape3d', 'MAB.4':'comp', 'MAB.5':'add', 'MAB.6':'add', 'MAB.7':'add', 'MAB.8':'add', 'MAB.9':'shape2d', 'MAB.10':'shape2d', 'MAB.11':'classif', 'MAB.12':'classif', 'MAB.13':'classif' };
/* Bir öğrenme çıktısı iki listede de geçiyorsa önce gelen seçilir */
const ONCE = ['sub', 'frac', 'multdiv', 'pattern', 'comp', 'count', 'compose', 'add', 'shape3d', 'comp3d', 'shape2d', 'comp2d', 'spviz', 'sporient', 'mlen', 'marea', 'mvol', 'mang', 'classif', 'disembed'];
const kodlar = (k) => TRAJ_PROG[k].il.split(' ').filter(Boolean);
/** Öğrenme çıktısının basamak listesi (anahtar) ya da undefined. */
export const basamakKonusu = (kod) => OO_KONU[kod] || ONCE.find((k) => kodlar(k).includes(kod.replace('MAT.', '')));
/** Bir sınıfta geçen konular. s: 'oo' | '1'–'4' */
export const basamakSinif = (s) => Object.keys(BASAMAK).filter((k) => s === 'oo' ? TRAJ_PROG[k].oo : kodlar(k).some((x) => x[0] === s));
/** Konunun, o sınıftaki öğrenme çıktıları: [{kod, yas}] */
export const basamakOyun = (k, s) => s === 'oo' ? [] : kodlar(k).filter((x) => x[0] === s).map((x) => 'MAT.' + x);

/* Bir işin metninden güvenlik satırı. Küçük parça, su, ip ve kesme geçen işlerde uygulamada ve sitede aynı satır görünür. */
const AYRIK = /büyük kapa(k|ğ)\S*|kapaklı\S*|dolap kapa\S*|kitap kapa\S*|kapağı(nı)? (kapa|aç)\S*|para üstü|banyo karo\S*/g, SON = '([^a-zçğıöşü]|$)', BAS = '(^|[^a-zçğıöşü])';
const TEHLIKE = [
  [new RegExp(`düğme|fasulye|makarna|boncuk|nohut|mercimek|pirinç|misket|domino|ataç|ataca|leblebi|çakıl|raptiye|kapak|kapağ|${BAS}zar|mandal(?!ina)|pul(u|lar|la)?${SON}|şeker(?! çiz)|para(yı|lar|ları)?${SON}`), 'Küçük parçalar, üç yaşından küçük çocuğun boğazına kaçabilir. Yanında olun, bitince kaldırın.'],
  [new RegExp(`${BAS}su(yu|yla|ya|yun)?${SON}|banyo|leğen|sürahi`), 'Su varken yanından ayrılmayın; bitince kabı boşaltın.'],
  [new RegExp(`${BAS}ip(i|le|e|ler|leri|lerle)?${SON}|kurdele`), 'İpi boynuna dolamasın; bitince kaldırın.'],
  [/makas|kessin|raptiye|bıçak/, 'Kesme ve delme işinde yanında olun.'],
];
/** x: {t, adim, soyle} → 'cümle cümle' ya da '' */
export const basamakDikkat = (x) => { const s = [x.t, ...x.adim, x.soyle].join(' ').toLocaleLowerCase('tr').replace(AYRIK, ' '); return TEHLIKE.filter(([r]) => r.test(s)).map(([, n]) => n).join(' '); };

/* Toplama basamakları çoğunlukla ekleme üzerinden anlatılır; aynı basamağın çıkarma hâli burada durur (ABMATO’nun eki, sırayla 1–12). */
export const CIKARMA = [
  'Üç bisküviden ikisini alın. “Şimdi az mı kaldı, çok mu?” deyin.',
  'Avucunuzda 3 kapak gösterin, kapatın, 1’ini çıkarın. Çocuk kalan kadarını önüne koysun.',
  '“3 zeytin vardı, 1’ini yedin. Kaç kaldı?”',
  '6 kapak sayın, 2’sini kenara alın. Çocuk kalanları sayıp söylesin.',
  '“8 kapağım var. 5’i kalsın istiyorum. Kaçını almalıyım?”',
  '“7 cevizimiz vardı, 4’ü kaldı. Kaçını yedik?”',
  '“9’dan 2 geri say: sekiz, yedi.” Fark küçükse ileri de sayılır: 9 − 7 için “sekiz, dokuz”.',
  '10 kapaktan 6’sını gösterin, kalanını kâseyle örtün. “Altında kaç var?”',
  'Bir elin 5, öbür elin 3 parmağı açık: 8. 5’i kapatın. “Kaç kaldı?”',
  '“10 − 5 = 5. Öyleyse 11 − 5 kaç?” Biri biliniyorsa öbürü ondan bulunur.',
  '“12 liram vardı, 5 lira harcadım, sonra 3 lira buldum. Kaç liram var?”',
  '43 − 18: 3 birlikten 8 birlik alınmıyor. Bir onluğu bozun; 13 birlik olur.',
];
/* Örneksiz okununca anlaşılmayan satırların örneği */
export const ORNEK = { add:{ 9:'8’e bakıp içindeki 5’i görür.', 10:'5 + 5 = 10 ise 5 + 6 = 11 der.', 12:'36 + 27 gibi.' } };
