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
  // Aynı ekransız görev iki kez sorulmaz.
  for(const h of H) for(let i = 0; i < kat; i++){ const x = t[h](); if(i && (x.tip === 'yap' || L.some((y) => y.soru === x.soru && y.gorsel === x.gorsel))) continue; L.push({ ...x, harf:h }); }
  return L;
}
