/* ABMATO — Matematik Masası: araçların adı, program bağı ve denenecek soruları.
   Soru: [en küçük sınıf (0: okul öncesi), soru, aracın başlangıç durumu, yanıt]. Yanıt yalnız “Yanıtı göster” ile açılır.
   Araçların çizimi ve hareketi js/views/MasaView.js içindedir. */
export const MASA = {
  onluk:{ ikon:'🔟', ad:'Onluk kart', ne:'Kutulara dokunup taş koyun.', min:0, max:2, prog:'1.1.2:b 1.2.2:b 1.2.4:a 2.2.2:b', bas:{ a:5, b:0 }, soru:[
    [0, 'Bir bakışta kaç taş var? Saymadan söyle.', { a:5, b:0 }, '5 taş: üst sıra tam dolu.'],
    [0, '10 olması için kaç kutu boş?', { a:7, b:0 }, '3 kutu: 7 + 3 = 10.'],
    [0, 'Kırmızılar mı daha çok, maviler mi?', { a:4, b:3 }, 'Kırmızılar: 4 kırmızı, 3 mavi var.'],
    [1, '8 + 5: maviler 10’u tamamladı mı? Kaçı dışarıda kaldı?', { a:8, b:5 }, 'Evet. 2 mavi 10’u tamamladı, 3 mavi dışarıda: 13.'],
    [1, '9 + 6 yerine 10 ile başlayan hangi toplama aynı sonucu verir?', { a:9, b:6 }, '10 + 5 = 15. Bir taş 9’a geçti.'],
    [1, '10 taşı kırmızı ve maviye kaç farklı biçimde ayırabiliriz?', { a:6, b:4 }, 'İki renk de olacaksa 9 biçimde: 1 + 9, 2 + 8, 3 + 7… 9 + 1.'],
    [1, '6 + 7: 6 + 6 işini kolaylaştırır mı?', { a:6, b:7 }, 'Evet: 6 + 6 = 12, bir fazlası 13.']] },
  dogru:{ ikon:'📏', ad:'Sayı doğrusu', ne:'Çizgiye dokunup başlangıcı seçin, sonra zıplayın.', min:0, max:4, prog:'1.1.5 2.1.3 2.2.2:b 3.1.10:b 3.1.11:b 3.2.1:b 4.1.6:ac 4.1.7:ac 4.1.9:b 4.1.11:a', bas:{ m:20, at:0, iz:[] }, soru:[
    [0, '5’ten başla, 3 kez ileri zıpla. Hangi sayıya geldin?', { m:10, at:5, iz:[] }, '8.'],
    [1, '8’den başla. Önce 10’a git, sonra 3 daha. Neredesin?', { m:20, at:8, iz:[] }, '13’te: 2 adım, sonra 3 adım.'],
    [1, '13’ten geri say. 9’a kaç zıplamada varırsın?', { m:20, at:13, iz:[] }, '4 birlik zıplamada: 12, 11, 10, 9.'],
    [2, '36’dan 63’e git. Hangi zıplamalar işini kolaylaştırır?', { m:100, at:36, iz:[] }, 'Bir yol: önce 40’a, sonra 50 ve 60’a, en son 63’e. Toplam 27 ileri.'],
    [2, '58 ile 62 arası kaç?', { m:100, at:58, iz:[] }, '4: 58’den 60’a 2, 60’tan 62’ye 2.'],
    [3, '100’den geriye 45 git. Önce kaçar kaçar gitmek kolay?', { m:100, at:100, iz:[] }, 'Önce onar: 90, 80, 70, 60. Sonra 5 geri: 55.'],
    [3, '0 ile 1 arası kaç eş parça? İşaret hangi kesirde?', { m:1, p:4, at:1, iz:[] }, '4 eş parça; işaret 1/4’te.'],
    [3, '3/4 nerede? 0’dan başla, birer parça zıpla.', { m:1, p:4, at:0, iz:[] }, 'Üç parça sonra: 1/4, 2/4, 3/4.'],
    [3, 'Yarım nerede? Önce göster, sonra parçaları say.', { m:1, p:6, at:0, iz:[] }, 'Tam ortada: 6 parçanın 3’ü, yani 3/6.'],
    [3, 'İşaret hangi kesirde? 1’e kaç parça kaldı?', { m:1, p:8, at:5, iz:[] }, '5/8’de; 1’e 3 parça kaldı.'],
    [4, 'İşaret yarımda. Parçaları ikiye böl. Yeri mi değişti, adı mı?', { m:1, p:2, at:1, iz:[] }, 'Yalnız adı: 1/2 ile 2/4 aynı yer.'],
    [4, '7/4 nerede? 1’i geçer mi? Önce söyle, sonra zıpla.', { m:2, p:4, at:0, iz:[] }, 'Evet, geçer: 1 tam 3/4, yani 2’ye bir parça kala.'],
    [4, 'İşaret 1’i geçti. Kaç bütün, kaç parça?', { m:2, p:3, at:5, iz:[] }, '1 bütün, 2 parça: 5/3 = 1 tam 2/3.'],
    [4, '1/8’den 4 parça ileri git. Nereye geldin?', { m:1, p:8, at:1, iz:[] }, '5/8’e.'],
    [4, '1/3’e bak. Parça sayısını 6 yap: aynı yerin yeni adı ne?', { m:1, p:3, at:1, iz:[] }, '2/6.']] },
  bloklar:{ ikon:'🧱', ad:'Onluk taban blokları', ne:'Bir çubuğa dokunun: 10 birliğe ayrılır.', min:1, max:4, prog:'2.1.1:abc 2.1.2:ab 3.1.1:abc 3.1.2:ab', bas:{ y:0, o:2, b:4 }, soru:[
    [1, 'Bu hangi sayı? Kaç onluk, kaç birlik var?', { y:0, o:1, b:6 }, '16: 1 onluk, 6 birlik.'],
    [2, 'Burada 13 birlik var. Onluk yapınca sayı değişti mi?', { y:0, o:5, b:13 }, 'Hayır. 5 onluk 13 birlik de, 6 onluk 3 birlik de 63.'],
    [2, '52’den 27 alacağız ama 2 birlik var. Ne yapabiliriz?', { y:0, o:5, b:2 }, 'Bir onluğu bozun: 4 onluk 12 birlik olur. 27’yi alınca 25 kalır.'],
    [3, '302 yaz ve göster. Onluk yoksa ne yazarız?', { y:3, o:0, b:2 }, 'Onluk yerine 0 yazarız: 3 yüzlük, 0 onluk, 2 birlik.'],
    [3, '403’ten 158 alacağız. Önce hangi bloğu bozarsın?', { y:4, o:0, b:3 }, 'Önce bir yüzlüğü 10 onluğa, sonra bir onluğu 10 birliğe. Kalan 245.']] },
  terazi:{ ikon:'⚖️', ad:'Terazi', ne:'Bir taraf seçin, ağırlık koyun. Kefedekine dokununca iner.', min:0, max:4, prog:'1.2.3:ab 2.2.6:b 3.2.8:ab', bas:{ L:[5], R:[], yan:'R', torba:0 }, soru:[
    [0, 'Hangi taraf ağır? Nereden anladın?', { L:[6], R:[3], yan:'R', torba:0 }, 'Sol taraf: 6, 3’ten büyük. Ağır kefe aşağı iner.'],
    [1, '5 + 3 ile 6 dengede değil. Sağa ne koyalım?', { L:[5, 3], R:[6], yan:'R', torba:0 }, '2: 5 + 3 = 6 + 2.'],
    [1, 'Torbada bir ağırlık saklı. Dengeyi kurup kaç olduğunu bul.', { L:[], R:[], yan:'R', torba:-1 }, 'Denge kurulunca sağ kefedekileri toplayın. Sonra torbayı açıp bakın.'],
    [2, '4 + 4 + 4 ile dengeyi en az ağırlıkla kur.', { L:[4, 4, 4], R:[], yan:'R', torba:0 }, 'İki ağırlık yeter: 10 ve 2 gibi. Toplam 12 olmalı.'],
    [3, '9 + 7 için sağa 10 koyduk. Şimdi ne gerekir? Hesaplamadan söyleyebilir misin?', { L:[9, 7], R:[10], yan:'R', torba:0 }, '6. Sağdaki 10, 9’dan bir fazla; öbürü 7’den bir eksik olmalı.']] },
  alan:{ ikon:'🟩', ad:'Çarpma karesi', ne:'Sıra ve sütun sayısını değiştirin.', min:2, max:4, prog:'2.2.4:ab 2.2.5:b 3.2.3:b', bas:{ r:3, c:4, b:0 }, soru:[
    [2, '3 sırada 4 tane var. Kaç tane? Sayarken kaçar gittin?', { r:3, c:4, b:0 }, '12 tane: 4, 8, 12.'],
    [2, '3 × 5 ile 5 × 3 aynı mı? Kareyi çevirip bak.', { r:3, c:5, b:0 }, 'İkisi de 15. Çevirince kare sayısı değişmez.'],
    [2, '4 × 7: önce 2 sıraya bak. Sonra ne yaparsın?', { r:4, c:7, b:0 }, '2 sıra 14 eder; iki katı 28.'],
    [3, '6 × 7: 5 sıra kaç eder? Üstüne ne eklersin?', { r:6, c:7, b:1 }, '5 sıra 35 eder; bir sıra daha 7: 42.'],
    [3, '7 × 8 iki parçaya ayrıldı. Her parça kaç?', { r:7, c:8, b:1 }, '5 × 8 = 40 ve 2 × 8 = 16. Toplam 56.']] },
  kesir:{ ikon:'🍫', ad:'Kesir şeritleri', ne:'Parçaya dokunup boyayın. + ve − ile parça sayısını değiştirin.', min:2, max:4, prog:'2.1.7:ab 3.1.9:ab 3.1.10:ab 4.1.7:ab 4.1.8:ab 4.1.9:ab', bas:{ s:[[2, 1], [4, 1]] }, soru:[
    [2, 'Yarım ile çeyreği boyadık. Bir yarımda kaç çeyrek var?', { s:[[2, 1], [4, 1]] }, '2 çeyrek var: 1/2 = 2/4.'],
    [3, 'Dörtte biri 8 parçalı şeritte göster.', { s:[[4, 1], [8, 0]] }, '8 parçanın 2’sini boyayın: 1/4 = 2/8.'],
    [4, '1/8 mi büyük, 1/4 mü? Nedenini şeride bakarak anlat.', { s:[[8, 1], [4, 1]] }, '1/4 büyük. Parça sayısı arttıkça her parça küçülür.'],
    [4, 'Yarımla aynı uzunlukta başka kesirler bul.', { s:[[2, 1], [6, 0], [10, 0]] }, '6 parçanın 3’ü, 10 parçanın 5’i: 1/2 = 3/6 = 5/10.'],
    [4, '2/8 boyalı. 3 parça daha boya. Parçaların boyu değişti mi?', { s:[[8, 2, 2]] }, 'Hayır. Yalnız sayıları arttı: 2/8 + 3/8 = 5/8.']] },
  saat:{ ikon:'🕒', ad:'Saat', ne:'Saati ileri geri alın; önce çocuğunuz okusun.', min:1, max:4, prog:'2.1.9 3.1.12', bas:{ dk:540 }, soru:[
    [1, 'Yelkovan 12’de. Saat kaç?', { dk:180 }, 'Saat 3. Yelkovan 12’deyken akrep saati gösterir.'],
    [2, 'Yelkovan 6’da. Akrep neden iki sayının arasında?', { dk:450 }, 'Saat yedi buçuk. Yarım saat geçti; akrep de 7 ile 8’in ortasına geldi.'],
    [3, 'Çeyrek geçe saat nasıl olur? Yap.', { dk:480 }, 'Yelkovan 3’e gelir: sekizi çeyrek geçiyor.'],
    [3, 'Film 40 dakika sürüyor. Bitince saat kaç olur?', { dk:1110 }, 'Film 18.30’da başladı, 19.10’da biter.']] },
  para:{ ikon:'💰', ad:'Para', ne:'Paraya dokunup masaya koyun; masadakine dokununca kalkar.', min:1, max:4, prog:'1.1.9 2.1.8:a 3.1.16:ab', bas:{ L:[10, 5] }, soru:[
    [1, 'Masada kaç lira var? Önce hangisini saydın?', { L:[5, 10, 1, 1] }, '17 lira. Önce 10, sonra 5 saymak kolaydır.'],
    [1, '20 lirayı başka paralarla yap.', { L:[] }, 'Çok yolu var: 10 + 10 ya da 10 + 5 + 5.'],
    [2, '50 lirayı en az parayla, sonra en çok parayla yap.', { L:[] }, 'En az: bir tane 50 lira. En çok: 50 tane 1 lira; hepsi masaya sığmaz.'],
    [3, '100 lira verdik, 68 lira tuttu. Para üstünü masaya koy.', { L:[] }, '32 lira: 20 + 10 + 1 + 1.']] },
};
/** Kesirli sayı doğrusunda (0–1, 0–2) bir bütünün eş parça sayıları */
export const DOGRU_PAY = [2, 3, 4, 5, 6, 8, 10, 12];
/** Adresteki kısa yazımı duruma çevirir: onluk:8,5 · bloklar:0,5,2 · alan:6,7 · dogru:100,36 · dogru:1,3/4 · terazi:5+3,6 · saat:450 · kesir:1/4,2/8 · kesir:2+3/8 (iki renk) · para:10,5 */
export function masaDurum(ad, y = ''){
  const n = y.split(',').map(Number), iyi = (v, a, b) => Math.min(b, Math.max(a, Math.round(v) || 0));
  if(!y || !MASA[ad]) return null;
  if(ad === 'onluk'){ const a = iyi(n[0], 0, 20); return { a, b:iyi(n[1], 0, 20 - a) }; }
  if(ad === 'bloklar') return { y:iyi(n[0], 0, 9), o:iyi(n[1], 0, 19), b:iyi(n[2], 0, 19) };
  if(ad === 'alan') return { r:iyi(n[0], 1, 10), c:iyi(n[1], 1, 10), b:n[2] ? 1 : 0 };
  if(ad === 'dogru' && (n[0] === 1 || n[0] === 2)){ const [a, q] = (y.split(',')[1] || '').split('/').map(Number), p = DOGRU_PAY.includes(q) ? q : 4; return { m:n[0], p, at:iyi(a, 0, n[0] * p), iz:[] }; }
  if(ad === 'dogru'){ const m = [10, 20, 100].includes(n[0]) ? n[0] : 20; return { m, at:iyi(n[1], 0, m), iz:[] }; }
  if(ad === 'saat') return { dk:iyi(n[0], 0, 1439) };
  if(ad === 'terazi'){ const k = (x = '') => x.split('+').map(Number).filter((v) => v >= 1 && v <= 10).slice(0, 6), [L, R] = y.split(','); return { L:k(L), R:k(R), yan:'R', torba:0 }; }
  if(ad === 'kesir') return { s:y.split(',').slice(0, 3).map((x) => { const [u, q] = x.split('/'), p = +q, [d, e] = u.split('+').map(Number), P = [1, 2, 3, 4, 5, 6, 8, 10, 12].includes(p) ? p : 4, n = iyi(d + (e || 0), 0, P); return e ? [P, n, iyi(d, 0, n)] : [P, n]; }) };
  return { L:n.filter((v) => [1, 5, 10, 20, 50, 100].includes(v)).slice(0, 24) };
}
const GECE = ['', 'biri', 'ikiyi', 'üçü', 'dördü', 'beşi', 'altıyı', 'yediyi', 'sekizi', 'dokuzu', 'onu', 'on biri', 'on ikiyi'];
const KALA = ['', 'bire', 'ikiye', 'üçe', 'dörde', 'beşe', 'altıya', 'yediye', 'sekize', 'dokuza', 'ona', 'on bire', 'on ikiye'];
const YALIN = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];
const DK = { 5:'beş', 10:'on', 20:'yirmi', 25:'yirmi beş' };
/** Saatin söylenişi: “yediyi çeyrek geçiyor”. Beşer dakikalık adımlar içindir. */
export function saatSoyle(dk){
  const s = Math.floor(dk / 60) % 12 || 12, d = dk % 60, sonra = s % 12 + 1;
  if(!d) return 'Saat ' + YALIN[s];
  if(d === 30) return s === 12 ? 'Saat yarım' : `Saat ${YALIN[s]} buçuk`;
  if(d === 15) return `Saat ${GECE[s]} çeyrek geçiyor`;
  if(d === 45) return `Saat ${KALA[sonra]} çeyrek var`;
  return d < 30 ? `Saat ${GECE[s]} ${DK[d]} geçiyor` : `Saat ${KALA[sonra]} ${DK[60 - d]} var`;
}
/** Sayı Yolu tahtaları: son kare, bir sıradaki kare sayısı, zarın yüzleri. adim: her kareye tek tek dokunulur. */
export const YOLLAR = {
  10:{ ad:'1–10', son:10, sut:5, zar:[1, 2], adim:true, prog:'MAB.1@36-48:ab MAB.1@48-60:aç MAB.1@60-72:aç' },
  20:{ ad:'1–20', son:20, sut:5, zar:[1, 2, 3], adim:true, prog:'MAB.1@60-72:aç 1.1.5 1.2.2:b' },
  100:{ ad:'1–100', son:100, sut:10, zar:[1, 2, 3, 10, 10, 20], prog:'2.1.3 2.1.4:a 2.2.2:b' },
  kesir:{ ad:'Kesirli', son:20, sut:4, zar:[1, 2, 3], kesir:true, prog:'3.1.9:ab 4.1.6:ab' },
};
/** Sayı Yolu’nda yıldızlı (sorulu) kareler */
export const yildiz = (y, n) => n > 1 && n < YOLLAR[y].son && (String(y) === '100' ? n % 7 === 0 && n < 91 : n % 5 === 0);
/** Çeyrek çeyrek ilerleyen yolda n. karenin yazısı */
export const KESIR = (n) => { const b = Math.floor(n / 4), k = n % 4; return !k ? String(b) : (b ? b + ' ' : '') + ['', '1/4', '2/4', '3/4'][k]; };
