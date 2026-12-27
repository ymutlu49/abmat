/* ABMATO — Ödevdeki yanlış yanıtı okuma: “52 − 27 = 35” yazan çocuk ne düşünmüş olabilir? Ekran çizmez (js/views/AraView.js gösterir).
   Yöntem: sık görülen her yanlış yol, sorunun kendi sayılarıyla gerçekten uygulanır; çıkan sonuç çocuğun yanıtıyla aynıysa o yol bir olasılıktır.
   Aynı yanıtı iki ayrı yol verebilir (52 − 27 = 35 gibi). Bu yüzden söz hep “olabilir”dir; ayirtEden() iki yolu birbirinden ayıran bir benzer soru bulur.
   Dayanak: Önal ve Aydın (2022), 327 çocuğun defteri; Raghubar ve ark. (2009), 291 çocuk: aynı yanlış en az iki soruda görülünce yerleşik sayılır;
   Vermeulen ve ark. (2020): iki yolun aynı sonucu verdiği soru ayırt etmez. Denetim: scripts/yanit-denetimi.mjs */
import { bs } from '../data/oyun-cekirdek.js';
import { benzerIslem } from './islem-anlat.js';

const AD = ['birlik', 'onluk', 'yüzlük', 'binlik', 'on binlik', 'yüz binlik', 'milyonluk'], AK = ['birliği', 'onluğu', 'yüzlüğü', 'binliği', 'on binliği', 'yüz binliği', 'milyonluğu'], IN = ['birliğin', 'onluğun', 'yüzlüğün', 'binliğin', 'on binliğin', 'yüz binliğin', 'milyonluğun'];
const DE = ['Birliklerde', 'Onluklarda', 'Yüzlüklerde', 'Binliklerde', 'On binliklerde', 'Yüz binliklerde'], DAN = ['Birliklerden', 'Onluklardan', 'Yüzlüklerden', 'Binliklerden', 'On binliklerden', 'Yüz binliklerden'], E = ['Birliklere', 'Onluklara', 'Yüzlüklere', 'Binliklere', 'On binliklere', 'Yüz binliklere'];
const kucuk = (s) => s.toLocaleLowerCase('tr');
const sayi = (s) => +String(s).replace(/[\s.\u00A0]/g, '');
const uz = (n) => String(n).length, rak = (n, k) => Math.floor(n / 10 ** k) % 10, yer = (n) => Array.from({ length:uz(n) }, (_, k) => k);
const parca = (n) => yer(n).map((k) => rak(n, k) * 10 ** k).filter(Boolean).reverse();
/** Boş olmayan alt kümeler, küçükten büyüğe */
const alt = (L) => L.length > 5 ? L.map((x) => [x]) : Array.from({ length:2 ** L.length - 1 }, (_, i) => L.filter((_, j) => (i + 1) >> j & 1)).sort((a, b) => a.length - b.length);
const sirala = (L) => L.map(bs).join(', ').replace(/, ([^,]*)$/, ' ve $1');
const ISARET = 'İşarete bakar mısın? Sonuç büyür mü, küçülür mü?', AYNI = 'İki sayı aynı olunca sonuca da onu yazmış.', TERS = 'Sonucun rakamlarını ters yazmış olabilir.', OKU = 'Yazdığın sayıyı bana okur musun?';
const ters = (c) => c > 11 && c < 100 && c % 10 && rak(c, 0) !== rak(c, 1) ? [{ s:rak(c, 0) * 10 + rak(c, 1), dus:TERS, sor:OKU }] : [];

