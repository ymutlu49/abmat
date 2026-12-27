# Gece defteri

`docs/uzun-calisma-istemi.md` ile yürütülen çalışmanın kaydı. Hepsi `claude/abmato-gece` dalındadır; yayım için ayrı onay gerekir.

## 27 Aralık 2026

Başlangıç ölçümü: 213 etkinlik; malzemesiz ve en çok 5 dakikalık 6 etkinlik; derine inme 88 soru (1–2. sınıf); ölçme 11 etkinlik; `App.js` 308 KB; 24 deneme temiz.
Yayım bekleyen: açılış düzeltmesi (`baad48e`).

### 1. tur (00.23–00.34) — Derine inme: 3. ve 4. sınıf
- Program sınırları okundu (`ilk2026`): 3. sınıfta 1000’e kadar sayı, en çok 5 adımlı yönerge, en çok 2 işlemli problem; kilometre ve ton dönüşümü yok. 4. sınıfta en çok 6 basamak, dört basamaklı sayı yuvarlama, tek basamağa bölme, paydaları eşit kesirler.
- 67 öğrenme çıktısına 134 soru yazıldı (toplam 222). Yaygın yanılgılar “Yanlışı bul” sorusu oldu: 305’i 3005 yazmak, büyükten küçüğü çıkarmak, kesirde paydaları toplamak, eşittir işaretini “sonucu yaz” diye okumak, açıyı kol boyuyla ölçmek.
- Denetim 52 yanıtı yeniden hesaplıyor (küpün 11 açınımı da kurulup katlanarak sayılıyor). Bilerek bozulan 14 satırın 14’ü yakalandı.
- Kesirler ekranda alt alta yazılıyor, sesli okumada “2 bölü 7” deniyor. PDF’te 3/8 biçiminde.
- `derin` denemesi: 185 denetim temiz. **Sınıf öğretmeni okumadı, çocukla denenmedi.**

### 2. tur (00.34–00.43) — Günün anına göre 36 kısa etkinlik (veri)
- `y01`–`y36`: malzemesiz, en çok 5 dakika; sıra beklerken, alışverişte, sofrada, banyoda, yolda, yatmadan önce. Toplam 249 etkinlik. Program ve düzey denetimi temiz.

### 3. tur (00.43–01.07) — Taze göz bulguları
Uygulamayı hiç bilmeyen dört kişi gibi gezen incelemenin 25 bulgusu tek tek doğrulandı ve düzeltildi.
- Kurulum tek ekrana indi; ad ve sınıf sonradan düzeltilebiliyor. Yarım kalan oyun iki gün içinde kaldığı sorudan sürüyor. Oyun sırasında alt menü gizli.
- Yanlış yanıttan sonra “Buldun: kare.” gibi bitiş cümleleri ipucu diye gösteriliyordu. 50 soru türüne kendi ipucu yazıldı; denetim artık bitmiş iş anlatan, cevabı söyleyen ya da uzun ipucunu yakalıyor.
- “Bu yanlış ne?” bölümündeki 18 yanlışın her birine o yanlışı çalıştıran beş soru eklendi (`yanlis-tur.js`). 52 − 27 = 35 diyen çocuk artık onluk bozuyor.
- 11 oyunda aynı cümle üç kez soruluyordu; oyun kurucu kalıbı bir kez veriyor.
- Etkinlikte “Yaşa göre” notu adımların önüne geçti; çocuğun satırı renkli.
- Siteden “Masada göster” deyip geri dönen, bıraktığı sınıfı ve açık başlığı buluyor. Etkinlik süzgeci adreste duruyor; cihaza bir şey yazılmıyor.
- %200 yakınlaştırmada etkinlik penceresi artık okunuyor; kapalı menü klavyede odak almıyor.
- Yeni denemeler: `kurulum`, `yanlis`, `donus`. **Çocukla denenmedi.**

### 4. tur (01.07–01.20) — Günün anı, hatırlatma, büyüğün sorusu
Dayanak: `reports/gece-arastirmasi/1-aile-katilimi.md` (1–4 ve 7. öneriler).
- **Günün anı** ekranı: sofrada, yolda, alışverişte, sıra beklerken, banyoda, yatmadan önce. Bugün ekranından bir dokunuş; tek soru, kısa adımlar, “Sorduk / Başka soru”. Siteden `/gunun-ani` ve sınıf sınıf tek sayfalık buzdolabı kartı (5 PDF). Kaydı olmayan aile de kullanır.
- **Hatırlatma bir işe bağlandı:** “Sofra kurulunca: bir matematik sorusu.” Takvim kaydı o anın sorusunu açar. Dördüncü haftada bir kez “Size hâlâ uyuyor mu?” diye sorulur.
- **Uzun aradan sonra** “Yeniden hoş geldiniz” kartı; geçen gün sayısı ve sitem yok. Haftalık hedefi aile seçer (1, 2 ya da 3 gün).
- **“Bunu sorun”:** 249 etkinliğin her birinin başında tek soru. Yapı denetimi sorusu olmayan, 20 kelimeyi aşan ya da içine yönerge karışan satırı yakalar.
- **Oyunun ortasında bir durak:** “Büyüğün sana sorsun: Nasıl buldun?” — “Konuştuk” / “Tek başıma oynuyorum”. Çocuk cevabı kendi bulduysa çıkar; üç kez “tek başıma” diyene iki hafta sorulmaz.
- Yeni deneme `an` (214 denetim); `guven` içine durak denetimi. **Ailelerle denenmedi;** rapordaki vazgeçme ölçütü: beş aileden çoğunda soru sorulmuyor ve düğmeye hemen basılıyorsa durak kaldırılır.

