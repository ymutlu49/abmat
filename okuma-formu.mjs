/* ABMATO — öğretmen okuma formu: /ogretmenler/okuma
   İçerik uygulamadaki veriden üretilir; form elle güncellenmez. Her paket en çok 20 dakikalıktır.
   Okuma süresi kestirimi: dakikada 150 kelime + madde başına düşünme payı (pay, dakika). Kestirimdir; öğretmenle ölçülmedi. */
import { createHash } from 'node:crypto';
import { OKUL, YANLIS } from './js/data/rehber.js';
import { derinHepsi, derinSoru, derinYazi, TUR } from './js/data/derin.js';
import { AKSAM_SORULARI } from './js/data/aksam-sorulari.js';
import { ACTIVITIES } from './js/data/activities.js';
import { malzemeYaz } from './js/core/etkinlik-suz.js';
import { KAGIT_OYUN, kagitListesi } from './js/data/kagit-oyun.js';
import { MALZEME } from './js/data/malzeme.js';
import { HOME_TRAJ } from './js/data/home-trajectory.js';
import { BASAMAK, basamakDikkat } from './js/data/basamak.js';
import { BASAMAK_PROG } from './js/data/basamak-program.js';
import { veliDili, kodBilesen } from './js/core/tymm.js';
import { ETK_DUZEY, ETK_DIKKAT } from './js/data/etkinlik-duzey.js';
import * as DK from './js/data/diskalkuli.js';

export const OKUMA_SINIF = [['oo', 'Okul öncesi', 'okul-oncesi'], ['1', '1. sınıf', '1-sinif'], ['2', '2. sınıf', '2-sinif'], ['3', '3. sınıf', '3-sinif'], ['4', '4. sınıf', '4-sinif']];
/* Evde Destek konularının yaşı geniş; sınıf yerine konuya göre bölünür. */
const GRUP = [...OKUMA_SINIF, ['bsm', 'Evde Destek', 'evde-destek']];
const HT_SLUG = (k) => BASAMAK[k][1].toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (h) => 'cgiosu'['çğıöşü'.indexOf(h)]).replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const IS = [['gunluk', 'Günlük hayatta'], ['oyun', 'Oyunla'], ['yaprak', 'Masa başında']];
const EN_COK = 20;
const e = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dl = (L) => `<dl class="ok-dl">${L.filter(([, x]) => x).map(([a, x]) => `<div><dt>${a}</dt><dd>${x}</dd></div>`).join('')}</dl>`;
const sirali = (L) => `<ol>${L.map((x) => `<li>${e(x)}</li>`).join('')}</ol>`;

