/* Kitap listesi. Soru yazarken kural: kitapta olduğundan emin olmadığımız bir ayrıntı sorulmaz;
   sorular kapağa, ada ya da herhangi bir resimli kitaba uyar. mathQuestions/mathConcepts adları yönetici ekranıyla ortaktır. */
const OO = 'preschool', S1 = 'grade_1', S2 = 'grade_2', S3 = 'grade_3', S4 = 'grade_4', HEPSI = [OO, S1, S2, S3, S4];
const PDF = '📕 Ücretsiz PDF', KITAPCI = '📖 Kitabın sayfası', D = 'https://diskalkulidernegi.org/wp-content/uploads/', KAPAK = './icons/books/';

/** Hangi kitap olursa olsun sorulabilecekler. */
export const HER_KITAP = ['Bu sayfada en çok ne var? Önce tahmin et, sonra say.', 'En büyük hangisi? En küçük hangisi?', 'Tavşan nerede: önünde mi, arkasında mı, altında mı?', 'Önce ne oldu? Sonra ne oldu?', 'Bir sonraki sayfada ne olacak? Nereden anladın?'];

/** Kitap adının altındaki kısa satır: yazarı, ücretsizse bu bilgi. */
export const kitapAlt = (b) => [b.author, b.linkLabel === PDF && 'Ücretsiz PDF'].filter(Boolean).join(' · ');

