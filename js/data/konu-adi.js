/* ABMATO — Her öğrenme çıktısının ailedeki kısa adı (en çok beş sözcük).
   Yer adı gibi okunur: “Rahat geliyor: Ritmik sayma”, “Biraz zorladı: Çevre”. Resmî metin değildir; uzunu tymm-veli-dili.js’de. */
const L = (tema, adlar) => adlar.map((ad, i) => [`${tema}${i + 1}`, ad]);
export const KONU_ADI = Object.fromEntries([
  ...L('MAB.', ['Sayma', 'Parça ve bütün', 'Gösterme ve çizme', 'Karşılaştırma ve örüntü', 'Artma, azalma, paylaşma', 'Küçük problemler', 'Çözüm yolu bulma', 'Çözümü anlatma', 'Şekiller ve grafik', 'Şekil ve sembol karşılaştırma', 'Soru sorup sayma', 'Resimle gösterme', 'Grafikten sonuç çıkarma']),
  ...L('MAT.1.1.', ['20’ye kadar sayılar', 'Gruplayarak sayma', 'Sıra sayıları', 'Az, çok, eşit', 'Ritmik sayma', 'Örüntü', 'Sayıyı tahmin', 'Karışla, kaşıkla ölçme', 'Paralar']),
  ...L('MAT.1.2.', ['Toplama mı, çıkarma mı?', 'Zihinden toplama ve çıkarma', 'Eşittir işareti', 'Toplama ile çıkarmanın bağı']),
  ...L('MAT.1.3.', ['Yön ve konum', 'Eş nesneler', 'Yuvarlak ve köşeli nesneler', 'Çevredeki şekiller', 'Kenar ve köşe']),
  ...L('MAT.1.4.', ['Veri toplama']),
  ...L('MAT.2.1.', ['100’e kadar sayılar', 'Onluk ve birlik', 'Sayıları sıralama', 'Ritmik sayma', 'Örüntü', 'Sayıyı tahmin', 'Bütün, yarım, çeyrek', 'Kuruş ve lira', 'Saat ve takvim', 'Neden cetvel?', 'Santimetre, metre, kilogram']),
  ...L('MAT.2.2.', ['Toplama ve çıkarma problemleri', 'Zihinden toplama ve çıkarma', 'Toplama ile çıkarmanın bağı', 'Çarpma ve bölmenin anlamı', 'Zihinden çarpma ve bölme', 'Eşittir işareti']),
  ...L('MAT.2.3.', ['Cisimler', 'Cisimlerle yapı', 'Şekillerle resim', 'Dönen, büyüyen şekil', 'Sıvı ölçme', 'Uygun yolu seçme', 'Simetri']),
  ...L('MAT.2.4.', ['Veri toplama']),
  ...L('MAT.3.1.', ['1000’e kadar sayılar', 'Yüzlük, onluk, birlik', 'Sıralama, yuvarlama', 'Ritmik sayma', 'Tek ve çift sayılar', 'Tek ile çifti toplama', 'Örüntü', 'Sayıyı tahmin', 'Kesri yazma', 'Birim kesir', 'Pay ve payda', 'Saati okuma', 'Zaman birimleri', 'Süreyi tahmin', 'Uzunluk ve ağırlık birimleri', 'Para bozdurma']),
  ...L('MAT.3.2.', ['Zihinden toplama ve çıkarma', 'Alt alta toplama ve çıkarma', 'Zihinden çarpma ve bölme', 'Çarpma ve bölmenin adımları', 'Yönerge izleme', 'Dört işlem problemleri', 'Problem yazma', 'Eşittir işareti']),
  ...L('MAT.3.3.', ['Yüz, ayrıt, köşe', 'Kenar sayısına göre şekiller', 'Şekil çizme', 'Çevre', 'Litre', 'Simetri doğruları', 'Yarım resmi tamamlama', 'Simetri kodlama']),
  ...L('MAT.3.4.', ['Veri ve grafik']),
  ...L('MAT.4.1.', ['Büyük sayılar', 'Basamak ve bölük', 'Sıralama, yuvarlama', 'Ritmik sayma', 'Örüntü kuralı', 'Bileşik ve tam sayılı kesir', 'Denk kesirler', 'Birim kesirleri karşılaştırma', 'Paydası aynı kesirler', 'Bir sayının kesri', 'Kesirleri toplama ve çıkarma', 'Kesir problemleri', 'Birim çevirme']),
  ...L('MAT.4.2.', ['Zihinden toplama ve çıkarma', 'Dört basamaklı toplama, çıkarma', 'Çarpma ve bölmede tahmin', '10, 100, 1000 ile işlem', 'Çarpma ile bölmenin bağı', 'Yönerge yazma', 'Çok adımlı problemler', 'Problem yazma', 'Eşitlik kurma']),
  ...L('MAT.4.3.', ['Cismin açınımı', 'Üçgen çeşitleri', 'Çevre', 'Alan', 'Açı', 'Açıyı ölçme', 'Dik, dar, geniş açı', 'Aynadaki görüntü', 'Simetriğini çizme', 'Yapı ve kodlama']),
  ...L('MAT.4.4.', ['İmkânsız, olabilir, kesin', 'Araştırma ve grafik']),
]);
