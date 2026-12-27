/* ABMATO — Hikâye problemleri: sorulan şeyin yerine göre türler, sınıflara dağılım ve üreteçler.
   Aynı hikâyede sonuç, değişen ya da başlangıç sorulabilir; karşılaştırmada fark, çok ya da az olan aranır.
   Sayı ve işlem sınırları Maarif Modeli programından (1.2.1, 2.2.1, 2.2.4, 3.2.6, 4.2.7):
     1. sınıf 20 içinde, onluk bozmadan · 2. sınıf toplam en çok 100, en çok iki işlem ·
     3. sınıf toplama–çıkarmada üç, çarpma–bölmede iki · 4. sınıf çarpma–bölmede üç işlem.
   Türlere ayırma ve sınıflara dağıtma ABMATO’nundur. Denetim: scripts/oyun-denetimi.mjs */
import { r, bir, al, bs, isim, S, C, A, N, Yap } from './oyun-cekirdek.js';
import { V } from './oyun-gorsel.js';

/** Aileye görünen öbekler: { ad, ikon, ornek, soz (yetişkine), siz (evde kurulacak hikâye), etk (ekransız etkinlikler), tur } */
export const OBEK = {
  cogal:{ ad:'Çoğalıyor', ikon:'➕', ornek:'8 vardı, şimdi 13 oldu. Kaç geldi?', soz:'Her zaman sonuç sorulmaz. Bazen gelen, bazen başta olan aranır. Hikâyeyi geri sarmak işe yarar.', siz:'Tabağa birkaç zeytin koyun. Gözünü kapatsın, ekleyin. “Kaç tane geldi?”', etk:['w02', 'w04', 'v03', 'w05', 'w08'], tur:['ek-son', 'ek-gel', 'ek-bas'] },
  azal:{ ad:'Azalıyor', ikon:'➖', ornek:'4 tanesi gitti, 6 kaldı. Başta kaç vardı?', soz:'“Gitti” sözü her zaman çıkarma demek değildir. Baştaki sayı aranıyorsa gidenle kalan toplanır.', siz:'“Çantamdan 3 mandal aldım, 5 tane kaldı. Başta kaç vardı?” gibi bir soru sorun.', etk:['w01', 'w04', 'u32', 'v03', 'w05', 'w08'], tur:['az-son', 'az-git', 'az-bas'] },
  parca:{ ad:'Parça ve bütün', ikon:'🧩', ornek:'12 çiçeğin 5 tanesi kırmızı. Kalanı kaç?', soz:'Hikâyede kimse gelip gitmez. “Bütün hangisi, parçalar hangisi?” diye sorun.', siz:'Çorap çekmecesinde hepsini ve beyazları sayın. Ötekiler kaç?', etk:['w01', 'w02', 'w05', 'v16'], tur:['but', 'par'] },
  kiyas:{ ad:'Kim daha çok?', ikon:'⚖️', ornek:'Ali 9, Ece 6 ceviz topladı. Fark kaç?', soz:'“Fazla” sözünü görünce hemen toplamasın. İki sırayı yan yana dizip artana baksın.', siz:'İki kişinin adımını, boyunu ya da kitap sayfasını yan yana koyun.', etk:['w03', 'v01', 'w05', 'w08'], tur:['fark', 'esit', 'cok', 'az', 'ters'] },
  grup:{ ad:'Eş gruplar', ikon:'🍽️', ornek:'4 tabakta beşer kurabiye var. Hepsi kaç?', soz:'Paylaştırmada bir kişiye düşen, gruplamada kaç grup olduğu aranır. İkisi de bölmedir.', siz:'Sofraya eşit tabaklar kurun: zeytin, kurabiye, erik.', etk:['w07', 'p02', 'u09', 'v18', 'v19'], tur:['grup', 'pay', 'olc', 'kalan'] },
  kat:{ ad:'Kaç katı?', ikon:'🗼', ornek:'Ece 6 ceviz topladı, Ali 3 katını. Ali kaç?', soz:'“3 fazlası” ile “3 katı” karışır. İkisini de blokla kurup yan yana koyun.', siz:'Bir kaşık un ile üç katını yan yana dökün.', etk:['w06', 'w05', 'v16'], tur:['kat', 'katbir', 'katkac'] },
  adim:{ ad:'Birkaç adımlı', ikon:'👣', ornek:'Aldıklarımın tutarı kaç, para üstü ne kadar?', soz:'“Önce neyi bulmamız gerek?” diye sorun. Cevabı söylemeyin, ilk adımı o bulsun.', siz:'Alışveriş fişini verin: “100 lira verdik, ne kadar geri almalıydık?”', etk:['w08', 'u08', 'q07', 'u07'], tur:['artgit', 'ikisi', 'uctopla', 'carpcik', 'toplabol', 'paraustu', 'uc'] },
};
/** Öbek olmayan iki alıştırma: her türden hikâye; aynı iki sayıyla kurulmuş iki hikâye */
const OZEL = {
  karisik:{ ad:'Karışık', ikon:'🔀', ornek:'Her türden bir hikâye', soz:'Türler karışınca önce ne olduğunu anlamak gerekir. Biraz zor gelmesi olağan.', siz:'Bugün evde olan bir şeyi soruya çevirin. Sırayla sorun.' },
  ikiz:{ ad:'Aynı sayılar, iki hikâye', ikon:'👯', ornek:'İkisinde de 45 ile 18 var. Hangisi toplanır?', soz:'Hangi işlemin yapılacağını sayılar değil, hikâyede olan belirler. “Fazla” ya da “geldi” sözü tek başına yetmez; “Ne aranıyor?” diye sorun.', siz:'Aynı iki sayıyla iki soru kurun. Biri toplansın, öbürü çıkarılsın.' },
};
export const obekBilgi = (o) => OBEK[o] || OZEL[o] || OZEL.karisik;
/** “İki hikâye” 2. sınıftan başlar: 1. sınıfta iki metni birden akılda tutmak ağır gelir. */
export const ozelVar = (o, g) => o === 'karisik' || (o === 'ikiz' && g > 1);
/** Sınıfta çalışılan türler */
export const SINIF_TUR = {
  1:['ek-son', 'az-son', 'but', 'ek-gel', 'az-git', 'par', 'fark', 'esit'],
  2:['ek-son', 'ek-gel', 'ek-bas', 'az-son', 'az-git', 'az-bas', 'but', 'par', 'fark', 'esit', 'cok', 'az', 'grup', 'pay', 'olc', 'artgit', 'ikisi'],
  3:['ek-gel', 'ek-bas', 'az-git', 'az-bas', 'but', 'par', 'fark', 'cok', 'az', 'ters', 'grup', 'pay', 'olc', 'kalan', 'kat', 'artgit', 'ikisi', 'uctopla', 'carpcik', 'toplabol', 'paraustu'],
  4:['ek-gel', 'ek-bas', 'az-git', 'az-bas', 'par', 'fark', 'cok', 'az', 'ters', 'grup', 'pay', 'olc', 'kalan', 'kat', 'katbir', 'katkac', 'artgit', 'ikisi', 'uctopla', 'carpcik', 'toplabol', 'paraustu', 'uc'],
};
const CARPMALI = ['grup', 'pay', 'olc', 'kalan', 'kat', 'katbir', 'katkac'], COK_ADIM = OBEK.adim.tur;
export const obekTur = (o, g) => OBEK[o].tur.filter((t) => SINIF_TUR[g].includes(t));

/* ————— Adlar ve bağlamlar ————— */
const EK = { Elif:['’in', '’ten'], Can:['’ın', '’dan'], Zeynep:['’in', '’ten'], Baran:['’ın', '’dan'], Defne:['’nin', '’den'], Mert:['’in', '’ten'], Rojin:['’in', '’den'], Ali:['’nin', '’den'], Ece:['’nin', '’den'], Umut:['’un', '’tan'] };
const nin = (a) => a + EK[a][0], den = (a) => a + EK[a][1];
/** Yanlış seçeneklerde de eksi sonuç çıkmasın */
const cik = (a, b) => `${bs(Math.max(a, b))} − ${bs(Math.min(a, b))}`;
const kucuk = (s) => s.toLocaleLowerCase('tr');

/** Bir yerdeki miktar gelir, gider: bas (sayısı söylenmeyen başlangıç); gel ve git: [belirli, belirsiz, soru, ad hâli] */
const elle = (e, y, n, cok) => () => { const a = isim(); return { e, y, n, bas:`${y} ${cok} vardı.`,
  gel:[(b) => `${a} ${b} ${n} daha koydu.`, `${a} biraz daha ${n} koydu.`, `${a} kaç ${n} koydu?`, `${nin(a)} kaç ${n} koyduğu`],
  git:[(b) => `${a} ${b} ${n} aldı.`, `${a} bir kısmını aldı.`, `${a} kaç ${n} aldı?`, `${nin(a)} kaç ${n} aldığı`] }; };
const tasit = (e, y, d) => () => ({ e, y, n:'yolcu', fiil:['bindi', 'indi'], bas:`${y} yolcular vardı.`,
  gel:[(b) => `${d} ${b} yolcu bindi.`, `${d} yeni yolcular bindi.`, 'Kaç yolcu bindi?', 'Kaç yolcu bindiği'],
  git:[(b) => `${d} ${b} yolcu indi.`, `${d} yolcuların bir kısmı indi.`, 'Kaç yolcu indi?', 'Kaç yolcu indiği'] });
const kumbara = () => { const a = isim(); return { e:'🐷', y:'Kumbarada', n:'lira', bas:'Kumbarada biraz para vardı.',
  gel:[(b) => `${a} ${b} lira daha attı.`, `${a} biraz daha para attı.`, `${a} kaç lira attı?`, `${nin(a)} kaç lira attığı`],
  git:[(b) => `${a} ${b} lira harcadı.`, `${a} bir kısmını harcadı.`, `${a} kaç lira harcadı?`, `${nin(a)} kaç lira harcadığı`] }; };
