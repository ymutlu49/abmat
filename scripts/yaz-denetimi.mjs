/* Yaz ve yarıyıl planlarının denetimi — build sırasında çalışır.  node scripts/yaz-denetimi.mjs --dokum */
import { ACTIVITIES } from '../js/data/activities.js';
import { OYUN } from '../js/data/oyunlar.js';
import { YAZ, YAZ_SINIF } from '../js/data/yaz.js';
import { TATIL } from '../js/data/tatil.js';
import { bagCoz, activitiesForOutcome, unitsByGrade } from '../js/core/tymm.js';
import { bagHatasi } from './program-denetimi.mjs';

const GRUP = { oo:'preschool', 1:'grade_1', 2:'grade_2', 3:'grade_3', 4:'grade_4' };
const cumleler = (s) => s.split(/(?<=[.?!:”])\s+/).filter(Boolean);
export function yazDenetimi(){
  const hata = [], A = new Map(ACTIVITIES.map((a) => [a.id, a]));
  for(const p in TATIL) for(const { k } of YAZ_SINIF){
    const L = TATIL[p].L[k] || [], ek = (i, m) => hata.push(`${p} ${k}/${i + 1}: ${m}`), oo = k === 'oo';
    if(L.length !== TATIL[p].hafta) hata.push(`${p} ${k}: ${L.length} hafta`);
    if(p === 'yariyil'){
      // Aynı çocuk yazın aynı sınıfın planını yapar: yinelenen iş olmasın. Konular ilk iki temadan (saatlerin yarısından azı) olsun
      for(const alan of ['ad', 'e', 'o', 'd']) for(const x of L) if(YAZ[k].some((z) => z[alan] === x[alan])) hata.push(`${p} ${k}: ${x[alan]} yaz planında da var`);
      if(!oo){
        const U = unitsByGrade(+k), ilk = new Set(U.slice(0, 2).flatMap((u) => u.outcomes.map((o) => o.code))), saat = (T) => T.reduce((t, u) => t + u.saat, 0);
        if(saat(U.slice(0, 2)) / saat(U) > .45) hata.push(`${p} ${k}: ilk iki tema ders saatinin yarısına yakın`);
        L.forEach((x, i) => { for(const kod of [x.o, ...bagCoz(x.prog).map((b) => b.kod)]) if(!ilk.has(kod)) ek(i, `${kod} ilk iki temada değil`); });
      }
    }
    for(const alan of ['ad', 'e', 'o', 'd']) if(new Set(L.map((x) => x[alan])).size !== L.length) hata.push(`${p} ${k}: ${alan} yineleniyor`);
    L.forEach((x, i) => {
      const a = A.get(x.e), kendi = (kod) => oo ? kod.startsWith('MAB') : kod.startsWith(`MAT.${k}.`);
      if(!a) return ek(i, `${x.e} etkinliği yok`);
      if(a.dur > 15) ek(i, `${x.e} ${a.dur} dakika`);
      if(/hafta sonunda|gün sonra|her gün |her sabah/i.test(a.steps.join(' '))) ek(i, `${x.e} bir günde bitmiyor`);
      if(!a.ageGroups.includes(GRUP[k])) ek(i, `${x.e} bu sınıfa uygun değil`);
      if(!OYUN[x.o] || !kendi(x.o)) ek(i, `${x.o} oyunu yok ya da başka sınıfın`);
      hata.push(...bagHatasi(`${p} ${k}/${i + 1}`, x.prog));
      const B = bagCoz(x.prog).map((b) => b.kod);
      if(!B.length || B.some((b) => !kendi(b))) ek(i, `program bağı ${x.prog}`);
      // Haftanın üç günü aynı konuda: oyunun çıktısı ya etkinlikte ya yaz işinde de olmalı
      const elde = activitiesForOutcome(x.o, oo ? '60-72' : undefined).some((y) => y.id === x.e);
      if(!elde && !B.includes(x.o)) ek(i, `${x.o} oyunu haftanın öbür işlerine bağlı değil`);
      for(const alan of ['ad', 'i', 'd', 'yap', 'sor', 'y']) if(!x[alan]) ek(i, `${alan} boş`);
      for(const alan of ['yap', 'sor', 'y', 'dk']) if(x[alan]){
        if(!/[.?!”]$/.test(x[alan])) ek(i, `${alan} noktasız`);
        for(const c of cumleler(x[alan])) if(c.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length > 12) ek(i, `uzun cümle: ${c}`);
        if(/['"]|kazanım/.test(x[alan])) ek(i, `${alan}: tırnak ya da sözcük`);
      }
      if(!/\?$/.test(x.sor) && !/\?/.test(x.sor)) ek(i, 'çocuğa soru yok');
      if(/(?<!\p{L})(?:karpuz|ekme|pide|bölün)/iu.test(x.yap) && !/kes|bıça/i.test(x.dk || '')) ek(i, 'kesme uyarısı yok');
      if(/araba|tabela|plaka|sokak/i.test(x.yap) && /yürürken|park etmiş|durak|pencereden/i.test(x.yap) && !x.dk && !/oyuncak|evde/i.test(x.yap)) ek(i, 'yol uyarısı yok');
      if(x.h){ const v = Function('return ' + x.h)(); if(!new RegExp(`(^|[^\\d])${v}([^\\d]|$)`).test(x.y)) ek(i, `${x.h} = ${v}, yanıtta yok`); }
      else if(/\d/.test(x.y) && /\d/.test(x.sor + x.yap) && !['62', '384', '6480', '48 205'].some((s) => x.yap.includes(s))) ek(i, 'sayılı soru, denetleyen işlem yok');
      for(const [, sol, sag] of x.y.matchAll(/((?:\d+ [−+×÷] )+\d+) = (\d+)/g)){ const v = Function('return ' + sol.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'))(); if(v !== +sag) ek(i, `${sol} = ${sag} yanlış`); }
    });
  }
  return hata;
}
if(process.argv[1]?.endsWith('yaz-denetimi.mjs')){
  const h = yazDenetimi();
  if(process.argv.includes('--dokum')) for(const p in TATIL) for(const { k, ad } of YAZ_SINIF){ console.log('\n' + p + ' ' + ad); TATIL[p].L[k].forEach((x, i) => { const a = ACTIVITIES.find((y) => y.id === x.e); console.log(`${i + 1}. ${x.ad} | ${a.title} (${a.dur} dk) | ${OYUN[x.o].ad} ${x.o} | ${x.d}`); }); }
  console.log(h.length ? 'HATA:\n- ' + h.join('\n- ') : '✓ Tatil planları denetimi: ' + Object.keys(TATIL).length * YAZ_SINIF.length + ' plan, hata yok'); process.exitCode = h.length ? 1 : 0;
}
