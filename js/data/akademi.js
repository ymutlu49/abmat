/* ABMATO — Akademi okumaları ve aile öyküleri. Uygulama (App.js) ve site (generate-content.mjs) aynı veriyi kullanır.
   Her okuma bir dakikada biter ve bir işle kapanır: bilgi vermek tek başına evdeki matematiği değiştirmiyor (Mues ve ark., 2025).
     bolum  : BOLUM içindeki sıra
     text   : giriş, en çok üç kısa cümle
     madde  : [başlık, açıklama]
     dene   : yapılacak tek iş
     ac     : [düğme yazısı, uygulamadaki ekran (rehber:odev gibi alt bölümlü olabilir), sitedeki adres]
     kaynak : [künye, DOI, okurun bilmesi gereken sınır]   (DOI yoksa boş)
     isSpecial: kendi ekranı olan bölüm; okuma metni yoktur */
export const AKADEMI_BOLUM = ['Buradan başlayın', 'Evde matematik', 'Okulla birlikte', 'Sayılarla zorlanan çocuk için'];

export const AKADEMI = [
  { id:'lm1', bolum:0, emoji:'💡', title:'Evde matematik nasıl olur?', sub:'Ders yapmadan',
    text:'Evde matematik ders demek değildir. Zaten yaptığınız bir iş sırasında sorduğunuz tek sorudur.',
    madde:[['Sofrada', '“Herkese birer kaşık yeter mi?”'], ['Yolda', '“Eve kaç durak kaldı?”'], ['Alışverişte', '“Hangisi daha ağır? Nasıl anlarız?”']],
    dene:'Bu akşam tek bir soru sorun ve yanıtı bekleyin. Bu kadarı yeter.',
    ac:['Şu an ne yapıyorsunuz?', 'an', '/gunun-ani'],
    kaynak:[['Daucourt ve ark., 2021', '10.1037/bul0000330', '64 çalışma birlikte incelendi. Evdeki matematik ile çocuğun başarısı arasında küçük, olumlu bir ilişki var. Bu, birinin öbürünü doğurduğunu göstermez.']] },
  { id:'lm3', bolum:0, emoji:'🌱', title:'Yanıtı değil, soruyu verin', sub:'Ne demeli, ne dememeli?',
    text:'Çocuk takılınca yanıtı söylemek kolaydır. Soru sormak, düşünmeyi ona bırakır.',
    madde:[['“12 eder” yerine', '“Nasıl başladın?”'], ['“Yanlış, sil” yerine', '“Bana anlatır mısın?”'], ['“Bak, böyle yapılır” yerine', '“Sence sıradaki adım ne?”']],
    dene:'Doğru yanıttan sonra da sorun: “Nasıl buldun?”',
    ac:['Ödevde takıldıysa', 'rehber:odev', '/takildiginizda#odev'],
    kaynak:[['Vasquez ve ark., 2016', '10.1007/s10648-015-9329-z', 'Çocuğun kendi yolunu seçmesine yer açan ebeveynlik ile okul başarısı arasında küçük, olumlu bir ilişki bulundu.']] },
  { id:'lm2', bolum:0, emoji:'❤️', title:'Matematikten çekiniyorsanız', kisa:'Kaygınız varsa', sub:'Çözümü bilmeniz gerekmez',
    text:'Matematikten çekinmek sizi kötü bir yardımcı yapmaz. Yanında oturup soru sormanız yeter.',
    madde:[['Şunu diyebilirsiniz', '“Ben de zorlanırdım. Gel, birlikte bakalım.”'], ['Şunu demeyin', '“Bizde matematik yok.”'], ['Gerilirseniz', 'Ara verin. Kaldığınız yeri işaretleyin, sonra dönün.']],
    dene:'Bir sonraki ödevde kalemi çocuğunuz tutsun. Siz yalnız sorun.',
    ac:['Nefes molası', 'breathing', ''],
    kaynak:[['Maloney ve ark., 2015', '10.1177/0956797615592630', 'Kaygısı yüksek ebeveynin sık ödev yardımı, çocuğun o yıl daha az ilerlemesiyle birlikte görüldü. Bu, birinin öbürüne yol açtığını göstermez.'], ['Poisall ve ark., 2026', '10.1111/desc.70261', '3018 çocukla yapılan yeni çalışma bu sonucu doğrulamadı.']] },
  { id:'lm-nefes', bolum:0, emoji:'🧘', title:'Nefes molası', sub:'Gerilince bir dakika durun', isSpecial:'breathing' },

  { id:'lm10', bolum:1, emoji:'💬', title:'Sayı Sohbeti', sub:'Mutfak, yol, market için hazır sorular', isSpecial:'mathtalk' },
  { id:'lm9', bolum:1, emoji:'📚', title:'Resimli kitapla matematik', sub:'Okurken sorabileceğiniz sorular', isSpecial:'books' },
  { id:'lm-skill', bolum:1, emoji:'🪜', title:'Beceri Köprüsü', sub:'Saymadan problem çözmeye 20 adım', isSpecial:'skill' },
  { id:'lm8', bolum:1, emoji:'🧭', title:'Şekil ve yön oyunları', sub:'Blok, yapboz, yol tarifi',
    text:'Bir şekli zihinde çevirmek de matematiktir. Yol tarif etmek de, parçaları birleştirmek de.',
    madde:[['Blokla', 'Siz bir yapı kurun, o aynısını yapsın.'], ['Yapbozla', '“Bu parçayı çevirirsen uyar mı?”'], ['Yolda', '“Şimdi sağa mı döneceğiz, sola mı?”']],
    dene:'Beş blokla ya da kutuyla bir yapı kurun. Çocuğunuz arkasından nasıl göründüğünü söylesin.',
    ac:['Şekil ve yön etkinlikleri', 'spatial', '/etkinlikler'],
    kaynak:[['Hawes ve ark., 2022', '10.1037/dev0001281', '29 çalışma birlikte incelendi. Bu tür çalışmalar matematiğe küçük bir katkı sağladı. Elle tutulan malzeme daha etkiliydi.'], ['Gunderson ve ark., 2012', '10.1037/a0027433', 'Beş yaşında şekilleri zihninde daha iyi çeviren çocuklar, altı yaşında sayıları sayı doğrusuna daha iyi yerleştirdi.']] },
  { id:'lm4', bolum:1, emoji:'🏠', title:'Evde ne bulunsun?', sub:'Fasulye, düğme, kâğıt yeter',
    text:'Ayrı bir köşe ya da pahalı araç gerekmez. Birkaç şey elinizin altında dursun.',
    madde:[['Bir kavanoz fasulye ya da düğme', 'Saymak, gruplamak, paylaşmak için. Küçük parçaları 3 yaşından küçüklerden uzak tutun.'], ['Bir zar', 'Toplama ve oyun için.'], ['Duvarda bir takvim', '“Kaç gün kaldı?” sorusu için.'], ['Ölçü bardağı', 'Tahmin edip ölçmek için.']],
    dene:'Bu akşam kavanozu birlikte doldurun. Önce tahmin edin: Kaç tane sığar?',
    ac:['Yazdır, kes, oyna', 'malzeme', '/malzemeler'],
    kaynak:[['Melhuish ve ark., 2008', '10.1111/j.1540-4560.2008.00550.x', 'Ailenin evde yaptıkları, çocuğun okula başlarkenki okuma ve sayı becerisiyle ilişkiliydi. Etki yıllar içinde azaldı ama sürdü.']] },
  { id:'lm6', bolum:1, emoji:'📱', title:'Telefonla matematik', sub:'Birlikte bakınca',
    text:'Telefon bir araçtır; konuşmanın yerini tutmaz. Yanında oturun ve sorun.',
    madde:[['Önce elle', 'Fasulye, kâğıt, oyuncak. Telefon sonra gelsin.'], ['Yan yana', 'Telefonu masaya yatırın, sırayla dokunun.'], ['Seçerken bakın', 'Reklam, satın alma ve süre baskısı olmasın.']],
    dene:'Bir oyunu birlikte oynayın. Bir kez sorun: “Nereden anladın?”',
    ac:['Sayı Yolu’nu birlikte oynayın', 'sayiyolu', ''],
    kaynak:[['Hiniker ve ark., 2018', '10.1145/3173574.3174233', '15 aile izlendi. Tabletle oynarken ebeveyn ile çocuk birbirine daha az karşılık verdi.']] },
  { id:'lm14', bolum:1, emoji:'🌟', title:'Aile öyküleri', sub:'Kurgusal örnekler', isSpecial:'stories' },

  { id:'lm-tymm', bolum:2, emoji:'🎓', title:'Okulda ne öğreniliyor?', sub:'Okul öncesi ve ilkokul programı', isSpecial:'tymm' },
  { id:'lm7', bolum:2, emoji:'🤝', title:'Öğretmenle nasıl konuşmalı?', kisa:'Öğretmenle görüşme', sub:'Bir soru, bir gözlem',
    text:'Uzun görüşme gerekmez. Bir soru sorun, gördüğünüz bir şeyi anlatın.',
    madde:[['Sorun', '“Bu ay hangi konudayız? Evde neyi konuşalım?”'], ['Anlatın', '“Toplarken parmağını kullanıyor ve doğru buluyor.” Gördüğünüzü söyleyin, yorum katmayın.'], ['İsteyin', '“İki hafta sonra yeniden konuşabilir miyiz?”']],
    dene:'Bu hafta gördüğünüz bir şeyi not edin. Tek cümle yeter.',
    ac:['Öğretmen notu', 'teacher', ''],
    kaynak:[['Sheldon ve Epstein, 2005', '10.3200/joer.98.4.196-207', 'Aileyi evde matematiğe katan okullarda yeterli düzeye ulaşan öğrenci oranı daha yüksekti. Bu, birinin öbürüne yol açtığını göstermez.']] },

  { id:'lm5', bolum:3, emoji:'🔍', title:'Diskalkuli rehberi', sub:'Nedir, nasıl görünür, evde ne yapılır?', isSpecial:'dyscalculia' },
  { id:'lm-belirti', bolum:3, emoji:'📋', title:'Gözlem listesi', sub:'Son aylarda gördüklerinizi işaretleyin', isSpecial:'screener' },
  { id:'lm-cra', bolum:3, emoji:'🧱', title:'Önce nesne, sonra çizim, sonra sayı', kisa:'Nesne, çizim, sayı', sub:'Yeni bir konuya nasıl başlanır?',
    text:'Yeni bir konu elle başlar, çizimle sürer, sayıyla biter.',
    madde:[['1. Nesne', '5 fasulyenin yanına 3 fasulye koyun. Birlikte sayın.'], ['2. Çizim', 'Kâğıda 5 yuvarlak, yanına 3 yuvarlak çizsin.'], ['3. Sayı', '5 + 3 = 8 yazsın. Fasulyeler masada dursun.'], ['Takılırsa', 'Bir önceki adıma dönün. Yeniden kurmak işini kolaylaştırır.']],
    dene:'Ödevdeki bir soruyu önce fasulyeyle kurun.',
    ac:['Matematik Masası', 'masa', '/app/#masa'],
    kaynak:[['Bouck ve ark., 2018', '10.1177/0741932517721712', 'Öğrenme güçlüğü olan öğrencilerde toplama, çıkarma ve çarpma için kanıta dayalı bir yol sayılıyor.'], ['Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı', '', '']] },
  { id:'lm-bellek', bolum:3, emoji:'🧠', title:'Adımları aklında tutamıyorsa', kisa:'Adımları unutuyorsa', sub:'Yazmak, bölmek, beklemek',
    text:'Bazı çocuklar soruyu bilir ama ortasında ne yaptığını unutur. Aklında tutacağı şeyi azaltın.',
    madde:[['Yazın', 'Ara sonucu kâğıda yazsın; aklında tutması gerekmesin.'], ['Bölün', '27 + 8 için: önce 27 + 3 = 30, sonra 30 + 5 = 35.'], ['Parmak serbest', 'Parmakla saymayı yasaklamayın.'], ['Bekleyin', '“Düşünmen için vaktin var” deyin.']],
    dene:'Bu akşamki işlemde ara sonucu kendisi yazsın.',
    ac:['Ödevde takıldıysa', 'rehber:odev', '/takildiginizda#odev'],
    kaynak:[['Geary ve ark., 2012', '10.1037/a0025398', '177 çocuk 1. sınıftan 5. sınıfa kadar izlendi. Matematikte yavaş ilerleyen çocuklarda çalışma belleği de etkenlerden biriydi.'], ['Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı', '', '']] },
  { id:'lm-tani', bolum:3, emoji:'🎯', title:'Kime başvurmalı?', sub:'Öğretmen, RAM, hekim',
    text:'Yardım, tanıyı beklemez. Zorlandığını görünce evde ve okulda desteğe başlayın.',
    madde:[['1. Öğretmenle konuşun', 'Gördüklerinizi örnekle anlatın.'], ['2. RAM’a başvurun', 'Rehberlik ve Araştırma Merkezi. Okul yönlendirir ya da kendiniz başvurursunuz. Ücretsizdir. Randevuyu ve belgeleri merkezden öğrenin.'], ['3. Sonucu öğrenin', 'RAM eğitim için değerlendirir. Tıbbi tanıyı hekim koyar.'], ['4. Planı birlikte yapın', 'Okulda destek eğitim odası ve bireyselleştirilmiş eğitim programı (BEP) düzenlenebilir.']],
    dene:'Önce gözlem listesini doldurun. Görüşmeye onunla gidin.',
    ac:['Diskalkuli rehberi', 'dyscalculia', '/diskalkuli'],
    kaynak:[['Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı', '', '']] },
];

