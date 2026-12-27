/* ABMATO — AnView (Günün anı)
   Aile “sofradayız” der, malzemesiz ve en çok 5 dakikalık tek iş görür: sorulacak soru ve birkaç kısa adım.
   app._an = { k: an, g: yaş grubu (kaydı olmayan ailede), i: kaçıncı soru, son: yapılan etkinlik } */
import { islemBag } from '../core/islem.js';
import { BaseView } from './BaseView.js';
import { ANLAR, anListe } from '../data/anlar.js';
import { sorulacak } from '../data/etk-sor.js';
import { izgara, kutu } from '../core/sade.js';

const GRUP = [['preschool', 'Okul öncesi'], ['grade_1', '1. sınıf'], ['grade_2', '2. sınıf'], ['grade_3', '3. sınıf'], ['grade_4', '4. sınıf']];
export class AnView extends BaseView {
  static #grup(app){ return app._getChild()?.ageGroup || app._an.g || 'preschool'; }
  /** Yapılmayanlar önde; sıra her gün bir kayar ki aynı soru hep başta durmasın. */
  static #liste(app){
    const L = anListe(app._repo.all(), app._an.k, this.#grup(app)), yap = new Set(app._getChild()?.completedActivities || []);
    const gun = Math.floor(Date.now() / 864e5), K = L.map((_, i) => L[(i + gun) % L.length]);
    return [...K.filter((a) => !yap.has(a.id)), ...K.filter((a) => yap.has(a.id))];
  }
  static cipler(secili){
    return `<div class="cip-sira" role="group" aria-label="Şu an ne yapıyorsunuz?">${Object.entries(ANLAR).map(([k, x]) => `<button class="sec-dugme" data-an="${k}"${secili ? ` aria-pressed="${k === secili}"` : ''} onclick="App._anAc('${k}')"><span aria-hidden="true">${x.ikon}</span> ${x.ad}</button>`).join('')}</div>`;
  }
  /** Bugün ekranı: altı an, simge ve ad */
  static kutular(){ return izgara(Object.entries(ANLAR).map(([k, x]) => kutu(x.ikon, x.ad, `App._anAc('${k}')`, '', ` data-an="${k}"`)), 'an-kutu'); }
  static ac(app, k){ app._a11y?.stop?.(); app._an = { k:ANLAR[k] ? k : 'meal', g:app._an?.g, i:0 }; app._an.L = this.#liste(app).map((a) => a.id); }
  static grup(app, g){ app._an.g = g; this.ac(app, app._an.k); this.render(app); document.querySelector(`#an-body [data-g="${g}"]`)?.focus({ preventScroll:true }); }
  static baska(app){ app._a11y?.stop?.(); const n = app._an; n.i = (n.i + 1) % n.L.length; n.son = null; this.render(app); this.#odak(); }
  static yaptik(app){
    app._a11y?.stop?.();
    const id = app._an.L[app._an.i]; app._an.son = id;
    if(app._getChild()) app._complete(id);
    this.render(app); this.#odak();
  }
  /** “2. sınıf: …” diye başlayan adım yalnız o sınıfa görünür. */
  static #adimlar(a, g){ return a.steps.map((s) => /^([1-4])\. sınıf: (.+)$/s.exec(s) || s).filter((m) => typeof m === 'string' || g === 'grade_' + m[1]).map((m) => typeof m === 'string' ? m : m[2][0].toLocaleUpperCase('tr') + m[2].slice(1)); }
  /** Uygulamaya dönünce günün saatine uyan an */
  static simdi(h = new Date().getHours()){ return h >= 20 || h < 5 ? 'bedtime' : h >= 17 ? 'meal' : h < 10 ? 'commute' : 'waiting'; }
  static #odak(){ const h = document.querySelector('#an-body h2'); if(h){ h.tabIndex = -1; h.focus({ preventScroll:true }); } document.getElementById('an-body')?.closest('.view')?.scrollTo?.(0, 0); window.scrollTo(0, 0); }

  static render(app){
    const el = document.getElementById('an-body'); if(!el) return;
    if(!app._an) this.ac(app, 'meal');
    if(!app._an.L.length){ el.innerHTML = `<div class="bos"><p>Bu an için etkinlik bulunamadı.</p></div>${this.cipler(app._an.k)}`; return; }
    const { k, L, i, son } = app._an, x = ANLAR[k], a = app._repo.byId(L[i]), g = this.#grup(app), soru = sorulacak(a, g), [ilk, ...gerisi] = this.#adimlar(a, g);
    el.innerHTML = islemBag(`${app._getChild() ? '' : `<div class="cip-sira an-grup" role="group" aria-label="Çocuğunuzun sınıfı">${GRUP.map(([y, ad]) => `<button class="sec-dugme" data-g="${y}" aria-pressed="${y === g}" onclick="App._anGrup('${y}')">${ad}</button>`).join('')}</div>`}
      ${son ? `<section class="an-kart bitti"><small>${x.ikon} ${x.ad}</small><h2>Bugünlük bu yeter.</h2>
        <div class="rhb-dug">${app._getChild() ? `<button class="btn btn-primary" onclick="App.show('dashboard')">Ana sayfa</button>` : '<button class="btn btn-primary" onclick="App.beginFree()">Çocuğuma göre başlat</button>'}${L.length > 1 ? '<button class="btn btn-soft" onclick="App._anBaska()">Bir soru daha</button>' : ''}</div></section>`
      : `<section class="an-kart" aria-label="Bunu sorun"><small>${x.ikon} ${x.ad} · ${a.dur} dk</small>
        <div class="an-soru"><h2>${soru}</h2>${app._a11y?.ttsButton?.(soru, { label:'🔊' }) || ''}</div>
        ${x.dikkat ? `<p class="dikkat">${x.not}</p>` : ''}
        <p class="an-ilk">${ilk}</p>
        <details><summary>Devamı</summary><ol class="adimlar" aria-label="${a.title}">${gerisi.map((s) => `<li>${s}</li>`).join('')}</ol><p><strong>İpucu:</strong> ${a.tip}</p>${a.sesAlt ? `<p><strong>Olmuyorsa:</strong> ${a.sesAlt}</p>` : ''}</details>
        <div class="rhb-dug"><button class="btn btn-primary" onclick="App._anYaptik()">✓ Sorduk</button>${L.length > 1 ? '<button class="btn btn-soft" onclick="App._anBaska()">Başka soru</button>' : ''}</div></section>`}
      ${x.saat ? `<button class="satir" onclick="App._takvimAc('${k}')"><span aria-hidden="true">🗓️</span><span><strong>Telefonum hatırlatsın</strong></span></button>` : ''}
      <div class="an-baska">${this.cipler(k)}</div>`);
  }
}
