/* Hikâye problemlerinin denetimi — build sırasında çalışır; hata varsa derleme durur.
   Her tür her sınıfta çok kez üretilir: işlem sonucu, program sınırı, şerit resmi ve dil denetlenir.
   Tek başına: node scripts/problem-denetimi.mjs [kaç kez] */
import { OBEK, SINIF_TUR, atolyeKur, ikizSoru, problemUret, resimdenHikaye } from '../js/data/problem.js';
import { fileURLToPath } from 'node:url';

const hesap = (s) => Function(`return ${s.replace(/(\d) (?=\d)/g, '$1').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')}`)();
const sayilar = (m) => [...m.matchAll(/\d+/g)].map((x) => +x[0]);
/** Program sınırları: [toplama–çıkarmada en büyük sayı, çarpma–bölmede en büyük sayı, toplama–çıkarmada, çarpma–bölmede işlem sayısı] */
const SINIR = { 1:[20, 0, 1, 0], 2:[100, 50, 2, 1], 3:[1000, 100, 3, 2], 4:[10000, 1000, 4, 3] };

export function problemDenetimi(n = 60){
  const hata = new Set(), turler = new Set(Object.values(OBEK).flatMap((o) => o.tur));
  for(const g in SINIF_TUR) for(const t of SINIF_TUR[g]) if(!turler.has(t)) hata.add(`${g}. sınıf ${t}: öbeği yok`);
  for(const t of turler) if(!Object.values(SINIF_TUR).some((L) => L.includes(t))) hata.add(`${t}: hiçbir sınıfta yok`);
  for(const g of [1, 2, 3, 4]) for(const t of SINIF_TUR[g]) for(let i = 0; i < n; i++){
    const p = problemUret(t, g), de = (m) => hata.add(`${g}. sınıf ${t}: ${m} — ${p.m}`), [A, B, ta, cb] = SINIR[g], v = hesap(p.isl), c = /[×÷]/.test(p.isl);
    if(/undefined|NaN|null/.test(JSON.stringify(p))) de('bozuk metin');
    if(t === 'kalan'){ const [x, y] = sayilar(p.isl), b = Math.floor(x / y); if(!(x % y) || ![b, b + 1, x % y].includes(p.s) || p.s === p.yanlis) de('kalan yorumu'); }
    else if(v !== p.s) de(`${p.isl} = ${v}, cevap ${p.s}`);
    for(const [, l, r] of p.coz.matchAll(/((?:\d+ [−+×÷] )+\d+) = (\d+)/g)) if(hesap(l) !== +r) de(`çözüm ${l} = ${r}`);
    if(!Number.isInteger(p.s) || p.s < 1 || p.yanlis === p.s || p.yanlis < 0) de(`cevap ${p.s}, yanlış ${p.yanlis}`);
    const D = [...sayilar(p.m), p.s, ...sayilar(p.coz)]; if(Math.max(...D) > (c ? Math.max(B, t === 'paraustu' ? (g === 3 ? 100 : 500) : 0) : A)) de(`sınır dışı sayı ${Math.max(...D)}`);
    const is = p.isl.match(/[−+×÷]/g); if(is.filter((x) => /[+−]/.test(x)).length > ta || is.filter((x) => /[×÷]/.test(x)).length > cb || (g === 2 && is.length > 2)) de('işlem sayısı');
    if(g === 1){ const [x, y] = sayilar(p.isl); if(p.op === '+' ? x % 10 + y % 10 > 10 : x % 10 < y % 10 && x !== 10) de(`onluk bozma ya da elde: ${p.isl}`); }
    if(g === 2 && c){ const [x, y] = sayilar(p.isl); if(p.op === '×' ? Math.min(x, y) > 5 || Math.max(x, y) > 10 : x > 20 || y > 10 || (y > 5 && x / y > 5)) de(`2. sınıf çarpma–bölme: ${p.isl}`); }
    if(p.yan.length < 1 || p.yan.includes(p.isl) || p.yan.some((x) => hesap(x) < 0) || new Set(p.yan).size !== p.yan.length) de(`yanlış seçenek: ${p.yan.join(' ; ')}`);
    if(!COK.has(t) && p.yan.some((x) => hesap(x) === p.s)) de(`yanlış seçenek de doğru sonucu veriyor: ${p.yan.join(' ; ')}`);
    if(p.m.split(/(?<=[.?!]) /).some((x) => x.split(' ').length > 13)) de('uzun cümle');
    if(/\d[’'](?:de|da|den|dan|e|a|i|ı|in|ın)\b/.test(p.m) || /\d/.test(p.oz) || /\d/.test(p.bak)) de('ek ya da sayı');
    const s = p.serit; if(s && !(s.tur === 'parca' ? s.b === s.p + s.q : s.tur === 'kiyas' ? s.X[1] - s.Y[1] === s.f : s.tur === 'es' ? s.n * s.k === s.t : s.X[1] === s.c * s.Y[1])) de('şerit tutmuyor');
    if(s && t !== 'ikisi'){ const a = { parca:{ b:s.b, p:s.p, q:s.q }, kiyas:{ x:s.X?.[1], y:s.Y?.[1], f:s.f }, es:{ t:s.t, k:s.k, n:s.n }, kat:{ x:s.X?.[1], y:s.Y?.[1], c:s.c } }[s.tur][s.x]; if(a !== p.s) de(`şeritte aranan ${a}, cevap ${p.s}`); }
  }
  for(const g of [3, 4]) for(let i = 0; i < n; i++){ const x = resimdenHikaye(g); if(new Set(x.secenek).size !== 3 || /undefined|NaN/.test(JSON.stringify(x))) hata.add(`${g}. sınıf resimden hikâye: seçenek`); }
  // Aynı sayılar, iki hikâye: iki metinde de aynı iki sayı geçer, işlem yalnız sayıların toplamı ya da farkıdır, sorulan işlem yanıtı tutar
  for(const g of [2, 3, 4]) for(let i = 0; i < n * 4; i++){
    const x = ikizSoru(g), [p, q] = x.cift, de = (m) => hata.add(`${g}. sınıf iki hikâye: ${m} — ${p.m} / ${q.m}`), S = (y) => sayilar(y).sort((a, b) => a - b).join(), sor = x.soru.match(/Hangi hikâye <b>(.+?)<\/b>/)?.[1];
    if(S(p.m) !== S(q.m) || S(p.isl) !== S(p.m) || S(q.isl) !== S(q.m) || sayilar(p.m).length !== 2) de('sayılar aynı değil');
    if([p, q].some((y) => hesap(y.isl) !== y.s || y.s < 1 || y.s > SINIR[g][0] || !/^\d+ [+−] \d+$/.test(y.isl)) || p.s < 1) de('işlem');
    const uyan = [p.isl === sor, q.isl === sor]; if(x.dogru !== (uyan[0] && uyan[1] ? 2 : uyan[0] ? 0 : uyan[1] ? 1 : -1)) de(`yanıt ${x.secenek[x.dogru]}, sorulan ${sor}`);
    if(p.tur === q.tur || p.e === q.e || /undefined|NaN/.test(x.soru + x.acik)) de('hikâyeler ayrışmıyor');
  }
  for(const g of [2, 3, 4]) for(let i = 0; i < n; i++){ const L = atolyeKur('ikiz', g), ik = L.filter((x) => x.dogru === 2).length; if(L.length !== 5 || ik < 1 || ik > 2 || L.some((x, j) => j > 1 && x.dogru === L[j - 1].dogru && x.dogru === L[j - 2].dogru)) hata.add(`${g}. sınıf iki hikâye: beşli dengesiz`); }
  return [...hata];
}
const COK = new Set(OBEK.adim.tur);

if(process.argv[1] === fileURLToPath(import.meta.url)){
  const n = Number(process.argv[2]) || 60, h = problemDenetimi(n);
  if(h.length){ console.error(`HATA (${h.length}):\n- ` + h.slice(0, 25).join('\n- ')); process.exit(1); }
  console.log(`✓ Problem denetimi: her tür her sınıfta ${n} kez üretildi, hata yok`);
}
