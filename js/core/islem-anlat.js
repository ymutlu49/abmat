/* ABMATO — Ödevdeki işlemi adım adım anlatma. Ekran çizmez; yalnız metin üretir (js/views/AraView.js gösterir).
   Yollar js/data/rehber.js → OKUL ile aynıdır: 10’a tamamlama, parçalayıp toplama, onluk bozma, araya ekleme, parça parça bölme.
   Denetim: scripts/islem-denetimi.mjs her adımdaki eşitliği yeniden hesaplar. */
import { bs } from '../data/oyun-cekirdek.js';

const EN = 999999, AD = ['birlik', 'onluk', 'yüzlük', 'binlik', 'on binlik', 'yüz binlik'], COK = ['Birlikler', 'Onluklar', 'Yüzlükler', 'Binlikler', 'On binlikler', 'Yüz binlikler'];
const ON = { 10:'Onluk', 100:'Yüzlük', 1000:'Binlik' };
const sayi = (s) => +String(s).replace(/[\s.\u00A0]/g, '');
/** Sayının sıfır olmayan basamak parçaları: 347 → [300, 40, 7] */
const parca = (n) => String(n).split('').map((d, i, L) => d * 10 ** (L.length - 1 - i)).filter(Boolean);
const tek = (n) => parca(n).length < 2; // 7, 40, 300 gibi
const yaz = (L, im = ' + ') => L.map(bs).join(im);

const S = '(\\d{1,3}(?:[ .\\u00A0]\\d{3})+|\\d+)', BOSK = '(?:\\?+|_+|[▢□☐◻]|…|\\.{2,}|\\(\\s*\\)|\\[\\s*\\])', OP = '([+\\-−–xX×*:÷/])';
/** Söylendiği gibi yazılan işlem: “52 eksi 27 kaç eder?”, “8 kere 7 = 54”, “5 + kaç = 12” */
const SOZ = { artı:'+', arti:'+', eksi:'−', çarpı:'×', carpi:'×', kere:'×', kez:'×', bölü:'÷', bolu:'÷', eşittir:'=', esittir:'=', kaç:'?', kac:'?' };
const isaretle = (m) => String(m || '').toLocaleLowerCase('tr').replace(/·/g, '×').replace(/[\s=]*\ska[çc](\s+[a-zçğıöşü]+)?\s*[?.]*\s*$/, '').replace(/[a-zçğıöşü]+/g, (w) => SOZ[w] || w).trim();
const opAd = (h) => ({ '+':'+', '-':'−', '−':'−', '–':'−', x:'×', X:'×', '×':'×', '*':'×' }[h] || '÷');
const YALNIZ = new RegExp(`^${S}$`), IKILI = new RegExp(`^${S}\\s*${OP}\\s*${S}$`), KUTULU = new RegExp(`^(?:${S}|${BOSK})\\s*${OP}\\s*(?:${S}|${BOSK})$`), SONKUTU = new RegExp(`=\\s*${BOSK}?\\s*$`), BASKUTU = new RegExp(`^${BOSK}\\s*=\\s*`);
const hesapla = { '+':(a, b) => a + b, '−':(a, b) => a - b, '×':(a, b) => a * b, '÷':(a, b) => a / b };
/** “5 + ? = 12” → aranan sayı da hesaplanır; tam sayı değilse yok:1 */
function kutulu(sol, c, karsi){
  // “5 + x = 12” ve kutusu hiç yazılmamış “5 + = 12”, “+ 5 = 12”, “3 x = 12” de boş kutulu sorudur
  const m = KUTULU.exec(sol.replace(/^x(?=\s*[+\-−–])|([+\-−–]\s*)x$/i, '$1?').replace(/^(?=[+\-−–×*:÷])/, '? ').replace(/([+\-−–×*:÷]|\d\s*x)$/i, '$1 ?')); if(!m || (m[1] === undefined) === (m[3] === undefined)) return null;
  const op = opAd(m[2]), bos = m[1] === undefined ? 'a' : 'b', v = sayi(m[1] ?? m[3]);
  const y = { '+':c - v, '−':bos === 'a' ? c + v : v - c, '×':v ? c / v : NaN, '÷':bos === 'a' ? c * v : c ? v / c : NaN }[op], x = { op, a:bos === 'a' ? y : v, b:bos === 'a' ? v : y, c, bos, ...(karsi && { karsi }) };
  return y >= 0 && Number.isInteger(y) && (op !== '÷' || x.b) ? x : { ...x, [bos]:0, yok:1 };
}
/** “52-27”, “24 x 3”, “12:4”, “2/8 + 3/8” → { op, a, b, p?, q? }; işlem değilse null.
    “52-27=35” → yanit:'35' da gelir. “5 + ? = 12”, “7 + 3 = ? + 5” → { op, a, b, c, bos:'a'|'b', karsi? } */