### 5. tur (01.20–01.36) — Eşitlik, okul öncesinde ölçme, kaynaklar, yeni yanlışlar
Dayanak: `reports/gece-arastirmasi/2-konu-ogretimi.md`.
- **Eşit işareti (e01–e07):** işlemsiz başlıyor (iki tabak, 6 = 6), sonra yazım çeşitleniyor, aynı edenler eşleniyor, 38 + 6 = 37 + ▢ toplamadan bulunuyor, zincirleme eşittir onarılıyor. “Doğru mu Yanlış mı?” da artık 8 = 8 ile başlıyor. Yazdırılabilir eşitlik kartları (2 sayfa).
- **Okul öncesinde ölçme (e08–e13):** her etkinlikte tek özellik: boy, ip aracılığıyla boy, ağırlık, kabın aldığı su, örtünün kapladığı yer, süre. Cetvel, santimetre ve dakika yok. Toplam 262 etkinlik.
- **Öğretmenler için “Konuyu hangi sırayla?”** sayfası: üç konu, adımlar, problem türleri, künyeler. 17 DOI Crossref’te karşılaştırıldı; her kaynağın yanında ne kadarını okuduğumuz yazıyor.
- **Hikâye problemlerine “eşitleme” türü** eklendi (1. ve 2. sınıf): “Ece kaç ceviz daha toplarsa ikisi eşit olur?”
- **“Bu yanlış ne?” 18’den 25’e çıktı:** kaydırılan çubuk, cetvelde başlangıç, akrebin yaklaştığı saat, zincirleme eşittir, basamak değeri, çevre–alan, açının kolu. Hepsinin beş sorusu var.
- **Rehberde okul öncesi bölümü:** sayma, ölçme, örüntü, şekil.
- **İşlemler satır ortasında bölünmüyor** (`js/core/islem.js`): “5 + 3 = 6 + 2” tek parça duruyor ya da yalnız “=” önünden kırılıyor. Uygulama ve site aynı işlevi kullanıyor.
- `yanlis` denemesi koyu görünümü yanlış anahtarla açıyordu; gerçekte açık görünümü deniyormuş. Düzeltildi.
- Sınırlar: ölçme sırası yalnız uzunluk için sınanmış; öbürleri çıkarım. **Öğretmen okumadı, çocukla denenmedi.**

### 6. tur (01.36–01.43) — Yavaş bağlantıda ilk açılış
Ölçüm: 360 px ekran, yavaşlatılmış işlemci, sıkıştırmalı yerel sunucu; servis işçisi kapalı (ilk kez gelen aile).

| Bağlantı | Önce | Sonra |
|---|---|---|
| Yavaş 3G | 16,8 sn | 10,4 sn |
| Hızlı 3G | 5,4 sn | 3,1 sn |
| 4G | 1,8 sn | 0,7 sn |

- 108 istek 14’e, 641 KB 469 KB’a indi. İlk çizim zaten 1,6 saniyeydi; değişen, düğmelerin çalışmaya başladığı an.
- Yayımda js modülleri tek pakette toplanıyor (`esbuild`, `build-site.mjs` 3a). Yayım geçişinde eksik dosyaya rastlama olasılığı da dosya sayısıyla birlikte düşüyor.
- Ğ ğ İ Ş ş harfleri için 34 KB’lık dosya iniyordu; beş harflik 3 KB’lık dosya ayrıldı. Site de bundan yararlanıyor.
- Bırakılan: etkinlik ve oyun verisini ekran ekran bölmek. Ana ekran ikisini de istiyor; kazanç az, bozma olasılığı yüksek.

### 7. tur (01.43–01.54) — Okulda nasıl, yanıt verince, Akademi
- **“Okulda nasıl öğretiliyor?”a 17 konu daha** (sayıyı parçalama, ölçme, saat, kesir, alan, açı, birim çevirme…). Sıra ve sınır programdan: 3. sınıfa kadar kesir yazımı yok, alan birim kareyle, açıölçer yok. **Öğretmen okumadı.**
- **Etkinlikte “Yanıt verince” kutusu:** doğruysa, yanlışsa, susarsa, “bilmiyorum” derse ne söylenir? Her etkinlikte aynı duran genel sorular kalktı.
- Hafta kartı hiç oynanmamış haftada “0 gün” yazmıyor.
- **Akademi yeniden yazıldı.** Beş cümlelik metinlerin üstünde “12 dk” yazıyordu; “özerklik destekleyici”, “yarı-somut”, “diskalkulik” gibi sözler vardı. Şimdi 10 okuma var; her biri bir dakikalık ve tek bir işle kapanıyor. O işin ekranı bir dokunuş ötede. Dayanak: tek başına bilgi metni evdeki matematiği değiştirmiyor (Mues 2025); hazır soru konuşmayı artırıyor (Eason 2026, özet).
- **Künyeler:** Akademi’deki 10 kaynağın DOI’si Crossref’ten, bulguları PubMed ya da OpenAlex özetinden karşılaştırıldı (Vasquez’in özeti OpenAlex’te yok; ifade eski metinden korundu). Her kaynağın yanında sınırı yazıyor.
- **Aile öyküleri** başarı anlatmıyor, sekiz kısa konuşma gösteriyor: soru, bekleme, yanıt. Yine kurgusal. **Kürtçe iki cümleyi ana dili Kürtçe olan biri okumalı.**
- Uygulama ile site artık aynı dosyayı kullanıyor (`js/data/akademi.js`); iki kopya birbirinden ayrılmıştı.

### 8. tur (01.54–01.57) — Öğretmen okuma formu
- **`/ogretmenler/okuma`:** bütün etkinlikler, derine inme soruları, akşam soruları, sık yanlışlar ve “Okulda nasıl?” konuları 42 bölüme ayrıldı. Her bölüm en çok 20 dakika; toplam yaklaşık 9 saat. Süre bir kestirimdir, öğretmenle ölçülmedi.
- Öğretmen her maddeye “Uygun” ya da “Sorun var” der, isterse yazar. Sonunda hazır bir metin oluşur; öğretmen onu kendisi gönderir. Kayıt, ad ve sunucu yok; işaretler yalnız o cihazda.
- Her maddenin yanında metnin kısa özeti (`#a1b2c`) durur: metin değişirse eski işaret sayılmaz, eski not yeni metne yazılmaz.
- Form uygulamadaki veriden üretilir; elle güncellenmez. Bölüm sayfaları arama motoruna kapalı.
- Yeni deneme `okuma`: hiçbir içerik formun dışında kalmıyor.
- **Bu form araştırma verisi toplamaz.** Öğretmen görüşü yayında kullanılacaksa ayrıca izin gerekir.

