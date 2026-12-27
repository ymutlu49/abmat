/* ABMATO — Takıldığınızda: ailenin zorlandığı altı an için kısa rehber.
   Uygulama (RehberView) ve site (/takildiginizda) aynı veriyi ve aynı çizimi kullanır.
   Sınır ve adımlar Maarif Modeli programından; örnekler, “eskiden” satırları ve evde yapılacaklar ABMATO’nundur.
   scripts/duzey-denetimi.mjs içindeki eşitlikleri ve öğrenme çıktısı kodlarını denetler. */

import { KONU, TEMA } from './rehber-konu.js';
import { V } from './oyun-gorsel.js';
import { TABLO_CIZIM, YANLIS_CIZIM, okulCizim } from './okul-cizim.js';
import { altYazi } from './etkinlik-cizim.js';

/** Okulda nasıl öğretiliyor? — sınıf → kartlar */
export const OKUL = {
  oo:[
    { ad:'Sayma', kod:'MAB.1', yas:'48-60', soru:'Kaç düğme var?', sinir:'36–48 ay 5’e, 48–60 ay 10’a, 60–72 ay 20’ye kadar nesne sayar.', adim:['Her nesneye bir kez dokunur, bir sayı söyler.', 'Son söylediği sayının “hepsi” demek olduğunu öğrenir.', 'Az sayıda nesneyi saymadan, bir bakışta söyler.'], eski:'Önce 100’e kadar ezbere saymak.', deyin:'Hepsi kaç tane? Nereden biliyorsun?', demeyin:'Hadi 100’e kadar say.' },
    { ad:'Ölçme', kod:'MAB.4', yas:'48-60', soru:'Hangisi uzun?', sinir:'Cetvel ve santimetre yok. Karşılaştırma var: boy, ağırlık, miktar, süre.', adim:['Çok farklı iki şeyin adını söyler: uzun, kısa. Ağır, hafif.', 'İkisini yan yana koyar; uçlarını aynı çizgiye getirir.', 'Yan yana gelemeyenleri iple ya da aynı bardakla karşılaştırır.', 'Aynı boy parçaları aralıksız dizip sayar.'], eski:'Cetvelde sondaki sayıyı okumak.', deyin:'Boylarına bakıyoruz. Nasıl koyarsak haksızlık olmaz?', demeyin:'Kaç santim?' },
    { ad:'Örüntü', kod:'MAB.4', yas:'60-72', soru:'Sırada ne var?', sinir:'Kuralı önce söyler, sonra sürdürür. 48 aydan sonra kendi örüntüsünü de kurar.', adim:['Kaşık, çatal, kaşık, çatal… Yinelenen parçayı bulur.', 'Aynısını başka eşyayla yapar.', 'Sürdürür; bozuk olanı bulur.', 'Kendi örüntüsünü kurar.'], eski:'Yalnız boncuk dizmek ya da boyamak.', deyin:'Yinelenen parça hangisi?', demeyin:'Sıradaki kaşık, koy.' },
    { ad:'Şekiller', kod:'MAB.9', yas:'48-60', soru:'Evde nerede daire var?', sinir:'Adını ezberlemek yetmez. Şekli değişik duruş ve boylarda tanır.', adim:['Çevresinde benzer şekli bulur.', 'Yan yatmış ya da ince uzun olanı da tanır.', '“Neden üçgen?” sorusunu kenar ve köşeyle anlatır.', 'Şekilleri birleştirip resim yapar.'], eski:'Yalnız düzgün duran üçgeni, kareyi göstermek.', deyin:'Bunu çevirirsem hâlâ üçgen mi?', demeyin:'Bu ters duruyor, üçgen değil.' },
  ],
  1:[
    { ad:'Toplama', kod:'MAT.1.2.1', masa:'onluk:8,5', soru:'8 + 5', sinir:'Toplam en çok 20.', adim:['Büyük sayıdan başlar: 8.', '8’i 10 yapmak için 5’in 2’sini alır: 8 + 2 = 10.', 'Kalan 3’ü ekler: 10 + 3 = 13.'], eski:'Hepsini baştan saymak ya da tabloyu ezberlemek.', deyin:'Hangi sayıdan başlarsan daha az sayarsın?', demeyin:'Parmakla sayma.' },
    { ad:'Çıkarma', kod:'MAT.1.2.1', masa:'dogru:20,17', soru:'17 − 4', sinir:'20’ye kadar sayılar, onluk bozmadan.', adim:['Önce nesneleri ayırır.', 'Sonra geriye sayar: 16, 15, 14, 13.', 'Toplamayla kontrol eder: 13 + 4 = 17.'], eski:'“Büyükten küçüğü çıkar.”', deyin:'4’e kaç eklersen 17 olur?', demeyin:'Küçükten büyük çıkmaz.' },
    { ad:'Eşittir işareti', kod:'MAT.1.2.3', masa:'terazi:5+3,6', soru:'5 + 3 = 6 + ▢', sinir:'Eşittir, “sonuç geliyor” demek değildir; “iki yan aynı değerde” demektir.', adim:['Dolu yanı bulur: 5 + 3 = 8.', 'Öbür yan da 8 olmalı: 6 + 2 = 8.', 'Kutuya 2 yazar.'], eski:'Eşittirden sonra cevabı yazmak.', deyin:'Terazi dengede mi?', demeyin:'Eşittirden sonra sonuç yazılır.' },
    { ad:'Sayıyı parçalama', kod:'MAT.1.1.2', soru:'7 düğme', sinir:'20’ye kadar nesne.', adim:['Bir bakışta 5’ini görür; yanında 2 tane daha var.', '7’yi başka türlü ayırır: 4 ile 3, 6 ile 1.', 'Baştan saymadan “7” der.'], eski:'Hepsini birer birer saymak.', deyin:'İçinde hangi parçaları gördün?', demeyin:'Baştan say, şaşırma.' },
    { ad:'Ölçme', kod:'MAT.1.1.8', soru:'Masa kaç karış?', sinir:'Cetvel, santimetre ve kilogram 2. sınıfta gelir.', adim:['Ölçmeden önce tahmin eder.', 'Karışlarını boşluk bırakmadan dizer.', 'Sayar ve tahminiyle karşılaştırır.'], eski:'Hemen cetvel tutmak.', deyin:'Benim karışımla ölçsek yine 6 mı çıkar?', demeyin:'Karışla olmaz, cetveli getir.' },
    { ad:'Şekiller', kod:'MAT.1.3.5', soru:'Bu kare mi?', sinir:'Üçgen, kare, dikdörtgen, çember.', adim:['Kenarlarını ve köşelerini sayar.', 'Kenarlar aynı boyda mı, köşeler kitap köşesi gibi mi, bakar.', 'Adını en son söyler.', 'Çevirince de aynı şekil olduğunu görür.'], eski:'Şeklin adını resimden ezberlemek.', deyin:'Kare olduğunu nereden anladın?', demeyin:'Bu yan duruyor, kare değil.' },
  ],
  2:[
    { ad:'Eldeli toplama', kod:'MAT.2.2.1', masa:'bloklar:0,5,13', soru:'36 + 27', sinir:'İki basamaklı sayılar.', adim:['Birlikleri toplar: 6 + 7 = 13.', '10 birliği 1 onlukla değiştirir; 3 birlik kalır.', 'Onlukları toplar: 3 + 2 + 1 = 6.', 'Sonuç 63. Zihinden: 36 + 4 = 40, 40 + 23 = 63.'], eski:'“Elde var 1.” Aynı şeydir; o 1, bir onluktur.', deyin:'Eldeki 1 aslında kaç tane?', demeyin:'Nedenini boş ver, eldeyi yaz.' },
    { ad:'Onluk bozarak çıkarma', kod:'MAT.2.2.1', masa:'bloklar:0,5,2', soru:'52 − 27', sinir:'10 TL ve 1 TL ile evde canlandırabilirsiniz.', adim:['2 birlikten 7 birlik alamaz.', 'Bir onluğu bozar: 4 onluk 12 birlik. Sayı hâlâ 52’dir.', '12 − 7 = 5 birlik, 4 − 2 = 2 onluk kalır.', 'Sonuç 25. Kontrol: 25 + 27 = 52.'], eski:'“Komşudan 1 aldım.” Alınan 1 değil, 10 birliktir.', deyin:'52’yi 4 onluk ve kaç birlikle gösterebilirsin?', demeyin:'Olmuyorsa ters çevir.' },
    { ad:'Çarpma', kod:'MAT.2.2.4', masa:'alan:4,3', soru:'4 × 3', sinir:'Çarpanlardan biri en çok 5.', adim:['4 tabağa üçer zeytin koyar.', 'Üçer sayar: 3, 6, 9, 12.', 'Toplama yazar: 3 + 3 + 3 + 3 = 12.', 'Kısaltır: 4 × 3 = 12.'], eski:'Tabloyu ezberden okumak.', deyin:'Kaç tabak var, her birinde kaç tane?', demeyin:'Önce tabloyu ezberle.' },
    { ad:'Bölme', kod:'MAT.2.2.4', masa:'alan:4,3', soru:'12 ÷ 3', sinir:'20’ye kadar, kalansız.', adim:['12 cevizi üçer üçer ayırır.', '12 − 3 − 3 − 3 − 3 = 0: dört kez çıkardı.', 'Sonuç 4. Kontrol: 4 × 3 = 12.'], eski:'Yalnız “içinde kaç kere var?” diye sormak.', deyin:'3 kişiye paylaştırsak kişi başı kaç düşer? Üçerli kaç grup olur?', demeyin:'Çarpmayı bilmiyorsan bölemezsin.' },
    { ad:'Onluk ve birlik', kod:'MAT.2.1.2', masa:'bloklar:0,4,7', soru:'47', sinir:'İki basamaklı sayılar.', adim:['47 çubuğu onar onar bağlar: 4 demet, 7 tek çubuk.', '4, onlar basamağındadır; değeri 40.', '40 + 7 = 47.'], eski:'“Onlar basamağında 4 var” deyip geçmek.', deyin:'47’deki 4, kaç çubuk demek?', demeyin:'Baştaki 4, sondaki 7; bu kadar.' },
    { ad:'Cetvelle ölçme', kod:'MAT.2.1.11', soru:'Kalem kaç cm?', sinir:'Metre ve santimetre; kilogram ve gram.', adim:['Önce tahmin eder.', 'Kalemin ucunu cetveldeki 0 çizgisine koyar.', 'Kaç aralık kapladığını bulur.', 'Tahminiyle karşılaştırır.'], eski:'Tahmin etmeden ölçmek, sondaki sayıyı okumak.', deyin:'Kalem hangi çizgiden başlıyor?', demeyin:'Bittiği yerdeki sayıyı söyle.' },
    { ad:'Yarım ve çeyrek', kod:'MAT.2.1.7', soru:'Çeyrek elma', sinir:'Sözle söylenir; 1/2 ve 1/4 yazımı 3. sınıfta gelir.', adim:['Bir bütünü iki eş parçaya böler: yarım.', 'Her yarımı yine ikiye böler: çeyrek.', '4 çeyrek ya da 2 yarım, 1 bütün eder.'], eski:'Hemen 1/4 yazmak.', deyin:'Parçalar eş mi? Nasıl anlarız?', demeyin:'Büyük yarısı senin olsun.' },
    { ad:'Saat', kod:'MAT.2.1.9', masa:'saat:450', soru:'7.30', sinir:'Tam, yarım ve çeyrek saatler.', adim:['Yelkovan 12’deyse saat tamdır.', 'Yarım tur döndüyse yarımdır: yelkovan 6’da.', 'O sırada akrep 7 ile 8’in ortasındadır.'], eski:'Dakikaları ezberden saymak.', deyin:'Akrep hangi sayıyı geçti?', demeyin:'Kısa kol 7’de, uzun kol 6’da; ezberle.' },
  ],
  3:[
    { ad:'Üç basamaklı toplama', kod:'MAT.3.2.2', masa:'bloklar:5,12,12', soru:'347 + 285', sinir:'Önce tahmin eder: 350 + 300 = 650 dolayında.', adim:['7 + 5 = 12: 2 yazar, 1 onluk taşır.', '4 + 8 + 1 = 13 onluk: 3 yazar, 1 yüzlük taşır.', '3 + 2 + 1 = 6 yüzlük.', 'Sonuç 632; tahmine yakın.'], eski:'Tahmin etmeden doğrudan alt alta yazmak.', deyin:'Sonuç aşağı yukarı kaç çıkmalı?', demeyin:'Tahmine gerek yok.' },
    { ad:'Sıfırlı çıkarma', kod:'MAT.3.2.2', masa:'bloklar:4,0,3', soru:'403 − 158', sinir:'Sayı farklı biçimlerde parçalanabilir.', adim:['Onluk yok; 1 yüzlüğü bozar: 3 yüzlük 10 onluk 3 birlik.', '1 onluğu bozar: 3 yüzlük 9 onluk 13 birlik.', '13 − 8 = 5, 9 − 5 = 4, 3 − 1 = 2.', 'Sonuç 245. Kontrol: 245 + 158 = 403.'], eski:'“Sıfır, komşusuna gider, o da komşusuna.”', deyin:'403’ü başka nasıl parçalarsın?', demeyin:'Sıfırdan 5 çıkmaz, 5 yaz.' },
    { ad:'Çarpma', kod:'MAT.3.2.4', masa:'bloklar:0,6,12', soru:'24 × 3', sinir:'Parçalayıp toplar.', adim:['20 × 3 = 60.', '4 × 3 = 12.', '60 + 12 = 72.'], eski:'Doğrudan alt alta yazmak. O da aynı sonucu verir: eldeki 1, bir onluktur.', deyin:'Hangi parçası kolay?', demeyin:'Elde 1’i yaz, geç.' },
    { ad:'Kalanlı bölme', kod:'MAT.3.2.4', soru:'50 ÷ 4', sinir:'Bölünen en çok 100.', adim:['10 grup alır: 10 × 4 = 40; geriye 10 kalır.', '2 grup daha: 2 × 4 = 8; geriye 2 kalır.', 'Bölüm 12, kalan 2.', 'Kontrol: 12 × 4 + 2 = 50.'], eski:'Her adımda tek rakam indirmek.', deyin:'Kalan, bölenden büyük olabilir mi?', demeyin:'Kalanı boş ver.' },
    { ad:'Kesir', kod:'MAT.3.1.9', masa:'kesir:1/4', soru:'Dörtte bir', sinir:'Kesir, eş parçalarla başlar.', adim:['Kâğıdı ikiye katlar, bir daha katlar.', '4 eş parça olur; her biri dörtte birdir.', 'Parçalar eş değilse “dörtte bir” demez.'], eski:'Yalnız “üstte bir, altta dört” diye yazmak.', deyin:'Bu paylaşım adil mi?', demeyin:'Kesir iki sayıdır.' },
    { ad:'Pay ve payda', kod:'MAT.3.1.11', masa:'kesir:3/4', soru:'3/4', sinir:'Şekil üzerinde ve 0 ile 1 arasındaki sayı doğrusunda.', adim:['Payda, bütünün kaç eş parçaya bölündüğünü söyler: 4.', 'Her parça dörtte birdir.', 'Pay, kaç parça alındığını söyler: üç tane dörtte bir.', 'Sayı doğrusunda 0’dan üç adım gider.'], eski:'“Üstteki pay, alttaki payda” diye ezberlemek.', deyin:'Burada kaç tane dörtte bir var?', demeyin:'Üstünü altına böl.' },
    { ad:'Saat', kod:'MAT.3.1.12', masa:'saat:285', soru:'4.45', sinir:'Kollu saat ve rakamlı saat birlikte.', adim:['Akrebe bakar: 4’ü geçti, 5’e varmadı. Saat 4.', 'Yelkovana bakar: 9’un üstünde. Beşer sayar: 45 dakika.', 'Yazar: 4.45. Söyler: beşe çeyrek var.'], eski:'Önce uzun kolu okumak.', deyin:'Akrep 5’e vardı mı?', demeyin:'Kısa kol 5’e yakın, saat 5.' },
    { ad:'Çevre', kod:'MAT.3.3.4', soru:'Kitabın çevresi', sinir:'Önce karış, kalem gibi araçlarla; sonra santimetreyle.', adim:['Önce tahmin eder.', 'Kenarları sırayla ölçer: 20, 15, 20, 15 santimetre.', 'Toplar: 70 santimetre.', 'Tahminiyle karşılaştırır.'], eski:'Çevre formülünü ezberlemek.', deyin:'Parmağını etrafında gezdir. Nerede başladın, nerede bitti?', demeyin:'Formülü yaz, geç.' },
  ],
  4:[
    { ad:'Zihinden çıkarma', kod:'MAT.4.2.1', soru:'4006 − 1738', sinir:'Yazılı yol da aynı sonucu verir.', adim:['Üstüne ekleyerek gider: 1738 + 262 = 2000.', '2000 + 2006 = 4006.', '262 + 2006 = 2268.'], eski:'Hep alt alta yazmak.', deyin:'1738’den 4006’ya nasıl gidersin?', demeyin:'Kâğıtsız yapılmaz.' },
    { ad:'Çarpmayı tahmin', kod:'MAT.4.2.3', soru:'198 × 31', sinir:'Tahmin, büyük yanlışları yakalar.', adim:['Yuvarlar: 200 × 30 = 6000.', 'Hesaplar: 198 × 31 = 6138.', 'İkisi yakın; sonuç akla yatkın.'], eski:'Sonucu öğretmene kontrol ettirmek.', deyin:'Binlerce mi olmalı, yüzlerce mi?', demeyin:'Tahmin, bilmeyenin işidir.' },
    { ad:'Bölme', kod:'MAT.4.2.5', soru:'738 ÷ 6', sinir:'Önce bölümün kaç basamaklı olacağını söyler.', adim:['7 yüzlük 6’ya bölünür: 1 yüzlük; kalan 1 yüzlük 10 onluk olur.', '13 onluk: 2 onluk; kalan 1 onluk 10 birlik olur.', '18 birlik: 3 birlik.', 'Sonuç 123. Kontrol: 123 × 6 = 738.'], eski:'“Rakamı indir.” İnen rakamın değeri vardır: onluk ya da birlik.', deyin:'Bölüm kaç basamaklı olacak?', demeyin:'Sığmıyorsa atla. (612 ÷ 6 = 102; 12 değil.)' },
    { ad:'Kesirlerle toplama', kod:'MAT.4.1.11', masa:'kesir:2+3/8', soru:'2/8 + 3/8', sinir:'Paydalar eş.', adim:['Parçaların boyu aynı: hepsi sekizde bir.', 'Parçaları sayar: 2 + 3 = 5.', 'Sonuç 5/8.'], eski:'“Payda ortak, payları topla.” Kural doğrudur; nedeni parça boyunun aynı kalmasıdır.', deyin:'Dilimlerin boyu değişti mi?', demeyin:'Üstü üstle, altı altla topla.' },
    { ad:'Büyük sayılar', kod:'MAT.4.1.1', soru:'305\u00A0042', sinir:'En çok altı basamak.', adim:['Sağdan üçer üçer ayırır: 305 ve 042.', 'İlk bölüğü okur: üç yüz beş bin.', 'İkinciyi okur: kırk iki.', 'Boş basamağa 0 yazar; 0 yerini korur.'], eski:'Basamak adlarını ezberden sıralamak.', deyin:'Bu sayıda kaç tane bin var?', demeyin:'Sıfırları okuma, atla.' },
    { ad:'Kesirleri karşılaştırma', kod:'MAT.4.1.8', masa:'kesir:1/4,1/6', soru:'1/4 mü, 1/6 mı?', sinir:'Yalnız birim kesirler ya da paydası aynı olan kesirler.', adim:['Aynı boy iki şerit alır.', 'Birini 4, öbürünü 6 eş parçaya böler.', 'Parça sayısı artınca parça küçülür: 1/4 daha büyük.', 'Paydalar aynıysa paya bakar: 5/8, 3/8’den büyük.'], eski:'Payda eşitlemek. Bu, ileriki yılların konusudur.', deyin:'Pastayı 4 kişi mi bölüşsün, 6 kişi mi? Dilim ne zaman büyük olur?', demeyin:'6 büyük, demek ki 1/6 büyük.' },
    { ad:'Denk kesirler', kod:'MAT.4.1.7', masa:'kesir:1/2,2/4', soru:'1/2 = 2/4', sinir:'Kâğıt şerit katlayarak başlar.', adim:['Şeridi ikiye katlar, yarısını boyar: 1/2.', 'Bir daha katlar: boyalı yer şimdi 2/4.', 'Bir daha katlar: 4/8. Boyalı yer hiç değişmedi.'], eski:'“Üstünü de altını da 2 ile çarp” kuralıyla başlamak.', deyin:'Boyalı yer büyüdü mü?', demeyin:'Kuralı ezberle, yeter.' },
    { ad:'Bir çokluğun kesri', kod:'MAT.4.1.10', soru:'20 cevizin 3/5’i', sinir:'Payı paydasından küçük kesirler.', adim:['20 cevizi 5 eş gruba ayırır: her grupta 4 ceviz.', '3 grubu alır: 3 × 4 = 12.', 'Tersini de bulur: 3/5’i 12 ise 1/5’i 4, tamamı 20.'], eski:'“Paydaya böl, payla çarp.” Kural doğrudur; nedenini gruplar gösterir.', deyin:'Bir grupta kaç ceviz var?', demeyin:'Böl, çarp; gerisini sorma.' },
    { ad:'Alan ve çevre', kod:'MAT.4.3.4', masa:'alan:3,4', soru:'3 sıra, dörder kare', sinir:'Alan, birim kareler sayılarak bulunur. Santimetrekare ve formül yok.', adim:['Alan: kaplayan kareleri sayar. 3 sıra, dörder kare: 12 kare.', 'Çevre: kenarlarından dolaşır. 3 + 4 + 3 + 4 = 14 birim.', 'Biri kapladığı yer, öbürü etrafıdır.'], eski:'“Kısa kenar çarpı uzun kenar” diye başlamak.', deyin:'Yerini mi kaplıyoruz, etrafını mı dolaşıyoruz?', demeyin:'Çarparsan alan, toplarsan çevre.' },
    { ad:'Açı', kod:'MAT.4.3.7', soru:'Dar mı, geniş mi?', sinir:'Açıölçer tanıtılır ama onunla ölçme yapılmaz.', adim:['Kapıyı açar: açı, ne kadar döndüğüdür.', 'Kâğıdın köşesini dik açı olarak kullanır.', 'Köşeden küçükse dar, büyükse geniş açı der.'], eski:'Açıölçerle derece okumak.', deyin:'Kollarını uzatsam açı büyür mü?', demeyin:'Kolu uzun olan daha büyük.' },
    { ad:'Birim çevirme', kod:'MAT.4.1.13', soru:'2 m 35 cm', sinir:'Kilometre, metre, santimetre, milimetre; ton, kilogram, gram.', adim:['1 metre 100 santimetredir; ölçerek görür.', '2 metre 200 santimetre eder.', '200 + 35 = 235 santimetre.'], eski:'“Bir basamak inince sıfır ekle” merdiveni.', deyin:'Aynı masayı santimetreyle ölçsek sayı büyür mü, küçülür mü?', demeyin:'Aşağı inerken çarp, yukarı çıkarken böl.' },
  ],
};
/* Konular programdaki sırayla görünür */
/** Ailenin en çok sorduğu konular; arama ekranında düğme olarak çıkar */
export const SIK = Object.fromEntries(Object.entries(OKUL).map(([g, L]) => [g, L.map((x) => x.ad)]));
for(const g in KONU) OKUL[g].push(...KONU[g]);
for(const g of [1, 2, 3, 4]) OKUL[g].sort((a, b) => a.kod.localeCompare(b.kod, 'tr', { numeric:true }));

