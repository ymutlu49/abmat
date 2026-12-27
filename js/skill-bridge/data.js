/* ABMATO — Beceri Köprüsü verisi: 20 küçük adım, önce nesneyle, sonra çizerek, en son sayıyla.
   Yazım: adım aileye yapılacak işi, tırnak içi çocuğa sorulacak soruyu söyler; bir modül dört beş kısa adımdır.
   Adım rakamla başlamaz (sıra numarasıyla karışır); ipucu tek başına okunur, uygulamada ayrı listede durur.
   Program bağı: js/data/icerik-curriculum.js · kâğıt malzeme (pdf): js/data/malzeme.js */

export const SB_BOLUM_META = Object.freeze({
  giris:           { emoji:'🎯', ad:'Neden bu yollar?' },
  bakis:           { emoji:'⚡', ad:'Bir bakışta kaç?' },
  sayma:           { emoji:'🫘', ad:'Sayma' },
  karsilastirma:   { emoji:'📏', ad:'Karşılaştırma ve sıralama' },
  birlestirme:     { emoji:'🧱', ad:'Parça ve bütün' },
  toplama_cikarma: { emoji:'➕', ad:'Toplama ve çıkarma' },
});

const OO = 'Okul öncesi', S1 = '1. sınıf', S2 = '2. sınıf', S3 = '3. sınıf', S4 = '4. sınıf';

