/* ABMATO — Oyunların basamakları: her dizide soldan sağa aynı konunun bir sonraki oyunu gelir.
   Oyun bitince “Biraz daha kolayı” ve “Bir adım ilerisi” buradan bulunur.
   Sıralama ABMATO’nundur; Maarif Modeli’nde böyle bir zincir tanımlanmış değildir.
   Bir çıktı birden çok dizide geçebilir; önce yazılan dizi geçerlidir. */
import { TYMM_OO_OUTCOMES } from './tymm-okuloncesi-outcomes.js';

const DIZI = [
  'MAB.1 1.1.1 2.1.1 3.1.1 4.1.1', 'MAB.2 1.1.2 2.1.2 3.1.2 4.1.2', 'MAB.3 1.1.1', '1.1.3 2.1.3 3.1.3 4.1.3', 'MAB.5 1.1.4 2.1.3',
  '1.1.5 2.1.4 3.1.4 4.1.4', 'MAB.4 1.1.6 2.1.5 3.1.7 4.1.5', '1.1.7 2.1.6 3.1.8',
  '1.1.8 2.1.10 2.1.11 3.1.15 4.1.13', '1.1.9 2.1.8 3.1.16',
  'MAB.6 1.2.1 2.2.1 3.2.6 4.2.7 4.2.8', 'MAB.7 1.2.1', 'MAB.8 1.2.2 2.2.2 3.2.1 4.2.1', '3.2.6 3.2.7 4.2.8',
  '1.2.3 2.2.6 3.2.8 4.2.9', '1.2.4 2.2.3 3.2.2 4.2.2', '2.2.4 2.2.5 3.2.3 4.2.3 4.2.4', '3.2.3 3.2.4 4.2.5', '3.2.1 3.2.5 4.2.6',
  '1.3.1 2.3.6 3.3.8 4.3.10', '2.1.7 3.1.9 3.1.10 3.1.11 4.1.6 4.1.7', '3.1.10 4.1.8 4.1.9 4.1.11 4.1.12', '3.1.11 4.1.10',
  '2.1.9 3.1.12 3.1.13 3.1.14', '3.1.5 3.1.6', 'MAB.10 1.3.2 2.3.4', '1.3.3 2.3.1 2.3.2 3.3.1 4.3.1',
  'MAB.9 1.3.4 1.3.5 2.3.3 3.3.2 4.3.2', '3.3.2 3.3.3 4.3.2', '2.3.7 3.3.6 3.3.7 4.3.8 4.3.9', '2.1.11 3.3.4 4.3.3 4.3.4',
  '2.3.5 3.3.5', '4.3.5 4.3.6 4.3.7', 'MAB.11 1.4.1 2.4.1 3.4.1 4.4.2', 'MAB.12 1.4.1', 'MAB.13 1.4.1',
].map((s) => s.split(' ').map((k) => k.startsWith('MAB') ? k : 'MAT.' + k));

const YASLAR = Object.fromEntries(TYMM_OO_OUTCOMES.map((o) => [o.code, Object.keys(o.yas)]));

/** Aynı konunun önceki ve sonraki oyunu: { once, sonra } → { kod, yas } ya da undefined. */
export function oyunKomsu(kod, yas){
  const komsu = (yon) => {
    if(yas){ const Y = YASLAR[kod], i = Y.indexOf(yas) + yon; if(Y[i]) return { kod, yas:Y[i] }; if(yon < 0) return undefined; }
    for(const d of DIZI){
      const k = d.includes(kod) && d[d.indexOf(kod) + yon];
      if(k) return k.startsWith('MAB') ? { kod:k, yas:YASLAR[k].at(-1) } : { kod:k };
    }
  };
  return { once:komsu(-1), sonra:komsu(1) };
}
export const YOL_KODLARI = [...new Set(DIZI.flat())];