/** Bu yanlış ne anlatıyor? */
const bag = (u, ad) => `<a href="https://doi.org/${u}" rel="noopener" target="_blank">${ad}</a>`;
const YANLIS_KANIT = bag('10.29299/kefad.995959', 'Önal ve Aydın (2022)') + ' 1. ve 2. sınıftan 327 çocuğun matematik defterini inceledi. 2. sınıfta en sık yanlış, büyük rakamdan küçüğü çıkarmaktı. ' + bag('10.1177/0022219409335211', 'Raghubar ve arkadaşları (2009)') + ' 3. ve 4. sınıftan 291 çocuğu inceledi; çıkarmada en sık yanlış yine buydu. Bir yanlışı ancak iki soruda görünce yerleşik saydılar. Buradaki sorular ve öneriler ABMATO’nundur; etkileri ayrıca denenmedi.';
export const YANLIS = [
  { id:'sayma', s:'oo', kod:'MAB.1', yas:'48-60', gor:'5 kaşığa “altı” diyor.', dus:'Birini iki kez saymış olabilir.', sor:'Ayıcık saysın, sen bak: doğru mu saydı?', yap:'Sayılan kaşığı kenara çekin.' },
  { id:'kackac', s:'oo', kod:'MAB.1', yas:'48-60', gor:'Saydı; “Kaç tane?” deyince baştan sayıyor.', dus:'Son söylenen sayının hepsini anlattığını henüz kurmamış olabilir.', sor:'Hepsi kaç?', yap:'Siz sayın; son sayıda elinizle hepsinin çevresini dolaşın.' },
  { id:'uzun', s:'oo', kod:'MAB.4', yas:'48-60', gor:'Seyrek dizilen beş kaşığı, sık dizilen beşten çok sanıyor.', dus:'Uzunluğa bakıyor.', sor:'Birer birer eşlesek artan olur mu?', yap:'Kaşıkları karşılıklı eşleyin, sonra yeniden yayın.' },
  { id:'hiza', s:'oo', kod:'MAB.4', yas:'48-60', gor:'Kaydırılan kaşığa “uzun oldu” diyor.', dus:'Yalnız ileride duran uca bakıyor.', sor:'Haksızlık olmasın; nasıl koyalım?', yap:'İki kaşığın uçlarını masanın kenarına dayayın, sonra karşılaştırın.' },
  { id:'ters', s:'oo', kod:'MAB.3', yas:'48-60', gor:'Ucu aşağı bakan üçgene “üçgen değil” diyor.', dus:'Üçgeni hep aynı duruşta görmüş olabilir.', sor:'Kâğıdı çevirdim. Köşeleri hâlâ üç tane mi?', yap:'Kâğıttan bir üçgen kesin. Çevirin, her duruşta köşelerine dokunup sayın.' },
  { id:'ustune', s:'1', kod:'MAT.1.2.1', masa:'dogru:20,8', gor:'8 + 3 = 10 yazıyor.', yanlis:1, dus:'8’i de saymış: 8, 9, 10.', sor:'8 cebinde. Bir tane eklersen kaç?', yap:'Sayı yolunda taşı 8’e koyun; ilk adım 9’dur.' },
  { id:'geri', s:'1', kod:'MAT.1.2.1', masa:'dogru:20,9', gor:'9 − 3 = 7 yazıyor.', yanlis:1, dus:'Geri sayarken 9’u da saymış: 9, 8, 7.', sor:'9 cevizin var. Birini verirsen kaç kalır?', yap:'Sayı yolunda taşı 9’a koyun; ilk geri adım 8’dir.' },
  { id:'eksiktop', s:'1', kod:'MAT.1.2.4', masa:'onluk:5,7', gor:'5 + ▢ = 12 sorusuna 17 yazıyor.', dus:'+ işaretini görüp toplamış.', sor:'5 fasulyen var, 12 olsun istiyorsun. Kaç tane gerek?', yap:'5 ile başlayıp 12 olana kadar ekleyin.' },
  { id:'bastaki', s:'1', kod:'MAT.1.2.4', gor:'▢ − 4 = 6 sorusuna 2 yazıyor.', dus:'− işaretini görüp çıkarmış.', sor:'Birinden 4 gitti, 6 kaldı. Başta daha mı çoktu, daha mı az?', yap:'Olayı geri sarın: 6 + 4 = 10.' },
  { id:'esittir', s:'1', kod:'MAT.1.2.3', masa:'terazi:5+3,2', gor:'5 + 3 = ▢ + 2 sorusunda kutuya 8 yazıyor.', dus:'“Eşittirden sonra sonuç gelir” diye düşünüyor.', sor:'İki yan dengede mi?', yap:'Ara sıra ters yazın: 8 = 5 + 3.' },
  { id:'bozma', s:'2', kod:'MAT.2.2.1', masa:'bloklar:0,5,2', gor:'52 − 27 = 35 yazıyor.', yanlis:1, dus:'Her basamakta büyükten küçüğü çıkarmış.', sor:'35’e 27 eklersen 52 olur mu?', yap:'52’yi 4 onluk 12 birlik yapın; 12 − 7 = 5.' },
  { id:'elde', s:'2', kod:'MAT.2.2.1', masa:'bloklar:0,5,13', gor:'36 + 27 = 53 yazıyor.', yanlis:1, dus:'Birliklerden bir onluk daha çıkmış; onu eklemeyi unutmuş.', sor:'6 ile 7 kaç eder? İçinde bir onluk var mı?', yap:'Önce onlukları, sonra birlikleri toplayın: 50 + 13 = 63.' },
  { id:'duydugu', s:'2', kod:'MAT.2.1.2', masa:'bloklar:0,4,6', gor:'“Kırk altı”yı 406 yazıyor.', dus:'Duyduğunu sırayla yazmış: 40, sonra 6.', sor:'Kaç onluk, kaç birlik var?', yap:'4 onluk ve 6 birliği yan yana koyup rakamlarını yazın.' },
  { id:'eksikcarpan', s:'2', kod:'MAT.2.2.5', gor:'3 × ▢ = 12 sorusuna 36 yazıyor.', dus:'× işaretini görüp çarpmış.', sor:'3 tabakta 12 zeytin var. Bir tabakta kaç tane?', yap:'Zeytinleri üç tabağa dağıtın.' },
  { id:'cetvel', s:'2', kod:'MAT.2.1.11', gor:'Cetvelde 2’den 7’ye uzanan kaleme “7 santimetre” diyor.', dus:'Yalnız bittiği yerdeki sayıyı okumuş.', sor:'Kalem nereden başlıyor?', yap:'Parmağınızla çizgiden çizgiye atlayıp sayın: 5 atlayış, 5 santimetre.' },
  { id:'bosonluk', s:'3', kod:'MAT.3.1.1', masa:'bloklar:3,0,2', gor:'3 yüzlük 2 birliği 32 yazıyor.', dus:'Boş onluğu atlamış.', sor:'Hiç onluk yoksa oraya ne yazarız?', yap:'302’yi basamak kartlarıyla kurun.' },
  { id:'fazla', s:'3', kod:'MAT.3.2.6', gor:'Hikâyede “fazla” gördü, hemen topladı.', dus:'İşlemi olaya değil, sözcüğe göre seçmiş.', sor:'Hikâyeyi sayı söylemeden anlat. Kimde çok?', yap:'Önce çizin, sonra işlemi seçin.' },
  { id:'kalan', s:'3', kod:'MAT.3.2.6', gor:'14 çocuk dörderli oturacak. “3 masa yeter” diyor.', dus:'Doğru bölmüş; artan 2 çocuğu düşünmemiş.', sor:'Üç masaya kaç çocuk sığar? Kalanlar nereye oturur?', yap:'14 fasulyeyi dörderli ayırın. Artanlara da bir masa açın: 4 masa.' },
  { id:'esparca', s:'3', kod:'MAT.3.1.9', gor:'Eş olmayan 4 parçadan birine “dörtte bir” diyor.', dus:'Yalnız parça sayısına bakıyor.', sor:'Bu paylaşım adil mi?', yap:'Kâğıdı katlayarak eş parçalar yapın.' },
  { id:'sifirdan', s:'3', kod:'MAT.3.1.11', masa:'dogru:1,3/4', gor:'Sayı doğrusunda 3/4’ü 2/4’ün yerine işaretliyor.', yanlis:1, dus:'0’daki çizgiyi de saymış: bir, iki, üç.', sor:'0’dan kaç parça ilerledin?', yap:'Parmağınızı 0’a koyun. İlk parçanın sonunda “bir” deyin.' },
  { id:'saatoku', s:'3', kod:'MAT.3.1.12', masa:'saat:285', gor:'Saat 4.45’e “beşi kırk beş geçiyor” diyor.', dus:'Akrebin yaklaştığı sayıyı okumuş.', sor:'Akrep 5’e vardı mı, varmak üzere mi?', yap:'Kollu saatte yelkovanı yavaşça çevirin; akrebin nasıl ilerlediğini izlesin.' },
  { id:'altmis', s:'3', kod:'MAT.3.1.13', masa:'saat:80', gor:'“1 saat 20 dakika kaç dakika?” sorusuna 120 yazıyor.', dus:'Bir saati 100 dakika saymış.', sor:'Yelkovan bir tur atınca kaç dakika geçer?', yap:'60 dakikadan başlayın, 20 dakika ekleyin: 80 dakika.' },
  { id:'zincir', s:'3', kod:'MAT.3.2.8', gor:'5 + 6 = 11 − 2 = 9 yazıyor.', yanlis:1, dus:'Hesabı doğru. Eşittiri “sonra” gibi kullanmış.', sor:'En baştaki ile en sondaki aynı mı?', yap:'Her adımı yeni satıra yazın: 5 + 6 = 11. Altına 11 − 2 = 9.' },
  { id:'bolumsifir', s:'4', kod:'MAT.4.2.5', gor:'612 ÷ 6 = 12 yazıyor.', yanlis:1, dus:'Onluklar bölünmeyince geçmiş.', sor:'Bölüm kaç basamaklı olmalı?', yap:'Kontrol edin: 12 × 6 = 72. Doğrusu 102.' },
  { id:'sifirsay', s:'4', kod:'MAT.4.2.4', gor:'50 × 20 = 100 yazıyor.', yanlis:1, dus:'“Sıfırları sona ekle” derken bir sıfırı eksik yazmış.', sor:'50 × 2 kaç eder? 50 × 20 de aynı olabilir mi?', yap:'Adım adım gidin: 50 × 2 = 100. Onun 10 katı 1000.' },
  { id:'kesirbuyuk', s:'4', kod:'MAT.4.1.8', masa:'kesir:1/8,1/4', gor:'1/8’in 1/4’ten büyük olduğunu söylüyor.', dus:'8, 4’ten büyük diye düşünüyor.', sor:'Pizza 8 kişiye mi, 4 kişiye mi bölünürse dilim büyür?', yap:'İki şeridi 4 ve 8 eş parçaya katlayıp üst üste koyun.' },
  { id:'denk', s:'4', kod:'MAT.4.1.7', masa:'kesir:1/2,2/4', gor:'2/4’ün 1/2’den büyük olduğunu söylüyor.', dus:'Sayılar büyüyünce kesir de büyür sanıyor.', sor:'Kâğıdı bir daha katladık. Boyalı yer büyüdü mü?', yap:'Kâğıdı ikiye katlayıp yarısını boyayın. Bir daha katlayın, boyalı yere birlikte bakın.' },
  { id:'kesirtop', s:'4', kod:'MAT.4.1.11', masa:'kesir:2+3/8', gor:'2/8 + 3/8 = 5/16 yazıyor.', yanlis:1, dus:'Payı ve paydayı ayrı sayılar gibi toplamış.', sor:'2 dilim, 3 dilim daha. Dilimlerin boyu değişti mi?', yap:'Sekizde birleri sayın: 5 tane sekizde bir.' },
  { id:'basdeger', s:'4', kod:'MAT.4.1.2', gor:'538\u00A0214 sayısındaki 3 için “değeri 3” diyor.', dus:'Rakamı söylemiş; durduğu basamağa bakmamış.', sor:'3 hangi basamakta? Orada bir tanesi kaç eder?', yap:'3 tane on bini yazın: 30\u00A0000. Sonra 8’in basamak değerini o bulsun.' },
  { id:'cevrealan', s:'4', kod:'MAT.4.3.4', gor:'“Alanı aynıysa çevresi de aynıdır” diyor.', dus:'Kapladığı yer ile etrafını aynı şey sanıyor.', sor:'Kaç kare kaplıyor? Etrafı kaç birim?', yap:'6 eş kâğıdı bir kez tek sıra, bir kez iki sıra dizin. İkisinin de etrafını iple dolaşın.' },
  { id:'acikol', s:'4', kod:'MAT.4.3.7', gor:'Kolları uzun çizilen açıya “daha büyük” diyor.', dus:'Açıklığa değil, çizginin boyuna bakıyor.', sor:'Kolları kısaltsak açıklık değişir mi?', yap:'İki kalemle bir açı yapın. Kalemleri daha uzunlarıyla değiştirin; açıklık aynı kalsın.' },
  { id:'bilesik', s:'4', kod:'MAT.4.1.6', masa:'dogru:2,5/4', gor:'“5/4 diye kesir olmaz” diyor.', dus:'Kesri hep birden küçük sanıyor.', sor:'5 çeyrek ekmek kaç ekmek eder?', yap:'Çeyrekleri dörderli toplayın: 1 bütün, 1 çeyrek.' },
];

