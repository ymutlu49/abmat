/* Her öğrenme çıktısının ve süreç bileşeninin oyunu var mı; üretilen turlar tutarlı mı? Hata varsa derleme durur. */
import { TYMM_IL_OUTCOMES } from '../js/data/tymm-ilkokul-outcomes.js';
import { TYMM_OO_OUTCOMES, OO_HARF } from '../js/data/tymm-okuloncesi-outcomes.js';
import { OYUN, turlar } from '../js/data/oyunlar.js';
import { ipucu, SORUYA, bitmis } from '../js/data/oyun-ipucu.js';
import { YANLIS } from '../js/data/rehber.js';
import { YANLIS_TUR } from '../js/data/yanlis-tur.js';
import { fileURLToPath } from 'node:url';

const H = 'abcçdefgğh';
let N = 60, hata = new Map(), tip = {}, renk = new Map();
/* Sınıfın sayı sınırı; ölçme ve para birimlerinde gündelik büyük sayılar geçebilir. */
const SINIR = { 2:100, 3:1000 }, SINIRSIZ = /^MAT\.2\.1\.1[01]/;
const sayilar = (x) => [x.soru, x.acik, x.cevap, ...(x.secenek || []), ...(x.ogeler || [])].flatMap((s) => String(s ?? '').replace(/<svg.*?<\/svg>/gs, ' ').replace(/<\/b><b>/g, ' / ').replace(/<[^>]+>/g, ' ').match(/\d{1,3}(?: \d{3})+|\d+/g) || []).map((y) => +y.replace(/ /g, ''));
const renkler = (s) => [...new Set(s.match(/og-[abm](?![a-z])/g) || [])].sort().join();
const ekle = (k, m) => hata.set(`${k}: ${m}`, (hata.get(`${k}: ${m}`) || 0) + 1);
const duz = (s) => String(s).replace(/<[^>]*>/g, '').trim();
function tur(k, x){
  if(!x?.tip || !x.soru) return ekle(k, 'boş tur');
  const metin = JSON.stringify(x); if(/undefined|NaN|Infinity|\[object/.test(metin)) ekle(k, `bozuk metin: ${metin.match(/.{25}(undefined|NaN|Infinity|\[object).{10}/)?.[0]}`);
  if(x.tip !== 'yap' && !x.acik) ekle(k, 'açıklama yok');
  if(x.tip === 'sec' && (x.secenek.length < 2 || x.dogru < 0 || new Set(x.secenek).size !== x.secenek.length)) ekle(k, `seçenek sorunu (${x.secenek.length})`);
  if(x.tip === 'cok' && (!x.dogru.length || x.dogru.length === x.secenek.length || x.dogru.includes(-1) || new Set(x.secenek).size !== x.secenek.length)) ekle(k, 'çoklu seçenek sorunu');
  if(x.tip === 'sira' && (x.ogeler.length < 3 || new Set(x.ogeler).size !== x.ogeler.length)) ekle(k, 'sıra ögeleri sorunu');
  if(x.tip === 'esle' && (x.cift.length < 3 || new Set(x.cift.map((c) => c[1])).size !== x.cift.length)) ekle(k, 'eşleme sorunu');
  if(x.tip === 'ayir' && (x.oge.some(([, i]) => !(i in x.kutu)) || x.kutu.some((_, i) => !x.oge.some((o) => o[1] === i)))) ekle(k, 'kutu sorunu');
  if(x.tip === 'sayi' && (!Number.isInteger(x.cevap) || x.cevap < 0)) ekle(k, `cevap ${x.cevap}`);
  if(x.tip === 'tahmin' && !(x.cevap > 0 && x.cevap <= x.max)) ekle(k, `tahmin ${x.cevap}/${x.max}`);
  if(x.tip === 'dog' && !(x.hedef > x.min && x.hedef < x.max && x.tol > 0)) ekle(k, 'doğru sınırı');
  if(x.kesir && (x.kesir[0] / x.kesir[1] !== x.hedef || x.max > 2 || x.kesir[1] > 20 || x.tol >= 1 / x.kesir[1])) ekle(k, `kesir yeri ${x.kesir}`);
  if(x.tip === 'boya'){ const n = x.w * x.h; if(x.say ? x.say > n : (!x.hedef?.length || [...x.hedef, ...x.on].some((i) => !Number.isInteger(i) || i < 0 || i >= n) || new Set(x.hedef).size !== x.hedef.length || x.hedef.some((i) => x.on.includes(i)))) ekle(k, 'boyama hedefi'); }
  if(x.tip === 'yol' && x.engel.some((i) => i === x.bas[1] * x.w + x.bas[0] || i === x.hedef[1] * x.w + x.hedef[0])) ekle(k, 'engel başta ya da hedefte');
  if(/\d[’'](?:de|da|den|dan|e|a|i|ı|in|ın)\b/.test(duz(x.soru)) && !/10’|12’|4’e|[01]’[ae] daha yakın|\d+’(?:şer|er|şar)/.test(x.soru)) ekle(k, `değişken sayıya ek: ${duz(x.soru).slice(0, 80)}`);
  const sinir = SINIR[k.match(/^MAT\.(\d)/)?.[1]]; if(sinir && !SINIRSIZ.test(k)) for(const v of sayilar(x)) if(v > sinir) ekle(k, `sınıfın sayı sınırını aşıyor: ${v}`);
  if(x.tip === 'sec' && x.secenek.every((o) => o.includes('<svg'))){ const [n, f] = renk.get(k) || [0, 0], d = renkler(x.secenek[x.dogru]); renk.set(k, [n + 1, f + x.secenek.every((o, i) => i === x.dogru || renkler(o) !== d)]); }
  tip[x.tip] = (tip[x.tip] || 0) + 1;
}
/* İpucu ilk yanlıştan sonra görünür: bitmiş bir işi anlatamaz, cevabı söyleyemez. */
let gorulen = new Set();
function ip(k, t, kod, yas){
  const y = t.ipucu ? '' : t.bak || ipucu(t, kod, yas), s = duz(y); if(!s) return;
  if(bitmis(s)) ekle(k, `ipucu bitmiş iş anlatıyor: ${s}`);
  if(t.tip === 'sec' && /^\d{2,}$/.test(duz(t.secenek[t.dogru])) && new RegExp(`(?<!\\d)${duz(t.secenek[t.dogru])}(?!\\d)`).test(s) && !duz(t.soru).includes(duz(t.secenek[t.dogru]))) ekle(k, `ipucu cevabı söylüyor: ${s}`);
  for(const c of s.split(/(?<=[.!?])\s+/)) if(c.split(/\s+/).length > 13) ekle(k, `ipucu uzun: ${c}`);
  gorulen.add(y);
}
function denetle(kod, yas, bek){
  const t = turlar(kod, yas), ad = kod + (yas ? ` (${yas})` : '');
  if(!t || !OYUN[kod].ad) return ekle(ad, 'oyunu yok');
  const var_ = Object.keys(t); for(const h of bek) if(!t[h]) ekle(ad, `${h} bileşeni için tur yok`); for(const h of var_) if(!bek.includes(h)) ekle(ad, `${h} bileşeni programda yok`);
  for(const h of var_) for(let i = 0; i < N; i++) try { const x = t[h](); tur(`${ad} ${h}`, x); ip(`${ad} ${h}`, { ...x, harf:h }, kod, yas); } catch(e){ ekle(`${ad} ${h}`, e.message); }
}
/** Bütün oyunları `n` kez üretip denetler: { hata:[…], oyun, bilesen, tip } */
export function oyunDenetimi(n = 60){
  N = n; hata = new Map(); tip = {}; gorulen = new Set(); renk = new Map();
  let bil = 0;
  for(const o of TYMM_IL_OUTCOMES){ const b = o.bullets.length; bil += b || 1; denetle(o.code, null, b ? [...H].slice(0, b) : ['-']); }
  for(const o of TYMM_OO_OUTCOMES) for(const y in o.yas){ bil += o.yas[y].length; denetle(o.code, y, [...OO_HARF].slice(0, o.yas[y].length)); }
  for(const k in OYUN) if(![...TYMM_IL_OUTCOMES, ...TYMM_OO_OUTCOMES].some((o) => o.code === k)) ekle(k, 'programda yok');
  for(const [k, [m, f]] of renk) if(m > 15 && f / m > .9) ekle(k, 'doğru seçenek renginden belli');
  for(const [k, y] of SORUYA) if(!gorulen.has(y) && n >= 40) ekle('SORUYA', `hiçbir soruya uymayan kalıp: ${k}`);
  /* “Bu yanlış ne?” → beş soru */
  for(const x of YANLIS){
    if(!YANLIS_TUR[x.id]){ ekle(x.id, 'beş sorusu yok'); continue; }
    for(let i = 0; i < N; i++){
      const L = YANLIS_TUR[x.id]();
      if(L.length !== 5) ekle(x.id, `${L.length} soru`);
      if(new Set(L.map((t) => t.soru + (t.gorsel || '') + (t.cevap ?? t.secenek ?? ''))).size !== L.length) ekle(x.id, 'aynı soru iki kez');
      L.forEach((t, j) => { tur(`${x.id} ${j + 1}`, t); if(!t.bak) ekle(`${x.id} ${j + 1}`, 'ipucu yok'); ip(`${x.id} ${j + 1}`, t); if(t.tip === 'sec' && t.secenek.length < 3 && x.id !== 'uzun') ekle(`${x.id} ${j + 1}`, 'iki seçenek'); });
    }
  }
  for(const k in YANLIS_TUR) if(!YANLIS.some((x) => x.id === k)) ekle(k, 'rehberde yok');
  return { hata:[...hata].map(([k, m]) => `${k} (${m})`), oyun:Object.keys(OYUN).length, bilesen:bil, tip };
}

if(process.argv[1] === fileURLToPath(import.meta.url)){
  const n = Number(process.argv[2]) || 60, s = oyunDenetimi(n);
  if(s.hata.length){ console.error('HATA:\n- ' + s.hata.join('\n- ')); process.exit(1); }
  console.log(`✓ Oyun denetimi: ${s.oyun} oyun, ${s.bilesen} bileşen, her biri ${n} kez üretildi, hata yok`);
  if(process.argv.includes('--dokum')) console.log(s.tip);
}
