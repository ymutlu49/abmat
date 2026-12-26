/* ABMATO — İki haftalık yarıyıl planı. Çocuğun okuduğu sınıfa göre: haftada üç gün, günde yaklaşık 10 dakika.
   Alanlar js/data/yaz.js ile aynıdır (e: etkinlik, o: oyun, d: “Tatilin içinde” işi).
   Konular programın ilk iki temasındandır; ders saatlerine göre ikisi de birinci dönemde biter (toplam saatin %38–42’si).
   Aynı çocuk yazın aynı sınıfın yaz planını yapar: etkinlik, oyun ve işler o planla çakışmaz.
   Denetim: scripts/yaz-denetimi.mjs. Eşleme ve metinler ABMATO’nundur. */
export const YARIYIL = {
  oo:[
    { ad:'Rakam ne diyor?', e:'v44', o:'MAB.9', i:'🥄', d:'Rakam Kadar Kaşık', yap:'Bir kâğıda büyükçe 4 yazıp masaya koyun. O kadar kaşık getirsin.', sor:'Bu rakam ne diyor? Kaç kaşık gerekir?', y:'4 kaşık gerekir. Eksik ya da fazla getirirse birlikte sayın. Sonra o yazsın, siz getirin.', prog:'MAB.9@60-72:ç', h:'4' },
    { ad:'Hikâyeyi göster', e:'w01', o:'MAB.6', i:'🍊', d:'Mandalina Hikâyesi', yap:'Masaya 3 mandalina koyun. “Dedesi 2 tane daha verdi” deyin. Hikâyeyi mandalinalarla göstersin.', sor:'Önce nasıldı, şimdi nasıl? Kaç mandalina oldu?', y:'5 mandalina oldu. Sonra kendisi bir hikâye uydursun.', prog:'MAB.6@60-72:ab', h:'3+2' },
  ],
  1:[
    { ad:'Bir bakışta kaç?', e:'f01', o:'MAT.1.1.2', i:'🌰', d:'Cevizleri Diz', yap:'6 ceviz ya da 6 kaşık alın. Önce dağınık koyun, sonra ikişer ikişer dizsin.', sor:'Hangisinde sayması daha kolay? Başka nasıl dizersin?', y:'Üç ikili de iki üçlü de 6 eder. Dizince saymadan görmek kolaylaşır.', dk:'Ceviz alerjisi varsa kaşık kullanın. Cevizi siz kırın; kabuğu keskindir.', prog:'1.1.2:ab', h:'3*2' },
    { ad:'Çok mu, az mı?', e:'u01', o:'MAT.1.1.4', i:'🧦', d:'İki Çekmece', yap:'İki çekmeceyi açın. Kaç çift çorap, kaç kazak var? İkisini de saysın.', sor:'Hangisi daha çok? İkisinin aynı olan bir yanını bul.', y:'“Çorap daha çok, kazak daha az” gibi tam cümle kursun. Benzerlik de arasın: ikisi de 5’ten çok.', prog:'1.1.4:abc' },
  ],
  2:[
    { ad:'Zıplayarak say', e:'v10', o:'MAT.2.1.4', i:'🖐️', d:'Sofrada Kaç Parmak?', yap:'Sofradaki herkes ellerini açsın. Çocuk parmakları el el, beşer beşer saysın.', sor:'Hepsi kaç parmak? İki el inerse kaç kalır?', y:'Dört kişiyseniz 40 parmak: 5, 10, 15 diye gider. İki el inince beşer geri sayar: 40, 35, 30.', prog:'2.1.4:b', h:'4*10' },
    { ad:'Evdeki cisimler', e:'v22', o:'MAT.2.3.1', i:'🥫', d:'Dolapta Cisim Avı', yap:'Mutfak dolabını birlikte açın. Bir kutu, bir konserve, bir portakal bulun.', sor:'Hangisi yuvarlanır, hangisi üst üste durur? Adı ne?', y:'Kutu dikdörtgenler prizmasına, konserve silindire, portakal küreye benzer. Silindir hem yuvarlanır hem üst üste durur.', dk:'Cam kavanozları ve yüksek raftakileri siz indirin.', prog:'2.3.1:abcç' },
  ],
  3:[
    { ad:'Tek mi, çift mi?', e:'o06', o:'MAT.3.1.5', i:'🚪', d:'Kapı Numaraları', yap:'Yürürken bir kaldırımdaki kapı numaralarını okuyun. Evdeyseniz kitabın sağ sayfalarına bakın.', sor:'Bunlar tek mi, çift mi? Sıradaki numara ne olabilir?', y:'Çoğu sokakta bir yan tek, öbür yan çifttir. Kitaplarda sağ sayfa genellikle tektir. Birler basamağına bakmak yeter.', dk:'Karşıya geçmeyin; öbür yana kaldırımdan bakın.', prog:'3.1.5:abç' },
    { ad:'Yarım ve çeyrek', e:'v28', o:'MAT.3.1.9', i:'🥛', d:'Yarımın Yarısı', yap:'Düz kenarlı bir bardağı yarısına kadar suyla doldurun. Bu suyun yarısını başka bardağa boşaltsın.', sor:'İlk bardağın kaçta kaçı dolu kaldı? Nasıl yazarız?', y:'Bardağın dörtte biri dolu: 1/4. Yarımın yarısı çeyrektir, iki çeyrek 1/2 eder.', dk:'Plastik bardak kullanın, dökülen suyu hemen silin.', prog:'3.1.9:abc' },
  ],
  4:[
    { ad:'Binler ve birler', e:'o03', o:'MAT.4.1.2', i:'📰', d:'Haberdeki Büyük Sayı', yap:'Haberde ya da bir ilanda beş basamaklı bir sayı bulun. Yoksa 48 205 yazın.', sor:'Bu sayıyı oku. Binler bölüğünde ne yazıyor? İlk rakamın değeri ne?', y:'48 205 için: kırk sekiz bin iki yüz beş. Binler bölüğünde 48 var. İlk rakam 4, değeri 40 000.', prog:'4.1.1:c 4.1.2:ab' },
    { ad:'Bir bütünden fazlası', e:'v36', o:'MAT.4.1.6', i:'🍎', d:'Yarım Elmalar', yap:'3 elmayı siz ortadan ikiye bölün. Çocuk 5 yarımı bir tabağa koysun.', sor:'Tabakta ne kadar elma var? İki türlü söyle.', y:'5/2 elma ya da 2 tam 1/2 elma. 4 yarım 2 bütün eder, 1 yarım kalır.', dk:'Elmaları siz kesin.', prog:'4.1.6:abc', h:'5-4' },
  ],
};
export const YARIYIL_DAYANAK = 'Konular programın ilk iki temasından; ders saatlerine göre ikisi de birinci dönemde işlenir. Okul öncesi programında dönem ayrımı yoktur. Öğretmeniniz sırayı değiştirmiş olabilir; işlenmemiş bir konu çıkarsa atlayın. Yeni konu eklemedik. Matematikte bir konuya ara verip yeniden dönmek, arka arkaya çalışmaktan biraz daha iyi sonuç veriyor (Murray ve ark., 2025); ilkokulda yapılan çalışma azdır.';
/** Ana sayfada görünme zamanı: 18 Ocak – 10 Şubat (2027’de tatil 25 Ocak – 5 Şubat) */
export const yariyilMi = (d = new Date()) => { const g = (d.getMonth() + 1) * 100 + d.getDate(); return g >= 118 && g <= 210; };