/** Ödevde takılınca */
export const ODEV = {
  giris:'Ödev çocuğunuzun işi. Sizin işiniz yanında durmak ve soru sormak.',
  basamak:[
    ['Bekleyin', 'Biraz düşün, ben buradayım.'],
    ['Anlattırın', 'Soru senden ne istiyor? Kendi cümlenle söyle.'],
    ['Gösterttirin', 'Bunu çizebilir misin? Fasulyeyle de olur.'],
    ['Küçültün', 'Sayılar küçük olsaydı? 48 ÷ 4 yerine: 8 cevizi 4 kişiye nasıl paylaştırırsın?'],
    ['İşaretleyip bırakın', 'Yanına soru işareti koyalım, öğretmenine soralım.'],
  ],
  konusma:{ soru:'34 + 28', cevap:'512', satir:[
    ['siz', 'Aşağı yukarı kaç olmalı? 30 ile 30 kaç eder?'], ['çocuk', '60.'], ['siz', '512, 60’a yakın mı?'], ['çocuk', 'Değil.'],
    ['siz', '4 ile 8’i toplayınca ne yaptın?'], ['çocuk', '12 yazdım.'], ['siz', '12’nin içinde kaç onluk var?'], ['çocuk', 'Bir. O zaman 62!'],
  ] },
  yapmayin:['Kalemi elinden almayın.', 'Çağrılmadan düzeltmeyin; önce “Bunu nasıl buldun?” deyin.', 'Kardeşiyle ya da arkadaşıyla karşılaştırmayın.'],
  dur:'Ağlıyorsa ya da aynı soruda üçüncü kez takıldıysa bırakın: “Bugünlük yeter, öğretmenine not yazalım.”',
  not:'Merhaba, ödevde … sorusunda takıldık. Çizerek denedik, … kısmını yapabildi. Sınıfta kullandığınız yolu bir örnekle gösterebilir misiniz?',
  kendin:'Konuyu siz de bilmiyorsanız sorun değil: “Ben bunu bilmiyorum, sen bana anlat.” Bu da yardımdır.',
  kanit:'Araştırmalarda ödeve daha çok karışmak daha yüksek başarıyla birlikte görülmüyor; çocuğun kendi yolunu denemesine yer açan destek olumlu ilişkili. Bunlar birlikte görülme bulgularıdır, neden-sonuç göstermez.',
};

