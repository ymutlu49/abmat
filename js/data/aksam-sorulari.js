/* ABMATO — Akşam Sorusu: kısa bir öykü ve aynı öyküden üç düzeyde soru.
   Düzey sırası: okul öncesi · 1–2. sınıf · 3–4. sınıf.
   Soru: [soru, yanıt, nasıl düşünülür, program bağı (icerik-curriculum yazımı), sağlama işlemi]
   Sağlama işlemini scripts/duzey-denetimi.mjs hesaplar; sonuç yanıtta geçmezse derleme durur.
   Öykü + soru biçiminin esini: Bedtime Math (Berkowitz vd., 2015). Metinler ABMATO’ya özgüdür. */
export const AKSAM_DUZEY = [['Okul öncesi', '3–6 yaş'], ['1–2. sınıf', '6–8 yaş'], ['3–4. sınıf', '8–10 yaş']];

/** Düzey adı: üçüncü sorunun konusu yalnız 4. sınıfta geçiyorsa bunu açıkça yazar. */
export const aksamDuzeyAd = (q, i) => (i === 2 && q.s[2][3].split(' ').every((k) => k.startsWith('4.')) ? '4. sınıf' : AKSAM_DUZEY[i][0]);

export const AKSAM_SORULARI = [
  { id:'q-kedi', ikon:'🐈', ad:'Merdivendeki Kediler', oyku:'Apartmanın merdiveninde kediler oturuyor. En üst basamakta tekir, onun altında sarman, en altta da pamuk gibi beyaz bir kedi var.', s:[
    ['Merdivende kaç kedi var?', '3 kedi', 'Her kedi için bir parmak açın, sonra parmakları sayın.', 'MAB.1@48-60:ç', '1+1+1'],
    ['Üç kedinin toplam kaç kulağı var?', '6 kulak', 'Her kedide 2 kulak: 2, 4, 6.', '2.1.4:b 2.2.4:b', '3*2'],
    ['Üç kedinin kulaklarıyla patileri toplam kaç eder?', '18', 'Bir kedide 2 kulak, 4 pati, yani 6. Üç kedide 3 × 6.', '3.2.6:be', '3*(2+4)']] },
  { id:'q-simit', ikon:'🥯', ad:'Simit Tepsisi', oyku:'Simitçi amca tepsisini başının üstünde taşıyor. Mahalleye girince simitler bir bir azalmaya başlıyor.', s:[
    ['Tepside 5 simit vardı, 1’ini siz aldınız. Kaç simit kaldı?', '4 simit', 'Beş parmak açın, birini kapatın.', 'MAB.5@60-72:b', '5-1'],
    ['Tepside 20 simit vardı, 7’si satıldı. Kaç simit kaldı?', '13 simit', '20’den 10 gitse 10 kalırdı; 3 tane az gitti, 13 kaldı.', '1.2.1:a 2.2.1:be', '20-7'],
    ['Tepside 48 simit var; her müşteri 2 simit alıyor. Kaç müşteri sonra tepsi boşalır?', '24 müşteri', '48’in yarısını bulun.', '3.2.3:c 3.2.6:be', '48/2']] },
  { id:'q-ay', ikon:'🌙', ad:'Ay Her Gece Değişir', oyku:'Bu gece pencereden bakın: Ay belki incecik, belki kocaman. Bir dolunaydan ötekine aşağı yukarı 30 gece geçer.', s:[
    ['Ay’ın tam yuvarlak hâli hangi şekle benziyor?', 'Daire', 'Tabak ve saat de daireye benzer. Köşesi var mı, sorun.', 'MAB.9@48-60:a', ''],
    ['Dolunaydan bu yana 10 gece geçti. Öteki dolunaya aşağı yukarı kaç gece kaldı?', '20 gece', '30’dan 10 çıkarın: 3 onluktan 1’i gitti.', '2.2.1:be 2.2.2:b', '30-10'],
    ['Bu gece dolunay. Bundan sonraki 5. dolunaya aşağı yukarı kaç gece var?', '150 gece', 'İki dolunay arası yaklaşık 30 gecedir. 5 × 30 = 150.', '3.2.3:c 3.1.13:b', '5*30']] },
  { id:'q-corap', ikon:'🧦', ad:'Kayıp Çorap', oyku:'Çamaşır makinesi durdu. Çoraplar ipe asılırken bir gariplik var: Birinin eşi yok!', s:[
    ['Mavi bir çorap, kırmızı bir çorap, bir mavi çorap daha. Hangisinin eşi yok?', 'Kırmızının', 'İki maviyi yan yana koyun; açıkta kalana bakın.', 'MAB.2@48-60:bç', ''],
    ['İpte 9 çorap var. Kaç çift olur, kaç çorap eşsiz kalır?', '4 çift, 1 eşsiz', 'İkişer sayın: 2, 4, 6, 8; bir tane arttı.', '2.1.4:b 2.2.4:b', '(9-9%2)/2'],
    ['Sepette 27 çorap var. En çok kaç çift olur? 27 tek mi, çift mi?', '13 çift; 27 tek sayıdır', '26 çorap 13 çift eder, 1 çorap artar. Artan varsa sayı tektir.', '3.1.5:aç', '(27-27%2)/2']] },
  { id:'q-yagmur', ikon:'☔', ad:'Şemsiyenin Altı', oyku:'Okul çıkışı yağmur bastırdı. Bir şemsiyenin altına ancak iki kişi sığıyor.', s:[
    ['Bir şemsiye var, 3 kişi. Kaç kişi ıslanır?', '1 kişi', 'Üç oyuncak dizin, ikisini bir kâğıdın altına koyun.', 'MAB.5@48-60:a', '3-2'],
    ['8 kişi var. Kimse ıslanmasın istiyoruz; kaç şemsiye gerekir?', '4 şemsiye', 'İkişer eşleyin: 2, 4, 6, 8.', '2.2.4:b', '8/2'],
    ['25 kişilik sınıf için kaç şemsiye gerekir?', '13 şemsiye', '24 kişi 12 şemsiyeye sığar; kalan 1 kişiye de şemsiye gerekir.', '3.2.6:bef', 'Math.ceil(25/2)']] },
  { id:'q-karinca', ikon:'🐜', ad:'Karınca Kervanı', oyku:'Balkonda bir karınca kervanı var. Her karınca kendinden büyük bir kırıntı taşıyor, hiçbiri sırasını bozmuyor.', s:[
    ['Önde 2 karınca var, arkadan 2 karınca daha geldi. Kaç oldular?', '4 karınca', 'İki elden ikişer parmak gösterin.', 'MAB.5@60-72:b', '2+2'],
    ['Bir karıncanın 6 bacağı var. 3 karıncanın kaç bacağı olur?', '18 bacak', '6, 12, 18 ya da 6 + 6 + 6.', '2.2.4:b', '3*6'],
    ['Kervandaki bacakları saydık, 72 çıktı. Kaç karınca var?', '12 karınca', '10 karınca 60 bacak eder; kalan 12 bacak 2 karıncanındır.', '3.2.3:c 3.2.6:be', '72/6']] },
  { id:'q-asansor', ikon:'🛗', ad:'Asansör Oyunu', oyku:'Elif asansöre biniyor. Düğmelerin üstünde sayılar var; her düğme başka bir kata götürüyor.', s:[
    ['Asansör 1, 2, 3 diye çıkıyor. Sırada hangi kat var?', '4. kat', 'Baştan birlikte sayın ve durun; sonrakini o söylesin.', 'MAB.1@60-72:d', '3+1'],
    ['Elif 3. katta. 5 kat yukarı çıkarsa hangi katta iner?', '8. kat', '3’ten başlayıp beş kez ileri sayın: 4, 5, 6, 7, 8.', '1.2.1:a 1.2.2:b', '3+5'],
    ['Asansör 1. kattan 12. kata çıktı, 7 kat indi, 4 kat çıktı. Şimdi kaçıncı katta?', '9. kat', '12 − 7 = 5, 5 + 4 = 9.', '3.2.5:ab', '12-7+4']] },
  { id:'q-pazar', ikon:'🍊', ad:'Pazar Torbası', oyku:'Pazardan dönerken torba ağırlaştı. İçinde portakallar yuvarlanıp duruyor.', s:[
    ['Torbada 3 portakal, 2 elma var. Hangisi daha çok?', 'Portakal', 'Birer birer eşleyin; hangisinden artıyor?', 'MAB.4@48-60:d', ''],
    ['Bir kilo portakalda 5 portakal var. 2 kiloda kaç portakal olur?', '10 portakal', '5 ve 5 daha.', '2.2.4:b', '2*5'],
    ['Portakalın kilosu 40 lira. 3 kilo aldık, 200 lira verdik. Para üstü kaç lira?', '80 lira', '3 × 40 = 120. 120’den 200’e 80 var.', '3.2.6:bce', '200-3*40']] },
  { id:'q-tavsan', ikon:'🐇', ad:'Zıplayan Tavşan', oyku:'Tavşan Pıt, yuvasından havuç tarlasına zıplaya zıplaya gidiyor. Her zıplayışı birbirine eşit.', s:[
    ['Sen de 5 kez zıpla ve say. Son söylediğin sayı kaç?', '5', 'Son söylediği sayının, kaç kez zıpladığını gösterdiğini konuşun.', 'MAB.1@48-60:aç', '5'],
    ['Pıt ikişer ikişer zıplıyor: 2, 4, 6… 5. zıplayışta hangi sayıdadır?', '10', '2, 4, 6, 8, 10: beş zıplama.', '2.1.4:b', '5*2'],
    ['Pıt her zıplayışta 60 santimetre gidiyor. 6 metre ilerideki havuca kaç zıplayışta varır?', '10 zıplayış', '6 metre 600 santimetredir. 600’ün içinde 10 tane 60 var.', '4.1.13:b 4.2.7:be', '600/60']] },
  { id:'q-kahvalti', ikon:'🍳', ad:'Pazar Kahvaltısı', oyku:'Pazar sabahı mutfaktan mis gibi koku geliyor. Tavada yumurtalar cızırdıyor.', s:[
    ['Sofrada 4 kişi var ama 3 bardak konmuş. Kaç bardak eksik?', '1 bardak', 'Her kişiye bir bardak eşleyin.', 'MAB.5@48-60:a', '4-3'],
    ['Kutuda 10 yumurta vardı, 4’ünü kırdık. Kaç yumurta kaldı?', '6 yumurta', '4’e kaç eklersek 10 olur?', '1.2.1:a 1.2.4:b', '10-4'],
    ['Kişi başı 2 yumurta yiyoruz, 4 kişiyiz. 30’luk bir koli kaç kahvaltıya yeter, kaç yumurta artar?', '3 kahvaltı; 6 yumurta artar', 'Bir kahvaltı 2 × 4 = 8 yumurta. 3 kahvaltı 24; geriye 6 kalır.', '3.2.6:bce 4.2.7:be', 'Math.floor(30/8)']] },
  { id:'q-yildiz', ikon:'⭐', ad:'Yıldız Sayma Gecesi', oyku:'Köyde gökyüzü öyle karanlık ki yıldızlar tek tek seçiliyor. Dede ile torun sırtüstü uzanmış, yıldız sayıyor.', s:[
    ['Dede 2 yıldız gösterdi, torun 1 yıldız. Kim daha çok gösterdi?', 'Dede', '2 ile 1’i parmakla gösterip karşılaştırın.', 'MAB.4@48-60:d', ''],
    ['Torun 10 yıldız saydı, dede 6. Torun kaç yıldız fazla saydı?', '4 yıldız', '6’dan 10’a kadar sayın: 7, 8, 9, 10.', '1.2.1:a 1.1.4:c', '10-6'],
    ['Gökyüzünün küçük bir parçasında 15 yıldız saydılar. Böyle 20 parça varsa hepsinde aşağı yukarı kaç yıldız olur?', 'Aşağı yukarı 300', '15 × 2 = 30, bir de 10 katı: 300. Büyük çokluklar böyle tahmin edilir.', '3.1.8:b 4.2.4:a', '15*20']] },
  { id:'q-otobus', ikon:'🚌', ad:'Kırmızı Otobüs', oyku:'Kırmızı otobüs duraklarda dura dura gidiyor. Kimi iniyor, kimi biniyor.', s:[
    ['Otobüste 3 kişi vardı, 1 kişi bindi. Şimdi kaç kişi var?', '4 kişi', 'Üç oyuncak dizin, birini daha ekleyin.', 'MAB.5@60-72:b', '3+1'],
    ['Otobüste 12 kişi vardı; 5 kişi indi, 3 kişi bindi. Şimdi kaç kişi var?', '10 kişi', '12 − 5 = 7, 7 + 3 = 10.', '2.2.1:be', '12-5+3'],
    ['Otobüs ilk duraktan 08.15’te kalktı, sonraki 12 durağın her birine üçer dakikada vardı. Son durağa saat kaçta varır?', '08.51', '12 × 3 = 36 dakika. 15 + 36 = 51.', '3.1.12 3.2.6:be', '15+12*3']] },
  { id:'q-kurabiye', ikon:'🍪', ad:'Kurabiye Kavanozu', oyku:'Anneannenin kavanozunda kurabiyeler var. Kapağı her açışta “tık” diye ses çıkıyor.', s:[
    ['4 kurabiyeyi iki kişiye eşit paylaştır. Herkese kaç tane düşer?', '2 kurabiye', 'Sırayla birer birer dağıtsın.', 'MAB.5@60-72:c', '4/2'],
    ['12 kurabiyeyi 3 kişiye eşit paylaştır. Herkese kaç tane düşer?', '4 kurabiye', 'Her turda 3 kurabiye gider: 3, 6, 9, 12. Dört tur.', '2.2.4:b 2.2.5:c', '12/3'],
    ['24 kurabiyenin 1/4’ünü komşuya götürdük. Bize kaç kurabiye kaldı?', '18 kurabiye', '24’ün 1/4’ü 6. 24 − 6 = 18.', '4.1.10:ab', '24-24/4']] },
  { id:'q-bisiklet', ikon:'🚲', ad:'Tekerlek Sayalım', oyku:'Parkın girişinde bisikletler ve üç tekerlekliler yan yana duruyor.', s:[
    ['Bir bisikletin kaç tekerleği var?', '2 tekerlek', 'Bir de üç tekerlekliyi sorun: Hangisinde daha çok?', 'MAB.1@48-60:c', '2'],
    ['5 bisikletin toplam kaç tekerleği var?', '10 tekerlek', 'İkişer sayın: 2, 4, 6, 8, 10.', '2.1.4:b 2.2.4:b', '5*2'],
    ['Parkta bisikletler ve üç tekerlekliler var: toplam 7 araç, 17 tekerlek. Kaç tanesi üç tekerlekli?', '3 üç tekerlekli', 'Hepsi bisiklet olsaydı 14 tekerlek olurdu. 3 tekerlek fazla; demek ki 3 araç üç tekerlekli.', '3.2.6:df 4.2.7:df', '17-7*2']] },
  { id:'q-kar', ikon:'⛄', ad:'Kardan Adam', oyku:'İlk kar yağdı! Bahçede büyük bir top, onun üstünde orta boy bir top, en üstte de küçücük bir baş var.', s:[
    ['Kardan adamda kaç kar topu var? En büyüğü nerede?', '3 top; en büyüğü altta', '“Büyük olan üstte olsaydı ne olurdu?” diye de sorun.', 'MAB.1@48-60:ç MAB.4@48-60:d', '3'],
    ['Kardan adama 3 düğme taktık. 4 kardan adam yaparsak kaç düğme gerekir?', '12 düğme', '3 + 3 + 3 + 3.', '2.2.4:b', '4*3'],
    ['Kardan adam 120 santimetreydi, her gün 15 santimetre eridi. 4 gün sonra boyu kaç santimetre olur?', '60 santimetre', '4 × 15 = 60. 120 − 60 = 60: yarısı erimiş.', '3.2.6:bce', '120-4*15']] },
  { id:'q-masal', ikon:'📚', ad:'Bir Sayfa Daha', oyku:'“Bir sayfa daha!” dedi Deniz. Oysa gözleri çoktan kapanıyordu.', s:[
    ['Kitabı ters tuttum. Bunda bir gariplik var mı? Nasıl düzeltiriz?', 'Ters; çevirmek gerekir', 'Kitabı gerçekten ters tutun ve çocuğun düzeltmesini bekleyin.', 'MAB.7@48-60:a', ''],
    ['Dün 6 sayfa okuduk, bugün 8 sayfa. İki günde kaç sayfa etti?', '14 sayfa', '6 + 6 = 12, bir de 2.', '1.2.1:a 1.2.2:b', '6+8'],
    ['Kitap 96 sayfa. Her gece 8 sayfa okursak kaç gecede biter?', '12 gece', '10 gecede 80 sayfa; kalan 16 sayfa 2 gece.', '3.2.3:c 3.2.6:be', '96/8']] },
  { id:'q-pizza', ikon:'🍕', ad:'Son Dilim', oyku:'Kutuda tek bir dilim pizza kaldı. Herkes ona bakıyor ama kimse bir şey demiyor.', s:[
    ['Son dilimi iki kişi yiyecek. Ne yapabiliriz?', 'İkiye bölebiliriz', 'Başka çözüm de olur: “Yarın sen ye” gibi. Neden adil olduğunu sorun.', 'MAB.7@48-60:a', ''],
    ['Pizza 8 dilimdi, yarısını yedik. Kaç dilim yedik?', '4 dilim', '8 dilimi iki eşit öbeğe ayırın.', '2.1.7:ab', '8/2'],
    ['Pizza 8 dilimdi: 3/8’ini Can, 4/8’ini Naz yedi. Geriye ne kadar kaldı?', '1/8, yani 1 dilim', '3/8 + 4/8 = 7/8. Bütün 8/8.', '4.1.11:ab 4.1.12:ab', '8-3-4']] },
  { id:'q-kus', ikon:'🐦', ad:'Teldeki Kuşlar', oyku:'Elektrik telinde kuşlar yan yana dizilmiş. Biri kanat çırpınca ötekiler de yerinden oynuyor.', s:[
    ['Telde 4 kuş vardı, 2’si uçtu. Kaç kuş kaldı?', '2 kuş', 'Dört parmağın ikisini kanat gibi uçurun.', 'MAB.5@60-72:b', '4-2'],
    ['Telde 15 kuş var, 9’u serçe. Ötekiler kumru; kaç kumru var?', '6 kumru', '9’dan 15’e: 1 daha 10, 5 daha 15.', '1.2.4:ab 2.2.1:be', '15-9'],
    ['İki telde toplam 30 kuş var. Üst telde alt teldekinden 6 fazla. Üst telde kaç kuş var?', '18 kuş', 'Fazla olan 6’yı ayırın: 24 kuş eşit bölünür, 12 ve 12. Üsttekine 6’yı geri verin.', '3.2.6:cdf 4.2.7:cdf', '(30-6)/2+6']] },
  { id:'q-boy', ikon:'📏', ad:'Kapıdaki Çizgiler', oyku:'Kapının kenarında kalemle çizilmiş çizgiler var. Her doğum gününde bir çizgi daha ekleniyor.', s:[
    ['Kapı mı daha uzun, sen mi?', 'Kapı daha uzun', 'Yan yana durup baksın. Ondan kısa bir şey de bulsun.', 'MAB.4@48-60:d', ''],
    ['Bebek kardeşin geçen yıl 80 santimetreydi, bu yıl 86. Kaç santimetre uzadı?', '6 santimetre', '80’den 86’ya kadar sayın.', '2.1.11:a 2.2.1:be', '86-80'],
    ['Bir çocuk 1 metre 32 santimetre, kardeşi 98 santimetre. Aralarında kaç santimetre fark var?', '34 santimetre', '1 metre 32 santimetre, 132 santimetredir. 98’den 100’e 2, 100’den 132’ye 32.', '3.1.15:b 4.1.13:b', '132-98']] },
  { id:'q-elma', ikon:'🍎', ad:'Elma Ağacı', oyku:'Bahçedeki ağaç bu yıl çok elma verdi. Alçak dallar boşaldı, yüksek dallar hâlâ dolu.', s:[
    ['Sepette 5 elma var. Bir tane daha koyarsam kaç olur?', '6 elma', 'Baştan saymadan, 5’ten sonra geleni söylemesini bekleyin.', 'MAB.1@60-72:d MAB.5@60-72:b', '5+1'],
    ['Bir sepete 10 elma sığıyor. 34 elmayla kaç sepet dolar, kaç elma açıkta kalır?', '3 sepet, 4 elma', '34’te 3 onluk, 4 birlik var.', '2.1.2:ab', 'Math.floor(34/10)'],
    ['6 kasada yirmi dörder elma var. Yarısını komşulara dağıttık. Kaç elma dağıttık?', '72 elma', '6 kasanın yarısı 3 kasa: 3 × 24.', '3.2.6:dg 4.2.4:a', '6*24/2']] },
  { id:'q-deniz', ikon:'🐚', ad:'Deniz Kabukları', oyku:'Dalga her çekildiğinde kumda yeni kabuklar kalıyor. Kimi parlak, kimi delikli.', s:[
    ['Kabukları dizdim: büyük, küçük, büyük, küçük. Sırada ne var?', 'Büyük', 'Kaşık ve çatalla da deneyin.', 'MAB.4@48-60:b', ''],
    ['Bir avuçta 7 kabuk, öbür avuçta 5 kabuk var. Toplam kaç kabuk?', '12 kabuk', '7’ye 3 ver 10 olsun, 2 daha.', '1.2.2:b 1.2.1:a', '7+5'],
    ['Her gün bir öncekinden 3 fazla kabuk topladık. İlk gün 4 taneydi. 5. gün kaç kabuk topladık?', '16 kabuk', '4, 7, 10, 13, 16.', '3.1.7:bç 4.1.5:b', '4+4*3']] },
  { id:'q-saat', ikon:'⏰', ad:'Uykucu Saat', oyku:'Duvardaki saat “tik tak” diyor. Kısa kolu ağır ağır gidiyor, uzun kolu acele ediyor.', s:[
    ['Şimdi sabah mı, akşam mı? Nereden anladın?', 'Akşam', 'Hava karanlık mı, pijama giydik mi? Nedenini o söylesin.', 'MAB.9@48-60:b MAB.9@60-72:b', ''],
    ['Saat 8’de yatıyoruz. Şimdi saat 7. Yatmaya kaç saat var?', '1 saat', '7’den 8’e bir saat.', '2.1.9 1.2.1:a', '8-7'],
    ['Saat 21.30’da uyuyup 07.00’de kalkan biri ne kadar uyur?', '9 saat 30 dakika', '21.30’dan 24.00’e 2 saat 30 dakika, oradan 7 saat daha.', '3.1.12 3.1.14:a', '(24*60-(21*60+30)+7*60-30)/60']] },
  { id:'q-top', ikon:'⚽', ad:'Kaçan Top', oyku:'Top çitin üstünden aşıp komşu bahçeye düştü. Şimdi kim gidip isteyecek?', s:[
    ['Top yuvarlanır mı, kayar mı? Bir kutu olsaydı?', 'Top yuvarlanır, kutu kayar', 'Elinizin altındaki iki eşyayla deneyin.', 'MAB.3@60-72:ç', ''],
    ['Takımda 11 oyuncu var, 7’si sahaya çıktı. Kaç oyuncu daha bekliyoruz?', '4 oyuncu', '7’den 11’e sayın.', '1.2.4:b 2.2.3:b', '11-7'],
    ['Bir maç iki yarı, her yarı 45 dakika; arada 15 dakika mola var. Maç kaç dakikada biter?', '105 dakika', '45 + 45 = 90, bir de 15.', '3.1.14:a 3.2.6:be', '45*2+15']] },
  { id:'q-fil', ikon:'🐘', ad:'Fil Tartıya Çıkarsa', oyku:'Bir fil banyo tartısına çıksa ne olurdu? Tartı herhâlde “İmdat!” diye bağırırdı.', s:[
    ['Bir fil cebimize sığar mı?', 'Sığmaz', 'Cebe sığan üç şey bulsun.', 'MAB.4@60-72:e', ''],
    ['Yavru filin 4 ayağı var. 2 yavru filin kaç ayağı olur?', '8 ayak', '4 ve 4 daha.', '2.2.4:b 1.2.1:a', '2*4'],
    ['Büyük bir fil 5 ton gelsin. Bu kaç kilogram eder? 25 kilogramlık kaç çocuğa denktir?', '5000 kilogram; 200 çocuk', '1 ton 1000 kilogramdır. 100 kilogram 4 çocuk eder; 5000’de 50 tane 100 var.', '4.1.13:b', '5000/25']] },
  { id:'q-kumbara', ikon:'🐷', ad:'Şıngırdayan Kumbara', oyku:'Kumbarayı sallayınca şıngır şıngır ses geliyor. İçinde ne kadar var acaba?', s:[
    ['Bir avucumda 1 para, öbüründe 3 para var. Hangi avucumda daha çok?', 'Öbür avucumda: 3 para', 'İki avucu açıp göstererek sorun.', 'MAB.4@48-60:d', ''],
    ['Kumbarada 4 tane 5 lira var. Toplam kaç lira?', '20 lira', 'Beşer sayın: 5, 10, 15, 20.', '2.1.4:b 2.2.4:b', '4*5'],
    ['Haftada 15 lira biriktiriyorsun. 120 liralık kitabı kaç haftada alırsın?', '8 hafta', '2 haftada 30 lira; 120’de 4 tane 30 var. 4 × 2.', '3.2.6:de', '120/15']] },
  { id:'q-kopru', ikon:'🌉', ad:'Dar Köprü', oyku:'Derenin üstünde daracık bir köprü var. Bir anda yalnız bir kişi geçebiliyor; ötekiler sırada bekliyor.', s:[
    ['Sırada önce Ali, sonra Zeynep, sonra Mert var. İkinci kim?', 'Zeynep', 'Üç oyuncağı sıraya koyup birinci, ikinci, üçüncü deyin.', 'MAB.1@48-60:d', ''],
    ['Sırada 10 kişi var. Zeynep 4. sırada. Arkasında kaç kişi var?', '6 kişi', '10 kişiden, Zeynep’le birlikte öndeki 4 kişiyi ayırın.', '1.1.3 1.2.1:a', '10-4'],
    ['Köprüyü bir kişi 2 dakikada geçiyor. 35 kişilik sınıf tek tek geçerse kaç saat, kaç dakika sürer?', '1 saat 10 dakika', '35 × 2 = 70 dakika. 60 dakikası 1 saat.', '3.1.13:b 3.2.6:be', '35*2-60']] },
  { id:'q-cicek', ikon:'🌷', ad:'Pencere Çiçekleri', oyku:'Pencerenin önünde saksılar var. Güneşe dönen çiçekler her gün biraz daha boy atıyor.', s:[
    ['Bir saksıda 2, öbüründe 2 çiçek var. İki saksıda aynı sayıda mı?', 'Evet, eşit', 'Çiçekleri birer birer eşleyin.', 'MAB.4@48-60:d', ''],
    ['Çiçek 12 santimetreydi, bir haftada 5 santimetre uzadı. Şimdi kaç santimetre?', '17 santimetre', '12’den başlayıp 5 ileri sayın.', '1.2.2:b 2.1.11:a', '12+5'],
    ['Her saksıya günde 150 mililitre su veriyoruz. 4 saksıya bir günde kaç mililitre su gider? 1 litre yeter mi?', '600 mililitre; yeter', '4 × 150 = 600. 1 litre 1000 mililitredir, 400 mililitre artar.', '3.3.5:a 3.2.6:be', '4*150']] },
  { id:'q-kus-yuvasi', ikon:'🪺', ad:'Yuvada Kim Var?', oyku:'Balkondaki yuvadan sesler geliyor. Anne kuş gidip geliyor, her gelişinde ağzında bir şey var.', s:[
    ['Yuvada 3 yavru var, anne 2 solucan getirdi. Herkese yeter mi?', 'Yetmez, 1 eksik', 'Her yavruya bir solucan verir gibi yapın.', 'MAB.5@48-60:a', '3-2'],
    ['Yuvada 3 yavru var. Her biri 2 solucan yedi. Toplam kaç solucan?', '6 solucan', '2 + 2 + 2.', '2.2.4:ab', '3*2'],
    ['Anne kuş 10 dakikada bir yem getiriyor. Sabah 7’den akşam 7’ye kadar kaç kez getirir?', 'Aşağı yukarı 72 kez', 'Bir saatte 6 kez. 12 saatte 12 × 6.', '3.1.13:b 4.2.7:be', '12*6']] },
  { id:'q-tren', ikon:'🚂', ad:'Çuf Çuf Tren', oyku:'Uzun bir tren tünele giriyor. Önce lokomotif kayboluyor, sonra vagonlar bir bir karanlığa dalıyor.', s:[
    ['5 vagon var, 2’si tünele girdi. Dışarıda kaç vagon görünüyor?', '3 vagon', 'Parmaklarla yapın; ikisini öbür elinizle örtün.', 'MAB.5@60-72:b', '5-2'],
    ['Dışarıda 6 vagon görünüyor. Trende 14 vagon var. Tünelde kaç vagon var?', '8 vagon', '6’ya kaç eklersek 14 olur?', '1.2.4:b 2.2.3:b', '14-6'],
    ['Her vagonda 64 koltuk var. 8 vagonlu trende kaç koltuk olur?', '512 koltuk', '60 × 8 = 480, 4 × 8 = 32.', '4.2.4:a 3.2.4:a', '8*64']] },
  { id:'q-balik', ikon:'🐠', ad:'Akvaryumda', oyku:'Akvaryumda turuncu ve mavi balıklar var. Saymak zor, çünkü hiçbiri yerinde durmuyor.', s:[
    ['2 turuncu, 1 mavi balık var. Hepsi kaç balık?', '3 balık', 'Balıklar kaçtığı için parmakla temsil edin.', 'MAB.1@48-60:ç MAB.3@48-60:b', '2+1'],
    ['16 balığın yarısı turuncu. Kaç balık turuncu?', '8 balık', '16’yı iki eşit gruba ayırın.', '2.1.7:a 2.2.5:c', '16/2'],
    ['20 balığın 1/5’i mavi, kalanı turuncu. Kaç turuncu balık var?', '16 balık', '20’nin 1/5’i 4. 20 − 4 = 16.', '4.1.10:ab', '20-20/5']] },
  { id:'q-ip', ikon:'🪢', ad:'İp Atlama Rekoru', oyku:'Bahçede ip dönüyor: “Bir, iki, üç…” Herkes yüksek sesle sayıyor.', s:[
    ['Birlikte 10’a kadar sayalım. 10’dan önce hangi sayıyı söyledik?', '9', 'Sayarken 10’da durun, sonra geri dönün.', 'MAB.1@60-72:d', '10-1'],
    ['Ece 18 kez, Berk 12 kez atladı. Ece kaç kez fazla atladı?', '6 kez', '12’den 18’e sayın.', '1.2.2:b 2.2.1:be', '18-12'],
    ['Ece dakikada 40 kez atlıyor. 2 buçuk dakikada kaç kez atlar?', '100 kez', '2 dakikada 80, yarım dakikada 20.', '4.2.7:be', '40*2.5']] },
  { id:'q-yol', ikon:'🧭', ad:'Kısa Yol', oyku:'Bakkala iki yol var: biri kısa ama yokuş, öteki uzun ama gölgeli.', s:[
    ['Bakkala gitmek 5 adım, parka gitmek 9 adım olsun. Hangisi daha yakın?', 'Bakkal', 'Odada 5 ve 9 adımı gerçekten yürüyün.', 'MAB.4@60-72:d', ''],
    ['Kısa yol 40 adım, uzun yol 65 adım. Uzun yol kaç adım fazla?', '25 adım', '40’tan 60’a 20, 65’e 5 daha.', '2.2.1:be 2.2.2:b', '65-40'],
    ['Okul 800 metre uzakta. Her gün gidip gelirsek 5 günde kaç kilometre yürürüz?', '8 kilometre', 'Gidiş dönüş 1600 metre. 5 günde 8000 metre, yani 8 kilometre.', '4.1.13:b 4.2.7:be', '800*2*5/1000']] },
  { id:'q-ari', ikon:'🐝', ad:'Arının Evi', oyku:'Bal peteğindeki gözlerin hepsi aynı şekilde: altı kenarlı. Arılar aralarında hiç boşluk bırakmıyor.', s:[
    ['Bir masanın mı köşesi var, bir topun mu?', 'Masanın', 'Elinizle dokunarak arayın.', 'MAB.10@48-60:a', ''],
    ['Bir petek gözünün 6 kenarı var. İki ayrı göz çizersek kaç kenar çizeriz?', '12 kenar', '6 + 6.', '1.2.2:b 2.2.4:b', '2*6'],
    ['2 altıgeni çöplerle yan yana, bir kenarları ortak olacak biçimde yaparsak kaç çöp gerekir?', '11 çöp', 'Ayrı ayrı 12 çöp ederdi; ortak kenar bir kez konur.', '3.3.2:ab 4.2.7:cf', '2*6-1']] },
  { id:'q-tohum', ikon:'🌱', ad:'Uyuyan Tohumlar', oyku:'Toprağın altında tohumlar uyuyor. Su gelince biri uyanıp ötekini dürtüyor: “Kalk, bahar geldi!”', s:[
    ['Toprağa bir tohum ektik. Önce ne çıkar: filiz mi, çiçek mi?', 'Filiz', 'Sonra ne olur? Sırayla üç şey anlatsın.', 'MAB.4@48-60:d', ''],
    ['3 sıraya dörder tohum ektik. Kaç tohum ektik?', '12 tohum', '4 + 4 + 4.', '2.2.4:b 2.2.5:c', '3*4'],
    ['60 tohumun 3/4’ü çimlendi. Kaç tohum çimlendi?', '45 tohum', '60’ın 1/4’ü 15. Üç tanesi 45.', '4.1.10:ab', '60*3/4']] },
  { id:'q-ayakkabi', ikon:'👟', ad:'Kapı Önü', oyku:'Misafir geldi, kapının önü ayakkabı doldu. Küçükler, büyükler, bir de kocaman çizmeler var.', s:[
    ['İki misafir geldi. Kapıda kaç ayakkabı olur?', '4 ayakkabı', 'Sizin ve onun ayakkabılarını koyup sayın.', 'MAB.1@48-60:ç', '2*2'],
    ['Kapıda 14 ayakkabı var. Herkes bir çift bıraktı. İçeride kaç kişi var?', '7 kişi', 'İkişer eşleyin; 14’ün yarısı.', '2.2.4:b 2.2.5:c', '14/2'],
    ['Kapıda 26 ayakkabı var; 4’ü ev sahiplerinin yedek ayakkabısı. İçeride kaç kişi ayakkabısını çıkarmış?', '11 kişi', '26 − 4 = 22, 22’nin yarısı 11.', '3.2.6:be', '(26-4)/2']] },
  { id:'q-ruzgar', ikon:'🪁', ad:'Uçurtma Şenliği', oyku:'Tepede uçurtmalar var. Kimi üçgen, kimi yıldız, kiminin de kuyruğu kendinden uzun.', s:[
    ['Üçgen uçurtmanın kaç köşesi var?', '3 köşe', 'Havada parmağıyla üçgen çizsin.', 'MAB.10@48-60:a', '3'],
    ['Gökyüzünde 9 uçurtma vardı, 3’ü indi, 2’si daha havalandı. Şimdi kaç uçurtma var?', '8 uçurtma', '9 − 3 = 6, 6 + 2 = 8.', '2.2.1:be', '9-3+2'],
    ['Uçurtmanın ipi 30 metre. Her dakika 4 metre bırakıyoruz. Kaç dakika sonra ip biter?', '7 buçuk dakika; 8. dakikada biter', '7 dakikada 28 metre gider. Kalan 2 metre yarım dakika sürer.', '3.2.6:bef', '(30-30%4)/4']] },
  { id:'q-sandik', ikon:'🧰', ad:'Hazine Sandığı', oyku:'Tavan arasında eski bir sandık bulundu. Üstünde bir not var: “Beni yalnız düşünen açar.”', s:[
    ['Sandıkta top, küp ve kitap var. Hangisi yuvarlak?', 'Top', 'Odada yuvarlak bir şey daha bulsun.', 'MAB.3@60-72:ç', ''],
    ['Şifre, 5’ten büyük, 9’dan küçük ve ikişer sayarken söylediğimiz iki sayı. Hangileri?', '6 ve 8', '6, 7, 8 arasından 2, 4, 6, 8 derken geçenleri seçin.', '2.1.3 2.1.4:b', '6'],
    ['Şifre üç basamaklı: yüzler basamağı 4, onlar basamağı onun yarısı, birler basamağı ikisinin toplamı. Şifre kaç?', '426', 'Yüzler 4, onlar 2, birler 4 + 2 = 6.', '3.1.2:ab', '400+20+6']] },
  { id:'q-corba', ikon:'🍲', ad:'Çorba Kaynıyor', oyku:'Tencerede çorba fokurduyor. Biri havuç ekliyor, biri tuz atıyor, biri de “Oldu mu?” diye soruyor.', s:[
    ['Önce ne olur: tencereye su mu koyarız, çorbayı tabağa mı alırız?', 'Önce su koyarız', 'Tarifin üç adımını sırayla anlatsın.', 'MAB.8@48-60:a', ''],
    ['Bir tabak 2 kepçe alıyor. 5 tabak için kaç kepçe gerekir?', '10 kepçe', 'İkişer sayın.', '2.2.4:b 2.3.5:a', '5*2'],
    ['Tarif 4 kişilik ve 6 bardak su istiyor. 6 kişi için kaç bardak su gerekir?', '9 bardak', '2 kişi için 3 bardak; 6 kişi için üç katı.', '4.2.7:cde', '6*6/4']] },
  { id:'q-salyangoz', ikon:'🐌', ad:'Salyangozun Yolu', oyku:'Salyangoz kuyudan çıkmaya karar verdi. Acelesi yok; evi de sırtında zaten.', s:[
    ['Hangisi daha yavaş: salyangoz mu, tavşan mı?', 'Salyangoz', 'Odayı salyangoz gibi, sonra tavşan gibi geçsin.', 'MAB.4@48-60:d', ''],
    ['Salyangoz 3 adım çıkıp 1 adım kayıyor. Bir kez çıkıp kayınca kaç adım yükselmiş olur?', '2 adım', '3 ileri, 1 geri.', '1.2.4:a 1.2.1:b', '3-1'],
    ['Kuyu 10 metre. Salyangoz gündüz 3 metre çıkıyor, gece 2 metre kayıyor. Kaçıncı gün kuyudan çıkar?', '8. gün', '7 günün sonunda 7 metrededir. 8. gün 3 metre daha çıkınca 10’a varır ve artık kaymaz.', '4.2.7:cdf', '7+1']] },
  { id:'q-kutu', ikon:'🎁', ad:'Kurdeleli Kutu', oyku:'Masada bir hediye kutusu var. Kurdelesi pırıl pırıl, ama sallamak yasak!', s:[
    ['Kutu neye benziyor: topa mı, zara mı?', 'Zara', 'İkisinin de köşeleri ve düz yüzleri var.', 'MAB.3@60-72:ç', ''],
    ['Kutunun içinde 3 küçük kutu, her küçük kutuda 2 şeker var. Kaç şeker eder?', '6 şeker', '2 + 2 + 2.', '2.2.4:b', '3*2'],
    ['Kare bir kartın kenarı 12 santimetre. Çevresine kurdele yapıştıracağız; 50 santimetre yeter mi?', 'Yeter; 48 santimetre gerekir', '4 kenar: 4 × 12 = 48.', '3.3.4:ab 4.3.3:bc', '4*12']] },
  { id:'q-mars', ikon:'🚀', ad:'Uzay Yolcusu', oyku:'Üç, iki, bir… ateş! Roket gözden kayboldu. İçeride her şey havada uçuşuyor, elma bile.', s:[
    ['Birlikte geri sayalım: 5, 4, 3… Sonra ne gelir?', '2', 'Bitince “Ateş!” diye zıplayın.', 'MAB.1@48-60:b', '3-1'],
    ['10’dan geri sayarken 6’ya geldik. Ateşlemeye kaç sayı kaldı? 0’ı da söyleyeceğiz.', '6 sayı', '5, 4, 3, 2, 1, 0: parmakla sayın.', '1.1.5', '6'],
    ['Astronotlar günde 16 kez Dünya’nın çevresini dolanıyor. Bir haftada kaç kez dolanırlar?', '112 kez', '10 × 7 = 70, 6 × 7 = 42; toplam 112.', '4.2.4:a 3.2.3:c', '16*7']] },
  { id:'q-anne', ikon:'🎂', ad:'Mumları Say', oyku:'Işıklar söndü, pasta geliyor. Mumların ışığı herkesin yüzünde titriyor.', s:[
    ['Pastada 4 mum var. Kaç yaşına girmiş?', '4 yaşına', '“Seninkinde kaç mum vardı?” diye sorun.', 'MAB.3@48-60:b', '4'],
    ['Deniz bugün 7 yaşında. 10 yaşına kaç yıl var?', '3 yıl', '7’den 10’a sayın.', '1.2.4:b 1.2.1:a', '10-7'],
    ['Deniz 7 yaşında, annesi 35. Annesi Deniz’in kaç katı yaşında? 7 yıl sonra kaç katı olur?', 'Şimdi 5 katı, 7 yıl sonra 3 katı', '35 ÷ 7 = 5. 7 yıl sonra 42 ve 14: 42 ÷ 14 = 3.', '4.2.7:beh', '(35+7)/(7+7)']] },
  // Eşitlik ve denge
  { id:'q-tahterevalli', ikon:'⚖️', ad:'Düz Durmayan Tahterevalli', oyku:'Parkta tahterevallinin bir ucu yerde, öbür ucu havada. İki kardeş onu düz tutmaya çalışıyor.', s:[
    ['Yerde duran uçta kim var: ağır olan mı, hafif olan mı?', 'Ağır olan', 'Kollarını iki yana açsın; bir eline kitap koyun, kolu insin.', 'MAB.4@48-60:d', ''],
    ['Bir uçta 5 ve 3 kilogramlık iki çanta var. Öbür uca 6 kilogramlık çanta koyduk. Düz durması için kaç kilogram daha gerekir?', '2 kilogram', '5 + 3 = 8; 6 + 2 de 8 eder.', '1.2.3:ab', '5+3-6'],
    ['Bir uçta her biri 9 kilogramlık 4 çuval, öbür uçta birbirinin aynı 6 çuval var ve tahta düz duruyor. Küçük çuvalların her biri kaç kilogram?', '6 kilogram', '4 × 9 = 36, 36 ÷ 6 = 6.', '3.2.8:ab 4.2.9:ab', '4*9/6']] },
  { id:'q-bilye', ikon:'🔵', ad:'Bilye Takası', oyku:'İki arkadaş bilyelerini halının üstüne döktü. Biri kanepenin altına kaçtı bile.', s:[
    ['Sende 3 bilye var, bende de 3 bilye var. Kimde daha çok?', 'İkimizde de aynı', 'Bilye yerine düğme alın, karşı karşıya dizip eşleyin.', 'MAB.4@48-60:d', ''],
    ['Ada’nın 4 kırmızı, 5 mavi bilyesi var. Can’ın bilyeleri de o kadar: 7 yeşil, kalanı sarı. Can’ın kaç sarı bilyesi var?', '2 sarı bilyesi', '4 + 5 = 9; 7 + 2 de 9 eder.', '1.2.3:b 1.2.4:b', '4+5-7'],
    ['Ada’nın 18, Can’ın 10 bilyesi var. Ada kaç bilye verirse ikisininki eşit olur?', '4 bilye', 'Fark 8; yarısını verir. İkisinde de 14 olur.', '4.2.9:bc 3.2.6:be', '(18-10)/2']] },
  { id:'q-raf', ikon:'🧸', ad:'Oyuncak Rafı', oyku:'Oyuncaklar toplanıyor. Ayıcık “Ben üst rafta uyurum” der gibi bakıyor.', s:[
    ['Üst rafta 4 ayıcık, alt rafta 2 ayıcık var. İki raf aynı olsun diye alta kaç ayıcık daha koyalım?', '2 ayıcık', 'Dört kaşığı üste, iki kaşığı alta dizin; karşısı boş kalanı sayın.', 'MAB.4@60-72:d', '4-2'],
    ['Üst rafta 2 kutu, her kutuda 6 araba var. Alt rafta 3 kutu, her kutuda 4 araba var. Hangi rafta daha çok araba var?', 'İkisinde de 12 araba', '6 + 6 = 12, 4 + 4 + 4 = 12.', '2.2.6:ab', '2*6'],
    ['Bir rafın etiketinde 24 yazıyor; oraya yalnız sonucu 24 olan kartlar konuyor. 3 × 8 kartı kondu. Başka hangi kartlar konur?', 'Örneğin 20 + 4, 30 − 6, 48 ÷ 2', 'Pek çok yanıt var. Her birini hesaplayıp denetleyin.', '3.2.8:b', '']] },
  { id:'q-limonata', ikon:'🍋', ad:'Limonata Sürahisi', oyku:'Sıcak bir gün. Limonata sürahisi terledi, bardaklar sıraya girdi.', s:[
    ['Birbirinin aynı iki bardakta limonata var. Hangisinde daha çok olduğunu nasıl anlarız?', 'Limonatası daha yüksekte olanda daha çok', 'İki eş bardağa su koyup yan yana bakın.', 'MAB.4@48-60:ad', ''],
    ['Büyük sürahi 10 bardak alıyor. İki küçük sürahi birlikte onun kadar alıyor; biri 6 bardak. Öbürü kaç bardak alır?', '4 bardak', '6 + 4 = 10.', '1.2.3:b', '10-6'],
    ['Birbirinin aynı 2 sürahi 10 bardak ediyor. 1 sürahi ve 3 bardak kaç bardak eder?', '8 bardak', '1 sürahi 5 bardak; 5 + 3 = 8.', '3.2.8:b 4.2.9:bc', '10/2+3']] },
  { id:'q-ceviz', ikon:'🌰', ad:'Kavga Yok, İkisi de Aynı', oyku:'Nine iki torbaya ceviz koydu. “Kavga yok, ikisi de aynı!” dedi. Yine de herkes saydı.', s:[
    ['5 cevizi iki tabağa koyalım. Kaçı bu tabağa, kaçı öbürüne gitsin?', 'Çok yolu var: 4 ve 1, 3 ve 2 gibi', 'Her seferinde hepsini yeniden sayın; toplam hep 5.', 'MAB.2@60-72:ac', ''],
    ['Birinci torbada 9 ceviz var. İkinci torbada 4 büyük ceviz, kalanı küçük ceviz. Torbalarda eşit sayıda ceviz varsa kaç küçük ceviz var?', '5 küçük ceviz', '4 + 5 = 9.', '1.2.3:b 1.2.4:b', '9-4'],
    ['Nine 3 torbaya on dörder ceviz koydu. Dede aynı sayıda cevizi 2 torbaya eşit koyacak. Her torbaya kaç ceviz düşer?', '21 ceviz', '3 × 14 = 42, 42 ÷ 2 = 21.', '3.2.8:ab 4.2.9:bc', '3*14/2']] },
  { id:'q-mandal', ikon:'🧺', ad:'Çamaşır İpi', oyku:'İki ip çamaşır rüzgârda sallanıyor. Mandallar kuş gibi dizilmiş.', s:[
    ['Her çoraba 1 mandal takıyoruz. 4 çorap için kaç mandal gerekir?', '4 mandal', 'Her çorabı bir mandalla eşleyin.', 'MAB.1@48-60:ç', '4'],
    ['Üst ipte 7, alt ipte 3 mandal var. İki ipte de eşit mandal olsun diye üstten alta kaç mandal alalım?', '2 mandal', 'Birer birer taşıyın: 6 ve 4, sonra 5 ve 5.', '2.2.6:b', '(7-3)/2'],
    ['Üst ipte 6 çarşaf var, her birinde 4 mandal. Alt ipteki gömleklerin her birinde 3 mandal var. İki ipteki mandal sayısı eşitse kaç gömlek asılı?', '8 gömlek', '6 × 4 = 24, 24 ÷ 3 = 8.', '3.2.8:ab', '6*4/3']] },
];
