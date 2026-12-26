/* ABMATO — Derine inme: konuyu çabuk kavrayan çocuk için aynı konuda düşündüren sorular (1. ve 2. sınıf).
   İlke programdan: zenginleştirmede “mevcut sınıf seviyesindeki öğrenme çıktıları ile sınırlı” kalınır, üst sınıfın çıktısına geçilmez.
   Sorular, ipuçları ve eşleme ABMATO’nundur. Uygulama, site ve PDF aynı metni kullanır.
   Her soru: [tür, soru (çocuğa, sen), ipucu (çocuğa, sen), ne duymalı (büyüğe, siz)]
   Yanıtları, sayı sınırlarını ve biçimi scripts/derin-denetimi.mjs her derlemede denetler. */

export const TUR = {
  yol:['🔀', 'Başka yol', 'Aynı işi ikinci bir yolla yapar.'],
  kac:['🔎', 'Hepsini bul', 'Bütün yanıtları arar, bittiğini gösterir.'],
  hep:['🤔', 'Hep öyle mi?', 'Bir kuralı başka örneklerle dener.'],
  ya:['🔄', 'Ya değişirse?', 'Bir şeyi değiştirir, ne olacağını kestirir.'],
  hata:['🚩', 'Yanlışı bul', 'Bir yanlışı görür, nedenini anlatır.'],
  kur:['✏️', 'Sen kur', 'Kendi sorusunu, örüntüsünü ya da hikâyesini kurar.'],
};