/** Çarpım tablosu yolu */
export const TABLO = {
  giris:'Tablo bir günde ezberlenmez; bilinenden türetilir. Günde 5 dakika yeter.',
  yol:[
    ['2, 5 ve 10', 'İkiye katla; onar say. 5 katı, 10 katının yarısıdır.', '10 × 6 = 60, 5 × 6 = 30', 2],
    ['Yerini değiştir', 'Birini bilen ötekini de bilir. Öğrenilecek işlem sayısı yarıya yaklaşır.', '3 × 8 = 8 × 3', 2],
    ['4 katı', 'İki kez ikiye katla.', '2 × 7 = 14, 4 × 7 = 28', 2],
    ['3 katı', 'İki katına bir kat daha ekle.', '2 × 6 + 6 = 18', 2],
    ['9 katı', '10 katından bir kat geri al.', '10 × 7 − 7 = 63', 3],
    ['6, 7 ve 8 katı', '5 katına kalanı ekle.', '5 × 8 + 2 × 8 = 56', 3],
  ],
  gunluk:['Kartların çoğu bildikleri olsun; iki üç tane yeni koyun.', 'Soruyu gösterin ve bekleyin. Önce hatırlamaya çalışsın.', 'Takılırsa cevabı değil, yolu sorun: “Hangisinden gidersin?”', 'Yanlışsa birlikte düzeltin ve nasıl bulduğunu söylesin.', 'Ertesi gün ve birkaç gün sonra yine sorun.'],
  sure:'Süre tutmayın. Çocuk kendisi isterse, anladıktan sonra deneyebilir; kaygılanıyorsa hiç denemeyin.',
  sinir:'Programda 2. sınıfta 5 katına kadar, 3. sınıfta 10 katına kadar çalışılır.',
  kanit:'48 çocukla yapılan küçük bir çalışmada kartla hatırlamaya çalışmak, yüksek sesle tekrarlamaktan daha çok işe yaradı.',
};