export const KITAPLAR = [
  { id:'b01', emoji:'🐛', title:'Aç Tırtıl', author:'Eric Carle (çev. Fatih Erdoğan)', publisher:'Mavibulut Yayıncılık', isbn:'9789757549215', cover:KAPAK + 'b-ac-tirtil.jpg',
    link:'https://www.kitapyurdu.com/kitap/ac-tirtil/240673.html', linkLabel:KITAPCI, ageGroups:[OO, S1], mathConcepts:['Sayma', 'Bir fazlası', 'Haftanın günleri'],
    mathQuestions:['Pazartesi kaç tane yedi? Ya salı günü?', 'Her gün kaç tane daha çok yiyor?', 'Yarın kaç tane yer? Sayfayı çevirmeden tahmin et.'],
    tip:'Pazartesiden cumaya her gün bir tane daha çok yer. Meyveleri parmağıyla göstererek saysın.' },
  { id:'b02', emoji:'🐭', title:'Küçük Fare Bidi', author:'Feridun Oral', publisher:'Yapı Kredi Yayınları',
    link:'https://www.yapikrediyayinlari.com.tr/kucuk-fare-bidi.aspx', ageGroups:[OO, S1], mathConcepts:['Büyük ve küçük', 'Yer ve yön'],
    mathQuestions:['Bidi’den büyük neler görüyorsun? Ondan küçük bir şey var mı?', 'Bidi şimdi nerede: üstünde mi, yanında mı, arkasında mı?', 'Bir fare senin avucuna sığar mı?'],
    tip:'Küçük bir fareyle büyük bir dünya: karşılaştırma için uygun.' },
  { id:'b03', emoji:'🐉', title:'Pirinç Lapası ve Küçük Ejderha', author:'Feridun Oral', publisher:'Yapı Kredi Yayınları', isbn:'9789750853142', cover:KAPAK + 'b-pirinc-lapasi.jpg',
    link:'https://www.yapikrediyayinlari.com.tr/pirinc-lapasi-ve-kucuk-ejderha.aspx', ageGroups:[OO, S1, S2], mathConcepts:['Ölçme', 'Paylaşma'],
    mathQuestions:['Sen bir kâse lapayı kaç kaşıkta bitirirsin? Tahmin et.', 'Bir tencere lapayı dört kişi nasıl eşit paylaşır?', 'Ejderha mı çok yer, sen mi? Neden?'],
    tip:'Okuduktan sonra birlikte pilav ya da lapa pişirin; pirinci bardakla o ölçsün.' },
  { id:'b04', emoji:'📏', title:'Müge Her Şeyi Ölçüyor', author:'Linda W. Aber', publisher:'TÜBİTAK Yayınları', isbn:'9786053121855', cover:KAPAK + 'b-muge-olcuyor.jpg',
    link:'https://yayinlar.tubitak.gov.tr/cocuk-genclik-kitapligi/904-muge-her-seyi-olcuyor-matematik-her-yerde.html', ageGroups:[S1, S2, S3], mathConcepts:['Uzunluk ölçme', 'Tahmin'],
    mathQuestions:['Müge bunu neyle ölçtü? Sen neyle ölçerdin?', 'Odan kaç adım? Önce tahmin et, sonra adımla.', 'Senin karışınla benimki aynı sonucu verir mi?'],
    tip:'“Matematik Her Yerde” dizisinden. Yanınıza bir cetvel alın.' },
  { id:'b05', emoji:'🐘', title:'Uyurgezer Fil ile Büyükannem', author:'Behiç Ak', publisher:'Can Çocuk Yayınları', isbn:'9789750707612', cover:KAPAK + 'b-uyurgezer-fil.jpg',
    link:'https://cancocuk.com/', ageGroups:[S1, S2, S3], mathConcepts:['Sıralama', 'Sayıp yazma'],
    mathQuestions:['Bugün kaç sayfa okuduk? Kaç sayfa kaldı?', 'Bu bölümde önce ne oldu, sonra ne oldu?', 'Bir fil kaç çocuk kadar ağırdır? Tahmin et, sonra araştıralım.'],
    tip:'Uzun bir hikâye. Her akşam bir bölüm okuyun; okunan sayfaları bir çizelgeye işaretlesin.' },
  { id:'b06', emoji:'🌬️', title:'Rüzgârın Üzerindeki Şehir', author:'Behiç Ak', publisher:'Can Çocuk Yayınları', year:2016, cover:KAPAK + 'b-ruzgar-sehir.jpg',
    link:'https://cancocuk.com/kitap-detay/580', ageGroups:[S2, S3, S4], mathConcepts:['Uzaklık', 'Zaman'],
    mathQuestions:['Bizim evden okula kaç dakikada gidiliyor? Rüzgâr daha mı çabuk götürürdü?', 'Şehir ne kadar yüksekte olabilir: ağaç, bina, dağ kadar mı?', 'Haritada en uzak yer neresi? Neden öyle düşündün?'],
    tip:'Rüzgâr küçük bir kasabayı gökyüzüne savurur. Yanında bir harita ya da küre olsun.' },
  { id:'b07', emoji:'🛒', title:'Uçan Salı', author:'Müge İplikçi', publisher:'Günışığı Kitaplığı', isbn:'9789944717403', year:2010, cover:KAPAK + 'b-ucan-sali.jpg',
    link:'https://gunisigikitapligi.com/kitaplar/ucan-sali/', ageGroups:[S2, S3, S4], mathConcepts:['Para', 'Takvim'],
    mathQuestions:['Pazarda 100 liran olsa ne alırdın?', '60 liralık elma için 100 lira versen kaç lira geri alırsın?', 'Bu salıdan gelecek salıya kaç gün var?'],
    tip:'Eski Salı Pazarı’nda geçer. Pazara çıkmadan önce okuyun; parayı o saysın.' },

  { id:'b08', emoji:'💚', title:'Gelişimsel Diskalkuli: Ebeveyn Rehber Kitabı', author:'Yılmaz Mutlu ve Emir Feridun Çalışkan', publisher:'Açık erişim (AB destekli, Sivil Düşün Programı)', link:D + '2022/05/Ebeveyn-Rehber-Kitabi-.pdf', linkLabel:PDF, ageGroups:HEPSI,
    mathConcepts:['Diskalkuli', 'RAM süreci', 'Evde destek'], tip:'Diskalkuli nedir, RAM’a nasıl başvurulur, evde ne yapılır? ABMATO bu kitabın dijital uzantısıdır.', forParents:true },
  { id:'b09', emoji:'🎲', title:'Oyunlarla Matematik', author:'Yılmaz Mutlu ve İhsan Söylemez', publisher:'Vizetek (AB destekli açık erişim)', isbn:'9786057523792', cover:KAPAK + 'b-oyunlarla-mat.jpg', link:D + '2022/05/Oyunlarla-Matematik.pdf', linkLabel:PDF, ageGroups:[OO, S1, S2, S3],
    mathConcepts:['Sayı oyunları', 'Dört işlem'], tip:'Matematikte zorlanan çocuklar için 20 oyun.', forParents:true },
  { id:'b10', emoji:'✋', title:'Parmaklarla Matematik', author:'Yılmaz Mutlu ve Ali Fuad Yasul', publisher:'Açık erişim (AB destekli)', link:D + '2022/05/Parmaklarla-Matematik-Kitabi.pdf', linkLabel:PDF, ageGroups:[OO, S1, S2, S3],
    mathConcepts:['Parmakla sayma', 'PabSay'], tip:'Parmak boğumlarıyla saymayı (PabSay) adım adım anlatır. Parmakla sayma neden yasaklanmamalı, onu da açıklar.', forParents:true },
  { id:'b11', emoji:'💡', title:'Sınırsız Zihin: Sınırları Aşarak Öğren, Yönet ve Yaşa', author:'Jo Boaler (çev. Zeynep Nur Ayanoğlu)', publisher:'Koç Üniversitesi Yayınları (KÜY)', isbn:'9786057685445', year:2020, cover:KAPAK + 'b-sinirsiz-zihin.jpg', link:'https://press.ku.edu.tr/kitap/sinirsiz-zihin/', ageGroups:HEPSI,
    mathConcepts:['Öğrenmeye inanmak', 'Kaygı'], tip:'“Ben matematikten anlamam” diyen yetişkinler için. Beyinle ilgili bölümlerini yazarın görüşü olarak okuyun.', forParents:true },
  { id:'b12', emoji:'📐', title:'Konumuz: Matematik', author:'Jo Boaler', publisher:'Nika Yayınevi', isbn:'9786257653312', year:2021, cover:KAPAK + 'b-konumuz-matematik.jpg', link:'https://www.kitapyurdu.com/kitap/konumuz-matematik-/603666.html', linkLabel:KITAPCI, ageGroups:HEPSI,
    mathConcepts:['Düşünerek öğrenme', 'Çizerek anlatma'], tip:'Ezber yerine düşünmeye, çizmeye ve konuşmaya dayanan bir matematik anlatır.', forParents:true },
  { id:'b13', emoji:'📖', title:'Rakamların Ötesindeki Hikayeler: Diskalkuli ile Yaşayanlar', publisher:'Açık erişim (AB destekli)', link:D + '2022/05/Diskalkuli-ile-yasayanlar.pdf', linkLabel:PDF, ageGroups:HEPSI,
    mathConcepts:['Yaşanmış deneyimler'], tip:'Diskalkuliyle yaşayanlar kendi hikâyelerini anlatıyor.', forParents:true },
  { id:'b15', emoji:'🧩', title:'Diskalkulik Çocukların Yaşadıkları Sorunlar ve Çözüm Önerileri', publisher:'Açık erişim', link:D + '2022/05/DISKALKULIK-COCUKLARIN-YASADIKLARI-SORUNLAR-VE-COZUM-ONERILERI.pdf', linkLabel:PDF, ageGroups:HEPSI,
    mathConcepts:['Okul', 'Ev', 'Arkadaşlık'], tip:'Okulda, evde ve arkadaşlar arasında yaşanan zorluklar ve öneriler.', forParents:true },
  { id:'b14', emoji:'⚖️', title:'Sosyal Adalet Bağlamında Matematik Öğrenme Güçlüğü', year:2024, publisher:'Açık erişim', link:D + '2024/01/Sosyal-Adalet-Baglaminda-MOG.pdf', linkLabel:PDF, ageGroups:HEPSI,
    mathConcepts:['Haklar', 'Eşit destek'], tip:'Tanıya ve desteğe herkes eşit ulaşabiliyor mu? Bunu inceleyen bir rapor.', forParents:true },
  { id:'b16', emoji:'🔬', title:'Diskalkuli Çalışmaları - I', publisher:'Açık erişim', link:D + '2022/05/diskalkuli-calismalari-1.pdf', linkLabel:PDF, ageGroups:HEPSI,
    mathConcepts:['Araştırmalar'], tip:'Türkiye’deki diskalkuli araştırmalarından bir derleme. Daha çok eğitimciler için.', forParents:true },
];
