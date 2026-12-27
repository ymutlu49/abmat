/* ABMATO — Derine inme: konuyu çabuk kavrayan çocuk için aynı konuda düşündüren sorular (1–4. sınıf).
   İlke programdan: zenginleştirmede “mevcut sınıf seviyesindeki öğrenme çıktıları ile sınırlı” kalınır, üst sınıfın çıktısına geçilmez.
   Sorular, ipuçları ve eşleme ABMATO’nundur. Uygulama, site ve PDF aynı metni kullanır.
   Her soru: [tür, soru (çocuğa, sen), ipucu (çocuğa, sen), ne duymalı (büyüğe, siz)]
   Yanıtları, sayı sınırlarını ve biçimi scripts/derin-denetimi.mjs her derlemede denetler. */

export const TUR = {
  yol:['🔀', 'Başka yol', 'Aynı işi ikinci bir yolla yapar.'],
  kac:['🔎', 'Hepsini bul', 'Bütün yanıtları arar, bittiğini gösterir.'],
  hep:['🤔', 'Hep öyle mi?', 'Bir kuralı başka örneklerle dener.'],
  ya:['🔄', 'Ya değişirse?', 'Bir şeyi değiştirir, ne olacağını tahmin eder.'],
  hata:['🚩', 'Yanlışı bul', 'Bir yanlışı görür, nedenini anlatır.'],
  kur:['✏️', 'Sen kur', 'Kendi sorusunu, örüntüsünü ya da hikâyesini kurar.'],
};