/** “Matematiği sevmiyorum” */
export const SEVMIYOR = {
  ilk:'“Bugün zor geçmiş. En zoru neresiydi?” Önce dinleyin; ikna etmeye çalışmayın.',
  neden:[
    ['“Kesirler çok saçma.”', 'Tek bir konu oturmamış olabilir.', '“Bu yanlış ne anlatıyor?” bölümünden o konuya bakın.'],
    ['“Hep en son ben bitiriyorum.”', 'Hız baskısı hissediyor olabilir.', 'Evde süreyi kaldırın, öğretmeniyle konuşun.'],
    ['“Ben aptalım.”', 'Bir zorluğu kendine yormuş.', '“Bu konu henüz oturmadı. Hangi adıma kadar tamam?”'],
    ['“Çok sıkıcı.”', 'Kolay geliyor olabilir.', 'Etkinliklerin “Kolay geldiyse” hâlini deneyin.'],
    ['Karın ağrısı, ağlama, okula gitmek istememe', 'Kaygı olabilir.', 'Öğretmeni ve okulun rehber öğretmeniyle konuşun.'],
    ['Uzun süredir her sayı işinde zorlanma', 'Öğrenme güçlüğü olabilir; bunu yalnız uzman söyler.', 'Akademi’deki “Gözlem Listesi”ni açın.'],
  ],
  soz:[
    ['Ben de yapamazdım, bizde yok.', 'Ben de zorlanırdım; gel birlikte bakalım.'],
    ['Çok zekisin.', 'Çizerek denemen işe yaradı.'],
    ['Ama matematik çok eğlenceli!', 'Sevmek zorunda değilsin. Takıldığın yeri kolaylaştırabiliriz.'],
  ],
  hafta:['1. hafta: kutu oyunu, mutfak, yapı. Okul konusuna benzemeyen şeyler.', '2. hafta: çocuğun sevdiği konu (futbol puanı, tarif, müzik) ve takıldığı konunun bir basamak kolayı.', 'Haftada üç dört kez, 5–10 dakika. Ödevden ayrı bir zamanda.'],
  bak:'İki hafta sonra “Sevdi mi?” diye değil, “Başlaması kolaylaştı mı?” diye bakın.',
  kanit:'Bu konuşmanın matematiği sevdirdiğini gösteren bir deney bulamadık. Öneriler, aile tepkileri ve duygu üzerine yapılan ilişki çalışmalarına dayanıyor.',
};