/* ── Her yol: ({ a, b, c }) → [{ s, k?, dus, sor }]; c doğru sonuç. Anahtar sırası, sık görülme sırasıdır; o:-1 öne alır. ── */
const CIKAR = {
  kucuk({ a, b }){ // her basamakta büyükten küçüğü
    const K = yer(a).filter((k) => rak(a, k) < rak(b, k)); if(!K.length) return []; const k = K[0], x = rak(a, k), z = rak(b, k);
    return [{ s:yer(a).reduce((t, i) => t + Math.abs(rak(a, i) - rak(b, i)) * 10 ** i, 0), dus:`${DE[k]} büyük rakamdan küçüğü çıkarmış: ${z} − ${x} = ${z - x}.`, sor:`${x} ${AD[k]} var, ${z} ${AD[k]} gerekiyor. Yeter mi?` }];
  },
  dusmemis({ a, b, c }){ // bozmuş, soldakinden düşmemiş
    const L = []; let e = 0; for(const k of yer(a)){ e = rak(a, k) - e < rak(b, k) ? 1 : 0; if(e) L.push(k); }
    return alt(L).map((A) => ({ s:c + A.reduce((t, k) => t + 10 ** (k + 1), 0), dus:A.length > 1 ? 'Basamakları bozmuş, ama soldakilerden düşmeyi unutmuş.' : `Bir ${AK[A[0] + 1]} bozmuş, ama ${kucuk(DAN[A[0] + 1])} düşmeyi unutmuş.`, sor:`Bir ${AK[A[0] + 1]} bozdun. Geriye kaç ${AD[A[0] + 1]} kaldı?` }));
  },
  sifir({ a, b }){ // 0’dan çıkmaz deyip 0 yazmış
    const K = yer(a).filter((k) => rak(a, k) < rak(b, k)); if(!K.length || K.some((k) => rak(a, k))) return []; const k = K[0];
    return [{ s:yer(a).reduce((t, i) => t + Math.max(0, rak(a, i) - rak(b, i)) * 10 ** i, 0), dus:`${DE[k]} 0 var. Çıkaramayınca 0 yazmış.`, sor:`Hiç ${AD[k]} yok. Bir ${AK[k + 1]} bozarsan kaç ${AD[k]} olur?` }];
  },
  kucukdus({ a, b, c }){ // soldakinden almış, ama yine büyükten küçüğü
    const K = yer(a).filter((k) => rak(a, k) < rak(b, k)); if(K.length !== 1 || rak(a, K[0] + 1) <= rak(b, K[0] + 1)) return []; const k = K[0], f = rak(b, k) - rak(a, k);
    return [{ s:c + (2 * f - 10) * 10 ** k, dus:`Bir ${AD[k + 1]} almış, ama ${kucuk(DE[k])} yine büyükten küçüğü çıkarmış: ${rak(b, k)} − ${rak(a, k)} = ${f}.`, sor:`Bir ${AD[k + 1]} aldın. Şimdi kaç ${AD[k]} var?` }];
  },
  say:({ a, b, c }) => b && b <= 10 && a <= 100 ? [{ s:c + 1, dus:`Geri sayarken başladığı sayıyı da saymış${b > 1 && b < 5 ? `: ${yer(10 ** (b - 1)).map((i) => a - i).join(', ')}` : ''}.`, sor:`${a} cebinde. Bir tane giderse kaç kalır?` }] : [],
  topla:({ a, b }) => b ? [{ s:a + b, dus:'Çıkarma yerine toplama yapmış.', sor:ISARET, ...(a <= 20 && { o:-1 }) }] : [],
  ayni:({ a, b }) => a === b && a ? [{ s:a, dus:AYNI, sor:`${bs(a)} cevizin var, hepsini verdin. Kaç tane kaldı?`, o:-2 }] : [],
  bos:({ b }) => b ? [] : [{ s:0, dus:'Sıfırı görünce sonucu sıfır yazmış.', sor:'Hiç vermedin. Kaç cevizin kaldı?' }],
  karisik:({ a, b }) => uz(a) === 2 && uz(b) === 2 && rak(b, 0) ? [[Math.max(0, rak(a, 1) - rak(b, 1)), rak(a, 0) + rak(b, 0)], [rak(a, 1) + rak(b, 1), Math.abs(rak(a, 0) - rak(b, 0))]].filter(([x, z]) => x < 10 && z < 10).map(([x, z]) => ({ s:x * 10 + z, dus:'Bir basamakta çıkarmış, öbüründe toplamış olabilir.', sor:'Her basamakta aynı işi mi yaptın?' })) : [],
  hizala:({ a, b }) => { const z = b * 10 ** (uz(a) - uz(b)); return b && uz(b) < uz(a) && z <= a ? [{ s:a - z, dus:`${bs(b)} sayısını sola kaydırıp yazmış: ${bs(a)} − ${bs(z)} = ${bs(a - z)}.`, sor:'Birlikler birliklerin altında mı?' }] : []; },
  yarim:({ a, b }) => parca(b).length > 1 ? parca(b).map((p) => ({ s:a - b + p, dus:`${bs(p)} çıkarmayı unutmuş: ${bs(a)} − ${bs(b - p)} = ${bs(a - b + p)}.`, sor:`${bs(b)} çıkacaktı. Şimdiye kadar kaçını çıkardın?` })) : [],
  tekbas:({ a, b }) => b < 10 || !rak(a, 0) && !rak(b, 0) ? [] : [...(rak(a, 0) >= rak(b, 0) ? [{ s:rak(a, 0) - rak(b, 0), dus:`Yalnız birlikleri çıkarmış: ${rak(a, 0)} − ${rak(b, 0)} = ${rak(a, 0) - rak(b, 0)}.` }] : []), { s:a - a % 10 - b + b % 10, dus:`Birliklere bakmamış: ${bs(a - a % 10)} − ${bs(b - b % 10)} = ${bs(a - a % 10 - b + b % 10)}.` }].map((x) => ({ ...x, sor:'Hangi basamakları çıkardın? Kalan var mı?' })),
  bosuna:({ a, b, c }) => yer(a).slice(0, -1).filter((k) => a % 10 ** (k + 1) >= b % 10 ** (k + 1) && c >= 10 ** (k + 1)).map((k) => ({ s:c - 10 ** (k + 1), dus:`Gerek yokken bir ${AD[k + 1]} bozmuş olabilir.`, sor:`${rak(a, k)} ${AD[k]} var, ${rak(b, k)} ${AD[k]} gerekiyor. Yeter mi?` })),
  ters:({ c }) => ters(c),
};
const TOPLA = {
  elde({ a, b, c }){
    const L = []; let e = 0; for(let k = 0; k < Math.max(uz(a), uz(b)); k++){ e = rak(a, k) + rak(b, k) + e > 9 ? 1 : 0; if(e) L.push(k); }
    return alt(L).map((A) => { const k = A[0], giren = k && L.includes(k - 1); return { s:c - A.reduce((t, i) => t + 10 ** (i + 1), 0), ...(a < 10 && b < 10 ? { dus:'Birlikleri yazmış, onluğu unutmuş.', sor:`${a} ile ${b}, 10’dan çok mu eder, az mı?` } : { dus:A.length > 1 ? 'Basamaklardan çıkan eldeleri eklemeyi unutmuş.' : `${DAN[k]} bir ${AD[k + 1]} daha çıkmış; onu eklemeyi unutmuş.`, sor:giren ? `Kaç ${AD[k]} oldu? İçinde bir ${AD[k + 1]} var mı?` : `${rak(a, k)}${k ? ` ${AD[k]}` : ''} ile ${rak(b, k)}${k ? ` ${AD[k]}` : ''} kaç eder? İçinde bir ${AD[k + 1]} var mı?` }) }; });
  },
  yanyana({ a, b }){ // 36 + 27 = 513
    const n = Math.max(uz(a), uz(b)), S = Array.from({ length:n }, (_, k) => rak(a, k) + rak(b, k)), k = S.findIndex((x, i) => x > 9 && i < n - 1);
    return k < 0 ? [] : [{ s:+[...S].reverse().join(''), dus:`Her basamağın toplamını yan yana yazmış: ${sirala([...S].reverse())}.`, sor:`${S[k]} ${IN[k]} içinde kaç ${AD[k + 1]} var?` }];
  },
  say:({ a, b, c }) => { const B = Math.max(a, b), K = Math.min(a, b); return K && K <= 10 && B <= 100 ? [{ s:c - 1, dus:`Sayarken başladığı sayıyı da saymış${K > 1 && K < 5 ? `: ${yer(10 ** (K - 1)).map((i) => B + i).join(', ')}` : ''}.`, sor:`${B} cebinde. Bir tane eklersen kaç?` }] : []; },
  cikar:({ a, b }) => a && b && a !== b ? [{ s:Math.abs(a - b), dus:'Toplama yerine çıkarma yapmış.', sor:ISARET }] : [],
  carp:({ a, b }) => a > 1 && b > 1 && a <= 12 && b <= 12 ? [{ s:a * b, dus:'Toplama yerine çarpma yapmış.', sor:`${a} ceviz var, ${b} ceviz daha geldi. Hepsi kaç?` }] : [],
  ayni:({ a, b }) => a === b && a ? [{ s:a, dus:AYNI, sor:`${bs(a)} ceviz var, ${bs(a)} ceviz daha geldi. Hepsi kaç?`, o:-2 }] : [],
  bos:({ a, b, c }) => c && !(a && b) ? [{ s:0, dus:'Sıfırı görünce sonucu sıfır yazmış.', sor:'Hiç eklemedin. Kaç tane var?' }] : [],
  karisik:({ a, b }) => uz(a) === 2 && uz(b) === 2 && rak(a, 0) && rak(b, 0) ? [[rak(a, 1) + rak(b, 1), Math.abs(rak(a, 0) - rak(b, 0))], [Math.abs(rak(a, 1) - rak(b, 1)), rak(a, 0) + rak(b, 0)]].filter(([, z]) => z < 10).map(([x, z]) => ({ s:x * 10 + z, dus:'Bir basamakta toplamış, öbüründe çıkarmış olabilir.', sor:'Her basamakta aynı işi mi yaptın?' })) : [],
  hizala:({ a, b }) => { const B = uz(a) >= uz(b) ? a : b, K = B === a ? b : a, z = K * 10 ** (uz(B) - uz(K)); return K && uz(K) < uz(B) ? [{ s:B + z, dus:`${bs(K)} sayısını sola kaydırıp yazmış: ${bs(B)} + ${bs(z)} = ${bs(B + z)}.`, sor:'Birlikler birliklerin altında mı?' }] : []; },
  yarim:({ a, b, c }) => [[a, b], [b, a]].flatMap(([x, y]) => parca(y).length > 1 ? parca(y).map((p) => ({ s:c - p, dus:`${bs(p)} eklemeyi unutmuş: ${bs(x)} + ${bs(y - p)} = ${bs(c - p)}.`, sor:`${bs(y)} eklenecekti. Şimdiye kadar kaçını ekledin?` })) : []),
  tekbas:({ a, b }) => a < 10 || b < 10 || a % 10 + b % 10 === 0 ? [] : [{ s:a % 10 + b % 10, dus:`Yalnız birlikleri toplamış: ${a % 10} + ${b % 10} = ${a % 10 + b % 10}.` }, { s:a - a % 10 + b - b % 10, dus:`Birliklere bakmamış: ${bs(a - a % 10)} + ${bs(b - b % 10)} = ${bs(a - a % 10 + b - b % 10)}.` }].map((x) => ({ ...x, sor:'Hangi basamakları topladın? Kalan var mı?' })),
  rakam:({ a, b }) => { const R = [a, b].flatMap((n) => String(n).split('').map(Number)), B = Math.max(a, b); return R.length > 2 ? [{ s:R.reduce((x, y) => x + y), dus:`Rakamları tek tek toplamış: ${R.join(' + ')} = ${R.reduce((x, y) => x + y)}.`, sor:B < 100 ? `${B} sayısında kaç onluk, kaç birlik var?` : `${bs(B)} sayısını basamaklarına ayırır mısın?` }] : []; },
  bosuna:({ a, b, c }) => Array.from({ length:Math.max(uz(a), uz(b)) - 1 }, (_, k) => k).filter((k) => a % 10 ** (k + 1) + b % 10 ** (k + 1) < 10 ** (k + 1)).map((k) => ({ s:c + 10 ** (k + 1), dus:'Olmayan bir eldeyi eklemiş olabilir.', sor:`${DAN[k]} yeni bir ${AD[k + 1]} çıktı mı?` })),
  ters:({ c }) => ters(c),
};
const hepsiKac = (a, b) => a <= 20 && b <= 20 ? `${a} tabak var, her birinde ${b} kurabiye. Hepsi kaç?` : 'Kaç grup var, her grupta kaç tane?';
const CARP = {
  bos:({ a, b }) => (a && b) || a === b ? [] : [{ s:a + b, dus:'Sıfırla çarpınca sayı değişmez sanmış.', sor:a ? `${bs(a)} tabak var, hepsi boş. Kaç kurabiye olur?` : 'Hiç tabak yok. Kaç kurabiye olur?' }],
  ayni:({ a, b }) => a === b && a > 1 ? [{ s:a, dus:AYNI, sor:hepsiKac(a, b) }] : [],
  bir:({ a, b }) => Math.min(a, b) === 1 && a !== b ? [{ s:1, dus:'1 görünce sonucu da 1 yazmış.', sor:a === 1 ? `Tek tabakta ${bs(b)} kurabiye var. Hepsi kaç?` : `${bs(a)} tabak var, her birinde 1 kurabiye. Hepsi kaç?` }] : [],
  topla:({ a, b }) => a && b ? [{ s:a + b, dus:'Çarpma yerine toplama yapmış.', sor:hepsiKac(a, b) }] : [],
  ...{ elde:(x) => sutun(x).elde || [], yanyana:(x) => sutun(x).yanyana || [], onceelde:(x) => sutun(x).onceelde || [], tekparca:(x) => sutun(x).tekparca || [] },
  grup:({ a, b, c }) => a < 2 || b < 2 || Math.min(a, b) > 10 ? [] : [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].map(([x, y]) => { const g = y === b ? b : a; return { s:x * y, dus:`Bir tane ${bs(g)} ${x * y < c ? 'eksik' : 'fazla'} saymış: ${bs(x)} × ${bs(y)} = ${bs(x * y)}.`, sor:`Kaç tane ${bs(g)} saydın? Birlikte sayalım mı?` }; }),
  kaydirma:({ a, b }) => ikiser(a, b).map(([m, n]) => ({ s:m * rak(n, 0) + m * rak(n, 1), dus:`${rak(n, 1) * 10} yerine ${rak(n, 1)} ile çarpmış: ${m} × ${rak(n, 1)} = ${m * rak(n, 1)}.`, sor:`${n} sayısında kaç onluk var?` })),
  kosegen:({ a, b }) => ikiser(a, b).slice(0, 1).map(() => ({ s:rak(a, 1) * rak(b, 1) * 100 + rak(a, 0) * rak(b, 0), dus:`Yalnız ${rak(a, 1) * 10} × ${rak(b, 1) * 10} ile ${rak(a, 0)} × ${rak(b, 0)} yapmış. İki parça eksik.`, sor:`${a} × ${rak(b, 1) * 10} kaç eder? ${a} × ${rak(b, 0)} kaç eder?` })),
  yariparca:({ a, b }) => ikiser(a, b).flatMap(([m, n]) => [[rak(n, 0), rak(n, 1) * 10], [rak(n, 1) * 10, rak(n, 0)]].map(([x, y]) => ({ s:m * x, dus:`Yalnız ${m} × ${x} yapmış; ${m} × ${y} kalmış.`, sor:`${n} tane ${m} olacaktı. Kaç tane saydın?` }))),
  sifirsay({ a, b, c }){
    if(!c || a % 10 && b % 10) return []; const [m, n] = b % 10 ? [b, a] : [a, b];
    return [1, 2, 3].flatMap((j) => { const ad = ['', 'Bir', 'İki', 'Üç'][j], z = 10 ** j; return [...(c % z ? [] : [{ s:c / z, dus:`${ad} sıfır eksik yazmış.`, sor:j === 1 ? `${bs(m)} × ${bs(n / 10)} kaç eder? ${bs(m)} × ${bs(n)} onunla aynı olabilir mi?` : 'Sonda kaç sıfır olmalı? Nereden geliyorlar?' }]), ...(j < 3 ? [{ s:c * z, dus:`${ad} sıfır fazla yazmış.`, sor:'Sonda kaç sıfır olmalı? Nereden geliyorlar?' }] : [])]; });
  },
  ters:({ c }) => ters(c),
};
/** 24 × 13 gibi iki basamaklı iki çarpan, ikisi de iki parçalı */
const ikiser = (a, b) => uz(a) === 2 && uz(b) === 2 && a % 10 && b % 10 ? a === b ? [[a, b]] : [[a, b], [b, a]] : [];
/** Çok basamaklı × tek basamaklı: alt alta çarpmadaki yanlışlar */
function sutun({ a, b, c }){
  const [m, d] = uz(a) > uz(b) ? [a, b] : [b, a]; if(m < 10 || d > 9 || d < 2) return {};
  const P = yer(m).map((k) => rak(m, k) * d), V = []; let v = 0; for(const p of P){ v = Math.floor((p + v) / 10); V.push(v); } // V[k]: k basamağından sola geçen
  const ic = yer(m).slice(0, -1), L = ic.filter((k) => V[k]), k1 = P.findIndex((p, k) => p > 9 && k < P.length - 1), PR = parca(m);
  return {
    elde:alt(L).map((A) => { const k = A[0], temiz = !(k && V[k - 1]); return { s:c - A.reduce((t, i) => t + V[i] * 10 ** (i + 1), 0), dus:A.length > 1 ? 'Elde kalanları eklemeyi unutmuş.' : temiz ? `${rak(m, k)} × ${d} = ${P[k]}; içindeki ${V[k]} ${AK[k + 1]} eklemeyi unutmuş.` : `Elde kalan ${V[k]} ${AK[k + 1]} eklemeyi unutmuş.`, sor:temiz ? `${P[k]} ${IN[k]} içinde kaç ${AD[k + 1]} var?` : `Elde kalan ${kucuk(E[k + 1])} eklendi mi?` }; }),
    yanyana:k1 < 0 ? [] : [{ s:+[...P].reverse().join(''), dus:`Çarpımları yan yana yazmış: ${sirala([...P].reverse())}.`, sor:`${P[k1]} ${IN[k1]} içinde kaç ${AD[k1 + 1]} var?` }],
    onceelde:uz(m) === 2 && V[0] ? [{ s:(rak(m, 1) + V[0]) * d * 10 + P[0] % 10, dus:`Eldeyi çarpmadan önce eklemiş: ${rak(m, 1)} + ${V[0]} = ${rak(m, 1) + V[0]}, ${rak(m, 1) + V[0]} × ${d} = ${(rak(m, 1) + V[0]) * d}.`, sor:'Önce hangisi: çarpmak mı, eldeyi eklemek mi?' }] : [],
    tekparca:PR.length < 2 ? [] : PR.flatMap((q) => [{ s:(m - q) * d + q, dus:`Yalnız ${bs(m - q)} × ${d} yapmış; ${bs(q)} olduğu gibi kalmış.` }, { s:(m - q) * d, dus:`Yalnız ${bs(m - q)} × ${d} yapmış; ${bs(q)} × ${d} kalmış.` }].map((x) => ({ ...x, sor:`${d} tane ${bs(m)} var. İçinde kaç tane ${bs(q)} var?` }))),
  };
}
const paylas = (a, b) => `${bs(a)} ceviz ${bs(b)} kişiye eşit paylaşılacak. Birine kaç düşer?`;
const BOL = {
  bos:({ a, b }) => a ? [] : [{ s:b, dus:'Sıfırı bölünce öbür sayı kalır sanmış.', sor:'Paylaşacak hiç kurabiye yok. Birine kaç düşer?' }],
  ayni:({ a, b }) => a === b && a > 1 ? [{ s:0, dus:'Artan kalmayınca sonucu 0 yazmış.' }, { s:a, dus:AYNI }].map((x) => ({ ...x, sor:`${bs(a)} kurabiye, ${bs(a)} çocuk var. Birine kaç düşer?` })) : [],
  bir:({ a, b }) => b === 1 && a > 1 ? [{ s:1, dus:'Bire bölünce sonuç 1 olur sanmış.', sor:`${bs(a)} kurabiye, tek çocuk var. Ona kaç düşer?` }] : [],
  bolumsifir({ a, b, c, r }){
    const q = String(c); if(c < 10 || !q.includes('0')) return []; const S = new Set([+q.replace(/0/g, ''), ...[...q].flatMap((h, i) => h === '0' ? [+(q.slice(0, i) + q.slice(i + 1))] : [])]);
    return [...S].flatMap((s) => [undefined, r || undefined].filter((k, i) => !i || k).map((k) => ({ s, k, dus:'Bölerken bir basamak boş kalmış; oraya 0 yazmamış.', sor:`${bs(s)} × ${bs(b)} kaç eder? ${bs(a)} oldu mu?` })));
  },
  ayrirakam({ a, b, c }){ // 75 ÷ 5: 7 ÷ 5 = 1, 5 ÷ 5 = 1
    if(a < 10 || b < 2 || b > 9) return []; const D = String(a).split('').map(Number), i = D.findIndex((d, j) => d % b && j < D.length - 1), k = D.length - 1 - i; if(i < 0) return [];
    return [{ s:+D.map((d) => Math.floor(d / b)).join(''), dus:`Rakamları ayrı ayrı bölmüş; artan ${D[i] % b} ${AK[k]} unutmuş.`, sor:`${D[i]} ${AK[k]} ${b} kişiye dağıttın. Kaç ${AD[k]} arttı?` }];
  },
  kalanbuyuk:({ b, c, r }) => c > 1 ? [1, 2, 3].filter((t) => t < c).map((t) => ({ s:c - t, k:r + t * b, dus:`Kalan ${bs(r + t * b)}, bölenden küçük olmalıydı. Bir grup daha çıkar.`, sor:`Artan ${bs(r + t * b)} taneden ${bs(b)} tane daha ayrılır mı?` })) : [],
  grup:({ a, b, c }) => c < 2 ? [] : [{ s:c - 1, dus:`Bir grup eksik bulmuş: ${bs(c - 1)} × ${bs(b)} = ${bs((c - 1) * b)}, geriye ${bs(a - (c - 1) * b)} kalır.`, sor:'Geriye kalandan bir grup daha çıkar mı?' }, { s:c + 1, dus:`Bir grup fazla bulmuş: ${bs(c + 1)} × ${bs(b)} = ${bs((c + 1) * b)}.`, sor:`Elinde ${bs(a)} var. ${bs((c + 1) * b)} dağıtabilir misin?` }],
  yerdegis:({ c, r }) => r && r !== c ? [{ s:r, k:c, dus:'Bölüm ile kalanın yerini değiştirmiş.', sor:'Birine düşen hangisi, artan hangisi?' }] : [],
  artan:({ c, r }) => r && r !== c ? [{ s:r, dus:'Birine düşeni değil, artanı yazmış.', sor:'Soru neyi istiyor: artanı mı, birine düşeni mi?' }] : [],
  cikar:({ a, b }) => a > b ? [{ s:a - b, dus:'Bölme yerine çıkarma yapmış.', sor:paylas(a, b) }] : [],
  carp:({ a, b }) => a && b > 1 ? [{ s:a * b, dus:'Bölme yerine çarpma yapmış.', sor:'Paylaşınca sayı büyür mü, küçülür mü?' }] : [],
  topla:({ a, b }) => a ? [{ s:a + b, dus:'Bölme yerine toplama yapmış.', sor:'Paylaşınca sayı büyür mü, küçülür mü?' }] : [],
  sifirsay:({ a, b, c }) => c ? [{ s:c * 10, dus:'Bir sıfır fazla yazmış.', sor:`${bs(c * 10)} × ${bs(b)} kaç eder? ${bs(a)} oldu mu?` }] : [],
  ters:({ c }) => ters(c),
};
/* Kesir: s yerine pay/payda; paydası olmayan yanıt s ile gelir */
const KESIR = {
  payda:({ a, b, p, op, c }) => [{ pay:c, payda:op === '+' ? 2 * p : 0, dus:op === '+' ? 'Payı ve paydayı ayrı sayılar gibi toplamış.' : 'Payları da paydaları da çıkarmış.', sor:op === '+' ? `${a} dilim, ${b} dilim daha. Dilimlerin boyu değişti mi?` : `${a} dilimden ${b} tanesi gitti. Dilimlerin boyu değişti mi?` }],
  paysiz:({ c }) => [{ s:c, dus:'Parçaları saymış, paydayı yazmamış.', sor:'Bu parçaların her biri bütünün kaçta kaçı?' }],
  obur:({ a, b, p, op }) => [{ pay:op === '+' ? Math.abs(a - b) : a + b, payda:p, dus:op === '+' ? 'Toplama yerine çıkarma yapmış.' : 'Çıkarma yerine toplama yapmış.', sor:ISARET }],
  yer:({ p, c }) => c ? [{ pay:p, payda:c, dus:'Pay ile paydanın yerini değiştirmiş.', sor:'Bütün kaç eş parça? O sayı nereye yazılır?' }] : [],
  carp:({ a, b, p, c }) => [c, a * b].map((n) => ({ pay:n, payda:p * p, dus:'Paydaları çarpmış.', sor:'Dilimlerin boyu değişti mi?' })),
};
/* Boş kutulu soru: v verilen sayı, y kutudaki doğru sayı, c sonuç */
const KUTU = {
  '+':({ v, y, c, sor }) => [{ id:'isaret', s:v + c, dus:'+ işaretini görüp iki sayıyı toplamış.', sor, o:-3 }, { id:'say', s:y + 1, dus:`Sayarken ${bs(v)} sayısını da saymış.`, sor:`${bs(v)} cebinde. Bir tane eklersen kaç?` }, ...ayniKagit('−', c, v)],
  '−a':({ v, c, sor }) => [{ id:'isaret', s:Math.abs(c - v), dus:'− işaretini görüp çıkarmış.', sor, o:-3 }, ...ayniKagit('+', c, v)],
  '−b':({ v, y, c, sor }) => [{ id:'isaret', s:v + c, dus:'İki sayıyı toplamış.', sor, o:-3 }, { id:'say', s:y + 1, dus:`Geri sayarken ${bs(v)} sayısını da saymış.`, sor:`${bs(v)} cebinde. Bir tane giderse kaç kalır?` }, ...ayniKagit('−', v, c)],
  '×':({ v, y, c, sor }) => [{ id:'isaret', s:v * c, dus:'× işaretini görüp iki sayıyı çarpmış.', sor, o:-3 }, ...(c > v ? [{ id:'cikar', s:c - v, dus:`Aradaki farkı bulmuş: ${bs(c)} − ${bs(v)} = ${bs(c - v)}.`, sor }] : []), ...[-1, 1].filter((i) => y + i > 0).map((i) => ({ id:'grup', s:y + i, dus:`Bir tane ${bs(v)} ${i < 0 ? 'eksik' : 'fazla'} saymış: ${bs(y + i)} × ${bs(v)} = ${bs((y + i) * v)}.`, sor:`Kaç tane ${bs(v)} saydın? Birlikte sayalım mı?` }))],
  '÷a':({ v, c, sor }) => [...(c % v ? [] : [{ id:'isaret', s:c / v, dus:'÷ işaretini görüp bölmüş.', sor, o:-3 }]), { id:'topla', s:v + c, dus:'İki sayıyı toplamış.', sor }],
  '÷b':({ v, c, sor }) => [{ id:'isaret', s:v * c, dus:'İki sayıyı çarpmış.', sor, o:-3 }, ...(v > c ? [{ id:'cikar', s:v - c, dus:`Aradaki farkı bulmuş: ${bs(v)} − ${bs(c)} = ${bs(v - c)}.`, sor }] : [])],
};
/** Kutuyu bulmak için kâğıtta yapılan işlemin kendi yanlışları: 28 + ▢ = 64 sorusunda 64 − 28 */
const ayniKagit = (op, a, b) => Math.max(a, b) <= 20 ? [] : op === '−' ? ['kucuk', 'dusmemis', 'sifir'].flatMap((id) => CIKAR[id]({ a, b, c:a - b }).map((x) => ({ id, ...x }))) : ['elde', 'yanyana'].flatMap((id) => TOPLA[id]({ a, b, c:a + b }).map((x) => ({ id, ...x })));