### 9. tur (01.57–02.02) — Dinle, yazım
- **“Dinle”:** Bugün kartında, etkinlikte ve Günün anında. Soruyu, malzemeyi, uyarıyı ve adımları sırayla okur; okuduğu yeri işaretler; ekran kapanınca susar. 262 etkinliğin tümü baştan sona denendi: okunamayan işaret kalmadı (×, −, →, “dk”). **Gerçek telefon sesiyle dinlenmedi.** Ses tek başına çözüm sayılmasın (Wolf ve Lichand, 2023).
- **Yazım birliği:** işlemlerin iki yanında boşluk (4 + 3), aralıkta uzun çizgi (1–10), tırnak “ ”, “kâğıt”. Etkinlik, Beceri Köprüsü ve Evde Destek verisi.

### 10. tur (02.02–02.20) — İlk soru, kâğıt oyunları
- **Açılışta iki yol:** “Hemen Başla” ve “Önce bir soru göster”. İkincisi kurulum istemeden günün anına uygun bir soru açar; sonra “Çocuğuma göre başlat”. Yavaş bağlantıda dokunuş unutulmaz. “Bilimsel. Etkili. Kolay.” cümlesi kalktı: iddiaydı, ne yapılacağını söylemiyordu.
- **Kâğıtta oynayalım:** Aynı oyunu kâğıtta oynayan ebeveyn daha çok sormuş ve açıklamış (Zhou, 2019; tek tez, 39 çift). Sayı Yolu’nda “Telefonda” ve “Kâğıtta” eşit iki düğme oldu. 19 iki kişilik kâğıt oyunu yazıldı; 64 telefon oyununun ilk sorusunda “Kâğıtta oynayalım” çıkar. Yazıcı gerekmez: her birinde elle yapılışı var.
- **Yeni yazdırma:** Sayı Yolu tahtası (1–10, 1–20, 1–100, çeyrekler), sayı kâğıtları ve taşlarla. Malzeme sayısı 19.
- Kâğıt oyunları öğretmen okuma formuna eklendi. Yeni deneme: `kagit` (201 denetim).
- Site menüsü 1081–1160 piksel genişlikte sağdan taşıyordu; düzeldi.

### 11. tur (02.12–02.28) — Dönen aile, erişilebilirlik, adım adım gezinti
- Zilde her gün duran kırmızı nokta kalktı: yeni bir şey yokken “bir şey kaçırdınız” diyordu. Bugün’de oyunun neden önerildiği yazıyor.
- Üç hafta sonra dönen aile, zorlanan çocuk, otobüste ve büyükanne senaryoları tıklanarak gezildi.
- Otomatik erişilebilirlik taraması: başlık sırası, bağlantı altı çizgisi ve düğme adları düzeltildi. `site` denemesi artık bunları da yakalıyor. **Ekran okuyucu kullanan biri denemedi.**

### 12. tur (02.25–02.46) — Bağımsız denetimler ve kod incelemesi
- Metinleri yazmayan okuyucular 366 soruyu, 160 metni, 213 etkinliği ve 223 basamağı ayrı ayrı okudu. Bulgular tek tek yeniden hesaplanarak uygulandı; doğrulanmayanlar uygulanmadı.
- Kod incelemesinde 12 hata düzeltildi. En önemlisi: iOS 16.4’ten eski iPhone’da uygulamanın hiç açılmamasına yol açabilecek bir yazım. Yeni deneme: `hata`. **Gerçek eski iPhone’da denenmedi.**

### 13. tur (02.28–02.36) — “Çocuğum hangi basamakta?”
- Sitedeki Evde Destek uygulamaya da geldi: 20 konu, 223 basamak, 669 kısa iş. Aile, çocuğun rahat yaptığı son satıra dokunur; sıradaki basamağın üç işi açılır.
- “Yörünge, D3–D5” gibi sözler “konu, basamak” oldu. Her basamağın altında ne görüleceği yazıyor.
- Uygulama açıkken gelen bağlantı artık doğru ekranı açıyor.
- 3.3.5 çıktısının yanlış konuya bağlanması düzeldi.

### 14. tur (02.36–03.01) — Etkinlik ve basamak metinleri
- 188 etkinlikte yaklaşık 580 alan, Evde Destek’in 20 konusunda yaklaşık 1.200 alan düzeltildi. En çok şunlar vardı: malzemede olmayan eşya, sınıfın üstünde sayı, adımla tutmayan soru, cevabı söyleyen cümle, küçük parça.
- Çarpma–bölme ve örüntü konularında işler bir basamak kaymıştı; yerine oturdu.
- Küçük parça, su, ip ve kesme geçen işlerin altında kendiliğinden “Dikkat” satırı çıkıyor (`basamakDikkat`).
- “Kâğıt üzerinde” başlığı “Masa başında” oldu: içindeki işlerin çoğunda kâğıt yok.
- Yeni denetim `scripts/basamak-denetimi.mjs` derlemede çalışıyor.
- **Karar bekliyor:** Basamak adları (örneğin “Hiyerarşik Sınıflayan”) çerçeveden geldiği için değiştirilmedi; aileye ağır gelebilir.