/** Problemi anlamıyor: beş adım ve sorulan yeri değişen hikâyeler. tur: [ad, sınıf, hikâye, şerit, sanılan, söz, işlem] */
export const PROBLEM = {
  giris:'Hesabı yapabiliyor ama problemde duruyorsa, takıldığı yer hikâye olabilir. İşlemi söylemeyin; hikâyeyi birlikte kurun.',
  basamak:[
    ['Sayısız okuyun', 'Sayıların üstünü kapatalım. Ne olmuş?'],
    ['Ayırın', 'Neyi biliyoruz? Neyi arıyoruz?'],
    ['Oynayın ya da çizin', 'Bunu fasulyeyle gösterir misin? Şeride çizsek “?” nereye gelir?'],
    ['İşlemi o seçsin', 'Hangi işlem uyar? Neden?'],
    ['Hikâyeye geri koyun', 'Bulduğun sayıyı hikâyede oku. Olabilir mi?'],
  ],
  tur:[
    ['Kaç tane geldi?', 1, 'Sepette 5 ceviz vardı. Elif biraz daha koydu. Şimdi 8 ceviz var. Elif kaç ceviz koydu?', { tur:'parca', b:8, p:5, q:3, x:'q' }, '“Koydu” sözünü görüp 5 ile 8 sayısını toplar.', 'Sepette şimdi 13 ceviz mi var?', '8 − 5 = 3'],
    ['Kaç tane fazla?', 1, 'Ali 9 yaprak, Ece 6 yaprak topladı. Ali kaç yaprak fazla topladı?', { tur:'kiyas', X:['Ali', 9], Y:['Ece', 6], f:3, x:'f' }, '“Fazla” sözünü görüp toplar.', 'İkisininkini yan yana dizelim. Eşi olmayan kaç yaprak var?', '9 − 6 = 3'],
    ['Başta kaç vardı?', 2, 'Can kumbarasından 15 lira harcadı. 20 lirası kaldı. Başta kaç lirası vardı?', { tur:'parca', b:35, p:15, q:20, x:'b' }, '“Harcadı” sözünü görüp çıkarır.', 'Filmi geri saralım. Harcadığı para geri gelse kaç lira olur?', '20 + 15 = 35'],
    ['Eşit paylaşma ve gruplama', 2, '12 kurabiye var. Her tabağa 3 kurabiye konuyor. Kaç tabak gerekir?', { tur:'es', n:4, k:3, t:12, x:'n' }, '12 ile 3 sayısını çarpar ya da çıkarır.', 'Bir tabağı kur. Kaç kurabiye kaldı? Bir tabak daha kur.', '12 ÷ 3 = 4'],
    ['Yanıltan “fazla”', 3, 'Defne 120 sayfa okudu. Defne, Mert’ten 35 sayfa fazla okudu. Mert kaç sayfa okudu?', { tur:'kiyas', X:['Defne', 120], Y:['Mert', 85], f:35, x:'y' }, '“Fazla” sözünü görüp toplar.', 'Kim daha çok okudu? Mert’in sayısı büyük mü olmalı, küçük mü?', '120 − 35 = 85'],
    ['Katı mı, fazlası mı?', 3, 'Rojin 6 ceviz topladı. Baran, Rojin’in 3 katı kadar topladı. Baran kaç ceviz topladı?', { tur:'kat', X:['Baran', 18], Y:['Rojin', 6], c:3, x:'x' }, '6 ile 3 sayısını toplar.', 'Rojin’in cevizlerinden üç tane aynısını yan yana koy.', '3 × 6 = 18'],
    ['Artan ne olacak?', 3, '26 kişi geziye gidiyor. Bir minibüse 6 kişi biniyor. Herkes gidecek. Kaç minibüs gerekir?', null, '4 der; kalan 2 kişiyi unutur.', '4 minibüs doldu. Kalan 2 kişi nasıl gidecek?', '26 ÷ 6: bölüm 4, kalan 2. 5 minibüs gerekir.'],
  ],
  yapmayin:['“Fazla görünce topla, kaldı görünce çıkar” demek. Bu kural sık sık yanıltır.', 'İşlemi söyleyip hesabı ona bırakmak.', 'Aynı problemi başka sayılarla üst üste çözdürmek. Hikâyenin türünü değiştirin.'],
  kanit:'Beş adım, Maarif Modeli programındaki problem çözme basamaklarından uyarlandı: verileni ve isteneni ayırma, resme dökme, kendi sözüyle anlatma, çözme ve kontrol etme. Problemleri sorulan yere göre ayırmak matematik eğitiminde yaygın bir yoldur. Örnekler ABMATO’nundur; bu bölümün etkisi ayrıca denenmedi.',
};