/* tur → ad, neye bakılacak, sınıfın maddeleri: [kod, başlık, gövde] */
const TURLER = {
  okul: { pay:.6, ad:'Okulda nasıl öğretiliyor?', ne:'Ailelere “okulda bu konu böyle işleniyor” diyen kısa anlatımlar.',
    bak:['Sınıfta gerçekten bu sırayla mı işleniyor?', 'Yazılan sınır bu sınıf için doğru mu?', 'Aile okuyunca evde yanlış bir şey yapar mı?'],
    al:(s) => (OKUL[s] || []).map((x) => [`okul ${s} ${x.ad}`, x.ad, dl([['Örnek', e(x.soru)], ['Sınır', e(x.sinir)], ['Adımlar', sirali(x.adim)], ['Eski yol', e(x.eski)], ['Deyin', x.deyin && `“${e(x.deyin)}”`], ['Demeyin', x.demeyin && `“${e(x.demeyin)}”`]])]) },
  yanlis: { pay:.4, ad:'Bu yanlış ne anlatıyor?', ne:'Sık görülen yanlışlar, olası nedeni ve sorulacak soru.',
    bak:['Bu yanlışı sınıfta görüyor musunuz?', 'Yazılan neden doğru mu?', 'Önerilen soru çocuğa yardım eder mi?'],
    al:(s) => YANLIS.filter((x) => x.s === s).map((x) => [`yanlis ${x.id}`, e(x.gor), dl([['Olası neden', e(x.dus)], ['Çocuğa sorun', `“${e(x.sor)}”`], ['Yapın', e(x.yap)]])]) },
  derin: { pay:.45, ad:'Derine inme soruları', ne:'Konuyu çabuk kavrayan çocuk için sorular.',
    bak:['Soru açık mı, yanıtı doğru mu?', 'Üst sınıfın konusuna geçiyor mu?', 'Gerçekten düşündürüyor mu?'],
    al:(s) => (s === 'oo' ? [] : derinHepsi(s)).map((k) => { const x = derinSoru(k); return [`derin ${k}`, derinYazi(e(x.soru)), dl([['Tür', e(TUR[x.tur][1])], ['İpucu', derinYazi(e(x.ipucu))], ['Yanıt', derinYazi(e(x.duy))], ['Konu', x.kod]])]; }) },
  aksam: { pay:.25, ad:'Akşam soruları', ne:'Yatmadan önce okunan kısa öyküler ve soruları.',
    bak:['Yanıt doğru mu?', 'Soru bu yaşa uygun mu?', 'Öykü anlaşılıyor mu?'],
    al:(s) => { const i = { oo:0, 2:1, 4:2 }[s]; return i == null ? [] : AKSAM_SORULARI.map((q) => [`aksam ${q.id} ${i + 1}`, e(q.ad), dl([['Öykü', e(q.oyku)], ['Soru', e(q.s[i][0])], ['Yanıt', e(q.s[i][1])], ['Nasıl?', e(q.s[i][2])]])]); } },
  kagit: { pay:.4, ad:'Kâğıt oyunları', ne:'Yazdırılan ya da elle yapılan malzemeyle iki kişilik kısa oyunlar.',
    bak:['Kurallar açık mı, oyun evde yürür mü?', 'Bu sınıfa uygun mu?', 'Sorulan soru konuyu açar mı?'],
    al:(s) => kagitListesi(s === 'oo' ? 'oo' : +s).filter((k) => ['oo', 1, 2, 3, 4].find((y) => kagitListesi(y).includes(k)) === (s === 'oo' ? 'oo' : +s)).map((k) => { const x = KAGIT_OYUN[k]; return [`kagit ${k}`, e(x.ad), dl([['Malzeme', e(MALZEME[x.mlz].ad)], ['Elle yapılışı', e(MALZEME[x.mlz].elle)], ['Adımlar', sirali(x.adim)], ['Dikkat', e(x.dikkat)], ['Program', x.prog.join(', ')]])]; }) },
  etkinlik: { pay:.35, ad:'Ev etkinlikleri', ne:'Ailenin evde adım adım yapacağı etkinlikler.',
    bak:['Adımlar evde yapılabilir mi, güvenli mi?', 'Bu yaşa uygun mu?', 'Matematik doğru mu?'],
    al:(s) => ACTIVITIES.filter((a) => (a.ageGroups[0] === 'preschool' ? 'oo' : a.ageGroups[0].slice(6)) === s).map((a) => [`etkinlik ${a.id}`, e(a.title),
      dl([['Amaç', e(a.desc)], ['Malzeme', e(malzemeYaz(a.materials))], ['Bunu sorun', a.sor && `“${e(a.sor)}”`], ['Adımlar', sirali(a.steps)], ['İpucu', e(a.tip)], ['Zor gelirse', e(ETK_DUZEY[a.id]?.[0])], ['Kolay gelirse', e(ETK_DUZEY[a.id]?.[1])], ['Dikkat', e(Array.isArray(ETK_DIKKAT[a.id]) ? ETK_DIKKAT[a.id].join(' ') : ETK_DIKKAT[a.id])], ['Program', e((a.tymm_ana?.length ? a.tymm_ana : [...(a.tymm_oo || []), ...(a.tymm_outcomes || [])]).join(', '))]])]) },
  dk: { pay:.5, ad:'Bu yaşta olağan mı?', ne:'Diskalkuli rehberindeki yaş listeleri: sık görülenler ve öğretmene sorulacaklar.',
    bak:['Olağan dediğimiz bu sınıfta gerçekten sık görülüyor mu?', 'Not alın dediğimiz, aileyi boş yere kaygılandırır mı?', 'Eksik ya da yanlış bir madde var mı?'],
    al:(s) => { const g = s === 'oo' ? 'preschool' : 'grade_' + s; return DK.YAS[g] ? [2, 3].flatMap((i) => DK.YAS[g][i].map((x, n) => [`dk ${s} ${i}${n + 1}`, e(x), dl([['Yazıldığı yer', i === 2 ? 'Sık görülür, endişelenmeyin' : 'Aylardır sürüyorsa not alın']])])) : []; } },
  basamak: { pay:.5, ad:'Basamaklar', konu:(m) => m[0].split(' ')[1], konuAd:(k) => BASAMAK[k][1], konuSlug:(k) => HT_SLUG(k), ne:'Bir konunun basamakları ve her basamakta evde yapılacak üç kısa iş.',
    bak:['Basamakların sırası doğru mu?', 'Okuldaki karşılığı doğru seçilmiş mi?', 'Üç iş de o basamağı çalıştırıyor mu, evde yapılabilir mi?', '“Oldu mu?” satırı gözlenebilir bir şey mi?'],
    al:(s) => (s !== 'bsm' ? [] : Object.keys(BASAMAK).flatMap((k) => HOME_TRAJ.trajectories[k].levels.map((l) => [`basamak ${k} ${l.order}`, `${e(BASAMAK[k][1])}, ${l.order}. basamak`,
      dl([['Okuldaki karşılığı', ((x) => `${e(veliDili(x.kod, x.yas))}${x.yas ? ` (${x.yas.replace('-', '–')} ay)` : ''}<br>${e(kodBilesen(x))}`)(BASAMAK_PROG[k][l.order - 1])], ...IS.map(([t, ad]) => [ad, `<b>${e(l[t].t)}</b>${sirali(l[t].adim)}<p><b>Söyleyin:</b> ${e(l[t].soyle)}</p><p><b>Oldu mu?</b> ${e(l[t].isaret)}</p>${basamakDikkat(l[t]) ? `<p><b>Dikkat:</b> ${e(basamakDikkat(l[t]))}</p>` : ''}`])])]))) },
};
const kelime = (h) => h.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
const sure = (m, T) => kelime(m[1] + ' ' + m[2]) / 150 + T.pay;
/* Metin değişirse öz değişir: eski metne verilmiş not, yeni metne yazılmaz. */
const oz = (m) => createHash('sha256').update(m[1] + m[2]).digest('hex').slice(0, 5);

