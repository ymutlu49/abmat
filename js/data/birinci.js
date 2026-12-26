/* ABMATO — 1. sınıfa başlarken: sekiz küçük oyun, yılın sırası, ilk haftalar.
   Uygulama (BirinciView), site (/birinci-sinifa-baslarken) ve tek yapraklık PDF aynı veriyi kullanır.
   Oyunlar 1. sınıf programındaki “Temel Kabuller”den çıkarıldı: okul neyi bildiğini varsayıyor?
   Tema sırası ve ders saatleri programdan gelir; ev önerileri ve cümleler ABMATO’nundur.
   Bu bir sınav ya da okul olgunluğu ölçeği değildir; puan üretmez. Denetim: scripts/birinci-denetimi.mjs */
import { unitsByGrade } from '../core/tymm.js';

/** o: seçime göre oyun (h: henüz değil, y: yardımla, k: kolay geldi) · e: evde etkinlik · u: 1. sınıftaki tema */
export const BAK = [
  { id:'yon', u:1, ikon:'🧸', ad:'Ayıcık nerede?', konu:'yön ve yer sözleri', yap:'Bir oyuncak verin. “Sandalyenin altına koy. Şimdi arkasına. Şimdi iki yastığın arasına.”',
    bak:'Altında, arkasında, arasında sözlerini ayırıyor mu?', k:'Siz tarif edin, o yürüsün: “İki adım ileri, sağa dön.”', h:'Gün içinde siz söyleyin: “Terliğin yatağın altında.”', o:{ h:['MAB.3', '48-60'], y:['MAB.3', '60-72'], k:['MAT.1.3.1'] }, e:'s04' },
  { id:'es', u:1, ikon:'🧦', ad:'Eşini bul', konu:'aynı ve benzer', yap:'Çorapları karıştırın. Birini seçin: “Bunun aynısını bulur musun?”',
    bak:'Aynı olanı, yalnız benzeyenden ayırıyor mu?', k:'“Aynı olduğunu nereden anladın?” diye sorun.', h:'Üç çift çorapla başlayın. Renkleri birbirinden çok farklı olsun.', o:{ h:['MAB.4', '36-48'], y:['MAB.4', '60-72'], k:['MAT.1.3.2'] }, e:'a02' },
  { id:'say', u:2, ikon:'🥄', ad:'Kaç kaşık var?', konu:'nesne sayma', yap:'Masaya 10 kaşık koyun, birlikte saymasını isteyin. Sonra sorun: “Kaç kaşık varmış?”',
    bak:'Her kaşığa bir sayı söylüyor mu? Son sayıyı yanıt olarak veriyor mu?', k:'Kaşıkları iki yığına ayırın: “Hangisinde daha çok var?”', h:'5 kaşıkla oynayın. Saydığı kaşığı kenara çeksin.', o:{ h:['MAB.1', '48-60'], y:['MAB.1', '60-72'], k:['MAT.1.1.4'] }, e:'a01' },
  { id:'bakis', u:2, ikon:'✋', ad:'Bir bakışta kaç?', konu:'bir bakışta görme', yap:'Elinizi arkanıza saklayın. 3 parmak gösterip hemen kapatın: “Kaç gördün?”',
    bak:'5’e kadar, saymadan söylüyor mu?', k:'İki elinizi kullanın: 5 ile 2. “Nasıl gördün?”', h:'1, 2 ve 3 parmakla oynayın. Biraz daha uzun gösterin.', o:{ h:['MAB.1', '48-60'], y:['MAB.1', '60-72'], k:['MAT.1.1.2'] }, e:'v43' },
  { id:'rakam', u:2, ikon:'🔢', ad:'Rakam avı', konu:'rakam ve miktar', yap:'Evde 10’a kadar rakam arayın: kapı, saat, kumanda. “Bu kaç? O kadar parmak göster.”',
    bak:'Rakamı tanıyor mu? Kaç tane demek olduğunu gösterebiliyor mu?', k:'20’ye kadar olan sayıları arayın. Yazmak isterse yazsın.', h:'1, 2 ve 3 ile başlayın. Rakamın yanına o kadar nokta çizin.', o:{ h:['MAB.9', '48-60'], y:['MAB.9', '60-72'], k:['MAT.1.1.1'] }, e:'r07' },
  { id:'uzun', u:3, ikon:'📏', ad:'Hangisi uzun, hangisi ağır?', konu:'uzunluk ve ağırlık', yap:'Kaşıkla kalemi verin: “Hangisi uzun? Nasıl anlarız?” Sonra iki torba verin: “Hangisi ağır?”',
    bak:'Uzun, kısa, ağır, hafif sözlerini kullanıyor mu?', k:'“Masa kaç karış?” diye sorun. Önce tahmin etsin, sonra ölçsün.', h:'Kaşıkla kalemi yan yana koyun. Uçlarını birlikte hizalayın.', o:{ h:['MAB.4', '48-60'], y:['MAB.4', '60-72'], k:['MAT.1.1.8'] }, e:'a03' },
  { id:'artma', u:4, ikon:'🍪', ad:'Geldi, gitti', konu:'artma ve azalma', yap:'Tabağa 4 bisküvi koyun, 1 tane ekleyin. “Arttı mı, azaldı mı? Şimdi kaç?” Sonra birini yesin.',
    bak:'Arttığını, azaldığını görüyor mu? Sayarak bulması yeter.', k:'Hikâyeyi o kursun, bisküvileri siz oynatın. İşaret öğretmeyin, okul öğretecek.', h:'2 bisküviyle oynayın. “Çok oldu, az oldu” demesi yeter.', o:{ h:['MAB.5', '48-60'], y:['MAB.5', '60-72'], k:['MAB.6', '60-72'] }, e:'r02' },
  { id:'sekil', u:6, ikon:'🔺', ad:'Şekil avı', konu:'şekiller', yap:'Bir tabakla bir kitap gösterin. “Evde bu tabağa benzeyen ne var? Bu kitaba benzeyen?”',
    bak:'Benzeyeni buluyor mu? Şeklin adını bilmesi şart değil.', k:'“Kaç köşesi var? Kaç kenarı var?” diye sorun.', h:'Parmağıyla kenarını dolaşsın: “Köşeye geldin mi?”', o:{ h:['MAB.9', '48-60'], y:['MAB.10', '60-72'], k:['MAT.1.3.3'] }, e:'k09' },
];
/** [anahtar, tam ad, düğmedeki kısa ad] */
export const SECIM = [['k', 'Kolay geldi', 'Kolay'], ['y', 'Yardımla yaptı', 'Yardımla'], ['h', 'Henüz değil', 'Henüz']];
export const YARDIMLA = 'Güzel, yolda. İki üç gün sonra yeniden oynayın.';