/* Aynı düşünceyi çalıştıran beş soru: js/data/rehber.js → YANLIS */
const CALIS = { '−':{ kucuk:'bozma', dusmemis:'bozma', sifir:'bozma', kucukdus:'bozma', say:'geri' }, '+':{ elde:'elde', yanyana:'elde', say:'ustune' }, '×':{ sifirsay:'sifirsay' }, '÷':{ bolumsifir:'bolumsifir' }, k:{ payda:'kesirtop' } };
const KCALIS = { '+':'eksiktop', '−a':'bastaki', '×':'eksikcarpan' };

/** Doğru yanıt: { s, k? } ya da { pay, payda } */
export function yanitDogru(x){
  if(x.bos) return { s:x.bos === 'a' ? x.a : x.b };
  if(x.p) return { pay:x.op === '+' ? x.a + x.b : x.a - x.b, payda:x.p };
  if(x.op === '÷') return { s:Math.floor(x.a / x.b), k:x.a % x.b };
  return { s:x.op === '+' ? x.a + x.b : x.op === '−' ? x.a - x.b : x.a * x.b };
}
/** “35”, “12 kalan 2”, “5/16”, “1 1/8” → { s, k? } ya da { pay, payda }; okunmazsa null */
export function yanitOku(metin){
  const N = '(\\d{1,3}(?:[ .\\u00A0]\\d{3})+|\\d+)', t = String(metin ?? '').trim().replace(/^=\s*/, '').replace(/\s*(?:yazmış|yazdı|yazıyor|demiş|dedi|diyor|bulmuş|buldu)?\s*[.?!]*$/i, '');
  let m;
  if((m = /^(\d+)\s*\/\s*(\d+)$/.exec(t))) return { pay:+m[1], payda:+m[2] };
  if((m = /^(\d+)(?:\s*(?:tam|bütün|ve)\s*|\s+)(\d+)\s*\/\s*(\d+)$/i.exec(t))) return { pay:+m[1] * +m[3] + +m[2], payda:+m[3] };
  if((m = new RegExp(`^${N}[\\s,;]*(?:kalan|artan|k)\\s*[:.]?\\s*${N}$`, 'i').exec(t))) return { s:sayi(m[1]), k:sayi(m[2]) };
  if((m = new RegExp(`^${N}$`).exec(t))) return { s:sayi(m[1]) };
  if((m = /^(\d+)[.,](\d{1,2})$/.exec(t))) return { s:+`${m[1]}.${m[2]}` };
  return null;
}
const anahtar = (y) => y.payda !== undefined ? `${y.pay}/${y.payda}` : `${y.s}${y.k ? `k${y.k}` : ''}`;
/** Bu soruda sık görülen yanlış yolların hepsi: [{ id, calis?, s|pay/payda, k?, dus, sor }] */
export function yanlisYollar(x, sor = ''){
  const d = yanitDogru(x), dog = anahtar(d); let L;
  if(x.bos){
    const v = x.bos === 'a' ? x.b : x.a, y = d.s, tur = x.op === '−' || x.op === '÷' ? x.op + x.bos : x.op, c = x.c;
    L = [...(x.karsi ? [{ id:'sonuc', s:c, dus:`${x.karsi.sag ? 'Öbür yandaki' : 'Eşittirden önceki'} işlemin sonucunu kutuya yazmış.`, sor:'İki yan dengede mi? Bir yan kaç, öbür yan kaç?', calis:'esittir', o:-4 }] : [{ id:'sonuc', s:c, dus:'Eşittirin yanındaki sayıyı kutuya da yazmış.', sor:`Kutuya ${bs(c)} yazınca iki yan aynı olur mu?` }]),
      ...KUTU[tur]({ v, y, c, sor }).map((n) => n.id === 'isaret' ? x.karsi ? { ...n, dus:'Bütün sayılarla işlem yapmış; eşittirin iki yanını ayırmamış.', sor:'İki yan dengede mi? Bir yan kaç, öbür yan kaç?', calis:'esittir' } : { ...n, calis:KCALIS[tur] } : { ...n, calis:CALIS[/^(elde|yanyana)$/.test(n.id) ? '+' : '−'][n.id === 'say' ? '' : n.id] })];
  } else {
    const T = x.p ? KESIR : { '−':CIKAR, '+':TOPLA, '×':CARP, '÷':BOL }[x.op], v = { ...x, c:x.p ? d.pay : d.s, r:d.k };
    L = Object.keys(T).flatMap((id) => T[id](v).map((n) => ({ id, calis:CALIS[x.p ? 'k' : x.op]?.[id], ...n })));
  }
  return L.map((n, i) => [n.o ?? i, n]).sort((a, b) => a[0] - b[0]).map(([, n]) => n).filter((n) => n.payda === undefined ? n.s >= 0 && anahtar(n) !== dog : n.pay >= 0 && n.pay * d.payda !== d.pay * n.payda);
}
/** Çocuğun yanıtına bak → { durum:'dogru'|'yarim'|'yanlis', soz, neden:[…], sor } */
export function yanitBak(x, y, sor = ''){
  const d = yanitDogru(x), e = (durum, soz, ek = {}) => ({ durum, soz, neden:[], sor, ...ek });
  if(d.payda){
    if(y.payda ? y.pay * d.payda === d.pay * y.payda : y.s * d.payda === d.pay && (y.s || !d.pay)) return e('dogru', y.payda && y.payda !== d.payda ? 'Denk bir kesir yazmış; aynı büyüklüktedir.' : '');
  } else if(y.payda ? y.pay / y.payda === (x.op === '÷' && !x.bos ? x.a / x.b : d.s) : y.s === (x.op === '÷' && !x.bos && y.s % 1 ? x.a / x.b : d.s) && (y.k || 0) === (y.s % 1 ? 0 : d.k || 0)) return e('dogru', d.k ? y.k ? '' : `İlkokulda bu şöyle yazılır: bölüm ${bs(d.s)}, kalan ${d.k}.` : '');
  if(d.k && y.s === d.s) return y.k ? e('yanlis', '', { neden:[{ id:'kalan', dus:'Bölüm doğru, kalan yanlış.', sor:`${bs(d.s)} × ${bs(x.b)} kaç eder? ${bs(x.a)} olması için kaç eksik?` }] }) : e('yarim', 'Bölüm doğru; ama hepsi dağılmadı, artan var.', { sor:'Hepsi dağıldı mı, artan oldu mu?' });
  const ben = anahtar(y), gor = new Set(), N = yanlisYollar(x, sor).filter((n) => anahtar(n) === ben && !gor.has(n.id) && !gor.has(n.dus) && gor.add(n.id) && gor.add(n.dus));
  if(!N.length) N.push(...yakin(x, y, d, sor));
  return e('yanlis', '', { neden:N.slice(0, 2) });
}
/** Hiçbir yol tutmuyorsa: sonuca ne kadar yakın? */
function yakin(x, y, d, sor){
  if(d.payda) return y.payda === d.payda && Math.abs(y.pay - d.pay) === 1 ? [{ id:'yakin', dus:'Payda doğru. Sayarken bir parçayı atlamış ya da iki kez saymış olabilir.', sor:'Parçaları birlikte sayalım mı?' }] : [];
  if(y.payda || y.k || y.s % 1) return []; const f = y.s - d.s, m = Math.abs(f);
  if(m === 1) return [{ id:'yakin', dus:`Çok yakın: yalnız 1 ${f > 0 ? 'fazla' : 'eksik'}. Sayarken birini atlamış ya da iki kez saymış olabilir.`, sor:'Bir daha, yavaşça sayar mısın?' }];
  if(/^10{1,5}$/.test(String(m)) && d.s > m / 2){ const k = uz(m) - 1; return [{ id:'basamak', dus:`Yalnız ${kucuk(DE[k])} 1 ${f > 0 ? 'fazla' : 'eksik'} var; öteki basamaklar doğru.`, sor:`${E[k]} bir daha bakar mısın?` }]; }
  if(x.op === '×' && !x.bos && x.a <= 10 && x.b <= 10 && y.s > 3){ let en = null; for(let u = 2; u <= 10; u++) for(let v = 2; v <= 10; v++) if(u * v === y.s){ const z = Math.abs(u - x.a) + Math.abs(v - x.b); if(!en || z < en[0]) en = [z, u, v]; } if(en) return [{ id:'tablo', dus:`Başka bir çarpımın sonucunu yazmış olabilir: ${en[1]} × ${en[2]} = ${y.s}.`, sor }]; }
  return [];
}
/** Benzer bir soru: olası yolların hepsi bu soruda da çalışır ve her biri ayrı bir yanlış sonuç verir. Bulunamazsa sıradan bir benzer. */
export function ayirtEden({ yanit, ...x }, idler = [], r = Math.random){
  const esit = idler.includes('ayni') && x.a === x.b;
  if(idler.length) for(let i = 0; i < 80; i++){
    let z = benzerIslem(x, r); if(esit) z = { ...z, a:z.b, b:z.b };
    const Y = yanlisYollar(z), G = idler.map((id) => new Set(Y.filter((n) => n.id === id).map(anahtar)));
    if(G.every((g) => g.size) && G.every((g, j) => G.every((h, l) => l <= j || ![...g].some((s) => h.has(s))))) return z;
  }
  return benzerIslem(x, r);
}
