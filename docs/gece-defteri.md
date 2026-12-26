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