const kitaplik = () => ({ e:'📚', y:'Kütüphanede', n:'kitap', bas:'Kütüphanede kitaplar vardı.',
  gel:[(b) => `Kütüphaneye ${b} kitap bağışlandı.`, 'Kütüphaneye yeni kitaplar bağışlandı.', 'Kaç kitap bağışlandı?', 'Kaç kitap bağışlandığı'],
  git:[(b) => `Okullara ${b} kitap gönderildi.`, 'Bir kısmı okullara gönderildi.', 'Kaç kitap gönderildi?', 'Kaç kitap gönderildiği'] });
const fidanlik = () => ({ e:'🌱', y:'Fidanlıkta', n:'fidan', bas:'Fidanlıkta fidanlar vardı.',
  gel:[(b) => `Kamyon ${b} fidan daha getirdi.`, 'Kamyon yeni fidanlar getirdi.', 'Kamyon kaç fidan getirdi?', 'Kamyonun kaç fidan getirdiği'],
  git:[(b) => `Ormana ${b} fidan dikildi.`, 'Bir kısmı ormana dikildi.', 'Ormana kaç fidan dikildi?', 'Ormana kaç fidan dikildiği'] });
const suDepo = () => ({ e:'🚰', y:'Su deposunda', n:'litre su', bas:'Su deposunda biraz su vardı.',
  gel:[(b) => `Depoya ${b} litre su daha eklendi.`, 'Depoya biraz daha su eklendi.', 'Kaç litre su eklendi?', 'Kaç litre su eklendiği'],
  git:[(b) => `Bahçe için ${b} litre su kullanıldı.`, 'Bir kısmıyla bahçe sulandı.', 'Kaç litre su kullanıldı?', 'Kaç litre su kullanıldığı'] });
const CEVIZ = elle('🌰', 'Sepette', 'ceviz', 'cevizler'), KALEM = elle('✏️', 'Kutuda', 'kalem', 'kalemler');
const YERLER = {
  1:[CEVIZ, KALEM, elle('🍊', 'Torbada', 'mandalina', 'mandalinalar'), tasit('🚌', 'Otobüste', 'Durakta')],
  2:[CEVIZ, KALEM, elle('🧱', 'Torbada', 'blok', 'bloklar'), tasit('⛴️', 'Vapurda', 'İskelede'), kumbara],
  3:[tasit('🚆', 'Trende', 'İstasyonda'), kumbara, kitaplik, fidanlik], 4:[kitaplik, fidanlik, suDepo],
};
/** Kimsenin gelip gitmediği iki parça: [e, yer, ad, parça adı, 1, 2] */
const PARCA = {
  1:[['💐', 'Vazoda', 'çiçek', 'çiçek', 'kırmızı', 'sarı'], ['🍪', 'Tepside', 'kurabiye', 'kurabiye', 'yuvarlak', 'kare'], ['🎈', 'Odada', 'balon', 'balon', 'mavi', 'yeşil'], ['🚗', 'Otoparkta', 'araba', 'araba', 'beyaz', 'siyah']],
  3:[['🏫', 'Okulda', 'öğrenci', 'öğrenci', 'kız', 'erkek'], ['📚', 'Kütüphanede', 'kitap', 'kitap', 'Türkçe', 'İngilizce'], ['🌳', 'Bahçede', 'ağaç', 'ağacı', 'elma', 'armut']],
};
PARCA[2] = PARCA[1]; PARCA[4] = PARCA[3].slice(1);
/** Kişilerin karşılaştırılan işi: [e, ad, yaptı, çokluğu, çokluğunun, yaptığı] */
const IS = {
  1:[['🌰', 'ceviz', 'topladı', 'cevizleri', 'cevizlerinin', 'topladığı'], ['🍂', 'yaprak', 'topladı', 'yaprakları', 'yapraklarının', 'topladığı'], ['🍓', 'çilek', 'yedi', 'çilekleri', 'çileklerinin', 'yediği']],
  2:[['🌰', 'ceviz', 'topladı', 'cevizleri', 'cevizlerinin', 'topladığı'], ['📖', 'sayfa', 'okudu', 'okuduğu sayfa', 'okuduğu sayfanın', 'okuduğu'], ['🪙', 'lira', 'biriktirdi', 'parası', 'parasının', 'biriktirdiği']],
  3:[['📖', 'sayfa', 'okudu', 'okuduğu sayfa', 'okuduğu sayfanın', 'okuduğu'], ['🪙', 'lira', 'biriktirdi', 'parası', 'parasının', 'biriktirdiği'], ['👣', 'adım', 'attı', 'attığı adım', 'attığı adımın', 'attığı']],
  4:[['🪙', 'lira', 'biriktirdi', 'parası', 'parasının', 'biriktirdiği'], ['👣', 'adım', 'attı', 'attığı adım', 'attığı adımın', 'attığı'], ['🚲', 'metre', 'pedal çevirdi', 'yolu', 'yolunun', 'pedal çevirdiği']],
};
/** Ölçülen iki şey: [e, birim, çok, az, [ad, -den], [ad, -den]] */
const OLCU = {
  2:[['🧵', 'santimetre', 'uzun', 'kısa', ['Kırmızı ip', 'kırmızı ipten'], ['Mavi ip', 'mavi ipten']], ['🌷', 'santimetre', 'uzun', 'kısa', ['Gül', 'gülden'], ['Lale', 'laleden']], ['⏰', 'dakika', 'uzun', 'kısa', ['Çizgi film', 'çizgi filmden'], ['Belgesel', 'belgeselden']]],
  3:[['🍎', 'gram', 'ağır', 'hafif', ['Portakal', 'portakaldan'], ['Elma', 'elmadan']], ['🎢', 'metre', 'uzun', 'kısa', ['Kırmızı parkur', 'kırmızı parkurdan'], ['Mavi parkur', 'mavi parkurdan']]],
  4:[['⛰️', 'metre', 'yüksek', 'alçak', ['Boz Tepe', 'Boz Tepe’den'], ['Kuş Tepesi', 'Kuş Tepesi’nden']], ['📦', 'gram', 'ağır', 'hafif', ['Büyük paket', 'büyük paketten'], ['Küçük paket', 'küçük paketten']]],
};
/** Eş gruplar: [e, kap, kapta, kaba, ad] */
const KAP = {
  2:[['🍪', 'tabak', 'tabakta', 'tabağa', 'kurabiye'], ['🍎', 'sepet', 'sepette', 'sepete', 'elma'], ['✏️', 'kutu', 'kutuda', 'kutuya', 'kalem']],
  4:[['📚', 'raf', 'rafta', 'rafa', 'kitap'], ['✏️', 'koli', 'kolide', 'koliye', 'kalem'], ['🪑', 'salon', 'salonda', 'salona', 'sandalye']],
};
KAP[3] = [...KAP[2], ['🪑', 'sıra', 'sırada', 'sıraya', 'sandalye'], ['📚', 'raf', 'rafta', 'rafa', 'kitap']];

/* ————— Sayılar ————— */
/** Toplama–çıkarma için iki parça. kucukBil: çıkarılacak sayı 1. sınıfta tek basamaklı kalsın. */
const iki = (g, kucukBil) => { let x; do x = ikiSay(g, kucukBil); while(x[0] === x[1]); return x; };
const ikiSay = (g, kucukBil) => {
  if(g === 1){ if(kucukBil){ const a = r(2, 6); return [a, r(2, Math.min(7, 10 - a))]; } let a, b; do { a = r(3, 15); b = r(2, 5); } while(a % 10 + b > 9); return [a, b]; }
  if(g === 2){ const a = r(12, 60); return [a, r(11, Math.min(39, 99 - a))]; }
  return g === 3 ? [r(120, 480), r(105, 450)] : [r(1050, 5400), r(1050, 4200)];
};
/** Karşılaştırma: [çok, az, fark] */
const cokAz = (g, kiloluk) => { let x; do x = cokAzSay(g, kiloluk); while(x[1] === x[2]); return x; }; // az olan ile fark eşit olmasın
const cokAzSay = (g, kiloluk) => { if(g === 1){ const y = r(2, 6), d = r(2, 4); return [y + d, y, d]; } if(g === 2){ const y = r(12, 40), d = r(6, 35); return [y + d, y, d]; } if(g === 3 || kiloluk){ const y = r(110, 380), d = r(25, 190); return [y + d, y, d]; } const y = r(1100, 4200), d = r(120, 2400); return [y + d, y, d]; };
/** Çarpma–bölme: [kaç grup, her grupta] */
const grupSay = (g, bol) => g === 2 ? (bol ? bir([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [3, 5], [4, 2], [4, 3], [4, 4], [4, 5], [5, 2], [5, 3], [5, 4], [2, 6], [2, 8], [3, 6]]) : [r(2, 5), r(2, 10)]) : g === 3 ? [r(3, 9), r(3, 9)] : [r(3, 8), r(12, 85)];

