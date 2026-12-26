/* ABMATO — Öğretmenler için: haftalık aile mesajları ve aile atölyesi (yalnız site ve PDF).
   Mesajlar öğrenme çıktısı → etkinlik → oyun bağından kendiliğinden kurulur; elle yazılmaz. */
import { ACTIVITIES } from './js/data/activities.js';
import { OYUN } from './js/data/oyunlar.js';
import { AKSAM_SORULARI } from './js/data/aksam-sorulari.js';
import { activitiesForOutcome, veliDili, bagCoz } from './js/core/tymm.js';

const SITE = 'https://abmato.com';
const ACT = new Map(ACTIVITIES.map((a) => [a.id, a]));
const KOLAY = { easy: 0, medium: 1, hard: 2 };

/** Çıktı için özellikle hazırlanmış etkinlikler; sıralamadan önce gelir. */
const TERCIH = { 'MAT.1.3.2': 'u03', 'MAT.2.3.6': 'u11', 'MAT.4.1.6': 'u26', 'MAT.4.1.11': 'q10', 'MAT.4.1.12': 'u27', 'MAT.4.3.4': 'o11', 'MAT.4.3.7': 'u23' };

/** Bir sınıfın (ya da yaşın) çıktıları için mesajlar; aynı etkinlik olabildiğince yinelenmez. */
export function mesajlar(ciktilar, yas) {
  const say = new Map(), oyku = new Map(), n = (m, k) => m.get(k) || 0;
  return ciktilar.map((o) => {
    const a = activitiesForOutcome(o.code, yas).map((x) => ({ ana: x.ana, ...ACT.get(x.id) }))
      .sort((x, y) => ((y.id === TERCIH[o.code]) - (x.id === TERCIH[o.code])) || (n(say, x.id) - n(say, y.id)) || (y.ana - x.ana) || (KOLAY[x.difficulty] - KOLAY[y.difficulty]) || (x.dur - y.dur))[0];
    say.set(a.id, n(say, a.id) + 1);
    const q = AKSAM_SORULARI.filter((s) => s.s.some((x) => bagCoz(x[3]).some((b) => b.kod === o.code && (!yas || b.yas === yas))))
      .sort((x, y) => n(oyku, x.id) - n(oyku, y.id))[0];
    if (q) oyku.set(q.id, n(oyku, q.id) + 1);
    const metin = [
      `*${yas ? 'Bu hafta' : 'Bu hafta okulda'}:* ${veliDili(o.code, yas)}`, '',
      `🏠 *Evde ${a.dur} dakika: ${a.title}*`, a.desc, `${SITE}/etkinlikler/${a.id}`, '',
      `🎮 *Birlikte oyun: ${OYUN[o.code].ad}*`, `${SITE}/app/#oyun=${o.code}${yas ? '@' + yas : ''}`, '',
      ...(q ? [`🌙 *Akşam öyküsü: ${q.ad}*`, `${SITE}/aksam-sorulari#${q.id}`, ''] : []),
      'Bu bir ödev değil; hepsini yapmanız gerekmiyor, biri yeter. Yanlış bulursa düzeltmeden önce “Nasıl buldun?” diye sorun.',
    ].join('\n');
    return { kod: o.code, ad: veliDili(o.code, yas), etkinlik: a.id, metin };
  });
}

/** Hafta ortasında gönderilecek kısa hatırlatmalar */
export const HATIRLATMA = [
  'Bu akşam sofrayı çocuğunuz kursun. “Kaç tabak lazım? Nasıl bildin?” diye sorun. Bir soru yeter.',
  'Haftanın etkinliğine sıra gelmediyse sorun değil. Bu akşam 5 dakika ayırın; yarım kalsa da olur.',
  `Yatmadan önce üç dakikanız var mı? Kısa bir öykü seçin, bir soru sorun: ${SITE}/aksam-sorulari`,
  'Çocuğunuz yanlış mı buldu? Düzeltmeden önce “Nasıl buldun?” deyin, sonra birlikte bakın.',
  'Markette iki ürünü çocuğunuz karşılaştırsın: Hangisi daha ağır, hangisi daha ucuz? Nereden anladı?',
  `Bugün yorgunsanız yalnızca bir oyun oynayın: ${SITE}/app/`,
  'Çocuğunuza sorun: “Bu hafta yaptıklarımızdan hangisini arkadaşına öğretirdin?”',
  'Yolda şekil arayın: Beş dakikada kaç daire, kaç dikdörtgen bulursunuz?',
];

