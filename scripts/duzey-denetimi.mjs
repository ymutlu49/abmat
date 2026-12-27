/* Etkinliklerin kolay/zor hâli, akşam soruları ve oyun yollarının denetimi — build sırasında çalışır. */
import { ACTIVITIES } from '../js/data/activities.js';
import { ETK_DUZEY, ETK_DIKKAT } from '../js/data/etkinlik-duzey.js';
import { ETK_KAYNAK } from '../js/data/etkinlik-kaynak.js';
import { AKSAM_SORULARI } from '../js/data/aksam-sorulari.js';
import { YOL_KODLARI, oyunKomsu } from '../js/data/oyun-yollari.js';
import { OYUN } from '../js/data/oyunlar.js';
import { ETK_CIZIM } from '../js/data/etkinlik-cizim.js';
import { MALZEME } from '../js/data/malzeme.js';
import { SAYFA, EN, BOY } from '../malzeme-cizim.mjs';
import { mesajlar, ATOLYE, masaEtkinlik } from '../ogretmen-icerik.mjs';
import { getOutcomesByGrade, getOutcomesByAge, OO_YASLAR } from '../js/core/tymm.js';
import { OKUL, YANLIS, TABLO, PROBLEM, BOLUM, REHBER_SINIF, rehberHtml } from '../js/data/rehber.js';
import { OKUL_CIZIM, TABLO_CIZIM, YANLIS_CIZIM, YOL_CIZIM, okulCizim } from '../js/data/okul-cizim.js';
import { StrategyView } from '../js/views/StrategyView.js';
import { ICERIK_PROG } from '../js/data/icerik-curriculum.js';
import { bagHatasi } from './program-denetimi.mjs';

