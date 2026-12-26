/* “Bunu sorun” satırı ve günün anları: her etkinliğin tek başına anlaşılır bir sorusu, her anın her yaşta en az iki işi olmalı. */
import { ACTIVITIES } from '../js/data/activities.js';
import { sorulacak, sorKodlari } from '../js/data/etk-sor.js';
import { ANLAR, AN_SURE, anListe } from '../js/data/anlar.js';
export function anDenetimi(){
  const S = [], id = new Set(ACTIVITIES.map((a) => a.id));
  for(const k of sorKodlari) if(!id.has(k)) S.push(`etk-sor: ${k} diye etkinlik yok`);
  for(const a of ACTIVITIES) for(const g of a.ageGroups){
    const q = sorulacak(a, g), n = q.split(/\s+/).length;
    if(!q || !/[?]/.test(q)) S.push(`${a.id}: soru yok`);
    else if(n > 20) S.push(`${a.id}: soru ${n} kelime: ${q}`);
    if(/\b(deyin|sorun|gösterin)\b|[“”]/.test(q)) S.push(`${a.id}: soruya yönerge karışmış: ${q}`);
  }
  for(const [k, x] of Object.entries(ANLAR)){
    if(!x.an || !x.not || (x.saat && !x.gunler?.length)) S.push(`an ${k}: eksik alan`);
    for(const g of ['preschool', 'grade_1', 'grade_2', 'grade_3', 'grade_4']) if(anListe(ACTIVITIES, k, g).length < 2) S.push(`an ${k}/${g}: ikiden az iş`);
  }
  for(const a of ACTIVITIES) if(a.sor && a.dur <= AN_SURE && (a.materials.length !== 1 || !a.materials[0].startsWith('Malzeme gerekmez')) && a.context?.some((c) => ANLAR[c])) S.push(`${a.id}: günün anı işi malzeme istiyor`);
  return S;
}
if(import.meta.url === `file://${process.argv[1]}`){ const S = anDenetimi(); console.log(S.length ? S.join('\n') : 'günün anı temiz'); process.exit(S.length ? 1 : 0); }