/* ── Aile atölyesi (40 dakika) ── */
export const ATOLYE = {
  amac: 'Aileler dört kısa etkinliği çocuklarıyla dener ve birini evde ne zaman yapacaklarına karar vererek çıkar.',
  hazirlik: [
    'Dört masa kurun. Her masaya bir masa kartı ve kartta yazan malzemeyi koyun.',
    'Masa kartlarını ve ev kartlarını yazdırın. Her aileye bir ev kartı düşsün.',
    'Kardeşler için bir köşe ayırın: kâğıt, boya kalemi, bloklar.',
    'Daveti bir hafta önce, hatırlatmayı bir gün önce gönderin. Çalışan aileler için akşam saatini düşünün.',
  ],
  akis: [
    ['0–5', 'Karşılama', '“Bugün matematik anlatmayacağız, çocuklarla oynayacağız” deyin. Kimseye matematiği sevip sevmediğini sormayın.'],
    ['5–10', 'Gösterim', 'Bir çocukla masalardan birini oynayın. Aileler üç şeye baksın: soruyorum, bekliyorum, dinliyorum. Çocuk yanlış bulursa “Nasıl buldun?” deyin.'],
    ['10–30', 'Dört masa', 'Aileler masalarda beşer dakika kalır. Siz dolaşın; ailenin yerine geçmeyin, gördüğünüz güzel bir soruyu yüksek sesle söyleyin.'],
    ['30–35', 'Gün seçme', 'Her aile bir etkinlik ve bir gün seçer, ev kartına yazar. İsteyen telefonuna hatırlatma ekler: uygulamada “Bu haftanız” → “Telefonunuz hatırlatsın”.'],
    ['35–40', 'Kapanış', 'İki aile seçtiği günü söylesin; istemeyen söylemez. Haftalık mesajların hangi gün geleceğini duyurun.'],
  ],
  dikkat: [
    'Hiçbir aileyi tahtaya kaldırmayın, soruyla sınamayın.',
    'Okuma yazması sınırlı olan ya da Türkçesi yeni gelişen aileye kartı okutmayın; etkinliği göstererek anlatın.',
    'Gelemeyen aileye ev kartını ve masa kartlarını çocukla gönderin.',
    'Çocukların düzeyini ailelerin önünde karşılaştırmayın.',
  ],
  davet: 'Değerli aileler,\n[gün ve saat] sınıfımızda çocuklarınızla birlikte 40 dakika matematik oyunu oynayacağız. Ders anlatmayacağız; hazırlık gerekmiyor, matematiği iyi bilmeniz de gerekmiyor. Kardeşler gelebilir. Evde kolayca yapabileceğiniz birkaç etkinlikle ayrılacaksınız.\nGelebilecekseniz bu mesaja “geliyoruz” yazmanız yeter.\n[Öğretmenin adı]',
  masalar: [
    ['Okul öncesi', ['k04', 'r04', 'r02', 'o09']],
    ['1–2. sınıf', ['g04', 'r08', 'o09', 's05']],
    ['3–4. sınıf', ['g10', 'o14', 'm02', 'q08']],
  ],
  son: 'Bir hafta sonra tek soru sorun: “Seçtiğiniz etkinliği yapabildiniz mi, yapamadıysanız ne engel oldu?” Engeller, sonraki mesajın konusudur.',
};
/** Konuyu hangi sırayla? — üç konu için sıra, örnek ve etkinlikler. Kaynaklarda okuma düzeyi de yazılır:
    tam = metnin ilgili bölümü, öz = yalnız özet, künye = yalnız künye doğrulandı. */