### 15. tur (03.01–03.18) — Öğretmen formu, ikinci okuma
- Okuma formuna Evde Destek konu konu eklendi; etkinliklerin “zor gelirse / kolay gelirse” satırları da artık formda. Form 71 bölüm, toplam yaklaşık 16 saat. Süre kestirimdir.
- Yeni yazılan metinleri, yazmayan iki okuyucu baştan okudu: basamaklarda 285, etkinliklerde 105 bulgu uygulandı. **Bir bulgu geri çevrildi:** “dikdörtgenler prizması” önerilmişti; programda ad “dikdörtgen prizma”. Bizdeki 9 yer programa uyduruldu.
- **Kendi yanlışımız:** bulguları uygulayan araç 14 etkinlikte “zor geldiyse” ile “kolay geldiyse” satırlarını karıştırdı. PDF’lere gözle bakarken görüldü, düzeldi. Derleme denetimi artık aynı başlayan iki hâli yakalıyor. Önceki turların 61 değişik, 49 yeni etkinliği de karşılaştırıldı: başka karışma yok.

### 16. tur (02.50–03.24) — Eski telefon, erişilebilirlik, sürüm geçişi
- **Canlı sürümde de olan hata:** 2021’den eski tarayıcılarda (Chrome 92 ve iOS 15.4 öncesi) kurulum bitmiyordu; `crypto.randomUUID` yoktu. Chrome 80 indirilip denendi: önce iki hata, sonra hatasız kurulum, 142 oyunun 855 sorusu açılıyor. Yeni deneme: `eski`. **Gerçek eski telefonda denenmedi.**
- Otomatik tarama (axe): oyun soruları üç görünümde 1.900’ü aşkın ekran, uygulamanın öbür ekranları dört görünümde, sitenin 97 sayfası. Kalan kusur yok. Tarayıcı, bilerek konan yanlışla sınandı. Otomatik tarama gerçek ekran okuyucu denemesinin yerine geçmez.
- **Sürüm geçişi provası:** bugünkü canlı sürüm kuruldu, içinde iki çocuk, iki oyun, yarım oyun, bir etkinlik ve yedek dosyası oluşturuldu; aynı cihaz gece sürümüne geçirildi. Kayıp yok, hata yok, çevrimdışı açılıyor, eski yedek yeni sürüme yükleniyor. Tersi de (geri dönüş) denendi: kayıp yok.
- Bugün ekranında, basamak seçmiş aileye tek satır: “Kaldığınız basamak”. Hiç seçmemiş aile görmez; konu bitince kalkar.

### 17. tur (03.27–03.38) — Kaldığınız yer
- **Sorun:** Telefon arka plandaki sayfayı boşaltınca (etkinlik açıkken başka uygulamaya geçmek) ya da sayfa yenilenince aile hep Bugün’e düşüyordu. Açık etkinlik, süzgeç, okunan öykü, masadaki bloklar, Sayı Yolu oyunu kayboluyordu.
- **Şimdi** aynı ekran, aynı pencere, aynı soru ve aynı satır açılıyor (`YerService`). Yalnız o sekmede, aynı çocukta, en çok iki saat; ad yazılmıyor. Uygulamayı yeniden açan yine Bugün’ü görür. Üst üste iki yenileme ana ekrana döner. Çocuk modu kilidi sürer.
- Yeni deneme: `yer` (56 denetim, 20 ekran). **Gerçek telefonda arka planda boşaltma denenmedi;** yalnız yenilemeyle sınandı.
- Bütün denemeler koşturuldu. İki deneme (`aksam`, `guven`) kendi eksikleri yüzünden düşüyordu; uygulama doğruydu, denemeler düzeldi. Gizlilik sayfasına basamak ve okuma formu kayıtları eklendi.

### 18. tur (03.35–03.42) — Tablet ve yan çevrilmiş telefon
- Uygulama her ekranda telefon genişliğindeydi: tablette ve bilgisayarda iki yan siyah kalıyordu; yan çevrilmiş telefonda üst ve alt çubuk ekranın beşte ikisini kaplıyordu.
- Tablette sütun genişledi, yazı ve düğmeler büyüdü; Sayı Yolu kareleri ve masa araçları parmağa uygun. Yan telefonda ekranın eni kullanılıyor, çubuklar inceldi. Kenarlar artık açık renk.
- Yeni deneme: `genis` (237 denetim; 5 ekran boyu, 45 ekran, bütün oyun soruları). **Gerçek tablette denenmedi.**

### 19. tur (03.42–03.52) — Diskalkuli, hesap yolları, kısa oyunlar, kitaplar
- **Canlıda duran yanlış bilgi:** Diskalkuli sayfasındaki uyarı listesi yaşa göre ayrılmamıştı; parmakla saymayı bile belirti sayıyordu. Yerine yaşa göre “ne beklenir, ne zaman öğretmenle konuşulur” yazıldı. Sayfa tanı koymuyor, puan vermiyor; işaretlenenler öğretmene bir nota dönüşüyor. **Bu metni alanın uzmanı (Hoca) okumalı.**
- Hesap yolları, Yer Sayı Doğrusu, Kaç Nokta ve Kitaplar yeniden yazıldı. Kaç Nokta “hızını ölçüyoruz” diyordu, ölçmüyordu; süre sözü kalktı. İçeriğini doğrulayamadığımız kitap soruları çıkarıldı.
- Haftada bir sorulan üç soruluk gözlem kaldırıldı: yanıtı hiçbir yerde kullanılmıyordu.
- Yeni denemeler: `diskalkuli` (210), `kisa` (261).

