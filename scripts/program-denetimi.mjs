/* Maarif Modeli ilişkilendirmesinin denetimi — build sırasında çalışır; hata varsa derleme durur.
   Kapsam dökümü için: node scripts/program-denetimi.mjs --dokum */
import { ACTIVITIES } from '../js/data/activities.js';
import { ACT_PROG, TRAJ_PROG, programKodlari, programLink } from '../js/data/activity-curriculum.js';
import { ACT_TRAJ } from '../js/data/activity-trajectory.js';
import { HOME_TRAJ } from '../js/data/home-trajectory.js';
import { TYMM_IL_OUTCOMES } from '../js/data/tymm-ilkokul-outcomes.js';
import { TYMM_OO_OUTCOMES, OO_HARF } from '../js/data/tymm-okuloncesi-outcomes.js';
import { SB_MODULLER } from '../js/skill-bridge/data.js';
import { ICERIK_PROG, bagCoz } from '../js/data/icerik-curriculum.js';
import { MATH_TALK_EXTENDED } from '../js/data/math-talk-extended.js';
import { bilesenListesi } from '../js/core/tymm.js';
import { MASA, YOLLAR } from '../js/data/masa.js';
import { VELI_DILI, VELI_DILI_YAS } from '../js/data/tymm-veli-dili.js';
import { MALZEME } from '../js/data/malzeme.js';

/** İçerik bağını (icerik-curriculum yazımı) denetler; hata listesi döner. */
export function bagHatasi(ad, p){
  const hata = [], IL = new Set(TYMM_IL_OUTCOMES.map((o) => o.code)), OO = new Map(TYMM_OO_OUTCOMES.map((o) => [o.code, o]));
  for(const { kod, yas, harf } of bagCoz(p)){
    if(!(yas ? OO.get(kod)?.yas[yas] : IL.has(kod))){ hata.push(`${ad}: ${kod} ${yas || ''} programda yok`); continue; }
    const B = bilesenListesi(kod, yas).map((b) => b.harf);
    if(B.length && !harf.length) hata.push(`${ad}: ${kod} için süreç bileşeni yazılmamış`);
    for(const h of harf) if(!B.includes(h)) hata.push(`${ad}: ${kod}.${h} programda yok`);
  }
  return hata;
}

