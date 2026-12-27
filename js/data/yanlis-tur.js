/* ABMATO — “Bu yanlış ne?” bölümündeki her yanlışa özel beş soru.
   Sıra hep aynıdır: anlamı gör → aynı işi yap → yanlışı bul → kontrol et → bir daha yap.
   Anahtarlar js/data/rehber.js → YANLIS[].id ile eşleşir. Sonuçlar öğrenme haritasına yazılmaz.
   Sayılar sınıfın programındaki sınırlar içindedir. Denetim: scripts/oyun-denetimi.mjs */
import { r, bir, al, kar, S, N, Sr, Dk, kesir, oku, bs, V, USTE } from './oyun-cekirdek.js';

const ip = (bak, t) => Object.assign(t, { bak });
/** Birbirinden farklı n sayı */
const farkli = (n, f, k = (x) => x) => { const L = []; while(L.length < n){ const x = f(); if(!L.some((y) => k(y) === k(x))) L.push(x); } return L; };
const E = ['🍎', '🍓', '🔵', '⭐', '🌸'];
/** 52 − 27 gibi: birlikler yetmez, onluk bozulur */
const bozmali = () => { const a = r(4, 7) * 10 + r(1, 4), b = r(1, Math.floor(a / 10) - 2) * 10 + r(a % 10 + 2, 9); return [a, b]; };
/** 612 ÷ 6 gibi: onluklar bölünmez, bölümün ortasına sıfır gelir */
const sifirli = () => { const d = r(4, 8), u = r(Math.ceil(10 / d) + 1, 9); return [d * (100 + u), d, 100 + u]; };
/** Taşlar: aynı satırda, verilen aralıkla */
const dizi = (e, n, bosluk) => `<div class="og-emoji" style="gap:${bosluk}rem;flex-wrap:nowrap;justify-content:flex-start;font-size:1.5rem">${Array(n).fill(`<span>${e}</span>`).join('')}</div>`;
const iki = (ust, alt) => `<div style="display:grid;gap:.9rem;width:100%">${ust}${alt}</div>`;
const aralikta = (a, b) => Array.from({ length:b - a + 1 }, (_, i) => a + i);
/** 0–20 sayı doğrusu: her sayıda çizgi, yalnız 0, 10, 20 ve başlanan sayı yazılı */
const adimli = (a) => V.sd(0, 20, Array.from({ length:21 }, (_, v) => [v, v % 10 && v !== a ? '' : v]));
/** Karşılaştırma hikâyesinde adların ekleri */
const KIM = [['Ece', 'Ece’nin', 'Ece’den'], ['Can', 'Can’ın', 'Can’dan'], ['Elif', 'Elif’in', 'Elif’ten'], ['Umut', 'Umut’un', 'Umut’tan'], ['Rojin', 'Rojin’in', 'Rojin’den'], ['Baran', 'Baran’ın', 'Baran’dan']];