### 20. tur (03.52–04.12) — İkinci taze göz: 25 bulgu
Uygulamayı bilmeyen bir okuyucu dört aile gibi gezdi. Bulguların 24’ü düzeltildi, biri (Matematik Masası’nın yanıtları) genişletildi. Öne çıkanlar:
- **İpucu yanlışa göre.** 92 − 38’e 66 yazana “Birlikler yetmiyor. Bir onluğu boz” deniyor; 64 yazana “onluklar bir azalır”. Önce hepsine aynı genel cümle çıkıyordu. Kural yalnız tek işlemli sorularda ve yanıt tanıdık bir yanlışla birebir aynıysa çalışır; değilse eski ipucu kalır.
- **Masa’daki 50 sorunun yanıtı var.** Aile önce dener, isterse “Yanıtı göster”e dokunur. Yanıtsız soru derlemeyi durdurur.
- **Öğretmenin gönderdiği bağlantıyla oynayan aile** kurulum yapınca oyunu çocuğun kaydına geçiyor (yalnız aynı gün, yalnız o cihazda).
- **Bugün:** hangi oyun oynandıysa onun adı işaretleniyor; gece açık kalan telefon sabah yeni günü gösteriyor; akşam öyküsü “Okuduk” deyince işaretleniyor.
- **Geri dönünce** açık konu açık, sayfa bırakılan yerde. Kurulumda geri gidip dönen aile yazdıklarını buluyor.
- **Toplama ve çıkarma basamaklarında çıkarma yoktu:** 12 basamağın her birine bir çıkarma örneği eklendi. Çerçevenin kendi satırlarına dokunulmadı.
- Derine inme kartlarında yanıt sorunun altında duruyordu; artık kesikli çizgiden arkaya katlanıyor.
- 320 piksel ve çok büyük yazıda üst üste binen düğme, gün adı ve kareler ayrıldı; yanlıştan sonra “Tamam” ekranda kalıyor.
- Yeni deneme: `taze` (216). Yazarken bir hatayı yakaladı: kurulumdan önceki oyun kayda geçerken uygulama duruyordu. Bunun üzerine bütün kod tanımsız ad için tarandı: başka yok.

### 21. tur (04.12–04.25) — Sık yapılan yanlışlar
- “Bu yanlış ne anlatıyor?” bölümüne yedi yanlış eklendi (25 → 32): sayıyı ters yazma, geri sayarken baştaki sayıyı da sayma, eldeyi unutma, kalanı yanıta katmama, saatte 60 dakika, denk kesir, çarpımda sıfır sayma. Her birinin beş soruluk oyunu var.
- Kullanılmayan kod parçaları temizlendi.

### 22. tur (04.25–04.36) — “Konu ara”
- **Sorun:** Uygulamadaki tek arama yalnız etkinliklere bakıyordu. “Kalanlı bölme” yazan aile anlatım kartını, sık yapılan yanlışı ve oyunu bulamıyordu.
- **Şimdi** tek kutu bütün içeriğe bakıyor (537 kayıt): anlatım, sık yanlış, oyun, etkinlik, okuma. “Kerrat cetveli”, “kesır”, “çocuğum toplama yapamıyor” gibi yazımlar da yerini buluyor. Çocuğun sınıfı önde geliyor.
- **Ödevdeki işlem yazılınca** (52 − 27) önce çocuğa sorulacak soru çıkıyor; adımlar tek tek açılıyor; sonunda kontrol ve benzer bir soru var. Ailenin işi yanıtı vermek değil, bir sonraki soruyu sormak.
- İlkokul programında geçmeyen konular (ondalık sayı, yüzde hesabı, payda eşitleme) boşuna aranmasın diye söyleniyor.
- Yeni denetim `scripts/islem-denetimi.mjs`: derlemede yaklaşık 7.700 işlemin her adımını yeniden hesaplıyor. Yeni deneme: `ara` (572).

### 23. tur (04.36–04.42) — Bağımsız kod incelemesi: 13 bulgu
Kodu yazmayan bir inceleyici gecenin değişikliklerini denedi. On üç bulgunun hepsi doğrulandı ve düzeldi:
- **Kayıt karışması:** yeni eklenen çocuk seçili görünüyordu ama uygulama yeniden açılınca eski çocuk seçiliyordu; oyunlar kardeşin kaydına yazılıyordu.
- **Yanlış yanıta yanlış söz:** 7007 − 3418’de olmayan yüzlüğü bozdurma, 57 + 13’te “10’u geçti” deme gibi dört durum. Artık 40.000 rastgele çıkarmada, bozulacağı söylenen basamağın gerçekten var olduğu deneniyor.
- Başkasından gelen yedek dosyasındaki yazı ekranda kod olarak çalışabiliyordu; artık çalışmıyor.
- Kayıtsız ziyaretçinin Diskalkuli sayfasında işe yaramayan üç düğme kalktı. Gün, telefonun saatine göre sayılıyor. Yenilenen ekranda klavye odağı kaybolmuyor.
- Oyunda iki kez bulamayan çocuk, isterse **“Adım adım bak”** ile yolu görüyor. Kendiliğinden açılmıyor.
- Yeni deneme: `kayit` (40).

### 24. tur (04.42–04.52) — “Okulda nasıl öğretiliyor?”: her konuya bir kart
- **Eksik:** 1–4. sınıf programındaki 111 öğrenme çıktısının yalnız 28’inin anlatım kartı vardı. Simetri, veri, tahmin, para, yönerge, cisimler gibi konularda aile hiçbir şey bulamıyordu.
- Programın kendi metni okunarak 83 ilkokul, 3 okul öncesi kartı yazıldı. Her kartta: o sınıfın sınırı, örnek soru, çocuğun izleyeceği 3–4 adım, “deyin” ve “demeyin”, oyunu; uygunsa masası.
- Liste dört başlığa ayrıldı; üstte başlıklara atlama bağları var.
- Derleme denetimi: kartı olmayan öğrenme çıktısı kalırsa ya da kartta yanlış bir eşitlik varsa derleme durur.
- **Bu kartları bir öğretmen okumadı.** Okuma formuna kendiliğinden eklendiler.

### 25. tur (04.52–05.00) — Kartların bağımsız okuması
- 86 kartı, onları yazmayan bir okuyucu programla karşılaştırarak okudu: yaklaşık 40 düzeltme. Çoğu bir sınıf ileriye taşan sayı, eksik adım ya da çocuğun anlamayacağı söz.
- Kart artık ailenin bulunduğu yerde: programdaki çıktının altında, sınıf haritasında, zorlanılan oyunun sonunda ve sitede. Kapalı durur; isteyen açar.
- Küçük parça isteyen kartlarda boğulma uyarısı kendiliğinden çıkıyor.