export function okumaPaketleri(){
  const P = [];
  for (const [s, sAd, slug] of GRUP) for (const [tur, T] of Object.entries(TURLER)) {
    const H = T.al(s); if (!H.length) continue;
    // Basamaklar konu konu bölünür: bir konunun sırası ancak birlikte okununca görülür.
    const konu = T.konu ? [...new Map(H.map((m) => [T.konu(m), 0])).keys()] : [null];
    for (const k of konu) {
      const L = k == null ? H : H.filter((m) => T.konu(m) === k), top = L.reduce((t, m) => t + sure(m, T), 0);
      // Paketler eşit uzunlukta olsun: son pakete iki madde kalmasın. Madde büyükse pay bir paketi taşırabilir; o zaman bir paket daha açılır.
      let n = Math.ceil(top / EN_COK), dilim;
      for (;; n++) { dilim = Array.from({ length:n }, () => []); let t = 0;
        for (const m of L) { dilim[Math.min(n - 1, Math.floor(t / (top / n)))].push(m); t += sure(m, T); }
        if (dilim.every((M) => M.reduce((a, m) => a + sure(m, T), 0) <= EN_COK + .4)) break; }
      const kAd = k == null ? T.ad : T.konuAd(k), kSlug = k == null ? tur : T.konuSlug(k);
      dilim.forEach((M, i) => P.push({ s, sAd, tur, T, no:i + 1, n, slug:`${slug}-${kSlug}${n > 1 ? `-${i + 1}` : ''}`, ad:`${kAd}${n > 1 ? ` · ${i + 1}. bölüm` : ''}`,
        dk:Math.max(3, Math.round(M.reduce((a, m) => a + sure(m, T), 0))), M:M.map((m) => ({ kod:m[0], oz:oz(m), bas:m[1], govde:m[2] })) }));
    }
  }
  return P;
}