export const SIRA = {
  esit: {
    ad: 'Eşit işareti', sinif: '1.–4. sınıf',
    giris: 'Eşit işareti “sonuç geliyor” demek değildir; “iki yan aynı değerde” demektir. Bu yüzden toplamayla değil, işlemsiz bir eşitlikle başlayın.',
    adim: [
      ['İşlemsiz eşitlik', 'İki tabakta aynı sayıda eşya: “İki yan aynı mı?” Sonra 6 = 6 yazın.', ['e01']],
      ['Yeri değişen yazım', 'Toplamı başa yazın: 9 = 4 + 5. Sonra iki yana da işlem gelsin: 3 + 6 = 5 + 4.', ['e02', 'p07']],
      ['Aynı edenler bir arada', '7 + 3, 6 + 4 ve 5 + 5’i aynı öbekte toplayın. İkişer ikişer eşitlik kurun.', ['e03', 'e05', 'y09']],
      ['Hesaplamadan düşünme', '38 + 6 = 37 + ▢. Bir sayı 1 azaldıysa öbürüne ne olmalı?', ['e04', 'v05']],
      ['Yanlış yazımı onarma', '5 + 6 = 11 − 2 = 9 yazımını doğru yazımın yanına koyun. İki yanı ayrı ayrı okutun.', ['e06']],
      ['Günlük yaşamdan eşitlik', '3 × 40 = 2 × 60 ne anlatıyor? Çocuk cümleyle söylesin.', ['e07', 'u28']],
    ],
    dikkat: ['8 + 5 = ▢ gibi sorularla başlamayın; “eşittirden sonra cevap gelir” kalıbını güçlendirebilir.', 'Eşitlikleri zincir gibi yazmayın. Her adım yeni satıra.', 'Terazi resmi yardımcı olabilir, ama tek başına yeterli olduğunu gösteren açık bir bulgu yok.'],
    kaynak: [
      ['Davenport, J. L., Kao, Y. S., Johannes, K. N., Hornburg, C. B. ve McNeil, N. M. (2023). Improving children’s understanding of mathematical equivalence: An efficacy study. Journal of Research on Educational Effectiveness.', '10.1080/19345747.2022.2144787', 'öz', '132 ikinci sınıf öğretmeniyle yapıldı. İşlemden önce eşit işaretini tanıtan program daha iyi sonuç verdi. Hangi öğenin ne kadar katkı verdiği ayrılamıyor.'],
      ['McNeil, N. M. (2008). Limitations to teaching children 2 + 2 = 4: Typical arithmetic problems can hinder learning of mathematical equivalence. Child Development, 79(5).', '10.1111/j.1467-8624.2008.01203.x', 'öz', '80 çocuk. Derse alışıldık toplamalar girince eşitlik soruları daha kötü çözüldü.'],
      ['McNeil, N. M. ve ark. (2011). Benefits of practicing 4 = 2 + 2: Nontraditional problem formats facilitate children’s understanding of mathematical equivalence. Child Development, 82(5).', '10.1111/j.1467-8624.2011.01622.x', 'öz', '90 çocuk. 17 = 9 + 8 gibi yazımla çalışanlar eşitliği daha iyi anladı.'],
      ['Sherman, J. ve Bisanz, J. (2009). Equivalence in symbolic and nonsymbolic contexts: Benefits of solving problems with manipulatives. Journal of Educational Psychology, 101(1).', '10.1037/a0013156', 'öz', 'İki küçük çalışma. İkinci sınıflar nesneyle daha iyi çözdü; önce nesne, sonra yazı işe yaradı.'],
      ['Otten, M., Van den Heuvel-Panhuizen, M. ve Veldhuis, M. (2019). The balance model for teaching linear equations: A systematic literature review. International Journal of STEM Education, 6.', '10.1186/s40594-019-0183-2', 'öz', '34 makalelik derleme. Terazi modelinin her zaman üstün olduğunu gösteren bir örüntü bulunmadı.'],
      ['Yaman, H., Toluk, Z. ve Olkun, S. (2003). İlköğretim öğrencileri eşit işaretini nasıl algılamaktadırlar? Hacettepe Üniversitesi Eğitim Fakültesi Dergisi, 24, 142–151.', '', 'tam', 'Türkiye’de 10 öğrenciyle görüşme. Eşit işaretini “işlem yap” diye okuyanlar ve zincir yazanlar vardı. Örneklem çok küçük.'],
    ],
  },
  olcme: {
    ad: 'Okul öncesinde ölçme', sinif: '3–6 yaş',
    giris: 'Cetvelden önce karşılaştırma gelir. Her seferinde tek özelliğe bakın ve adını söyleyin: boy, ağırlık, içine alan miktar, kapladığı yer ya da süre.',
    adim: [
      ['Fark et, adını söyle (3–4 yaş)', 'Uzun–kısa, ağır–hafif, dolu–boş, büyük–küçük örtü, önce–sonra. Fark çok belirgin olsun.', ['e08', 'e10', 'e12', 'y18']],
      ['Yan yana karşılaştır (4–5 yaş)', 'Uçları aynı çizgiye koyar, iki elinde tartar, bir kaptan öbürüne boşaltır, üst üste serer.', ['e08', 'e10', 'e11', 'e12', 'e13', 'y34']],
      ['Bir aracıyla karşılaştır (5–6 yaş)', 'Yan yana gelemeyen iki şeyi ip, şerit ya da aynı bardakla karşılaştırır.', ['e09', 'e11']],
      ['Aynı birimle say (6 yaş ve sonrası)', 'Aynı boy parçaları boşluk bırakmadan, üst üste bindirmeden dizer ve sayar.', ['a03', 'y33', 'e12']],
    ],
    dikkat: ['3–4 yaşta santimetre, cetvel ve “kaç dakika sürdü?” sorusu kullanmayın.', '“Büyük olan ağırdır” izlenimi vermeyin; büyük ama hafif bir şey de gösterin.', 'Yaşlar yaklaşıktır. Çocuğun bulunduğu yerin bir sonrasını deneyin, basamak atlamayın.', 'Su ve küçük parça olan işlerde çocuğun yanından ayrılmayın.'],
    kaynak: [
      ['Sarama, J., Clements, D. H. ve ark. (2021). Testing a theoretical assumption of a learning-trajectories approach in teaching length measurement to kindergartners. AERA Open, 7.', '10.1177/23328584211026657', 'öz', '189 anaokulu çocuğu. Uzunluk etkinlikleri gelişim sırasıyla verilince, ters sırayla verilmesinden daha çok öğrenildi. Yalnız uzunluk için.'],
      ['Szilágyi, J., Clements, D. H. ve Sarama, J. (2013). Young children’s understandings of length measurement: Evaluating a learning trajectory. Journal for Research in Mathematics Education, 44(3).', '10.5951/jresematheduc.44.3.0581', 'öz', 'Uzunluk basamakları genel olarak doğrulandı.'],
      ['Wang, Z., Meltzoff, A. N. ve Williamson, R. A. (2015). Social learning promotes understanding of the physical world: Preschool children’s imitation of weight sorting. Journal of Experimental Child Psychology.', '10.1016/j.jecp.2015.02.010', 'öz', '4 yaşındakiler yetişkini izleyerek ağırlığa göre ayırmayı öğrendi; 3 yaşındakiler öğrenemedi.'],
      ['Tillman, K. A. ve Barner, D. (2015). Learning the language of time: Children’s acquisition of duration words. Cognitive Psychology.', '10.1016/j.cogpsych.2015.03.001', 'öz', 'Küçük çocuklar “saat dakikadan uzun” diyebilir ama gerçek süreyi bilmez.'],
    ],
    sinir: 'Bu sıra yalnız uzunluk için sınandı. Ağırlık, sıvı, alan ve zaman sırası ABMATO’nun çıkarımıdır.',
  },
  problem: {
    ad: 'Hikâye problemi türleri', sinif: '1.–4. sınıf',
    giris: 'Aynı işlemle çözülen iki problem, sorulan yer değişince çok farklı zorlukta olur. Türleri çocuğa ezberletmeyin; soruları çeşitlendirmek için kullanın.',
    aile: [
      ['Çoğalma ve azalma', 'Bir miktar değişir. Sonuç, değişen ya da başlangıç sorulur.', [['Sonuç aranıyor', ['ek-son', 'az-son'], 'Torbada 5 ceviz vardı. 3 ceviz daha koyduk. Kaç oldu?'], ['Değişen aranıyor', ['ek-gel', 'az-git'], 'Torbada 5 ceviz vardı. Birkaç tane daha koyduk, 8 oldu. Kaç tane koyduk?'], ['Başlangıç aranıyor', ['ek-bas', 'az-bas'], 'Torbada ceviz vardı. 3 tane daha koyduk, 8 oldu. Başta kaç vardı?']]],
      ['Parça ve bütün', 'Kimse gelip gitmez; bir bütün iki parçadan oluşur.', [['Bütün aranıyor', ['but'], '5 tahta, 8 metal kaşık var. Hepsi kaç?'], ['Parça aranıyor', ['par'], '13 kaşık var. 5’i tahta, kalanı metal. Metal kaç?']]],
      ['Karşılaştırma', 'İki miktar yan yana durur. Aynı ilişkiyi iki yönden de söyletin.', [['Fark aranıyor', ['fark'], 'Ali 9, Ece 6 yaprak topladı. Ali kaç fazla topladı?'], ['Eşitleme', ['esit'], 'Ali 9, Ece 6 yaprak topladı. Ece kaç tane daha toplarsa eşit olur?'], ['Çok ya da az olan aranıyor', ['cok', 'az'], 'Ece 6 yaprak topladı. Ali, Ece’den 3 fazla topladı. Ali kaç topladı?'], ['Sözün ters düştüğü soru', ['ters'], 'Ali 9 yaprak topladı. Bu, Ece’ninkinden 3 fazla. Ece kaç topladı?']]],
      ['Eş gruplar', 'Toplam, bir gruptaki sayı ya da grup sayısı sorulur. Bölmenin iki anlamını da kurun.', [['Toplam aranıyor', ['grup'], '3 tabakta altışar zeytin var. Hepsi kaç?'], ['Paylaştırma', ['pay'], '18 zeytini 3 tabağa eşit koyduk. Bir tabakta kaç var?'], ['Gruplama', ['olc'], '18 zeytini üçer üçer koyduk. Kaç tabak doldu?'], ['Kalanlı', ['kalan'], '26 kişi, dört kişilik masalar. Kaç masa gerekir?']]],
      ['Kat', 'Biri öbürünün kaç katı? “3 fazlası” ile “3 katı”nı yan yana kurun.', [['Büyük olan aranıyor', ['kat'], 'Halı 4 karış. Koridor onun 3 katı. Koridor kaç karış?'], ['Küçük olan ya da kat sayısı aranıyor', ['katbir', 'katkac'], 'Koridor 12 karış. Bu, halının 3 katı. Halı kaç karış?']]],
    ],
    dikkat: ['“Fazla görünce topla” gibi anahtar sözcük kuralı vermeyin; ters düşen sorularda yanıltır.', 'Aynı sayılarla iki ayrı hikâye kurun. Sayı değil, ilişki konuşulsun.', 'Önce çizim ya da nesne, sonra işlem.'],
    kaynak: [
      ['Riley, M. S., Greeno, J. G. ve Heller, J. I. (1983). Development of children’s problem-solving ability in arithmetic. H. P. Ginsburg (Ed.), The Development of Mathematical Thinking. Academic Press.', 'ERIC ED252410', 'tam', 'Türlerin ve soru yerinin zorluğu nasıl değiştirdiğini gösteren tablolar. Veriler eski ve ABD’den.'],
      ['Carpenter, T. P., Hiebert, J. ve Moser, J. M. (1981). Problem structure and first-grade children’s initial solution processes for simple addition and subtraction problems. Journal for Research in Mathematics Education, 12(1), 27–39.', '10.2307/748656', 'öz', 'Problemin yapısı, çocuğun ilk çözüm yolunu etkiliyor.'],
      ['Carpenter, T. P. ve Moser, J. M. (1984). The acquisition of addition and subtraction concepts in grades one through three. Journal for Research in Mathematics Education, 15(3), 179–202.', '10.2307/748348', 'öz', '88 çocuk üç yıl izlendi. Çocuklar önce nesneyle canlandırıyor, sonra sayıyor.'],
      ['Nesher, P., Greeno, J. G. ve Riley, M. S. (1982). The development of semantic categories for addition and subtraction. Educational Studies in Mathematics, 13(4), 373–394.', '10.1007/bf00366618', 'öz', 'Türlerin gelişim sırası.'],
      ['Tarım, K. (2017). Problem solving levels of elementary school students on mathematical word problems and the distribution of these problems in textbooks. Çukurova Üniversitesi Eğitim Fakültesi Dergisi.', '10.14812/cuefd.306025', 'tam', '158 üçüncü sınıf öğrencisi ve altı ders kitabı. Başlangıcı aranan sorular ve karşılaştırmalar kitaplarda çok az, öğrenciler için daha zor. Kitaplar bugünkü programdan önce yazıldı.'],
      ['Powell, S. R., Namkung, J. M. ve Lin, X. (2022). An investigation of using keywords to solve word problems. The Elementary School Journal.', '10.1086/717888', 'öz', '747 sınav sorusu. Anahtar sözcük, tek adımlı soruların yarıdan azında doğru işlemi gösteriyor. İngilizce sorular.'],
      ['Greer, B. (1992). Multiplication and division as models of situations. D. A. Grouws (Ed.), Handbook of Research on Mathematics Teaching and Learning, 276–295.', '', 'künye', 'Çarpma ve bölmenin modellediği durumlar.'],
      ['Vergnaud, G. (1988). Multiplicative structures. J. Hiebert ve M. Behr (Ed.), Number Concepts and Operations in the Middle Grades.', '10.4324/9781003726777-9', 'künye', 'Çarpımsal yapılar.'],
    ],
    sinir: 'Türkçe adlar ve sınıflara dağılım ABMATO’nundur; MEB’in sınıflaması değildir.',
  },
};
export const masaEtkinlik = (id) => ACT.get(id);