### 26. tur (04.55–05.11) — Üçüncü taze göz: 25 bulgu
Çocuk ve öğretmen gözüyle yapılan gezintinin 25 bulgusu tek tek doğrulandı ve düzeldi. Zarara göre:
- **Canlıda da var:** 4 yaş oyunu, uyarısız kürdan öneriyordu. Görev artık yalnız pipetle; her görevin kendi sorusu var.
- **Canlıda da var:** çocuk modundan tek dokunuşla çıkılıyordu. Artık yazıyla verilen bir sayıyı rakamla yazmak gerekiyor; PIN kuran PIN’iyle çıkıyor. PIN’ini unutan için ayrı bir yol var. Bu bir kilit değil, okuyamayan çocuk için bir kapıdır.
- **Canlıda da var:** hikâye problemlerinde bir eksik bulana, onu daha da eksiğe götüren ipucu veriliyordu.
- **Canlıda da var:** Hafıza Blokları yanıtı ekranda bırakıyordu; parmak resminde on parmak da açıktı; eş uzunluk sorusunda seçeneklerin hepsi örnekten kısa çiziliyordu.
- Çocuk modunda büyüklere yazılmış uzun metin kalktı; yerine tek cümle ve hoparlör geldi. Kutuların yeri ve rengi gün boyu aynı.
- “Toplama Kartları” artık “İşlem Kartları”: karışık sırayla, sınıfa göre deste, günde sekiz kart.
- **Kardeşlerin kaydı ayrıldı.** İşlem kartları, yinelenen yanlışlar ve “Nerede takılıyor?” notları bütün çocuklar için tek kayıttaydı; öğretmene giden özet kardeşinkiyle karışabiliyordu. Eski ortak kayıt ilk çocuğa geçer, silinmez.
- Okuma formunun sonunda gönderilecek adres yazıyor (gizlilik sayfasındaki adres). **Hoca bu adresin formda görünmesini istemezse tek satırdır, çıkarılır.**
- Yeni deneme: `cocuk` (57); `kisa` 392 denetime çıktı.

### 27. tur (05.11–05.17) — Yazdırılan sayfalar
- 167 PDF sayfası ve 35 etkinlik kâğıdı gözle gezildi. Taşan, kesilen yazı yok.
- **Toplu setler yaşa uymuyordu:** okul öncesi setinde kesirli yol, kesir doğrusu ve kuruş vardı. Artık her sınıfın kendi seti var, yalnız uygun sayfalarla: okul öncesi 14’ten 10 sayfaya indi; 31 sayfalık 1–2. sınıf seti 18 ve 22 sayfalık iki sete ayrıldı. Eski adresler malzeme sayfasına gider.
- **Etkinlik kâğıdında yazı küçüktü,** sayfanın altı boştu. Yazı, tek sayfaya sığdığı kadar büyüyor (en çok 1,4 kat); 262 kâğıdın hepsi tek sayfa.

### 28. tur (05.17–05.32) — Bütün oyun sorularına gözle bakış
- 1.136 farklı soru kalıbının telefondaki resmi çıkarıldı. Üç bağımsız denetçi 76 yaprağın hepsine baktı: **yanlış yanıt anahtarı yok.** Her bulgu kaynağında doğrulandı; 38 yer düzeltildi.
- Öne çıkanlar: okul öncesinde doğru şekil hep yeşil, yanlışlar hep turuncuydu (renk yanıtı veriyordu). “Hangi pizza dilimi büyük?” sorusunda düğmeler resimlerle ters sıradaydı. “Bu çizgi simetri doğrusu mu?” sorusunda çizgi yoktu. Vapura 25 kişi binmişken 29 kişi iniyordu. Yarım daireler ters duruyordu. İki sınıfın grafikleri aynı hizadan başlamıyordu.
- **Sınıf sınırı:** 2. sınıfta 100’ü, 3. sınıfta 1000’i aşan yanlış seçenekler sınırın içine çekildi.
- Derleme artık iki şeyi de denetliyor: doğru seçenek renginden belli olmasın, sayılar sınıfın sınırını aşmasın.
- Yeni deneme `maymun`: altı ayrı ailede görünen herhangi bir düğmeye rastgele dokunur. Toplam 45 bin dokunuşta çökme yok. Kutlama kâğıtlarının sayfayı yana kaydırdığı görüldü, düzeltildi.

### 29. tur (05.32–05.49) — Çizimler, “Bu yanlış ne?” ve sitenin yazdırılması
- İki bağımsız denetçi 121 etkinlik çizimine ve “Bu yanlış ne?” bölümünün 160 sorusuna baktı. Yanıt anahtarında yanlış yok; 45 çizim ve 40 soru düzeltildi.
- **Miktarı yanlış gösteren beş çizim vardı:** yarım ile çeyrek aynı boydaydı; 250 mL’lik bardak yarım doluydu; artan 2 kişi, 6 kişilik gruptan büyük duruyordu; kesilen kare, parçalarından küçüktü; her zeytin iki zeytin gibi görünüyordu.
- “Uzun sıra çok sayılır” yanlışını çalışan soruda seyrek sıra aslında uzun durmuyordu; yanlış düşünen çocuk da doğru yapıyordu. “5/14” yanlışını çalışan soruda resim iki ayrı şeritti ve yanlışı doğruluyordu. Basamak değeri sorusunda sayıda bazen aynı rakamdan iki tane vardı.
- Yedi yanlışa eksik olan “yanlışı bul” sorusu eklendi. Bir sonraki sorunun yanıtını söyleyen açıklamalar değişti.
- **Site:** Bazı bölümler betik yüklenene kadar görünmüyordu; yazdırınca boş çıkıyordu. Geçiş kaldırıldı. Yazdırma düzeni eklendi: menü, düğme ve alt bilgi çıkmıyor.
- Ölçüm: işlemci altı kat yavaşken en geç dokunma yanıtı 80 ms, ekran geçişi en çok 180 ms. Burada iş yok.