export const DERIN = {
  /* ── 1. sınıf ── */
  'MAT.1.3.1':[
    ['yol', 'Odanın kapısından yatağına bir yol tarif et. Şimdi başka bir yol bul.', 'Adımlarını say: “3 adım ileri, sağa dön.”', 'Hedefe varan her yol doğrudur. “Hangisinde daha az döndün?” diye sorun.'],
    ['ya', '3 adım git, sonra sağa dön. Başladığın yere gel. Bu kez önce sağa dön, sonra 3 adım git. Aynı yere mi vardın?', 'İki yolun sonuna birer oyuncak koy.', 'Hayır. Adımlar aynı ama sıra değişti; varılan yer de değişir.']],
  'MAT.1.3.2':[
    ['hep', 'İki kalemin boyu eş. Bu kalemler her yönden eş midir?', 'Kalınlıklarına ve uçlarına da bak.', 'Hayır, kalınlıkları farklı olabilir. Neye baktığını söylemesi yeter.'],
    ['hata', 'Deniz “Bu iki kapak eş, ikisi de yuvarlak” dedi. Deniz haklı mı?', 'Evden iki kapak bul, üst üste koy.', 'Yuvarlak olmak yetmez. Üst üste tam gelirse büyüklükleri de eştir.']],
  'MAT.1.1.1':[
    ['yol', '14 sayısını kaç ayrı yolla gösterebilirsin?', 'Çizgi, düğme, parmak ve rakam dene.', 'Üç yol bulması yeter. “Hangisinde 14 hemen görülüyor?” diye sorun.'],
    ['kac', 'Yalnız 0, 1 ve 2 rakamlarını kullan. 20’ye kadar hangi sayıları yazabilirsin?', 'Önce tek rakamlı sayıları yaz.', '7 sayı var: 0, 1, 2, 10, 11, 12 ve 20.']],
  'MAT.1.1.2':[
    ['kac', 'Kırmızı ve mavi iki kâseye 7 düğme koy. İkisi de boş kalmasın. Kaç türlü olur?', 'Kırmızıya önce 1 düğme koy, sonra 2.', '6 türlü olur: kırmızıda 1, 2, 3, 4, 5 ya da 6 düğme. Sırayla denemesi iyi bir yoldur.'],
    ['yol', '12 fasulyeyi masaya öyle diz ki bakan hemen “12” desin. Başka nasıl dizersin?', 'Beşli ya da ikişerli kümeler dene.', 'Örneğin 10 ile 2 ya da altı tane ikili. “Neden kolay görülüyor?” diye sorun.']],
  'MAT.1.1.3':[
    ['ya', 'Sırada baştan üçüncüsün. Sondan da üçüncüysen sırada kaç kişi var?', 'Oyuncakları diz, kendini işaretle.', '5 kişi: önünde 2, arkasında 2, bir de kendisi.'],
    ['kur', '3 oyuncağı sıraya diz ve gizle. Bana iki ipucu ver, sırayı bulayım.', '“Ayı birinci” gibi ipuçları kullan.', 'İpucu birden çok sıraya uyuyorsa söyleyin. Yeni bir ipucu bulsun.']],
  'MAT.1.1.4':[
    ['yol', 'Sende 8, bende 4 ceviz var. Cevizlerimizi eşitlemenin kaç yolunu bulursun?', 'Ekle, ayır ya da bana ver.', 'Siz 4 ceviz daha alırsınız, o 4 cevizi ayırır ya da size 2 ceviz verir.'],
    ['hep', 'Çok yer kaplayan grup hep daha mı çoktur? 6 fasulye ile 4 cevizi dene.', 'Bir fasulyeyi bir cevizle eşleştir.', 'Hayır. Cevizler çok yer kaplar ama fasulyeler sayıca çoktur.']],
  'MAT.1.1.5':[
    ['hep', '5’ten başla, beşer say. Söylediğin sayılar hangi rakamlarla bitiyor? Hep öyle mi?', 'Sayıları alt alta yaz, sonlarına bak.', 'Hep 5 ve 0 ile biter. Onar saymayla karşılaştırsın.'],
    ['ya', '20’ye ikişer mi, beşer mi sayarsan daha az sayı söylersin? Önce tahmin et.', 'Her sayıda bir parmak kaldır.', 'Beşer sayarsa: 4 sayı. İkişer sayınca 10 sayı söyler.']],
  'MAT.1.1.6':[
    ['kur', 'Aklından bir kural tut. İlk üç sayıyı yaz, ben devam edeyim.', 'Sayılar hep aynı kadar artsın ya da azalsın.', 'Bir kez bilerek yanlış sürdürün. Fark edip nedenini söylesin.'],
    ['yol', 'Bir örüntü 2, 4 diye başlıyor. Onu iki ayrı biçimde sürdürebilir misin?', 'Biri artsın, öbürü tekrar etsin.', 'Örneğin 2, 4, 6, 8 ya da 2, 4, 2, 4. Kuralını söylüyorsa doğrudur.']],
  'MAT.1.1.7':[
    ['yol', 'Avucuna makarna al. Saymadan kaç tane olduğunu nasıl kestirirsin?', '5 tanesi ne kadar yer tutuyor, bak.', '5’i ya da 10’u gözüne kestirmesi iyi bir yoldur. Sonra birlikte sayın.'],
    ['hata', 'Ece 18 fasulyeye bakıp “5 tane” dedi. Ona nasıl yardım edersin?', '5 fasulyeyi ayır, kalana bak.', '“5’i ayırınca daha çok fasulye kalıyor” gibi bir açıklama bekleyin.']],
  'MAT.1.1.8':[
    ['ya', 'Masayı karışınla ölç. Aynı masayı ben ölçsem sayı artar mı, azalır mı?', 'Karışlarımızı üst üste koy.', 'Azalır. Karış büyüdükçe masaya daha az karış sığar.'],
    ['hata', 'Mert masayı ölçerken karışlarının arasında boşluk bıraktı. Sonuç nasıl çıkar?', 'Sen de bir kez boşluklu ölç.', 'Olduğundan az çıkar. Karışlar boşluk kalmadan uç uca gelmeli.']],
  'MAT.1.2.1':[
    ['kur', '7 − 3 için bir hikâye anlat. Sonra 7 + 3 için bir hikâye kur.', 'Otobüs, kurabiye ya da bilye kullan.', 'İlkinde bir şey azalır ya da iki sayı karşılaştırılır. İkincisinde bir şey artar ya da birleşir.'],
    ['hep', 'Ali’nin 8, Ece’nin 5 bilyesi var. Ali’nin kaç bilyesi daha fazla? “Daha” deyince hep toplanır mı?', 'Bilyeleri iki sıraya diz, eşleştir.', 'Hayır. Burada 8 − 5 = 3 yapılır. Söze değil, hikâyeye bakılır.']],
  'MAT.1.2.2':[
    ['kac', 'Toplamı 10 olan bütün sayı ikililerini bul. Bittiğini nasıl anlarsın?', '0’dan başla, sırayla git.', '6 ikili var: 0 ile 10, 1 ile 9, 2 ile 8, 3 ile 7, 4 ile 6, 5 ile 5.'],
    ['yol', '9 + 4 işlemini zihninden iki ayrı yolla yap.', '9’u önce 10 yapmayı dene.', '10 + 3 = 13 yapabilir ya da 9’un üstüne 4 sayar. “Hangisi kolaydı?” diye sorun.']],
  'MAT.1.2.3':[
    ['hata', 'Ece 4 + 3 = 7 + 2 yazdı. Bu eşitlik doğru mu?', 'İki yanı ayrı ayrı bul.', 'Doğru değil: solda 7, sağda 9 var. Bir sayıyı değiştirip düzeltsin.'],
    ['kac', '6’ya bir sayı ekle, 5’e başka bir sayı ekle. Toplamlar eşit olsun. Hangi sayılar olur?', '6’ya önce 1 ekle, sonra 2.', 'Örneğin 6 + 1 = 5 + 2 ya da 6 + 2 = 5 + 3. 5’e eklenen hep 1 fazladır.']],
  'MAT.1.2.4':[
    ['kac', '3, 5 ve 8 ile kaç doğru işlem yazabilirsin? Artı ve eksi kullan.', 'Aynı sayıların yerini değiştir.', '4 işlem: 3 + 5 = 8, 5 + 3 = 8, 8 − 3 = 5, 8 − 5 = 3.'],
    ['hep', 'Bir sayıya 4 ekle, sonra 4 çıkar. Hep başladığın sayıya mı dönersin?', 'Üç ayrı sayıyla dene.', 'Evet. Eklenen geri alınınca başa dönülür. Nedenini nesneyle göstersin.']],
  'MAT.1.1.9':[
    ['kac', '5, 10 ve 20 liralarla 20 lirayı kaç türlü verebilirsin?', 'Önce tek parayla, sonra iki parayla dene.', '4 türlü: bir tane 20, iki tane 10, bir 10 ile iki 5 ya da dört tane 5.'],
    ['hata', 'Can “Bende 5 tane 1 lira var, sende bir tane 10 lira. Benim param çok” dedi. Haklı mı?', 'Paraların üstündeki sayıya bak.', 'Haklı değil: Can’ın 5 lirası var, 10 lira daha çoktur.']],
  'MAT.1.3.3':[
    ['hep', 'Yuvarlak nesneler her yöne yuvarlanır mı? Topla ve bardakla dene.', 'İkisini de yere yatır ve it.', 'Top her yöne yuvarlanır. Bardak yalnız yatınca döner, her yöne gidemez.'],
    ['kac', 'Hem yuvarlak hem köşeli yeri olan kaç nesne bulursun?', 'Kumandaya ve çekmeceye bak.', 'Örneğin kumandanın gövdesi köşeli, düğmeleri yuvarlak olabilir. Yerini parmağıyla göstersin.']],
  'MAT.1.3.4':[
    ['kac', 'Bir kare çiz, karşı köşelerini iki çizgiyle birleştir. İçinde kaç üçgen var?', 'Küçükleri say, sonra ikisini birleştir.', '8 üçgen: 4 küçük, ikişer ikişer birleşince 4 büyük daha.'],
    ['ya', 'Bisikletin tekerlekleri kare olsa ne olurdu?', 'Kutuyu ve kavanozu yerde it, karşılaştır.', 'Köşeler yere takılır, bisiklet sarsılır. Daire köşesizdir, düzgün döner.']],
  'MAT.1.3.5':[
    ['yol', 'Kare, dikdörtgen, üçgen ve daireyi iki gruba ayır. Başka nasıl ayırırsın?', 'Köşelerine, sonra kenarlarına bak.', 'Köşesi olan ve olmayan ya da dört kenarlı olan ve olmayan. Neye göre ayırdığını söylesin.'],
    ['kur', 'Aklından bir şekil tut. İpucu ver, hangi şekil olduğunu bulayım.', 'Kenarını ve köşesini anlat.', '“4 köşesi var” yetmez, kare de dikdörtgen de olur. Bir ipucu daha isteyin.']],
  'MAT.1.4.1':[
    ['kur', 'Evdekilere sormak için bir soru bul. Yanıtları nasıl toplarsın?', '“En çok hangi…?” diye başla.', 'Soruyu herkese aynı biçimde sorsun, çetele tutsun. Sonra “Ne öğrendin?” deyin.'],
    ['ya', 'Elma 5, muz 3 oy aldı. Üç kişi daha oy verse birinci değişebilir mi?', 'Üçü de muz derse ne olur?', 'Değişebilir: muz 6 oya çıkar. Üçü de elma derse elma 8 olur.']],

  /* ── 2. sınıf ── */
  'MAT.2.3.1':[
    ['hep', 'Yuvarlanan her cisim küre midir?', 'Topu ve konserve kutusunu it.', 'Hayır, silindir de yuvarlanır. Kürenin düz yüzü yoktur, silindirin vardır.'],
    ['kur', 'Aklından bir cisim tut. İpucu ver, hangi cisim olduğunu bulayım.', 'Yüzlerini ve köşelerini anlat.', '“6 yüzü var” yetmez, küp de prizma da olur. Bir ipucu daha isteyin.']],
  'MAT.2.3.2':[
    ['ya', 'Kulenin en altına küre koysan ne olur? Neden?', 'Bir top ve iki kutuyla dene.', 'Kule devrilir. Kürenin düz yüzü yoktur; küpün ve prizmanın vardır.'],
    ['kac', '4 eş küple kaç ayrı yapı kurabilirsin?', 'Blok ya da küp şeker kullan.', 'Çok yapı çıkar: sıra, kare, basamak gibi. Çevirince aynı olanı bir kez saysın.']],
  'MAT.2.3.3':[
    ['kac', 'Kare bir kâğıdı köşeden köşeye kes. İki üçgenle hangi şekilleri yaparsın?', 'Eş kenarları yan yana getir.', 'Kare, büyük bir üçgen ve eğik bir dörtgen çıkar. Hepsinin adını bilmesi gerekmez.'],
    ['ya', 'Yalnız üçgen kullanarak bir ev resmi yapabilir misin?', 'İki üçgeni yan yana dene.', 'Yapabilir. Uygun iki üçgen birleşince kare ya da dikdörtgen olur.']],
  'MAT.2.3.4':[
    ['hata', 'Can bir kareyi biraz döndürdü, “Artık kare değil” dedi. Haklı mı?', 'Kenarlarını ve köşelerini yeniden say.', 'Haklı değil. Kenarları hâlâ eş, köşeleri aynı. Döndürmek şekli değiştirmez.'],
    ['ya', 'Bir üçgeni büyüttün. Neyi değişti, neyi hiç değişmedi?', 'Küçüğünü ve büyüğünü yan yana çiz.', 'Kenarları uzadı. Kenar sayısı, köşe sayısı ve adı değişmedi.']],
  'MAT.2.3.5':[
    ['hep', 'Uzun bardak hep daha çok mu su alır?', 'Suyu birinden öbürüne boşalt.', 'Hayır. Kısa ve geniş bir bardak daha çok su alabilir.'],
    ['ya', 'Bir sürahi 4 büyük bardakla doluyor. Küçük bardakla doldursan sayı ne olur?', 'Önce tahmin et, sonra dene.', '4’ten çok olur. Bardak küçüldükçe daha çok bardak gerekir.']],
  'MAT.2.1.1':[
    ['kac', 'Yalnız 3 ve 5 rakamlarını kullan. İki basamaklı kaç sayı yazabilirsin?', 'Aynı rakamı iki kez kullanabilirsin.', '4 sayı: 33, 35, 53 ve 55.'],
    ['yol', '46 sayısını üç ayrı biçimde göster. Onluklar en iyi hangisinde görülüyor?', 'Çubuk, çizim ya da para kullan.', 'Her biçim olur. Onlukları ayrı kümelemesi güçlü bir yoldur.']],
  'MAT.2.1.2':[
    ['kac', '34 sayısını onluk ve birliklerle kaç türlü kurabilirsin?', 'Bir onluğu boz, 10 birlik yap.', '4 türlü: 3 onluk 4 birlik, 2 onluk 14 birlik, 1 onluk 24 birlik ya da 34 birlik.'],
    ['hata', 'Ece “52 ile 25 aynıdır, rakamları aynı” dedi. Ona ne dersin?', 'İki sayıyı da onluk çubuklarla kur.', 'Rakamın yeri önemlidir. 52’de 5 onluk, 25’te 5 birlik var.']],
  'MAT.2.1.3':[
    ['kac', 'Hangi sayılar 40’a yuvarlanır? En küçüğü ve en büyüğü hangisi?', 'Sayı doğrusunda 30 ile 50 arasına bak.', '35’ten 44’e kadar 10 sayı. 35 ortadadır, okulda yukarı yuvarlanır.'],
    ['yol', '1 ile 100 arasında bir sayı tuttum. Onu az soruyla nasıl bulursun?', '“50’den büyük mü?” ile başla.', 'Her soruda sayıların yarısını elemesi iyi bir yoldur. Sonra rolleri değişin.']],
  'MAT.2.1.4':[
    ['hep', '20’ye kadar dörder say. Bu sayıların hepsi ikişer sayarken de geçer mi?', 'Yüzlük tabloda iki ayrı renk kullan.', 'Evet: 4, 8, 12, 16, 20. Tersi olmaz; örneğin 6 dörder saymada geçmez.'],
    ['kac', '30’a kadar üçer say, sonra beşer say. İkisinde de geçen sayılar hangileri?', 'İki sayma dizisini alt alta yaz.', '2 sayı var: 15 ve 30.']],
  'MAT.2.1.5':[
    ['hata', '5, 10, 15, 25, 30 örüntüsünde bir sayı atlanmış. Hangisi? Nasıl anladın?', 'Aradaki farkları tek tek bul.', '20 atlanmış. Sayılar beşer artıyor ama 15’ten 25’e 10 var.'],
    ['kur', 'Üçgen 3, kare 4 olsun. Üçgen ve kareyle bir örüntü çiz, sonra sayıyla yaz.', 'Kaç kenarı varsa o sayıyı yaz.', 'Örneğin üçgen, kare, üçgen, kare: 3, 4, 3, 4. Kuralını sözle söylesin.']],
  'MAT.2.1.6':[
    ['yol', 'Kavanozdaki nohutları tek tek saymadan nasıl kestirirsin?', 'Önce 10 nohudun ne kadar olduğuna bak.', 'En çok 50 nohut koyun. 10’luk kümeyi ölçü alması iyi bir yoldur.'],
    ['hep', 'Kavanozda 42 nohut vardı. Ece 40, Can 20 dedi. Tutmayan her tahmin kötü müdür?', 'Hangisi 42’ye daha yakın?', 'Hayır. Ece 2, Can 22 eksik söyledi. Tahminin yakın olması yeter.']],
  'MAT.2.2.1':[
    ['kur', 'Yanıtı 24 olan bir problem kur. Sonra yanıtı yine 24 olan bir çıkarma problemi kur.', 'Evdeki bir şeyi anlat.', 'Problemi siz çözün. Yanıt 24 çıkmıyorsa birlikte düzeltin.'],
    ['kac', 'Otobüste 32 kişi vardı, 15 kişi indi. Bu hikâyeye kaç ayrı soru sorabilirsin?', 'Kalanı ve ineni karşılaştır.', 'Örneğin “Kaç kişi kaldı?” 32 − 15 = 17. “Kalan, inenden kaç fazla?” 17 − 15 = 2.']],
  'MAT.2.2.2':[
    ['yol', '38 + 25 işlemini zihninden iki ayrı yolla yap.', '38’i 40 yapmayı dene.', '40 + 23 = 63 ya da 50 + 13 = 63. İki yolu karşılaştırsın.'],
    ['hata', 'Ece 49 + 26 işlemini 85 buldu. Hesaplamadan yanlış olduğunu nasıl anlarsın?', '49 hangi onluğa çok yakın?', '49, 50’den azdır; 50 + 26 = 76. Öyleyse sonuç 76’dan küçük olmalı: 75.']],
  'MAT.2.2.3':[
    ['ya', '45 − 18 = 27 olduğunu biliyorsun. Hesaplamadan 27 + 18 kaç eder?', 'Çıkardığını geri ekle.', '45 eder. Çıkarılanı geri ekleyince başa dönülür. Çıkarma böyle de sınanır.'],
    ['hep', '12 − 5 işleminde iki sayıyı da 1 artır. Fark değişti mi? Hep öyle mi?', 'İki sayıyı doğruda göster, birlikte kaydır.', 'Değişmez: 12 − 5 = 7, 13 − 6 = 7. İkisi birlikte artınca aradaki fark aynı kalır.']],
  'MAT.2.2.4':[
    ['kac', '12 düğmeyi eşit sıralara diz. Kaç ayrı diziliş bulursun?', 'Önce 2 sıra yap, sonra 3 sıra.', 'Tek sırayla birlikte 6 diziliş: 1, 2, 3, 4, 6 ve 12 sıra.'],
    ['hata', 'Can “3 + 4 ile 3 × 4 aynı şey” dedi. Çizerek gösterebilir misin?', '3 × 4 için 3 küme çiz.', 'Aynı değil: 3 + 4 = 7, 3 × 4 = 12. 3 × 4, üç tane 4 demektir.']],
  'MAT.2.2.5':[
    ['yol', '4 × 6 işleminin sonucunu unuttun. Nasıl bulursun? Başka yol var mı?', '2 × 6 kaç ediyordu?', '12 + 12 = 24 ya da 30 − 6 = 24. Bildiği bir çarpımdan yola çıksın.'],
    ['hep', 'Bir sayıyı başka bir sayıyla çarpınca sonuç hep büyür mü?', '1 ile ve 0 ile dene.', 'Hayır: 5 × 1 = 5, 5 × 0 = 0.']],
  'MAT.2.2.6':[
    ['kac', 'Sonucu 10 olan kaç işlem yazabilirsin? Dört işlemi de kullan.', 'Önce toplama, en son bölme yaz.', 'Örneğin 6 + 4 = 10, 15 − 5 = 10, 2 × 5 = 10, 20 ÷ 2 = 10.'],
    ['hata', 'Ece 5 + 3 = 2 × 3 yazdı. Doğru mu? Değilse nasıl düzeltirsin?', 'İki yanı ayrı ayrı hesapla.', 'Doğru değil: solda 8, sağda 6 var. Örneğin 5 + 3 = 2 × 4 olur.']],
  'MAT.2.1.7':[
    ['kac', 'Kare bir kâğıdı kaç ayrı biçimde yarıya katlayabilirsin?', 'Kenarları, sonra köşeleri üst üste getir.', '4 katlama bulabilir: enine, boyuna ve köşeden köşeye iki tane. Parçalar üst üste gelmeli.'],
    ['hep', 'Bir şeyin yarısı hep aynı büyüklükte midir? Büyük ve küçük elmayla düşün.', 'İki elmanın yarısını yan yana çiz.', 'Hayır. Bütün büyükse yarısı da büyüktür.']],
  'MAT.2.1.8':[
    ['kac', '25 ve 50 kuruşlarla 1 lirayı kaç türlü yapabilirsin?', 'Önce yalnız 50 kuruşları kullan.', '3 türlü: iki tane 50, bir 50 ile iki 25 ya da dört tane 25.'],
    ['hata', 'Can “3 tane 25 kuruş 1 liradan çok, çünkü 3 para” dedi. Haklı mı?', '25’er say, 100 ile karşılaştır.', 'Haklı değil: 3 tane 25 kuruş, 75 kuruş eder. 1 lira 100 kuruştur.']],
  'MAT.2.1.9':[
    ['hata', 'Mert üç buçuğu çizdi, akrebi tam 3’ün üstüne koydu. Yanlış nerede?', 'Yarım saatte akrep de yürür mü, bak.', 'Buçukta yelkovan 6’dadır, akrep 3 ile 4’ün ortasında olmalı.'],
    ['kur', 'Yarın için bir gün planı yap. En uzun süren iş hangisi?', 'Kalkma, yemek ve yatma saatini yaz.', 'İşleri saat sırasına koysun, sürelerini karşılaştırsın. Uyku genellikle en uzunudur.']],
  'MAT.2.1.10':[
    ['ya', 'Kumaşçılar kumaşı kendi karışlarıyla ölçüp satsa ne olurdu?', 'Benim karışımla seninkini karşılaştır.', 'Karışı küçük olandan aynı paraya az kumaş alınırdı. Metre her yerde aynıdır.'],
    ['hata', 'Aynı masa bana göre 6, sana göre 9 karış. Birimiz yanlış mı ölçtü?', 'Bir de cetvelle ya da metreyle ölç.', 'Yanlış olmayabilir, karışlar farklı. Metreyle ölçünce aynı sonuç çıkar.']],
  'MAT.2.1.11':[
    ['yol', 'Metre yokken kapının boyunu nasıl kestirirsin?', 'Kendi boyunu kapıyla karşılaştır.', 'Kapı yaklaşık 2 metredir. Kendi boyunu ya da bir adımını ölçü alabilir.'],
    ['hep', 'Büyük nesne hep daha mı ağırdır? Yastıkla dolu su şişesini dene.', 'Birini bir eline, öbürünü öbür eline al.', 'Hayır. Yastık büyüktür ama dolu bir büyük şişe ondan ağır olabilir.']],
  'MAT.2.3.6':[
    ['ya', 'Okula giderken hangi yolu seçersin? Yağmur yağsa seçimin değişir mi?', 'Kısa, güvenli ve kuru yolu düşün.', 'Tek doğru yok. Neye göre seçtiğini söylemesi yeter.'],
    ['kac', 'Kareli kâğıtta 2 sağa, 2 yukarı gideceksin. Yalnız bu yönlerle kaç yol var?', 'Her yolu ayrı renkle çiz.', '6 yol var. “Hepsini bulduğunu nasıl anladın?” diye sorun.']],
  'MAT.2.3.7':[
    ['kac', 'Hangi büyük harfler katlanınca üst üste gelir? A ile başla.', 'Harfi kâğıda yaz, kes ve katla.', 'Örneğin A, H, I, M, O, T, U, V ve Y. Yazı biçimine göre değişebilir.'],
    ['hep', 'Dikdörtgeni köşeden köşeye katla. Parçalar üst üste gelir mi? Karede de öyle mi?', 'Önce tahmin et, sonra katla.', 'Dikdörtgende gelmez, karede gelir. İki parçanın eş olması tek başına yetmez.']],
  'MAT.2.4.1':[
    ['hep', 'A sınıfında 8, B sınıfında 6 kişi futbolu seçti. A sınıfı futbolu kesin daha mı çok seviyor?', 'Sınıflarda kaçar kişi var, düşün.', 'A sınıfında 2 kişi fazla. Ama sınıflar eş kalabalık değilse kesin denemez.'],
    ['kur', 'Büyüklere ve çocuklara aynı soruyu sor. İki grubu nasıl karşılaştırırsın?', 'Her grup için ayrı çetele tut.', 'Aynı seçenekleri yan yana koysun. “Nerede benziyor, nerede ayrılıyor?” diye sorun.']],
};

