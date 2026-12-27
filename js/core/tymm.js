/* ABMATO — Türkiye Yüzyılı Maarif Modeli (2026) ile bağ: tek erişim noktası
 *
 *   Kaynaklar (MEB, 2026):
 *    - Okul Öncesi Eğitim Programı, matematik alanı ... js/data/tymm-okuloncesi-outcomes.js
 *    - İlkokul Matematik Dersi Öğretim Programı (1-4) .. js/data/tymm-ilkokul-outcomes.js
 *   ABMATO ekibinin eklediği katman (resmî değildir):
 *    - etkinlik ↔ öğrenme çıktısı bağı ................. js/data/activity-curriculum.js
 *    - aile diliyle kısa anlatım ....................... js/data/tymm-veli-dili.js
 *   Denetim: node scripts/program-denetimi.mjs --dokum
 */
import { TYMM_IL_OUTCOMES } from '../data/tymm-ilkokul-outcomes.js';
import { TYMM_OO_OUTCOMES, OO_YASLAR, OO_HARF } from '../data/tymm-okuloncesi-outcomes.js';
import { VELI_DILI, VELI_DILI_YAS } from '../data/tymm-veli-dili.js';
import { ICERIK_PROG, bagCoz } from '../data/icerik-curriculum.js';
import { ACT_PROG, TRAJ_PROG, programLink, programKodlari } from '../data/activity-curriculum.js';

/** Okul öncesi programındaki matematik alan becerileri */
export const OO_BECERI = Object.freeze({
  MAB6:'Sayma',
  MAB1:'Matematiksel muhakeme',
  MAB2:'Matematiksel problem çözme',
  MAB3:'Matematiksel temsil',
  MAB4:'Veri ile çalışma',
});

/** İlkokul temaları (MAT.<sınıf>.<tema>) */
const TEMA_AD = { 1:'Sayılar ve Nicelikler', 2:'İşlemlerden Cebirsel Düşünmeye', 3:'Nesnelerin Geometrisi', 4:'Veriye Dayalı Araştırma' };
export const temaAdi = (themeCode) => themeCode === 'MAT.4.4'
  ? 'Olayların Olasılığı ve Veriye Dayalı Araştırma' : TEMA_AD[themeCode.split('.')[2]];

/* Programdaki işleniş sırası: tema(bölüm). Bölümsüz temalarda bölüm 0'dır. */
const ISLENIS = {
  1:['3.1','1.1','1.2','2.0','1.3','3.2','4.0'],
  2:['3.1','1.1','2.0','1.2','3.2','4.0'],
  3:['1.1','1.2','2.0','3.1','3.2','4.0'],
  4:['1.1','1.2','2.0','3.1','3.2','3.3','4.0'],
};
/** Bir sınıfın ünitelerini programdaki işleniş sırasıyla döndürür: {id, no, ad, saat, outcomes} */
export function unitsByGrade(grade){
  return ISLENIS[grade].map((k, i) => {
    const [tema, bolum] = k.split('.'), kod = `MAT.${grade}.${tema}`;
    const outcomes = TYMM_IL_OUTCOMES.filter((o) => o.themeCode === kod && (o.themeName.match(/\((\d)\)$/)?.[1] || '0') === bolum);
    return { id:`${grade}.${k}`, no:i + 1, ad:temaAdi(kod) + (bolum === '0' ? '' : ` (${bolum})`), saat:outcomes[0]?.dersSaati, outcomes };
  });
}

const IL = new Map(TYMM_IL_OUTCOMES.map((o) => [o.code, o]));
const OO = new Map(TYMM_OO_OUTCOMES.map((o) => [o.code, o]));
export const getOutcomeByCode = (code) => IL.get(code) || OO.get(code) || null;
export const getOutcomesByGrade = (grade) => TYMM_IL_OUTCOMES.filter((o) => o.grade === grade);
/** Bir yaş aralığında programda yer alan okul öncesi öğrenme çıktıları */
export const getOutcomesByAge = (yas) => TYMM_OO_OUTCOMES.filter((o) => o.yas[yas]);
export const ooBilesen = (code, yas, harf) => OO.get(code)?.yas[yas]?.[OO_HARF.indexOf(harf)] || '';
export const veliDili = (code, yas) => VELI_DILI_YAS[code]?.[yas] || VELI_DILI[code] || '';

/** Bir öğrenme çıktısını destekleyen etkinlikler: [{id, ana}] — ana bağlar önce.
 *  Okul öncesinde yaş aralığı verilir; orada ana/destek ayrımı yoktur. */
export function activitiesForOutcome(code, yas){
  const out = [];
  for(const id of Object.keys(ACT_PROG)){
    const l = programLink(id);
    if(yas){ if(l.oo[yas]?.some((x) => x.code === code)) out.push({ id, ana:true }); }
    else if(l.ana.includes(code)) out.push({ id, ana:true });
    else if(l.destek.includes(code)) out.push({ id, ana:false });
  }
  return out.sort((a, b) => b.ana - a.ana);
}

/** Bir öğrenme çıktısının süreç bileşenleri: [{harf, metin}] (bileşensiz çıktıda boş) */
export function bilesenListesi(code, yas){
  const o = getOutcomeByCode(code);
  if(!o) return [];
  if(yas) return (o.yas[yas] || []).map((metin, i) => ({ harf:OO_HARF[i], metin }));
  return o.bullets.map((b) => ({ harf:b[0], metin:b.replace(/^\S+\)\s*/, '') }));
}
/** Kod ve (varsa) süreç bileşeni, programdaki sözleriyle: “MAT.2.1.4 · b) …” */
export const kodBilesen = ({ kod, harf, yas }) => { const b = harf && bilesenListesi(kod, yas).find((x) => x.harf === harf); return kod + (b ? ` · ${b.harf}) ${b.metin}` : ''); };
/** Etkinliğin bu çıktıda çalıştığı bileşen harfleri */
export function etkinlikHarfleri(id, code, yas){
  const l = programLink(id);
  return !l ? [] : yas ? (l.oo[yas] || []).filter((x) => x.code === code).map((x) => x.harf) : l.bil[code] || [];
}

export { TYMM_IL_OUTCOMES, TYMM_OO_OUTCOMES, OO_YASLAR, OO_HARF, TRAJ_PROG, programLink, programKodlari, ICERIK_PROG, bagCoz };