/* gerekli: malzeme · yoksa: evde bulunan karşılığı · pdf: yazdırılabilen malzeme · adim: [iş, ipucu?] · kacin: “bunlardan kaçının” listesi · once: önce yapılması iyi olan modül */
export const SB_MODULLER = Object.freeze([
  { id:'sb-giris', bolum:'giris', sira:0, emoji:'🎯', baslik:'Neden bu yollar?', siniflar:[OO, S1, S2, S3, S4], sure:5, once:null,
    hedef:'Okulda bir hesap birkaç ayrı yolla yapılır. Kendiniz deneyin, farkı görün.', gerekli:[], yoksa:null, pdf:null,
    adim:[['Önce siz bulun: 15 + 9 kaç eder?'], ['Bir de şu yola bakın: 15 + 10 = 25, bir geri 24.'], ['Çocuğunuza sorun: “15 + 9’u nasıl bulursun?”', 'Çocuğunuz küçükse 5 + 4’ü sorun.'], ['Yollarınızı yan yana koyun. “Hangisi kolay geldi?” deyin.']],
    sorular:['Başka nasıl bulabilirdik?', 'Sence neden 10 ekleyip 1 çıkardık?'], kacin:['Kendi yolunuzu tek doğru yol gibi anlatmak', 'Farklı bir yola “yanlış” demek'] },

  { id:'sb-subitizing', bolum:'bakis', sira:1, emoji:'⚡', baslik:'Bir bakışta kaç?', siniflar:[OO, S1], sure:5, once:null,
    hedef:'Birkaç nesneyi saymadan, bir bakışta tanımak.', gerekli:['Bir zar ya da noktalı kâğıtlar'], yoksa:'Kâğıtlara 1’den 5’e kadar nokta çizin.', pdf:'nokta-kartlari',
    adim:[['Üç noktayı gösterin, elinizle kapatın. “Kaç tane gördün?” deyin.', 'Söyleyemezse biraz daha uzun gösterin.'], ['“Nasıl gördün?” deyin. Kimi üçü birden görür, kimi iki ile bir.', 'Üçü birden görmek de iki ile bir görmek de doğrudur.'], ['Zar atın, hemen kapatın. Gördüğünü söylesin. Sırayla oynayın.'], ['İki renk kullanın: 3 kırmızı, 2 mavi. “Hepsi kaç?” deyin.']],
    sorular:['Saymadan mı gördün?', 'Başka nasıl görebilirdin?'], kacin:['Süre tutmak', 'Çok nesneyle başlamak; okul öncesinde beşe kadar yeter'] },

  { id:'sb-sayma1', bolum:'sayma', sira:2, emoji:'🫘', baslik:'Nesne sayma', siniflar:[OO, S1], sure:10, once:null,
    hedef:'Sayı sözlerini söylemekten, kaç tane olduğunu bilmeye geçmek.', gerekli:['7 fasulye ya da düğme'], yoksa:'Kaşık, çatal, oyuncak da olur.', pdf:null,
    adim:[['Masaya 7 fasulye koyun. “Kaç tane, tahmin et” deyin.', 'Küçükse 3 fasulyeyle başlayın.'], ['“Şimdi say” deyin. Saydığını kenara çeksin.', 'Birini atlarsa ya da iki kez sayarsa birlikte, dokunarak sayın.'], ['Bitince “Kaç tane varmış?” deyin. Son söylediği sayı yanıttır.', 'Baştan saymaya başlarsa bekleyin, sonra yine sorun.'], ['Fasulyelerin yerini değiştirin. “Şimdi kaç tane?” deyin.']],
    sorular:['Nereden biliyorsun?', 'Dağınık dursa sayısı değişir mi?'], kacin:['Yanlış sayınca “Olmadı” demek', 'Hemen çok nesneyle başlamak'] },

  { id:'sb-sayma2', bolum:'sayma', sira:3, emoji:'🔄', baslik:'İleri, geri, üzerine sayma', siniflar:[OO, S1, S2], sure:10, once:'sb-sayma1',
    hedef:'Her sayıdan ileri ve geri sayabilmek. Toplama ve çıkarma buradan başlar.', gerekli:['7 küçük oyuncak'], yoksa:'Kaşık ya da kalem de olur.', pdf:null,
    adim:[['Merdivende sayın: çıkarken ileri, inerken geri.'], ['Masaya 4 oyuncak koysun, saysın. Siz 3 tane daha ekleyin.'], ['“4’ten sonra devam et” deyin: beş, altı, yedi.', 'Baştan saymak isterse saysın. Sonra 4’ten devam etmeyi de gösterin.'], ['İkişer saysın: 2, 4, 6… 20. Sonra geri gelsin.', 'İkişer sayma 2. sınıf işidir; küçükse atlayın.']],
    sorular:['Kaç tane olduğunu zaten biliyordun?', '10’dan geri sayar mısın?'], kacin:['Baştan sayınca kızmak', 'Geri sayarken acele ettirmek'] },

  { id:'sb-yuzluk', bolum:'sayma', sira:4, emoji:'💯', baslik:'Yüzlük tablo', siniflar:[S1, S2], sure:10, once:'sb-sayma2',
    hedef:'100’e kadar sayıların nasıl dizildiğini görmek.', gerekli:['Yüzlük tablo', 'Bir düğme'], yoksa:'Kâğıda 10’a 10 kare çizin, 1’den 100’e kadar yazın.', pdf:'yuzluk-tablo',
    adim:[['Düğmeyi 25’e koysun. “Altında hangi sayı var?” deyin.', 'Bir satır aşağısı 10 fazladır. Bunu o bulsun.'], ['“45’ten 10 ileri git, neredesin?” deyin.'], ['“38 mi önce gelir, 83 mü?” Tabloda göstersin.'], ['Düğme 2’den başlayıp ikişer zıplasın. “Hangi sayılara bastın?” deyin.']],
    sorular:['Bu sütundaki sayılar nesiyle benziyor?', '10 artınca ne değişiyor, ne aynı kalıyor?'], kacin:['Tabloyu ezberletmek', 'Bütün tabloyla başlamak; ilk üç satır yeter'] },

  { id:'sb-basamak2', bolum:'sayma', sira:5, emoji:'🧱', baslik:'Onluk ve birlik: 100 ve sonrası', siniflar:[S2, S3], sure:15, once:'sb-basamak1',
    hedef:'Büyük sayıları yüzlük, onluk ve birlik olarak görmek.', gerekli:['Kâğıt onluk bloklar'], yoksa:'Kâğıttan kesin: küçük kare 1, uzun şerit 10, büyük kare 100.', pdf:'onluk-bloklar',
    adim:[['“34’ü kur” deyin. 3 şerit, 4 küçük kare koysun.'], ['“3 rakamı burada kaç eder?” deyin. 30’u parçalarda göstersin.'], ['“10 şerit yerine ne koyabiliriz?” Büyük kareyi bulsun.'], ['Büyütün: önce 243’ü, sonra 304’ü kursun.', 'Üç basamaklı sayı 3. sınıf işidir. 304’te hiç şerit yoktur; 0 bunu gösterir.']],
    sorular:['34’te kaç onluk var?', 'Hangisi büyük: 304 mü, 340 mı?'], kacin:['Parçaları kaldırıp hemen yalnız rakama geçmek'] },

  { id:'sb-onceson', bolum:'karsilastirma', sira:6, emoji:'📏', baslik:'Sayı doğrusunda yer bulma', siniflar:[OO, S1, S2], sure:10, once:'sb-sayma2',
    hedef:'Bir sayının öbürlerine göre nerede durduğunu görmek.', gerekli:['Uzun bir kâğıt', 'Sayı yazılı küçük kâğıtlar'], yoksa:'Yere tebeşirle çizin, sayılara bassın.', pdf:'sayi-dogrusu',
    adim:[['Bir çizgi çizin. Bir ucuna 0, öbür ucuna 10 yazın.'], ['“5 nereye gelir?” deyin. Koysun, nedenini anlatsın.', 'Sayı tam yerinde olmasa da olur. Düşünmesi yeter.'], ['Bir de 3’ü ve 8’i koysun. Sonra küçükten büyüğe okusun.'], ['Yeni bir çizginin uçlarına 0 ve 100 yazın. 50’yi ve 90’ı koysun.', '0’dan 100’e çizgi 2. sınıf işidir.']],
    sorular:['5 neden ortada?', '7, 10’a mı yakın, 0’a mı?'], kacin:['Bütün sayıları sizin yazmanız'] },

  { id:'sb-beslik', bolum:'birlestirme', sira:7, emoji:'🖐️', baslik:'Beşlik kart', siniflar:[OO, S1], sure:10, once:'sb-sayma1',
    hedef:'5’i oluşturan bütün ikilileri bulmak.', gerekli:['Yan yana 5 kare', 'İki renkten beşer düğme'], yoksa:'Kareleri kâğıda çizin. Düğme yerine kapak olur.', pdf:null,
    adim:[['Karelere 3 kırmızı düğme koysun. “5 olması için kaç tane daha?” deyin.'], ['Boş kareleri sarıyla doldursun. “3 ile 2, 5 eder.”'], ['Şimdi 5 düğmeyi iki tabağa ayırsın. “Başka nasıl ayrılır?” deyin.'], ['Tabağın birini kapatın. “Burada 3 var, altında kaç var?” deyin.']],
    sorular:['Kaç kare boş kaldı?', 'Renkler yer değişse kaç tane olur?'], kacin:['Bütün ikilileri aynı gün istemek'] },

  { id:'sb-onluk', bolum:'birlestirme', sira:8, emoji:'🔟', baslik:'Onluk kart', siniflar:[S1, S2], sure:10, once:'sb-beslik',
    hedef:'10’u oluşturan bütün ikilileri bulmak.', gerekli:['Onluk kart', '10 düğme'], yoksa:'10 gözlü yumurta kutusu da olur.', pdf:'onluk-kart',
    adim:[['“7 yap” deyin. Önce üst sıra dolsun, sonra alt sıra.', 'Başka türlü dizerse “Hangisinde kolay görülüyor?” deyin.'], ['“7 olduğunu nasıl gördün?” deyin.', '7 için “5 ile 2” de “10’dan 3 eksik” de diyebilir.'], ['“10 olması için kaç tane lazım?” Boş kareleri doldursun.'], ['Aynısını 9, 8, 6 ve 5 için yapsın. İkilileri yazın: 9 ile 1, 8 ile 2.']],
    sorular:['8’in yanına kaç gelirse 10 olur?', '3 kare boşsa kaç düğme var?'], kacin:['Süre tutmak', 'İkilileri düğmesiz ezberletmek'] },

  { id:'sb-basamak1', bolum:'birlestirme', sira:9, emoji:'🥛', baslik:'Onluk ve birlik: 20’ye kadar', siniflar:[OO, S1], sure:10, once:'sb-sayma2',
    hedef:'11–20 arasındaki sayıları bir onluk ve birlikler olarak görmek.', gerekli:['20 fasulye', 'Bir bardak'], yoksa:'Fasulye yerine makarna ya da kapak olur.', pdf:null,
    adim:[['Masaya 13 fasulye sayıp koysun.'], ['“10 tanesini bardağa koy. Dışarıda kaç kaldı?” deyin.'], ['Kâğıda 13 yazın. “1 hangisi, 3 hangisi?” Masada göstersin.', 'Hemen söylemeyin, göstermesini bekleyin.'], ['Aynısını 15 ve 18 için yapsın.']],
    sorular:['Bardağa neden 10 koyduk?', '16’da dışarıda kaç kalır?'], kacin:['Fasulyesiz, yalnız rakamla anlatmak'] },

  { id:'sb-on-islem', bolum:'toplama_cikarma', sira:10, emoji:'🔢', baslik:'10’a kadar toplama, çıkarma', siniflar:[OO, S1], sure:10, once:'sb-beslik',
    hedef:'10’a kadar toplama ve çıkarmayı nesneyle yapmak.', gerekli:['10 düğme'], yoksa:'Boncuk, fasulye, oyuncak da olur.', pdf:null,
    adim:[['“4 düğme ver” deyin. 1 tane daha ekleyin: “Kaç oldu?”'], ['Birlikte söyleyin: “4 ile 1, 5 eder.”', 'Okulda “4 artı 1 eşittir 5” derler.'], ['Şimdi 7 düğmenin 3’ünü kapatın. “Kaç tane görünüyor?” deyin.'], ['Hikâyesini anlatın: “7 kuş vardı, 3’ü uçtu.” Düğmeyle göstersin.']],
    sorular:['Arttı mı, azaldı mı?', '7’yi başka nasıl ayırırız?'], kacin:['İşlemi yazmasını beklemek; göstermesi yeter'] },

  { id:'sb-yirmi', bolum:'toplama_cikarma', sira:11, emoji:'🙌', baslik:'20’ye kadar toplama', siniflar:[S1, S2], sure:10, once:'sb-on-islem',
    hedef:'10’u aşan toplamalarda beşlerden yararlanmak.', gerekli:['İki onluk kart', '20 düğme'], yoksa:'10 gözlü iki yumurta kutusu da olur.', pdf:'onluk-kart',
    adim:[['“7 ile 8 kaç eder, tahmin et” deyin.'], ['Bir karta 7, öbürüne 8 düğme koysun. Önce üst sıralar dolsun.'], ['“İki üst sırada kaç düğme var?” 5 ile 5, 10 eder.'], ['“Altta kaç kaldı?” 2 ile 3, 5 eder. Hepsi 15.'], ['Aynı yolla 6 + 7’yi bulsun.', '6 + 7’de üst sıralar 10 eder, altta 1 ile 2 kalır. Hepsi 13.']],
    sorular:['Tahminine yakın mı çıktı?', 'Başka nasıl toplardın?'], kacin:['Yanıtı düğmeler dizilmeden söylemek'] },

  { id:'sb-cikarma1', bolum:'toplama_cikarma', sira:12, emoji:'➖', baslik:'Nesneyle çıkarma', siniflar:[S1, S2], sure:10, once:'sb-yirmi',
    hedef:'Çıkarmanın iki anlamını görmek: eksiltme ve fark bulma.', gerekli:['12 düğme'], yoksa:'Fasulye ya da kapak da olur.', pdf:null,
    adim:[['Masaya 12 düğme koysun, 5’ini alsın. “Kaç kaldı?” deyin.'], ['Şimdi 5’ten 12’ye saysın. Kaç sayı ilerledi?', '5’ten 12’ye: altı, yedi… on iki. 7 sayı ilerledi.'], ['“İkisinde de 7 çıktı, neden?” deyin.'], ['Denetlesin: 7 ile 5’i toplasın.', 'Toplama, çıkarmanın tersidir.'], ['Bir de 11 − 3 ve 11 − 9’u yapsın. “Hangisinde hangi yol kolay?” deyin.']],
    sorular:['Kaç kaldı, nasıl buldun?', 'Toplayarak denetler misin?'], kacin:['Çıkarmayı yalnız “azalma” diye anlatmak'] },

  { id:'sb-cikarma2', bolum:'toplama_cikarma', sira:13, emoji:'🦘', baslik:'Sayı doğrusunda çıkarma', siniflar:[S1, S2], sure:10, once:'sb-cikarma1',
    hedef:'Çıkarmayı sayı doğrusunda atlayarak yapmak.', gerekli:['Kâğıt, kalem'], yoksa:'Yere tebeşirle çizin, üstünde yürüsün.', pdf:'sayi-dogrusu',
    adim:[['Bir çizgi çizin, 15’i işaretleyin. 15 − 7’yi bulacak.'], ['Geri atlasın: önce 5, sonra 2. Nereye geldi?', '15’ten 10’a, 10’dan 8’e gelir.'], ['Bir de 7’den ileri gitsin: 10’a 3, 15’e 5. Hepsi 8.'], ['Sıra onda: 13 − 5’i istediği yolla bulsun.']],
    sorular:['Neden 10’da durdun?', 'Yanıt yaklaşık kaç olur?'], kacin:['Acele ettirmek; önce birer birer atlayabilir'] },

  { id:'sb-buyuk-islem', bolum:'toplama_cikarma', sira:14, emoji:'🚀', baslik:'Sayı doğrusunda büyük sayılar', siniflar:[S2, S3], sure:15, once:'sb-cikarma2',
    hedef:'Büyük sayıları sayı doğrusunda toplamak, çıkarmak.', gerekli:['Kâğıt, kalem'], yoksa:null, pdf:'sayi-dogrusu',
    adim:[['Çizgiye 46’yı koysun. 46 + 20 için iki kez 10 atlasın: 56, 66.'], ['Şimdi 46 + 27: 20 atlasın 66, 4 atlasın 70, 3 atlasın 73.'], ['Çıkarmada geri gitsin. 52 − 18: 10 geri 42, 2 geri 40, 6 geri 34.'], ['Daha büyüğünü denesin: 235 + 48.', '235 + 48, 3. sınıf işidir. 40 atlar 275, 5 atlar 280, 3 atlar 283.']],
    sorular:['Yanıt yaklaşık kaç olur?', 'Önce neden onlukları ekledin?'], kacin:['Hemen alt alta yazdırmak'] },

  { id:'sb-zorlanma', bolum:'toplama_cikarma', sira:15, emoji:'🌉', baslik:'Önce 10’a tamamlama', siniflar:[S1, S2], sure:10, once:'sb-yirmi',
    hedef:'9 + 6, 8 + 7 gibi toplamalarda önce 10’a tamamlamak.', gerekli:['İki onluk kart', '20 düğme'], yoksa:'10 gözlü iki yumurta kutusu da olur.', pdf:'onluk-kart',
    adim:[['Bir karta 9, öbürüne 6 düğme koysun.'], ['“9’un 10 olması için kaç tane lazım?” 1 düğme taşısın.'], ['“Şimdi kaç var?” 10 ile 5, 15 eder.'], ['Aynı yolla 8 + 7’yi yapsın.', '8 + 7’de 8’in yanına 2 taşır. 10 ile 5, 15 eder.'], ['Kartsız denesin: 9 + 4.']],
    sorular:['10’a tamamlamak neden kolaylaştırdı?', '9 + 5’te kaç tane taşırsın?'], kacin:['Hızlı yanıt beklemek; önce yolunu anlatsın'] },

  { id:'sb-olgular1', bolum:'toplama_cikarma', sira:16, emoji:'🌟', baslik:'Bildiğinden yola çıkma', siniflar:[S1, S2], sure:10, once:'sb-on-islem',
    hedef:'Toplamaları ezberlemeden, bildiğinden yola çıkarak bulmak.', gerekli:['Kâğıt, kalem'], yoksa:null, pdf:null,
    adim:[['Bir fazlası: 6 + 1, 8 + 1. “Sonraki sayı kaç?” deyin.'], ['İki katı: 3 + 3, 5 + 5, 6 + 6. Parmakla göstersin.', '6 + 6 için sizin parmaklarınızı da kullansın.'], ['“6 + 6, 12 eder. Öyleyse 6 + 7 kaç?” deyin.'], ['“2 + 9 mu kolay, 9 + 2 mi?” deyin.', 'Sayıların yeri değişince toplam değişmez.']],
    sorular:['Hangi toplamadan yola çıktın?', 'Bunu bilince başka hangisini bulursun?'], kacin:['Kartlarla hız yarışı yapmak', 'Hepsini aynı gün istemek'] },

  { id:'sb-olgular2', bolum:'toplama_cikarma', sira:17, emoji:'🧠', baslik:'Toplamaları hatırlama', siniflar:[S2, S3], sure:10, once:'sb-olgular1',
    hedef:'Tek basamaklı toplamaları kullana kullana hatırlamak.', gerekli:['Kâğıt', 'Boya kalemi'], yoksa:null, pdf:null,
    adim:[['Kâğıda 10’a 10 kare çizin, kenarlara 1’den 10’a kadar yazın.'], ['Hemen bildiği toplamaların karesini boyasın.'], ['Boş bir kare seçin. “Bunu hangisinden bulursun?” deyin.'], ['Şu üç sayıyla dört işlem yazsın: 3, 5, 8.', 'Dört işlem: 3 + 5, 5 + 3, 8 − 3, 8 − 5.'], ['Öğrendikçe boyasın. Günde beş dakika yeter.']],
    sorular:['Tahminin sonuca yakın mı?', 'Bu toplamayı bilince hangi çıkarmayı da bildin?'], kacin:['Süre tutmak', 'Boş kareleri eksik gibi göstermek'] },

  { id:'sb-sozel1', bolum:'toplama_cikarma', sira:18, emoji:'📖', baslik:'Hikâye problemi: parça ve bütün', siniflar:[S1, S2], sure:10, once:'sb-on-islem',
    hedef:'Hikâyede bilineni ve arananı ayırmak.', gerekli:['10 düğme', 'Kâğıt, kalem'], yoksa:'Düğme yerine kalem de olur.', pdf:null,
    adim:[['Anlatın: “Ayşe sabah 3, akşam 4 sayfa okudu. Hepsi kaç sayfa?”'], ['“Ne biliyoruz, ne arıyoruz?” deyin. Düğmeyle göstersin.'], ['İki küçük, bir büyük daire çizin. Sayıları yerleştirsin, bilinmeyene ? koysun.', 'Küçük daireler parça, büyük daire bütün.'], ['Değiştirin: “7 sayfa okudu, 3’ü sabah. Akşam kaç?”']],
    sorular:['Soru işareti parçada mı, bütünde mi?', 'Toplar mısın, çıkarır mısın? Neden?'], kacin:['“Hepsi” deyince topla, “kaldı” deyince çıkar demek'] },

  { id:'sb-sozel2', bolum:'toplama_cikarma', sira:19, emoji:'✏️', baslik:'Hikâye problemi kurma', siniflar:[S2, S3], sure:10, once:'sb-sozel1',
    hedef:'Kendi hikâyesini kurmak, iki miktarı karşılaştırmak.', gerekli:['Kâğıt, kalem'], yoksa:null, pdf:null,
    adim:[['“5, 4 ve 9 ile bir hikâye kur” deyin.', 'Başlayamazsa evden bir şey gösterin: tabak, çorap, kitap.'], ['Hikâyesini size sorsun, siz çözün.'], ['Karşılaştırma sorun: “Ali’nin 8 kalemi var, Ayşe’nin 5. Kaç fazla?”'], ['İki işlemli bir hikâye kursun. “Önce ne bulunur?” deyin.', 'İki işlemli hikâye 3. sınıf işidir.']],
    sorular:['Yanıt yaklaşık kaç olur?', 'Aynı yanıtı veren başka bir hikâye olur mu?'], kacin:['Hikâyesini hemen düzeltmek; çözerken kendisi görsün'] },
]);