export function islemCoz(metin){
  const t = isaretle(metin).replace(SONKUTU, '').replace(BASKUTU, '').trim(), P = t.split('=').map((y) => y.trim());
  if(P.length > 2) return null;
  if(P.length === 2){
    const [sol, sag] = YALNIZ.test(P[0]) ? [P[1], P[0]] : P; // “12 = 5 + ?” tersten yazılmıştır
    if(YALNIZ.test(sag)){ const k = kutulu(sol, sayi(sag)); if(k) return k; }
    for(const [bilinen, aranan] of [[sol, sag], [sag, sol]]){ const k = tekIslem(bilinen), c = k && !k.p && hesapla[k.op](k.a, k.b); if(Number.isInteger(c) && c >= 0){ const y = kutulu(aranan, c, { op:k.op, a:k.a, b:k.b, sag:bilinen === sag }); if(y) return y; } }
    const x = tekIslem(sol); return x && !new RegExp(OP).test(sag.replace(/\d\s*\/\s*\d/g, '')) ? { ...x, yanit:sag } : null;
  }
  return tekIslem(t);
}
function tekIslem(t){
  const k = /^(\d+)\s*\/\s*(\d+)\s*([+\-−–])\s*(\d+)\s*\/\s*(\d+)$/.exec(t);
  if(k) return { op:k[3] === '+' ? '+' : '−', a:+k[1], p:+k[2], b:+k[4], q:+k[5] };
  const m = IKILI.exec(t); if(!m) return null;
  const a = sayi(m[1]), b = sayi(m[3]), op = opAd(m[2]);
  if(m[2] === '/' && a < 10) return null; // 3/4: bir kesir, işlem değil
  return { op, a, b };
}
const eldeli = (a, b) => { for(; a && b; a = Math.floor(a / 10), b = Math.floor(b / 10)) if(a % 10 + b % 10 > 9) return true; return false; };
const bozmali = (a, b) => { for(; b; a = Math.floor(a / 10), b = Math.floor(b / 10)) if(a % 10 < b % 10) return true; return false; };