/* ————— Düşünceler: b bileşeninde seçenek, ipucunda “neye bakmalı” ————— */
const DUS = {
  hepsi:['+', 'İki miktar belli, hepsi aranıyor: toplama'], kalan:['−', 'Bütün belli, bir kısmı gidiyor: çıkarma'], eksik:['−', 'Bütün ve bir parça belli, öbür parça aranıyor: çıkarma'],
  geri:['+', 'Giden ve kalan belli, baştaki aranıyor: toplama'], fark:['−', 'İki miktar belli, aradaki fark aranıyor: çıkarma'], coku:['+', 'Az olan ve fark belli, çok olan aranıyor: toplama'], azi:['−', 'Çok olan ve fark belli, az olan aranıyor: çıkarma'],
  grup:['×', 'Eş gruplar birleşiyor: çarpma'], pay:['÷', 'Hepsi eşit paylaştırılıyor: bölme'], olc:['÷', 'Hepsi eş gruplara ayrılıyor: bölme'], kat:['×', 'Bir miktarın birkaç katı aranıyor: çarpma'], katbir:['÷', 'Kat belli, bir kat aranıyor: bölme'], katkac:['÷', 'Kaç katı olduğu aranıyor: bölme'],
  artgit:['+−', 'Önce geleni ekleme, sonra gideni çıkarma'], ikisi:['++', 'Önce çok olanı bulma, sonra ikisini toplama'], uctopla:['−−', 'Satılanların hepsini baştaki miktardan çıkarma'], carpcik:['×−', 'Önce eş grupları bulmak için çarpma, sonra çıkarma'], toplabol:['+÷', 'Önce hepsini toplama, sonra eşit paylaştırma'], paraustu:['×−', 'Önce tutarı bulmak için çarpma, sonra verilen paradan çıkarma'], uc:['×+', 'İki tutarı ayrı ayrı çarparak bulma, sonra toplama'],
};
const BAK = {
  hepsi:'İki parça da belli. İkisi birleşince ne olur?', kalan:'Baştaki miktardan gideni ayır. Geriye ne kaldı?', eksik:'Hepsinin kaç olduğu belli. Aradığın, hepsinin içinde bir parça.', geri:'Hikâyeyi geri sar: gidenler geri gelse kaç olur?', fark:'İkisini yan yana diz. Eşleşmeyenler kaç tane?', coku:'Kim daha çok? Aradığın sayı büyük mü olmalı, küçük mü?', azi:'Kim daha az? Aradığın sayı büyük mü olmalı, küçük mü?',
  grup:'Kaç grup var? Her birinde kaç tane var?', pay:'Hepsini eşit bölüştür. Birine kaç düşer?', olc:'Hepsinin içinden kaç grup çıkar?', kat:'Aynı miktarı üst üste koyduğunu düşün. Kaç kez?', katbir:'Çok olanı eş parçalara ayır. Bir parça kaç?', katkac:'Az olan, çok olanın içine kaç kez sığar?', artan:'Önce böl. Sonra artanı düşün: soru ne istiyor?',
  artgit:'Hikâyeyi sırayla izle: önce ne oldu, sonra ne oldu?', ikisi:'Önce çok olanı bul. Soru ikisini birlikte istiyor.', uctopla:'Hepsini birden çıkarabilir ya da sırayla gidebilirsin.', carpcik:'Önce hepsinin kaç tane olduğunu bul.', toplabol:'Paylaşmadan önce hepsi kaç taneydi?', paraustu:'Önce ne kadar tuttuğunu bul.', uc:'İki tutarı ayrı ayrı bul, sonra birleştir.',
};

