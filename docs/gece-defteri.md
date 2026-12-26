# Gece defteri

`docs/uzun-calisma-istemi.md` ile yürütülen çalışmanın kaydı. Hepsi `claude/abmato-gece` dalındadır; yayım için ayrı onay gerekir.

## 27 Aralık 2026

Başlangıç ölçümü: 213 etkinlik; malzemesiz ve en çok 5 dakikalık 6 etkinlik; derine inme 88 soru (1–2. sınıf); ölçme 11 etkinlik; `App.js` 308 KB; 24 deneme temiz.
Yayım bekleyen: açılış düzeltmesi (`baad48e`).

### 1. tur (00.24–00.36) — Derine inme: 3. ve 4. sınıf
- Program sınırları okundu (`ilk2026`): 3. sınıfta 1000’e kadar sayı, en çok 5 adımlı yönerge, en çok 2 işlemli problem; kilometre ve ton dönüşümü yok. 4. sınıfta en çok 6 basamak, dört basamaklı sayı yuvarlama, tek basamağa bölme, paydaları eşit kesirler.
- 67 öğrenme çıktısına 134 soru yazıldı (toplam 222). Yaygın yanılgılar “Yanlışı bul” sorusu oldu: 305’i 3005 yazmak, büyükten küçüğü çıkarmak, kesirde paydaları toplamak, eşittir işaretini “sonucu yaz” diye okumak, açıyı kol boyuyla ölçmek.
- Denetim 52 yanıtı yeniden hesaplıyor (küpün 11 açınımı da kurulup katlanarak sayılıyor). Bilerek bozulan 14 satırın 14’ü yakalandı.
- Kesirler ekranda alt alta yazılıyor, sesli okumada “2 bölü 7” deniyor. PDF’te 3/8 biçiminde.
- `derin` denemesi: 185 denetim temiz. **Sınıf öğretmeni okumadı, çocukla denenmedi.**

### 2. tur (00.36–00.45) — Günün anına göre 36 kısa etkinlik (veri)
- `y01`–`y36`: malzemesiz, en çok 5 dakika; sıra beklerken, alışverişte, sofrada, banyoda, yolda, yatmadan önce. Toplam 249 etkinlik. Program ve düzey denetimi temiz.

### 3. tur (00.45–01.10) — Taze göz bulguları
Uygulamayı hiç bilmeyen dört kişi gibi gezen incelemenin 25 bulgusu tek tek doğrulandı ve düzeltildi.
- Kurulum tek ekrana indi; ad ve sınıf sonradan düzeltilebiliyor. Yarım kalan oyun iki gün içinde kaldığı sorudan sürüyor. Oyun sırasında alt menü gizli.
- Yanlış yanıttan sonra “Buldun: kare.” gibi bitiş cümleleri ipucu diye gösteriliyordu. 50 soru türüne kendi ipucu yazıldı; denetim artık bitmiş iş anlatan, cevabı söyleyen ya da uzun ipucunu yakalıyor.
- “Bu yanlış ne?” bölümündeki 18 yanlışın her birine o yanlışı çalıştıran beş soru eklendi (`yanlis-tur.js`). 52 − 27 = 35 diyen çocuk artık onluk bozuyor.
- 11 oyunda aynı cümle üç kez soruluyordu; oyun kurucu kalıbı bir kez veriyor.
- Etkinlikte “Yaşa göre” notu adımların önüne geçti; çocuğun satırı renkli.
- Siteden “Masada göster” deyip geri dönen, bıraktığı sınıfı ve açık başlığı buluyor. Etkinlik süzgeci adreste duruyor; cihaza bir şey yazılmıyor.
- %200 yakınlaştırmada etkinlik penceresi artık okunuyor; kapalı menü klavyede odak almıyor.
- Yeni denemeler: `kurulum`, `yanlis`, `donus`. **Çocukla denenmedi.**

### 4. tur (01.10–01.25) — Günün anı, hatırlatma, büyüğün sorusu
Dayanak: `reports/gece-arastirmasi/1-aile-katilimi.md` (1–4 ve 7. öneriler).
- **Günün anı** ekranı: sofrada, yolda, alışverişte, sıra beklerken, banyoda, yatmadan önce. Bugün ekranından bir dokunuş; tek soru, kısa adımlar, “Sorduk / Başka soru”. Siteden `/gunun-ani` ve sınıf sınıf tek sayfalık buzdolabı kartı (5 PDF). Kaydı olmayan aile de kullanır.
- **Hatırlatma bir işe bağlandı:** “Sofra kurulunca: bir matematik sorusu.” Takvim kaydı o anın sorusunu açar. Dördüncü haftada bir kez “Size hâlâ uyuyor mu?” diye sorulur.
- **Uzun aradan sonra** “Yeniden hoş geldiniz” kartı; geçen gün sayısı ve sitem yok. Haftalık hedefi aile seçer (1, 2 ya da 3 gün).
- **“Bunu sorun”:** 249 etkinliğin her birinin başında tek soru. Yapı denetimi sorusu olmayan, 20 kelimeyi aşan ya da içine yönerge karışan satırı yakalar.
- **Oyunun ortasında bir durak:** “Büyüğün sana sorsun: Nasıl buldun?” — “Konuştuk” / “Tek başıma oynuyorum”. Çocuk cevabı kendi bulduysa çıkar; üç kez “tek başıma” diyene iki hafta sorulmaz.
- Yeni deneme `an` (214 denetim); `guven` içine durak denetimi. **Ailelerle denenmedi;** rapordaki vazgeçme ölçütü: beş aileden çoğunda soru sorulmuyor ve düğmeye hemen basılıyorsa durak kaldırılır.