function topla(a, b){
  const B = Math.max(a, b), K = Math.min(a, b), t = a + b;
  if(!K) return { yol:'Sıfır eklemek', sor:'Hiç eklenmezse ne olur?', adim:[`Hiçbir şey eklenmedi. Sayı aynı kalır: ${bs(t)}.`] };
  if(t <= 10 || K <= 3 && B < 20) return { yol:'Büyükten başlama', sor:'Hangisinden başlamak kolay?', adim:[`Büyük sayı cebinde: ${B}.`, `${K} adım ileri say: ${Array.from({ length:K }, (_, i) => B + i + 1).join(', ')}.`] };
  if(K < 10 && B % 10 + K > 10){ const ek = 10 - B % 10, on = B + ek;
    return { yol:`${on === 10 ? 'Önce 10' : 'Önce onluğu doldurma'}`, sor:`${bs(on)} olması için kaç gerekir?`, adim:[`Onluğu doldur: ${bs(B)} + ${ek} = ${bs(on)}.`, `${K} içinden ${ek} gitti: ${K} − ${ek} = ${K - ek}.`, `Kalanı ekle: ${bs(on)} + ${K - ek} = ${bs(t)}.`] }; }
  const A = parca(a), C = parca(b), yer = [...new Set([...A, ...C].map((x) => 10 ** (String(x).length - 1)))].sort((x, y) => y - x);
  const al = (L, y) => L.find((x) => String(x).length === String(y).length) || 0, ara = yer.map((y) => al(A, y) + al(C, y)), duran = ara.filter((_, i) => !(al(A, yer[i]) && al(C, yer[i])));
  if(yer.length === 1){ const y = yer[0], ad = AD[String(y).length - 1]; return { yol:'Aynı basamaktakileri toplama', sor:`Kaç tane ${ad} var?`, adim:[`${a / y} ${ad} ile ${b / y} ${ad}, ${t / y} ${ad} eder.`, `${bs(a)} + ${bs(b)} = ${bs(t)}.`] }; }
  return { yol:'Parçalayıp toplama', sor:'Sonuç aşağı yukarı kaç olur?', adim:[...yer.flatMap((y, i) => al(A, y) && al(C, y) ? [`${COK[String(y).length - 1]}: ${bs(al(A, y))} + ${bs(al(C, y))} = ${bs(ara[i])}.`] : []), ...(duran.length ? [`Yerinde kalan: ${duran.map(bs).join(' ve ')}.`] : []), `Hepsini topla: ${yaz(ara)} = ${bs(t)}.`], not:eldeli(a, b) ? 'Alt alta yazınca da sonuç aynıdır. “Elde 1”, yeni bir onluk ya da yüzlüktür.' : '' };
}
function cikar(a, b){
  const f = a - b, kon = `Kontrol: ${bs(f)} + ${bs(b)} = ${bs(a)}.`;
  if(!b) return { yol:'Sıfır çıkarmak', sor:'Hiçbir şey gitmezse ne kalır?', adim:[`Hiçbir şey gitmedi. Sayı aynı kalır: ${bs(a)}.`] };
  if(!f) return { yol:'Hepsi gitti', sor:'Hepsini verirsen kaç kalır?', adim:[`Olanın hepsi gitti: ${bs(a)} − ${bs(b)} = 0.`] };
  if(b <= 3 && a <= 100) return { yol:'Geri sayma', sor:'Birini verirsen kaç kalır?', adim:[`Büyük sayı cebinde: ${a}.`, `${b} adım geri say: ${Array.from({ length:b }, (_, i) => a - i - 1).join(', ')}.`], kon };
  if(f <= 3 && a <= 100) return { yol:'Aradaki farkı sayma', sor:'İki sayı birbirine yakın mı?', adim:[`Küçük sayıdan başla: ${b}.`, `Büyüğe kadar say: ${Array.from({ length:f }, (_, i) => b + i + 1).join(', ')}. ${f} adım.`], kon };
  if(a <= 10 || a === 20 && b < 10) return { yol:'Parçasını düşünme', sor:`${b} sayısına kaç eklersen ${a} olur?`, adim:[`Toplamaya çevir: ${b} + ▢ = ${a}.`, `${b} + ${f} = ${a}. Öyleyse ${a} − ${b} = ${f}.`] };
  if(a < 20 && b < 10 && a % 10 < b){ const u = a % 10; return { yol:'Önce 10’a inme', sor:'10 kalması için kaç vermelisin?', adim:[`Önce 10’a in: ${a} − ${u} = 10.`, `${b} içinden ${u} gitti: ${b} − ${u} = ${b - u}.`, `Kalanı da çıkar: 10 − ${b - u} = ${f}.`], kon }; }
  if(!bozmali(a, b)){
    const A = parca(a), C = parca(b), L = A.map((x) => [x, C.find((y) => String(y).length === String(x).length) || 0]);
    if(L.length === 1) { const y = 10 ** (String(a).length - 1), ad = AD[String(y).length - 1]; return { yol:'Aynı basamaktakileri çıkarma', sor:`Kaç tane ${ad} var?`, adim:[`${a / y} ${ad} içinden ${b / y} ${ad} gitti: ${f / y} ${ad}.`, `${bs(a)} − ${bs(b)} = ${bs(f)}.`], kon }; }
    const kalan = L.map(([x, y]) => x - y).filter(Boolean);
    return { yol:'Basamak basamak çıkarma', sor:'Her basamakta yetecek kadar var mı?', adim:[...L.map(([x, y]) => y ? `${bs(x)} − ${bs(y)} = ${bs(x - y)}.` : `${bs(x)} olduğu gibi kalır.`), ...(kalan.length > 1 ? [`Kalanları birleştir: ${yaz(kalan)} = ${bs(f)}.`] : [])], kon };
  }
  if(a < 100){ const o = Math.floor(a / 10), u = a % 10, c = Math.floor(b / 10), v = b % 10;
    return { yol:'Onluk bozma', sor:`${u} birlik var, ${v} birlik gerekiyor. Yeter mi?`, adim:[`Bir onluğu boz: ${o - 1} onluk ${u + 10} birlik. Sayı hâlâ ${a}.`, `Birlikler: ${u + 10} − ${v} = ${u + 10 - v}.`, c ? `Onluklar: ${o - 1} − ${c} = ${o - 1 - c}.` : `Onluklar: ${o - 1} onluk kalır.`, `Sonuç ${f}.`], kon }; }
  return { yol:'Araya ekleme', sor:`${bs(b)} sayısından ${bs(a)} sayısına nasıl gidersin?`, adim:araya(b, a, 'Eklediğin sayı farktır'), kon, not:'Alt alta yazınca da sonuç aynıdır.' };
}
/** Küçük sayıdan büyüğe, onluk ve yüzlük duraklarına uğrayarak: 28 + 2 = 30, 30 + 34 = 64 */
function araya(b, a, tekSoz){
  const ek = []; let s = b;
  for(let y = 10; y <= a; y *= 10){ const n = Math.ceil(s / y) * y; if(n > a) break; if(n > s){ ek.push(n - s); s = n; } }
  if(a > s) ek.push(a - s);
  s = b;
  return [...ek.map((e) => { const y = `${bs(s)} + ${bs(e)} = ${bs(s + e)}.`; s += e; return y; }), ek.length > 1 ? `Eklediklerini topla: ${yaz(ek)} = ${bs(a - b)}.` : `${tekSoz}: ${bs(a - b)}.`];
}
/** Boş kutulu soru: 5 + ▢ = 12. Yol hep aynı: önce olayı anla, sonra tersini yap. */
function kutuAnlat({ op, a, b, c, bos, karsi, yok }){
  if(yok) return { uyari:`Kutuya gelecek bir ${op === '×' || op === '÷' ? 'tam sayı' : 'sayı'} yok. Soruyu yeniden okuyun.` };
  if([a, b, c].some((n) => n > EN)) return { uyari:'Bu sayılar ilkokul için çok büyük. Soruyu yeniden okuyun.' };
  const v = bos === 'a' ? b : a, y = bos === 'a' ? a : b, kon = `Kontrol: ${bs(a)} ${op} ${bs(b)} = ${bs(c)}.`, son = `Kutuya gelen sayı: ${bs(y)}.`;
  const on = karsi ? [`Önce ${karsi.sag ? 'sağ' : 'sol'} yanı bul: ${bs(karsi.a)} ${karsi.op} ${bs(karsi.b)} = ${bs(c)}.`, `Öbür yan da ${bs(c)} etmeli.`] : [];
  const cik = (yol, sor, adim, ek = {}) => ({ yol, sor:karsi ? `${bs(karsi.a)} ${karsi.op} ${bs(karsi.b)} kaç eder? Öbür yan kaç etmeli?` : sor, adim:[...on, ...adim], kon, ...ek });
  const say = (k, B) => !k && B > 10 ? [`Hiç yoktu; hepsi eklenir: ${bs(B)}.`] : B === k ? [son] : B - k <= 3 && B <= 100 ? [`${k} sayısından başla.`, `${B} olana kadar say: ${Array.from({ length:B - k }, (_, i) => k + i + 1).join(', ')}. ${B - k} adım.`] : araya(k, B, 'Kutuya gelen sayı');
  if(op === '+') return cik('Üstüne ekleme', `${bs(v)} var, ${bs(c)} olacak. Kaç tane daha gerek?`, say(v, c), { not:'Çıkarmayla da bulunur; bu ikisi birbirinin tersidir.' });
  if(op === '−' && bos === 'b') return cik('Gideni bulma', `${bs(a)} vardı, ${bs(c)} kaldı. Kaç tane gitti?`, [`Kalandan baştaki sayıya çık.`, ...say(c, a)]);
  if(op === '−') return cik('Geri sarma', `${bs(b)} gitti, ${bs(c)} kaldı. Başta daha mı çoktu, daha mı az?`, ['Olayı geri sar: gidenler geri gelsin.', `${bs(c)} + ${bs(b)} = ${bs(a)}.`]);
  if(op === '×'){ const kac = y <= 10 && v <= 10 && y ? [`Atlayarak say: ${Array.from({ length:y }, (_, i) => (i + 1) * v).join(', ')}.`, `${y} adımda ulaştın. ${son}`] : [`Bölmeye çevir: ${bs(c)} ÷ ${bs(v)} = ${bs(y)}.`];
    return cik('Çarpanı bulma', bos === 'b' ? `${bs(a)} tabakta ${bs(c)} zeytin var. Bir tabakta kaç tane?` : `Her tabakta ${bs(b)} zeytin var, hepsi ${bs(c)}. Kaç tabak?`, kac); }
  if(bos === 'a') return cik('Paylaşılanı bulma', `${bs(b)} kişi var, herkese ${bs(c)} düştü. Başta kaç taneydi?`, ['Dağıtılanları geri topla.', `${bs(b)} × ${bs(c)} = ${bs(a)}.`]);
  return cik('Kişi sayısını bulma', `${bs(a)} tane var, herkese ${bs(c)} düştü. Kaç kişi var?`, [`${bs(a)} içinde kaç tane ${bs(c)} var?`, `${bs(a)} ÷ ${bs(c)} = ${bs(b)}.`]);
}
function carp(a, b){
  const t = a * b, K = Math.min(a, b), B = Math.max(a, b), sor = `${bs(a)} × ${bs(b)}: kaç grup var, her grupta kaç tane?`;
  if(!K) return { yol:'Sıfırla çarpma', sor, adim:['Grup yoksa ya da gruplar boşsa hiç nesne yoktur: 0.'] };
  if(K === 1) return { yol:'Birle çarpma', sor, adim:[`Tek grup var, içinde ${bs(B)} tane: ${bs(t)}.`] };
  if(B <= 10){
    if(B === 10) return { yol:'Onluk sayma', sor, adim:[`${K} tane onluk: ${Array.from({ length:K }, (_, i) => (i + 1) * 10).join(', ')}.`] };
    if(K <= 4) return { yol:'Eş grupları sayma', sor, adim:[a > 4 ? `Yerini değiştir: ${a} × ${b} ile ${b} × ${a} aynıdır.` : `${a} grup var, her birinde ${b} tane.`, `Atlayarak say: ${Array.from({ length:a > 4 ? b : a }, (_, i) => (i + 1) * (a > 4 ? a : b)).join(', ')}.`] };
    if(B === 9) return { yol:'10 katından bir grup eksiltme', sor:`10 × ${K} kaç eder?`, adim:[`Kolayını yap: 10 × ${K} = ${10 * K}.`, `Bir ${K} fazla oldu: ${10 * K} − ${K} = ${t}.`] };
    if(K === 5) return { yol:'10 katının yarısı', sor:`10 × ${B} kaç eder?`, adim:[`Kolayını yap: 10 × ${B} = ${10 * B}.`, `5, 10’un yarısı. Yarısını al: ${t}.`] };
    return { yol:'5 katından yararlanma', sor:`5 × ${b} kaç eder?`, adim:[`Bildiğinden başla: 5 × ${b} = ${5 * b}.`, `${a - 5} tane ${b} daha: ${a - 5} × ${b} = ${(a - 5) * b}.`, `Topla: ${5 * b} + ${(a - 5) * b} = ${t}.`] };
  }
  if(ON[K] || ON[B]){ const y = ON[B] ? B : K, n = t / y; if(!tek(n)) return { yol:`${ON[y]} sayma`, sor:`${bs(n)} tane ${ON[y].toLocaleLowerCase('tr')} kaç eder?`, adim:[`${bs(n)} tane ${ON[y].toLocaleLowerCase('tr')} düşün.`, `${bs(n)} × ${bs(y)} = ${bs(t)}.`], not:'Her rakam sola kayar; boşalan yeri sıfır tutar.' }; }
  if(tek(a) && tek(b)){ const s = (n) => +String(n)[0], z = String(a).length + String(b).length - 2, x = s(a) * s(b);
    return { yol:'Sıfırları sona bırakma', sor:`${s(a)} × ${s(b)} kaç eder?`, adim:[`Önce sıfırsız çarp: ${s(a)} × ${s(b)} = ${x}.`, `${[a, b].filter((n) => n > 9).map((n) => `${bs(n)} = ${s(n)} × ${bs(n / s(n))}`).join(' ve ')}. Ayırdığın sıfır: ${z}.`, `Çarpımın sonuna ${z} sıfır yaz: ${bs(t)}.`], not:x % 10 ? '' : `${x} sayısının kendi sıfırı ayrıdır. Onu da sayarsanız bir sıfır eksik kalır.` }; }
  const [cok, az] = parca(K).length === 1 && parca(B).length > 1 ? [B, K] : parca(B).length === 1 ? [K, B] : [B, K];
  const bol = tek(az) ? parca(cok).map((x) => [x, az]) : parca(az).map((x) => [cok, x]), L = bol.map(([x, y]) => x * y);
  return { yol:'Parçalayıp çarpma', sor:'Hangi parçası kolay?', adim:[`${tek(az) ? `${bs(cok)} = ${yaz(parca(cok))}` : `${bs(az)} = ${yaz(parca(az))}`}. Her parçayı ayrı çarp.`, ...bol.map(([x, y], i) => `${bs(x)} × ${bs(y)} = ${bs(L[i])}.`), `Topla: ${yaz(L)} = ${bs(t)}.`], not:'Alt alta yazınca da bu parçalar toplanır.', alan:tek(az) ? [parca(cok), az] : [parca(az), cok] };
}
function bol(a, b){
  const q = Math.floor(a / b), k = a % b, sor = `Kaç tane ${bs(b)} bir araya gelince ${bs(a)} olur ya da ona yaklaşır?`;
  const kon = `Kontrol: ${bs(q)} × ${bs(b)}${k ? ` + ${k}` : ''} = ${bs(a)}.`, son = k ? `Bölüm ${bs(q)}, kalan ${k}.` : `Sonuç ${bs(q)}.`;
  if(!a) return { yol:'Sıfırı paylaştırma', sor:'Hiç yoksa herkese kaç düşer?', adim:['Paylaştıracak bir şey yok: herkese 0 düşer.'] };
  if(b === 1) return { yol:'Bire bölme', sor, adim:[`Tek kişi hepsini alır: ${bs(a)}.`] };
  if(q <= 10) return { yol:'Çarpmayı düşünme', sor, adim:[`Çarpmaya çevir: ▢ × ${bs(b)} = ${bs(a)}.`, k ? `En yakını: ${q} × ${bs(b)} = ${bs(q * b)}. Geriye ${bs(a)} − ${bs(q * b)} = ${k} kalır.` : `${q} × ${bs(b)} = ${bs(a)}.`, son], ...(k && { kon, not:'Kalan her zaman bölenden küçüktür.' }) };
  if(ON[b] && !k) return { yol:'İçindeki parçaları sayma', sor:`${bs(a)} içinde kaç tane ${ON[b].toLocaleLowerCase('tr')} var?`, adim:[`${bs(q)} tane ${ON[b].toLocaleLowerCase('tr')}, ${bs(a)} eder.`, `${bs(a)} ÷ ${bs(b)} = ${bs(q)}.`], kon };
  let r = a; const L = parca(q);
  return { yol:'Parça parça bölme', sor:`Bölüm kaç basamaklı olur? 10 × ${bs(b)}${a >= 100 * b ? ` ve 100 × ${bs(b)}` : ''} kaç eder?`, alan:[L, b], adim:[...L.map((x) => { const y = `${bs(x)} × ${bs(b)} = ${bs(x * b)}. Geriye ${bs(r)} − ${bs(x * b)} = ${bs(r - x * b)} kalır.`; r -= x * b; return y; }), ...(L.length > 1 ? [`Bölümü topla: ${yaz(L)} = ${bs(q)}.`] : []), ...(k ? [son] : [])], kon, ...(/0/.test(String(q).slice(0, -1)) || q % 10 === 0 ? { not:'Bölümdeki sıfır yerini tutar; atlanırsa sonuç küçülür.' } : {}) };
}
const kesirle = ({ op, a, b, p, q }) => {
  if(!p || !q) return { uyari:'Paydası sıfır olan kesir olmaz. Soruyu yeniden okuyun.' };
  if(p !== q) return { uyari:'Paydaları farklı kesirleri toplamak ilkokul programında yok. Soruyu yeniden okuyun; gerekirse öğretmenine sorun.' };
  if(op === '−' && b > a) return { uyari:'İkinci kesir birinciden büyük. Soruyu yeniden okuyun.' };
  const s = op === '+' ? a + b : a - b, im = `${a}/${p} ${op} ${b}/${p} = ${s}/${p}.`;
  return { yol:'Parça sayma', sor:'Dilimlerin boyu değişti mi?', adim:[`Paydalar aynı: bütün ${p} eş parça. Parçanın boyu değişmez.`, `Parçaları ${op === '+' ? 'topla' : 'çıkar'}: ${a} ${op} ${b} = ${s}.`, im, ...(s === p ? [`${p} parçanın hepsi: 1 bütün.`] : s > p && s < 2 * p ? [`${p} parça 1 bütün eder; ${s - p} parça artar: 1 bütün ${s - p}/${p}.`] : [])], not:'Paydalar toplanmaz; payda parçanın adıdır.', masa:op === '+' && s <= p && a && b && [2, 3, 4, 5, 6, 8, 10, 12].includes(p) ? `kesir:${a}+${b}/${p}` : '' };
};
/** İşlemin en çok hangi sınıfta görüldüğü: arama sonuçlarını sıralamak içindir, ekranda yazılmaz. */
export const islemSinif = ({ op, a, b, p }) => p ? '4' : op === '+' || op === '−' ? (((n) => n <= 20 ? '1' : n <= 100 ? '2' : n <= 1000 ? '3' : '4')(op === '+' ? a + b : a)) : op === '×' ? (Math.max(a, b) <= 10 && Math.min(a, b) <= 5 ? '2' : Math.min(a, b) <= 10 && Math.max(a, b) < 100 ? '3' : '4') : a <= 20 && a % b === 0 ? '2' : a <= 100 ? '3' : '4';
/** Aynı konunun rehberdeki adını bulmaya yarayan sözcükler */
export const islemKonu = ({ op, a, b, p, bos, karsi }) => karsi ? ['eşittir', 'işareti'] : bos ? (op === '+' || op === '−' ? ['toplama çıkarma', 'ile'] : ['çarpma', 'bölme']) : p ? ['kesir', op === '+' ? 'toplama' : ''] : op === '+' ? ['toplama', eldeli(a, b) && a + b > 20 ? 'eldeli' : ''] : op === '−' ? ['çıkarma', bozmali(a, b) && a > 20 ? 'bozarak' : ''] : op === '×' ? ['çarpma', ''] : ['bölme', a % b ? 'kalanlı' : ''];

