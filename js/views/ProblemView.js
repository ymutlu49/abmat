/* ══════════════════════════════════════════════════════════
   ABMATO — ProblemView
   Hikâye Problemleri: türe göre beş soruluk serbest alıştırma.
   Sorular js/data/problem.js’ten gelir, oyun ekranında (OyunView) oynanır.
   Kayıt çocuğun `problem` alanında durur; öğrenme haritasına karışmaz.
══════════════════════════════════════════════════════════ */
import { yerelGun } from '../core/gun.js';
import { BaseView } from './BaseView.js';
import { OBEK, obekTur, SINIF_TUR, atolyeKur } from '../data/problem.js';

const GRADE = { grade_1:1, grade_2:2, grade_3:3, grade_4:4 };
const KARISIK = { ad:'Karışık', ikon:'🔀', ornek:'Her türden bir hikâye', soz:'Türler karışınca önce ne olduğunu anlamak gerekir. Biraz zor gelmesi olağan.', siz:'Bugün evde olan bir şeyi soruya çevirin. Sırayla sorun.' };
const obek = (o) => OBEK[o] || KARISIK;

export class ProblemView extends BaseView {
  static sinif(app){ return app._prSinif || GRADE[app._getChild()?.ageGroup] || 1; }
  /** Okula başlamış çocuk (çocuk ekranında düğme görünür) */
  static uygun(app){ return !!GRADE[app._getChild()?.ageGroup]; }
  static render(app){
    const el = document.getElementById('problem-body'); if(!el) return;
    const g = this.sinif(app), d = app._getChild()?.problem?.[g] || {}, cocuk = app._kidsMode?.isOn();
    const alt = (o) => { const x = d[o]; return x ? `<small class="pr-son">${x.n > 1 ? `${x.n} kez oynandı. ` : ''}Son oyunda ${x.s[1]} sorudan ${x.s[0]} tanesi ilk denemede</small>` : ''; };
    const kart = (o) => `<button class="satir" data-obek="${o}" onclick="App._problemAc('${o}')"><span aria-hidden="true">${obek(o).ikon}</span><span><strong>${obek(o).ad}</strong><small>${obek(o).ornek}</small>${alt(o)}</span></button>`;
    el.innerHTML = `
      <p class="rhb-giris">${cocuk ? 'Bir hikâye türü seç.' : 'Her hikâyede başka bir şey aranır: gelen, giden, baştaki, aradaki fark. Birini seçin, beş soru gelsin.'}</p>
      <div class="prog-secim pr-sinif" role="group" aria-label="Sınıf">${[1, 2, 3, 4].map((x) => `<button class="prog-sec" aria-pressed="${x === g}" onclick="App._problemSinif(${x})">${x}. sınıf</button>`).join('')}</div>
      <div class="etk-liste">${Object.keys(OBEK).filter((o) => obekTur(o, g).length).map(kart).join('')}${kart('karisik')}</div>
      ${cocuk ? '' : `<div class="kutu" style="margin-top:1rem"><h2 style="font-size:var(--t-lg)">Yan yana çözerken</h2>
        <ol class="pr-adim"><li>Hikâyeyi birlikte okuyun. Sonra çocuğunuz <b>sayıları söylemeden</b> anlatsın.</li><li>“Ne biliyoruz, ne arıyoruz?” diye sorun.</li><li>Oynasın ya da çizsin: nohut, düğme, parmak, <b>şerit resmi</b>.</li><li>Sonucu hikâyeye geri koyun: “Olabilir mi?”</li></ol>
        <button class="baglanti" onclick="App._rehberAc('problem')">Problemi anlamıyorsa →</button></div>
        <p class="prog-not">Sayılar ve işlemler ${g}. sınıf programının sınırları içindedir${g === 2 ? '. Çarpma ve bölmeli hikâyeler en çok 5’li gruplarladır' : ''}. Türlere ayırma ABMATO’nundur.</p>`}`;
  }
  /** Sıradaki öbek: hiç oynanmamış ilk tür, hepsi oynandıysa en çok yardım gereken. */
  static oneri(app, g, haric){
    const d = app._getChild()?.problem?.[g] || {}, L = Object.keys(OBEK).filter((o) => obekTur(o, g).length && o !== haric);
    return L.find((o) => !d[o]) || L.sort((a, b) => d[a].s[0] / d[a].s[1] - d[b].s[0] / d[b].s[1])[0];
  }
  static ac(app, o){
    const g = this.sinif(app); if(!SINIF_TUR[g] || (o !== 'karisik' && !OBEK[o])) return null;
    return { atolye:o, g, L:atolyeKur(o, g), i:0, sonuc:[] };
  }
  static baslik(o){ return `${obek(o.atolye).ad} · ${o.g}. sınıf`; }
  static kaydet(app, o){
    const c = app._getChild(); if(!c) return;
    const d = ((c.problem ??= {})[o.g] ??= {}), x = d[o.atolye] ??= { n:0 };
    x.n++; x.s = [o.sonuc.filter((y) => y.ilk).length, o.sonuc.length]; x.t = yerelGun();
    app._storage.set('parent', app._parent);
  }
  static son(app, el, o){
    const x = obek(o.atolye), cocuk = app._kidsMode?.isOn(), y = this.oneri(app, o.g, o.atolye), ilk = o.sonuc.filter((s) => s.ilk).length;
    const etk = cocuk ? [] : (x.etk || ['w08', 'w05', 'w02', 'w03']).map((id) => app._repo.byId(id)).filter((a) => a?.ageGroups.includes('grade_' + o.g)).slice(0, 3);
    el.innerHTML = `<div class="oy oy-son"><p class="oy-son-ikon" aria-hidden="true">${x.ikon}</p>
      <h2 id="oy-soru" tabindex="-1">Hikâyeler bitti</h2>
      <p class="oy-son-metin">${ilk === o.sonuc.length ? 'Beş hikâyeyi de ilk denemede çözdün.' : 'Takıldığın hikâyede yeniden baktın. Problem çözmek böyle bir iştir.'}</p>
      <div class="oy-iki"><button class="btn btn-soft" onclick="App._oyunGeri()">Türlere dön</button><button class="btn btn-primary" onclick="App._problemAc('${o.atolye}')">Beş soru daha</button></div>
      ${y ? `<div class="etk-liste" style="text-align:left;margin-top:1rem"><button class="satir" onclick="App._problemAc('${y}')"><span aria-hidden="true">${OBEK[y].ikon}</span><span><small class="yol-tur">Başka bir tür</small><strong>${OBEK[y].ad}</strong><small>${OBEK[y].ornek}</small></span></button></div>` : ''}
      ${cocuk ? '' : `<div class="kutu" style="margin-top:1rem"><h3>Büyüğe not</h3><p>${x.soz}</p><p><b>Şimdi siz kurun:</b> ${x.siz}</p></div>
      ${etk.length ? `<h3 class="prog-baslik">Ekransız devam edin</h3>${etk.map((a) => `<button class="prog-etk" onclick="App._openActivity('${a.id}')"><span aria-hidden="true">${a.emoji}</span><span>${app._esc(a.title)}</span><span>${a.dur} dk</span></button>`).join('')}` : ''}`}</div>`;
    el.querySelector('#oy-soru')?.focus({ preventScroll:true });
  }
}