/** Programdaki tema sırası; hafta sayısı ders saatinden hesaplanır (haftada 5 saat) */
export const YIL = [
  ['Yön ve eşlik', 'İleri, geri, sağ, sol. İki nesne eş mi?', 'Eve giden yolu o tarif etsin.'],
  ['Sayılar', '20’ye kadar okuma, yazma, karşılaştırma. 100’e kadar sayma.', 'Merdivenleri, meyveleri, durakları sayın.'],
  ['Ölçme', 'Karışla, adımla, kaşıkla ölçme. Ağır ve hafif.', '“Masa kaç karış?” Önce tahmin edin.'],
  ['Toplama ve çıkarma', '20’ye kadar. Önce nesneyle, sonra işaretle.', '“Üç elma vardı, iki daha aldık. Kaç oldu?”'],
  ['Paralar', 'Madenî ve kâğıt paraları tanıma.', 'Markette paralara birlikte bakın.'],
  ['Şekiller', 'Şekillerin adı, köşesi ve kenarı.', 'Yolda şekil avı yapın.'],
  ['Küçük araştırma', 'Soru sorma, sayma, çetele tutma.', '“En çok hangi meyveyi seviyoruz?” Herkese sorsun.'],
].map(([ad, ne, evde], i) => ({ ad, ne, evde, hafta:Math.round(unitsByGrade(1)[i].saat / 5) }));

