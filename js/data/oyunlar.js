/* ABMATO — Her öğrenme çıktısı için bir oyun; her süreç bileşeni için en az bir tur.
   Eşleme ABMATO’nundur. Tamlığı scripts/oyun-denetimi.mjs her derlemede denetler. */
import { OYUN_1_2 } from './oyunlar-1-2.js';
import { OYUN_3_4 } from './oyunlar-3-4.js';
import { OYUN_OO } from './oyunlar-oo.js';

export const OYUN = { ...OYUN_1_2, ...OYUN_3_4, ...OYUN_OO };

/** Çıktının tur üreteçleri: { harf: () => tur }. Okul öncesinde yaş aralığı gerekir. */
export const turlar = (kod, yas) => { const o = OYUN[kod]; return o ? (o.t || o.yas?.[yas] || null) : null; };

/** Bir oyunluk tur listesi: bütün bileşenler sırayla; az bileşen varsa en az 5 tur. */
export function oyunKur(kod, yas, enAz = 5){
  const t = turlar(kod, yas); if(!t) return [];
  const H = Object.keys(t), kat = Math.max(1, Math.ceil(enAz / H.length)), L = [];
  // Aynı ekransız görev ve aynı soru iki kez sorulmaz; aynı konu da olabildiğince yinelenmez.
  const iz = (x) => [x.soru, x.gorsel || '', x.cevap ?? '', ...(x.secenek || x.ogeler || (x.oge || []).map((o) => o[0]) || []).slice().sort()].join('|');
  const ayni = (x) => L.some((y) => iz(y) === iz(x)), konu = (x) => x.konu && L.some((y) => y.konu === x.konu);
  for(const h of H) for(let i = 0; i < kat; i++){
    let x = t[h]();
    for(let k = 0; k < 8 && (ayni(x) || konu(x)); k++) x = t[h]();
    if(i && (x.tip === 'yap' || ayni(x) || konu(x))) continue;
    L.push({ ...x, harf:h });
  }
  return L;
}