/* ————— Üreteçler ————— */
const kur = (x) => ({ yan:[], ...x, m:x.m.trim(), dusun:DUS[x.d][1], op:DUS[x.d][0], bak:BAK[x.b || x.d] });
const buyult = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
const parca = (b, p, q, x) => ({ tur:'parca', b, p, q, x });
/** Yer hikâyeleri: başta a, gelen/giden b */
const yerli = (t) => (g, sayi) => {
  const k = bir(YERLER[g])(), art = t[0] === 'e', bil = t.slice(3), y = kucuk(k.y), [f, fb, fs, fi] = art ? k.gel : k.git, n = k.n;
  let [a, b] = sayi || iki(g, bil !== 'son'); const T = a + b; // art: a + b = T; azalma: T − b = a
  const [x, z] = art ? [a, T] : [T, a];
  const bas = `${k.y} ${bs(x)} ${n} vardı.`, son = `Şimdi ${y} ${bs(z)} ${n} var.`, basB = k.bas, X = bs(x), B = bs(b), Z = bs(z);
  const O = { tur:t, e:k.e, birim:n };
  if(bil === 'son') return kur({ ...O, m:`${bas} ${f(B)} Şimdi ${y} kaç ${n} var?`, ver:[`Başta ${X} ${n}`, `${B} ${n} ${art ? 'geldi' : 'gitti'}`], ist:`Şimdi kaç ${n} olduğu`, s:z, d:art ? 'hepsi' : 'kalan', isl:`${X} ${art ? '+' : '−'} ${B}`, yan:[art ? cik(x, b) : `${X} + ${B}`, `${B} + ${B}`], serit:art ? parca(z, a, b, 'b') : parca(x, a, b, 'p'), oz:art ? 'Bir miktar vardı, üstüne geldi. Hepsini arıyoruz.' : 'Bir miktar vardı, bir kısmı gitti. Kalanı arıyoruz.', yanlis:art ? Math.abs(x - b) : x + b, duzelt:art ? 'Üstüne gelmiş; toplamalı' : 'Bir kısmı gitmiş; çıkarmalı' });
  if(bil === 'gel' || bil === 'git') return kur({ ...O, m:`${bas} ${fb} ${son} ${fs}`, ver:[`Başta ${X} ${n}`, `Şimdi ${Z} ${n}`], ist:fi, s:b, d:'eksik', isl:art ? `${Z} − ${X}` : `${X} − ${Z}`, yan:[`${X} + ${Z}`, `${Z} + ${Z}`], serit:parca(T, a, b, 'q'), oz:art ? 'Bir miktar vardı, çoğaldı. Ne kadar geldiğini arıyoruz.' : 'Bir miktar vardı, azaldı. Ne kadar gittiğini arıyoruz.', yanlis:x + z, duzelt:art ? 'Şimdiki sayı hepsi demek; başta olanı ondan çıkarmalı' : 'Baştaki sayı hepsi demek; kalanı ondan çıkarmalı' });
  return kur({ ...O, m:`${basB} ${f(B)} ${son} Başta kaç ${n} vardı?`, ver:[`${B} ${n} ${art ? 'geldi' : 'gitti'}`, `Şimdi ${Z} ${n}`], ist:`Başta kaç ${n} olduğu`, s:x, d:art ? 'eksik' : 'geri', isl:art ? `${Z} − ${B}` : `${Z} + ${B}`, yan:[art ? `${Z} + ${B}` : cik(z, b), `${B} + ${B}`], serit:parca(T, a, b, art ? 'p' : 'b'), oz:art ? 'Üstüne gelince bu kadar olmuş. Baştaki miktarı arıyoruz.' : 'Bir kısmı gidince bu kadar kalmış. Baştaki miktarı arıyoruz.', yanlis:art ? z + b : Math.abs(z - b), duzelt:art ? 'Geleni geri almalı; şimdiki sayıdan çıkarmalı' : 'Gideni geri koymalı; kalanla toplamalı' });
};
/** “Kaç tane daha …rsa eşit olur?” sorusunun fiili */
const SA = { 'topladı':'toplarsa', yedi:'yerse', okudu:'okursa', biriktirdi:'biriktirirse' };
/** Karşılaştırma: kişiler ya da ölçülen iki şey */
const kiyas = (t) => (g, sayi) => {
  const nesneli = t !== 'esit' && !sayi && g > 1 && Math.random() < .4, w = bir((nesneli ? OLCU : IS)[g]), gr = nesneli && w[1] === 'gram', [x, y, f] = (sayi || cokAz(g, gr)), X = bs(x), Y = bs(y), F = bs(f);
  const ters = t === 'ters' && Math.random() < .5; // ters-eksik: “… eksik” der ama aranan büyüktür
  const p = nesneli ? (() => { const [e, b, u, k, P, Q] = w; return { e, b, P:P[0], Q:Q[0], Pd:P[1], Qd:Q[1], c:(A_, s) => `${A_} ${s} ${b}.`, fz:(A_, Bd, s) => `${A_}, ${Bd} ${s} ${b} ${u}.`, ek:(A_, Bd, s) => `${A_}, ${Bd} ${s} ${b} ${k}.`, sf:`${P[0]}, ${Q[1]} kaç ${b} ${u}?`, se:`${Q[0]}, ${P[1]} kaç ${b} ${k}?`, kac:(A_) => `${A_} kaç ${b}?`, ist:(A_) => `${buyult(A_)} kaç ${b}` }; })()
    : (() => { const [e, n, v, , , di] = w, [a, b] = al(Object.keys(EK), 2); return { e, b:n, P:a, Q:b, Pd:den(a), Qd:den(b), c:(A_, s) => `${A_} ${s} ${n} ${v}.`, fz:(A_, Bd, s) => `${A_}, ${Bd} ${s} ${n} fazla ${v}.`, ek:(A_, Bd, s) => `${A_}, ${Bd} ${s} ${n} eksik ${v}.`, sf:`${a}, ${den(b)} kaç ${n} fazla ${v}?`, se:`${b}, ${den(a)} kaç ${n} eksik ${v}?`, kac:(A_) => `${A_} kaç ${n} ${v}?`, ist:(A_) => `${nin(A_)} kaç ${n} ${di}` }; })();
  const O = { tur:t, e:p.e, birim:p.b }, sr = (s) => ({ tur:'kiyas', X:[p.P, x], Y:[p.Q, y], f, x:s });
  if(t === 'fark'){ const e = g > 1 && Math.random() < .4, kar_ = Math.random() < .5; return kur({ ...O, m:`${kar_ ? `${p.c(p.P, X)} ${p.c(p.Q, Y)}` : `${p.c(p.Q, Y)} ${p.c(p.P, X)}`} ${e ? p.se : p.sf}`, ver:[`${p.P}: ${X} ${p.b}`, `${p.Q}: ${Y} ${p.b}`], ist:'Aradaki fark', s:f, d:'fark', isl:`${X} − ${Y}`, yan:[`${X} + ${Y}`, `${Y} + ${Y}`], serit:sr('f'), oz:'İki miktar var. Birinin öbüründen ne kadar çok olduğunu arıyoruz.', yanlis:x + y, duzelt:'Hepsi sorulmuyor; aradaki farkı bulmalı' }); }
  if(t === 'esit') return kur({ ...O, m:`${p.c(p.P, X)} ${p.c(p.Q, Y)} ${p.Q} kaç ${p.b} daha ${SA[w[2]]} ikisi eşit olur?`, ver:[`${p.P}: ${X} ${p.b}`, `${p.Q}: ${Y} ${p.b}`], ist:'Eşit olmak için eksik kalan', s:f, d:'fark', isl:`${X} − ${Y}`, yan:[`${X} + ${Y}`, `${Y} + ${Y}`], serit:sr('f'), oz:'Birinde çok, birinde az var. Az olanın ne kadar artması gerektiğini arıyoruz.', yanlis:x + y, duzelt:'“Daha” sözü toplama demek değil; aradaki eksiği bulmalı' });
  const buyukAra = { ara:p.P, s:x, d:'coku', isl:`${Y} + ${F}`, yan:[cik(y, f), `${F} + ${F}`], serit:sr('x'), yanlis:Math.abs(y - f) }, kucukAra = { ara:p.Q, s:y, d:'azi', isl:`${X} − ${F}`, yan:[`${X} + ${F}`, `${F} + ${F}`], serit:sr('y'), yanlis:x + f };
  const [z, m, bilinen, dz, oz] = t === 'cok' ? [buyukAra, `${p.c(p.Q, Y)} ${p.fz(p.P, p.Qd, F)}`, `${p.Q}: ${Y} ${p.b}`, 'Aranan daha çok olmalı; farkı eklemeli', 'Az olanı ve farkı biliyoruz. Çok olanı arıyoruz.']
    : t === 'az' ? [kucukAra, `${p.c(p.P, X)} ${p.ek(p.Q, p.Pd, F)}`, `${p.P}: ${X} ${p.b}`, 'Aranan daha az olmalı; farkı çıkarmalı', 'Çok olanı ve farkı biliyoruz. Az olanı arıyoruz.']
    : ters ? [buyukAra, `${p.c(p.Q, Y)} ${p.ek(p.Q, p.Pd, F)}`, `${p.Q}: ${Y} ${p.b}`, `“${nesneli ? w[3] : 'Eksik'}” sözü yanıltmış; aranan daha çok, toplamalı`, 'Az olanı ve farkı biliyoruz. Çok olanı arıyoruz.']
    : [kucukAra, `${p.c(p.P, X)} ${p.fz(p.P, p.Qd, F)}`, `${p.P}: ${X} ${p.b}`, `“${nesneli ? w[2] : 'Fazla'}” sözü yanıltmış; aranan daha az, çıkarmalı`, 'Çok olanı ve farkı biliyoruz. Az olanı arıyoruz.'];
  return kur({ ...O, ...z, m:`${m} ${p.kac(z.ara)}`, ver:[bilinen, `Aradaki fark: ${F} ${p.b}`], ist:p.ist(z.ara), duzelt:dz.replace(/“(.)/, (_, c) => '“' + c.toLocaleUpperCase('tr')), oz });
};
const URET = {
  'ek-son':yerli('ek-son'), 'ek-gel':yerli('ek-gel'), 'ek-bas':yerli('ek-bas'), 'az-son':yerli('az-son'), 'az-git':yerli('az-git'), 'az-bas':yerli('az-bas'),
  fark:kiyas('fark'), esit:kiyas('esit'), cok:kiyas('cok'), az:kiyas('az'), ters:kiyas('ters'),
  but(g, sayi){ const [e, y, n, nn, p, q] = bir(PARCA[g]), [a, b] = sayi || iki(g), P = bs(a), Q = bs(b);
    return kur({ tur:'but', e, birim:n, m:`${y} ${P} ${p}, ${Q} ${q} ${nn} var. Toplam kaç ${n} var?`, ver:[`${P} ${p}`, `${Q} ${q}`], ist:`Toplam kaç ${n} olduğu`, s:a + b, d:'hepsi', isl:`${P} + ${Q}`, yan:[cik(a, b), `${Q} + ${Q}`], serit:parca(a + b, a, b, 'b'), oz:'İki parça var. Hepsini arıyoruz.', yanlis:Math.abs(a - b), duzelt:'Fark sorulmuyor; iki parçayı toplamalı' }); },
  par(g, sayi){ const [a, b] = sayi || iki(g, true), t = a + b, P = bs(a), T_ = bs(t);
    if(!sayi && g > 1 && Math.random() < .35){ const [e, m1, m2, m3, br] = g === 2 ? ['🎬', `Film ${t} dakika sürüyor.`, `${a} dakikası geçti.`, 'Bitmesine kaç dakika var?', 'dakika'] : ['🥾', `Yürüyüş yolu ${T_} metre.`, `${P} metresini yürüdük.`, 'Yolun kaç metresi kaldı?', 'metre'];
      return kur({ tur:'par', e, birim:br, m:`${m1} ${m2} ${m3}`, ver:[`Hepsi ${T_} ${br}`, `Geçen ${P} ${br}`], ist:`Kalan kaç ${br}`, s:b, d:'eksik', isl:`${T_} − ${P}`, yan:[`${T_} + ${P}`, `${P} + ${P}`], serit:parca(t, a, b, 'q'), oz:'Hepsini ve bir parçasını biliyoruz. Öbür parçayı arıyoruz.', yanlis:t + a, duzelt:'Hepsi belli; geçen parçayı ondan çıkarmalı' }); }
    const [e, y, n, nn, p, q] = bir(PARCA[g]);
    return kur({ tur:'par', e, birim:n, m:`${y} ${T_} ${n} var. ${P} tanesi ${p}${nn !== n ? ' ' + nn : ''}, kalanı ${q}${nn !== n ? ' ' + nn : ''}. Kaç ${q} ${nn} var?`.replace(/(\d+) tanesi (kız|erkek),/, '$1 öğrenci $2,'), ver:[`Hepsi ${T_}`, `${P} ${p}`], ist:`Kaç ${q} ${nn} olduğu`, s:b, d:'eksik', isl:`${T_} − ${P}`, yan:[`${T_} + ${P}`, `${P} + ${P}`], serit:parca(t, a, b, 'q'), oz:'Hepsini ve bir parçasını biliyoruz. Öbür parçayı arıyoruz.', yanlis:t + a, duzelt:'Hepsi belli; bilinen parçayı ondan çıkarmalı' }); },
  grup(g){ const [p, k] = grupSay(g);
    if(Math.random() < .3){ const [e, n, f] = bir(g < 4 ? [['🍬', 'şeker', r(3, 9)], ['🃏', 'oyun kartı', r(4, 9)]] : [['📓', 'defter', r(25, 85)], ['🥐', 'poğaça', r(15, 40)]]); return kur({ tur:'grup', e, birim:'lira', m:`Bir ${n} ${f} lira. ${p} ${n} kaç lira tutar?`, ver:[`Bir ${n} ${f} lira`, `${p} ${n}`], ist:'Hepsinin tutarı', s:p * f, d:'grup', isl:`${p} × ${f}`, yan:[`${p} + ${f}`, `${f} − ${p}`].slice(0, f > p ? 2 : 1), serit:{ tur:'es', n:p, k:f, t:p * f, x:'t' }, oz:'Bir tanesinin fiyatını ve kaç tane olduğunu biliyoruz. Tutarı arıyoruz.', yanlis:p + f, duzelt:'Her biri aynı fiyatta; çarpmalı' }); }
    const [e, kp, kt, , n] = bir(KAP[g]); return kur({ tur:'grup', e, birim:n, m:`${p} ${kp} var. Her ${kt} ${k} ${n} var. Toplam kaç ${n} var?`, ver:[`${p} ${kp}`, `Her ${kt} ${k} ${n}`], ist:`Toplam kaç ${n} olduğu`, s:p * k, d:'grup', isl:`${p} × ${k}`, yan:[`${p} + ${k}`, `${k} − ${p}`].slice(0, k > p ? 2 : 1), serit:{ tur:'es', n:p, k, t:p * k, x:'t' }, oz:'Eş gruplar var. Hepsini arıyoruz.', yanlis:p + k, duzelt:'Her grupta aynı sayıda var; çarpmalı' }); },
  pay(g){ const [p, k] = grupSay(g, true), t = p * k, [e, kp, kt, kb, n] = bir(KAP[g]), c = Math.random() < .5, T_ = bs(t);
    return kur({ tur:'pay', e, birim:n, m:c ? `${T_} ${n} ${p} ${kb} eşit dağıtıldı. Bir ${kt} kaç ${n} oldu?` : `${p} arkadaş ${T_} ${n === 'sandalye' ? 'sandalyeyi eşit bölüşüp taşıdı. Bir kişi kaç sandalye taşıdı?' : `${{ kurabiye:'kurabiyeyi', elma:'elmayı', kalem:'kalemi', kitap:'kitabı' }[n]} eşit paylaştı. Bir kişi kaç ${n} aldı?`}`, ver:[`Hepsi ${T_} ${n}`, c ? `${p} ${kp}` : `${p} arkadaş`], ist:c ? `Bir ${kt} kaç ${n} olduğu` : 'Bir kişiye düşen', s:k, d:'pay', isl:`${T_} ÷ ${p}`, yan:[`${T_} × ${p}`, `${T_} − ${p}`], serit:{ tur:'es', n:p, k, t, x:'k' }, oz:'Hepsi eşit paylaşılıyor. Bir payı arıyoruz.', yanlis:t - p, duzelt:'Eşit paylaşılıyor; bölmeli' }); },
  olc(g){ const [k, p] = grupSay(g, true), t = p * k, [e, kp, , kb, n] = bir(g === 4 ? KAP[2] : KAP[g]), T_ = bs(t);
    return kur({ tur:'olc', e, birim:kp, m:`${T_} ${n} var. Her ${kb} ${k} ${n} konuyor. Kaç ${kp} gerekir?`, ver:[`Hepsi ${T_} ${n}`, `Her ${kb} ${k} ${n}`], ist:`Kaç ${kp} gerektiği`, s:p, d:'olc', isl:`${T_} ÷ ${k}`, yan:[`${T_} × ${k}`, `${T_} − ${k}`], serit:{ tur:'es', n:p, k, t, x:'n' }, oz:'Hepsini eş gruplara ayırıyoruz. Kaç grup olduğunu arıyoruz.', yanlis:t - k, duzelt:'Eş gruplara ayrılıyor; bölmeli' }); },
  kalan(g){ const k = r(4, 9), p = g === 3 ? r(3, 9) : r(11, 60), a = r(1, k - 1), t = p * k + a, T_ = bs(t), v = bir([0, 1, 2]);
    const O = { tur:'kalan', e:v ? '🥚' : '🪑', d:'olc', b:'artan', isl:`${T_} ÷ ${k}`, yan:[`${T_} × ${k}`, `${T_} − ${k}`] }, b = `${p} × ${k} = ${p * k}, artan ${a}.`;
    return kur(v === 0 ? { ...O, birim:'masa', m:`${T_} öğrenci yemek yiyecek. Bir masaya ${k} öğrenci oturuyor. Kimse ayakta kalmasın diye kaç masa gerekir?`, ver:[`${T_} öğrenci`, `Bir masaya ${k} öğrenci`], ist:'Kaç masa gerektiği', s:p + 1, coz:`${b} Artan ${a} öğrenci için bir masa daha gerekir: ${p + 1}`, oz:'Herkes oturacak. Kaç masa gerektiğini arıyoruz.', yanlis:p, duzelt:'Artanlar ayakta kalmış; bir masa daha eklemeli' }
      : v === 1 ? { ...O, birim:'kutu', m:`${T_} yumurta var. Bir kutuya ${k} yumurta sığıyor. Kaç kutu tam dolar?`, ver:[`${T_} yumurta`, `Bir kutuya ${k} yumurta`], ist:'Tam dolan kutu sayısı', s:p, coz:`${b} Artan yumurtalar bir kutuyu doldurmaz.`, oz:'Yumurtaları kutulara koyuyoruz. Tam dolan kutuları arıyoruz.', yanlis:p + 1, duzelt:'Son kutu dolmamış; onu saymamalı' }
      : { ...O, birim:'yumurta', m:`${T_} yumurta var. Bir kutuya ${k} yumurta sığıyor. Kutular dolunca kaç yumurta artar?`, ver:[`${T_} yumurta`, `Bir kutuya ${k} yumurta`], ist:'Kaç yumurta arttığı', s:a, coz:b, oz:'Yumurtaları kutulara koyuyoruz. Artanı arıyoruz.', yanlis:p, duzelt:'Kutu sayısını bulmuş; soru artanı istiyor' }); },
  kat(g){ return katli('kat', g); }, katbir(g){ return katli('katbir', g); }, katkac(g){ return katli('katkac', g); },
  artgit(g){ const k = bir(YERLER[g])(); const [a, b] = iki(g), c = g === 2 ? r(Math.min(8, a - 1), Math.min(30, a - 1)) : g === 3 ? r(Math.min(60, a - 1), Math.min(200, a - 1)) : r(Math.min(400, a - 1), Math.min(2000, a - 1)), y = kucuk(k.y), t = a + b, s = t - c, n = k.n;
    return kur({ tur:'artgit', e:k.e, birim:n, m:`${k.y} ${bs(a)} ${n} vardı. ${k.gel[0](bs(b))} ${k.git[0](bs(c)).replace(/^(Durak|İskele|İstasyon)/, (x) => 'Aynı ' + kucuk(x)).replace(new RegExp(`^(${Object.keys(EK).join('|')}) `), 'Sonra ')} Şimdi ${y} kaç ${n} var?`, ver:[`Başta ${bs(a)}`, `${bs(b)} ${k.fiil?.[0] ?? 'geldi'}`, `${bs(c)} ${k.fiil?.[1] ?? 'gitti'}`], ist:`Şimdi kaç ${n} olduğu`, s, d:'artgit', isl:`${bs(a)} + ${bs(b)} − ${bs(c)}`, yan:[`${bs(a)} + ${bs(b)} + ${bs(c)}`, ...(a - b - c > 0 ? [`${bs(a)} − ${bs(b)} − ${bs(c)}`] : [`${bs(b)} + ${bs(c)}`])], coz:`${bs(a)} + ${bs(b)} = ${bs(t)}, ${bs(t)} − ${bs(c)} = ${bs(s)}`, oz:'Önce çoğalmış, sonra bir kısmı gitmiş. Kalanı arıyoruz.', yanlis:t + c, duzelt:'Sonuncular gitmiş; onları çıkarmalı' }); },
  ikisi(g){ const [e, n, v] = bir(IS[g]), [a, b] = al(Object.keys(EK), 2); let y, d; if(g === 2){ y = r(12, 38); d = r(3, Math.min(20, 99 - 2 * y)); } else { y = g === 3 ? r(110, 320) : r(1100, 3200); d = g === 3 ? r(20, 90) : r(120, 900); } const x = y + d;
    return kur({ tur:'ikisi', e, birim:n, m:`${b} ${bs(y)} ${n} ${v}. ${a}, ${den(b)} ${bs(d)} ${n} fazla ${v}. İkisi birlikte kaç ${n} ${v}?`, ver:[`${b}: ${bs(y)} ${n}`, `${a}: ${bs(d)} ${n} fazla`], ist:'İkisinin toplamı', s:x + y, d:'ikisi', isl:`${bs(y)} + (${bs(y)} + ${bs(d)})`, yan:[`${bs(y)} + ${bs(d)}`, cik(y, d)], serit:{ tur:'kiyas', X:[a, x], Y:[b, y], f:d, x:'x' }, coz:`${bs(y)} + ${bs(d)} = ${bs(x)}, ${bs(x)} + ${bs(y)} = ${bs(x + y)}`, oz:'Biri daha çok yapmış. İkisinin toplamını arıyoruz.', yanlis:x, duzelt:'Yalnız birini bulmuş; ikisini toplamalı' }); },
  uctopla(g){ const [a, b, c] = g === 3 ? [r(60, 190), r(60, 190), r(60, 190)] : [r(400, 1500), r(400, 1500), r(400, 1500)], q = g === 3 ? r(40, 250) : r(300, 1800), t = a + b + c + q;
    return kur({ tur:'uctopla', e:'🥖', birim:'ekmek', m:`Fırında ${bs(t)} ekmek vardı. Sabah ${bs(a)}, öğlen ${bs(b)}, akşam ${bs(c)} ekmek satıldı. Geriye kaç ekmek kaldı?`, ver:[`Başta ${bs(t)} ekmek`, `Sabah ${bs(a)}`, `Öğlen ${bs(b)}`, `Akşam ${bs(c)}`], ist:'Geriye kalan ekmek', s:q, d:'uctopla', isl:`${bs(t)} − ${bs(a)} − ${bs(b)} − ${bs(c)}`, yan:[`${bs(t)} + ${bs(a)} + ${bs(b)} + ${bs(c)}`, `${bs(a)} + ${bs(b)} + ${bs(c)}`], coz:`Satılan: ${bs(a)} + ${bs(b)} + ${bs(c)} = ${bs(a + b + c)}. Kalan: ${bs(t)} − ${bs(a + b + c)} = ${bs(q)}`, oz:'Gün boyu satılmış. Kalanı arıyoruz.', yanlis:a + b + c, duzelt:'Satılanı bulmuş; soru kalanı istiyor' }); },
  carpcik(g){ const [e, kp, kt, , n] = bir(KAP[g].filter((x) => x[4] !== 'sandalye')), p = r(3, g === 3 ? 6 : 9), k = g === 3 ? r(4, 9) : r(12, 45), d = r(3, 9), t = p * k;
    return kur({ tur:'carpcik', e, birim:n, m:`${p} ${kp} var. Her ${kt} ${k} ${n} var. ${d} ${n} satıldı. Geriye kaç ${n} kaldı?`, ver:[`${p} ${kp}`, `Her ${kt} ${k} ${n}`, `${d} ${n} satıldı`], ist:`Geriye kaç ${n} kaldığı`, s:t - d, d:'carpcik', isl:`${p} × ${k} − ${d}`, yan:[`${p} + ${k} − ${d}`, `${p} × ${k} + ${d}`], coz:`${p} × ${k} = ${t}, ${t} − ${d} = ${t - d}`, oz:'Eş gruplar var, birazı satılmış. Kalanı arıyoruz.', yanlis:t + d, duzelt:'Satılanları çıkarmalı; eklemiş' }); },
  toplabol(g){ const k = r(3, g === 3 ? 6 : 8), s = g === 3 ? r(4, 9) : r(12, 24), t = k * s, x = r(Math.ceil(t / 3), Math.floor(t * 2 / 3)), y = t - x, a = isim(), [e, n] = bir([['✏️', 'kalem'], ['🃏', 'kart'], ['🌰', 'kestane'], ['🎈', 'balon'], ['🍪', 'kurabiye']]);
    return kur({ tur:'toplabol', e, birim:n, m:`${a} ${x}, kardeşi ${y} ${n} getirdi. Hepsini ${k} arkadaşa eşit dağıttılar. Bir arkadaş kaç ${n} aldı?`, ver:[`${a} ${x} ${n} getirdi`, `Kardeşi ${y} ${n} getirdi`, `${k} arkadaşa eşit dağıtıldı`], ist:`Bir arkadaşın kaç ${n} aldığı`, s, d:'toplabol', isl:`(${x} + ${y}) ÷ ${k}`, yan:[`(${x} + ${y}) × ${k}`, `(${x} + ${y}) − ${k}`], coz:`${x} + ${y} = ${t}, ${t} ÷ ${k} = ${s}`, oz:'Birleştirip eşit paylaşmışlar. Bir payı arıyoruz.', yanlis:t * k, duzelt:'Toplamı bölmeli; paylaştırılıyor' }); },
  paraustu(g){ const p = r(2, g === 3 ? 6 : 8), f = g === 3 ? r(6, 9) : r(25, 60), t = p * f, para = [50, 100, 200, 500].find((x) => x > t), a = isim(), [e, n] = bir(g === 3 ? [['🍬', 'şeker'], ['🃏', 'oyun kartı'], ['🎈', 'balon']] : [['📓', 'defter'], ['🥐', 'poğaça'], ['🎟️', 'bilet']]);
    return kur({ tur:'paraustu', e, birim:'lira', m:`Bir ${n} ${f} lira. ${a} ${p} ${n} aldı ve ${para} lira verdi. Kaç lira para üstü alır?`, ver:[`Bir ${n} ${f} lira`, `${p} ${n}`, `${para} lira verdi`], ist:'Para üstü', s:para - t, d:'paraustu', isl:`${para} − ${p} × ${f}`, yan:[`${para} − ${f}`, `${para} + ${p} × ${f}`], coz:`${p} × ${f} = ${t}, ${para} − ${t} = ${para - t}`, oz:'Birkaç tane alıp büyük para vermiş. Geri alacağını arıyoruz.', yanlis:t, duzelt:'Tutarı bulmuş; soru para üstünü istiyor' }); },
  uc(){ const p = r(2, 6), f = r(25, 60), q = r(2, 6), h = r(10, 24), a = isim(), x = p * f, y = q * h;
    return kur({ tur:'uc', e:'🛍️', birim:'lira', m:`${a} tanesi ${f} liradan ${p} defter, tanesi ${h} liradan ${q} kalem aldı. Toplam kaç lira ödedi?`, ver:[`Bir defter ${f} lira, ${p} defter`, `Bir kalem ${h} lira, ${q} kalem`], ist:'Ödenen para', s:x + y, d:'uc', isl:`${p} × ${f} + ${q} × ${h}`, yan:[`${p} + ${f} + ${q} + ${h}`, `(${p} + ${q}) × ${f}`], coz:`${p} × ${f} = ${x}, ${q} × ${h} = ${y}, ${x} + ${y} = ${x + y}`, oz:'İki çeşit şey almış. Hepsinin tutarını arıyoruz.', yanlis:f + h, duzelt:'Kaç tane aldığını da hesaba katmalı' }); },
};
function katli(t, g){
  const [e, n, v, cg, cgin, di] = bir(g === 3 ? IS[2] : IS[4].slice(0, 2)), [a, b] = al(Object.keys(EK), 2), c = r(2, g === 3 ? 5 : 8), k = g === 3 ? r(4, 9) : r(12, 95), x = c * k, X = bs(x), O = { tur:t, e }, sr = (z) => ({ tur:'kat', X:[a, x], Y:[b, k], c, x:z });
  if(t === 'kat') return kur({ ...O, birim:n, m:`${b} ${k} ${n} ${v}. ${a}, ${nin(b)} ${c} katı kadar ${v}. ${a} kaç ${n} ${v}?`, ver:[`${b}: ${k} ${n}`, `${a}: onun ${c} katı`], ist:`${nin(a)} kaç ${n} ${di}`, s:x, d:'kat', isl:`${c} × ${k}`, yan:[`${c} + ${k}`, `${k} ÷ ${c}`], serit:sr('x'), oz:'Biri öbürünün birkaç katı kadar yapmış. Çok olanı arıyoruz.', yanlis:k + c, duzelt:`“${c} fazla” değil, “${c} katı”; çarpmalı` });
  if(t === 'katbir') return kur({ ...O, birim:n, m:`${a} ${X} ${n} ${v}. Bu, ${nin(b)} ${cgin} ${c} katı. ${b} kaç ${n} ${v}?`, ver:[`${a}: ${X} ${n}`, `Bu, ${nin(b)} ${cgin} ${c} katı`], ist:`${nin(b)} kaç ${n} ${di}`, s:k, d:'katbir', isl:`${X} ÷ ${c}`, yan:[`${X} × ${c}`, `${X} − ${c}`], serit:sr('y'), oz:'Çok olanı ve kaç katı olduğunu biliyoruz. Az olanı arıyoruz.', yanlis:x * c, duzelt:'Aranan daha az olmalı; bölmeli' });
  return kur({ ...O, birim:'katı', m:`${a} ${X} ${n}, ${b} ${k} ${n} ${v}. ${nin(a)} ${cg}, ${nin(b)} ${cgin} kaç katı?`, ver:[`${a}: ${X} ${n}`, `${b}: ${k} ${n}`], ist:'Kaç katı olduğu', s:c, d:'katkac', isl:`${X} ÷ ${k}`, yan:[`${X} − ${k}`, `${X} + ${k}`], serit:sr('c'), oz:'İki miktarı biliyoruz. Birinin öbürünün kaç katı olduğunu arıyoruz.', yanlis:x - k, duzelt:'Farkı bulmuş; soru kaç katı olduğunu istiyor' });
}