export const DERIN_SINIF = [['1', '1. sınıf'], ['2', '2. sınıf']];
export const derinVar = (kod) => !!DERIN[kod];
/** Soru anahtarı: 'MAT.1.2.2:0' */
export const derinSoru = (k) => { const [kod, i] = k.split(':'), x = DERIN[kod]?.[+i]; return x && { k, kod, tur:x[0], soru:x[1], ipucu:x[2], duy:x[3] }; };
export const derinHepsi = (g) => Object.keys(DERIN).filter((kod) => !g || kod[4] === String(g)).flatMap((kod) => DERIN[kod].map((_, i) => `${kod}:${i}`));

export const GIRIS = 'Çocuğunuz konuyu çabuk kavradıysa üst sınıfa geçmeyin. Aynı konuda daha derine inin.';
export const NEDEN = 'Program da böyle söyler: hızlı ilerleyen çocuk, kendi sınıfının konularında derinleşir.';
export const NASIL = [
  ['Bir soru yeter', 'Bir akşam, bir soru. Yanıtı ertesi güne de kalabilir.'],
  ['Sorun ve bekleyin', 'İçinizden yavaşça 5’e kadar sayın. Yanıtı siz söylemeyin.'],
  ['Yolunu dinleyin', '“Nereden biliyorsun?” deyin. Doğru yanıtta da sorun.'],
  ['Takılırsa ipucu verin', 'Nesneyle ya da çizerek denesin. Yine olmazsa birlikte bakın.'],
  ['Sıkıldıysa bırakın', 'Bu sorular ödev değildir. Başka bir gün yine sorarsınız.'],
];
/** Her konuda sorulabilecek hazır cümleler */
export const CEP = ['Nereden biliyorsun?', 'Başka nasıl olur?', 'Hep öyle mi?', 'Uymayan bir örnek var mı?', 'Bana bir soru kurar mısın?'];
export const UYARI = [
  ['Konu hâlâ zorsa', 'Önce oyununu oynayın. Bu sorular konu oturduktan sonra içindir.'],
  ['Yanıtı siz de bilmiyorsanız', '“Ben de bilmiyorum, birlikte bakalım” demek yeter.'],
  ['Küçük kardeş varsa', 'Düğme, fasulye ve parayı onun ulaşamayacağı yerde kullanın.'],
];
export const KANIT = [
  'İlke, Maarif Modeli ilkokul matematik programından: zenginleştirmede aynı sınıfın öğrenme çıktılarında kalınır. Soruları ABMATO yazdı; MEB onayı değildir. Bu soruların etkisi ayrıca denenmedi.',
  'Açıklatmak: Çalışmaların toplamında, çocuktan nedenini açıklamasını istemek matematik öğrenmeye küçük ile orta arasında katkı sağladı. Sınıf ortamında ve zaman geçince ne olduğu daha az biliniyor (Rittle-Johnson ve ark., 2017).',
  'Sonuçlar karışık: 2–4. sınıftan 69 çocukla yapılan bir denemede açıklama soruları işe yaradı. Aynı süreyi alıştırma çözerek geçirenlere göre fark küçüktü (McEldoon ve ark., 2013). Konunun mantığı iyi anlatıldığında ek yarar görülmeyen bir deneme de var (Matthews ve Rittle-Johnson, 2009).',
];
export const KAYNAK = [['Rittle-Johnson ve ark., 2017', 'https://doi.org/10.1007/s11858-017-0834-z'], ['McEldoon ve ark., 2013', 'https://doi.org/10.1111/j.2044-8279.2012.02083.x'], ['Matthews ve Rittle-Johnson, 2009', 'https://doi.org/10.1016/j.jecp.2008.08.004']];
/** Soru kutusu: uygulama ve site aynı kutuyu kullanır. ses: seslendirme düğmesi, alt: kutunun altındaki düğmeler */
export const derinKutu = (k, { ses = '', alt = '', konu = '' } = {}) => {
  const s = derinSoru(k), [im, ad] = TUR[s.tur];
  return `<div class="rhb-drn" data-derin="${k}"><div class="rhb-drn-ust"><p class="rhb-drn-tur"><span aria-hidden="true">${im}</span> ${ad}${konu ? ` <em>${konu}</em>` : ''}</p>${ses}</div><p class="rhb-drn-soru">${s.soru}</p>
    <details><summary>💡 İpucu</summary><p>${s.ipucu}</p></details><details><summary>👂 Ne duymalısınız?</summary><p>${s.duy}</p></details>${alt}</div>`;
};

/** Uygulamada ve sitede ortak: nasıl kullanılır, ne zaman kullanılmaz, araştırma ne diyor? */
export const derinNasil = (h) => `<${h} id="nasil">Nasıl sorulur?</${h}><ol class="rhb-basamak">${NASIL.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
  <div class="rhb-kutu"><h3>Her konuda işe yarar</h3><ul>${CEP.map((m) => `<li>“${m}”</li>`).join('')}</ul></div>
  ${UYARI.map(([a, b]) => `<p><b>${a}:</b> ${b}</p>`).join('')}`;
export const derinKanit = () => `<details class="rhb-kanit"><summary>Neye dayanıyor?</summary>${KANIT.map((m) => `<p>${KAYNAK.reduce((t, [ad, u]) => t.replace(ad, `<a href="${u}" rel="noopener" target="_blank">${ad}</a>`), m)}</p>`).join('')}</details>`;
