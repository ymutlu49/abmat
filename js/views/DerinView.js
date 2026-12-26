/* ABMATO — DerinView (Derine inme)
   Konuyu çabuk kavrayan çocuk için aynı konuda düşündüren sorular; 1. ve 2. sınıf. Puan yok, süre yok.
     render()    → ekran: bir soru, nasıl sorulur, bütün sorular
     oyunSonu()  → bütün soruları ilk denemede bilen çocuğa oyun bitince gösterilen kutu
     dugme()     → harita ve program ekranındaki bağlantı
   “Konuştuk” işareti çocuğun kaydında durur: c.derin = { 'MAT.1.2.2:0':1 }; kaydı olmayan ailede yalnız açık ekranda. İçerik: js/data/derin.js */
import { BaseView } from './BaseView.js';
import { DERIN, DERIN_SINIF, TUR, GIRIS, NEDEN, derinVar, derinHepsi, derinSoru, derinKutu, derinNasil, derinKanit } from '../data/derin.js';
import { OYUN } from '../data/oyunlar.js';
import { YolService } from '../services/YolService.js';
import { unitsByGrade, veliDili } from '../core/tymm.js';

export class DerinView extends BaseView {
  static #isaret(app){ const c = app._getChild(); return (c ? c.derin : app._derinIz) || {}; }
  static #sinif(app){ return app._derin?.g || ({ grade_1:'1', preschool:'1' })[app._getChild()?.ageGroup] || (app._getChild() ? '2' : '1'); }
  static #ses(app, k){ return app._a11y?.ttsButton?.(derinSoru(k).soru, { label:'🔊' }) || ''; }
  static satir(){ return `<button class="satir brn-kart" onclick="App._derinAc()"><span aria-hidden="true">🐳</span><span><strong>Derine inme</strong><small>1. ve 2. sınıf için ${derinHepsi().length} düşündüren soru</small></span></button>`; }
  static dugme(kod){ return derinVar(kod) ? `<button class="prog-etk" data-derin-ac="${kod}" onclick="App._closeModal();App._derinAc('${kod}')"><span aria-hidden="true">🐳</span><span>Derine inme soruları</span><span>${DERIN[kod].length} soru</span></button>` : ''; }

