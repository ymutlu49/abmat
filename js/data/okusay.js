/* ABMATO ↔ OkuSay: önce öykü, sonra evde.
   OkuSay aynı ekibin (Güldane Atmaca, Yılmaz Mutlu) ailece matematik öyküleri sitesidir. İki uygulamanın ortak anahtarı
   Maarif Modeli’ndeki öğrenme çıktısıdır: öykünün konusu bir çıktıya, çıktı da evdeki etkinliğe ve oyuna bağlanır.
   Burada yalnız OkuSay’ın herkese açık sayfasında yazan konu adları ve girişsiz açılan dört öykünün adı durur;
   öbür öykülerin adı, metni ve resmi buraya yazılmaz. Etkinlikler, adımları okunup öykünün konusuyla karşılaştırılarak seçildi.
   scripts/okusay-denetimi.mjs kodları, yaşları ve etkinlikleri her derlemede denetler. */
export const OKUSAY = 'https://www.okusay.com.tr/';
/* [konu, çıktı, evde yapılacak etkinlikler]; ilk etkinlik öyküye en yakın olandır. Çıktı '1.3.1' → MAT.1.3.1 */
const LISTE = {
  '36-48':[['Şekil eşleme', 'MAB.2', 's05 s01'], ['Uzun ve kısa', 'MAB.4', 'e08'], ['Adı söylenen şekli gösterme', 'MAB.9', 'k09 v53']],
  '48-60':[['Bire bir sayma', 'MAB.1', 'a01 k04'], ['Sırayı nesnelerle gösterme', 'MAB.3', 'v45'], ['İzleri biçimlerine göre gruplama', 'MAB.11', 'v54 k09']],
  '60-72':[['Örüntü', 'MAB.4', 'r04 v47', 'balkon'], ['Tercihleri kaydetme ve karşılaştırma', 'MAB.12', 'r03 v54'], ['İki gruba eşit paylaştırma', 'MAB.5', 'y36 u29']],
  1:[['Birer sayma', '1.2', 'k04 a01'], ['Uzunluk ölçme', '1.8', 'k03 y33'], ['Paralarımız', '1.9', 'p13 a04'], ['Çoklukları karşılaştırma', '1.4', 'u01 v01'], ['Artan ve azalan örüntüler', '1.6', 'u31 q02'], ['Kütleyi aynı birimlerle tahmin etme', '1.8', 'y34'], ['TL değerlerini ayırt etme', '1.9', 'y14 a04'],
    ['Toplama ve çıkarma', '2.1', 'u32 k07'], ['Eksik parçayı bulma', '2.1', 'w02 r02'], ['Eşit işaretinin anlamı', '2.3', 'e01 e03'], ['Ona tamamlayarak zihinden toplama', '2.2', 'y02 u02'],
    ['Konum ve yön', '3.1', 'y05 s04', 'pati'], ['Şekil eşleme', '3.2', 'v06 o20'], ['Yapıyı oluşturan şekiller', '3.4', 'a06 k09'], ['Başlangıçtan hedefe iki yönlü yol', '3.1', 'o18 a16'], ['Nesneleri biçimine göre ayırt etme', '3.3', 'p08 u04'], ['Şekilleri sınıflandırma', '3.5', 'u04 v07'],
    ['Çetele ve grafik', '4.1', 'r03 n01'], ['Boş kalan grubu kaydetme', '4.1', 'n03 v08'], ['Araştırma sorusu ve veri toplama planı', '4.1', 'u06 v08']],
  2:[['İkişer sayma', '1.4', 'p05 y10', 'kiyi'], ['Yarım ve çeyrek', '1.7', 'k06 a05'], ['Onluklar ve birlikler', '1.2', 'o04 g08'], ['Sayıların sırası', '1.3', 'p06 y08'], ['Kuruş ve Türk lirası', '1.8', 'v13 p13'], ['Ortak uzunluk birimine duyulan ihtiyaç', '1.10', 'v14 q04'], ['Tam, çeyrek ve yarım saatleri okuma', '1.9', 'g09 p04'],
    ['Eş gruplar', '2.4', 'p02 y20'], ['Toplama ve çıkarmayı birbirine dönüştürme', '2.3', 'r08 v03'], ['İki adımlı toplama ve çıkarma problemi', '2.1', 'v16 w08'], ['Tahmini zihinden işlemle denetleme', '2.2', 'u02 v04'],
    ['Düzlem şekilleri', '3.3', 'a11 s05'], ['Simetri', '3.7', 's03 y24'], ['Şekil özellikleri', '3.4', 'v24 u10'], ['Aynı fincanla tahmin ve ölçme', '3.5', 'o16 y19'], ['Yön ve adım sayısına göre yol seçme', '3.6', 'v25 u11'], ['Katlama ile simetrik deseni ayırt etme', '3.7', 'o13'],
    ['Veri karşılaştırma', '4.1', 'r03 a10'], ['Araştırma sorusunu amaca göre kurma', '4.1', 'u06 v08'], ['Veri toplama planı ve bir kez kayıt', '4.1', 'v08 r03']],
  3:[['Basamak değeri', '1.2', 'o04 y03'], ['Birim kesir', '1.10', 'a05 k12'], ['Tek ve çift sayılar', '1.5', 'v27 o06'], ['Üç basamaklı sayıları sıralama', '1.3', 'p06 y08'], ['Şekilden sayı örüntüsüne', '1.7', 'u12 o08'], ['Pay ile paydanın ilişkisi', '1.11', 'u15 y21'], ['Akrep ve yelkovandan dijital saate', '1.12', 'p04 y28'],
    ['Yeniden gruplama', '2.2', 'q07 m01'], ['Eşit paylaşma ve çarpmayla kontrol', '2.4', 'v19 u16'], ['Aynı miktarı farklı işlemlerle gösterme', '2.8', 'e05 y09'], ['Sıralı işlem yönergeleri', '2.5', 'u17 v21'],
    ['Çokgenler', '3.2', 'u19 q08'], ['Simetri', '3.7', 'u18 y24'], ['Litreyle tahmin ve ölçüm', '3.5', 'k14 y16'], ['Küpün yüzleri, ayrıtları ve köşeleri', '3.1', 'o10 v22'], ['Birden fazla simetri doğrusu', '3.6', 'v34'], ['Simetri için yön komutları', '3.8', 'v35 q14'],
    ['Çetele ve tablo', '4.1', 'a10 u06'], ['Sıklık ve fark', '4.1', 'v08 g01'], ['Araştırma sorusu ve veri toplama planı', '4.1', 'u06 v08']],
  4:[['Sayı çözümleme', '1.2', 'v11 y03', 'posta'], ['Denk kesirler', '1.7', 'v37 o01'], ['Birim kesirleri karşılaştırma', '1.8', 'y32 k12'], ['Bir çokluğun kesir kadarını bulma', '1.10', 'v38 q09'], ['Altı basamaklı sayıları sıralama', '1.3', 'p06 r10'], ['Şekil ve sayı örüntülerinde değişim', '1.5', 'u12 q02'],
    ['Yeniden gruplama', '2.2', 'q07 v20'], ['Çıkarma ve basamak değeri', '2.2', 'v20 q07'], ['Ardışık işlemler', '2.7', 'v16 w05'], ['Eşitlikte eksik sayıyı bulma', '2.9', 'e07 p07'],
    ['Çevre uzunluğu', '3.3', 'v32 u21'], ['Açı türleri', '3.7', 'p11 u23'], ['Yansıma', '3.9', 'y24 u24'], ['Alan tahmini ve ölçme', '3.4', 'v33'], ['Üçgenleri kenarlarına göre sınıflandırma', '3.2', 'v31'], ['Açıyı dönme miktarı olarak yorumlama', '3.5', 'u22'], ['Aynadaki görüntü ile simetri doğrusu', '3.8', 'u24 v35'],
    ['Olasılık', '4.1', 'o14 p12'], ['Geri koyarak çekme', '4.1', 'o14'], ['Şekil grafiğinden karar verme', '4.2', 'u06 v08']],
};
/** Giriş yapmadan okunan dört öykü */
export const ACIK = { balkon:['🎊', 'Balkon Şenliği'], pati:['🐾', 'Sol Patinin Haritası'], kiyi:['🌊', 'İkişer İkişer Kıyıya'], posta:['📮', 'Kayıp Posta Kodu'] };
/** Her öykü konusu: { s: sınıf ('oo' | '1'–'4'), yas, ad, kod, etk:[…], acik } */
export const OYKU = Object.entries(LISTE).flatMap(([k, L]) => L.map(([ad, c, e, acik]) => { const oo = k.includes('-'); return { s:oo ? 'oo' : k, yas:oo ? k : null, ad, kod:oo ? c : `MAT.${k}.${c}`, etk:e.split(' '), acik:acik || null }; }));
/** OkuSay’ın konu adresi: “Ardışık işlemler” → ardisik-islemler. Kural OkuSay’dakiyle aynı olmalıdır; tutmazsa orada yalnız sınıfın listesi açılır. */
const parca = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Açık öykü doğrudan açılır; öbürleri OkuSay’da o sınıfın listesinde konuyu işaretler (#lib0 okul öncesi, #lib1–#lib4 sınıflar). Okumak hesap ister. */
export const oykuAdres = (x) => OKUSAY + (x.acik ? '#oyku-' + x.acik : `#lib${x.s === 'oo' ? 0 : x.s}-${parca(x.ad)}`);
/** Bir öğrenme çıktısının öyküleri; girişsiz açılan önce */
export const oykuler = (kod, yas) => OYKU.filter((x) => x.kod === kod && (!yas || x.yas === yas)).sort((a, b) => !!b.acik - !!a.acik);