export const GIRIS = 'Çocuğunuzun toplama bilmesi gerekmez. Okul bunu öğretecek. Siz oynayın, konuşun, birlikte sayın.';
export const BEKLEME = [
  ['Toplama işlemi yazmasını', 'Toplama, yılın ortasında gelir.'],
  ['100’e kadar saymasını', '1. sınıfta öğrenir.'],
  ['Rakamları düzgün yazmasını', 'Yazmayı okulda öğrenir. Bu yaşta 3’ü ya da 7’yi ters yazmak sık görülür.'],
  ['Parmaksız hesap yapmasını', 'Parmak iyi bir araçtır, programda da yeri var. Bıraktırmak için acele etmeyin.'],
];
export const OYNA = 'Hepsini aynı gün oynamayın. Günde bir iki oyun yeter. Bu bir sınav değildir; “henüz değil” demek, sorun var demek değildir.';
export const YIL_NOT = 'Okul sayıyla değil, yönle başlar. Haftalar yaklaşıktır; okulunuza göre kayabilir.';
export const ILK = {
  sor:['Bugün neyi saydınız?', 'Bana hangi oyunu öğretirsin?', 'Nerede zorlandın? Kim yardım etti?'],
  soz:[
    ['Okula git de görürsün.', 'Takılırsan öğretmenine sorabilirsin.'],
    ['Artık büyüdün, parmakla sayma.', 'Parmakların sana yardım etsin.'],
    ['Arkadaşın çoktan biliyor.', 'Dün 5’e kadar saydın, bugün 8’e.'],
    ['Bu 3 ters, sil.', '3’ün yüzü hangi yana bakıyor? Birlikte bakalım.'],
  ],
  ogretmen:['Rakamları nasıl yazdırıyorsunuz? Evde de öyle yazalım.', 'Bu ay evde hangi oyun işe yarar?', 'Zorlandığı yeri size nasıl iletelim?'],
  uyum:'Kayıt, ilk gün ve uyum haftası için okulunuza sorun. Uyum haftasında aileler için de program olur.',
};
export const DURUM = [
  ['Okul öncesine gitmediyse', 'Aynı oyunları daha az nesneyle oynayın. Durumu öğretmenine söyleyin.'],
  ['Evde başka bir dil konuşuyorsanız', 'Oyunu o dilde oynayın. Sayı adlarını iki dilde de söyleyin.'],
  ['Okul açıldı, hâlâ çok zorlanıyorsa', 'Gördüğünüzü bir örnekle öğretmenine anlatın. ABMATO tanı koymaz.'],
];
export const NOT = 'Merhaba. Evde sayma ve yön oyunları oynuyoruz. Rakamları sınıfta nasıl yazdırıyorsunuz? Evde hangi oyunu sürdürelim?';
export const KANIT = [
  'Sıra, saatler ve okulun çocuktan ne beklediği, Maarif Modeli 1. sınıf matematik programından. Oyunları ve cümleleri ABMATO yazdı; MEB onayı değildir. Bu sayfanın etkisi ayrıca denenmedi.',
  'Parmak: Fransa’da, parmakla saymayan 5–6 yaşındaki çocuklara altı kısa ders verildi. Küçük toplamalarda doğru yanıt %37’den %77’ye çıktı; ders almayanlarda %40’tan %48’e. Yaklaşık dört çocuktan biri parmak kullanmaya geçmedi ve onlarda artış görülmedi (Poletti ve ark., 2025).',
  '192 çocuğu 4,5 yaşından 7,5 yaşına kadar izleyen bir çalışmada, 6,5 yaşında parmak kullanmayanların çoğu daha önce kullanmıştı. Bu çocuklar toplamada daha başarılıydı (Krenger ve Thevenot, 2026).',
  'Ters rakam: 5–6 yaşındaki 367 çocukla yapılan bir çalışmada en çok 1, 2, 3, 7 ve 9 ters yazıldı (Fischer, 2013).',
];
export const KAYNAK = [['Poletti ve ark., 2025', 'https://doi.org/10.1111/cdev.14146'], ['Krenger ve Thevenot, 2026', 'https://doi.org/10.1037/dev0002099'], ['Fischer, 2013', 'https://doi.org/10.1016/j.jecp.2013.02.003']];