  /** Sıradaki soru: önce istenen konu, sonra rahat gelen konular, sonra sınıfın öbür soruları. Konuşulanlar en sona kalır. */
  static #sec(app, g, kod, haric){
    const iz = this.#isaret(app), c = app._getChild(), al = (L) => L[Math.floor(Math.random() * L.length)];
    const L = derinHepsi(g).filter((k) => k !== haric), yeni = L.filter((k) => !iz[k]);
    if(kod){ const K = L.filter((k) => derinSoru(k).kod === kod); return K.find((k) => !iz[k]) || K[0]; }
    return al(yeni.filter((k) => YolService.durum(c, derinSoru(k).kod) === 'rahat')) || al(yeni) || al(L);
  }
  static ac(app, h = ''){
    const kod = derinVar(h) ? h : null, g = kod ? kod[4] : /^[12]$/.test(h) ? h : null;
    app._derin = g ? { g } : {}; app._derin.k = this.#sec(app, this.#sinif(app), kod); app._derinKonu = kod;
  }
  static baska(app){ app._derin.k = this.#sec(app, this.#sinif(app), null, app._derin.k); this.render(app); this.#odak('#derin-kart .rhb-drn-soru'); }
  static sinif(app, g){ app._derin = { g }; app._derin.k = this.#sec(app, g); app._derinKonu = null; this.render(app); this.#odak(`#derin-body [data-g="${g}"]`); }
  static #odak(s){ const e = document.querySelector(s); if(e){ e.tabIndex = e.tagName === 'BUTTON' ? 0 : -1; e.focus({ preventScroll:true }); } }
  static konustuk(app, k, b){
    const D = { ...this.#isaret(app) }, c = app._getChild();
    if(D[k]) delete D[k]; else D[k] = 1;
    if(c){
      app._parent = { ...app._parent, children:app._parent.children.map((x) => x.id === c.id ? { ...x, derin:D } : x) };
      app._storage.set('parent', app._parent);
    } else app._derinIz = D;
    // Açık ipuçları kapanmasın diye ekran yeniden kurulmaz; aynı sorunun bütün düğmeleri güncellenir
    document.querySelectorAll(`[data-konustuk="${k}"]`).forEach((e) => { e.setAttribute('aria-pressed', !!D[k]); e.textContent = D[k] ? '✓ Konuştuk' : 'Konuştuk'; });
    document.querySelectorAll(`[data-iz="${k.split(':')[0]}"]`).forEach((e) => { e.textContent = this.#iz(D, k.split(':')[0]); });
  }
  static #iz(D, kod){ const n = DERIN[kod].filter((_, i) => D[`${kod}:${i}`]).length; return n ? '✓'.repeat(n) : ''; }
  static #dugmeler(app, k, ek = ''){
    const v = !!this.#isaret(app)[k];
    return `<div class="rhb-dug"><button class="sec-dugme" data-konustuk="${k}" aria-pressed="${v}" onclick="App._derinKonustuk('${k}')">${v ? '✓ ' : ''}Konuştuk</button>${ek}</div>`;
  }

  static render(app){
    const el = document.getElementById('derin-body'); if(!el) return;
    if(!app._derin?.k) this.ac(app);
    const g = this.#sinif(app), k = app._derin.k, iz = this.#isaret(app), s = derinSoru(k), ust = app._getChild() && !['grade_1', 'grade_2', 'preschool'].includes(app._getChild().ageGroup);
    const oyun = (kod) => `<button class="btn btn-soft btn-sm" onclick="App._okulOyunu('${kod}')">🎮 ${OYUN[kod].ad}</button>`;
    el.innerHTML = `<div class="rhb-ic"><p class="rhb-giris">${GIRIS} ${NEDEN}</p>
      ${ust ? '<p class="aksam-not">3. ve 4. sınıfın soruları hazırlanıyor. Şimdilik 2. sınıfın sorularını deneyebilirsiniz.</p>' : ''}
      <div class="rhb-sinif" role="group" aria-label="Sınıf seçin">${DERIN_SINIF.map(([x, ad]) => `<button class="btn btn-sm ${x === g ? 'btn-primary' : 'btn-soft'}" data-g="${x}" aria-pressed="${x === g}" onclick="App._derinSinif('${x}')">${ad}</button>`).join('')}</div>
      <div id="derin-kart">${derinKutu(k, { ses:this.#ses(app, k), konu:OYUN[s.kod].ad, alt:this.#dugmeler(app, k, `<button class="btn btn-primary btn-sm" onclick="App._derinBaska()">Başka soru →</button>`) })}</div>
      ${derinNasil('h3')}
      <h3>${g}. sınıfın bütün soruları</h3>
      ${unitsByGrade(+g).map((u) => `<h4 class="yol-tema">${u.ad}</h4>${u.outcomes.map(({ code }) => `<details class="rhb" data-derin-konu="${code}"${code === app._derinKonu ? ' open' : ''}><summary><span>${OYUN[code].ikon} ${app._esc(veliDili(code))}</span><b data-iz="${code}">${this.#iz(iz, code)}</b></summary><div>
        ${DERIN[code].map((_, i) => derinKutu(`${code}:${i}`, { ses:this.#ses(app, `${code}:${i}`), alt:this.#dugmeler(app, `${code}:${i}`) })).join('')}<div class="rhb-dug">${oyun(code)}</div></div></details>`).join('')}`).join('')}
      ${derinKanit()}
      <div class="oy-iki"><a class="btn btn-soft" href="/derine-inme/${g}-sinif.pdf" target="_blank" rel="noopener">🖨️ Yazdır</a><a class="btn btn-soft" href="/derine-inme/${g}-sinif" target="_blank" rel="noopener">🌐 Sitede oku</a></div></div>`;
  }

  /** Bütün sorular ilk denemede bilindiyse: bir üst konudan önce aynı konuda bir soru */
  static oyunSonu(app, kod){
    if(!derinVar(kod) || app._kidsMode?.isOn()) return '';
    const k = this.#sec(app, kod[4], kod);
    return `<div class="rhb-ic oy-derin"><h3>Aynı konuda derine inin</h3><p>Hepsi ilk denemede oldu. Yan yanaysanız bunu konuşun.</p>
      ${derinKutu(k, { ses:this.#ses(app, k), alt:this.#dugmeler(app, k, `<button class="btn btn-soft btn-sm" onclick="App._derinAc('${kod}')">Bu konunun soruları →</button>`) })}</div>`;
  }
}