const SORUN = ['Bilgi yanlış', 'Bu sınıfa uymuyor', 'Dili anlaşılmıyor', 'Güvenli değil', 'Başka'];
export function okumaHub(P, ust){
  return `${ust('Birlikte düzeltelim', 'Bir bölümü okuyun, işaretleyin', 'Metinleri biz yazdık; sınıfı siz biliyorsunuz. Bir bölüm en çok 20 dakika sürer. Kayıt gerekmez.')}
  <section class="section"><div class="container container--narrow">
    <ol class="ok-yol"><li><b>Seçin.</b> Okuttuğunuz sınıftan ya da iyi bildiğiniz konudan bir bölüm açın.</li><li><b>İşaretleyin.</b> Her madde için “Uygun” ya da “Sorun var”.</li><li><b>Gönderin.</b> Sonunda oluşan metni gönderin; adresi formun sonunda yazıyor.</li></ol>
    <p class="muted mt-2">Yarım bırakabilirsiniz; aynı telefonda kaldığınız yerden sürer. İşaretler yalnız sizin cihazınızda durur, ABMATO’ya kendiliğinden gitmez. Adınızı yazmanız gerekmez.</p>
    ${GRUP.map(([s, ad]) => `<h2 class="mt-4">${ad}</h2><div class="ok-liste mt-2">${P.filter((p) => p.s === s).map((p) => `<a class="ok-satir" href="/ogretmenler/okuma/${p.slug}"><span><b>${e(p.ad)}</b><small>${p.M.length} madde · yaklaşık ${p.dk} dakika</small></span><em data-okuma-durum="${p.slug}" data-toplam="${p.M.length}" data-oz="${p.M.map((x) => x.oz).join(' ')}"></em></a>`).join('')}</div>`).join('')}
  </div></section>`;
}
export function okumaSayfa(p, ust){
  const madde = (m, i) => `<fieldset class="ok-madde" data-kod="${e(m.kod)}" data-oz="${m.oz}"><legend><span>${i + 1}</span> ${m.bas}</legend>${m.govde}
      <div class="ok-sec"><label><input type="radio" name="m${i}" value="uygun"> <span>Uygun</span></label><label><input type="radio" name="m${i}" value="sorun"> <span>Sorun var</span></label></div>
      <div class="ok-sorun" hidden><p>Sorun ne?</p><div class="ok-tur">${SORUN.map((x) => `<label><input type="checkbox" value="${x}"> <span>${x}</span></label>`).join('')}</div>
        <label class="ok-not">Nasıl olmalı? <textarea rows="2" maxlength="600"></textarea></label></div></fieldset>`;
  return `${ust(e(p.sAd), `${p.sAd}: ${e(p.T.konu ? p.ad : p.T.ad)}`, `${p.T.ne} ${p.M.length} madde, yaklaşık ${p.dk} dakika.`)}
  <section class="section" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    <form class="ok-form" data-okuma="${p.slug}" data-baslik="${e(`${p.sAd} · ${p.ad}`)}" onsubmit="return false">
      <div class="note note--green"><span class="ni" aria-hidden="true">🔎</span><div><strong>Neye bakın?</strong><ul>${p.T.bak.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
      <noscript><p class="note note--amber">İşaretlemek için tarayıcınızda JavaScript açık olmalı. Metinleri yine de okuyabilirsiniz.</p></noscript>
      ${p.M.map(madde).join('\n')}
      <label class="ok-not ok-genel">Eklemek istediğiniz bir şey var mı? <textarea rows="3" maxlength="1200" data-genel></textarea></label>
      <section class="ok-son" aria-labelledby="ok-son-b"><h2 id="ok-son-b">Sonucu gönderin</h2>
        <p>Aşağıdaki metin işaretlerinizden oluştu. Formu size biri ilettiyse ona gönderin. Sayfayı kendiniz bulduysanız e-postayla gönderin: <a href="mailto:y.mutlu@alparslan.edu.tr?subject=ABMATO%20okuma%20formu">y.mutlu@alparslan.edu.tr</a>. Gönderdiğiniz metinde adınız yazmaz; e-posta adresiniz görünür.</p>
        <textarea class="ok-metin" rows="8" readonly aria-label="Gönderilecek metin"></textarea>
        <div class="flex wrap gap mt-2"><button type="button" class="btn btn-primary" data-ok="paylas" hidden>Paylaş</button><button type="button" class="btn btn-ghost" data-ok="kopyala">Metni kopyala</button><button type="button" class="btn btn-ghost" data-ok="sil">İşaretleri sil</button></div>
        <p class="ok-bildir" role="status"></p>
        <p class="mt-3"><a href="/ogretmenler/okuma">← Bütün bölümler</a></p></section>
      <div class="ok-serit"><span role="status" data-ok-sayi>0 / ${p.M.length} okundu</span><button type="button" class="btn btn-primary btn-sm" data-ok="git">Sıradaki</button></div>
    </form></div></section>`;
}