export function duzeyDenetimi(){
  const hata = [], ids = new Set(ACTIVITIES.map((a) => a.id));
  for(const id of ids){ const d = ETK_DUZEY[id]; if(d?.length !== 2 || d.some((x) => !x || x.length > 130 || !/[.?!”…]$/.test(x))) hata.push(`${id}: kolay/zor hâli eksik ya da biçimsiz`); else if(d[0].slice(0, 24) === d[1].slice(0, 24)) hata.push(`${id}: kolay ve zor hâli aynı başlıyor; biri ötekinin yerine yazılmış olabilir`); }
  for(const id in ETK_KAYNAK) if(!ids.has(id)) hata.push(`${id}: kaynağı var, etkinlik yok`);
  // İpucu aileye yazılır: kısa olur, atıf ve kaynak taşımaz (kaynaklar etkinlik-kaynak.js'te)
  for(const a of ACTIVITIES) if(a.tip.length > 200 || /Kaynak:|ve ark|\((?:[^()]*, )?(?:19|20)\d\d\)/.test(a.tip)) hata.push(`${a.id}: ipucu uzun ya da atıflı`);
  // Küçük parça, zar ya da kesici isteyen etkinlikte güvenlik notu olmalı
  for(const a of ACTIVITIES) if(!ETK_DIKKAT[a.id] && a.materials.some((m) => /düğme|boncuk|nohut|fasulye|mercimek|bozuk para|\bzar\b|makas|bıçak|raptiye|kürdan|tohum|lego/i.test(m))) hata.push(`${a.id}: güvenlik notu yok (${a.materials.join(', ')})`);
  for(const id in ETK_DIKKAT) if(!ids.has(id)) hata.push(`${id}: güvenlik notu var, etkinlik yok`);
  for(const id in ETK_DUZEY) if(!ids.has(id)) hata.push(`${id}: kolay/zor var, etkinlik yok`);
  for(const k of YOL_KODLARI) if(!OYUN[k]) hata.push(`oyun yolu: ${k} oyunu yok`);
  for(const k in OYUN) if(!YOL_KODLARI.includes(k) && k !== 'MAT.4.4.1') hata.push(`${k}: oyun yolunda yeri yok`);
  for(const k of YOL_KODLARI) for(const x of Object.values(oyunKomsu(k, k.startsWith('MAB') ? '60-72' : undefined))) if(x && x.kod === k && !x.yas) hata.push(`${k}: kendine bağlı`);
  // Öğretmen mesajları: her çıktının mesajı var, eksik alan yok, WhatsApp'ta okunacak uzunlukta
  for(const M of [...[1, 2, 3, 4].map((g) => mesajlar(getOutcomesByGrade(g))), ...OO_YASLAR.map((y) => mesajlar(getOutcomesByAge(y), y))])
    for(const m of M) if(/undefined|null/.test(m.metin) || !m.ad || m.metin.length > 900) hata.push(`mesaj ${m.kod}: eksik ya da uzun (${m.metin.length})`);
  for(const [ad, L] of ATOLYE.masalar) for(const id of L) if(!masaEtkinlik(id)) hata.push(`atölye ${ad}: ${id} yok`);
  // Çizimler ve yazdırılabilir malzemeler: etkinlikleri var, çizim bozuk değil, sayfa dışına taşmıyor
  for(const id in ETK_CIZIM) if(!masaEtkinlik(id) || /undefined|NaN/.test(ETK_CIZIM[id]().join(''))) hata.push(`çizim ${id}: etkinlik yok ya da çizim bozuk`);
  for(const k of new Set([...Object.keys(MALZEME), ...Object.keys(SAYFA)])){
    if(!MALZEME[k] || !SAYFA[k]){ hata.push(`malzeme ${k}: tanımı ya da sayfası yok`); continue; }
    for(const id of MALZEME[k].etk) if(!masaEtkinlik(id)) hata.push(`malzeme ${k}: ${id} yok`);
    for(const { ic } of SAYFA[k]()) for(const o of ic) if([o.x, o.x1].some((x) => x < 0) || (o.x || 0) + (o.w || o.r || 0) > EN || (o.y || 0) + (o.h || o.r || 0) > BOY - 48) hata.push(`malzeme ${k}: sayfadan taşıyor`);
  }
  // Takıldığınızda rehberi ve stratejiler: her eşitlik doğru olmalı (bile bile yanlış yazılanlar dışında), kodlar var olmalı
  const esit = (yer, m) => {
    m = m.replace(/(\d)\u00A0(?=\d{3})/g, '$1');
    for(const [, sol, sag] of m.matchAll(/((?:\d+ [−+×÷] )+\d+) = (\d+)(?![\d/]| [−+×÷])/g)){
      const v = Function('return ' + sol.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'))();
      if(v !== +sag) hata.push(`${yer}: ${sol} = ${sag} yanlış, ${v} olmalı`);
    }
  };
  for(const [g, L] of Object.entries(OKUL)) for(const x of L){ esit(`okul ${x.ad}`, x.adim.join(' ') + ' ' + x.demeyin); if(!OYUN[x.kod] || x.kod[4] > g) hata.push(`okul ${x.ad}: ${x.kod}`); }
  // kart çizimleri: her anahtar tam bir karta uymalı, alt yazı en çok iki kısa cümle dolusu olmalı
  const kart = Object.values(OKUL).flat();
  for(const k of Object.keys(OKUL_CIZIM)){ const n = kart.filter((x) => x.kod === k || `${x.kod}|${x.ad}` === k).length; if(n !== 1) hata.push(`okul çizimi ${k}: ${n} karta uyuyor`); }
  for(const x of kart){ const c = okulCizim(x); if(!c) continue; esit(`okul çizimi ${x.kod}`, c[1]); if(c[1].split(' ').length > 16) hata.push(`okul çizimi ${x.kod}: alt yazı uzun`); }
  for(const [k, f] of Object.entries(YANLIS_CIZIM)){ const c = f(); if(!YANLIS.some((x) => x.id === k)) hata.push(`yanlış çizimi ${k}: böyle bir kart yok`); esit(`yanlış çizimi ${k}`, c[1]); if(c[1].split(' ').length > 16) hata.push(`yanlış çizimi ${k}: alt yazı uzun`); }
  for(const [k, f] of Object.entries(YOL_CIZIM)) esit(`hesap yolu çizimi ${k}`, f()[1]);
  if(TABLO_CIZIM.length !== TABLO.yol.length) hata.push('çarpım tablosu: her yola bir resim gerekir');
  // 1–4. sınıfın her öğrenme çıktısının bir anlatım kartı olmalı
  for(const kod of Object.keys(OYUN)) if(/^MAT\.\d+\.\d+\.\d+$/.test(kod) && !(OKUL[kod[4]] || []).some((x) => x.kod === kod)) hata.push(`okul: ${kod} için kart yok`);
  for(const x of YANLIS){ if(!x.yanlis) esit('yanlış ' + x.gor, x.gor.replace(/sorusu.*/, '')); esit('yanlış ' + x.gor, x.yap); if(!OYUN[x.kod] || (x.s !== 'oo' && x.kod[4] !== x.s)) hata.push(`yanlış ${x.gor}: ${x.kod}`); }
  for(const x of PROBLEM.tur) esit('problem ' + x[0], x[6]);
  for(const x of TABLO.yol) esit('tablo ' + x[0], x[2]);
  for(const b of BOLUM) for(const [s] of REHBER_SINIF) if(/undefined|null|NaN/.test(rehberHtml(b.id, s))) hata.push(`rehber ${b.id} ${s}: eksik alan`);
  for(const s of StrategyView.all()){ esit('strateji ' + s.title, [s.why, s.parentTip, ...s.steps.flatMap((x) => [x.eylem, x.ipucu])].join(' | ')); if(ICERIK_PROG['str-' + s.id] === undefined) hata.push(`strateji ${s.title}: program bağı yok`); }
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