export const YANLIS_TUR = {
  /* ── Okul öncesi ── */
  sayma(){
    const n = () => r(3, 7), say = (k) => ip('Saydığını kenara çektiğini düşün; ona bir daha dokunma.', S('Her birine bir kez dokun. Kaç tane var?', k, [k - 1, k + 1], 'Son söylediğin sayı, hepsinin sayısı.', V.emoji(bir(E), k)));
    const [a, c, d] = farkli(3, n), b = r(4, 6);
    return [say(a), say(c),
      ip('Ayıcıkla birlikte yeniden say.', S(`🐻 Ayıcık “${oku(b + 1)}” dedi. Ne yapmış olabilir?`, 'Birini iki kez saymış', ['Hepsini bir kez saymış', 'Birini hiç saymamış'], `Doğrusu ${b}. Fazla çıktıysa biri iki kez sayılmıştır.`, V.emoji(bir(E), b))),
      ip('Ayıcıkla birlikte yeniden say.', S(`🐻 Ayıcık “${oku(b - 1)}” dedi. Ne yapmış olabilir?`, 'Birini atlamış', ['Hepsini bir kez saymış', 'Birini iki kez saymış'], `Doğrusu ${b}. Az çıktıysa biri atlanmıştır.`, V.emoji(bir(E), b))),
      say(d)];
  },
  kackac(){
    const soy = (k) => Array.from({ length:k }, (_, i) => oku(i + 1)).join(', ');
    const hep = (k) => ip('En son hangi sayıyı söyledi?', S(`🐻 Ayıcık saydı: ${soy(k)}. Hepsi kaç?`, k, [k - 1, k + 1], 'Son söylenen sayı hepsini anlatır. Baştan saymaya gerek yok.', V.emoji(bir(E), k)));
    const [a, c, d] = farkli(3, () => r(3, 7)), b = r(3, 6);
    return [hep(a), hep(c),
      ip('Hepsini biliyorsun. Üstüne bir tane geldi.', ((e) => S(`${b} tane vardı. Yanına bir tane daha geldi. Şimdi hepsi kaç?`, b + 1, [b, b + 2], 'Baştan saymadan da bulunur: bir sonraki sayı.', V.yan(V.emoji(e, b), V.emoji(e, 1))))(bir(E))),
      hep(d),
      ip('Yerleri değişti. Gelen ya da giden oldu mu?', S(`${b} taşı saydık, sonra karıştırdık. Şimdi kaç taş var?`, b, [b - 1, b + 1], 'Yerleri değişince sayısı değişmez.', V.nokta(b)))];
  },
  uzun(){
    const sor = (u, a, bu, ba, ac) => ip('Üsttekileri alttakilerle birer birer eşle.', S('Hangi sırada daha çok var?', u === a ? 'İkisi eşit' : u > a ? 'Üst sırada' : 'Alt sırada', ['Üst sırada', 'Alt sırada', 'İkisi eşit'].filter((x) => x !== (u === a ? 'İkisi eşit' : u > a ? 'Üst sırada' : 'Alt sırada')), ac, iki(dizi('🔵', u, bu), dizi('🔴', a, ba))));
    const n = r(4, 5), esit = 'Sıra uzun durabilir; sayısı aynı.', cok = 'Uzun duran sırada daha az var. Eşleyince öbür sırada artan oldu.', ara = n === 4 ? 3.4 : 2.3; // seyrek sıra gerçekten daha uzun dursun
    return [sor(n, n, .2, .2, 'Birer birer eşlenince artan yok.'), sor(n, n, 1.1, .1, esit), sor(n - 1, n + 1, ara, .1, cok), sor(n + 1, n - 1, .1, ara, cok), sor(n - 1, n - 1, .1, 1.3, esit)];
  },

  hiza(){
    const boy = () => { const a = r(6, 8); return [a, a - r(2, 3)]; }, [a, b] = boy(), n = r(5, 6), k = r(2, 3), [c, d] = boy(), ust = Math.random() < .5, s2 = c - d + 1;
    const U = ['Üstteki', 'Alttaki', 'İkisi aynı'], sor = (i, g, bak, acik, soru = 'Hangi çubuk uzun?') => ip(bak, S(soru, U[i], U.filter((x) => x !== U[i]), acik, g));
    return [sor(ust ? 0 : 1, ust ? V.cubuklar([0, a], [0, b]) : V.cubuklar([0, b], [0, a]), 'Bir uçları aynı çizgide. Öbür uçlarına bak.', 'Başları aynı çizgide; daha ileri giden uzun.'),
      sor(2, V.cubuklar([0, n], [k, n]), 'Alttakini parmağınla geri ittiğini düşün.', 'İtince yeri değişir, boyu değişmez.', 'İki eş çubuktan alttakini kenara ittik. Şimdi hangisi uzun?'),
      ip('Hangisinde iki çubuk aynı yerden başlıyor?', S('Boylarına bakacağız. Hangisi doğru konmuş?', V.cubuklar([0, 7], [0, 5]), [V.cubuklar([0, 7], [3, 5]), V.cubuklar([3, 5], [0, 7])], 'Aynı çizgiden başlayınca karşılaştırma kolay olur.')),
      sor(ust ? 1 : 0, ust ? V.cubuklar([s2, d], [0, c]) : V.cubuklar([0, c], [s2, d]), 'Kısa olan ileride mi duruyor? Başlarına da bak.', 'Kısa çubuk ileriden başlamış. Ucu ileride ama boyu kısa.'),
      sor(ust ? 0 : 1, ust ? V.cubuklar([0, c], [s2, d]) : V.cubuklar([s2, d], [0, c]), 'İkisinin de başını aynı yere getirdiğini düşün.', 'Başlarını denk getirince belli olur.')];
  },
  ters(){
    const u = (d) => V.sekil('ucgen', { don:d }), k = V.sekil('kare', { don:45 });
    return [ip('Köşelerine tek tek dokun. Kaç tane?', S('Hangisi üçgen?', u(180), [V.sekil('kare'), V.sekil('daire')], 'Ucu aşağı baksa da üç köşesi var.')),
      ip('Çevirince köşesi eksildi mi?', S('Kâğıt üçgeni çevirdik. Şimdi hangi şekil?', 'Yine üçgen', ['Kare', 'Daire'], 'Çevirince duruşu değişir, şekli değişmez.', u(bir([80, 155, 205])))),
      ip('Üç köşesi olanı ara. Boyu önemli değil.', S('Hangisi üçgen?', V.sekil('uzunucgen'), [V.sekil('dortgen'), V.sekil('dikdortgen', { don:35 })], 'İnce ve uzun üçgen de üçgendir.')),
      ip('Köşelere parmağınla dokunarak say.', N('Kareyi çevirdik. Kaç köşesi var?', 4, 'Çevirince köşeleri eksilmez.', k)),
      ip('Dört kenarı da aynı boyda olanı ara.', S('Hangisi kare?', k, [V.sekil('dikdortgen', { don:45 }), u(180)], 'Köşesinin üstünde dursa da karedir.'))];
  },

  /* ── 1. sınıf ── */
  ustune(){
    const a = r(6, 9), b = 3, c = r(5, 9), d = r(2, 4);
    return [ip('İlk sayı zaten cebinde. Sonraki sayıyı söyle.', N(`${a} fasulye cebinde. Bir tane daha koydun. Kaç oldu?`, a + 1, 'Saymaya bir sonraki sayıdan başlanır.')),
      ip('İlk sayıyı yeniden sayma.', S(`${a} + ${b} için hangi sayma doğru?`, `${a + 1}, ${a + 2}, ${a + 3}`, [`${a}, ${a + 1}, ${a + 2}`, `${a - 1}, ${a}, ${a + 1}`], `İlk eklenen ${a + 1} olur.`)),
      ip('Kaç adım ileri gideceksin? Her adımda bir sayı söyle.', N(`${a} + ${b} kaç eder?`, a + b, `${a + 1}, ${a + 2}, ${a + 3}: sonuç ${a + b}.`, adimli(a))),
      ip('Say: sayma hangi sayıdan başlamış?', S(`Can ${c} + ${d} = ${c + d - 1} buldu. Nerede şaşırmış?`, 'İlk sayıyı da saymış', ['Bir tane fazla eklemiş', 'Toplamak yerine çıkarmış'], `${c} cepteydi; saymaya ${c + 1} sayısından başlanır.`)),
      ip('Büyük sayıyı cebine koy, küçüğü ekle.', N(`${d} + ${c} kaç eder?`, c + d, `Büyük sayıdan başlamak kolaydır: ${c}, sonra ${d} adım.`))];
  },
  geri(){
    const a = r(7, 10), c = r(6, 10), d = r(2, 4), e = r(15, 19), f = r(2, 4);
    return [ip('Bir tane gitti. Bir önceki sayıyı söyle.', N(`${a} cevizin var. Birini verdin. Kaç kaldı?`, a - 1, 'Geri saymaya bir önceki sayıdan başlanır.')),
      ip('Elindeki sayıyı yeniden sayma.', S(`${a} − 3 için hangi sayma doğru?`, `${a - 1}, ${a - 2}, ${a - 3}`, [`${a}, ${a - 1}, ${a - 2}`, `${a + 1}, ${a + 2}, ${a + 3}`], `İlk geri adım ${a - 1} olur.`)),
      ip('Üç adım geri git. Her adımda bir sayı söyle.', N(`${a} − 3 kaç eder?`, a - 3, `${a - 1}, ${a - 2}, ${a - 3}: sonuç ${a - 3}.`, adimli(a))),
      ip('Geri say: sayma hangi sayıdan başlamış?', S(`Elif ${c} − ${d} = ${c - d + 1} buldu. Nerede şaşırmış?`, 'İlk sayıyı da saymış', ['Bir tane fazla geri gitmiş', 'Çıkarmak yerine toplamış'], `İlk geri adım ${c - 1} olur. Doğrusu ${c - d}.`)),
      ip('Büyük sayıyı cebine koy, geri say.', N(`${e} − ${f} kaç eder?`, e - f, `Kontrol: ${e - f} + ${f} = ${e}.`))];
  },
  eksiktop(){
    let a, c, a2, c2; do { a = r(2, 4); c = r(7, 10); a2 = r(4, 7); c2 = r(11, 14); } while(c === 2 * a || c2 === 2 * a2); // yanıt sorudaki sayı olmasın
    const x = c - a;
    return [ip('Elindekinden başla, istediğin sayıya kadar ekle.', N(`${a} fasulyen var. ${c} tane olsun istiyorsun. Kaç tane daha gerek?`, x, `${a} ile ${x} birlikte ${c} eder.`, V.nokta(a))),
      ip('İki parça birleşince eşittirin öbür yanındaki sayı olmalı.', N(`${a} + ▢ = ${c}<br>Boş kutuya ne gelir?`, x, `${a} + ${x} = ${c}.`)),
      ip('Kutuya koyup topla: eşit oluyor mu?', S(`Ece, ${a} + ▢ = ${c} için ${a + c} yazdı. Olur mu?`, `Olmaz; ${a} + ${a + c} = ${a + a + c} eder`, [`Olur; ${a} + ${c} = ${a + c} eder`, 'Olmaz; kutuya sıfır gelir'], `Ece iki sayıyı toplamış. Kutu bir parçadır; doğrusu ${x}.`)),
      ip('Kutudaki sayı bir parça. Bütünden büyük olabilir mi?', S(`${a2} + ▢ = ${c2}<br>Kutudaki sayı ${c2} sayısından büyük mü, küçük mü?`, 'Küçük', ['Büyük', 'Aynı'], `Kutu bir parçadır; bütün ${c2}.`)),
      ip('İlk sayıdan başlayıp ileri say.', N(`${a2} + ▢ = ${c2}<br>Boş kutuya ne gelir?`, c2 - a2, `${a2} + ${c2 - a2} = ${c2}.`))];
  },
  bastaki(){
    const yeni = () => { let b, c; do { b = r(2, 6); c = r(3, 9); } while(b === c); return [b, c]; }, [b, c] = yeni(), [d, e] = yeni();
    return [ip('Uçanlar geri gelse kaç kuş olur?', N(`🐦 Ağaçta kuşlar vardı. ${b} kuş uçtu, ${c} kuş kaldı. Başta kaç kuş vardı?`, b + c, `Uçanlar geri gelse ${c} + ${b} = ${b + c} olur.`)),
      ip('Birinden bir şey gitti. Önce mi çoktu, sonra mı?', S(`▢ − ${b} = ${c}<br>Kutudaki sayı ${c} sayısından büyük mü, küçük mü?`, 'Büyük', ['Küçük', 'Aynı'], 'Baştan bir parça gitti; başta daha çoktu.')),
      ip('Olayı geri sar: giden geri gelsin.', S(`Can, ▢ − ${b} = ${c} için ${Math.abs(c - b)} yazdı. Olur mu?`, 'Olmaz; başta daha çoktu', [`Olur; ${Math.max(b, c)} − ${Math.min(b, c)} = ${Math.abs(c - b)} eder`, 'Olmaz; kutuya sıfır gelir'], 'Can iki sayıyı çıkarmış. Olayı geri sarınca giden eklenir.')),
      ip('Kalana gideni ekle.', N(`▢ − ${b} = ${c}<br>Boş kutuya ne gelir?`, b + c, `Kontrol: ${b + c} − ${b} = ${c}.`)),
      ip('Olayı geri sar.', N(`Cebinden ${d} bilye düştü, ${e} bilye kaldı. Başta kaç bilyen vardı?`, d + e, `${e} + ${d} = ${d + e}.`))];
  },
  esittir(){
    let a, b, c; do { a = r(3, 6); b = r(2, 4); c = r(1, a - 1); } while(a === b || b === c || a + b - c === b || a + b - c === a || a + b === 2 * c);
    const t = a + b, u = r(6, 10), v = bir(aralikta(2, u - 1).filter((x) => x * 2 !== u));
    return [ip('İki yanı ayrı ayrı hesapla.', S(`${t} = ${a} + ${b}<br>Böyle yazmak olur mu?`, `Olur; iki yan da ${t}`, ['Olmaz; işlem başta durur', 'Olmaz; eşittirden sonra yalnız bir sayı yazılır'], 'Eşittir, iki yanın aynı değerde olduğunu söyler.')),
      ip('Önce dolu olan yanı hesapla.', N(`${a} + ${b} = ▢ + ${c}<br>Boş kutuya ne gelir?`, t - c, `Solda ${t}. Sağda da ${t} olmalı: ${t - c} + ${c}.`)),
      ip('Kutuya koy, iki yanı ayrı ayrı hesapla.', S(`Can, ${a} + ${b} = ▢ + ${c} için ${t} yazdı. İki yan kaç oldu?`, `Solda ${t}, sağda ${t + c}`, [`İki yanda da ${t}`, `Solda ${t + c}, sağda ${t}`], 'İki yan eşit olmadı. Kutudan sonra bir sayı daha var.')),
      ip('İki yanı ayrı ayrı hesapla.', S('Hangisi doğru?', `${a} + ${b} = ${b} + ${a}`, [`${a} + ${b} = ${t} + ${b}`, `${a} + ${b} = ${a} + ${a + b}`], 'İki yanda da aynı değer var.')),
      ip('Önce dolu olan yanı hesapla.', N(`${u} = ${v} + ▢<br>Boş kutuya ne gelir?`, u - v, `${v} + ${u - v} = ${u}.`))];
  },

  /* ── 2. sınıf ── */
  bozma(){
    const [a, b] = bozmali(); let c, d; do [c, d] = bozmali(); while(c === a);
    const y = (Math.floor(c / 10) - Math.floor(d / 10)) * 10 + (d % 10 - c % 10), o = Math.floor(a / 10), k = a % 10;
    return [ip('Üstteki birlikler yetiyor mu?', S(`${a} − ${b} işleminde birlikler yetmiyor. Ne yaparız?`, 'Bir onluğu bozup 10 birlik yaparız', ['Büyük rakamdan küçüğü çıkarırız', 'Birlikleri olduğu gibi bırakırız'], `${o} onluk ${k} birlik, ${o - 1} onluk ${k + 10} birlik olur. Sayı hâlâ ${a}.`, V.blok(a))),
      ip('Bir onluk gitti, 10 birlik geldi.', S(`${a} sayısında bir onluğu bozduk. Şimdi kaç onluk, kaç birlik var?`, `${o - 1} onluk ${k + 10} birlik`, [`${o} onluk ${k + 10} birlik`, `${o - 1} onluk ${k} birlik`], `Değer değişmedi: hâlâ ${a}.`, V.blok(a))),
      ip('Önce bir onluk boz. Sonra birlikleri çıkar.', N(`${a} − ${b} kaç eder?`, a - b, `${k + 10} − ${b % 10} = ${(a - b) % 10} birlik; ${o - 1} − ${Math.floor(b / 10)} = ${Math.floor((a - b) / 10)} onluk.`)),
      ip('Önce birlikleri, sonra onlukları topla.', N(`Umut, ${c} − ${d} = ${y} buldu. Kontrol et: ${y} + ${d} kaç eder?`, y + d, `${c} olmalıydı, tutmadı. Umut birliklerde küçük rakamı büyükten çıkarmış. Şimdi sen dene.`)),
      ip('Birlikler yetmiyor. Bir onluk boz.', N(`${c} − ${d} kaç eder?`, c - d, `Kontrol: ${c - d} + ${d} = ${c}.`))];
  },
  elde(){
    const yeni = () => { const x = r(5, 8); return [r(2, 4) * 10 + x, r(1, 3) * 10 + r(12 - x, 9)]; }, [[a, b], [c, d], [e, f]] = farkli(3, yeni, (y) => y[0] + y[1]);
    const t = a % 10 + b % 10, on = (x, y) => (Math.floor(x / 10) + Math.floor(y / 10)) * 10;
    return [ip('On tanesini ayır. Geriye kaç birlik kalır?', S(`${a % 10} birlik ile ${b % 10} birlik, ${t} birlik eder. Bunda kaç onluk, kaç birlik var?`, `1 onluk ${t - 10} birlik`, [`${t - 10} onluk 1 birlik`, `${t} onluk`], `On birlik bir onluk eder; ${t - 10} birlik kalır.`)),
      ip('İki parçayı birleştir.', N(`${a} + ${b} işleminde onluklar ${on(a, b)}, birlikler ${t} etti. Hepsi kaç eder?`, a + b, `${on(a, b)} + ${t} = ${a + b}.`)),
      ip('Birlikleri topla. Ondan fazla mı?', S(`Umut ${c} + ${d} = ${c + d - 10} buldu. Nerede şaşırmış?`, 'Yeni onluğu eklememiş', ['Onlukları iki kez saymış', 'Toplamak yerine çıkarmış'], `Birlikler ${c % 10 + d % 10} etti. İçinden çıkan onluğu eklememiş. Şimdi sen topla.`)),
      ip('Önce onlukları, sonra birlikleri topla.', N(`${c} + ${d} kaç eder?`, c + d, `${on(c, d)} + ${c % 10 + d % 10} = ${c + d}.`)),
      ip('Birliklerden yeni bir onluk çıkıyor mu?', N(`${e} + ${f} kaç eder?`, e + f, `${on(e, f)} + ${e % 10 + f % 10} = ${e + f}.`))];
  },
  duydugu(){
    const yeni = () => { let n; do n = r(21, 98); while(n % 10 === 0 || n % 11 === 0); return n; }, [a, b, c, d, e] = farkli(5, yeni), ters = (n) => n % 10 * 10 + Math.floor(n / 10);
    return [ip('Önce onluk çubukları say, sonra tek küpleri.', S('Bloklar hangi sayıyı gösteriyor?', a, [ters(a), `${Math.floor(a / 10) * 10}${a % 10}`], `${Math.floor(a / 10)} onluk, ${a % 10} birlik: ${a}.`, V.blok(a))),
      ip('Onluklar için bir rakam, birlikler için bir rakam.', S(`Rakamla yaz: <b>${oku(e)}</b>`, e, [`${Math.floor(e / 10) * 10}${e % 10}`, ters(e)], `${Math.floor(e / 10)} onluk için ${Math.floor(e / 10)}, ${e % 10} birlik için ${e % 10} yazılır: ${e}.`)),
      ip('Kaç onluk, kaç birlik var?', N(`Rakamla yaz: <b>${oku(b)}</b>`, b, `${Math.floor(b / 10)} onluk, ${b % 10} birlik.`)),
      ip('Onluk için bir yer, birlik için bir yer var.', S(`Ece, “${oku(c)}” sayısını ${Math.floor(c / 10) * 10}${c % 10} diye yazdı. Doğrusu kaç rakamla yazılır?`, 'İki rakamla', ['Üç rakamla', 'Bir rakamla'], `Doğrusu ${c}. Onlukların sıfırı yazılmaz; yerine birlik gelir.`)),
      ip('Kaç onluk, kaç birlik var?', N(`Rakamla yaz: <b>${oku(d)}</b>`, d, `${Math.floor(d / 10)} onluk, ${d % 10} birlik.`))];
  },
  eksikcarpan(){
    let a, x, c, y; do { a = r(2, 5); x = r(2, 5); c = r(2, 5); y = r(3, 5); } while(a * x > 20 || c * y > 20 || a === x || c === y || (a === c && x === y)); // 2. sınıfta bölünen en çok 20
    return [ip('Tabaklara birer birer dağıttığını düşün.', N(`🫒 ${a} tabak var. ${a * x} zeytini eşit dağıttık. Bir tabakta kaç zeytin var?`, x, `${a} tabakta ${x} zeytin: ${a} × ${x} = ${a * x}.`)),
      ip('Kaçar kaçar koyarsan sonuca ulaşırsın?', N(`${a} × ▢ = ${a * x}<br>Boş kutuya ne gelir?`, x, `${a} tane ${x}, ${a * x} eder.`)),
      ip('Yazılan sayıyı kutuya koy ve çarp.', S(`Can, ${a} × ▢ = ${a * x} için ${a * a * x} yazdı. Ne yapmış?`, 'Gördüğü iki sayıyı çarpmış', ['Zeytinleri tabaklara dağıtmış', 'Sayıları toplamış'], `Sonuç zaten yazılı: ${a * x}. Aranan, bir gruptaki sayı.`)),
      ip('Çarpmayı hangi işlem geri alır?', S(`${a} × ▢ = ${a * x}<br>Kutuyu bulmak için ne yaparsın?`, `${a * x} ÷ ${a}`, [`${a * x} × ${a}`, `${a * x} + ${a}`], `${a * x} ÷ ${a} = ${x}.`)),
      ip(`Bir grupta ${y} var. ${c * y} olana kadar ${USTE[y]} say.`, N(`▢ × ${y} = ${c * y}<br>Boş kutuya ne gelir?`, c, `${c} tane ${y}, ${c * y} eder.`))];
  },

  cetvel(){
    const x = r(4, 9), yeni = () => { const a = r(1, 3); return [a, a + r(4, 6)]; }, [[a, b], [c, d], [e, f]] = farkli(3, yeni, (y) => y.join());
    return [ip('Kalem 0’dan başlıyor. Nerede bitiyor?', N('Kalem kaç santimetre?', x, 'Kalem 0’dan başladığı için son sayı boyunu gösterir.', V.cetvel(0, x), 'cm')),
      ip('Bir çizgiden öbürüne bir atlayış, 1 santimetredir.', N('Bu kalem kaç santimetre? Nereden başladığına bak.', b - a, `${a} ile ${b} arasında ${b - a} aralık var.`, V.cetvel(a, b), 'cm')),
      ip('Kalem hangi sayıdan başlıyor?', S(`Can bu kaleme “${d} santimetre” dedi. Nerede şaşırmış?`, 'Başladığı yere bakmamış', ['Aralıkları saymış', 'Kalemin sonunu görmemiş'], `Kalem ${c} sayısından başlıyor: ${d} − ${c} = ${d - c}.`, V.cetvel(c, d))),
      ip('Santimetre, iki çizginin arasıdır.', S('Uzunluğu bulmak için cetvelde ne sayılır?', 'Aralıklar', ['Çizgiler', 'Üstünde yazan sayılar'], 'Çizgi sayarsan bir fazla çıkar.')),
      ip('Sıfır yok ama aralıklar duruyor.', N('Cetvelin başı kırılmış. Kalem kaç santimetre?', f - e, `${e} ile ${f} arasında ${f - e} aralık var. Sıfır olmadan da ölçülür.`, V.cetvel(e, f, { bas:e }), 'cm'))];
  },

  /* ── 3. sınıf ── */
  bosonluk(){
    const a = r(1, 4), b = r(2, 9), c = r(2, 9), d = r(1, 9), e = r(2, 9), f = r(1, 9), [g, h] = al([2, 3, 4, 5, 6, 7, 8, 9], 2);
    return [ip('Yüzlükleri, çubukları, tek küpleri ayrı ayrı say.', S('Bloklar hangi sayıyı gösteriyor?', a * 100 + b, [a * 10 + b, a * 100 + b * 10], `Hiç çubuk yok; onlar basamağına 0 yazılır.`, V.blok(a * 100 + b))),
      ip('Üç yer var: yüzlük, onluk, birlik. Hangisi boş?', N(`${c} yüzlük ve ${d} birlik hangi sayıdır?`, c * 100 + d, 'Onluk yok; yerini 0 tutar.')),
      ip('Yüzlük kaç? Onluk var mı? Birlik kaç?', S(`Ece, “${oku(g * 100 + h)}” sayısını ${g * 10 + h} diye yazdı. Nerede şaşırmış?`, 'Boş onluğun yerine 0 yazmamış', ['Yüzlük ile birliğin yerini değiştirmiş', 'Birliği yazmamış'], `Yüzlük, onluk, birlik: üç rakam. Doğrusu ${g * 100 + h}.`)),
      ip('Sıfırı silince yüzlükler hangi basamağa geçer?', S(`${c * 100 + d} sayısındaki 0 silinirse ne olur?`, 'Sayı küçülür', ['Sayı aynı kalır', 'Sayı büyür'], `${c * 10 + d} kalır. 0, onlar basamağının yerini tutar.`)),
      ip('Bu kez hangi basamak boş?', N(`${e} yüzlük ve ${f} onluk hangi sayıdır?`, e * 100 + f * 10, 'Birlik yok; sona 0 yazılır.'))];
  },
  fazla(){
    const [x, y, z, w] = kar(KIM), a = r(35, 58), f = r(6, 14), b = r(30, 60), g = r(5, 12), c = r(20, 45), h = r(6, 15);
    const s1 = `🌰 ${x[1]} ${a} cevizi var. Bu, ${y[1]} cevizlerinden <b>${f} fazla</b>.`;
    return [ip('Fazla olan kim? Cümleyi yeniden oku.', S(`${s1} Kimin cevizi daha çok?`, x[0], [y[0], 'İkisi eşit'], `${x[1]} cevizi ${f} tane fazla.`)),
      ip('Az olanı arıyorsun. Sonuç büyümeli mi, küçülmeli mi?', N(`${s1} ${y[1]} kaç cevizi var?`, a - f, `${y[0]} daha az; ${a} − ${f} = ${a - f}. “Fazla” yazması toplamayı gerektirmez.`)),
      ip('Kim daha çok? Bulunan sayı buna uyuyor mu?', S(`🔵 ${z[1]} ${b} bilyesi var. Bu, ${w[1]} bilyelerinden <b>${g} eksik</b>. Defne, ${w[0]} için ${b} − ${g} = ${b - g} buldu. Nerede şaşırmış?`, 'Çok olanı ararken çıkarmış', ['Çıkarmayı yanlış yapmış', `${z[1]} bilyelerini saymamış`], `${w[0]} daha çok: ${b} + ${g} = ${b + g}. “Eksik” yazması çıkarmayı gerektirmez.`)),
      ip('Kimin sayısı aranıyor: çok olanın mı, az olanın mı?', N(`📖 ${x[0]} ${c} sayfa okudu. ${y[0]}, ${x[2]} <b>${h} fazla</b> okudu. ${y[0]} kaç sayfa okudu?`, c + h, `Bu kez aranan çok olan: ${c} + ${h} = ${c + h}.`)),
      ip('Aynı sözcük iki hikâyede başka işe yaradı.', S('Hikâyede “fazla” yazıyor. İlk ne yaparsın?', 'Kimde çok olduğunu bulurum', ['Hemen toplarım', 'Hemen çıkarırım'], 'İşlemi sözcük değil, olay belirler.'))];
  },
  kalan(){
    const d = r(4, 6), q = r(2, 3), k = r(1, d - 1), n = d * q + k; let g, h, m; do { g = r(3, 5); h = r(4, 6); m = r(1, g - 1); } while(m === h || g === d);
    return [ip(`Çocukları ${d} kişilik gruplara ayır.`, N(`${n} çocuk var. Bir masaya ${d} çocuk oturuyor. Kaç masa tam dolar?`, q, `${q} masaya ${q * d} çocuk oturur. Kalanlar bir masayı doldurmaz.`, V.emoji('🧒', n))),
      ip('Dolan masalarda kaç çocuk oturuyor?', N(`${n} çocuk var. Masalar ${d} kişilik. ${q} masa doldu. Kaç çocuk ayakta kaldı?`, k, `${n} − ${q * d} = ${k}. Bölmede buna kalan deriz.`)),
      ip('Ayakta kalanlar da oturacak. Bir masa daha gerekir mi?', S(`${n} çocuğun hepsi oturacak. Masalar ${d} kişilik. Can “${q} masa yeter” dedi. Neyi unutmuş?`, `Kalan ${k} çocuğu`, [`Dolan ${q} masayı`, `Masaların ${d} kişilik olduğunu`], `${q} masa dolar. Kalan ${k} çocuğa da bir masa gerekir: ${q + 1} masa.`)),
      ip('Eksik paket sayılmaz. Yalnız tam paketleri say.', S(`Bir pakete ${g} kalem konuyor. ${g * h + m} kalemden kaç tam paket olur?`, h, [h + 1, m], `${h} paket dolar, ${m} kalem artar. Artan kalemler paketi doldurmaz.`)),
      ip('Masaları ve paketleri düşün. İkisinde de aynı mı yaptık?', S('Bölmede kalan varsa sonucu her zaman bir artırır mıyız?', 'Hayır; soruda ne istendiğine bakarız', ['Evet; kalan her zaman bir ekler', 'Hayır; kalan hiç işe yaramaz'], 'Masada kalanlara da yer gerekti. Pakette artan dışarıda kaldı.'))];
  },
  esparca(){
    const n = bir([3, 4]), ad = { 3:'üçte bir', 4:'dörtte bir' };
    return [ip('Parçaları üst üste koyduğunu düşün. Tam örtüşür mü?', S('Hangisi eş parçalara ayrılmış?', V.kd(4, 0), [V.kdEsitsiz(4), V.kdEsitsiz(3)], 'Eş parçalar üst üste tam örtüşür.')),
      ip('Parçaların boyuna bak.', S(`Bu şekil ${n} parça. Her parça “${ad[n]}” mi?`, 'Değil; parçalar eş değil', [`Evet; ${n} parça var`, 'Evet; hepsi aynı şeklin parçası'], `“${ad[n][0].toLocaleUpperCase('tr')}${ad[n].slice(1)}” demek için ${n} parça eş olmalı.`, V.kdEsitsiz(n))),
      ip('Kaç eş parça var? Kaçı boyalı?', S('Hangisinde dörtte bir boyalı?', V.kd(4, 1), [V.kd(3, 1), V.kdEsitsiz(4, 1)], '4 eş parçanın biri boyalı. Öbür şekilde de 4 parça var ama eş değil.')),
      ip('İki parçanın boyuna bak.', S('Ali ekmeği iki parçaya böldü: biri büyük, biri küçük. Küçüğü yarım mı?', 'Değil; yarımlar eş olur', ['Evet; iki parça var', 'Evet; ikiden biri'], 'Yarım, iki eş parçadan biridir.')),
      ip('Eş olması için parçaları nasıl elde edersin?', S('Kâğıttan dörtte bir yapacaksın. Hangi yol iyi?', 'İkiye katla, bir daha katla', ['Dört rastgele parça kes', 'Kenarından küçük bir parça kopar'], 'Katlayınca parçalar eş olur.'))];
  },
  sifirdan(){
    const p = bir([4, 5]), a = p - 1, q = bir([5, 6, 8]), b = r(2, q - 2);
    return [ip('Çizgileri değil, aralıkları say.', N(`0 ile 1 arası kaç eş parçaya ayrılmış?`, p, 'Çizgiler parçaların arasındadır; sayılan parçalardır.', V.kdog(1, p))),
      ip('Sıfırdan bir parça ilerle.', Dk(`${kesir(1, p)} nereye gelir?`, 1, 1, p, 'İlk parçanın sonu. 0 başlangıçtır, sayılmaz.', 1)),
      ip('0’dan başla. Her parçanın sonunda bir say.', Dk(`${kesir(a, p)} nereye gelir?`, 1, a, p, `0’dan ${a} parça ilerledin.`, 1)),
      ip('İlk çizgi 0. Orada kaç parça ilerlemiş olursun?', S(`Can, ${kesir(a, p)} için işaretli yeri gösterdi. Nerede şaşırmış?`, '0’daki çizgiyi de saymış', ['Çok ileri gitmiş', 'Parçaları eş bölmemiş'], `0’da daha hiç ilerlenmedi. Can ${a}. parçanın sonuna gitmeliydi.`, V.kdog(1, p, { a:a - 1 }))),
      ip('0’dan başlayıp parça parça ilerle.', Dk(`${kesir(b, q)} nereye gelir?`, 1, b, q, `0’dan ${b} parça.`, 1))];
  },

  saatoku(){
    let a, b, c, d; const m = bir([35, 40]); do [a, b, c, d] = farkli(4, () => r(2, 10)); while(a === 8 || b === 8 || c === 9 || d === (m === 35 ? 6 : 7)); // akrep yelkovanın altında kalmasın
    return [ip('Kısa kola bak. Hangi sayıyı geçti, hangisine varmadı?', S('Akrep hangi iki sayının arasında?', `${a} ile ${a + 1}`, [`${a - 1} ile ${a}`, `${a + 1} ile ${a + 2}`], `${a} geride kaldı, ${a + 1} sayısına henüz varmadı.`, V.saat(a, 45))),
      ip('Akrebin geçtiği sayı saati söyler.', S('Saat kaç?', `${b}.45`, [`${b + 1}.45`, `${b}.09`], `Akrep ${b + 1} sayısına yakın ama varmadı.`, V.saat(b, 45))),
      ip('Akrep o sayıya vardı mı?', S(`Duru bu saate “${c + 1}.50” dedi. Nerede şaşırmış?`, 'Akrebin henüz varmadığı sayıyı söylemiş', ['Akrep ile yelkovanı karıştırmış', 'Dakikayı yanlış okumuş'], `Doğrusu ${c}.50. On dakika sonra ${c + 1}.00 olacak.`, V.saat(c, 50))),
      ip('Saat dolmak üzereyken akrep nereye yaklaşır?', S(`Saat ${d}.55. Akrep nerede durur?`, `${d + 1} sayısına çok yakın`, [`Tam ${d} sayısının üstünde`, `${d} sayısını az geçmiş`], `Beş dakika sonra saat ${d + 1}.00 olacak.`)),
      ip('Önce akrebin geçtiği sayıyı bul, sonra dakikayı oku.', S('Saat kaç?', `${d}.${m}`, [`${d + 1}.${m}`, `${d}.0${m / 5}`], `Yelkovan ${m / 5} üstünde: ${m} dakika.`, V.saat(d, m)))];
  },
  altmis(){
    const h = bir([7, 8, 10]), [x, y] = al([10, 15, 20, 25, 30, 35], 2), z = bir([45, 50]);
    return [ip('Dakikalar 60 olunca ne olur?', S(`Saat ${h}.50. On dakika sonra saat kaç olur?`, `${h + 1}.00`, [`${h}.60`, `${h + 1}.10`], '60 dakika dolunca yeni bir saat başlar.', V.saat(h, 50))),
      ip('Bir saat 60 dakika. Kalan dakikaları üstüne ekle.', N(`1 saat ${x} dakika kaç dakikadır?`, 60 + x, `60 + ${x} = ${60 + x}.`)),
      ip('Bir saat kaç dakika? Can kaç saymış?', S(`Can “1 saat ${y} dakika, ${100 + y} dakikadır” dedi. Nerede şaşırmış?`, 'Bir saati 100 dakika saymış', ['Bir saati 60 dakika saymış', `${y} dakikayı eklememiş`], `Doğrusu 60 + ${y} = ${60 + y} dakika.`)),
      ip('İçinden 60 dakika ayır. Geriye kaç dakika kalır?', S(`Film ${60 + z} dakika sürdü. Bu, kaç saat kaç dakikadır?`, `1 saat ${z} dakika`, [`1 saat ${z - 40} dakika`, `2 saat ${z - 40} dakika`], `${60 + z} − 60 = ${z}.`)),
      ip('Bir saat 60 dakika. İki tane düşün.', N('2 saat kaç dakikadır?', 120, '60 + 60 = 120.'))];
  },
  zincir(){
    const a = r(21, 45), b = r(12, 30), c = r(4, 9), t = a + b, x = r(3, 6), y = r(4, 8), z = r(4, 10), p = x * y;
    return [ip('İki yanı ayrı ayrı hesapla.', S(`${a} + ${b} = ${t} − ${c}<br>Bu eşitlik doğru mu?`, `Değil; solda ${t}, sağda ${t - c}`, [`Doğru; önce toplayıp sonra ${c} çıkardık`, `Doğru; iki yanda da ${t} var`], 'Eşittir “sonra” demek değildir; iki yan aynı olmalı.')),
      ip('Her satırda iki yanı karşılaştır.', S(`${a} ile ${b} sayısını topladık, sonra ${c} çıkardık. Hangi yazım doğru?`, `${a} + ${b} = ${t}<br>${t} − ${c} = ${t - c}`, [`${a} + ${b} = ${t} − ${c} = ${t - c}`, `${a} + ${b} = ${t - c}`], 'Her adım yeni satıra yazılır.')),
      ip('Yazının başına ve sonuna bak.', S(`${x} × ${y} = ${p} + ${z} = ${p + z}<br>Baştaki ile sondaki aynı mı?`, `Değil; başta ${p}, sonda ${p + z}`, [`Aynı; ikisi de ${p + z}`, `Aynı; ikisi de ${p}`], `İki satır gerekir: ${x} × ${y} = ${p}. ${p} + ${z} = ${p + z}.`)),
      ip('Solun değerini bul. Sağda ne eksik?', N(`Eşitliği onar:<br>${a} + ${b} = ${t - c} + ▢`, c, `İki yan da ${t} oldu.`)),
      ip('Önce dolu olan yanı hesapla.', N(`${x} × ${y} = ▢ + ${z}<br>Boş kutuya ne gelir?`, p - z, `Solda ${p}. Sağda ${p - z} + ${z} = ${p}.`))].map((q, i) => (i === 4 && p - z < 1 ? ip('Önce dolu olan yanı hesapla.', N(`${x} × ${y} = ▢ − ${z}<br>Boş kutuya ne gelir?`, p + z, `Solda ${p}. Sağda ${p + z} − ${z} = ${p}.`)) : q));
  },

  /* ── 4. sınıf ── */
  basdeger(){
    const [y, b, on, yz, , ] = al([2, 3, 4, 5, 6, 7, 8, 9], 5), [kb, bb] = [Math.min(b, on), Math.max(b, on)], n = y * 100000 + kb * 10000 + bb * 1000 + yz * 100 + 10, B = bs(n), k = r(2, 9) * 10 + r(1, 9);
    return [ip('Sağdan başla: birler, onlar, yüzler, binler…', S(`${B} sayısında ${kb} rakamı hangi basamakta?`, 'On binler', ['Binler', 'Yüz binler'], `Sağdan beşinci basamak on binlerdir.`)),
      ip('O basamakta bir tane kaç eder?', S(`${B} sayısında ${kb} rakamının basamak değeri kaç?`, bs(kb * 10000), [kb, bs(kb * 1000)], `${kb} tane on bin: ${bs(kb * 10000)}.`)),
      ip('Rakama değil, durduğu yere bak.', S(`${B} sayısında ${kb} ile ${bb} yan yana. Hangisinin basamak değeri büyük?`, kb, [bb, 'İkisi eşit'], `${bs(kb * 10000)}, ${bs(bb * 1000)} sayısından büyük. Basamak, rakamdan önemlidir.`)),
      ip('Rakamın kendisi mi, durduğu yer mi?', S(`Umut, ${B} sayısındaki ${yz} için “değeri ${yz}” dedi. Neyi söylemiş?`, 'Sayı değerini', ['Basamak değerini', 'Sayının okunuşunu'], `Basamak değeri ${yz * 100}. Sayı değeri rakamın kendisidir.`)),
      ip('1000 lira kaç tane 100 lira eder?', N(`${bs(k * 100)} lirayı yalnız 100 liralarla vereceksin. Kaç tane gerekir?`, k, `${k} tane yüzlük, ${bs(k * 100)} eder.`))];
  },
  cevrealan(){
    const w = r(3, 5), h = r(2, w - 1), [k, a, b] = bir([[6, [6, 1], [3, 2]], [8, [8, 1], [4, 2]], [12, [6, 2], [4, 3]]]), c = (x) => 2 * (x[0] + x[1]), hepsi = (x, y) => Array.from({ length:x * y }, (_, i) => i), sek = (x, y, o = 14) => V.izg(x, y, hepsi(x, y), { b:o });
    return [ip('İçindeki kareleri sıra sıra say.', N('Bu şekil kaç birim kare kaplıyor?', w * h, `Alan budur: ${h} sıra, her sırada ${w} kare.`, sek(w, h, 20), 'birim kare')),
      ip('Şeklin dışından yürüdüğünü düşün.', N('Aynı şeklin etrafı kaç birim?', 2 * (w + h), `Çevre budur: ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}.`, sek(w, h, 20), 'birim')),
      ip('İkisinin de etrafını ayrı ayrı dolaş.', S(`Elif “İki şekil de ${k} kare; çevreleri de aynıdır” dedi. Doğru mu?`, `Değil; çevreleri ${c(a)} ve ${c(b)} birim`, ['Doğru; kare sayıları aynı', `Doğru; ikisinin de çevresi ${c(a)} birim`], 'Alan aynı kalsa da çevre değişebilir.', iki(sek(...a), sek(...b)))),
      ip('Yere halı mı seriyorsun, kenarına şerit mi çekiyorsun?', S('Odanın tabanını halıyla kaplayacaksın. Neyi bilmen gerekir?', 'Alanını', ['Çevresini', 'Köşe sayısını'], 'Halı tabanı kaplar; bu alandır. Kenara çekilen şerit çevredir.')),
      ip('İki şeklin hem karelerini hem etrafını bul.', S('Üstteki şeklin çevresi 20, alttakinin 16 birim. Hangisi daha çok yer kaplıyor?', 'Alttaki', ['Üstteki', 'İkisi aynı'], 'Üstteki 9, alttaki 16 kare. Çevresi uzun olan, çok yer kaplamayabilir.', iki(sek(9, 1), sek(4, 4))))];
  },
  acikol(){
    const d = r(35, 65), g = r(105, 135), a = r(30, 60);
    return [ip('Kolların boyuna değil, aradaki açıklığa bak.', S('Bu iki açı için ne dersin?', 'İkisi aynı büyüklükte', ['Kolları uzun olan büyük', 'Kolları kısa olan büyük'], 'Üst üste koysan açıklıkları tam örtüşür.', V.yan(V.aci(d, { kol:22 }), V.aci(d, { kol:45 })))),
      ip('Hangisinin kolları birbirinden daha çok ayrılmış?', S('En büyük açı hangisi?', V.aci(g, { kol:22 }), [V.aci(d - 5, { kol:45 }), V.aci(d + 12, { kol:40 })], 'Kolları kısa ama açıklığı en büyük.')),
      ip('Umut neye bakmış: kolların boyuna mı, açıklığa mı?', S('Umut “Kolları uzun olan açı daha büyük” dedi. Nerede şaşırmış?', 'Açıklığa değil, kolların boyuna bakmış', ['Kolları saymayı unutmuş', 'Açıların yönünü karıştırmış'], 'Kolları kısa olanın açıklığı daha büyük.', V.yan(V.aci(d - 8, { kol:45 }), V.aci(g - 10, { kol:22 })))),
      ip('Kapının boyu mu, ne kadar açıldığı mı?', S('Bir açının kollarını iki katı kadar uzattık. Açı nasıl değişir?', 'Aynı kalır', ['İki katına çıkar', 'Yarısına iner'], 'Açı, kolların arasındaki açıklıktır.')),
      ip('Dik açıyla karşılaştır: ondan küçük mü, büyük mü?', S('Kolları çok uzun bir açı bu. Hangi tür?', 'Dar açı', ['Dik açı', 'Geniş açı'], 'Dik açıdan küçük. Kolların uzunluğu türünü değiştirmez.', V.aci(a, { kol:46 })))];
  },
  bolumsifir(){
    const [[n, d, q], [m, e, s]] = farkli(2, sifirli, (x) => x[0]), y = 10 + q % 100;
    return [ip('En soldaki rakama bak. Yüzlükler bölünüyor mu?', S(`${n} ÷ ${d} işleminde bölüm kaç basamaklı olur?`, 'Üç basamaklı', ['İki basamaklı', 'Bir basamaklı'], `${Math.floor(n / 100)} yüzlük ${d} gruba yeter; bölüm yüzlükten başlar.`)),
      ip('Hiç onluk düşmediyse oraya hangi rakam yazılır?', S(`${n} ÷ ${d}: onluklar bölünmeye yetmedi. Bölümün onlar basamağına ne yazılır?`, '0', ['Hiçbir şey', '1'], 'Yer boş kalırsa sayı küçülür. 0 yeri tutar.')),
      ip('Yüzlük, onluk, birlik: her biri için bir rakam yaz.', N(`${n} ÷ ${d} kaç eder?`, q, `Kontrol: ${q} × ${d} = ${n}.`)),
      ip('Onluk ve birliği ayrı ayrı çarp.', N(`Baran ${n} ÷ ${d} = ${y} buldu. Kontrol et: ${y} × ${d} kaç eder?`, y * d, `${n} çıkmadı. Baran ortadaki 0’ı yazmamış. Doğrusu ${q}.`)),
      ip('Önce bölümün kaç basamaklı olduğunu söyle.', N(`${m} ÷ ${e} kaç eder?`, s, `Kontrol: ${s} × ${e} = ${m}.`))];
  },
  sifirsay(){
    const b = bir([2, 4, 6, 8]), c = bir([3, 7]), d = bir([4, 6]);
    return [ip(`${b * 10}, ${b} sayısının kaç katı?`, S(`50 × ${b} ile 50 × ${b * 10} aynı sonucu verir mi?`, 'Vermez; ikincisi 10 katı', ['Verir; sıfır bir şey değiştirmez', 'Vermez; ikincisi 10 fazla'], `Çarpanlardan biri 10 katına çıkınca sonuç da 10 katına çıkar.`)),
      ip(`5 onluk, ${b} kez.`, N(`50 × ${b} kaç eder?`, 50 * b, `5 × ${b} = ${5 * b} onluk: ${50 * b}.`)),
      ip(`Önce 50 × ${b} işlemini yap. Sonra 10 katını al.`, N(`50 × ${b * 10} kaç eder?`, 500 * b, `${50 * b} × 10 = ${bs(500 * b)}.`)),
      ip(`5 × ${b} kaç eder? Sonra kaç sıfır daha gelir?`, S(`Umut 50 × ${b * 10} = ${50 * b} buldu. Nerede şaşırmış?`, 'Bir sıfır eksik yazmış', ['Bir sıfır fazla yazmış', 'Çarpmak yerine toplamış'], `5 × ${b} = ${5 * b}. Bu sayının sıfırı ayrı; ardından iki sıfır daha gelir.`)),
      ip('Önce sıfırsız çarp. Sonra kaç kez 10 katı alacaksın?', N(`${c * 10} × ${d * 100} kaç eder?`, c * d * 1000, `${c} × ${d} = ${c * d}. Üç kez 10 katı: ${bs(c * d * 1000)}.`))];
  },
  kesirbuyuk(){
    const [a, b, c] = kar([3, 4, 5, 6, 8]).slice(0, 3).sort((x, y) => x - y), [d, e, f] = kar([2, 4, 6, 8, 10]).slice(0, 3).sort((x, y) => x - y);
    return [ip('Az kişiye bölününce dilim nasıl olur?', S(`İki eş pizza var. Biri ${a}, öbürü ${c} kişiye eşit bölündü. Hangisinin dilimi büyük?`, `${a} kişilik pizzanın`, [`${c} kişilik pizzanın`, 'İkisi de aynı'], 'Az parçaya bölünen bütünün parçası büyük olur.')),
      ip('Şeritlerdeki bir parçanın boyuna bak.', S('En büyük kesir hangisi?', kesir(1, a), [kesir(1, b), kesir(1, c)], 'Payda küçükse parça büyüktür.', `<div class="og-ust">${[a, b, c].map((x) => V.ks(x, 1, 240)).join('')}</div>`)),
      ip('En çok parçaya bölünen hangisi?', Sr('Küçükten büyüğe sırala.', [kesir(1, f), kesir(1, e), kesir(1, d)], 'Payda büyüdükçe birim kesir küçülür.', ['küçük', 'büyük'])),
      ip('Payda neyi söyler?', S(`Zeynep “${f}, ${d} sayısından büyük; ${kesir(1, f)} de ${kesir(1, d)} kesrinden büyüktür” dedi. Doğru mu?`, 'Değil; payda parça sayısını söyler', ['Doğru; büyük sayı büyük kesirdir', 'Değil; iki kesir eşittir'], `${f} parçaya bölününce her parça küçülür.`)),
      ip('Kaç eş parçaya bölündü?', S('En küçük kesir hangisi?', kesir(1, f), [kesir(1, e), kesir(1, d)], 'En çok parçaya bölünen en küçüktür.'))];
  },
  denk(){
    const [a, p] = bir([[1, 2], [1, 3], [2, 3], [3, 4]]), m = p === 2 ? r(2, 4) : 2, n = p === 4 ? 3 : 5 - m > 1 ? 5 - m : 3, q = bir([6, 8, 10, 12]), [u, v, w] = bir([[2, 3, 3], [2, 5, 2], [3, 4, 2], [3, 5, 2], [2, 3, 2]].filter(([x, y]) => x !== a || y !== p));
    return [ip('Boyalı yerlerin bittiği uca bak.', S('Üstteki ve alttaki şeritte boyalı yerler nasıl?', 'Aynı büyüklükte', ['Üstteki daha büyük', 'Alttaki daha büyük'], `Parça sayısı değişti, boyalı yer değişmedi: ${kesir(a, p)} = ${kesir(a * m, p * m)}.`, `<div class="og-ust">${V.ks(p, a, 240)}${V.ks(p * m, a * m, 240)}</div>`)),
      ip(`Boyalı her parçadan ${w} küçük parça çıkar.`, N(`Şeritte ${v} eş parça var, ${u} tanesi boyalı. Her parçayı ${w} eş parçaya ayırdık. Şimdi kaç parça boyalı?`, u * w, `${u} × ${w} = ${u * w}. Boyalı yer aynı kaldı.`)),
      ip('Parçalar çoğalınca her birinin boyu ne oldu?', S(`Ece “${kesir(a * m, p * m)}, ${kesir(a, p)} kesrinden büyüktür; sayıları büyük” dedi. Doğru mu?`, 'Değil; iki kesir eşit', ['Doğru; parça sayısı çok', 'Değil; daha küçük'], 'Parça sayısı arttı ama her parça küçüldü.')),
      ip('Şeritteki her parçayı eş parçalara ayırdığını düşün.', S(`${kesir(a, p)} kesrine denk olan hangisi?`, kesir(a * n, p * n), [kesir(a + n, p + n), kesir(a, p * n)], `Her parçayı ${n} eş parçaya ayır: ${kesir(a * n, p * n)}.`)),
      ip('Yarım, iki eş payın biridir.', N(`Kâğıtta ${q} eş parça var. Yarısını boyayacaksın. Kaç parça boyarsın?`, q / 2, `${kesir(q / 2, q)} = ${kesir(1, 2)}.`))];
  },
  kesirtop(){
    const p = bir([7, 8, 9]), a = r(1, 2), b = 3, q = bir([6, 8, 10]), c = r(4, 5), d = r(1, 2), sd = { 6:'altıda bir', 7:'yedide bir', 8:'sekizde bir', 9:'dokuzda bir', 10:'onda bir' };
    return [ip('Boyalı parçaları say.', N(`Şeridin önce ${kesir(a, p)}, sonra ${kesir(b, p)} kadarı boyandı. Kaç tane “${sd[p]}” boyalı?`, a + b, `${a} + ${b} = ${a + b} tane ${sd[p]}. Bütün hâlâ bir şerit.`, V.ks(p, a, 240, b))),
      ip('Dilimlerin boyu değişti mi?', S(`${kesir(a, p)} + ${kesir(b, p)} kaç eder?`, kesir(a + b, p), [kesir(a + b, 2 * p), kesir(a * b, p)], 'Parçanın boyu aynı; yalnız sayısı arttı.')),
      ip('Ekleyince sonuç küçülür mü?', S(`Ali ${kesir(a, p)} + ${kesir(b, p)} = ${kesir(a + b, 2 * p)} buldu. ${kesir(a + b, 2 * p)}, ${kesir(b, p)} kesrinden küçük. Olabilir mi?`, 'Olamaz; ekleyince büyür', ['Olabilir; kesirler küçüktür', 'Olabilir; payda büyüdü'], `Ali paydaları da toplamış. Doğrusu ${kesir(a + b, p)}.`)),
      ip('Kesme biçimi değişti mi?', S(`Pizza ${q} eş dilime ayrıldı. Birkaçını yedik. Kalan dilimlerin boyu değişir mi?`, 'Değişmez; payda aynı kalır', ['Küçülür; payda büyür', 'Büyür; payda küçülür'], 'Yedikçe dilim sayısı azalır, dilimlerin boyu değişmez.')),
      ip('Kaç parça kaldı? Parçanın boyu aynı.', S(`${kesir(c, q)} − ${kesir(d, q)} kaç eder?`, kesir(c - d, q), [kesir(c + d, q), kesir(c - d, 2 * q)], `${c} parçadan ${d} parça gitti.`))];
  },
  bilesik(){
    const [p, m] = al([3, 4, 5], 2), a = p + r(1, p - 1), k = a - p, b = m === 4 ? r(6, 7) : m + r(1, m - 1);
    return [ip('Dört çeyrek bir bütün eder.', N('5 çeyrek ekmek var. 1 bütün ekmek yapınca kaç çeyrek artar?', 1, '4 çeyrek 1 bütün; 1 çeyrek kalır.')),
      ip('Bütün tamamlanınca ne olur? Saymayı sürdür.', Dk(`${kesir(5, 4)} nereye gelir?`, 2, 5, 4, '4 parçada 1’e geldin; bir parça daha.', 1)),
      ip('4 çeyrek ne eder? 5 çeyrek ondan çok mu?', S(`Can “${kesir(5, 4)} diye kesir olmaz” dedi. Doğru mu?`, 'Değil; 1 bütün 1 çeyrek eder', ['Doğru; pay paydadan büyük olamaz', 'Değil; yarım eder'], 'Pay paydadan büyükse kesir bir bütünden büyüktür.')),
      ip(`${p} parçayı bir bütün say.`, S(`${kesir(a, p)} kaç bütün eder, kaç parça artar?`, `1 bütün, ${k} parça`, [`${k} bütün, 1 parça`, `${a} bütün, ${p} parça`].filter((x) => x !== `1 bütün, ${k} parça`).concat(k === 1 ? ['2 bütün, 1 parça'] : []).slice(0, 2), `${p} parça 1 bütün; ${a} − ${p} = ${k} parça artar.`, V.kdog(2, p, { a }))),
      ip('0’dan başla, parça parça ilerle.', Dk(`${kesir(b, m)} nereye gelir?`, 2, b, m, `1’i ${b - m} parça geçtin.`, 1))];
  },
};