/** Bir problem: { tur, e, m, ver, ist, isl, yan, s, birim, dusun, op, bak, serit, oz, yanlis, duzelt, coz } */
export const problemUret = (tur, g, sayi) => {
  let p; do p = URET[tur](g, sayi); while(!sayi && (p.yanlis === p.s || p.yan.some((x) => deger(x) === p.s || deger(x) < 0))); // yanlış yol da doğru sonuca varıyorsa yeniden
  return { ...p, coz:p.coz || `${p.isl} = ${bs(p.s)}` };
};
/** “(12 + 8) × 3” gibi bir işlemin değeri */
function deger(m){
  const t = m.replace(/(\d) (?=\d)/g, '$1').match(/\d+|[−+×÷()]/g); let i = 0;
  const tek = () => { const x = t[i++]; if(x !== '(') return +x; const v = topla(); i++; return v; };
  const carp = () => { let v = tek(); while(t[i] === '×' || t[i] === '÷') v = t[i++] === '×' ? v * tek() : v / tek(); return v; };
  const topla = () => { let v = carp(); while(t[i] === '+' || t[i] === '−') v = t[i++] === '+' ? v + carp() : v - carp(); return v; };
  return topla();
}
export const hikaye = (p) => `<span class="og-hikaye">${p.e} ${p.m}</span>`;
/** Yazarak cevaplanan soru; takılınca şerit resmi açılır, bitince cevapla dolar. */
export const problemSoru = (p, soru = '') => ({ ...N(`${hikaye(p)}${soru}`, p.s, p.coz, '', p.birim), bak:p.bak, isl:p.isl, yan:p.yanlis, pt:p.tur, ...(p.serit && { serit:V.serit(p.serit), seritTam:V.serit({ ...p.serit, x:'' }) }) });