/* Kurgusal; gerçek kişileri anlatmaz. Öykü bir başarı değil, bir konuşma gösterir. konus: [kim, söz] */
export const OYKULER = [
  { emoji:'👩‍🍳', yer:'Erzurum', yas:'4 yaş', label:'Kaşıklar yeter mi?', story:'Sofra kuruluyor. Altı kişiler, masada dört kaşık var.',
    konus:[['Anne', 'Altı kişiyiz. Kaç kaşık daha gerek?'], ['Çocuk', 'Bir… iki daha!'], ['Anne', 'Nereden anladın?'], ['Çocuk', 'Şurası ile şurası boş.']], lesson:'Soru, zaten yapılan bir işin içinden çıktı.' },
  { emoji:'👨‍🔧', yer:'Ankara', yas:'2. sınıf', label:'Fişteki 3 lira', story:'Fişte üç ürün var: 20, 15 ve 9 lira. Toplam 47 yazıyor.',
    konus:[['Baba', 'Toplam doğru mu sence?'], ['Çocuk', '20 ile 15, 35. 9 daha… 44.'], ['Baba', 'Fişte 47 yazıyor.'], ['Çocuk', 'O zaman 3 lira fazla!']], lesson:'Yanlışı baba söylemedi; bulmasını bekledi.' },
  { emoji:'👩‍🎓', yer:'İzmir', yas:'Üç kardeş', label:'Bir masa, üç iş', story:'Aynı masayı üçü de ölçüyor.',
    konus:[['Küçük', 'Masa ipten uzun!'], ['Ortanca', 'Yedi karış.'], ['Büyük', 'Cetvelle 105 santimetre. Karışın 15 santimetreymiş.']], lesson:'Aynı masada herkese kendi sorusu düştü.' },
  { emoji:'👨‍👩‍👧', yer:'Konya', yas:'1. sınıf', label:'Avucumda kaç tane?', story:'On fasulye var. Altısı masada, kalanı annenin avucunda.',
    konus:[['Anne', 'Elimde kaç tane var?'], ['Çocuk', 'Dört!'], ['Anne', 'Nasıl buldun?'], ['Çocuk', '6’dan sonra saydım: 7, 8, 9, 10.']], lesson:'Bir avuç fasulye, bir oyun.' },
  { emoji:'👩‍💼', yer:'İstanbul', yas:'3. sınıf', label:'Durakta', story:'Sabah, otobüs bekliyorlar. Otobüs 8.20’de gelecek.',
    konus:[['Anne', 'Saat kaç?'], ['Çocuk', '8.12.'], ['Anne', 'Kaç dakikamız var?'], ['Çocuk', 'Sekiz. Çünkü…']], lesson:'Otobüs geldi, yanıt yarım kaldı. Akşam oradan sürdürdüler.' },
  { emoji:'👴', yer:'Trabzon', yas:'5 yaş', label:'Fidan uzadı mı?', story:'Dede her hafta fidanın boyunca bir ip kesiyor.',
    konus:[['Dede', 'Geçen haftaki ip buraya kadardı. Bugün?'], ['Çocuk', 'Geçmiş!'], ['Dede', 'Ne kadar geçmiş?'], ['Çocuk', 'Bir parmak!']], lesson:'Dede “Ben matematik bilmem” derdi. Soruyu yine o sordu.' },
  { emoji:'👵', yer:'Diyarbakır', yas:'1. sınıf', label:'İki dilde sekiz', story:'Nine Kürtçe soruyor, çocuk iki dilde yanıtlıyor.',
    konus:[['Nine', 'Çend hêk hene? (Kaç yumurta var?)'], ['Çocuk', 'Heşt.'], ['Nine', 'Okulda nasıl söylüyorsunuz?'], ['Çocuk', 'Sekiz.']], lesson:'Evde hangi dili konuşuyorsanız matematiği o dilde konuşun.' },
  { emoji:'👨‍👩‍👦‍👦', yer:'Van', yas:'5 yaş ve 2. sınıf', label:'Odunlar kaç kez yeter?', story:'Kapının yanında 12 odun var. Sobaya her seferinde üç odun atılıyor.',
    konus:[['Baba', 'Kaç kez yeter?'], ['Küçük', 'Ben üçer üçer diziyorum.'], ['Büyük', 'Dört sıra oldu. Dört kez!']], lesson:'Biri dizdi, öbürü hesapladı.' },
];

