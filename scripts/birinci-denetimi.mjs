/* “1. sınıfa başlarken” denetimi — build sırasında çalışır.  node scripts/birinci-denetimi.mjs */
import { ACTIVITIES } from '../js/data/activities.js';
import { OYUN, oyunKur } from '../js/data/oyunlar.js';
import { unitsByGrade } from '../js/core/tymm.js';
import * as B from '../js/data/birinci.js';

export function birinciDenetimi(){
  const hata = [], A = new Map(ACTIVITIES.map((a) => [a.id, a])), U = unitsByGrade(1);
  if(B.BAK.length !== 8 || new Set(B.BAK.map((x) => x.id)).size !== 8) hata.push('sekiz ayrı oyun yok');
  if(new Set(B.BAK.map((x) => x.e)).size !== 8) hata.push('etkinlik yineleniyor');
  for(const x of B.BAK){
    const a = A.get(x.e), ek = (m) => hata.push(`${x.id}: ${m}`);
    if(!a || !a.ageGroups.includes('preschool') || a.dur > 15) ek(`${x.e} etkinliği yok, okul öncesine uygun değil ya da uzun`);
    if(!U[x.u - 1]) ek('tema yok');
    for(const [d] of B.SECIM){ const [k, yas] = x.o[d] || []; if(!OYUN[k] || k.startsWith('MAB') !== !!yas || !oyunKur(k, yas).length) ek(`${d}: ${k} oyunu açılmıyor`); }
    if(!x.o.h[0].startsWith('MAB') || !x.o.y[0].startsWith('MAB')) ek('yardım gereken çocuğa 1. sınıf oyunu verilmiş');
    // Kolay geldiyse verilen 1. sınıf oyunu, oyunun ait olduğu temadan olmalı
    if(x.o.k[0].startsWith('MAT') && !U[x.u - 1].outcomes.some((o) => o.code === x.o.k[0])) ek(`${x.o.k[0]} ${x.u}. temada değil`);
  }
  // Metindeki iki iddia programla uyuşmalı: ilk konu yön; toplama yılın ortasında
  const saat = (T) => T.reduce((t, u) => t + u.saat, 0), top = U.findIndex((u) => u.outcomes.some((o) => o.code === 'MAT.1.2.1')), oran = saat(U.slice(0, top)) / saat(U);
  if(U[0].outcomes[0].code !== 'MAT.1.3.1') hata.push('ilk tema yön değil');
  if(oran < .4 || oran > .6) hata.push(`toplama yılın ortasında başlamıyor (%${Math.round(oran * 100)})`);
  if(B.YIL.length !== U.length || B.YIL.some((x) => !(x.hafta > 0))) hata.push('yılın sırası programla uyuşmuyor');
  // Cümleler: en çok 12 sözcük, düz tırnak yok, noktalı biter
  const M = [B.GIRIS, B.OYNA, B.YIL_NOT, B.YARDIMLA, B.NOT, B.ILK.uyum, ...B.BAK.flatMap((x) => [x.yap, x.bak, x.k, x.h]), ...B.YIL.flatMap((x) => [x.ne, x.evde]), ...B.BEKLEME.map((x) => x[1]), ...B.DURUM.map((x) => x[1]), ...B.ILK.sor, ...B.ILK.ogretmen, ...B.ILK.soz.flat()];
  for(const m of M){
    if(!/[.?!”]$/.test(m) || /['"]|kazanım/.test(m)) hata.push(`biçim: ${m}`);
    for(const c of m.split(/(?<=[.?!:”;])\s+/)) if(c.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length > 12) hata.push(`uzun cümle: ${c}`);
  }
  for(const [ad] of B.KAYNAK) if(!B.KANIT.some((k) => k.includes(ad))) hata.push(`kaynak metinde yok: ${ad}`);
  // Öneri: önce “henüz”, en çok iki ayrı oyun; hepsi kolaysa okulun ilk iki konusu
  const hep = (d) => Object.fromEntries(B.BAK.map((x) => [x.id, d]));
  if(B.birinciOneri({}).length || B.birinciOneri({ yon:'k' }).length) hata.push('gereksiz öneri');
  if(B.birinciOneri(hep('k')).map((o) => o.oyun[0]).join() !== 'MAT.1.3.1,MAT.1.3.2') hata.push('kolay önerisi okulun ilk konuları değil');
  if(B.birinciOneri({ yon:'y', rakam:'h' }).map((o) => o.x.id).join() !== 'rakam,yon') hata.push('öneri sırası');
  if(B.birinciOneri({ say:'h', bakis:'h', uzun:'h' }).map((o) => o.x.id).join() !== 'say,uzun') hata.push('aynı oyun iki kez önerildi');
  return hata;
}
if(process.argv[1]?.endsWith('birinci-denetimi.mjs')){ const h = birinciDenetimi(); console.log(h.length ? 'HATA:\n- ' + h.join('\n- ') : '✓ 1. sınıfa başlarken denetimi temiz'); process.exitCode = h.length ? 1 : 0; }