/* ————— Atölye: seçilen öbekten beş soru ————— */
export const ATOLYE_SORU = 5;
export function atolyeKur(obek, g){
  if(obek === 'ikiz') return ikizKur(g);
  const T = obek === 'karisik' ? Object.keys(OBEK).map((o) => obekTur(o, g)).filter((L) => L.length).map(bir) : obekTur(obek, g), L = [], gor = new Set();
  const sirali = obek === 'karisik' ? al(T, T.length) : T; // öbek içinde kolaydan zora
  for(let i = 0; L.length < ATOLYE_SORU && i < 60; i++){
    const p = problemUret(sirali[obek === 'karisik' ? i % sirali.length : Math.min(sirali.length - 1, Math.floor(L.length * sirali.length / ATOLYE_SORU))], g);
    if(!gor.has(p.m) && !(p.s === p.yanlis)) { gor.add(p.m); L.push({ ...problemSoru(p), harf:'-' }); }
  }
  return L;
}

/* ————— Aynı sayılar, iki hikâye —————
   Hikâyelerde verilen iki sayı aynıdır; yapı, dolayısıyla işlem değişir. u > v; her tür için üretecin beklediği sayılar. */
const TOPLANAN = { 'ek-son':(u, v) => [u, v], 'az-bas':(u, v) => [u, v], but:(u, v) => [u, v], cok:(u, v) => [u + v, u, v] };
const CIKARILAN = { 'az-son':(u, v) => [u - v, v], 'ek-gel':(u, v) => [v, u - v], 'ek-bas':(u, v) => [u - v, v], 'az-git':(u, v) => [v, u - v], par:(u, v) => [v, u - v], fark:(u, v) => [u, v, u - v], az:(u, v) => [u, u - v, v] };
export function ikizSoru(g, ayni = Math.random() < .3){
  let u, v; do [u, v] = iki(g).sort((a, b) => b - a); while(u - v < 3 || u === 2 * v);
  const art = Math.random() < .5, ilk = art ? TOPLANAN : CIKARILAN, son = ayni ? ilk : art ? CIKARILAN : TOPLANAN, tur = (T) => bir(Object.keys(T).filter((t) => SINIF_TUR[g].includes(t)));
  const kurul = (T, t) => URET[t](g, T[t](u, v)); let p, q;
  do { p = kurul(ilk, tur(ilk)); q = kurul(son, tur(son)); } while(p.tur === q.tur || p.e === q.e);
  const sor = ayni || Math.random() < .5 ? p.isl : q.isl, dogru = ayni ? 2 : sor === p.isl ? 0 : 1, sonuc = (x) => `${x.isl} = ${bs(x.s)}`;
  return { tip:'sec', soru:`<span class="og-hikaye"><b>Birinci:</b> ${p.e} ${p.m}</span><span class="og-hikaye"><b>İkinci:</b> ${q.e} ${q.m}</span>Hangi hikâye <b>${sor}</b> ile çözülür?`, gorsel:'', secenek:['Birinci', 'İkinci', 'İkisi de'], dogru,
    acik:ayni ? `İkisinde de ${p.isl} yapılır; sonuç ${bs(p.s)}. Hikâyeler başka, yol aynı.` : `Birincide ${sonuc(p)}. İkincide ${sonuc(q)}. Sayılar aynı, yol başka.`, bak:'Her hikâyede ne aranıyor? Hepsi mi, kalan mı, aradaki fark mı, baştaki mi?', cift:[p, q] };
}
/** Beş soru: biri ya da ikisi “İkisi de”; doğru yanıt üst üste üç kez aynı yerde olmasın */
function ikizKur(g){
  const say = r(1, 2), T = al([0, 1, 2, 3, 4], 5).map((i) => i < say); let L;
  do L = T.map((a) => { const { cift, ...s } = ikizSoru(g, a); return cift && { ...s, harf:'-' }; }); while(new Set(L.map((x) => x.soru)).size < ATOLYE_SORU || L.some((x, i) => i > 1 && x.dogru === L[i - 1].dogru && x.dogru === L[i - 2].dogru));
  return L;
}