### 30. tur (05.49–05.55) — “Okulda nasıl öğretiliyor?” kartlarına resim
- Kartların 63’ünün hiçbirinde, sonradan eklenen kartlarda da resim yoktu; yöntem yalnız yazıyla anlatılıyordu. 123 karttan 110’una yöntemin resmi kondu: 52 − 27 için bozulan onluk, 38 + 25 için sayı doğrusunda iki sıçrama, 24 × 3 için iki renkli kareler, 403 − 158 için iki aşamalı bozma.
- Kalan 13 kart (tahmin, süre, problem yazma gibi) resimle anlatılmıyor; süs olsun diye resim konmadı.
- Hepsi 360 piksel genişlikte tek tek görüldü; 9’u düzeltildi. Yeni denetim: her resim tam bir karta uymalı, alt yazıdaki eşitlikler doğru olmalı.
- **Dayanak:** Üretken çizim yerine hazır ve sade gösterim seçildi; amaç aileye yöntemi göstermek. Ailelerde sınanmadı.
- “Bir Bakışta Kaç” denemesindeki ara sıra düşen madde uygulamanın değil, denemenin yanlışıydı (karışık kipte domino sorusu 6 olabilir).

### 31. tur (05.55–05.59) — Ödevdeki işlemin resmi
- “Konu ara” ekranına yazılan işlemin adımları bitince, aynı sayılarla yolun resmi de çıkıyor: 52 − 27 için bozulan onluk, 7 × 8 için 5 sıra ile 2 sıra, 24 × 3 için parçalara ayrılmış alan, 347 + 285 için elde satırı. Oyundaki “Adım adım bak” bölümünde de var.
- Resim, sonucu gösterdiği için ancak son adımdan sonra görünüyor; önce çocuk düşünüyor.
- Yaklaşık 7.700 işlemin 4.800’üne resim çiziliyor. Kalanlar (0 ile işlem, çok büyük sayı, sıfırları sona bırakma) resimsiz; süs yok.
- Denetim, boyalı kareleri sayıp işlemle karşılaştırıyor ve elde satırını yeniden hesaplıyor. İlk çalışmasında bir yanlış yakaladı: 96 + 478 işleminin blokları telefona sığmıyordu.
- **Bilmediğimiz:** Aile resmi kullanıyor mu, yoksa yalnız sonuca mı bakıyor? Sahada görülecek.

### 32. tur (05.59–06.05) — Üç yere daha resim
- “Sık görülen yanlışlar” bölümünde 32 karttan 27’sine, “Birlikte yapın” adımının altına resim kondu. “Hesap yolları” ekranında 10 yol, “Çarpım tablosu” bölümünde 6 yol artık resimli.
- Hepsi 360 pikselde tek tek görüldü. Derleme, eksik ya da fazla resmi ve alt yazıdaki yanlış eşitliği yakalıyor.
- **Bilmediğimiz:** Bu resimler ailelerde denenmedi.

### 33. tur (06.05–06.23) — Renk körlüğü
- **Sorun:** Alt yazılar “yeşil 5 sıra, turuncu 2 sıra” diyor. Kırmızıyı göremeyen birinin gözünde bu iki renk neredeyse aynıydı (fark 2; ayırt etmek için en az 17 istedik). Koyu görünümde de durum buydu.
- **Karar:** Yeşil koyulaştı, turuncu ve sarı açıldı; artık açıklıkları da farklı (fark 19 ve üstü). Uygulama, site ve yazdırılan malzeme aynı renkleri kullanıyor. Kareler arasındaki çizgi de belirginleşti.
- Yeni denetim `scripts/renk-denetimi.mjs`: iki yaygın renk körlüğü türünü hesapla canlandırıyor, renkler yaklaşırsa derlemeyi durduruyor. Eski renklerle çalıştırınca hata verdi.
- **Eşleştirme oyunları:** Bulunan çiftler yalnız çerçeve renginden belli oluyordu. Artık her çiftte aynı harf var (A, B, C); ekran okuyucu da söylüyor. Önce rakam denendi, sayı kartlarıyla karıştığı için bırakıldı.
- Örüntü sorusunda yanlış seçenek kırmızının yanına konan yeşil toptu; yerine çiçek geldi.
- Turuncu açılınca üç yerde üstündeki ya da içindeki yazı soluk kaldı: yüzlük tabloda boyanan kareler, haritadaki “Biraz zorladı” işareti, kâğıt saatin dakika rakamları. Üçü de düzeldi. 1.170 soru ekranı dokunulmuş hâliyle, açık ve koyu görünümde tarandı; soluk yazı kalmadı.
- İki deneme düştü, ikisinde de uygulama doğruydu: `taze` ekranın açılış hareketi bitmeden, `yer` bölüm yüklenmeden ölçüyordu. Eşikler değişmedi, bekleme koşulu eklendi.
- **Bilmediğimiz:** Hesap, gerçek bir renk körü çocuğun yerini tutmaz.

### 34. tur (06.23–06.29) — Baştan sona gezinti (360 piksel, 38 ekran)
- “Aile Öyküleri” ekranında kart başlıkları üç ayrı boydaydı: kartın sırası, yanlışlıkla başlık düzeyi olarak kullanılıyordu. **Bu gece eklenen bir hataydı;** düzeldi. `genis` denemesi artık her ekranda bozuk öğe, ikinci ana başlık ve eş kartlarda farklı başlık arıyor; eski sürümde hatayı yakaladığı görüldü.
- Kalkmış ya da yanlış yazılmış bir ekran adı boş sayfa açıyordu; artık Bugün açılıyor.
- “Yinelenen Yanlışlar” hiç oyun oynanmamışken “Son 0 cevaptan 0 yanlışa bakıldı” diyor ve silme düğmesi gösteriyordu. Artık yalnız “Oyunlara git” var. Silme sorusu, hangi çocuğun kaydının silineceğini söylüyor.
- 320 piksel ve en büyük yazıda bütün kartlar açılıp ölçüldü: 1.027 öğeden yalnız iki basamak tablosu taşıyordu; düzeldi. Aynı satıra bir yerde “Taşınan”, başka yerde “Elde” deniyordu; ikisi de “Elde” oldu.

