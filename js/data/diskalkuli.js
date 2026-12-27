/* ABMATO — Diskalkuli rehberi. Uygulama ekranı ile /diskalkuli sayfası bu dosyadan üretilir.
   Kural: sınanmamış bir liste puan vermez, “risk” demez. Her yaşta önce olağan olan yazılır.
   Bir madde listeye ancak o sınıfın programındaysa ya da daha alt sınıftansa girer (ör. ondalık gösterim ilkokul programında yok).
   Madde biçimi: [olağan], [not alın]; not maddeleri öğretmene giden cümleye olduğu gibi girer. */
export const NEDIR = 'Sayıları anlamada ve hesap yapmada süren, gelişimsel bir öğrenme güçlüğüdür. Tembellikle ya da zekâ düzeyiyle ilgisi yoktur. Her 100 kişiden yaklaşık 3–7’sinde görülür.';
export const DESTEK = 'Zorlanan her çocukta diskalkuli yoktur; ama zorlanan her çocuk destek alabilir. Destek için tanı beklenmez.';
export const UYARI = 'Bu sayfa tanı koymaz. Listeler sınanmış bir ölçek değildir.';
export const OLCU = 'Her çocuk yanılır. Önemli olan yanlışın ne kadar sık ve ne kadar uzun süredir görüldüğüdür.';

/** ageGroup → [ad, giriş, olağan, not alın] */
export const YAS = {
  preschool:['Okul öncesi', 'Bu yaşta sayılar yeni öğreniliyor. Acele etmeyin; birlikte sayın.',
    ['Sayarken bir sayıyı atlaması', 'Aynı nesneyi iki kez sayması', 'Toplarken parmağını kullanması', 'Rakamları ters yazması'],
    ['Okula başlayacak, ona kadar sayamıyor', 'Üç nesneyi her seferinde tek tek sayıyor, bir bakışta tanımıyor', 'Beş nesneyi sayıyor ama “Kaç tane?” sorusuna yanıt veremiyor', 'Üç bisküvi ile sekiz bisküviden çok olanı gösteremiyor']],
  grade_1:['1. sınıf', 'Parmakla ve nesneyle hesaplamak bu sınıfın yoludur.',
    ['Toplarken parmakla ya da nesneyle sayması', '12 ile 21’i zaman zaman karıştırması', 'Rakamları ara sıra ters yazması', 'Bir gün bildiğini ertesi gün unutması'],
    ['Yıl sonunda bile 5 + 1 için her seferinde 1’den sayıyor', 'Yazılı sayıya bakıp o kadar nesne ayıramıyor', '4 ile 9’dan hangisinin büyük olduğunu sık şaşırıyor', '20’ye kadar sayarken hep aynı yerde takılıyor', 'Matematik deyince sık ağlıyor ya da kaçıyor']],
  grade_2:['2. sınıf', 'Zor toplamalarda parmak kullanması olağandır.',
    ['Eldeli toplamada ve onluk bozarken yanılması', 'Zor toplamalarda parmağını kullanması', 'Saatte akrep ile yelkovanı karıştırması', 'Çarpmayı toplayarak bulması'],
    ['10’a kadar olan toplamaları hâlâ her seferinde baştan sayıyor', '34’te kaç onluk olduğunu nesneyle de gösteremiyor', '0–100 çizgisinde 50’nin aşağı yukarı yerini gösteremiyor', 'Kısa bir hikâyede topla mı çıkar mı, bulamıyor', 'Matematik deyince sık ağlıyor ya da kaçıyor']],
  grade_3:['3. sınıf', 'Çarpım tablosu yıl boyunca oturur; ezber yavaş ilerleyebilir.',
    ['7 × 8 gibi çarpımları uzun süre hatırlayamaması', 'Uzun işlemde bir adımı atlaması', '1/4’ü 1/2’den büyük sanması', 'Kalanlı bölmede şaşırması'],
    ['2’nin ve 5’in çarpımlarını da her seferinde sayarak buluyor', '325’teki 2’nin yirmi olduğunu söyleyemiyor', '20’ye kadar toplamaları hep parmakla yapıyor', 'Tek işlemli kısa hikâyede ne yapacağını bulamıyor', 'Ödevin başında sık ağlıyor ya da kaçıyor']],
  grade_4:['4. sınıf', 'İşlemler uzadıkça yanılmalar artar; bu tek başına bir işaret değildir.',
    ['Uzun çarpma ve bölmede yanılması', 'Birim çevirirken şaşırması', 'Kesirleri karşılaştırırken yanılması', 'İki adımlı problemde ikinci adımı unutması'],
    ['Çarpım tablosunun kolay bölümünü de sayarak buluyor', '3 405 ile 3 450’den büyük olanı seçemiyor', '48 + 35 için 713 bulunca yadırgamıyor', 'Tek işlemli kısa hikâyede ne yapacağını bulamıyor', 'Matematik sınavından önce sık karnı ağrıyor ya da ağlıyor']],
};
export const YAS_SIRA = Object.keys(YAS);

/** Benzer görünen başka durumlar: [ad, ne yapılır] */
export const NEDEN = [
  ['Okula ara verdiyse', 'Uzun hastalık, taşınma ya da öğretmen değişikliği konuları eksik bırakabilir. Öğretmenine sorun.'],
  ['Görme ve işitme', 'Son muayenesinin üstünden uzun zaman geçtiyse yeniden götürün.'],
  ['Soruyu anlamak', 'Hesabı yapıyor, soruyu anlamıyor olabilir. Soruyu kendi sözünüzle ya da evdeki dilinizde sorun.'],
  ['Kaygı', 'Evde yapıp sınavda yapamıyorsa bunu öğretmenine söyleyin.'],
  ['Okuma güçlüğü', 'Okurken de zorlanıyorsa söyleyin. İki güçlük birlikte görülebilir.'],
];

