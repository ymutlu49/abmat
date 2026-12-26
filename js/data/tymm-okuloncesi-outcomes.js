/* ABMATO — Okul Öncesi Eğitim Programı 2026 · Matematik alanı öğrenme çıktıları
   Kaynak: T.C. MEB, Okul Öncesi Eğitim Programı (2026), s. 150-156
   https://tegm.meb.gov.tr/meb_iys_dosyalar/2026_09/6aa835279ca66960762489_Okul_%C3%96ncesi_EP_TTKB.pdf
   Metinler programdan aynen alınmıştır; elle değiştirmeyin.
     code / skill (alan becerisi) / title / yas: { yaş aralığı (ay): [süreç bileşenleri] }
   Bir yaş aralığı yoksa program o öğrenme çıktısına o yaşta yer vermiyor demektir.
*/

export const OO_YASLAR = Object.freeze(['36-48','48-60','60-72']);
export const OO_HARF = 'abcçdefg';

export const TYMM_OO_OUTCOMES = Object.freeze([
  Object.freeze({ code:'MAB.1', skill:'MAB6', title:'Sayıları farklı durumlarda doğru kullanabilme', yas:Object.freeze({
    '36-48':Object.freeze(['1 ile 5 arasında ileriye doğru birer ritmik sayar.', '1 ile 5 arasındaki nesne / varlık miktarını sayarak belirler.', '1 ile 3 arasında nesne / varlık miktarını saymadan / bir bakışta söyler']),
    '48-60':Object.freeze(['1 ile 10 arasında ileriye doğru birer ritmik sayar.', '5’ten 1’e geriye doğru ritmik sayar.', '1 ile 5 arasında nesne / varlık miktarını saymadan / bir bakışta söyler.', '1 ile 10 arasındaki nesne / varlık miktarını sayarak belirler.', 'Nesne ya da kişilerin sırasını sıra bildiren sayı sözcükleriyle belirtir.']),
    '60-72':Object.freeze(['1 ile 20 arasında ileriye doğru birer ritmik sayar.', '10’dan 1’e geriye doğru ritmik sayar.', '1 ile 5 arasında nesne / varlık miktarını saymadan / bir bakışta söyler', '1 ile 20 arasındaki nesne / varlık miktarını sayarak belirler.', '10’ a kadar verilen bir sayıdan önce / sonra verilen sayıyı söyler.', 'Sayıları küçükten büyüğe / büyükten küçüğe sıralar.', 'Nesne ya da kişilerin sırasını sıra bildiren sayı sözcükleriyle belirtir.']), }) }),
  Object.freeze({ code:'MAB.2', skill:'MAB1', title:'Parça-bütün özelliklerini çözümleyebilme', yas:Object.freeze({
    '36-48':Object.freeze(['Bir bütünü oluşturan parçaları gösterir.', 'İlişkili parçaları birleştirerek bütünü oluşturur.']),
    '48-60':Object.freeze(['Bir bütünü oluşturan parçaları gösterir.', 'Parçalar arasındaki benzerlik, eşlik ya da bütüne uygunluk ilişkisini söyler.', 'İlişkili parçaları birleştirerek bütünü oluşturur.', 'Bir bütündeki eksik parçayı bulur.']),
    '60-72':Object.freeze(['Bir bütünü oluşturan parçaları gösterir.', 'Parçalar arasındaki benzerlik, eşlik ya da bütüne uygunluk ilişkisini söyler.', 'İlişkili parçaları birleştirerek bütünü oluşturur.', 'Bir bütündeki eksik parçayı bulur.']), }) }),
  Object.freeze({ code:'MAB.3', skill:'MAB1', title:'Matematikle ilgili durumları yorumlayabilme', yas:Object.freeze({
    '48-60':Object.freeze(['Matematikle ilgili bir durumu nesne / çizim / sembolle gösterir.', 'Sayıları nesne / çizim / rakam kullanarak gösterir.', 'Farklı büyüklükte / yönlerde sunulan geometrik şekilleri doğru isimlendirir.', 'Bir nesnenin konumunu ok / şema / çizim kullanarak gösterir.']),
    '60-72':Object.freeze(['Matematikle ilgili bir durumu nesne / çizim / sembolle gösterir.', 'Sayıları nesne / çizim / rakam kullanarak gösterir.', 'Farklı büyüklükte / yönlerde sunulan geometrik şekilleri doğru isimlendirir.', 'Küp / küre gibi üç boyutlu cisimlere benzeyen nesneleri gösterir.', 'Bir nesnenin konumunu ok / şema / çizim kullanarak gösterir.']), }) }),
  Object.freeze({ code:'MAB.4', skill:'MAB1', title:'Karşılaştırmaya ve tahmine dayalı çıkarım yapabilme', yas:Object.freeze({
    '36-48':Object.freeze(['Basit bir örüntüdeki kuralı söyler.', 'Örüntüyü nesne / çizim kullanarak kopyalar.', 'Nesne / olgu / olaylar arasında basit karşılaştırma yapar.']),
    '48-60':Object.freeze(['Uzunluk, büyüklük, ağırlık veya miktara ilişkin tahmini ile sonucu karşılaştırır.', 'Örüntüyü kuralına uygun olarak devam ettirir.', 'Basit bir örüntüde kurala uygun olmayan durumu açıklar.', 'Basit bir özgün örüntü oluşturur.', 'Nesne / olgu / olayları tek bir özelliğe göre karşılaştırır.']),
    '60-72':Object.freeze(['Uzunluk / büyüklük / ağırlık / miktar gibi birden fazla özelliğe ilişkin tahmini ile sonucu karşılaştırır.', 'Örüntüyü kuralına uygun olarak devam ettirir.', 'Bir örüntüde kurala uygun olmayan durumu açıklar.', 'Özgün örüntü oluşturur.', 'Nesne / olgu / olayları birden fazla özelliğe göre karşılaştırır.', 'Gerçekleşmesi mümkün olan / olmayan durumları söyler.']), }) }),
  Object.freeze({ code:'MAB.5', skill:'MAB2', title:'Matematikle ilgili problemleri çözümleyebilme', yas:Object.freeze({
    '48-60':Object.freeze(['Verilen problemdeki eksik / fazla / uyumsuz durumları söyler.', '1-10 arası nesne / varlıkların artmasına / azalmasına ilişkin durumu söyler.', '10’a kadar olan nesneleri gruplara paylaştırır.']),
    '60-72':Object.freeze(['Verilen problemdeki eksik / fazla / uyumsuz durumları söyler.', '1-10 arası nesne / varlıkların artması / azalmasıyla oluşan yeni sonucu söyler.', '10’a kadar olan nesneleri eşit olarak paylaştırır.']), }) }),
  Object.freeze({ code:'MAB.6', skill:'MAB2', title:'Matematikle ilgili problemleri yorumlayabilme', yas:Object.freeze({
    '48-60':Object.freeze(['Problem durumunu nesnelerle / çizimle / sözel olarak ifade eder.', 'Problemin çözümden önceki ve sonraki durumlarını benzerlik / farklılıklarına göre karşılaştırır.']),
    '60-72':Object.freeze(['Problem durumunu nesnelerle / çizimle / sözel olarak ifade eder.', 'Problemin çözümden önceki ve sonraki durumlarını benzerlik / farklılıklarına göre karşılaştırır.']), }) }),
  Object.freeze({ code:'MAB.7', skill:'MAB2', title:'Matematikle ilgili problemlere çözüm yolları geliştirebilme', yas:Object.freeze({
    '36-48':Object.freeze(['Bir problemi çözmek için önerilen çözüm yolunu dener.', 'Ulaştığı sonucu söyler.']),
    '48-60':Object.freeze(['Bir problemin çözümüne ilişkin yollar önerir.', 'Seçtiği çözüm yolunu dener.', 'Denediği yolla ulaştığı sonucu gerekçeleriyle açıklar.']),
    '60-72':Object.freeze(['Bir problemin çözümüne ilişkin yollar önerir.', 'Seçtiği çözüm yolunu dener.', 'Çözüme ulaşamazsa başka bir yol dener.', 'Denediği yolla ulaştığı sonucu gerekçeleriyle açıklar.']), }) }),
  Object.freeze({ code:'MAB.8', skill:'MAB2', title:'Problem çözme deneyimlerini yansıtabilme', yas:Object.freeze({
    '48-60':Object.freeze(['Problem çözme sürecindeki deneyimlerini anlatır.', 'Kendi çözümünü arkadaşlarının çözümleri ile karşılaştırır.']),
    '60-72':Object.freeze(['Problem çözme sürecindeki deneyimlerini anlatır.', 'Deneyimlerini benzer problemlerin çözümünde kullanır.', 'Kendi çözümünü arkadaşlarının çözümleri ile karşılaştırır.']), }) }),
  Object.freeze({ code:'MAB.9', skill:'MAB3', title:'Matematikle ilgili temsillerden yararlanabilme', yas:Object.freeze({
    '36-48':Object.freeze(['Söylenen geometrik şekli gösterir.', 'Günün zamanını söyler.', 'Çeşitli semboller arasından matematikle ilgili temsili / sembolü gösterir.', '1-5 arasındaki miktarları nesne / çizim / rakam gibi farklı temsillerle gösterir.']),
    '48-60':Object.freeze(['Temel geometrik şekilleri isimlendirir.', 'Günün zamanını söyler.', 'Çeşitli semboller arasından matematikle ilgili temsili / sembolü gösterir.', '1-10 arasındaki miktarları nesne / çizim / rakam gibi farklı temsillerle gösterir.', 'Temel geometrik şekilleri farklı materyallerle oluşturur.', 'Tek özelliğe dayalı verileri grafik kullanarak sembolleştirir.']),
    '60-72':Object.freeze(['Temel geometrik şekilleri isimlendirir.', 'Günün zamanına ilişkin özellikleri söyler.', 'Çeşitli semboller arasından matematikle ilgili temsili / sembolü gösterir.', '1-10 arasındaki miktarları nesne / çizim / rakam gibi farklı temsillerle gösterir.', 'Temel geometrik şekilleri farklı materyallerle oluşturur.', 'Tanıdık çevreye ilişkin basit krokiyi kullanır.', 'Tek özelliğe dayalı verileri grafik kullanarak sembolleştirir.']), }) }),
  Object.freeze({ code:'MAB.10', skill:'MAB3', title:'Matematikle ilgili temsilleri değerlendirebilme', yas:Object.freeze({
    '36-48':Object.freeze(['Matematikle ilgili temsiller / semboller arasından benzer olanları gösterir.', 'Basit geometrik şekillerin özelliklerini söyler.']),
    '48-60':Object.freeze(['Geometrik şekilleri kenar / köşe, sayı ve özelliklerine göre isimlendirir.', 'Matematikle ilgili temsillerin / sembollerin benzerliklerini söyler.']),
    '60-72':Object.freeze(['Geometrik şekilleri kenar / köşe, sayı ve özelliklerine göre isimlendirir.', 'Matematikle ilgili temsillerin / sembollerin benzerlik / farklılıklarını söyler.']), }) }),
  Object.freeze({ code:'MAB.11', skill:'MAB4', title:'Veriyle çalışabilme', yas:Object.freeze({
    '48-60':Object.freeze(['Yetişkin rehberliğinde veri toplar.', 'Elde edilen verinin kaynağını söyler.', 'Verileri benzer özelliklerine göre sınıflandırır.']),
    '60-72':Object.freeze(['Veri toplamak için plan yapar.', 'Veri toplar.', 'Elde edilen verinin kaynağını söyler.', 'Verileri benzer özelliklerine göre sınıflandırır.']), }) }),
  Object.freeze({ code:'MAB.12', skill:'MAB4', title:'Bulguya ulaşabilme', yas:Object.freeze({
    '48-60':Object.freeze(['Sınıflandırılmış verileri göstermek için yetişkin rehberliğinde grafik / tablo / çizim gibi uygun bir yol seçer.', 'Ulaştığı sonuçları çeşitli yollarla ifade eder.']),
    '60-72':Object.freeze(['Sınıflandırılmış verileri göstermek için grafik / tablo / çizim gibi uygun bir yol seçer.', 'Ulaştığı sonuçları çeşitli yollarla ifade eder.']), }) }),
  Object.freeze({ code:'MAB.13', skill:'MAB4', title:'Bulguyu yorumlayabilme', yas:Object.freeze({
    '60-72':Object.freeze(['Elde ettiği sonuçlara ilişkin basit çıkarımlarda bulunur.', 'Elde ettiği sonuçlara ilişkin soruları yanıtlar.']), }) }),
]);
