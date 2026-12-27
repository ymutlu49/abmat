/* Uygulamadaki bütün yazılarda ve üretilen oyun sorularında geçen eşitlikler yeniden hesaplanır.
   “Umut 36 + 19 = 45 buldu” gibi bilerek yanlış verilenler ancak yanında “buldu, yazdı, yazıyor…” varsa geçer. Hata varsa derleme durur.
   Tek başına: node scripts/esitlik-denetimi.mjs [kaç kez] */
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OYUN, turlar } from '../js/data/oyunlar.js';
import { TYMM_OO_OUTCOMES } from '../js/data/tymm-okuloncesi-outcomes.js';
import { YANLIS_TUR } from '../js/data/yanlis-tur.js';
import { SINIF_TUR, problemUret } from '../js/data/problem.js';

const duz = (s) => String(s ?? '').replace(/<svg.*?<\/svg>/gs, ' ').replace(/<\/b><b>/g, '/').replace(/<br\s*\/?>/g, ' ; ').replace(/<[^>]+>/g, '').replace(/(\d)[\u00A0 ](?=\d{3}(?!\d))/g, '$1').replace(/\u00A0/g, ' ');
const SAYI = String.raw`(?:\d+(?:,\d+)?(?:\/\d+)?|[▢?])`, YAN = `${SAYI}(?: [+−×÷] ${SAYI})*`, ESIT = new RegExp(`(^|[^\\d/.,+−×÷ ] *)(${YAN}(?: = ${YAN})+)(?![\\d/])`, 'g');
const hesap = (y) => Function(`return ${y.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/(\d+),(\d+)/g, '$1.$2').replace(/(\d+)\/(\d+)/g, '($1/$2)')}`)();
const BILEREK = /^\W{0,4}(?:buldu|yaz(?:dı|ıyor|an|mış|ın)|Bu yazımda|Bunu tek başına onar|“İki yan aynı mı|“Arkadaşın böyle yazmış|; Bu eşitlik doğru mu|; Baştaki ile sondaki)|^\W{0,3}\+ __/, BILEREK_ON = /(?:yanlış yazın|onarsın|Eşitliği onar)\W{0,4}$/;
/** kutu: “▢” yerine gelecek yanıt */
function bak(yazi, kutu){
  const T = duz(yazi), kotu = []; let n = 0;
  for(const m of T.matchAll(ESIT)){
    const Y = m[2].split(' = ').map((y) => kutu === undefined ? y : y.replace(/[▢?]/g, kutu)); if(Y.some((y) => /[▢?]/.test(y)) || !Y.some((y) => /[+−×÷]/.test(y))) continue;
    n++; const V = Y.map(hesap); if(V.every((v) => Math.abs(v - V[0]) < 1e-9)) continue;
    const son = T.slice(m.index + m[0].length), on = T.slice(0, m.index + m[1].length), b = Y[0].match(/^(\d+) ÷ (\d+)$/);
    if(b && Math.floor(V[0]) === V[1] && new RegExp(`(?:kalan|artan|artar|kalır)\\D{0,12}${b[1] % b[2]}(?!\\d)|(?<!\\d)${b[1] % b[2]}\\D{0,14}(?:kalan|artan|artar|kalır|kaldı)`, 'i').test(son.slice(0, 60))) continue;
    if(!BILEREK.test(son) && !BILEREK_ON.test(on)) kotu.push(`“${m[2]}” … ${on.slice(-30)}⟦⟧${son.slice(0, 40)}`);
  }
  return { n, kotu };
}
/** “12 + 5 kaç eder?”, “…, 21, ?, 27” gibi sorularda yanıtın kendisi de yeniden bulunur */
function yanit(x){
  const so = duz(x.soru), ac = duz(x.acik), c = x.tip === 'sayi' ? +x.cevap : x.tip === 'sec' ? duz(x.secenek[x.dogru]) : null; if(c === null || (x.tip === 'sec' && !/^\d+$/.test(c))) return '';
  const i = [...so.matchAll(/(?<![\d/] ?)((?:\d+ [+−×÷] )+\d+) (?:kaç eder|kaçtır)\?/g)].pop(); if(i && !/kalan|artan|yaklaşık|tahmin/i.test(so) && Math.floor(hesap(i[1])) !== +c) return `${i[1]} → ${c}`;
  const k = ac.match(/Her adımda (\d+) (artıyor|azalı)|her adımda (\d+) (azalır)/), d = so.match(/(?:\d+|\?)(?:, (?:\d+|\?)){3,}/); if(k && d){ const a = +(k[1] || k[3]) * (/art/.test(k[2] || '') ? 1 : -1), D = d[0].split(', '), T = D.map((s) => s === '?' ? +c : +s); if(T.some((v, j) => j && v - T[j - 1] !== a)) return `${d[0]} → ${c}`; }
  return '';
}
export async function esitlikDenetimi(tur = 25){
  const hata = new Set(); let n = 0, soru = 0; const isle = (ad, yazi, kutu) => { const r = bak(yazi, kutu); n += r.n; for(const k of r.kotu) hata.add(`${ad}: ${k}`); };
  const gez = (v, ad, d = 0) => { if(d > 9) return; if(typeof v === 'string') isle(ad, v); else if(Array.isArray(v)) v.forEach((x, i) => gez(x, `${ad}[${x?.id ?? i}]`, d + 1)); else if(v && typeof v === 'object') for(const k in v) gez(v[k], `${ad}.${k}`, d + 1); };
  const kok = new URL('../js/data/', import.meta.url); for(const f of readdirSync(kok).filter((x) => x.endsWith('.js'))){ const M = await import(new URL(f, kok)); for(const k in M) if(typeof M[k] !== 'function') gez(M[k], `${f} ${k}`); }
  const sor = (ad, x) => { soru++; const c = x.tip === 'sayi' ? x.cevap : x.tip === 'sec' && /^\d+$/.test(duz(x.secenek[x.dogru])) ? duz(x.secenek[x.dogru]) : undefined; isle(ad, x.soru, c); isle(ad, x.acik); if(x.bak) isle(ad, x.bak); const y = yanit(x); if(y) hata.add(`${ad}: yanıt ${y}`); };
  for(const k in OYUN){ const o = TYMM_OO_OUTCOMES.find((x) => x.code === k); for(const y of o ? Object.keys(o.yas) : [null]){ const T = turlar(k, y); for(const h in T) for(let i = 0; i < tur; i++) sor(`${k}${y ? ` ${y}` : ''} ${h}`, T[h]()); } }
  for(const k in YANLIS_TUR) for(let i = 0; i < tur; i++) YANLIS_TUR[k]().forEach((x, j) => sor(`${k} ${j + 1}`, x));
  for(const g in SINIF_TUR) for(const t of SINIF_TUR[g]) for(let i = 0; i < tur; i++){ const p = problemUret(t, +g); isle(`${g}. sınıf ${t}`, p.coz); soru++; }
  return { hata:[...hata], n, soru };
}
if(process.argv[1] === fileURLToPath(import.meta.url)){
  const s = await esitlikDenetimi(Number(process.argv[2]) || 25); if(s.hata.length){ console.error(`HATA (${s.hata.length}):\n- ` + s.hata.slice(0, 40).join('\n- ')); process.exit(1); }
  console.log(`✓ Eşitlik denetimi: ${s.n} eşitlik yeniden hesaplandı (${s.soru} soru ve bütün yazılar), yanlış yok`);
}