export const DERIN = {
  /* ── 1. sınıf ── */
  'MAT.1.3.1':[
    ['yol', 'Odanın kapısından yatağına bir yol tarif et. Şimdi başka bir yol bul.', 'Adımlarını say: “3 adım ileri, sağa dön.”', 'Hedefe varan her yol doğrudur. “Hangisinde daha az döndün?” diye sorun.'],
    ['ya', '3 adım git, sonra sağa dön. Başladığın yere gel, yine aynı yöne bak. Bu kez önce sağa dön, sonra 3 adım git. Aynı yere mi vardın?', 'İki yolun sonuna birer oyuncak koy.', 'Hayır. Adımlar aynı ama sıra değişti; varılan yer de değişir.']],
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
    ['yol', 'Sende 8, bende 4 ceviz var. Cevizlerimizi eşitlemenin kaç yolunu bulursun?', 'Ekle, ayır ya da bana ver.', 'Siz 4 ceviz daha alırsınız, o 4 cevizi ayırır ya da size 2 ceviz verir. Bunları karıştıran yollar da olur.'],
    ['hep', 'Çok yer kaplayan grup hep daha mı çoktur? 6 fasulye ile 4 cevizi dene.', 'Bir fasulyeyi bir cevizle eşleştir.', 'Hayır. Cevizler çok yer kaplar ama fasulyeler sayıca çoktur.']],
  'MAT.1.1.5':[
    ['hep', '5’ten başla, beşer say. Söylediğin sayılar hangi rakamlarla bitiyor? Hep öyle mi?', 'Sayıları alt alta yaz, sonlarına bak.', 'Hep 5 ve 0 ile biter. Onar saymayla karşılaştırsın.'],
    ['ya', '20’ye ikişer mi, beşer mi sayarsan daha az sayı söylersin? Önce tahmin et.', 'Her sayıda bir parmak kaldır.', 'Beşer sayarsa: 4 sayı. İkişer sayınca 10 sayı söyler.']],
  'MAT.1.1.6':[
    ['kur', 'Aklından bir kural tut. İlk üç sayıyı yaz, ben devam edeyim.', 'Sayılar hep aynı kadar artsın ya da azalsın.', 'Bir kez bilerek yanlış sürdürün. Fark edip nedenini söylesin.'],
    ['yol', 'Bir örüntü 2, 4 diye başlıyor. Onu iki ayrı biçimde sürdürebilir misin?', 'Biri artsın, öbürü tekrar etsin.', 'Örneğin 2, 4, 6, 8 ya da 2, 4, 2, 4. Kuralını söylüyorsa doğrudur.']],
  'MAT.1.1.7':[
    ['yol', 'Avucuna makarna al. Saymadan kaç tane olduğunu nasıl tahmin edersin?', '5 tanesi ne kadar yer tutuyor, bak.', '5’i ya da 10’u gözüyle ayırması iyi bir yoldur. Sonra birlikte sayın.'],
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
    ['yol', 'Kavanozdaki nohutları tek tek saymadan nasıl tahmin edersin?', 'Önce 10 nohudun ne kadar olduğuna bak.', 'En çok 50 nohut koyun. 10’luk kümeyi ölçü alması iyi bir yoldur.'],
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
    ['hata', 'Can “3 tane 25 kuruş 1 liradan çok, çünkü 3 para” dedi. Haklı mı?', 'yirmi beşer say, 100 ile karşılaştır.', 'Haklı değil: 3 tane 25 kuruş, 75 kuruş eder. 1 lira 100 kuruştur.']],
  'MAT.2.1.9':[
    ['hata', 'Mert üç buçuğu çizdi, akrebi tam 3’ün üstüne koydu. Yanlış nerede?', 'Yarım saatte akrep de yürür mü, bak.', 'Buçukta yelkovan 6’dadır, akrep 3 ile 4’ün ortasında olmalı.'],
    ['kur', 'Yarın için bir gün planı yap. En uzun süren iş hangisi?', 'Kalkma, yemek ve yatma saatini yaz.', 'İşleri saat sırasına koysun, sürelerini karşılaştırsın. Uyku genellikle en uzunudur.']],
  'MAT.2.1.10':[
    ['ya', 'Kumaşçılar kumaşı kendi karışlarıyla ölçüp satsa ne olurdu?', 'Benim karışımla seninkini karşılaştır.', 'Karışı küçük olandan aynı paraya az kumaş alınırdı. Metre her yerde aynıdır.'],
    ['hata', 'Aynı masa bana göre 6, sana göre 9 karış. Birimiz yanlış mı ölçtü?', 'Bir de cetvelle ya da metreyle ölç.', 'Yanlış olmayabilir, karışlar farklı. Metreyle ölçünce aynı sonuç çıkar.']],
  'MAT.2.1.11':[
    ['yol', 'Metre yokken kapının boyunu nasıl tahmin edersin?', 'Kendi boyunu kapıyla karşılaştır.', 'Kapı yaklaşık 2 metredir. Kendi boyunu ya da bir adımını ölçü alabilir.'],
    ['hep', 'Büyük nesne hep daha mı ağırdır? Yastıkla dolu su şişesini dene.', 'Birini bir eline, öbürünü öbür eline al.', 'Hayır. Yastık büyüktür ama dolu bir büyük şişe ondan ağır olabilir.']],
  'MAT.2.3.6':[
    ['ya', 'Okula giderken hangi yolu seçersin? Yağmur yağsa seçimin değişir mi?', 'Kısa, güvenli ve kuru yolu düşün.', 'Tek doğru yok. Neye göre seçtiğini söylemesi yeter.'],
    ['kac', 'Kareli kâğıtta 2 sağa, 2 yukarı gideceksin. Yalnız bu yönlerle kaç yol var?', 'Her yolu ayrı renkle çiz.', '6 yol var. “Hepsini bulduğunu nasıl anladın?” diye sorun.']],
  'MAT.2.3.7':[
    ['kac', 'Hangi büyük harfler katlanınca üst üste gelir? A ile başla.', 'Harfi kâğıda yaz, kes ve katla.', 'Örneğin A, H, I, M, O, T, U, V, Y sağdan sola; B, C, D, E, K yukarıdan aşağı katlanınca. Yazı biçimine göre değişebilir.'],
    ['hep', 'Dikdörtgeni köşeden köşeye katla. Parçalar üst üste gelir mi? Karede de öyle mi?', 'Önce tahmin et, sonra katla.', 'Dikdörtgende gelmez, karede gelir. İki parçanın eş olması tek başına yetmez.']],
  'MAT.2.4.1':[
    ['hep', 'A sınıfında 8, B sınıfında 6 kişi futbolu seçti. A sınıfı futbolu kesin daha mı çok seviyor?', 'Sınıflarda kaçar kişi var, düşün.', 'A sınıfında 2 kişi fazla. Ama sınıflar eş kalabalık değilse kesin denemez.'],
    ['kur', 'Büyüklere ve çocuklara aynı soruyu sor. İki grubu nasıl karşılaştırırsın?', 'Her grup için ayrı çetele tut.', 'Aynı seçenekleri yan yana koysun. “Nerede benziyor, nerede ayrılıyor?” diye sorun.']],
  /* ── 3. sınıf ── */
  'MAT.3.1.1':[
    ['yol', '342 sayısını çizerek göster. Sonra başka bir yolla göster.', 'Yüzlük için kare, onluk için çubuk çiz.', '3 kare, 4 çubuk, 2 nokta olabilir. Şöyle yazmak da bir yoldur: 300 + 40 + 2 = 342.'],
    ['hata', 'Ece “üç yüz beş” duydu, 3005 yazdı. Yanlış nerede?', 'Kaç yüzlük, kaç onluk, kaç birlik var?', '3 yüzlük, 0 onluk, 5 birlik var: 305. Onluk yoksa yerine 0 konur, sayı uzamaz.']],
  'MAT.3.1.2':[
    ['kac', '2, 5 ve 8 kartlarını birer kez kullan. Kaç tane üç basamaklı sayı kurarsın?', 'Önce 2’yi yüzler basamağına koy.', '6 sayı: 258, 285, 528, 582, 825 ve 852. “Hepsini bulduğunu nereden biliyorsun?” diye sorun.'],
    ['ya', '473 sayısının onlar basamağını 2 artır. Sayı kaç artar?', 'Onluk çubuklarla dene.', '20 artar, 493 olur. Onlar basamağındaki 2, iki onluk demektir.']],
  'MAT.3.1.3':[
    ['kac', 'En yakın yüzlüğü 400 olan sayılar hangileri? En küçüğü ve en büyüğü kaç?', 'Sayı doğrusunda 300 ile 500 arasına bak.', '350’den 449’a kadar 100 sayı. 350 tam ortadadır, okulda yukarı yuvarlanır.'],
    ['hata', 'Can “198, 201’den büyük; çünkü 9 ve 8 büyük rakamlar” dedi. Haklı mı?', 'Önce yüzlükleri karşılaştır.', 'Haklı değil. 201’de 2 yüzlük, 198’de 1 yüzlük var. Karşılaştırmaya soldan başlanır.']],
  'MAT.3.1.4':[
    ['hep', '90’a kadar dokuzar say. Her sayının rakamlarını topla. Hep aynı mı çıkıyor?', '18 için 1 ile 8’i topla.', 'Evet, hepsinde 9 çıkar: 9, 18, 27, 36, 45, 54, 63, 72, 81, 90.'],
    ['kac', '60’a kadar altışar, sonra sekizer say. İkisinde de geçen sayılar hangileri?', 'İki sayma dizisini alt alta yaz.', '2 sayı var: 24 ve 48.']],
  'MAT.3.1.5':[
    ['hep', 'Son rakamı çift olan her sayı çift midir? 100’den büyük sayılarla da dene.', 'Yüzlükler ve onluklar ikişerli ayrılır mı?', 'Evet. Onluklar ve yüzlükler hep ikişerli ayrılır. Yalnız birliklere bakmak yeter.'],
    ['hata', 'Mert “0 çift değildir, çünkü hiç yok demektir” dedi. Ona ne dersin?', '10’dan başla, ikişer geri say.', '0 çift sayıdır: 10, 8, 6, 4, 2, 0. İki kişiye paylaştırınca artan da kalmaz.']],
  'MAT.3.1.6':[
    ['hep', 'İki tek sayıyı topla. Sonuç hep çift mi? Neden?', 'Düğmeleri ikişerli diz, açıkta kalana bak.', 'Evet. Her tek sayıdan bir düğme açıkta kalır. O ikisi de birbirine eş olur.'],
    ['ya', '7 + 5 çifttir. Buna 3 eklersen tek mi olur, çift mi? 1 daha eklersen?', 'Eşi olmayan bir tane kaldı mı?', 'Sonuç bir tek, bir çift olur: 7 + 5 + 3 = 15, 15 + 1 = 16.']],
  'MAT.3.1.7':[
    ['kur', '2 ile başla, kendi kuralınla altı adımlı bir sayı örüntüsü kur.', 'Her adımda aynı sayıyı ekle.', 'Örneğin 2, 6, 10, 14, 18, 22. Kuralı siz bulun, doğru mu diye o baksın.'],
    ['kac', 'Örüntü 3, 6 diye başlıyor. Üçüncü sayı ne olabilir? Birden çok yanıt bul.', 'Eklemeyi de iki katını almayı da dene.', '9 olabilir: hep 3 ekler. 12 de olabilir: hep iki katını alır. Kuralını söylemesi gerekir.']],
  'MAT.3.1.8':[
    ['yol', 'Bir kavanoz fasulyeyi saymadan tahmin et. Sonra başka bir yolla yeniden tahmin et.', '10 tanesini ayır. Kaç küme daha var gibi?', 'En çok 100 fasulye koyun. Kümelere ya da sıralara ayırması iyi bir yoldur.'],
    ['ya', 'Kavanoza 60 nohut sığdı. Aynı kavanoza ceviz koysak sayı nasıl değişir?', 'Hangisi daha çok yer kaplar?', 'Ceviz büyüktür, daha az sığar. Önce tahmin etsin, sonra deneyin.']],
  'MAT.3.1.9':[
    ['hep', 'İki yarım hep bir bütün eder mi? Büyük ve küçük pideyle düşün.', 'İki pideyi çiz, yarılarını yan yana koy.', 'Aynı pidenin iki yarısı bir bütün eder. Biri büyük, biri küçük pideden gelirse etmez.'],
    ['kac', 'Kare bir kâğıdı dört eş parçaya kaç ayrı biçimde ayırırsın?', 'Önce yarıya katla, sonra bir daha katla.', 'Örneğin dört şerit, dört küçük kare ya da dört üçgen. Her parça bütünün 1/4 kadarıdır.']],
  'MAT.3.1.10':[
    ['hata', 'Ece keki büyüklü küçüklü 4 parçaya kesti, “Her biri 1/4” dedi. Doğru mu?', 'Parçaları üst üste koyduğunu düşün.', 'Doğru değil. 1/4 demek için dört parçanın eş olması gerekir.'],
    ['kac', 'Evde eş parçalara ayrılmış neler var? Bir parçası hangi kesir?', 'Yumurta kolisine, çikolataya, pencereye bak.', 'Örneğin 6 gözlü kolide bir göz 1/6 olur. Parçalar gerçekten eş mi, sorun.']],
  'MAT.3.1.11':[
    ['kur', 'Paydası 8 olan bir kesir seç. Resmini çiz, hikâyesini anlat.', '8 eş parça çiz, sonra payı boya.', 'Örneğin 3/8: sekiz dilimden üçü yendi. “Kalan hangi kesir?” diye sorun.'],
    ['ya', 'Şeridin 2/6 kadarı boyalı. Bir parça daha boyarsan pay mı değişir, payda mı?', '6 eş parçalı bir şerit çiz.', 'Pay değişir, 3/6 olur. Şerit yine 6 eş parçadır, payda aynı kalır.']],
  'MAT.3.1.12':[
    ['hata', 'Saat 4.45. Duru akrebi 5’e yakın görüp “beşi kırk beş geçiyor” dedi. Yanlış nerede?', 'Akrep 5’e vardı mı, varmak üzere mi?', 'Akrep 5’e yaklaşmış ama varmamış. Saat hâlâ 4’ten sonradır: beşe çeyrek var.'],
    ['kac', 'Yelkovan 3’ün üstünde. Saat kaç olabilir? Üç yanıt bul, akrebi de çiz.', 'Yelkovan 3’teyken kaç dakika geçmiştir?', 'Her saatin çeyrek geçesi olur: 1.15, 7.15, 10.15. Akrep sayıyı biraz geçmiş olmalı.']],
  'MAT.3.1.13':[
    ['yol', 'Doğum gününe kaç gün var? Takvimde tek tek saymadan başka nasıl bulursun?', 'Önce kaç hafta kaldığına bak.', 'Haftaları yedişer sayıp kalan günleri ekleyebilir. Sonra takvimden birlikte bakın.'],
    ['hep', 'Her ay tam 4 hafta mıdır? Takvimde göster.', '28, 30 ve 31 günü yedişer ayır.', 'Hayır. 4 hafta 28 gündür. 30 günde 2, 31 günde 3 gün artar.']],
  'MAT.3.1.14':[
    ['yol', 'Saate bakmadan bir dakikanın dolduğunu nasıl anlarsın? İki yol dene.', 'Yavaşça sayabilir ya da bir şarkı söyleyebilirsin.', 'Siz saatle ölçün. 10 saniye şaşırması doğaldır. “Hangi yol daha çok yaklaştı?” diye sorun.'],
    ['hata', 'Can “Okula yürümem 10 saniye sürüyor” dedi. İnanır mısın?', '10 saniyede nereye kadar yürüyorsun, dene.', '10 saniyede evin içinde birkaç oda geçilir. Okul yolu genellikle dakikalarla söylenir.']],
  'MAT.3.1.15':[
    ['kac', '250 gram ve 500 gramlık paketlerle 1 kilogramı kaç türlü yaparsın?', 'Önce yalnız 500 gramlıkları kullan.', '3 türlü: iki tane 500, bir 500 ile iki 250 ya da dört tane 250.'],
    ['hata', 'Ece “1 kilogram demir, 1 kilogram pamuktan ağırdır” dedi. Haklı mı?', 'İkisini bir terazinin iki gözünde düşün.', 'Haklı değil, ikisi de 1 kilogram. Pamuk yalnız daha çok yer kaplar.']],
  'MAT.3.1.16':[
    ['kac', '20, 50 ve 100 liralarla tam 200 lirayı kaç türlü yaparsın?', 'Önce iki tane 100 lira al, sonra bir tane.', '6 türlü. 100 liraları 2, 1, 0 diye azaltıp kalanı tamamlaması iyi bir yoldur.'],
    ['hata', 'Can “Bende beş kâğıt para var, sende iki. Bendeki daha çok” dedi. Hep öyle mi?', 'Paraların üstünde ne yazdığına bak.', 'Hayır. Beş tane 10 lira 50 lira eder. İki tane 100 lira 200 lira eder.']],
  'MAT.3.2.1':[
    ['yol', '298 + 345 işlemini zihninden iki ayrı yolla yap.', '298’i 300 yapmayı dene.', '300 + 343 = 643 olur. Ya da 300 + 345 = 645, sonra 645 − 2 = 643.'],
    ['hata', 'Ece 612 − 298 işlemini 414 buldu. Hesaplamadan yanlış olduğunu nasıl anlarsın?', '298 hangi yüzlüğe çok yakın?', '612 − 300 = 312 eder. Sonuç buna çok yakın olmalı: 314.']],
  'MAT.3.2.2':[
    ['kac', '4, 5, 6 ve 7’yi birer kez kullan, iki basamaklı iki sayı kur. Toplam en çok kaç olur?', 'Büyük rakamları onlar basamağına koy.', 'En çok 139: 74 + 65 = 139 ya da 75 + 64 = 139.'],
    ['hata', 'Mert 500 − 236 işlemini 336 buldu. Yanlış nerede?', 'Bulduğu sayıya 236 ekle.', '336 + 236 = 572, 500 etmez. Her basamakta büyükten küçüğü çıkarmış. Doğrusu 264.']],
  'MAT.3.2.3':[
    ['yol', '4 × 19 işlemini zihninden iki ayrı yolla yap.', '19, 20’ye ne kadar yakın?', '4 × 20 = 80, 80 − 4 = 76. Ya da 40 + 36 = 76.'],
    ['hep', '10 ile çarpınca sayının sonuna hep 0 mı gelir? Neden?', '34 tane onluk düşün.', 'Evet. 34 tane onluk 340 eder. Her birlik onluk, her onluk yüzlük olur.']],
  'MAT.3.2.4':[
    ['ya', '30 cevizi 7 kişiye eşit paylaştır. Kaç artar? Bir ceviz daha olsa ne değişir?', 'Önce herkese 4 ceviz ver.', 'Herkese 4 düşer, 2 artar. Bir ceviz daha olsa yine 4 düşer, 3 artar.'],
    ['hata', 'Duru 36 × 4 işlemini 124 buldu. Yanlış nerede?', '30 × 4 ile 6 × 4 işlemini ayrı yap.', '120 + 24 = 144 olmalı. 24’ün 2 onluğunu eklemeyi unutmuş.']],
  'MAT.3.2.5':[
    ['ya', 'Bir sayı tut, 5 ekle, 2 ile çarp. Adımların yerini değiştir. Sonuç aynı mı?', '3 ile dene.', 'Aynı değil. 3 için önce ekleyince 16, önce çarpınca 11 çıkar. Sıra önemlidir.'],
    ['hep', 'Bir sayı tut. 4 ekle, 2 ile çarp, 8 çıkar, 2’ye böl. Hep tuttuğun sayı mı çıkıyor?', 'Üç ayrı sayıyla dene.', 'Evet. Eklenen 4, 2 ile çarpılınca 8 olur. 8 çıkınca yalnız sayının iki katı kalır.']],
  'MAT.3.2.6':[
    ['yol', '4 kutunun her birinde 25 kalem var. 18 kalem dağıtıldı. Kalanı iki yolla bul.', '18 kalemi tek kutudan verdiğini düşün.', '100 − 18 = 82. Ya da o kutuda 7 kalır, 75 + 7 = 82.'],
    ['hata', '34 çocuk 5 kişilik masalara oturacak. Ece “6 masa yeter” dedi. Haklı mı?', '6 masaya kaç çocuk oturur?', '6 × 5 = 30, 4 çocuk ayakta kalır. 7 masa gerekir.']],
  'MAT.3.2.7':[
    ['kur', '24 ÷ 4 = 6 işlemine iki ayrı hikâye kur.', 'Birinde 4 kişi, öbüründe 4’erli paketler olsun.', '“24 cevizi 4 kişiye paylaştır” olur. “24 cevizi 4’erli paketle, kaç paket?” de olur.'],
    ['hata', '“Ali 2 defter aldı, 100 lira verdi. Kaç lira geri alır?” Bu problem neden çözülmez?', 'Hangi bilgi eksik?', 'Defterin fiyatı yok. Fiyatı o koysun, problemi siz çözün.']],
  'MAT.3.2.8':[
    ['hata', '“3 × 8 = kutu + 4” yazılı. Ece kutuya 24 yazdı. Yanlış nerede?', 'Eşittirin iki yanı aynı sayı olmalı.', 'Kutuya 20 gelir: 3 × 8 = 20 + 4. Eşittir “iki yan aynı” demektir.'],
    ['kac', '6 × 4 = 24. Sonucu 24 olan başka hangi çarpmalar var?', '24 düğmeyi eşit sıralara diz.', '1 × 24, 2 × 12, 3 × 8 ve bunların tersleri. Hepsi 6 × 4 ile eşittir.']],
  'MAT.3.3.1':[
    ['kac', 'Hangi geometrik cisimlerin 6 yüzü var? Evden birer örnek bul.', 'Kutuların yüzlerini tek tek say.', 'Küp, kare prizma ve dikdörtgen prizma. Zar, süt kutusu, ayakkabı kutusu örnek olabilir.'],
    ['ya', 'Bir küpü yan çevirdin. Köşe, yüz ve ayrıt sayısı değişti mi?', 'Bir zarla dene.', 'Değişmez: 8 köşe, 6 yüz, 12 ayrıt. Çevirmek cismi değiştirmez.']],
  'MAT.3.3.2':[
    ['hata', 'Can ince uzun bir üçgene “Bu üçgen değil” dedi. Haklı mı?', 'Kenarlarını say.', 'Haklı değil. Üç düz kenarı olan her kapalı şekil üçgendir. İnce olması fark etmez.'],
    ['kac', 'Dört kenarlı şekiller çiz. Kaç tanesi birbirinden farklı oldu?', 'Noktalı kâğıtta köşelerin yerini değiştir.', 'Kare, dikdörtgen ve adını bilmediği dörtgenler olur. “Ortak yanları ne?” diye sorun.']],
  'MAT.3.3.3':[
    ['yol', 'Cetvelle bir kare çiz. Cetvelin olmasa nasıl çizerdin?', 'Kareli kâğıdı ya da bir kutunun yüzünü düşün.', 'Kareleri sayabilir ya da kutunun yüzünü çizebilir. “Kenarlar eşit mi?” diye sorun.'],
    ['hata', 'Ece dikdörtgen çizdi ama köşeleri dik olmadı. Hangi araç işe yarar?', 'Defterinin köşesini şeklin köşesine tut.', 'Gönye ya da kareli kâğıt. Bir kâğıdın köşesi de iş görür.']],
  'MAT.3.3.4':[
    ['yol', 'Masanın çevresini ölçmeden tahmin et. Sonra başka bir yolla yeniden tahmin et.', 'Bir karışını gözünde canlandır. Kenara kaç tane sığar?', 'Yan yana iki kenarı tahmin edip iki katını alabilir. Sonra metreyle ölçüp karşılaştırın.'],
    ['hep', 'Odanı karışla ve adımla ölç. Hangisinde sayı daha büyük? Hep öyle mi olur?', 'Aynı kenarı iki yolla ölç.', 'Karışla ölçünce. Ölçü küçüldükçe sayı büyür, bu her uzunlukta böyledir.']],
  'MAT.3.3.5':[
    ['hata', 'Can “Uzun bardak her zaman daha çok su alır” dedi. Nasıl denersin?', 'Bir bardağın suyunu öbürüne boşalt.', 'Boyu yetmez, genişliği de önemlidir. Suyu birinden öbürüne dökmek iyi bir denemedir.'],
    ['ya', '1 litrelik şişe 5 bardağı dolduruyor. Daha küçük bardak seçersen ne değişir?', 'Aynı suyu çay bardaklarına dök.', 'Bardak sayısı artar, su aynı kalır. Önce tahmin etsin, sonra soğuk suyla deneyin.']],
  'MAT.3.3.6':[
    ['kac', 'Karenin, dikdörtgenin ve dairenin kaç simetri doğrusu var? Katlayarak bul.', 'Kâğıttan kes, üst üste gelen katları say.', 'Karede 4, dikdörtgende 2 tane. Dairenin ortasından geçen her kat olur, saymakla bitmez.'],
    ['ya', 'Kareyi bir yana uzatıp dikdörtgen yaptın. Hangi simetri doğruları kayboldu?', 'İki kâğıdı da köşeden köşeye katla.', 'Köşeden köşeye olan 2 doğru kayboldu. Enine ve boyuna olan 2 doğru kaldı.']],
  'MAT.3.3.7':[
    ['hata', 'Duru yarım kelebeği tamamladı ama iki kanat aynı yöne bakıyor. Yanlış nerede?', 'Simetri doğrusuna küçük bir ayna tut.', 'İki kanat birbirine bakmalı. Doğruya yakın olan nokta öbür yanda da yakın olur.'],
    ['kur', 'Kareli kâğıda yarım bir şekil çiz. Öbür yarısını bana tamamlat.', 'Köşeleri çizgilerin kesiştiği yere koy.', 'Bilerek bir yanlış yapın. Kareleri sayarak yanlışı bulsun.']],
  'MAT.3.3.8':[
    ['kur', 'Simetri doğrusunun bir yanına beş kare boya. Öbür yanı için kod yaz.', '“2 kare sola git, boya” gibi yaz.', 'Kodu siz uygulayın. Şekil simetrik olmadıysa hangi adımın şaştığını bulsun.'],
    ['ya', 'Kod “2 sağa, 1 yukarı, boya” diyor. Doğrunun solundaki eşi için kod nasıl olur?', 'Simetri doğrusu yukarıdan aşağı iniyor. Hangi yön değişir?', '“2 sola, 1 yukarı, boya” olur. Sağ ile sol yer değiştirir, yukarı aynı kalır.']],
  'MAT.3.4.1':[
    ['hep', 'Sınıfta en çok futbol seçildi. Öyleyse çoğu kişi futbolu mu seçti?', 'Öbür seçenekleri de topla.', 'Hep öyle olmaz. Futbol 8, basketbol 7, yüzme 6 ise 13 kişi başka bir şey seçmiştir.'],
    ['kur', 'Evde merak ettiğin bir soru seç, veri topla. Sonucu nasıl gösterirsin?', 'Önce çetele tut, sonra nokta grafiği çiz.', 'Örneğin “Bu hafta kaç ekmek aldık?” Sonunda “Buna göre ne yapalım?” diye sorun.']],
  /* ── 4. sınıf ── */
  'MAT.4.1.1':[
    ['yol', '25 000 sayısını iki ayrı yolla göster.', 'Binlik kümeleri ya da sayı doğrusunu dene.', '25 binlik ya da 2 on binlik ile 5 binlik olabilir. Sayı doğrusu da bir yoldur.'],
    ['hata', 'Ece “kırk bin elli” duydu, 4050 yazdı. Yanlış nerede?', 'Kaç tane binlik var?', '40 binlik var, sayı 40 050 yazılır. Boş basamaklara 0 konur.']],
  'MAT.4.1.2':[
    ['kac', '0, 3 ve 7’den ikişer kartın var. En büyük ve en küçük altı basamaklı sayı kaç?', 'Sayı 0 ile başlar mı?', 'En büyüğü 773 300, en küçüğü 300 377. Başa 0 gelirse sayı altı basamaklı olmaz.'],
    ['ya', '52 318 sayısında 2 ile 3’ün yerini değiştir. Sayı nasıl değişir?', 'Kaç binlik, kaç yüzlük oldu?', '53 218 olur, 900 artar. Bir binlik arttı, bir yüzlük azaldı.']],
  'MAT.4.1.3':[
    ['kac', 'En yakın binliği 4000 olan en küçük ve en büyük sayı kaç?', 'Sayı doğrusunda 3000 ile 5000 arasına bak.', 'En küçüğü 3500, en büyüğü 4499. 3500 tam ortadadır, okulda yukarı yuvarlanır.'],
    ['hep', '2449’u önce onluğa, sonra yüzlüğe, sonra binliğe yuvarla. Doğrudan binliğe yuvarlasan da öyle mi çıkar?', 'İki yolu alt alta yaz.', 'Hayır. Adım adım 2450, 2500, 3000 çıkar. Doğrudan 2000 çıkar, doğrusu budur.']],
  'MAT.4.1.4':[
    ['yol', '2300’den 5000’e yüzer ve biner say. İleri de geri de gidebilirsin. En az kaç adım gerekir?', 'Önce 5000’i geçmeyi dene.', '2 biner, 7 yüzer 9 adım eder. 3 biner ileri, 3 yüzer geri giderse 6 adım yeter.'],
    ['hep', 'Yüzer sayarken hangi basamaklar hiç değişmez? 1000’i geçince de öyle mi?', '750’den başla, sayıları alt alta yaz.', 'Onlar ve birler hiç değişmez. 950’den sonra 1050 gelir; yüzler 0, binler 1 olur.']],
  'MAT.4.1.5':[
    ['yol', 'Yan yana bitişik kareler yap. 1 kare 4, 2 kare 7 çubuk ister. 10 kare kaç çubuk?', 'Her yeni kare kaç çubuk ister?', '31 çubuk. İlk kareye 4, sonraki 9 karenin her birine 3 çubuk gerekir.'],
    ['kur', 'Hem artan hem azalan bir örüntü kur. Örneğin önce 5 ekle, sonra 2 çıkar.', 'İki kuralı sırayla uygula, altı sayı yaz.', '10 ile başlarsa 10, 15, 13, 18, 16, 21 olur. Sıradaki sayıyı siz bulun.']],
  'MAT.4.1.6':[
    ['hata', 'Can “5/4 diye kesir olmaz, bütün zaten 4 parça” dedi. Ona ne gösterirsin?', 'İki pideyi dörder eş dilime ayır.', 'Bir pideden 4, öbüründen 1 dilim alınır: 5/4 = 1 tam 1/4.'],
    ['kac', 'Paydası 5 olan, 2’den küçük bileşik kesirleri bul.', 'Sayı doğrusunda 1 ile 2 arasını 5 eş parçaya ayır.', '5 kesir: 5/5, 6/5, 7/5, 8/5 ve 9/5. Bileşik kesirde pay paydadan küçük değildir.']],
  'MAT.4.1.7':[
    ['kac', '1/2 kesrine denk kesirler bul. Paydaları en çok 12 olsun.', 'Kâğıt şeridi yarıya katla, sonra yeniden katla.', '5 kesir: 2/4, 3/6, 4/8, 5/10 ve 6/12. Payda hep payın iki katıdır.'],
    ['ya', 'Şeridin yarısını boya, sonra şeridi bir daha katla. Boyalı yer büyüdü mü?', 'Şimdi kaç eş parça var, kaçı boyalı?', 'Büyümedi. 1/2 ile 2/4 aynı yerdir. Parçalar çoğaldı ama küçüldü.']],
  'MAT.4.1.8':[
    ['hata', 'Ece “1/8, 1/4’ten büyüktür, çünkü 8 büyük” dedi. Ona ne dersin?', 'Eş iki şeridin birini 4’e, birini 8’e katla.', 'Aynı bütün daha çok parçaya ayrılınca parçalar küçülür. 1/4 daha büyüktür.'],
    ['hep', '1/3, 1/4’ten hep büyük müdür? Elma ile karpuzu düşün.', 'Önce iki eş elma, sonra elma ile karpuz çiz.', 'Bütünler eşse evet. Ama karpuzun 1/4’ü, elmanın 1/3’ünden büyüktür.']],
  'MAT.4.1.9':[
    ['kac', 'Paydası 9 olan hangi kesirler 2/9 ile 7/9 arasındadır?', '9 eş parçalı bir şerit çiz.', '4 kesir: 3/9, 4/9, 5/9 ve 6/9. Paydalar eşitse paylara bakılır.'],
    ['kur', 'Paydaları eşit üç kesirle bir yarış hikâyesi anlat. Kim önde?', 'Yolu 10 eş parçaya ayır.', 'Örneğin üçü yolun 3/10, 6/10 ve 8/10 kadarını gitti. 8/10 giden öndedir.']],
  'MAT.4.1.10':[
    ['yol', '24 cevizin 3/4 kadarını iki ayrı yolla bul.', 'Önce 1/4 kadarını bul.', '24 ÷ 4 = 6, 3 × 6 = 18. Ya da kalan çeyreği çıkarır: 24 − 6 = 18.'],
    ['hata', 'Bir kutudaki kalemlerin 2/5 kadarı 8 kalem. Can “Kutuda 16 kalem var” dedi. Doğru mu?', '5 eş parça çiz, 8’i iki parçaya paylaştır.', 'Doğru değil. Bir parça 4 kalem, beş parça 20 kalem eder.']],
  'MAT.4.1.11':[
    ['hata', 'Duru 2/7 + 3/7 = 5/14 yazdı. Yanlış nerede?', '7 eş parçalı bir şerit çiz, boya.', 'Parçaların büyüklüğü değişmez, payda 7 kalır: 2/7 + 3/7 = 5/7.'],
    ['kac', 'Paydası 8 olan iki kesrin toplamı 7/8. Hangi kesirler olabilir?', 'Toplamı 7 olan paylar bul.', '3 ikili: 1/8 ile 6/8, 2/8 ile 5/8, 3/8 ile 4/8. 0/8 ile 7/8 diyen de haklıdır.']],
  'MAT.4.1.12':[
    ['kur', '7/10 − 4/10 işlemine uyan bir hikâye kur.', 'Yol, su ya da pide düşün.', 'Örneğin şişenin 7/10 kadarı doluydu, 4/10 kadarı içildi. Kalan 3/10 olur.'],
    ['yol', 'Ali kitabın 3/8 kadarını dün, 2/8 kadarını bugün okudu. Kalanı iki yolla bul.', '8 eş parçalı bir şerit çiz.', '3/8 + 2/8 = 5/8, 8/8 − 5/8 = 3/8. Ya da bütünden sırayla çıkarır.']],
  'MAT.4.1.13':[
    ['hata', 'Mert “2 kilometre, 200 metredir” dedi. Yanlış nerede?', '1 kilometre kaç metredir?', '1 kilometre 1000 metre, 2 kilometre 2000 metredir. 200 metre bunun çok azıdır.'],
    ['yol', '3 metre 45 santimetreyi başka nasıl söylersin? İki yol bul.', 'Hepsini tek birimle söylemeyi dene.', '345 santimetre ya da 3450 milimetre. Uzunluk aynı, yalnız birim değişti.']],
  'MAT.4.2.1':[
    ['yol', '1000 − 398 işlemini zihninden iki ayrı yolla yap.', '398, 400’e ne kadar yakın?', '1000 − 400 = 600, 600 + 2 = 602. Ya da 398’den 1000’e ileri sayar.'],
    ['hata', 'Ece 500 − 199 için 500’den 200 çıkardı, sonra 1 daha çıkardı. Yanlış nerede?', '200 çıkarınca fazla mı çıkardı, eksik mi?', '200 çıkarınca zaten 1 fazla çıkardı. 1 eklemeliydi: 300 + 1 = 301.']],
  'MAT.4.2.2':[
    ['ya', '4000 − 1256 işleminde iki sayıyı da 1 azalt. Fark değişir mi?', '3999 − 1255 işlemini yap.', 'Fark aynı kalır: 3999 − 1255 = 2744. Bu yolda onluk bozmak da gerekmez.'],
    ['hata', 'Can 3065 + 478 işlemini alt alta yazdı, 7845 buldu. Yanlış nerede?', '8’i hangi basamağın altına yazmış?', 'Basamakları kaydırmış, 478’i 4780 gibi toplamış. Doğrusu: 3065 + 478 = 3543.']],
  'MAT.4.2.3':[
    ['hata', 'Ece 49 × 21 işlemini 149 buldu. Hesaplamadan yanlış olduğunu nasıl anlarsın?', '50 × 20 kaç eder?', '50 × 20 = 1000 eder. Sonuç buna yakın olmalı: 49 × 21 = 1029.'],
    ['yol', '312 ÷ 6 işleminin sonucunu iki ayrı yolla tahmin et.', '312’ye yakın, 6’ya kolay bölünen bir sayı bul.', '300 ÷ 6 = 50 ve 360 ÷ 6 = 60. Sonuç ikisinin arasında, 50’ye yakındır.']],
  'MAT.4.2.4':[
    ['yol', '36 × 25 işlemini kısa yoldan yap. Başka bir kısa yol daha bul.', 'Dört tane 25 kaç eder?', '9 × 100 = 900. Ya da 36 × 100 = 3600, sonra 3600 ÷ 4 = 900.'],
    ['hep', '5 ile çarpmak yerine 10 ile çarpıp yarısını alsan hep olur mu?', '48 ve 7 ile dene.', 'Evet, 5, 10’un yarısıdır. 48 × 10 = 480, yarısı 240: 48 × 5 = 240.']],
  'MAT.4.2.5':[
    ['ya', '25 × 16 = 400. Öyleyse 25 × 17 kaç eder? Baştan çarpma.', '17 tane 25, 16 tane 25’ten ne kadar fazla?', '400 + 25 = 425. Çarpan 1 artınca sonuç bir tane 25 artar.'],
    ['hata', 'Mert 617 ÷ 6 işleminde bölümü 12, kalanı 5 buldu. Yanlış nerede?', '12 × 6 kaç eder, 617’ye yakın mı?', '12 × 6 = 72, 617’den çok uzak. Onlar basamağına 0 yazmamış: bölüm 102, kalan 5.']],
  'MAT.4.2.6':[
    ['kur', 'Bir yönerge yaz. Hangi sayıyı tutarsam tutayım sonuç 10 çıksın.', 'Tutulan sayıyı bir yerde çıkarmayı düşün.', 'Örneğin: sayı tut, 10 ekle, tuttuğun sayıyı çıkar. Siz birkaç sayıyla deneyin.'],
    ['ya', '“3 ile çarp, 6 ekle, 3’e böl.” 5 ile dene. 6 yerine 9 eklersen?', 'Her adımın sonucunu yaz.', 'İlkinde 15, 21, 7 olur. 9 eklenirse 15, 24, 8 olur. Eklenen 3, sonunda 1 kalır.']],
  'MAT.4.2.7':[
    ['yol', '3 defter kırk beşer lira, 2 kalem yirmişer lira. 200 lira yeter mi? İki yolla düşün.', 'Önce yuvarlayarak tahmin et.', '135 + 40 = 175, yeter. Yuvarlayınca 150 + 40 = 190, yine 200’den az.'],
    ['hata', '“Gemide 26 koyun, 10 keçi var. Kaptan kaç yaşında?” Ece 36 dedi. Ne dersin?', 'Verilen sayılar soruyla ilgili mi?', 'Bu bilgiyle yaş bulunmaz. Sayıları hemen toplamadan önce soruya bakmak gerekir.']],
  'MAT.4.2.8':[
    ['kur', 'Yanıtı 120 olan, iki işlemli bir problem kur.', 'Önce sonucu 120 olan iki işlem yaz.', 'Örneğin 50 × 3 = 150, 150 − 30 = 120. Siz çözün. Eksik bilgi varsa birlikte tamamlayın.'],
    ['ya', '“6 kutunun her birinde 24 yumurta var.” Buna bölme gereken bir soru ekle.', 'Yumurtaları başka paketlere koymayı düşün.', 'Örneğin “8’erli paketlesek kaç paket olur?” 6 × 24 = 144, 144 ÷ 8 = 18.']],
  'MAT.4.2.9':[
    ['hata', 'Can 25 × 4 = 100 ÷ 2 = 50 yazdı. Yanlış nerede?', 'Her eşittirin iki yanını ayrı ayrı hesapla.', 'İlk yan 100, son yan 50 oldu. Ayrı yazmalı: 25 × 4 = 100, 100 ÷ 2 = 50.'],
    ['yol', '“48 + 37 = kutu + 40” yazılı. Toplamı bulmadan kutuyu nasıl bulursun?', '37’den 40’a kaç arttı?', '48 + 37 = 45 + 40. Bir sayı 3 artınca öbürü 3 azalır, toplam aynı kalır.']],
  'MAT.4.3.1':[
    ['kac', '6 kareyi birleştirip küp açınımı çiz. Kaç ayrı açınım bulursun?', 'Kâğıttan kes, katlayıp dene.', '11 ayrı açınım var. Üç dört tanesini bulması yeter. Dönmüş ve ters çevrilmiş hâlleri aynı sayılır.'],
    ['hata', 'Can 6 kareyi tek sıra dizdi, “Bu küp olur” dedi. Katlayınca ne olur?', 'Kâğıttan kes ve katla.', 'Küp olmaz. Kareler üst üste biner, iki yan açık kalır.']],
  'MAT.4.3.2':[
    ['hep', 'Her kare bir dikdörtgen midir? Her dikdörtgen kare midir?', 'Köşelerine ve karşılıklı kenarlarına bak.', 'Her kare dikdörtgendir: köşeleri dik, karşılıklı kenarları eşit. Her dikdörtgen kare değildir.'],
    ['kac', '12 eş çubuğun hepsini kullan. Kaç ayrı üçgen yaparsın?', 'En uzun kenar, öbür ikisinin toplamından kısa olmalı.', '3 üçgen: kenarları 4, 4, 4 ya da 5, 5, 2 ya da 3, 4, 5 çubuk.']],
  'MAT.4.3.3':[
    ['kac', 'Çevresi 20 santimetre olan dikdörtgenler çiz. Kenarları tam santimetre olsun. Kaç tane var?', 'Yan yana iki kenarın toplamı kaç olmalı?', '5 dikdörtgen: 1 ile 9, 2 ile 8, 3 ile 7, 4 ile 6, 5 ile 5. Sonuncusu karedir.'],
    ['hata', 'Ece kenarı ölçerken cetveli 1’den başlattı, 8’i okudu. Kenar 8 santimetre mi?', '1 ile 8 arasındaki aralıkları say.', 'Hayır, 7 santimetre. Cetvelde 0’dan başlanır; çizgiler değil aralıklar sayılır.']],
  'MAT.4.3.4':[
    ['ya', 'Masayı önce büyük, sonra küçük kâğıtlarla kapla. Hangisinden daha çok gerekir?', 'Önce tahmin et, sonra bir sıra diz.', 'Küçük kâğıttan. Kâğıt küçüldükçe sayı artar, masanın alanı değişmez.'],
    ['hep', 'Çevresi eşit olan iki şeklin alanı da hep eşit midir?', 'Kareli kâğıda 3’e 3 ve 1’e 5 çiz.', 'Hayır. İkisinin çevresi de 12 birimdir. Biri 9, öbürü 5 kare kaplar.']],
  'MAT.4.3.5':[
    ['ya', 'Kapıyı biraz aç, sonra daha çok aç. Açı nasıl değişti? Kapının boyu değişti mi?', 'Kapının ilk yeri ile son yerine bak.', 'Kapı döndükçe açı büyür, boyu aynı kalır. Açı, ne kadar döndüğünü anlatır.'],
    ['kur', 'Çeyrek ve yarım dönüşlerle bir dans kur. Sonunda ilk yönüne bak.', 'Dönüşlerini say.', 'Örneğin 4 kez çeyrek sağa ya da 2 kez yarım dönüş. Dansı siz yapın, o denetlesin.']],
  'MAT.4.3.6':[
    ['ya', 'Bir açıyı kâğıttan kestiğin dilimle ölç. Dilim daha küçük olsa sayı ne olur?', 'İki ayrı dilim kes, aynı açıyı ölç.', 'Sayı büyür. Herkes aynı sonucu bulsun diye ortak bir araç gerekir: açıölçer.'],
    ['yol', 'Açıölçerin yok. İki açıdan hangisi büyük, nasıl anlarsın?', 'Birini ince kâğıda çiz.', 'Üst üste koyabilir ya da kâğıdın köşesiyle karşılaştırabilir. Ama kaç derece olduğunu bulamaz.']],
  'MAT.4.3.7':[
    ['hata', 'Duru “Bu açının kolları uzun, öyleyse geniş açıdır” dedi. Haklı mı?', 'Kollarını kısalt, köşeye yeniden bak.', 'Haklı değil. Kolların boyu açıyı değiştirmez. Kâğıdın köşesiyle karşılaştırsın.'],
    ['kac', 'Tam saatlerde akrep ile yelkovan ne zaman dar açı yapar?', 'Önce dik açı yaptığı saatleri bul.', '4 saatte: 1, 2, 10 ve 11. 3 ile 9’da dik açı olur.']],
  'MAT.4.3.8':[
    ['hep', 'Aynadaki görüntün sana hep eş midir? Sağ elini kaldır, bak.', 'Bir eline toka ya da ip tak.', 'Boyu ve biçimi eştir, yönü terstir. Doğruya göre simetride de böyle olur.'],
    ['ya', 'Şekli simetri doğrusundan uzaklaştır. Simetriği ne yapar?', 'Aynayı kâğıda dik tut, şekli yavaşça çek.', 'O da aynı kadar uzaklaşır. Doğruya olan iki uzaklık hep eşittir.']],
  'MAT.4.3.9':[
    ['hata', 'Can şekli doğrunun öbür yanına kaydırdı, “Bu onun simetriği” dedi. Yanlış nerede?', 'Kâğıdı doğrudan katla.', 'Kaydırmak yetmez. Katlayınca iki şekil üst üste gelmeli, yönü ters olur.'],
    ['yol', 'Bir şeklin simetriğini çiz. Sonra başka bir yolla sına.', 'Kare sayabilir ya da kâğıdı katlayabilirsin.', 'Kareleri saymak, kâğıdı katlamak ve ayna tutmak üç ayrı yoldur.']],
  'MAT.4.3.10':[
    ['yol', 'Üçgen ve karelerle bir ev yap, kodunu yaz. Kod daha kısa olur mu?', 'Aynı adımları “3 kez” diye yaz.', 'Yinelenen adımı “3 kez yap” diye yazması kodu kısaltır. Siz uygulayın, ev çıkıyor mu, bakın.'],
    ['hata', 'Kod “kare koy, üçgen koy” diyor. Ev yaptık ama çatı yanda kaldı. Kodda ne eksik?', 'Üçgen karenin neresine gelmeli?', 'Yer eksik. “Üçgeni karenin üst kenarına koy” demek gerekir.']],
  'MAT.4.4.1':[
    ['kur', 'Yarın için üç cümle kur: biri imkânsız, biri olabilir, biri kesin olsun.', 'Havayı, okulu ve yemeği düşün.', 'Örneğin “Yarın 25 saat sürer” imkânsızdır. “Kesin dediğin gerçekten kesin mi?” diye sorun.'],
    ['ya', 'Torbada 5 kırmızı düğme var. Kırmızı çekmek kesin. Bir mavi eklersen ne değişir?', 'Torbaya düğmeleri koy, dene.', 'Kırmızı çekmek artık kesin değil, olabilir. Mavi çekmek imkânsızdı, o da olabilir oldu.']],
  'MAT.4.4.2':[
    ['hata', 'İki grafikte de 6 nokta var. Can “Sayılar eşit” dedi. Neye bakmayı unuttu?', 'Grafiklerin yanındaki açıklamayı oku.', 'Birinde nokta 1, öbüründe 2 kişi olabilir. O zaman biri 6, öbürü 12 kişidir.'],
    ['kur', 'Hafta içi ile hafta sonunu karşılaştıran bir soru bul. Veriyi nasıl toplarsın?', 'İki grup için ayrı çetele tut.', 'Örneğin kaç sayfa okuduğu. Hafta içi 5, hafta sonu 2 gündür. Bunu hesaba katması gerekir.']],
};

