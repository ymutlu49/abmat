/* ABMATO — Çıktı oyunları: tur (round) kurucuları ve sınıflar arasında ortak üreteçler.
   Her üreteç çağrıldığında yeni sayılarla bir tur döndürür. Görünüm: js/views/OyunView.js
   Tur türleri: sec (tek seçim), cok (birden çok), sira, esle, ayir (kutulara ayırma), dog (sayı doğrusu),
   sayi (yazma), boya (kare boyama), yol (robot), tahmin (tahmin et–say–karşılaştır), yap (ekransız görev). */
import { V } from './oyun-gorsel.js';

export const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const bir = (L) => L[r(0, L.length - 1)];
export const kar = (L) => { const a = [...L]; for(let i = a.length - 1; i > 0; i--){ const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const al = (L, n) => kar(L).slice(0, n);
export const aralik = (n, f = (i) => i) => Array.from({ length:n }, (_, i) => f(i));
/** 12345 → "12 345" (dört basamakta da boşluk: programdaki yazım) */
/** Programdaki yazım: 1000 bitişik; 10 000 ve sonrası aralıklı (satırda bölünmeyen boşlukla). */
export const bs = (n) => Math.abs(n) < 1e4 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
export function oku(n){
  if(n === 0) return 'sıfır';
  const uc = (k) => [k >= 100 ? (k >= 200 ? BIR[Math.floor(k / 100)] + ' ' : '') + 'yüz' : '', ON[Math.floor(k / 10) % 10], BIR[k % 10]].filter(Boolean).join(' ');
  const b = Math.floor(n / 1000), k = n % 1000;
  return [b ? (b === 1 ? 'bin' : uc(b) + ' bin') : '', uc(k)].filter(Boolean).join(' ');
}

/** n'ye yakın, birbirinden ve n'den farklı k çeldirici */
export function yk(n, k = 3, min = 0, max = 1e9, fark = [1, 2, 10, 3, 5]){
  const s = new Set();
  for(const f of kar(fark.slice(0, 3)).concat(fark.slice(3), [4, 6, 7, 8, 9, 11, 12, 20])) for(const i of kar([1, -1])){
    const x = n + i * f; if(x >= min && x <= max && x !== n && s.size < k) s.add(x);
  }
  return [...s];
}

export const S = (soru, dogru, yanlis, acik, gorsel = '') => {
  const d = String(dogru), y = [...new Set(yanlis.map(String))].filter((x) => x !== d).slice(0, 3);
  const secenek = kar([d, ...y]);
  return { tip:'sec', soru, gorsel, secenek, dogru:secenek.indexOf(d), acik };
};
export const C = (soru, dogrular, yanlislar, acik, gorsel = '') => {
  const d = [...new Set(dogrular.map(String))], secenek = kar([...d, ...[...new Set(yanlislar.map(String))].filter((x) => !d.includes(x))]);
  return { tip:'cok', soru, gorsel, secenek, dogru:d.map((x) => secenek.indexOf(x)).sort((a, b) => a - b), acik };
};
export const Sr = (soru, ogeler, acik, uc = ['önce', 'sonra']) => ({ tip:'sira', soru, ogeler:ogeler.map(String), acik, uc });
export const E = (soru, cift, acik) => ({ tip:'esle', soru, cift:cift.map((c) => c.map(String)), acik });
export const A = (soru, kutu, oge, acik) => ({ tip:'ayir', soru, kutu, oge:kar(oge), acik });
export const D = (soru, min, max, hedef, tol, acik, etiket = 0) => ({ tip:'dog', soru, min, max, hedef, tol, acik, etiket });
export const N = (soru, cevap, acik, gorsel = '', birim = '') => ({ tip:'sayi', soru, cevap, acik, gorsel, birim });
export const B = (soru, o, acik) => ({ tip:'boya', soru, on:[], ...o, acik });
export const Y = (soru, o, acik) => ({ tip:'yol', soru, engel:[], ...o, acik });
export const T = (soru, gorsel, cevap, max, acik, birim = '') => ({ tip:'tahmin', soru, gorsel, cevap, max, acik, birim });
export const Yap = (soru, ipucu, bitince = 'Yaptık') => ({ tip:'yap', soru, ipucu, bitince });

export const kesir = (a, b) => `<span class="og-kesir"><b>${a}</b><b>${b}</b></span>`;
export const tam = (t, a, b) => `<span class="og-kesir-t">${t} ${kesir(a, b)}</span>`;
const ISIM = ['Elif', 'Can', 'Zeynep', 'Baran', 'Defne', 'Mert', 'Rojin', 'Ali', 'Ece', 'Umut'];
export const isim = (n = 1) => n === 1 ? bir(ISIM) : al(ISIM, n);
const NES = [['🍎', 'elma'], ['🍓', 'çilek'], ['🍪', 'kurabiye'], ['✏️', 'kalem'], ['🎈', 'balon'], ['🚗', 'araba'], ['🥚', 'yumurta'], ['🍋', 'limon']];
export const nesne = (n = 1) => n === 1 ? bir(NES) : al(NES, n);

/* ————————————————— Ortak üreteçler ————————————————— */

/** Tahmin edip saymak (nesne sayısı) */
export const cokluk = (max) => {
  const alt = max === 20 ? 8 : Math.round(max * .3), obek = max === 20 ? 5 : 10;
  return {
    a:() => { const n = r(alt, Math.round(max * .7)), yarim = Math.max(2, Math.round(n / 3)), iki = Math.min(Math.round(max * 1.25), n * 2);
      return S(`Bu resme bak. Hangisinde <b>aşağı yukarı aynı kadar</b> nokta var?`, V.nokta(n, 'og-b'), [V.nokta(yarim, 'og-b'), V.nokta(iki, 'og-b')], 'Tek tek saymadın; ne kadar sık ve ne kadar yayılmış olduğuna baktın.', V.nokta(n)); },
    b:() => { const n = r(alt, max); return T(`Önce gözünle ${obek} noktalık bir öbek bul. Sonra <b>böyle kaç öbek var</b>, düşün. Kaç nokta var dersin?`, V.nokta(n), n, Math.round(max * 1.2), `${obek} noktalık öbekleri düşünmek, tek tek saymadan yaklaşmanı sağlar.`, 'nokta'); },
    c:() => { const n = r(alt, max), yakin = bir([true, false]), a = isim(), t = yakin ? n + bir([-1, 1]) * r(1, max === 20 ? 1 : 3) : Math.max(2, n < max * .6 ? n + Math.round(max * .5) : Math.round(n / 3));
      return S(`${a} “${t} tane var” dedi. Sayınca <b>${n}</b> çıktı. Bu tahmin nasıldı?`, yakin ? 'Gerçeğe yakın' : 'Gerçekten uzak', ['Gerçeğe yakın', 'Gerçekten uzak', 'Tam isabet'], `Arada ${Math.abs(t - n)} fark var. Tahminin tam tutması gerekmez; yakın olması yeter.`, V.nokta(n)); },
  };
};

/** Aynı niceliğin farklı gösterimleri */
export const temsil = (g) => {
  const yeni = () => g === 2 ? r(21, 99) : g === 3 ? r(1, 4) * 100 + r(1, 6) * 10 + r(1, 9) : r(1, 9) * 1000 * bir([1, 10, 100]) + r(1, 9) * 100 + r(1, 9) * 10 + r(1, 9);
  const goster = (n) => n < 1000 ? V.blok(n) : (() => { const R = String(n).split(''); return V.tablo(R.map((_, i) => bs(10 ** (R.length - 1 - i))), [R.map((d) => `<span class="og-pul">${'<i></i>'.repeat(+d)}</span>`)]); })();
  const acil = (n) => String(n).split('').map((d, i, L) => +d * 10 ** (L.length - 1 - i)).filter(Boolean).map(bs).join(' + ');
  const karma = (n) => { const s = String(n), L = new Set(); for(let i = 0; i < 20 && L.size < 3; i++){ const x = +kar(s.split('')).join(''); if(x !== n && String(x).length === s.length) L.add(x); } for(const x of yk(n, 3, 10, 999999, [10, 100, 20])) if(L.size < 3) L.add(x); return [...L]; };
  return {
    a:() => { const L = new Set(); while(L.size < 3) L.add(yeni()); return E('Aynı sayıyı gösterenleri eşleştir.', [...L].map((n) => [g < 4 ? goster(n) : bs(n), acil(n)]), 'Bir sayı bloklarla, tabloyla ya da toplam biçiminde gösterilebilir. Değeri değişmez.'); },
    b:() => { const n = yeni(); return S('Resim hangi sayıyı gösteriyor?', bs(n), karma(n).map(bs), n % 10 ** (String(n).length - 1) ? `${acil(n)} = ${bs(n)}` : `${oku(n)}: ${bs(n)}`, goster(n)); },
    c:() => { const n = yeni(); return Math.random() < .5 ? S(`<b>${oku(n)}</b> sayısı nasıl yazılır?`, bs(n), karma(n).map(bs), `${oku(n)}: ${bs(n)}`) : S(`<b>${bs(n)}</b> nasıl okunur?`, oku(n), karma(n).map(oku), `${bs(n)}: ${oku(n)}`); },
  };
};

const BAS = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler'];
export const basamak = (g) => {
  const u = { 2:2, 3:3, 4:5 }[g];
  const yeni = () => { const R = al([1, 2, 3, 4, 5, 6, 7, 8, 9], u + (g === 4 ? r(0, 1) : 0)); return [+R.join(''), R]; };
  return {
    a:() => { const [n, R] = yeni(), i = r(0, R.length - 1), ad = BAS[R.length - 1 - i];
      if(g === 4 && Math.random() < .4) return S(`<b>${bs(n)}</b> sayısının <b>binler bölüğü</b> hangisi?`, Math.floor(n / 1000), [n % 1000, Math.floor(n / 100), Math.floor(n / 10000)], 'Sağdan üç basamak birler bölüğü, sonraki basamaklar binler bölüğüdür.');
      return S(`<b>${bs(n)}</b> sayısında <b>${ad}</b> basamağında hangi rakam var?`, R[i], R.filter((_, j) => j !== i).concat(R.length < 3 ? [0] : []), `Sağdan sola: ${BAS.slice(0, R.length).join(', ')}.`, V.basamak(n)); },
    b:() => { const [n, R] = yeni();
      if(g < 4 && Math.random() < .5){ const o = r(1, 6), b = r(11, 19); return g === 2 ? N(`<b>${o} onluk ve ${b} birlik</b> kaç eder?`, o * 10 + b, `${b} birliğin 10 tanesi bir onluk daha yapar: ${o * 10} + ${b} = ${o * 10 + b}`) : N(`<b>${o} yüzlük ve ${b} onluk</b> kaç eder?`, o * 100 + b * 10, `10 onluk bir yüzlük yapar: ${o * 100} + ${b * 10} = ${o * 100 + b * 10}`); }
      const i = r(0, R.length - 2), d = R[i] * 10 ** (R.length - 1 - i);
      return S(`<b>${bs(n)}</b> sayısındaki <b>${R[i]}</b> rakamı kaç değerindedir?`, bs(d), [R[i], d * 10, d / 10].map(bs), `${R[i]} rakamı ${BAS[R.length - 1 - i]} basamağında; değeri ${bs(d)}.`); },
  };
};

/** Ritmik sayma */
export const ritmik = (g) => {
  const K = g === 2 ? [[2, 20], [3, 30], [4, 40], [5, 100]] : [[6, 60], [7, 70], [8, 80], [9, 90]];
  return {
    a:() => { const [k] = bir(g === 2 ? K : K.slice(0, 3)), sat = g === 2 ? 3 : 4, et = Object.fromEntries(aralik(sat * 10, (i) => [i, i + 1]));
      return B(`Tabloda <b>${k}</b> sayısından başlayıp <b>${k}’${{ 2:'şer', 3:'er', 4:'er', 5:'er', 6:'şar', 7:'şer', 8:'er' }[k]}</b> sayarken söylediğin sayıları boya.`, { w:10, h:sat, et, on:[k - 1], hedef:aralik(Math.floor(sat * 10 / k) - 1, (i) => (i + 2) * k - 1) }, 'Boyadığın kareler bir desen oluşturdu. Deseni gördün mü?'); },
    b:() => { const [k, m] = bir(g === 3 && Math.random() < .4 ? [[10, 1000], [100, 1000]] : K), geri = bir([true, false]), n = Math.min(5, Math.floor(m / k) - 1), b = r(1, Math.floor(m / k) - n), L = aralik(n, (i) => (b + i) * k); if(geri) L.reverse();
      const i = r(1, n - 1); return N(`Hangi sayı eksik? <b class="og-dizim">${L.map((x, j) => j === i ? '?' : bs(x)).join(', ')}</b>`, L[i], `Her adımda ${k} ${geri ? 'azalıyor' : 'artıyor'}.`); },
    c:() => { if(g === 2 && Math.random() < .4) return S('Beşerli sayarken sayıların <b>son rakamı</b> hep ne olur?', '5 ya da 0', ['Hep 5', 'Hep çift', 'Her rakam olabilir'], '5, 10, 15, 20, 25… Son rakam 5 ve 0 diye sırayla gider.');
      const [k, m] = bir(K), kat = r(2, Math.floor(m / k) - 1) * k, d = al(aralik(Math.floor(m / k), (i) => (i + 1) * k).filter((x) => x !== kat), 2), y = kat + bir([-1, 1]);
      return S(`Sıfırdan başlayıp hep <b>${k}</b> ekleyerek sayıyorum. Hangi sayıyı <b>söylemem</b>?`, y, [kat, ...d], `Söylediklerim hep ${k} sayısının katlarıdır; ${y} onlardan biri değil.`); },
  };
};

/** Sayı ve şekil örüntüleri (2.1.5, 3.1.7) */
export const oruntu = (g) => {
  const K = g === 2 ? [2, 3, 4, 5, 10] : [6, 7, 8, 9, 4];
  const kur = () => { const k = bir(K), b = r(1, 9), art = Math.random() < .7; const L = aralik(5, (i) => b + i * k); return { k, art, L:art ? L : L.reverse() }; };
  const ad = (k, a) => `Her adımda ${k} ${a ? 'artıyor' : 'azalıyor'}`;
  return {
    a:() => { const { k, art, L } = kur(); return S(`<b class="og-dizim">${L.slice(0, 4).join(', ')}, …</b><br>Kuralı ne olabilir?`, ad(k, art), [ad(k + 1, art), ad(k, !art), ad(k - 1, art)], `Yan yana duran sayıların farkına bak: hep ${k}.`); },
    b:() => { const k = bir(g === 2 ? [2, 3] : [3, 4]), b = r(1, 3); return N(`Kule örüntüsü: ${aralik(3, (i) => b + i * k).join(', ')} kare. Kural aynı giderse <b>5. kulede</b> kaç kare olur?`, b + 4 * k, `Sırayla: ${aralik(5, (i) => b + i * k).join(', ')}`, V.boy(aralik(3, (i) => b + i * k))); },
    c:() => { const { k, art, L } = kur(), uy = Math.random() < .4, i = r(2, 3), M = [...L]; if(!uy) M[i] += bir([1, -1]);
      return S(`${isim()} “${ad(k, art)}” dedi. Dizi: <b class="og-dizim">${M.join(', ')}</b><br>Kural bu diziye uyuyor mu?`, uy ? 'Evet, her adımda uyuyor' : 'Hayır, bir adımda bozuluyor', ['Evet, her adımda uyuyor', 'Hayır, bir adımda bozuluyor'], uy ? `Bütün farklar ${k}.` : `${M[i]} yerine ${L[i]} olmalıydı.`); },
    ç:() => { const { k, art, L } = kur(); return S(`Bu örüntüyü en iyi hangi cümle anlatır?<br><b class="og-dizim">${L.join(', ')}</b>`, `${L[0]} ile başlar, her adımda ${k} ${art ? 'artar' : 'azalır'}`, [`${L[0]} ile başlar, her adımda ${k} ${art ? 'azalır' : 'artar'}`, `Bütün sayılar ${k} ile biter`, `${L[1]} ile başlar, her adımda ${k + 1} ${art ? 'artar' : 'azalır'}`], 'İyi bir kural hem nereden başladığını hem ne değiştiğini söyler.'); },
    d:() => { const k = bir(K), v = r(6, 9) * k, var_ = Math.random() < .5, x = var_ ? v : v + 1;
      return S(`Örüntü: <b class="og-dizim">${k}, ${2 * k}, ${3 * k}, ${4 * k}, …</b><br>Böyle giderse <b>${x}</b> bu örüntüde olur mu?`, var_ ? 'Olur' : 'Olmaz', ['Olur', 'Olmaz'], `Dizi ${k} sayısının katlarından oluşuyor: … ${v - k}, ${v}, ${v + k} …`); },
  };
};

/** Toplama–çıkarma: ögeler, ilişki, tahmin ve zihinden işlem */
export const islem = (g) => {
  const yeni = () => g === 1 ? [r(2, 9), r(2, 9)] : g === 2 ? [r(1, 5) * 10 + r(1, 9), r(1, 3) * 10 + r(1, 9)] : [r(12, 60) * 10 + r(1, 9), r(11, 35) * 10 + r(1, 9)];
  const Bi = g === 3 ? 100 : 10, yuv = (x) => Math.round(x / Bi) * Bi;
  return {
    a:() => { let a, b; do { [a, b] = yeni(); } while(a === b); const t = a + b; return Math.random() < .5 ? C(`<b>${a} + ${b} = ${t}</b><br><b>Toplananlar</b> hangileri?`, [a, b], [t, t + 1], `Toplananlar ${a} ve ${b}; ${t} ise toplamdır.`) : S(`<b>${t} − ${b} = ${a}</b><br><b>Eksilen</b> hangisi?`, t, [b, a, t + 1], `${t} eksilen, ${b} çıkan, ${a} farktır.`); },
    b:() => { const [a, b] = yeni(), t = a + b; return N(`<b>${a} + ${b} = ${t}</b> olduğunu biliyorsun.<br>Öyleyse <b>${t} − ${b}</b> kaçtır?`, a, 'Eklediğini geri alırsan başladığın sayıya dönersin.'); },
    c:() => { if(g === 1){ const b = r(3, 9); return S(`<b>9 + ${b}</b> için önce kolayını düşün: <b>10 + ${b} = ${10 + b}</b>.<br>9 + ${b} bundan ne kadar farklı?`, `1 eksik, yani ${9 + b}`, [`1 fazla, yani ${11 + b}`, `Aynı, yani ${10 + b}`], '9, 10’dan 1 eksik; toplam da 1 eksik olur.'); }
      let a, b; do { [a, b] = yeni(); } while(yuv(a) === a || yuv(a) + yuv(b) === a + b); const t = yuv(a) + yuv(b), s = a + b;
      return S(`<b>${a} + ${b}</b><br>${Bi === 10 ? 'Onluklara' : 'Yüzlüklere'} yuvarlayıp tahmin et: <b>${yuv(a)} + ${yuv(b)} = ${t}</b>. Tam sonuç <b>${s}</b>. Tahmin ile sonuç arasında ne kadar fark var?`, Math.abs(t - s), yk(Math.abs(t - s), 3, 1), `${Math.max(t, s)} − ${Math.min(t, s)} = ${Math.abs(t - s)}. Yuvarlarken biraz ${t > s ? 'büyüttün' : 'küçülttün'}.`); },
    ç:() => { const [a, b] = yeni(), s = a + b, dogru = Math.random() < .4, x = dogru ? s : s + (g === 1 ? 12 : g === 2 ? bir([40, 50]) : bir([300, 400])), th = g === 1 ? (s > 10 ? '10’dan biraz çok' : '10’dan çok değil') : `aşağı yukarı ${yuv(a) + yuv(b)}`;
      return S(`<b>${a} + ${b}</b> için tahmin: <b>${th}</b>. ${isim()} sonucu <b>${x}</b> buldu. Bu sonuç tahmine uyuyor mu?`, dogru ? 'Uyuyor' : 'Uymuyor, yeniden bakmalı', ['Uyuyor', 'Uymuyor, yeniden bakmalı'], dogru ? 'Sonuç tahmine yakın; akla yatkın.' : `Doğru sonuç ${s}. Tahmin, büyük yanlışları yakalamana yarar.`); },
  };
};

/** Toplama ile çıkarmanın ilişkisi (1.2.4, 2.2.3) */
export const ters = (g) => { const yeni = () => g === 1 ? [r(2, 9), r(2, 9)] : [r(12, 48), r(11, 39)]; return {
  a:() => { const [a, b] = yeni(), t = a + b; return S(`Otobüste ${a} kişi vardı, ${b} kişi bindi: <b>${a} + ${b} = ${t}</b>. Aynı ${b} kişi inerse otobüste kaç kişi kalır?`, a, [b === a ? a + 1 : b, t, t + b], 'Binenler inince başladığın sayıya dönersin. Çıkarma, toplamayı geri alır.'); },
  b:() => { const L = new Set(), P = []; while(P.length < 3){ const [a, b] = yeni(); if(!L.has(a + b)){ L.add(a + b); P.push([`${a} + ${b} = ${a + b}`, `${a + b} − ${b} = ${a}`]); } } return E('Her toplamayı onu geri alan çıkarmayla eşleştir.', P, 'Toplam çıkarmada en başa geçer; eklenen sayı çıkarılır.'); },
  c:() => { const [a, b] = yeni(), t = a + b; return S(`<b>${t} − ${b} = ${a}</b> işlemini nasıl kontrol edersin?`, `${a} ile ${b} sayısını toplarım; ${t} çıkmalı`, [`${t} ile ${b} sayısını toplarım; ${a} çıkmalı`, `${a} sayısından ${b} çıkarırım; ${t} çıkmalı`], 'Kalanla çıkanı toplarsan başladığın sayıyı bulursun.'); },
}; };

/** Eşit işareti */
export const esit = (g) => {
  const cift = () => { if(g > 1 && Math.random() < .6){ const [a, b, c, d] = bir([[2, 6, 3, 4], [4, 5, 2, 10], [3, 8, 4, 6], [2, 9, 3, 6], [4, 4, 2, 8], [5, 4, 2, 10], [2, 12, 3, 8], [6, 5, 3, 10], [4, 10, 5, 8]].filter((x) => g > 2 || x[0] * x[1] <= 24)); return [`${a} × ${b}`, `${c} × ${d}`, a * b]; }
    const t = g === 1 ? r(6, 18) : g === 2 ? r(30, 90) : r(200, 900), a = r(2, t - 2); let c; do { c = r(2, t - 2); } while(c === a || c === t - a); return [`${a} + ${t - a}`, `${c} + ${t - c}`, t]; };
  return {
    a:() => { const [x, y, t] = cift(), [z, , u] = cift(); return C('<b>Doğru</b> yazılmış eşitliklerin hepsini seç.', [`${x} = ${t}`, `${t} = ${x}`, `${x} = ${y}`], [`${z} = ${u + (g === 1 ? 1 : 2)}`, `${x} = ${t + 1}`], 'Eşit işareti “sonuç gelecek” demek değildir; iki yanın aynı değerde olduğunu söyler.'); },
    b:() => { if(g === 1 || Math.random() < .4){ const t = g === 1 ? r(7, 18) : g === 2 ? r(30, 90) : r(150, 600), a = r(3, t - 3), k = r(1, Math.min(g === 1 ? 3 : 9, a - 1)); return N(`Kutuya ne gelirse iki yan eşit olur?<br><b class="og-dizim">${a} + ${t - a} = ${a - k} + ▢</b>`, t - a + k, `Bir yan ${k} azaldıysa öbür sayı ${k} artmalı. İki yan da ${t}.`); }
      const [x, y, t] = cift(), m = y.match(/(\d+) (.) (\d+)/); return N(`Kutuya ne gelirse iki yan eşit olur?<br><b class="og-dizim">${x} = ${m[1]} ${m[2]} ▢</b>`, +m[3], `İki yan da ${t} olmalı.`); },
    c:() => { const [x, y, t] = cift(); return S(`<b class="og-dizim">${x} = ${y}</b><br>Bunu hangi cümle doğru anlatır?`, 'Sayılar farklı ama iki yanın değeri aynı', ['İki yandaki sayılar aynı', `Sağ yan, sol yandan daha büyük`, 'Eşit işaretinden sonra yalnız sonuç yazılır'], `İki yan da ${t}. Eşitlik bir terazinin dengede olması gibidir.`); },
  };
};

/** Çarpma–bölme muhakemesi (2.2.5, 3.2.3) */
export const carpma = (g) => { const yeni = () => g === 2 ? [r(2, 5), r(2, 5)] : [r(3, 9), r(3, 9)]; return {
  a:() => { const [a, b] = yeni(), t = a * b; return bir([
    () => S(`<b>${a} × ${b} = ${t}</b><br><b>Çarpım</b> hangisi?`, t, [a, b, a + b], `${a} ve ${b} çarpan, ${t} çarpımdır.`, V.dizi(a, b, '🔵')),
    () => S(`<b>${t} ÷ ${a} = ${b}</b><br><b>Bölünen</b> hangisi?`, t, [a, b, t + a], `${t} bölünen, ${a} bölen, ${b} bölümdür.`),
  ])(); },
  b:() => { const [a, b] = yeni(), t = a * b; return N(`<b>${a} × ${b} = ${t}</b> olduğunu biliyorsun.<br>Öyleyse <b>${t} ÷ ${a}</b> kaçtır?`, b, `${a} sıra, her sırada ${b} tane. Çarpma ile bölme birbirini geri alır.`, V.dizi(a, b, '🔵')); },
  c:() => { const b = g === 2 ? r(2, 5) : r(3, 9); return g === 2 ? S(`4 × ${b} için önce 2 × ${b} düşün: <b>${2 * b}</b>. Sonra bunun iki katını al. <b>4 × ${b}</b> kaç eder?`, 4 * b, yk(4 * b, 3, 1), `${2 * b} + ${2 * b} = ${4 * b}`) : S(`<b>9 × ${b}</b> için önce tahmin et: 10 × ${b} = <b>${10 * b}</b>. Tam sonuç hangisi?`, 9 * b, [10 * b, 11 * b, 9 * b + 1], `Bir tane ${b} fazla saydın: ${10 * b} − ${b} = ${9 * b}`); },
  ç:() => { const a = g === 2 ? r(3, 4) : r(5, 8), b = g === 2 ? r(3, 5) : r(6, 9), a1 = a - 1; return S(`${isim()} <b>${a} × ${b} = ${a * b}</b> sonucunu aklından buldu. Hangi açıklama doğru?`, `${a1} × ${b} = ${a1 * b}; bir tane ${b} daha ekledim`, [`${a} ile ${b} sayısını topladım`, `${a1} × ${b} = ${a1 * b}; 1 ekledim`], `${a1 * b} + ${b} = ${a * b}. Bir sıra daha, ${b} tane daha demektir.`, V.dizi(a, b, '🟠')); },
}; };

/** Sayıları sıralama ve yuvarlama (3.1.3, 4.1.3) */
export const sirala = (g) => { const yeni = () => g === 3 ? r(101, 989) : r(1101, 9899); return {
  a:() => { if(g === 4){ const a = r(11111, 899999), b = bir([a + bir([-1, 1]) * 10 ** r(1, 4), a]); return S(`Araya hangi işaret gelir?<br><b class="og-dizim">${bs(a)} ▢ ${bs(b)}</b>`, a > b ? '&gt;' : a < b ? '&lt;' : '=', ['&gt;', '&lt;', '='], a === b ? 'Sayılar aynı.' : `Soldan başlayıp ilk farklı basamağa bakılır; büyük olan ${bs(Math.max(a, b))}. İşaretin açık ağzı büyük sayıya bakar.`); }
    const L = new Set([yeni()]), k = [...L][0]; for(const x of yk(k, 3, 100, 999, [10, 100, 1])) L.add(x); return Sr('Küçükten büyüğe sırala.', [...L].sort((x, y) => x - y), 'Önce yüzler, sonra onlar, sonra birler basamağına bakılır.', ['en küçük', 'en büyük']); },
  b:() => { const n = yeni(), Bi = bir(g === 3 ? [10, 100] : [100, 1000]), a = Math.floor(n / Bi) * Bi; if(n === a) return sirala(g).b(); return S(`<b>${bs(n)}</b> hangi iki ${{ 10:'onluğun', 100:'yüzlüğün', 1000:'binliğin' }[Bi]} arasında?`, `${bs(a)} ile ${bs(a + Bi)}`, [`${bs(a - Bi)} ile ${bs(a)}`, `${bs(a + Bi)} ile ${bs(a + 2 * Bi)}`], `${bs(a)} &lt; ${bs(n)} &lt; ${bs(a + Bi)}`); },
  c:() => { const Bi = g === 3 ? 100 : 1000, a = r(2, 7) * Bi, u = Bi / 100, al1 = new Set(), al2 = new Set(); while(al1.size < 3) al1.add(a + r(3, 46) * u + (u > 1 ? r(1, 9) : 0)); while(al2.size < 3) al2.add(a + r(54, 97) * u + (u > 1 ? r(1, 9) : 0)); return A(`Sayıları en yakın ${g === 3 ? 'yüzlüğe' : 'binliğe'} götür.`, [bs(a), bs(a + Bi)], [...[...al1].map((x) => [bs(x), 0]), ...[...al2].map((x) => [bs(x), 1])], `Ortası ${bs(a + Bi / 2)}. Ortadan küçükler ${bs(a)}, büyükler ${bs(a + Bi)} sayısına daha yakındır.`); },
  ç:() => { if(g === 4){ const b = r(2, 98), k = r(1, 9) * 100, n = b * 1000 + k; return S(`<b>${bs(n)}</b> sayısının bölükleri hangisi?`, `Binler bölüğü ${b}, birler bölüğü ${k}`, [`Binler bölüğü ${k}, birler bölüğü ${b}`, `Binler bölüğü ${b * 10}, birler bölüğü ${k / 10}`], `${bs(n)}: ${oku(b)} bin ${oku(k)}`); }
    let n; do { n = yeni(); } while(n % 10 === 5 || n % 10 === 0); const y = Math.round(n / 10) * 10; return S(`<b>${n}</b> en yakın onluğa göre yaklaşık kaçtır?`, y, [y + (y > n ? -10 : 10), Math.round(n / 100) * 100, y + (y > n ? 10 : -10)], `${n}, ${y} sayısına ${Math.abs(n - y)} adım uzakta.`); },
}; };

/** Tahmin–ölçme–yargı üçlüsünün son adımı */
export const yargi = (birim, lo, hi, ne) => () => { const n = r(lo, hi), y = Math.random() < .5, t = y ? n + bir([-1, 1]) : (n > (lo + hi) / 2 ? Math.max(1, Math.round(n / 3)) : n * 3); return S(`${isim()} ${ne} için “<b>${t} ${birim}</b>” dedi. Ölçünce <b>${n} ${birim}</b> çıktı. Tahmin nasıldı?`, y ? 'Yakın bir tahmin' : 'Uzak bir tahmin; yeniden düşünmeli', ['Yakın bir tahmin', 'Uzak bir tahmin; yeniden düşünmeli'], `Arada ${Math.abs(n - t)} ${birim} var.`); };

/** Problem çözmenin on adımı (2.2.1, 3.2.6, 4.2.7) */
export const problem = (g) => {
  const yeni = () => { const a = isim(), [e, n] = nesne();
    if(g === 2) return Math.random() < .5 ? (() => { const x = r(21, 48), y = r(12, 39); return { a, e, n, x, y, op:'+', s:x + y, m:`${a} sabah ${x}, öğleden sonra ${y} ${n} saydı. Toplam kaç ${n} saydı?`, ist:`Toplam kaç ${n} olduğu`, ver:[`Sabah ${x} ${n}`, `Öğleden sonra ${y} ${n}`], isl:`${x} + ${y}`, yan:[`${x} − ${y}`, `${y} × 2`] }; })()
      : (() => { const y = r(12, 35), s = r(14, 45), x = y + s; return { a, e, n, x, y, op:'−', s, m:`Kutuda ${x} ${n} vardı. ${y} tanesi dağıtıldı. Kutuda kaç ${n} kaldı?`, ist:`Kutuda kaç ${n} kaldığı`, ver:[`Kutuda ${x} ${n} vardı`, `${y} tanesi dağıtıldı`], isl:`${x} − ${y}`, yan:[`${x} + ${y}`, `${y} + ${y}`] }; })();
    if(Math.random() < .5){ const p = r(3, g === 3 ? 6 : 9), k = g === 3 ? r(4, 9) : r(12, 25), d = r(3, 9); return { a, e, n, x:p, y:k, z:d, op:'×−', s:p * k - d, ara:p * k, m:`Rafta ${p} kutu var. Her kutuda ${k} ${n} var. ${d} ${n} satıldı. Geriye kaç ${n} kaldı?`, ist:`Geriye kaç ${n} kaldığı`, ver:[`${p} kutu`, `Her kutuda ${k} ${n}`, `${d} ${n} satıldı`], isl:`${p} × ${k} − ${d}`, yan:[`${p} + ${k} − ${d}`, `${p} × ${k} + ${d}`] }; }
    const k = r(3, g === 3 ? 6 : 8), s = g === 3 ? r(4, 9) : r(12, 24), t = k * s, x = r(Math.ceil(t / 3), Math.floor(t * 2 / 3)), y = t - x; return { a, e, n, x, y, z:k, op:'+÷', s, ara:t, m:`${a} ${x}, kardeşi ${y} ${n} getirdi. Hepsini ${k} arkadaşa eşit dağıttılar. Bir arkadaş kaç ${n} aldı?`, ist:`Bir arkadaşın kaç ${n} aldığı`, ver:[`${a} ${x} ${n} getirdi`, `Kardeşi ${y} ${n} getirdi`, `${k} arkadaşa eşit dağıtıldı`], isl:`(${x} + ${y}) ÷ ${k}`, yan:[`(${x} + ${y}) × ${k}`, `${x} − ${y} − ${k}`] };
  };
  const H = (p) => `<span class="og-hikaye">${p.e} ${p.m}</span>`;
  return {
    a:() => { const p = yeni(); return A(`${H(p)}Ne biliyoruz, ne arıyoruz?`, ['Biliyoruz', 'Arıyoruz'], [...p.ver.map((v) => [v, 0]), [p.ist, 1]], 'Önce bilinenleri, sonra aranan şeyi ayırmak çözümün yarısıdır.'); },
    b:() => { const p = yeni(), L = { '+':'İki parçayı birleştiriyoruz: toplama', '−':'Bütünden bir parça ayrılıyor: çıkarma', '×−':'Önce eş grupları bulmak için çarpma, sonra çıkarma', '+÷':'Önce hepsini toplama, sonra eşit paylaştırma' }; return S(`${H(p)}Hangi düşünce bu probleme uyar?`, L[p.op], Object.values(L).filter((x) => x !== L[p.op]), `Hikâyede ne olduğuna baktın. İşlem: ${p.isl}`); },
    c:() => { const p = yeni(); return S(`${H(p)}Bunu matematik diliyle nasıl yazarız?`, p.isl, p.yan, `${p.isl} = ${p.s}`); },
    ç:() => { const p = yeni(); return Yap(`${H(p)}Bu problemi <b>kendi sözlerinle</b>, sayıları söylemeden anlat: Ne oldu? Ne soruluyor?`, `Anlatırken resim çizebilir ya da nesne kullanabilirsin. Sayısız anlatabiliyorsan problemi anlamışsın demektir. Örnek: “${{ '+':'İki kez toplamış, hepsini merak ediyoruz.', '−':'Bir kısmı gitmiş, kalanı arıyoruz.', '×−':'Eşit dolu kutular var, birazı satılmış, kalanı arıyoruz.', '+÷':'Birleştirip eşit paylaşmışlar, bir kişinin payını arıyoruz.' }[p.op]}”`, 'Anlattım'); },
    d:() => { const p = yeni(), d = p.s < 10 ? p.s : Math.round(p.s / 10) * 10; return S(`${H(p)}Hesaplamadan söyle: sonuç hangisine <b>en yakın</b> olur?`, `${d} dolayında`, [`${d * 4} dolayında`, `${d * 10} dolayında`], `Tam sonuç ${p.s}. Tahminin, sonucun akla yatkın olup olmadığını görmene yarar.`); },
    e:() => { const p = yeni(); return N(`${H(p)}Bir yol seç ve çöz.`, p.s, p.ara ? `${p.op === '×−' ? `${p.x} × ${p.y} = ${p.ara}, ${p.ara} − ${p.z} = ${p.s}` : `${p.x} + ${p.y} = ${p.ara}, ${p.ara} ÷ ${p.z} = ${p.s}`}` : `${p.isl} = ${p.s}`, '', p.n); },
    f:() => { const p = yeni(), y = p.op === '+' ? [Math.abs(p.x - p.y), 'Toplamalı; iki miktar birleşiyor'] : p.op === '−' ? [p.x + p.y, 'Çıkarmalı; kutudan alınıyor'] : p.op === '×−' ? [p.x + p.y + p.z, 'Kutuları çarparak bulmalı'] : [p.ara * p.z, 'Toplamı bölmeli; paylaştırılıyor'];
      return S(`${H(p)}${isim()} <b>${y[0]}</b> buldu ama sonuç akla yatmıyor. Ne yapmalı?`, y[1], ['Aynı işlemi daha hızlı yapmalı', 'Sayıları tersten yazmalı'], `Uymayan yol değiştirilir. Doğru sonuç ${p.s}.`); },
    g:() => { const L = g === 2 ? (() => { const x = r(2, 6) * 10 + 9, y = r(12, 28); return [`${x} + ${y}`, x + y, `${x + 1} + ${y}, sonra 1 geri`, `${x} sayısından başlayıp ${y} kez birer sayma`]; })() : g === 3 ? (() => { const k = bir([4, 8]); return [`${k} × 25`, k * 25, `4 tane 25 bir 100 eder: ${k / 4} tane 100`, `${k} tane 25 sayısını tek tek birer sayma`]; })() : (() => { const k = r(3, 9); return [`19 × ${k}`, 19 * k, `20 × ${k}, sonra ${k} geri`, `19 sayısını birer birer ${k} kez sayma`]; })();
      return S(`<b>${L[0]} = ${L[1]}</b><br>İkisi de doğru sonucu verir. Hangi yol <b>daha kısa</b>?`, L[2], [L[3]], 'Kısa yol, sayıların birbirine yakınlığını kullanır.'); },
    ğ:() => { const L = g === 2 ? ['“1 ekle, yuvarla, 1 geri al” yolu', ['39 + 16', '49 + 25'], ['30 + 20', '42 + 11']] : g === 3 ? ['“4 tane 25, 100 eder” yolu', ['12 × 25', '4 × 25 + 7'], ['3 × 7', '6 × 9']] : ['“20 ile çarp, bir tanesini geri al” yolu', ['19 × 5', '19 × 8'], ['12 × 5', '31 × 3']]; return C(`${L[0]} hangi işlemlerde <b>işe yarar</b>? Hepsini seç.`, L[1], L[2], 'Bir yol her soruya uymaz; hangi sayılarda işe yaradığını bilmek gerekir.'); },
    h:() => { const L = g === 2 ? (() => { const x = r(2, 6) * 10 + 9, y = r(11, 28); return [`“Sonu 9 olan sayıya ekleme yaparken bir sonraki onluğu kullanıp 1 geri alabilirim.”`, `${x} + ${y}`, `${x + 1} + ${y} = ${x + 1 + y}`, x + y]; })() : g === 3 ? (() => { const k = bir([8, 12, 16]); return ['“25 ile çarparken dörtlü gruplar yapabilirim.”', `${k} × 25`, `${k} içinde ${k / 4} tane dört var`, k * 25]; })() : (() => { const k = r(3, 8), y = bir([29, 39]); return ['“Sonu 9 olan sayıyla çarparken bir sonraki onlukla çarpıp bir tanesini geri alabilirim.”', `${y} × ${k}`, `${y + 1} × ${k} = ${(y + 1) * k}`, y * k]; })();
      return N(`${L[0]}<br>Yeni bir örnekle dene: <b>${L[1]}</b><br>İpucu: ${L[2]}`, L[3], `${L[1]} = ${L[3]}. Kural bu örnekte de tuttu.`); },
  };
};

/** Problem kurma (3.2.7, 4.2.8) */
export const kurma = (g) => ({
  a:() => { const L = bir([
    ['Bir kalemin fiyatını ve kaç kalem aldığını biliyorum.', 'Toplam ne ödeyeceğimi', ['Kasadaki kişinin adını', 'Kalemin rengini']],
    ['Kitabın kaç sayfa olduğunu ve günde kaç sayfa okuduğumu biliyorum.', 'Kaç günde bitireceğimi', ['Kitabı kimin yazdığını', 'Sayfaların kalınlığını']],
    ['Otobüse binen ve inen yolcuların sayısını biliyorum.', 'Yolcu sayısının ne kadar değiştiğini', ['Otobüsün hızını', 'Yolcuların nereye gittiğini']],
    ['Toplam yumurta sayısını ve bir kutuya kaç yumurta sığdığını biliyorum.', 'Kaç kutu gerektiğini', ['Yumurtaların tazeliğini', 'Kutunun rengini']],
  ]); return S(`${L[0]}<br>Bunlarla <b>neyi</b> bulabilirim?`, L[1], L[2], 'Bir problem, bilinenlerden aranana giden bir ilişki kurar.'); },
  b:() => { const a = r(3, 6), b = g === 3 ? r(4, 9) : r(12, 20), c = r(2, 9); return Math.random() < .5 ? S(`Hangi hikâye <b>${a} × ${b} + ${c}</b> işlemine uyar?`, `${a} paket var; her pakette ${b} bisküvi. Tabakta da ${c} bisküvi duruyor. Toplam kaç bisküvi var?`, [`${a} bisküvi vardı, ${b} tane daha aldım, ${c} tane yedim. Kaç kaldı?`, `${b} bisküviyi ${a} arkadaşa paylaştırdım. ${c} tane daha aldım.`], 'Çarpma eş grupları, toplama üstüne ekleneni anlatır.') : Yap(`Evde gördüğün bir şeyle <b>${a} × ${b} + ${c}</b> işlemine uyan bir problem kur ve birine sor.`, `Eş gruplar bul (raflar, paketler, sıralar), sonra üstüne ${c} tane ekle. Sorduğun kişi ${a * b + c} buluyorsa problemin tutuyor.`, 'Problemimi kurdum'); },
});

/** Yazılı toplama–çıkarma (3.2.2, 4.2.2) */
export const algoritma = (g) => { const k = g === 3 ? 1 : 10; return {
  a:() => { const a = r(21, 46) * 10 * k + r(5, 9), b = r(11, 24) * 10 * k + r(5, 9); return Sr(`<b>${bs(a)} + ${bs(b)}</b> işlemini yazarak yaparken adımları sırala.`, ['Aynı basamakları alt alta yaz', 'Birlikleri topla', '10 birliği bir onluk yapıp onluklara kat', `Onlukları, sonra yüzlükleri${g === 4 ? ' ve binlikleri' : ''} topla`], `Sonuç: ${bs(a + b)}. Küçük basamaktan başlanır, çünkü biriken onluk bir sonraki basamağa geçer.`); },
  b:() => { const b = r(11, 38) * 10 * k + r(5, 9), s = r(12, 45) * 10 * k + r(6, 9), a = b + s; return Math.random() < .5 ? N(`<b>${bs(a)} − ${bs(b)}</b> işlemini yap. Sonra sonucu ${bs(b)} ile toplayıp kontrol et.`, s, `Kontrol: ${bs(s)} + ${bs(b)} = ${bs(a)}`) : S(`<b>${bs(a)} − ${bs(b)}</b> işleminde birlikler yetmiyor (${a % 10} &lt; ${b % 10}). Ne yaparız?`, 'Bir onluğu bozup 10 birlik yaparız', ['Büyük rakamdan küçüğü çıkarırız', 'Birler basamağına 0 yazarız'], `${a % 10} birlik ${a % 10 + 10} birlik olur; ${a % 10 + 10} − ${b % 10} = ${a % 10 + 10 - b % 10}. Toplamada birleşen onluk, çıkarmada bozulur.`); },
}; };

/** Yazılı çarpma–bölme (3.2.4, 4.2.5) */
export const carpbol = (g) => { const yeni = () => [g === 3 ? r(1, 3) * 10 + r(2, 9) : r(112, 240), r(3, g === 3 ? 4 : 6)]; return {
  a:() => { const [a, b] = yeni(); if(g === 4){ const L = bir([[`${bs(a * b)} kitabı ${b} rafa eşit yerleştirdik. Bir rafta kaç kitap var?`, 'Bölme'], [`${bs(a * b)} yumurtayı ${b} tanelik kutulara koyduk. Kaç kutu gerekti?`, 'Bölme'], [`Bir okulda ${b} kat, her katta ${a} öğrenci var. Kaç öğrenci var?`, 'Çarpma']]); return S(`${L[0]}<br>Hangi işlem?`, L[1], ['Çarpma', 'Bölme'], L[1] === 'Çarpma' ? 'Eş gruplar birleşiyor.' : 'Bir bütün eş parçalara ayrılıyor.'); }
    const o = Math.floor(a / 10), k = a % 10; return Sr(`<b>${a} × ${b}</b> işlemini birliklerden başlayarak yapıyoruz. Adımları sırala.`, [`Birlikleri çarp: ${k} × ${b} = ${k * b}`, `Onlukları çarp: ${o * 10} × ${b} = ${o * 10 * b}`, `İkisini topla: ${k * b} + ${o * 10 * b} = ${a * b}`], 'Büyük sayıyı onluk ve birliklere ayırınca iki kolay çarpma kalır.'); },
  b:() => { const [a, b] = yeni(); return Math.random() < .5 ? N(`<b>${a} × ${b} = ${bs(a * b)}</b> ise <b>${bs(a * b)} ÷ ${b}</b> kaçtır?`, a, 'Bölme, çarpmayı geri alır.') : S(`<b>${bs(a * b)} ÷ ${b} = ${a}</b> işlemini hangisiyle kontrol edersin?`, `${a} × ${b}`, [`${a} + ${b}`, `${bs(a * b)} × ${b}`, `${a} − ${b}`], `Bölüm ile böleni çarparsan bölünen sayıyı bulursun: ${bs(a * b)}.`); },
}; };

/** Yönergeler (3.2.5, 4.2.6) */
export const yonerge = (g) => { const yeni = () => { const b = r(3, 9), c = r(2, g === 3 ? 5 : 9), d = r(2, 12); return { b, c, d, s:b * c + d }; }; return {
  a:() => { const { c, d } = yeni(); return g === 3 ? C(`“Bir sayı seç. ${c} ile çarp. Sonra ${d} ekle.”<br>Bu yönergede hangi işlemler var?`, ['Çarpma', 'Toplama'], ['Bölme', 'Çıkarma'], '“ile çarp” çarpmayı, “ekle” toplamayı söylüyor.') : C(`Her çocuğa ${c} kurabiye verdik, tabakta ${d} kurabiye kaldı. Baştaki kurabiye sayısını bulmak için hangi işlemler gerekir?`, ['Çarpma', 'Toplama'], ['Bölme', 'Çıkarma'], 'Dağıtılanı çarpma ile bulur, kalanı ekleriz.'); },
  b:() => { const { b, c, d, s } = yeni(); return g === 3 ? S(`“${b} sayısını seç. ${c} ile çarp. Sonra ${d} ekle.”<br>Bunu işlemle nasıl yazarız?`, `${b} × ${c} + ${d}`, [`${b} + ${c} × ${d}`, `${b} × ${c} − ${d}`, `${b} + ${c} + ${d}`], `${b} × ${c} + ${d} = ${s}`) : Sr(`${b} çocuğun her birine ${c} kurabiye verildi, ${d} kurabiye kaldı. Baştaki sayıyı bulduran yönergeyi sırala.`, [`Çocuk sayısını al: ${b}`, `${c} ile çarp`, `Çıkan sayıya ${d} ekle`], `${b} × ${c} + ${d} = ${s}`); },
  c:() => { const { b, c, d, s } = yeni(); return Math.random() < .6 ? N(`Oku ve izle: <b class="og-dizim">${b} → ×${c} → +${d} → ?</b>`, s, `${b} × ${c} = ${b * c}, sonra ${b * c} + ${d} = ${s}`) : Yap(`Birine “<b>${c} ile çarp, ${d} ekle</b>” yönergesini <b>çizerek ya da oklarla</b> anlat. O kişi ${b} sayısıyla denesin.`, `Sonuç ${s} çıkmalı. Çıkmadıysa hangi adımın anlaşılmadığını birlikte bulun.`, 'Anlattım'); },
}; };

/** Sıvı ölçme (2.3.5 standart olmayan, 3.3.5 standart) */
export const sivi = (g) => ({
  a:() => { const L = bir(g === 2 ? [['Tencereyi suyla doldurmak için hangisiyle en <b>az</b> kez taşırsın?', 'Sürahi', ['Çay kaşığı', 'Fincan']], ['Bir sürahiyi hangisiyle doldurmak en <b>uzun</b> sürer?', 'Çay kaşığı', ['Su bardağı', 'Kepçe']], ['Bir bardak suyu ölçmek için hangisi uygundur?', 'Kaşık', ['Kova', 'Küvet']]] : [['Hangisi aşağı yukarı <b>1 litre</b> alır?', 'Bir kutu süt', ['Bir çay bardağı', 'Bir küvet']], ['Hangisi aşağı yukarı <b>200 mililitre</b> alır?', 'Bir su bardağı', ['Bir damacana', 'Bir kova']], ['Bir damacana su için hangisi uygundur?', '19 litre', ['19 mililitre', '1 litre']], ['Bir şurup kaşığı için hangisi uygundur?', '5 mililitre', ['5 litre', '1 litre']]]); return S(L[0], L[1], L[2], 'Bildiğin bir kabı düşünmek, yeni bir miktarı tahmin etmeni kolaylaştırır.'); },
  b:() => { const n = r(3, 9), b = g === 2 ? 'bardak' : 'litre'; return T(`Sağdaki kapta <b>1 ${b}</b> su var. Soldaki dolu kapta <b>kaç ${b}</b> vardır?`, V.kap(n, b), n, 12, `Küçük miktarı kabın içinde üst üste ${n} kez düşünebilirsin.`, b); },
  c:yargi(g === 2 ? 'bardak' : 'litre', 4, 12, 'tenceredeki su'),
});

/** İstatistiksel araştırma süreci (1.4.1, 2.4.1, 3.4.1, 4.4.2) */
export const veri = (g) => {
  const KONU = [
    { k:'meyve', s:'En sevdiğin meyve hangisi?', m:'En çok hangi meyve seviliyor?', L:['Elma', 'Muz', 'Çilek', 'Üzüm'] },
    { k:'oyun', s:'En sevdiğin oyun hangisi?', m:'En çok hangi oyun oynanıyor?', L:['Saklambaç', 'Top', 'İp atlama', 'Yapboz'] },
    { k:'hayvan', s:'En sevdiğin hayvan hangisi?', m:'En çok hangi hayvan seviliyor?', L:['Kedi', 'Köpek', 'Kuş', 'Balık'] },
    { k:'mevsim', s:'En sevdiğin mevsim hangisi?', m:'En çok hangi mevsim seviliyor?', L:['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'] },
  ];
  const yeni = () => { const t = bir(KONU); return { ...t, n:al([2, 3, 4, 5, 6, 7, 8, 9].slice(0, g === 1 ? 6 : 8), 4) }; };
  const cift = (t) => t.L.map((a, i) => [a, t.n[i]]);
  const iki = g === 2 || g === 4;
  const ARAC = { 1:'nesne grafiği', 2:'şekil grafiği', 3:'nokta grafiği', 4:'nokta grafiği' }[g], ISR = { 1:'🟠', 2:'⭐', 3:'●', 4:'●' }[g];
  return {
    a:() => { const t = yeni(); return S('Hangisini öğrenmek için insanlara <b>sorup bilgi toplamamız</b> gerekir?', g > 2 ? bir([t.m, 'Sınıftakiler okula nasıl geliyor?', 'Evde günde kaç bardak su içiyoruz?']) : t.m, ['6 + 3 kaç eder?', 'Bir haftada kaç gün vardır?', 'Karenin kaç kenarı vardır?'], 'Cevabı kişiden kişiye değişen şeyleri ancak sorup toplayarak öğreniriz.'); },
    b:() => { const t = yeni(); return iki && Math.random() < .6 ? S(`1. ve 4. sınıfların en sevdiği ${t.k} aynı mı, merak ediyoruz. Hangi araştırma sorusu uygundur?`, `1. ve 4. sınıflar arasında en çok sevilen ${t.k} farklı mı?`, [`Okulda kaç sınıf var?`, `${t.L[0]} nedir?`], 'İki grubu karşılaştıran bir soru, iki gruptan da bilgi ister.') : S(`<b>${t.m}</b> Bunu öğrenmek için herkese ne sormalıyız?`, t.s, ['Kaç yaşındasın?', 'Bugün hava nasıl?', `${t.L[1]} sever misin?`], 'İyi soru, merak ettiğimiz şeyi doğrudan sorar ve herkese aynı biçimde sorulur.'); },
    c:() => Sr('Araştırma planını sırala.', ['Kime ve ne soracağımıza karar ver', 'Cevapları işaretleyeceğin tabloyu hazırla', 'Herkese aynı soruyu sor, işaretle', 'İşaretleri say ve yaz'], 'Tablo önceden hazır olursa hiçbir cevap kaybolmaz.'),
    ç:() => { const t = yeni(), i = r(0, 3), n = t.n[i] + (g > 1 ? 5 : 0); return N(`Çeteleye göre kaç kişi <b>${t.L[i]}</b> dedi?`, n, 'Her demette 5 çizgi vardır: beşer say, kalanı ekle.', V.cetele(n), 'kişi'); },
    d:() => { const L = bir([['Cevapları <b>alırken</b> hızlıca işaretlemek istiyorsun.', 'Çetele'], ['Her seçeneğin sayısını <b>rakamla</b> yan yana yazmak istiyorsun.', 'Sıklık tablosu'], [`Hangisinin çok olduğunu <b>bakar bakmaz</b> görmek istiyorsun.`, ARAC[0].toLocaleUpperCase('tr') + ARAC.slice(1)]]); return S(`${L[0]} Hangisini seçersin?`, L[1], ['Çetele', 'Sıklık tablosu', ARAC[0].toLocaleUpperCase('tr') + ARAC.slice(1)], `${L[1]} bu iş için en uygunu.`); },
    e:() => { const t = yeni(), [i, j] = al([0, 1, 2, 3], 2), [x, y] = t.n[i] > t.n[j] ? [i, j] : [j, i]; return N(`Grafiğe göre <b>${t.L[x]}</b> diyenler, <b>${t.L[y]}</b> diyenlerden kaç kişi fazla?`, t.n[x] - t.n[y], `${t.n[x]} − ${t.n[y]} = ${t.n[x] - t.n[y]}`, V.grafik(cift(t), ISR), 'kişi'); },
    f:() => { const t = yeni(), s = cift(t).sort((a, b) => b[1] - a[1]), T0 = t.n.reduce((a, b) => a + b); return C('Grafiğe göre <b>doğru</b> olanların hepsini seç.', [`En çok ${s[0][0]} seçildi`, `Toplam ${T0} kişi cevap verdi`], [`En az ${s[1][0]} seçildi`, `${s[3][0]}, ${s[2][0]} kadar seçildi`], `Sırayla: ${s.map(([a, n]) => `${a} ${n}`).join(', ')}.`, V.grafik(cift(t), ISR)); },
    g:() => { const t = yeni(); return Math.random() < .5 ? S(`Sorumuz şuydu: <b>${t.m}</b><br>Grafiğe göre cevabımız ne?`, cift(t).sort((a, b) => b[1] - a[1])[0][0], t.L, 'Araştırmanın sonunda baştaki soruya dönülür.', V.grafik(cift(t), ISR)) : S('Bu grafik hangi soruyu <b>cevaplayamaz</b>?', 'Neden bunu seçtiler?', [t.m, 'Kaç kişi cevap verdi?'], 'Grafik kaç kişinin ne dediğini gösterir; nedenini öğrenmek için yeni bir soru gerekir.', V.grafik(cift(t), ISR)); },
  };
};

/** Simetrik kare deseni (w çift): dönen sol yarı hücreleri */
export const yarimDesen = (w, h, n) => { const L = new Set(); for(let y = 0; y < h; y++) if(L.size < n) L.add(y * w + w / 2 - 1); while(L.size < n) L.add(r(0, h - 1) * w + r(0, w / 2 - 1)); return [...L]; };
export const aynaD = (w) => (i) => Math.floor(i / w) * w + (w - 1 - i % w);
export const aynaY = (w, h) => (i) => (h - 1 - Math.floor(i / w)) * w + i % w;
/** Hedef yolu olan robot turu: ulaşılabilirlik garantili (engeller yol üstünde değil) */
export const robot = (w, h, soru, acik, enKisa = false) => { let b, t; do { b = [r(0, w - 1), r(0, h - 1)]; t = [r(0, w - 1), r(0, h - 1)]; } while(Math.abs(b[0] - t[0]) + Math.abs(b[1] - t[1]) < 3);
  const yol = new Set(); let [x, y] = b; while(x !== t[0]){ yol.add(y * w + x); x += Math.sign(t[0] - x); } while(y !== t[1]){ yol.add(y * w + x); y += Math.sign(t[1] - y); } yol.add(y * w + x);
  const engel = al(aralik(w * h).filter((i) => !yol.has(i)), enKisa ? Math.min(4, w * h - yol.size) : 2);
  return Y(soru, { w, h, bas:b, hedef:t, engel, enCok:enKisa ? yol.size - 1 : 0 }, acik); };
export { V };
