/* Etkinliklerin kolay/zor hâli, akşam soruları ve oyun yollarının denetimi — build sırasında çalışır. */
import { ACTIVITIES } from '../js/data/activities.js';
import { ETK_DUZEY } from '../js/data/etkinlik-duzey.js';
import { AKSAM_SORULARI } from '../js/data/aksam-sorulari.js';
import { YOL_KODLARI, oyunKomsu } from '../js/data/oyun-yollari.js';
import { OYUN } from '../js/data/oyunlar.js';
import { mesajlar, ATOLYE, masaEtkinlik } from '../ogretmen-icerik.mjs';
import { getOutcomesByGrade, getOutcomesByAge, OO_YASLAR } from '../js/core/tymm.js';
import { bagHatasi } from './program-denetimi.mjs';

export function duzeyDenetimi(){
  const hata = [], ids = new Set(ACTIVITIES.map((a) => a.id));
  for(const id of ids){ const d = ETK_DUZEY[id]; if(d?.length !== 2 || d.some((x) => !x || x.length > 130 || !/[.?!”…]$/.test(x))) hata.push(`${id}: kolay/zor hâli eksik ya da biçimsiz`); }
  for(const id in ETK_DUZEY) if(!ids.has(id)) hata.push(`${id}: kolay/zor var, etkinlik yok`);
  for(const k of YOL_KODLARI) if(!OYUN[k]) hata.push(`oyun yolu: ${k} oyunu yok`);
  for(const k in OYUN) if(!YOL_KODLARI.includes(k) && k !== 'MAT.4.4.1') hata.push(`${k}: oyun yolunda yeri yok`);
  for(const k of YOL_KODLARI) for(const x of Object.values(oyunKomsu(k, k.startsWith('MAB') ? '60-72' : undefined))) if(x && x.kod === k && !x.yas) hata.push(`${k}: kendine bağlı`);
  // Öğretmen mesajları: her çıktının mesajı var, eksik alan yok, WhatsApp'ta okunacak uzunlukta
  for(const M of [...[1, 2, 3, 4].map((g) => mesajlar(getOutcomesByGrade(g))), ...OO_YASLAR.map((y) => mesajlar(getOutcomesByAge(y), y))])
    for(const m of M) if(/undefined|null/.test(m.metin) || !m.ad || m.metin.length > 900) hata.push(`mesaj ${m.kod}: eksik ya da uzun (${m.metin.length})`);
  for(const [ad, L] of ATOLYE.masalar) for(const id of L) if(!masaEtkinlik(id)) hata.push(`atölye ${ad}: ${id} yok`);
  const gor = new Set();
  for(const q of AKSAM_SORULARI){
    if(gor.has(q.id) || !/^q-[a-z-]+$/.test(q.id)) hata.push(`${q.id}: kimlik yinelenmiş ya da geçersiz`);
    gor.add(q.id);
    if(!q.ad || !q.ikon || !q.oyku || q.s.length !== 3) hata.push(`${q.id}: eksik alan`);
    q.s.forEach(([soru, yanit, nasil, prog, islem], i) => {
      const k = `${q.id} ${i + 1}. düzey`;
      if(!/\?|\.$/.test(soru) || !yanit || !nasil || !prog) hata.push(`${k}: eksik alan`);
      // Program bağı doğru yaşa mı ait?
      for(const x of prog.split(' ')) if(i === 0 ? !x.startsWith('MAB') : !(i === 1 ? /^[12]\./ : /^[34]\./).test(x)) hata.push(`${k}: ${x} bu düzeye uymuyor`);
      hata.push(...bagHatasi(k, prog));
      // Sağlama: hesaplanan sonuç yanıtta sayı olarak geçmeli.
      if(islem){ const v = String(Function(`return ${islem}`)()); if(!new RegExp(`(^|\\D)${v.replace('.', '\\.')}(\\D|$)`).test(yanit.replace(/ /g, ''))) hata.push(`${k}: ${islem} = ${v}, yanıt “${yanit}”`); }
      else if(/^\d/.test(yanit)) hata.push(`${k}: sayısal yanıtın sağlaması yok`);
    });
  }
  return { hata, soru:AKSAM_SORULARI.length };
}
if(process.argv[1]?.endsWith('duzey-denetimi.mjs')){
  const r = duzeyDenetimi();
  console.log(r.hata.length ? 'HATA:\n- ' + r.hata.join('\n- ') : '✓ Düzey denetimi temiz');
  process.exit(r.hata.length ? 1 : 0);
}