export const BOLUM = [
  { id:'odev', ikon:'✏️', ad:'Ödevde takıldı', kisa:'Ödevde takıldı', alt:'Cevabı vermeden beş basamakta yardım' },
  { id:'problem', ikon:'📖', ad:'Problemi anlamıyor', kisa:'Problemi anlamıyor', alt:'Hikâyeyi kurmak için beş adım ve yanıltan sorular' },
  { id:'okul', ikon:'🏫', ad:'Okulda nasıl öğretiliyor?', kisa:'Nasıl anlatayım?', alt:'Toplamadan kesre, sınıf sınıf adımlar', sinifli:true },
  { id:'yanlis', ikon:'🔍', ad:'Bu yanlış ne anlatıyor?', kisa:'Bu yanlış ne?', alt:'Sık görülen yanlışlar ve sorulacak soru', sinifli:true },
  { id:'tablo', ikon:'✖️', ad:'Çarpım tablosu', kisa:'Çarpım tablosu', alt:'Ezbersiz, günde 5 dakikalık yol' },
  { id:'sevmiyor', ikon:'💬', ad:'“Matematiği sevmiyorum”', kisa:'Sevmiyorum diyor', alt:'İlk cümle ve iki haftalık hafif plan' },
];
export const REHBER_SINIF = [['oo', 'Okul öncesi'], ['1', '1. sınıf'], ['2', '2. sınıf'], ['3', '3. sınıf'], ['4', '4. sınıf']];

const li = (L) => L.map((x) => `<li>${x}</li>`).join('');
const kanit = (m) => `<details class="rhb-kanit"><summary>Neye dayanıyor?</summary><p>${m}</p></details>`;
export const masaDug = (y) => `<button class="btn btn-soft btn-sm" onclick="App._masaKisa('${y}')">🧮 Masada göster</button>`;
const KUCUK = /düğme|fındık|ceviz|boncuk|nohut|fasulye|kapak|zeytin/i;
/** Bir anlatım kartının içi */
/** [çizim, alt yazı] → resim kutusu */
export const cizimKutu = (c) => c ? `<figure class="etk-cizim">${c[0]}<figcaption>${altYazi(c[1])}</figcaption></figure>` : '';
const kartIci = (x, oyun, masa) => `<p>${x.sinir}</p><ol>${li(x.adim)}</ol>${cizimKutu(okulCizim(x))}
      <p class="rhb-de"><b>Deyin:</b> “${x.deyin}”</p><p class="rhb-deme"><b>Demeyin:</b> “${x.demeyin}”</p>${x.eski ? `<p class="rhb-eski"><b>Siz böyle öğrenmiş olabilirsiniz:</b> ${x.eski}</p>` : ''}<div class="rhb-dug">${x.masa ? masa(x.masa) : ''}${oyun(x.kod, x.yas)}</div>${KUCUK.test(x.soru + x.adim + x.deyin) ? '<p class="rhb-uyari">Küçük parçalar 3 yaşından küçük kardeş için boğulma tehlikesidir. İş bitince toplayın.</p>' : ''}`;