export function programDenetimi(){
  const hata = [], IL = new Map(TYMM_IL_OUTCOMES.map((o) => [o.code, o])), OO = new Map(TYMM_OO_OUTCOMES.map((o) => [o.code, o]));
  if(IL.size !== 111) hata.push(`ilkokul öğrenme çıktısı 111 değil: ${IL.size}`);
  if(OO.size !== 13) hata.push(`okul öncesi öğrenme çıktısı 13 değil: ${OO.size}`);
  const ana = {}, tum = {}, ooKap = {};
  const ids = new Set(ACTIVITIES.map((a) => a.id));
  if(ids.size !== ACTIVITIES.length) hata.push('yinelenen etkinlik kimliği');
  for(const id of Object.keys(ACT_PROG)) if(!ids.has(id)) hata.push(`${id}: eşlemede var, etkinlik yok`);
  for(const a of ACTIVITIES){
    const l = programLink(a.id);
    if(!l){ hata.push(`${a.id}: program ilişkilendirmesi yok`); continue; }
    if(!l.neden) hata.push(`${a.id}: gerekçe yok`);
    if(!ACT_TRAJ[a.id]) hata.push(`${a.id}: konu ve basamak bağı yok`);
    const yas = new Set();
    for(const [y, L] of Object.entries(l.oo)){
      yas.add('preschool');
      for(const { code, harf } of L){
        const o = OO.get(code);
        if(!o?.yas[y]?.[OO_HARF.indexOf(harf)]) hata.push(`${a.id}: ${y} ay ${code}.${harf} programda yok`);
        ((ooKap[y] ||= {})[code + '.' + harf] ||= []).push(a.id);
      }
    }
    for(const k of [...l.ana, ...l.destek]){
      const o = IL.get(k);
      if(!o){ hata.push(`${a.id}: ${k} programda yok`); continue; }
      yas.add('grade_' + o.grade);
      (tum[k] ||= []).push(a.id);
    }
    if(new Set([...l.ana, ...l.destek]).size !== l.ana.length + l.destek.length) hata.push(`${a.id}: aynı çıktı iki kez`);
    for(const k of l.ana) (ana[k] ||= []).push(a.id);
    for(const { sinif, code } of l.kopru){
      const o = IL.get(code);
      if(!o || o.grade === sinif || yas.has('grade_' + sinif)) hata.push(`${a.id}: ${sinif}. sınıf köprüsü hatalı (${code})`);
      yas.add('grade_' + sinif);
    }
    if([...yas].sort().join() !== [...a.ageGroups].sort().join()) hata.push(`${a.id}: ageGroups [${a.ageGroups}] ≠ program [${[...yas]}]`);
  }
  for(const k of [...IL.keys(), ...OO.keys()]) if(!VELI_DILI[k]) hata.push(`${k}: aile dili metni yok`);
  for(const o of OO.values()) if(Object.keys(o.yas).join() !== Object.keys(VELI_DILI_YAS[o.code] || {}).join()) hata.push(`${o.code}: yaşa göre aile dili eksik ya da fazla`);
  for(const [id, t] of Object.entries(ACT_TRAJ)) for(const x of t.traj){
    const n = HOME_TRAJ.trajectories[x.traj]?.levels.length;
    if(!n || x.levels[0] < 1 || x.levels[1] > n) hata.push(`${id}: ${x.traj} düzeyi ${x.levels} geçersiz`);
  }
  const bag = (ad, liste, P) => {
    for(const id of liste) if(!P[id]) hata.push(`${ad} ${id}: program bağı yok`);
    for(const [id, p] of Object.entries(P)){
      if(!liste.includes(id)) hata.push(`${ad} ${id}: karşılığı yok`);
      const k = programKodlari(p);
      for(const c of k.oo) if(!OO.has(c)) hata.push(`${ad} ${id}: ${c} programda yok`);
      for(const c of k.il) if(!IL.has(c)) hata.push(`${ad} ${id}: ${c} programda yok`);
    }
  };
  bag('basamak konusu', Object.keys(HOME_TRAJ.trajectories), TRAJ_PROG);
  for(const m of SB_MODULLER){ const y = (ne) => hata.push(`Beceri Köprüsü ${m.id}: ${ne}`);
    if(ICERIK_PROG[m.id] === undefined) y('program bağı yok');
    if(m.once && !SB_MODULLER.some((x) => x.id === m.once)) y(`önceki adım yok: ${m.once}`);
    if(m.pdf && !MALZEME[m.pdf]) y(`malzeme yok: ${m.pdf}`);
    if(m.adim.length < 4 || m.adim.length > 5) y(`${m.adim.length} adımı var; dört ya da beş olmalı`);
    for(const [is] of m.adim) if(/^\d/.test(is) || is.length > 90) y(`adım rakamla başlıyor ya da uzun: ${is}`);
  }
  const icerik = [...Object.entries(ICERIK_PROG), ...MATH_TALK_EXTENDED.map((t) => [`soru “${t.soru}”`, t.prog || '?']),
    ...Object.entries(MASA).map(([k, x]) => ['masa ' + k, x.prog]), ...Object.entries(YOLLAR).map(([k, x]) => ['Sayı Yolu ' + k, x.prog])];
  for(const [ad, p] of icerik) hata.push(...bagHatasi(ad, p));
  // Etkinliklerde süreç bileşenleri: harfler geçerli mi, her bileşenin en az iki etkinliği var mı?
  for(const [k, x] of Object.entries(MASA)) for(const s of x.soru || []) if(typeof s[3] !== 'string' || s[3].length < 2 || s[3].length > 120) hata.push(`masa ${k}: yanıtı yok ya da uzun: ${s[1]}`);
  const ilBil = {};
  for(const a of ACTIVITIES) for(const [kod, L] of Object.entries(programLink(a.id)?.bil || {})){
    const B = bilesenListesi(kod).map((b) => b.harf);
    if(B.length && !L.length) hata.push(`${a.id}: ${kod} için süreç bileşeni yazılmamış`);
    for(const h of L){ if(!B.includes(h)) hata.push(`${a.id}: ${kod}.${h} programda yok`); (ilBil[kod + '.' + h] ||= []).push(a.id); }
  }
  const iki = (ad, L = []) => { if(L.length < 2) hata.push(`${ad}: ${L.length ? 'tek etkinliği var (' + L[0] + ')' : 'etkinliği yok'}; en az iki olmalı`); };
  for(const o of IL.values()) for(const b of bilesenListesi(o.code)) iki(`${o.code}.${b.harf}`, ilBil[o.code + '.' + b.harf]);
  for(const o of OO.values()) for(const y in o.yas) for(const b of bilesenListesi(o.code, y)) iki(`${y} ay ${o.code}.${b.harf}`, ooKap[y]?.[o.code + '.' + b.harf]);
  const bos = [...IL.keys()].filter((k) => !tum[k]);
  if(bos.length) hata.push(`etkinliği olmayan ilkokul çıktıları: ${bos.join(' ')}`);
  return { hata, ana, tum, ooKap, IL, OO };
}

if(process.argv[1]?.endsWith('program-denetimi.mjs')){
  const r = programDenetimi();
  if(process.argv.includes('--dokum')){
    console.log('Yalnız destekleyici bağı olanlar:', [...r.IL.keys()].filter((k) => r.tum[k] && !r.ana[k]).join(' ') || '—');
    console.log('Tek etkinlikli:', [...r.IL.keys()].filter((k) => r.tum[k]?.length === 1).join(' ') || '—');
    for(const y of ['36-48', '48-60', '60-72']){
      const hepsi = [...r.OO.values()].flatMap((o) => (o.yas[y] || []).map((_, i) => o.code + '.' + OO_HARF[i]));
      console.log(`${y} ay: ${hepsi.filter((k) => r.ooKap[y]?.[k]).length}/${hepsi.length} bileşen; boş:`, hepsi.filter((k) => !r.ooKap[y]?.[k]).join(' ') || '—');
    }
    for(const g of ['preschool', 'grade_1', 'grade_2', 'grade_3', 'grade_4']) console.log(g, ACTIVITIES.filter((a) => a.ageGroups.includes(g)).length);
  }
  console.log(r.hata.length ? 'HATA:\n- ' + r.hata.join('\n- ') : `✓ Program denetimi: ${ACTIVITIES.length} etkinlik, ${r.IL.size} + ${r.OO.size} öğrenme çıktısı, hata yok`);
  process.exit(r.hata.length ? 1 : 0);
}
