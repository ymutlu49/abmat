/* ABMATO — Her öğrenme çıktısı için bir oyun; her süreç bileşeni için en az bir tur.
   Eşleme ABMATO’nundur. Tamlığı scripts/oyun-denetimi.mjs her derlemede denetler. */
import { OYUN_1_2 } from './oyunlar-1-2.js';
import { OYUN_3_4 } from './oyunlar-3-4.js';
import { OYUN_OO } from './oyunlar-oo.js';
import { ISIM } from './oyun-cekirdek.js';

export const OYUN = { ...OYUN_1_2, ...OYUN_3_4, ...OYUN_OO };

/** Çıktının tur üreteçleri: { harf: () => tur }. Okul öncesinde yaş aralığı gerekir. */
export const turlar = (kod, yas) => { const o = OYUN[kod]; return o ? (o.t || o.yas?.[yas] || null) : null; };

const ADLAR = new RegExp(`(?:${ISIM.join('|')})`, 'g');
/** Soru kalıbı: sayılar ve çizimler atılır. */
const sade = (s) => String(s).replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]+>/g, ' ').replace(/[\d\u00A0]+/g, '#').replace(/\s+/g, ' ').trim();
/** Takıldığı her sorunun benzeri: aynı bileşenden, önce aynı kalıpta, sayıları ya da konusu değişmiş soru. Tek hâli olan soru aynen gelir. */
export function benzerSorular(kod, yas, takildi){
  const t = turlar(kod, yas) || {}, L = [], ad = (x) => sade(x.soru).replace(ADLAR, 'X'), iz = (x) => [x.soru, x.gorsel, x.cevap, x.hedef, x.dogru, x.secenek || x.ogeler || x.oge || x.cift].map((y) => JSON.stringify(y)).join('|');
  for(const s of takildi){
    if(!t[s.harf] || s.tip === 'yap') continue;
    const A = Array.from({ length:40 }, () => t[s.harf]()).filter((x) => x.tip !== 'yap' && ![...takildi, ...L].some((y) => iz(y) === iz(x)));
    const x = A.find((y) => y.tip === s.tip && ad(y) === ad(s)) || A.find((y) => y.tip === s.tip) || A[0] || (L.some((y) => iz(y) === iz(s)) ? null : s);
    if(x) L.push({ ...x, harf:s.harf });
  }
  return L;
}
/** Bir oyunluk tur listesi: bütün bileşenler sırayla; az bileşen varsa en az 5 tur. */
export function oyunKur(kod, yas, enAz = 5){
  const t = turlar(kod, yas); if(!t) return [];
  const H = Object.keys(t), kat = Math.max(1, Math.ceil(enAz / H.length)), L = [];
  // Aynı ekransız görev ve aynı soru iki kez sorulmaz; aynı konu da olabildiğince yinelenmez.
  const iz = (x) => [x.soru, x.gorsel || '', x.cevap ?? '', ...(x.secenek || x.ogeler || (x.oge || []).map((o) => o[0]) || []).slice().sort()].join('|');
  const ayni = (x) => L.some((y) => iz(y) === iz(x)), konu = (x) => x.konu && L.some((y) => y.konu === x.konu);
  // Yalnız sayıları değişen, doğru yanıtı aynı cümle olan soru bir oyunda bir kez gelir; yoksa çocuk cümleyi ezberler.
  const kalip = (x) => { const c = x.tip === 'sec' ? sade(x.secenek[x.dogru]) : ''; return /\s/.test(c) && !c.includes('#') && c.length > 12 ? sade(x.soru).replace(ADLAR, 'X') + c : ''; };
  const eski = (x) => { const y = kalip(x); return !!y && L.some((z) => kalip(z) === y); };
  const uygun = (h, n) => { for(let k = 0; k < n; k++){ const x = t[h](); if(!ayni(x) && !konu(x) && !eski(x) && !(x.tip === 'yap' && L.some((y) => y.harf === h))) return { ...x, harf:h }; } return null; };
  for(const h of H) for(let i = 0; i < kat; i++){ const x = uygun(h, 12) || (i ? null : { ...t[h](), harf:h }); if(x) L.push(x); }
  // Kalıbı tükenen bileşenin yerini, aynı oyunun öbür bileşenleri doldurur.
  for(let k = 0; k < 24 && L.length < Math.min(enAz, H.length * kat); k++){ const h = H[k % H.length], x = uygun(h, 4); if(x) L.splice(L.map((y) => y.harf).lastIndexOf(h) + 1, 0, x); }
  return L;
}
