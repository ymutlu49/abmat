/* ABMATO — BirinciView (1. sınıfa başlarken)
   Sekiz küçük oyun; aile her birinde “kolay / yardımla / henüz” der, ekran sıradaki adımı ve oyunu gösterir. Puan yok.
   Seçimler çocuğun kaydında durur: c.birinci = { yon:'k', say:'h' }; kaydı olmayan ailede yalnız açık ekranda. İçerik: js/data/birinci.js */
import { BaseView } from './BaseView.js';
import { BAK, SECIM, YARDIMLA, GIRIS, OYNA, birinciOneri, birinciNot, birinciUst, birinciAlt } from '../data/birinci.js';
import { OYUN } from '../data/oyunlar.js';

export class BirinciView extends BaseView {
  static #durum(app){ const c = app._getChild(); return (c ? c.birinci : app._birinci) || {}; }
  static sec(app, id, d){
    const D = { ...this.#durum(app) }, c = app._getChild();
    if(D[id] === d) delete D[id]; else D[id] = d;
    if(c){
      app._parent = { ...app._parent, children:app._parent.children.map((x) => x.id === c.id ? { ...x, birinci:D } : x) };
      app._storage.set('parent', app._parent);
    } else app._birinci = D;
    app._birinciAcik = id; this.render(app);
    document.querySelector(`#birinci-body [data-sec="${id}:${d}"]`)?.focus();
  }
  static satir(ek = '1. sınıfa geçecek çocuk için sekiz küçük oyun'){ return `<button class="satir brn-kart" onclick="App.show('birinci')"><span aria-hidden="true">🎒</span><span><strong>1. sınıfa başlarken</strong><small>${ek}</small></span></button>`; }
  static kart(app){ const n = Object.keys(this.#durum(app)).length; return this.satir(n ? `${n} oyuna baktınız, sıradakine geçin` : 'Ne beklemeli, hangi oyunla başlamalı?'); }
  static render(app){
    const el = document.getElementById('birinci-body'); if(!el) return;
    const D = this.#durum(app), O = birinciOneri(D);
    const oyun = ([k, yas]) => `<button class="btn btn-soft btn-sm" onclick="App._okulOyunu('${k}'${yas ? `,'${yas}'` : ''})">🎮 ${OYUN[k].ad}</button>`;
    const kart = (x) => {
      const d = D[x.id], a = app._repo.byId(x.e);
      return `<details class="rhb" name="birinci"${x.id === app._birinciAcik ? ' open' : ''} ontoggle="if(this.open) App._birinciAcik='${x.id}'"><summary><span>${x.ikon} ${x.ad}</span>${d ? `<b>${SECIM.find(([k]) => k === d)[1]}</b>` : ''}</summary><div>
        <p><b>Oynayın:</b> ${x.yap}</p><p><b>Bakın:</b> ${x.bak}</p>
        <p id="brn-${x.id}"><b>Nasıl geçti?</b></p><div class="rhb-uc" role="group" aria-labelledby="brn-${x.id}">${SECIM.map(([k, , ad]) => `<button class="sec-dugme" data-sec="${x.id}:${k}" aria-pressed="${d === k}" onclick="App._birinciSec('${x.id}','${k}')">${ad}</button>`).join('')}</div>
        ${d ? `<p class="rhb-de"><b>Sıradaki:</b> ${d === 'y' ? YARDIMLA : x[d]}</p><div class="rhb-dug">${oyun(x.o[d])}${d === 'k' ? '' : `<button class="btn btn-soft btn-sm" onclick="App._openActivity('${x.e}')">${a.emoji} ${app._esc(a.title)}</button>`}</div>` : ''}</div></details>`;
    };
    el.innerHTML = `<div class="rhb-ic"><p class="rhb-giris">${GIRIS}</p>
      ${birinciUst('h3')}
      <h3>Birlikte bakın: sekiz küçük oyun</h3><p>${OYNA}</p>${BAK.map(kart).join('')}
      ${O.length ? `<div class="rhb-kutu" id="birinci-oneri"><h3>Bununla başlayın</h3><p>${O[0].d === 'k' ? 'Hepsi kolay geldi. Bunlar 1. sınıfın ilk konuları; isterse oynasın.' : 'Haftada üç dört kez, beşer dakika. Sonra yeniden bakın.'}</p><div class="rhb-dug">${O.map((o) => oyun(o.oyun)).join('')}</div></div>` : ''}
      ${birinciAlt('h3', `<div class="rhb-kutu"><h3>Öğretmene not</h3><p data-kopya>${birinciNot(D)}</p><button class="btn btn-soft btn-sm" onclick="App._rehberKopya(this)">Notu kopyala</button></div>`)}
      <div class="oy-iki"><a class="btn btn-soft" href="/birinci-sinifa-baslarken.pdf" target="_blank" rel="noopener">🖨️ Yazdır</a><a class="btn btn-soft" href="/birinci-sinifa-baslarken" target="_blank" rel="noopener">🌐 Sitede oku</a></div></div>`;
  }
}