/** Ana sayfada ne zaman görünür: 60–72 aylıkta hep, öbür okul öncesinde nisan–eylül, 1. sınıfta ağustos–ekim */
export const birinciMi = (c, d = new Date()) => {
  const ay = d.getMonth() + 1;
  if(c?.ageGroup === 'grade_1') return ay >= 8 && ay <= 10;
  return c?.ageGroup === 'preschool' && (c.programYas === '60-72' || (c.programYas !== '36-48' && ay >= 4 && ay <= 9));
};
/** Seçimlere göre başlanacak en çok iki oyun: önce “henüz”, sonra “yardımla”. Hepsi kolaysa okulun ilk iki konusu. */
export function birinciOneri(D){
  const L = ['h', 'y'].flatMap((d) => BAK.filter((x) => D[x.id] === d).map((x) => [x, d]));
  const S = L.length ? L : BAK.every((x) => D[x.id] === 'k') ? BAK.slice(0, 2).map((x) => [x, 'k']) : [];
  return S.filter(([x, d], i) => S.findIndex(([y, e]) => y.o[e].join() === x.o[d].join()) === i).slice(0, 2).map(([x, d]) => ({ x, d, oyun:x.o[d] }));
}
/** Seçimlerden öğretmene not; seçim yoksa hazır not. Çocuğun adını içermez. */
export function birinciNot(D){
  const ad = (...d) => BAK.filter((x) => d.includes(D[x.id])).map((x) => x.konu).join(', '), k = ad('k'), z = ad('y', 'h');
  return k || z ? `Merhaba. Evde kısa oyunlar oynadık.${k ? ` Kolay gelenler: ${k}.` : ''}${z ? ` Biraz yardım gerekenler: ${z}.` : ''} Evde hangi oyunu sürdürelim?` : NOT;
}

const li = (L) => L.map((x) => `<li>${x}</li>`).join('');
/** Oyunların ardından gelen bölümler. h: başlık düzeyi, not: öğretmene not kutusu */
export const birinciUst = (h) => `<${h}>Bunları beklemeyin</${h}><ul>${BEKLEME.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join('')}</ul>`;
export const birinciAlt = (h, not) => `<${h} id="yil">Yıl nasıl ilerliyor?</${h}><p>${YIL_NOT}</p>
  <ol class="rhb-basamak">${YIL.map((x) => `<li><b>${x.ad} <em>yaklaşık ${x.hafta} hafta</em></b><span>${x.ne}</span><span class="rhb-de"><b>Evde:</b> ${x.evde}</span></li>`).join('')}</ol>
  <${h} id="ilk-haftalar">İlk haftalar</${h}><p>${ILK.uyum}</p>
  <p><b>Okuldan gelince sorun:</b></p><ul>${li(ILK.sor.map((x) => `“${x}”`))}</ul>
  <p><b>Yerine ne deseniz?</b></p>${ILK.soz.map(([a, b]) => `<div class="rhb-kutu"><p class="rhb-deme"><span class="rhb-gizli">Demeyin: </span>“${a}”</p><p class="rhb-de"><span class="rhb-gizli">Deyin: </span>“${b}”</p></div>`).join('')}
  <p><b>Öğretmenine sorun:</b></p><ul>${li(ILK.ogretmen.map((x) => `“${x}”`))}</ul>${not}
  <${h}>Durumunuz farklıysa</${h}><ul>${DURUM.map(([a, b]) => `<li><b>${a}:</b> ${b}</li>`).join('')}</ul>
  <details class="rhb-kanit"><summary>Neye dayanıyor?</summary>${KANIT.map((m) => `<p>${KAYNAK.reduce((t, [ad, u]) => t.replace(ad, `<a href="${u}" rel="noopener" target="_blank">${ad}</a>`), m)}</p>`).join('')}</details>`;