/** → { yol, sor, adim:[…], kon?, not?, masa?, alan? } ya da { uyari }; alan: çizim için [parçalar, öbür çarpan] */
export function islemAnlat(x){
  if(x.p !== undefined) return kesirle(x);
  if(x.bos){ const y = kutuAnlat(x); return y.uyari ? y : { ...y, masa:(x.op === '+' ? x.c : x.a) <= 20 && (x.op === '+' || x.op === '−') ? `dogru:20,${x.op === '+' ? (x.bos === 'a' ? x.b : x.a) : x.c}` : '' }; }
  const { op, a, b } = x;
  if(a > EN || b > EN || op === '×' && a * b > 9999999) return { uyari:'Bu sayılar ilkokul için çok büyük. Soruyu yeniden okuyun.' };
  if(op === '−' && b > a) return { uyari:'İkinci sayı birinciden büyük. İlkokulda böyle bir çıkarma yok; soruyu yeniden okuyun.' };
  if(op === '÷' && !b) return { uyari:'Bir sayı sıfıra bölünmez. Soruyu yeniden okuyun.' };
  if(op === '÷' && a && a < b) return { uyari:`${bs(a)} içinde hiç ${bs(b)} yok: bölüm 0, kalan ${bs(a)}. Sayıların yerini yeniden okuyun.` };
  const y = { '+':topla, '−':cikar, '×':carp, '÷':bol }[op](a, b), kucuk = Math.max(a, b) <= 10;
  const masa = op === '×' && kucuk && a && b ? `alan:${a},${b}` : op === '÷' && b <= 10 && a % b === 0 && a / b <= 10 && a ? `alan:${a / b},${b}` : (op === '+' ? a + b : a) <= 20 && (op === '+' || op === '−') ? `dogru:20,${op === '+' ? Math.max(a, b) : a}` : op === '−' && a < 1000 ? `bloklar:${Math.floor(a / 100)},${Math.floor(a / 10) % 10},${a % 10}` : op === '+' && a + b < 1000 && [1, 10, 100].every((k) => (Math.floor(a / k) % 10) + (Math.floor(b / k) % 10) <= (k === 100 ? 9 : 19)) ? `bloklar:${[100, 10, 1].map((k) => (Math.floor(a / k) % 10) + (Math.floor(b / k) % 10)).join(',')}` : '';
  return { ...y, masa };
}
/** Aynı türden başka bir soru: basamak sayısı ve anlatım yolu aynı kalır, sınıfı büyümez. */
export function benzerIslem({ yanit, ...x }, r = Math.random){
  const yol = islemAnlat(x).yol; if(!yol) return x;
  if(x.bos) return benzerKutu(x, r);
  const ara = (a, b) => a + Math.floor(r() * (b - a + 1)), S = +islemSinif(x);
  const say = (n) => { const u = 10 ** (String(n).length - 1); return n > 9 && tek(n) ? ara(1, 9) * u : n < 10 ? ara(Math.min(n, 2), 9) : ara(u, 10 * u - 1); };
  for(let i = 0; i < 3000; i++){
    const y = x.p ? { ...x, a:ara(1, x.p - 1), b:ara(1, x.p - 1) } : x.op === '÷' ? (() => { const b = say(x.b), q = say(Math.floor(x.a / x.b)); return { op:'÷', a:b * q + (x.a % x.b ? ara(1, b - 1) : 0), b }; })() : { op:x.op, a:say(x.a), b:say(x.b) };
    if(y.a === x.a && y.b === x.b || !y.b || !y.a || String(y.a).length > String(x.a).length || +islemSinif(y) > S || [y.a, y.b].some((n) => n > 9 && n % 10 === 0) && x.a % 10 && x.b % 10) continue;
    if(x.op === '÷' && !(y.a % y.b) !== !(x.a % x.b)) continue;
    if(x.p && (x.op === '+' ? x.a + x.b <= x.p && y.a + y.b > x.p : y.b >= y.a)) continue;
    const z = islemAnlat(y); if(z.yol === yol && !z.uyari && !!z.not === !!islemAnlat(x).not) return y;
  }
  return x;
}
/** Boş kutulu sorunun benzeri: kutu aynı yerde, sayılar aynı büyüklükte */
function benzerKutu(x, r){
  const { karsi, bos, op } = x, saf = benzerCift({ op, a:x.a, b:x.b }, r), c = hesapla[op](saf.a, saf.b);
  if(!karsi) return { ...saf, c, bos };
  const T = c > 2 ? 1 + Math.floor(r() * (c - 1)) : 1; // öbür yan: aynı toplamın başka parçaları
  return { ...saf, c, bos, karsi:karsi.op === '−' ? { ...karsi, a:c + T, b:T } : karsi.op === '+' ? { ...karsi, a:T, b:c - T } : { op:'+', sag:karsi.sag, a:T, b:c - T } };
}
function benzerCift(x, r){
  const ara = (a, b) => a + Math.floor(r() * (b - a + 1)), top = x.op === '+' || x.op === '×' ? hesapla[x.op](x.a, x.b) : x.a, tavan = [10, 20, 100, 1000].find((n) => top <= n) || 1e6;
  for(let i = 0; i < 400; i++){
    const say = (n) => n < 10 ? ara(2, 9) : ara(10 ** (String(n).length - 1), 10 ** String(n).length - 1), p = say(x.b), t = x.op === '÷' ? say(x.a / x.b) : say(x.a), y = x.op === '÷' ? { op:'÷', a:p * t, b:p } : { op:x.op, a:t, b:p };
    if(y.a === x.a && y.b === x.b || x.op === '−' && y.a - y.b < 1) continue;
    const u = x.op === '+' || x.op === '×' ? hesapla[x.op](y.a, y.b) : y.a; if(u <= tavan && (tavan <= 10 || u > tavan / 10)) return y;
  }
  return x;
}
export const islemYaz = ({ op, a, b, p, q, c, bos, karsi }) => {
  if(bos){ const k = `${bos === 'a' ? '▢' : bs(a)} ${op} ${bos === 'b' ? '▢' : bs(b)}`, o = karsi ? `${bs(karsi.a)} ${karsi.op} ${bs(karsi.b)}` : bs(c); return karsi && !karsi.sag ? `${o} = ${k}` : `${k} = ${o}`; }
  return p !== undefined ? `${a}/${p} ${op} ${b}/${q ?? p}` : `${bs(a)} ${op} ${bs(b)}`;
};