/** Bir öğrenme çıktısının anlatım kartları, kapalı kutu olarak: program listesi, öğrenme haritası, oyun sonu ve site */
export function anlatKutu(kod, masa = masaDug){
  const L = (OKUL[kod.startsWith('MAB') ? 'oo' : kod[4]] || []).filter((x) => x.kod === kod);
  return L.length ? `<details class="rhb rhb-anlat"><summary><span>🏫 Evde nasıl anlatayım?</span></summary><div>${L.map((x) => `<h3>${x.ad}: ${x.soru}</h3>${kartIci(x, () => '', masa)}`).join('')}</div></details>` : '';
}
/** Bir bölümün HTML’i. `oyun(kod, yas)` o konunun oyununa, `hikaye` Hikâye Problemleri ekranına giden düğmeyi üretir. */
export function rehberHtml(id, sinif, oyun = () => '', masa = () => '', hikaye = '', kopya = ''){
  if(id === 'problem') return `<p class="rhb-giris">${PROBLEM.giris}</p>
    <ol class="rhb-basamak">${PROBLEM.basamak.map(([a, b]) => `<li><b>${a}</b><span>“${b}”</span></li>`).join('')}</ol>
    <h3>Hangi soruda duruyor?</h3>${PROBLEM.tur.map(([ad, s, m, serit, san, soz, isl]) => `<details class="rhb"><summary><span>${ad}</span><b>${s}. sınıf</b></summary><div><p>${m}</p>${serit ? `<figure class="etk-cizim">${V.serit(serit)}</figure>` : ''}<p><b>Sık olan:</b> ${san}</p><p class="rhb-de"><b>Sorun:</b> “${soz}”</p><p><b>Çözümü:</b> ${isl}</p></div></details>`).join('')}
    <div class="rhb-dug">${hikaye}</div>
    <h3>Yapmayın</h3><ul>${li(PROBLEM.yapmayin)}</ul>${kanit(PROBLEM.kanit)}`;
  if(id === 'okul') return `<p class="rhb-giris">${sinif === 'oo' ? 'Okul öncesinde yazılı işlem yoktur. Sayma, ölçme, örüntü ve şekiller oyunla öğrenilir. 1. sınıfa başlarken toplama bilmesi gerekmez. Yaşlar yaklaşıktır; acele etmeyin.' : 'Çocuğunuzun yolu sizinkine benzemeyebilir; ikisi de aynı sonuca varır. Önce onun yolunu dinleyin, kendi yolunuzu sonra gösterin. Öğretmeni başka bir yol da kullanabilir.'}</p>
    ${(OKUL[sinif] || []).map((x, i, L) => `${sinif !== 'oo' && x.kod[6] !== L[i - 1]?.kod[6] ? `<h3 class="rhb-tema">${TEMA[x.kod[6]]}</h3>` : ''}<details class="rhb"><summary><span>${x.ad}</span><b>${x.soru}</b></summary><div>${kartIci(x, oyun, masa)}<small>${x.kod}</small></div></details>`).join('')}`;
  if(id === 'yanlis') return `<p class="rhb-giris">Tek bir yanlış, yanılgı demek değildir. Aynı yanlış benzer sorularda yineleniyorsa buraya bakın. Birkaç hafta sürüyorsa öğretmeniyle konuşun.</p>
    ${YANLIS.filter((x) => x.s === sinif).map((x) => `<details class="rhb"><summary><span>${x.gor}</span></summary><div><p>${x.dus}</p><p class="rhb-de"><b>Şunu sorun:</b> “${x.sor}”</p><p><b>Birlikte yapın:</b> ${x.yap}</p>${cizimKutu(YANLIS_CIZIM[x.id]?.())}<div class="rhb-dug">${x.masa ? masa(x.masa) : ''}${oyun(x.kod, x.yas, x.id)}</div><small>${x.kod}</small></div></details>`).join('')}${sinif === 'oo' ? '' : kanit(YANLIS_KANIT)}`;
  if(id === 'odev') return `<p class="rhb-giris">${ODEV.giris} Çözüldüğü basamakta durun.</p>
    <ol class="rhb-basamak">${ODEV.basamak.map(([a, b]) => `<li><b>${a}</b><span>“${b}”</span></li>`).join('')}</ol>
    <div class="rhb-kutu"><h3>Bir örnek</h3><p>Soru: ${ODEV.konusma.soru}. Çocuk ${ODEV.konusma.cevap} yazdı.</p><dl>${ODEV.konusma.satir.map(([k, m]) => `<div class="${k === 'siz' ? 'siz' : ''}"><dt>${k === 'siz' ? 'Siz' : 'Çocuk'}</dt><dd>${m}</dd></div>`).join('')}</dl></div>
    <h3>Yapmayın</h3><ul>${li(ODEV.yapmayin)}</ul><p><b>Ne zaman durmalı?</b> ${ODEV.dur}</p><p>${ODEV.kendin}</p>
    <div class="rhb-kutu"><h3>Öğretmene not</h3><p data-kopya>${ODEV.not}</p>${kopya}</div>${kanit(ODEV.kanit)}`;
  if(id === 'tablo') return `<p class="rhb-giris">${TABLO.giris} ${TABLO.sinir}</p>
    <ol class="rhb-basamak">${TABLO.yol.map(([a, b, c, s], i) => `<li><b>${a} <em>${s}. sınıf</em></b><span>${b}</span><span class="rhb-islem">${c}</span><div class="rhb-kucuk">${TABLO_CIZIM[i]()}</div></li>`).join('')}</ol>
    <h3>Günde 5 dakika</h3><ol>${li(TABLO.gunluk)}</ol><p><b>Süre:</b> ${TABLO.sure}</p>${oyun('MAT.2.2.5')}${oyun('MAT.3.2.3')}${kanit(TABLO.kanit)}`;
  return `<p class="rhb-giris"><b>İlk 30 saniye:</b> ${SEVMIYOR.ilk}</p>
    <h3>Ne söylüyor olabilir?</h3>${SEVMIYOR.neden.map(([a, b, c]) => `<details class="rhb"><summary><span>${a}</span></summary><div><p>${b}</p><p class="rhb-de">${c}</p></div></details>`).join('')}
    <h3>Yerine ne deseniz?</h3>${SEVMIYOR.soz.map(([a, b]) => `<div class="rhb-kutu"><p class="rhb-deme">“${a}”</p><p class="rhb-de">“${b}”</p></div>`).join('')}
    <h3>İki haftalık hafif plan</h3><ul>${li(SEVMIYOR.hafta)}</ul><p>${SEVMIYOR.bak}</p>${kanit(SEVMIYOR.kanit)}`;
}