/** Dört alan: [ikon, ad, nasıl görünür, ne yapın, [[uygulama işlevi, düğme]]] */
export const ALAN = [
  ['🔢', 'Sayıyı ve miktarı anlama', 'Az nesneyi bir bakışta tanımakta, çok ile azı ayırmakta zorlanır.', 'Az nesneyle başlayın. “Hangisi çok?” diye sorun.', [['App._openMagnitude()', '⚖️ Hangisi Büyük?'], ['App._openStructSub()', '🎲 Bir Bakışta Kaç?']]],
  ['⚡', 'Kolay hesapları hatırlama', '4 + 3 gibi toplamaları her seferinde baştan sayar.', 'Ezberletmeyin; bildiği bir toplamdan yola çıkın.', [["App._hesapYolu('make10')", '🔟 10’a Tamamla'], ['App._openFact()', '🧩 Toplama Kartları']]],
  ['🧠', 'Adımları akılda tutma', 'Uzun işlemde ara sonucu ya da soruyu unutur.', 'Her adımı kâğıda yazsın. Bir seferde bir soru sorun.', [["App._hesapYolu('chunking')", '✍️ Adımları Yaz']]],
  ['📍', 'Sayıların yerini bulma', 'Sayı doğrusunda 50’yi 100’ün yanına koyar.', 'Yere bir çizgi çizin; üstünde yürüsün.', [["App.show('embodied')", '🚶 Yer Sayı Doğrusu'], ["App.show('sayidogrusu')", '📏 Sayı Doğrusu']]],
];

export const EVDE = [
  ['🫘', 'Önce nesne, sonra çizim', 'Fasulyeyle gösterin, birlikte çizin, en son sayıyı yazın.'],
  ['🖐️', 'Parmağını yasaklamayın', 'Parmakla saymak tek başına bir sorun değildir.'],
  ['⏳', 'Süre tutmayın', 'Sorunun ardından sessizce bekleyin.'],
  ['📅', 'Kısa ve sık oynayın', 'Beş dakika yeter. Yorulunca bırakın.'],
  ['🤝', 'Aynı yoldan gidin', 'Öğretmenine hangi yolu kullandığını sorun; evde de onu kullanın.'],
  ['💬', 'Sözünüzü seçin', '“Bunda ne var?” yerine “Birlikte bakalım” deyin.'],
];
export const EVDE_SINIR = 'Evde oynamak destek olur; okuldaki bireysel eğitimin yerini tutmaz.';

export const KIME = [
  ['Öğretmeniyle konuşun', 'Gördüğünüzü bir örnekle anlatın. Okul rehber öğretmeni de görüşmeye katılabilir.'],
  ['RAM’e başvurun', 'Okulun yönlendirmesiyle ya da doğrudan veli olarak başvurulur. Ücretsizdir. Randevu yolunu ve belgeleri bağlı olduğunuz merkezden öğrenin.'],
  ['Değerlendirme yapılır', 'RAM’deki kurul testlere, okul bilgisine ve sizin anlattıklarınıza birlikte bakar. Tıbbi tanıyı hekim koyar.'],
  ['Destek planlanır', 'Karara göre okulda bireysel eğitim planı ve destek eğitimi düzenlenebilir. Siz bu sürecin üyesisiniz; karara itiraz edebilirsiniz.'],
];
export const RAM = 'RAM, Millî Eğitim Bakanlığına bağlı Rehberlik ve Araştırma Merkezidir. Başvuru zorunlu değildir.';

export const KANIT = [
  'Görülme oranı, parmakla saymanın tek başına belirti olmadığı ve yanlışın sıklığı ile sürmesinin önemli olduğu bilgisi, Almanya’da 20 meslek kuruluşunun hazırladığı klinik kılavuzdan (Haberstroh ve Schulte-Körne, 2019). Kılavuz, tanının tek bir teste dayanamayacağını da söyler.',
  'Okula başlamadan ona kadar sayma ve üç nesneyi bir bakışta tanıma soruları, bir derlemenin aile görüşmesi önerisinden (Kaufmann ve von Aster, 2012).',
  'Yaş listelerini, Maarif Modeli programındaki konulara bakarak ABMATO yazdı. Bu listeler ailelerle denenmedi.',
];
export const KAYNAK = [['Haberstroh ve Schulte-Körne, 2019', 'https://doi.org/10.3238/arztebl.2019.0107'], ['Kaufmann ve von Aster, 2012', 'https://doi.org/10.3238/arztebl.2012.0767']];

/** Seçilen maddelerden öğretmene not. Çocuğun adını içermez. */
export const dkNot = (g, S) => { const L = YAS[g][3].filter((_, i) => S.includes(i)); return L.length ? `Evde sık gördüklerimiz: ${L.map((x) => x[0].toLocaleLowerCase('tr') + x.slice(1)).join('; ')}. Sınıfta da görüyor musunuz?` : ''; };
export const dkKanit = () => `<details class="rhb-kanit"><summary>Neye dayanıyor?</summary>${KANIT.map((m) => `<p>${KAYNAK.reduce((t, [ad, u]) => t.replace(ad, `<a href="${u}" rel="noopener" target="_blank">${ad}</a>`), m)}</p>`).join('')}</details>`;