/* ————— Çıktı oyunları ————— */
/** Problem çözmenin on adımı (2.2.1, 3.2.6, 4.2.7) */
export const problem = (g) => {
  const TOP = SINIF_TUR[g].filter((t) => g > 2 || !CARPMALI.includes(t)), TEK = TOP.filter((t) => !COK_ADIM.includes(t)), COKA = TOP.filter((t) => COK_ADIM.includes(t));
  // Üç sorudan biri birkaç adımlı; ötekiler sorulan yeri değişen tek adımlılar
  const yeni = (uygun = () => true) => { for(let i = 0; i < 200; i++){ const p = problemUret(bir(Math.random() < .35 ? COKA : TEK), g); if(uygun(p)) return p; } throw new Error('uygun problem yok'); };
  const H = hikaye, baska = (op) => Object.values(DUS).filter((d) => d[0] !== op && (g > 2 || !/[×÷]/.test(d[0])) && (op.length > 1) === (d[0].length > 1)).map((d) => d[1]);
  return {
    a:() => { const p = yeni(), f = g > 2 && Math.random() < .4 && bir([['Günlerden salıydı.', 'Günün adı'], ['Dışarıda yağmur yağıyordu.', 'Havanın yağmurlu olduğu'], ['Radyoda müzik çalıyordu.', 'Radyoda müzik çaldığı']]);
      return A(`<span class="og-hikaye">${p.e} ${f ? f[0] + ' ' : ''}${p.m}</span>Ne biliyoruz, ne arıyoruz${f ? ', <b>ne gerekmiyor</b>' : ''}?`, ['Biliyoruz', 'Arıyoruz', ...(f ? ['Gerekmiyor'] : [])], [...p.ver.map((v) => [v, 0]), [p.ist, 1], ...(f ? [[f[1], 2]] : [])], 'Önce bilinenleri, sonra aranan şeyi ayırmak çözümün yarısıdır.'); },
    b:() => { const p = yeni(); return { ...S(`${H(p)}Hangi düşünce bu probleme uyar?`, p.dusun, al(baska(p.op), 2), `Sözcüklere değil, hikâyede ne olduğuna baktın. İşlem: ${p.isl}`), bak:p.bak }; },
    c:() => { if(Math.random() < .5){ const p = yeni((x) => x.serit && x.tur !== 'ikisi' && (x.serit.tur !== 'parca' || x.serit.p !== x.serit.q) && !(x.serit.x === 'x' && x.serit.tur === 'kiyas' && x.serit.Y[1] <= x.serit.f)), L = seritSecenek(p); return { ...S(`${H(p)}Hangi resim bu hikâyeyi gösterir? <b>?</b> aranan yerdir.`, L[0], L.slice(1), p.coz), bak:p.bak }; }
      const p = yeni(); return { ...S(`${H(p)}Bunu matematik diliyle nasıl yazarız?`, p.isl, p.yan, p.coz), bak:p.bak }; },
    ç:() => { const p = yeni(); return Yap(`${H(p)}Bu problemi <b>kendi sözlerinle</b>, sayıları söylemeden anlat: Ne oldu? Ne soruluyor?`, `Anlatırken resim çizebilir ya da nesne kullanabilirsin. Sayısız anlatabiliyorsan problemi anlamışsın demektir. Örnek: “${p.oz}”`, 'Anlattım'); },
    d:() => { const p = yeni((x) => x.s >= 20 && x.tur !== 'kalan'), k = 10 ** (String(p.s).length - 1), d = Math.round(p.s / k) * k, Y = g === 2 ? (d > 50 ? [d - 30, d - 50] : [d + 30, d + 50]) : g === 3 && d >= 100 ? (d > 500 ? [d - 300, d - 500] : [d + 300, d + 500]) : [d * 4, d * 10]; return S(`${H(p)}Hesaplamadan söyle: sonuç hangisine <b>en yakın</b> olur?`, `${bs(d)} dolayında`, Y.map((x) => `${bs(x)} dolayında`), `Tam sonuç ${bs(p.s)}. Tahminin, sonucun akla yatkın olup olmadığını görmene yarar.`); },
    e:() => problemSoru(yeni(), 'Bir yol seç ve çöz.'),
    f:() => { const p = yeni((x) => x.yanlis !== x.s && x.yanlis > 0 && x.yanlis <= ({ 2:100, 3:1000 }[g] ?? 1e6)); return { ...S(`${H(p)}Bir arkadaşın <b>${bs(p.yanlis)}</b> buldu ama sonuç akla yatmıyor. Ne yapmalı?`, p.duzelt, ['Aynı işlemi daha hızlı yapmalı', 'Sayıları tersten yazmalı'], `Uymayan yol değiştirilir. Doğru sonuç ${bs(p.s)}.`), bak:p.bak }; },
    g:() => { const L = g === 2 ? (() => { const x = r(2, 6) * 10 + 9, y = r(12, 28); return [`${x} + ${y}`, x + y, `${x + 1} + ${y}, sonra 1 geri`, `${x} sayısından başlayıp ${y} kez birer saymak`, `${x}, ${x + 1} sayısına çok yakın. Onlukla toplamak kolaydır.`]; })() : g === 3 ? (() => { const k = bir([4, 8]); return [`${k} × 25`, k * 25, `4 tane 25’in 100 ettiğini kullanmak: ${k / 4} tane 100`, `${k} tane 25’i birer birer saymak`, '4 tane 25, 100 eder. Bildiğini kullanınca saymana gerek kalmaz.']; })() : (() => { const k = r(3, 9); return [`19 × ${k}`, 19 * k, `20 × ${k}, sonra ${k} geri`, `${k} tane 19’u birer birer saymak`, '19, 20 sayısına çok yakın. 20 ile çarpmak kolaydır.']; })();
      return S(`<b>${L[0]} = ${L[1]}</b><br>İkisi de doğru sonucu verir. Hangi yol <b>daha kısa</b>?`, L[2], [L[3]], L[4]); },
    ğ:() => { if(Math.random() < .6){ const KISA = TEK.filter((t) => ['fark', 'cok', 'az', 'but', 'par', 'az-son', 'ek-son', 'az-bas', 'grup', 'pay', 'olc'].includes(t)), AD = { '+':'toplayarak', '−':'çıkararak', '×':'çarparak', '÷':'bölerek' };
        const cek = (f) => { for(let i = 0; i < 300; i++){ const p = problemUret(bir(KISA), g); if(f(p)) return p; } throw new Error('eş problem yok'); };
        const p = cek(() => true), ayri = (x) => x.op !== p.op && !(p.op === '+' && x.op === '×'), d = cek((x) => x.op === p.op && x.tur !== p.tur && x.e !== p.e || (x.op === '×' && p.op === '×' && x.e !== p.e)), y1 = cek(ayri), y2 = cek((x) => ayri(x) && x.tur !== y1.tur);
        return { ...S(`${H(p)}Bunu <b>${AD[p.op]}</b> çözdük. Aşağıdakilerden hangisi <b>aynı yolla</b> çözülür?`, `${d.e} ${d.m}`, [`${y1.e} ${y1.m}`, `${y2.e} ${y2.m}`], `${p.isl} ve ${d.isl}. Hikâyeler başka, yol aynı.`), bak:'Her birinde ne aranıyor? Hepsi mi, bir parça mı, fark mı, eş gruplar mı?' }; }
      const L = g === 2 ? ['“Sonu 9 olan sayıya 1 ekle, topla, 1 geri al” yolu', ['39 + 16', '49 + 25'], ['30 + 20', '42 + 11']] : g === 3 ? ['“4 tane 25, 100 eder” yolu', ['12 × 25', '4 × 25 + 7'], ['3 × 7', '6 × 9']] : ['“20 ile çarp, bir tanesini geri al” yolu', ['19 × 5', '19 × 8'], ['12 × 5', '31 × 3']]; return C(`${L[0]} hangi işlemlerde <b>işe yarar</b>? Hepsini seç.`, L[1], L[2], 'Bir yol her soruya uymaz; hangi sayılarda işe yaradığını bilmek gerekir.'); },
    h:() => { const L = g === 2 ? (() => { const x = r(2, 6) * 10 + 9, y = r(11, 28); return [`“Sonu 9 olan sayıya ekleme yaparken bir sonraki onluğu kullanıp 1 geri alabilirim.”`, `${x} + ${y}`, `${x + 1} + ${y} = ${x + 1 + y}`, x + y]; })() : g === 3 ? (() => { const k = bir([8, 12, 16]); return ['“25 ile çarparken dörtlü gruplar yapabilirim.”', `${k} × 25`, `${k} içinde ${k / 4} tane dört var`, k * 25]; })() : (() => { const k = r(3, 8), y = bir([29, 39]); return ['“Sonu 9 olan sayıyla çarparken bir sonraki onlukla çarpıp bir tanesini geri alabilirim.”', `${y} × ${k}`, `${y + 1} × ${k} = ${(y + 1) * k}`, y * k]; })();
      return N(`${L[0]}<br>Yeni bir örnekle dene: <b>${L[1]}</b><br>İpucu: ${L[2]}`, L[3], `${L[1]} = ${L[3]}. Kural bu örnekte de tuttu.`); },
  };
};
/** Hikâyede verilen iki sayı */
const bilinen = ({ tur, x, b, p, q, X, Y, f }) => tur === 'parca' ? { b:[p, q], p:[b, q], q:[b, p] }[x] : { f:[X?.[1], Y?.[1]], x:[Y?.[1], f], y:[X?.[1], f] }[x];
/** Doğru şerit başta; ötekilerde aynı sayılar yanlış yere konmuştur. */
function seritSecenek({ serit:s }){
  const topla = (u, v) => ({ tur:'parca', b:u + v, p:u, q:v, x:'b' }), eksik = (u, v) => ({ tur:'parca', b:Math.max(u, v), p:Math.min(u, v), q:Math.abs(u - v), x:'q' });
  const Y = (() => {
    if(s.tur === 'parca'){ const [u, v] = bilinen(s); return s.x === 'b' ? [eksik(u, v), { tur:'es', n:4, k:Math.min(u, v), t:Math.max(u, v), x:'n' }] : [topla(u, v), { ...eksik(u, v), b:Math.min(u, v), p:Math.max(u, v), x:'q' }]; }
    if(s.tur === 'kiyas'){ const { X:[P, x], Y:[Q, y], f } = s;
      return s.x === 'f' ? [topla(x, y), { tur:'kiyas', X:[P, x + y], Y:[Q, y], f:x, x:'x' }] : s.x === 'x' ? [{ tur:'kiyas', X:[P, y], Y:[Q, f], f:y - f, x:'f' }, { tur:'kiyas', X:[P, y], Y:[Q, y - f], f, x:'y' }] : [{ tur:'kiyas', X:[P, x + f], Y:[Q, x], f, x:'x' }, { tur:'kiyas', X:[P, x], Y:[Q, f], f:x - f, x:'f' }]; }
    if(s.tur === 'es') return s.x === 't' ? [topla(s.n, s.k), { tur:'es', n:s.n, k:0, t:s.k, x:'k' }] : [eksik(s.t, s.x === 'k' ? s.n : s.k), { tur:'es', n:Math.min(9, s.x === 'k' ? s.n : s.k), k:s.t, t:0, x:'t' }];
    const { X:[P, x], Y:[Q, k], c } = s;
    return s.x === 'x' ? [{ tur:'kiyas', X:[P, k + c], Y:[Q, k], f:c, x:'x' }, { ...s, X:[Q, x], Y:[P, k] }] : s.x === 'y' ? [{ tur:'kiyas', X:[P, x], Y:[Q, x - c], f:c, x:'y' }, { ...s, X:[Q, x * c], Y:[P, x], x:'x' }] : [{ tur:'kiyas', X:[P, x], Y:[Q, k], f:x - k, x:'f' }, { ...s, X:[Q, x], Y:[P, k] }];
  })();
  return [s, ...Y].map((y) => V.serit(y));
}
/** 1. sınıf: hikâye hangi işlemi gerektiriyor, hangi işlem öbürünü geri alıyor? (1.2.1) */
export const hikaye1 = {
  islem:() => { const p = problemUret(bir(['ek-son', 'az-son', 'but', 'fark']), 1), t = p.op === '+'; return { ...S(`${hikaye(p)}Hangi işlem gerekir?`, t ? 'Toplama' : 'Çıkarma', ['Toplama', 'Çıkarma'], `${{ 'ek-son':'Üstüne geliyor; toplarız.', 'az-son':'Bir kısmı gidiyor; çıkarırız.', but:'Bir araya geliyorlar; toplarız.', fark:'Aradaki farkı arıyoruz; çok olandan az olanı çıkarırız.' }[p.tur]} ${p.coz}`), bak:p.bak }; },
  bul:() => problemSoru(problemUret(bir(['ek-gel', 'az-git', 'par', 'fark']), 1)),
  ters:() => { const p = problemUret(bir(['ek-gel', 'par']), 1), { p:a, q:b, b:t } = p.serit; return { ...S(`${hikaye(p)}<b>${a} + ? = ${t}</b><br>Boşluğu hangi işlemle buluruz?`, `${t} − ${a} = ${b}`, [`${t} + ${a} = ${t + a}`, `${a} + ${a} = ${a + a}`], 'Toplamada eksik parçayı çıkarma bulur.'), bak:p.bak }; },
};
/** Resme uyan hikâye (3.2.7, 4.2.8) */
export const resimdenHikaye = (g) => {
  const [t, y1, y2] = bir([['fark', 'but', 'ek-son'], ['ek-gel', 'cok', 'ek-son'], ['cok', 'fark', 'az-son'], ['az-bas', 'az-son', 'fark']]);
  const p = problemUret(t, g), [u, v] = bilinen(p.serit), B = Math.max(u, v), K = Math.min(u, v);
  const resim = p.serit.X ? { ...p.serit, X:['Biri', p.serit.X[1]], Y:['Öbürü', p.serit.Y[1]] } : p.serit; // adlar doğru şıkkı ele vermesin
  const o = (x) => { const w = problemUret(x, g, x === 'fark' ? [B, K, B - K] : x === 'cok' ? [B + K, B, K] : x === 'az-son' ? [B - K, K] : [u, v]); return `${w.e} ${w.m}`; }; // aynı iki sayı, başka ilişki
  return { ...S('Hangi hikâye bu resme uyar? <b>?</b> aranan yerdir.', `${p.e} ${p.m}`, [o(y1), o(y2)], `${p.oz} ${p.coz}`, V.serit(resim)), bak:'Önce “?” yerine bak: aranan hepsi mi, bir parça mı, aradaki fark mı?' };
};
/** Problem kurma (3.2.7, 4.2.8) */
export const kurma = (g) => ({
  a:() => { const L = bir([
    ['Bir kalemin fiyatını ve kaç kalem aldığını biliyorum.', 'Toplam ne ödeyeceğimi', ['Kasadaki kişinin adını', 'Kalemin rengini']],
    ['Kitabın kaç sayfa olduğunu ve günde kaç sayfa okuduğumu biliyorum.', 'Kaç günde bitireceğimi', ['Kitabı kimin yazdığını', 'Sayfaların kalınlığını']],
    ['Otobüse binen ve inen yolcuların sayısını biliyorum.', 'Yolcu sayısının ne kadar değiştiğini', ['Otobüsün hızını', 'Yolcuların nereye gittiğini']],
    ['Toplam yumurta sayısını ve bir kutuya kaç yumurta sığdığını biliyorum.', 'Kaç kutu gerektiğini', ['Yumurtaların tazeliğini', 'Kutunun rengini']],
    ['Şimdi kumbarada kaç lira olduğunu ve bugün kaç lira attığımı biliyorum.', 'Dün kumbarada kaç lira olduğunu', ['Kumbaranın kaç yaşında olduğunu', 'Yarın ne alacağımı']],
    ['Benim ve arkadaşımın boyunu biliyorum.', 'Aramızda kaç santimetre fark olduğunu', ['Kimin daha hızlı koştuğunu', 'Arkadaşımın ağırlığını']],
    ['Benim kaç kartım olduğunu ve kardeşimin kartlarının benimkilerden kaç fazla olduğunu biliyorum.', 'Kardeşimin kaç kartı olduğunu', ['Kartların fiyatını', 'Kartları kimin yaptığını']],
  ]); return S(`${L[0]}<br>Bunlarla <b>neyi</b> bulabilirim?`, L[1], L[2], 'Bir problem, bilinenlerden aranana giden bir ilişki kurar.'); },
  b:() => { const z = Math.random(); if(z < .4) return resimdenHikaye(g); const a = r(3, 6), b = g === 3 ? r(4, 9) : r(12, 20), c = r(2, 9); return z < .7 ? S(`Hangi hikâye <b>${a} × ${b} + ${c}</b> işlemine uyar?`, `${a} paket var; her pakette ${b} bisküvi. Tabakta da ${c} bisküvi duruyor. Toplam kaç bisküvi var?`, [`${a} bisküvi vardı, ${b} tane daha aldım, ${c} tane yedim. Kaç kaldı?`, `${b} bisküviyi ${a} arkadaşa paylaştırdım. ${c} tane daha aldım.`], 'Çarpma eş grupları, toplama üstüne ekleneni anlatır.') : Yap(`Evde gördüğün bir şeyle <b>${a} × ${b} + ${c}</b> işlemine uyan bir problem kur ve birine sor.`, `Eş gruplar bul (raflar, paketler, sıralar), sonra üstüne ${c} tane ekle. Sorduğun kişi ${a * b + c} buluyorsa problemin tutuyor.`, 'Problemimi kurdum'); },
});
