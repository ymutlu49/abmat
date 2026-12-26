/* ABMATO — RehberView (Takıldığınızda)
   Ödevde takılma, okulun yolu, sık yanlışlar, çarpım tablosu, “sevmiyorum”. İçerik: js/data/rehber.js */
import { BaseView } from './BaseView.js';
import { BOLUM, REHBER_SINIF, rehberHtml } from '../data/rehber.js';
import { OYUN } from '../data/oyunlar.js';
import { BirinciView } from './BirinciView.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };

export class RehberView extends BaseView {
  static kart(){
    return `<div class="baslik-satir"><h2>Takıldığınızda</h2><button class="baglanti" onclick="App._rehberAc()">Hepsi →</button></div>
      <div class="araclar">${[['odev', 'Ödevde takıldı'], ['okul', 'Okulda nasıl?'], ['yanlis', 'Bu yanlış ne?']].map(([id, ad]) => `<button class="arac kisa" onclick="App._rehberAc('${id}')"><span aria-hidden="true">${BOLUM.find((b) => b.id === id).ikon}</span><strong>${ad}</strong></button>`).join('')}</div>`;
  }
  static #satir(b){ return `<button class="satir" onclick="App._rehberAc('${b.id}')"><span aria-hidden="true">${b.ikon}</span><span><strong>${b.ad}</strong><small>${b.alt}</small></span></button>`; }
  static liste(){ return `<div class="etk-liste">${BOLUM.map((b) => this.#satir(b)).join('')}</div>`; }
  static render(app){
    const el = document.getElementById('rehber-body'); if(!el) return;
    const b = BOLUM.find((x) => x.id === app._rehber);
    document.getElementById('rehber-baslik').textContent = b ? b.ad : 'Takıldığınızda';
    if(!b){ el.innerHTML = `<p class="rhb-giris">Evde en çok zorlayan altı an. Size uyanı açın.</p>${this.liste()}`; return; }
    const s = app._rehberSinif || SINIF[app._getChild()?.ageGroup] || '1';
    const masa = (y) => `<button class="btn btn-soft btn-sm" onclick="App._masaKisa('${y}')">🧮 Masada göster</button>`;
    const oyun = (k, yas) => OYUN[k] ? `<button class="btn btn-soft btn-sm" onclick="App._okulOyunu('${k}'${yas ? `,'${yas}'` : ''})">🎮 ${OYUN[k].ad}</button>` : '';
    el.innerHTML = `<div class="rhb-ic">${b.sinifli ? `<div class="rhb-sinif" role="group" aria-label="Sınıf seçin">${REHBER_SINIF.map(([k, ad]) => `<button class="btn btn-sm ${k === s ? 'btn-primary' : 'btn-soft'}" aria-pressed="${k === s}" onclick="App._rehberSinifSec('${k}')">${ad}</button>`).join('')}</div>` : ''}
      ${rehberHtml(b.id, s, oyun, masa, '<button class="btn btn-soft btn-sm" onclick="App.show(\'problem\')">📖 Hikâye Problemleri</button>')}
      ${b.id === 'okul' && s === 'oo' ? BirinciView.satir('Yılın sırası ve sekiz küçük oyun') : ''}
      ${b.id === 'odev' ? '<button class="btn btn-soft btn-block" onclick="App._rehberKopya(this)">Notu kopyala</button>' : ''}
      <button class="baglanti" onclick="App._rehberAc()">← Öteki konular</button></div>`;
  }
}