### 35. tur (06.29–06.32) — Aynı sayılar, iki hikâye
- Hikâye Problemleri’ne yeni bir alıştırma: iki hikâyede de aynı iki sayı var (45 ile 18), biri toplanıyor, öbürü çıkarılıyor. “Hangi hikâye 45 + 18 ile çözülür?” Bazen yanıt “İkisi de”. 2. sınıftan başlıyor; 1. sınıfta iki metni akılda tutmak ağır gelir (bizim kararımız).
- **Dayanak (hepsi özet düzeyinde okundu):** Problemi yapısına göre öğretmek işe yarıyor (Peltier ve Vannest, 2017). Yalnız anahtar sözcüğe bakmak çoğu kez yanlış işleme götürüyor (Powell ve ark., 2022). **Bu biçimin kendisi sınanmadı;** aynı sayılarla iki hikâye kurmak bizim çıkarımımız.
- Denetim: her derlemede yüzlerce çift üretilir; iki metindeki sayıların aynı olduğu, işlemin ve yanıtın tuttuğu yeniden hesaplanır.
- **Bilmediğimiz:** Çocuk iki metni sonuna kadar okuyor mu, yoksa “İkisi de” deyip geçiyor mu?

### 36. tur (06.32–06.43) — Bağımsız kod incelemesi: 13 bulgu, 13 düzeltme
Gece değişen kodu, benim görüşümü bilmeyen bir inceleme okudu ve denedi. Her bulguyu kaynağında yeniden gördüm, sonra düzelttim.
- **PIN penceresi kendiliğinden kapanabiliyordu:** Pencere açıldıktan hemen sonra imleç “Kapat” düğmesine kayıyordu; Enter pencereyi kapatıyordu. Bizim denememiz de aynı yerde bir kez takılmıştı; onu “yavaşlık” sanmak kolay olurdu.
- **Yedek dosyası:** Kötü niyetle hazırlanmış bir yedek, tırnak işaretleri yüzünden uygulamada kod çalıştırabiliyordu. Tırnaklar artık “ ” ve ’ oluyor; günlük öneriler dosyadan hiç alınmıyor.
- **Resimler:** 24 × 10 resminde 10 onluk görünüyordu (24 olmalı). 5/4 + 2/4 gibi bütünü aşan kesirler eksik parçayla çiziliyordu. 45 + 57 resminde yalnız bir elde söyleniyordu; iki elde var. 7 × 3 resmi adımlardakinin tersiydi. Çok büyük çarpımların resmi telefondan taşıyordu.
- **Akşam öyküsü kartı** okunan öykünün adını yazıp başka öyküyü açıyordu.
- Telefonda yer yokken: “PIN kaydedildi” denmiyor artık; eski kayıtlar da gözden kaybolmuyor. “15.681” diye noktalı yazılan sayı kabul ediliyor. Hafıza Blokları’nda yarım kalan sıra yeni oyuna karışmıyor. Silinen çocuğun günlük kaydı da siliniyor.
- **Denetim:** Derleme artık bütünü aşan kesirleri, iki eldeyi ve × 10’u da sayıyor. Eski çizimle 336 hata veriyor, yenisiyle hiç. Yeni denemeler eski kodda düşüyor, yenisinde geçiyor.
- “Geri deyince kart yerinde mi?” denemesi yoğun yükte bir geçip bir kalıyordu. Uygulama doğru yere dönüyormuş; deneme kendi kaydırmasını ölçüyormuş. Artık dokunulan andaki yeri ölçüyor.

### 37. tur (06.52–07.05) — Yanıt anahtarları ve bütün eşitlikler
- İnceleme, oyunların yanıt anahtarına bakmadığını yazmıştı. Baktım: 272.800 soru üretildi, içlerindeki ve bütün yazılardaki 84.852 eşitlik yeniden hesaplandı. Ayrıca 1.035 sıralama ile 1.646 eşleştirme ve “en büyük hangisi?” sorusu denetlendi. **Yanlış çıkmadı.**
- Uymayan eşitliklerin hepsi bilerek yanlış verilmiş örnekler (“Umut 36 + 19 = 45 buldu”).
- Bu denetim artık derlemenin parçası (`esitlik-denetimi.mjs`). Bir karttaki “12 − 7 = 5” bilerek “4” yapıldı; derleme iki yerde yakaladı.
- **Bakmadığı şey:** resimden okunan yanıtlar (kaç nokta, hangi şekil). Onlara gece gözle bakıldı.
- Yavaş bağlantı yeniden ölçüldü: yavaş 3G 11,5 sn, hızlı 3G 3,4 sn, 4G 0,8 sn. Gece eklenen içerik yavaş 3G’de yaklaşık 1 saniyeye mal oldu; canlıdaki sürüm 16,8 sn. Veriyi ekran ekran bölmek yine bırakıldı: kazanç 1 saniye kadar, yayım öncesi bozma olasılığı yüksek.

### Son hâlin denenmesi (06.44–06.52)
42 denemenin 42’si temiz. Erişilebilirlik taraması açık, koyu ve yüksek karşıtlıkta, site sayfalarında temiz. Eski Chrome (80) açıyor. Canlıdaki sürümden buna geçiş ve geri dönüş provasında kayıt kaybı yok. Depo sıfırdan indirilip kuruldu.
**Denenmeyen:** gerçek telefon ve tablet, gerçek iPhone, çocuk, aile, öğretmen.