export const DERIN_SINIF = [['1', '1. sınıf'], ['2', '2. sınıf'], ['3', '3. sınıf'], ['4', '4. sınıf']];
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
/** Kesirler alt alta yazılır: 3/8 → üstte 3, altta 8 */
export const derinYazi = (m) => m.replace(/(\d+)\/(\d+)/g, '<span class="og-kesir" role="img" aria-label="$1 bölü $2"><b>$1</b><b>$2</b></span>');
/** Sesli okuma metni */
export const derinSes = (k) => derinSoru(k).soru.replace(/(\d)\u00a0(?=\d{3})/g, '$1').replace(/(\d+)\/(\d+)/g, '$1 bölü $2')
  .replace(/ − /g, ' eksi ').replace(/ \+ /g, ' artı ').replace(/ × /g, ' çarpı ').replace(/ ÷ /g, ' bölü ').replace(/ = /g, ' eşittir ');
/** Soru kutusu: uygulama ve site aynı kutuyu kullanır. ses: seslendirme düğmesi, alt: kutunun altındaki düğmeler */
export const derinKutu = (k, { ses = '', alt = '', konu = '' } = {}) => {
  const s = derinSoru(k), [im, ad] = TUR[s.tur];
  return `<div class="rhb-drn" data-derin="${k}"><div class="rhb-drn-ust"><p class="rhb-drn-tur"><span aria-hidden="true">${im}</span> ${ad}${konu ? ` <em>${konu}</em>` : ''}</p>${ses}</div><p class="rhb-drn-soru">${derinYazi(s.soru)}</p>
    <details><summary>💡 İpucu</summary><p>${derinYazi(s.ipucu)}</p></details><details><summary>👂 Ne duymalısınız?</summary><p>${derinYazi(s.duy)}</p></details>${alt}</div>`;
};

/** Uygulamada ve sitede ortak: nasıl kullanılır, ne zaman kullanılmaz, araştırma ne diyor? */
export const derinNasil = (h) => `<${h} id="nasil">Nasıl sorulur?</${h}><ol class="rhb-basamak">${NASIL.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
  <div class="rhb-kutu"><h3>Her konuda işe yarar</h3><ul>${CEP.map((m) => `<li>“${m}”</li>`).join('')}</ul></div>
  ${UYARI.map(([a, b]) => `<p><b>${a}:</b> ${b}</p>`).join('')}`;
export const derinKanit = () => `<details class="rhb-kanit"><summary>Neye dayanıyor?</summary>${KANIT.map((m) => `<p>${KAYNAK.reduce((t, [ad, u]) => t.replace(ad, `<a href="${u}" rel="noopener" target="_blank">${ad}</a>`), m)}</p>`).join('')}</details>`;
