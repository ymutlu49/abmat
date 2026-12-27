/* OkuSay konuları (js/data/okusay.js) doğru yere mi bağlı?
   Her konunun öğrenme çıktısı resmî programda bulunmalı, sınıfı ya da yaşı tutmalı; evde yapılacak etkinlik o çıktıya ve o sınıfa ait olmalı.
   Girişsiz açılan öyküler birer konuya bağlı olmalı; bağlantıda çocuğa ya da aileye ait hiçbir bilgi taşınmamalı. Hata varsa derleme durur. */
import { getOutcomeByCode, activitiesForOutcome } from '../js/core/tymm.js';
import { ACTIVITIES } from '../js/data/activities.js';
import { ACIK, OKUSAY, OYKU, oykuAdres, oykuler } from '../js/data/okusay.js';

export function okusayDenetimi(){
  const H = [], etk = new Map(ACTIVITIES.map((a) => [a.id, a])), gor = new Set();
  for(const x of OYKU){
    const yer = `“${x.ad}” (${x.s === 'oo' ? x.yas + ' ay' : x.s + '. sınıf'}, ${x.kod})`, o = getOutcomeByCode(x.kod), ayni = `${x.s}|${x.yas}|${x.kod}|${x.ad}`;
    if(gor.has(ayni)) H.push(`${yer}: iki kez yazılmış`); gor.add(ayni);
    if(!o){ H.push(`${yer}: böyle bir öğrenme çıktısı yok`); continue; }
    if(x.s === 'oo' ? !o.yas?.[x.yas] : String(o.grade) !== x.s) H.push(`${yer}: çıktı bu sınıfa ya da yaşa ait değil`);
    if(!x.etk.length) H.push(`${yer}: evde yapılacak etkinlik yok`);
    const bagli = new Set(activitiesForOutcome(x.kod, x.yas || undefined).map((a) => a.id)), grup = x.s === 'oo' ? 'preschool' : 'grade_' + x.s;
    for(const id of x.etk){
      const a = etk.get(id);
      if(!a) H.push(`${yer}: ${id} diye bir etkinlik yok`);
      else if(!a.ageGroups.includes(grup)) H.push(`${yer}: ${id} “${a.title}” bu sınıf için değil`);
      else if(!bagli.has(id)) H.push(`${yer}: ${id} “${a.title}” bu çıktıya bağlı değil`);
    }
    if(x.acik ? oykuAdres(x) !== `${OKUSAY}#oyku-${x.acik}` : !oykuAdres(x).startsWith(`${OKUSAY}#lib${x.s === 'oo' ? 0 : x.s}-`) || !/#lib[0-4](-[a-z0-9]+)+$/.test(oykuAdres(x))) H.push(`${yer}: bağlantı beklenen biçimde değil: ${oykuAdres(x)}`);
    if(oykuler(x.kod, x.yas || undefined)[0]?.kod !== x.kod) H.push(`${yer}: çıktısından öyküye ulaşılamıyor`);
  }
  for(const k in ACIK) if(OYKU.filter((x) => x.acik === k).length !== 1) H.push(`Açık öykü “${ACIK[k][1]}” tam bir konuya bağlı olmalı`);
  for(const x of OYKU) if(x.acik && !ACIK[x.acik]) H.push(`“${x.ad}”: ${x.acik} diye açık bir öykü yok`);
  return H;
}

if(process.argv[1]?.endsWith('okusay-denetimi.mjs')){ const H = okusayDenetimi(); console.log(H.length ? H.join('\n') : `✅ ${OYKU.length} OkuSay konusu doğru öğrenme çıktısına ve etkinliğe bağlı`); process.exit(H.length ? 1 : 0); }