const e = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* Okumanın gövdesi. dug: (ac) => düğme ya da bağlantı. Yönetim ekranında eklenen okumalarda yalnız text olabilir. */
export function okumaHtml(m, dug = () => ''){
  return `<div class="rhb-ic rhb-oku">${String(m.text || '').split(/\n+/).filter(Boolean).map((p) => `<p>${e(p)}</p>`).join('')}
    ${m.madde ? `<dl>${m.madde.map(([a, b]) => `<div><dt>${e(a)}</dt><dd>${e(b)}</dd></div>`).join('')}</dl>` : ''}
    ${m.dene ? `<div class="rhb-dene"><b>Şunu deneyin</b><p>${e(m.dene)}</p>${m.ac ? dug(m.ac) : ''}</div>` : ''}
    ${m.kaynak ? `<details class="rhb-kanit"><summary>Bu bilgi nereden geliyor?</summary><ul>${m.kaynak.map(([ad, doi, sinir]) => `<li>${doi ? `<a href="https://doi.org/${doi}" target="_blank" rel="noopener nofollow">${e(ad)}</a>` : e(ad)}${sinir ? `. ${e(sinir)}` : ''}</li>`).join('')}</ul></details>` : ''}</div>`;
}
/** h: başlık düzeyi; 0 ise başlık yazılmaz (uygulamada açılır bölümün adı zaten başlıktır) */
export function oykuHtml(s, h = 3){
  return `<article class="rhb-oyku">${h ? `<h${h}><span aria-hidden="true">${e(s.emoji)}</span> ${e(s.label)}</h${h}><p class="yer">${e([s.yer || s.family, s.yas || s.age].filter(Boolean).join(' · '))}</p>` : ''}
    <p>${e(s.story)}</p>${s.konus ? `<dl>${s.konus.map(([k, x]) => `<div><dt>${e(k)}</dt><dd>${e(x)}</dd></div>`).join('')}</dl>` : ''}
    ${s.lesson ? `<p class="son">${e(s.lesson)}</p>` : ''}</article>`;
}
