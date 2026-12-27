/* ABMATO — OykuView (Öyküler)
   OkuSay, aynı ekibin ailece matematik öyküleri sitesidir. Öykünün konusu, Maarif Modeli’ndeki öğrenme çıktısıyla ABMATO’daki etkinliğe ve oyuna bağlanır: önce öykü, sonra evde.
   Dört öykü girişsiz okunur (↗); öbürleri OkuSay hesabı ister (🔒). Bağlantı yalnız dokununca, yeni sekmede açılır; çocuğun bilgisi gönderilmez.
   Çocuk modunda bu ekran ve satırları yoktur. Eşleme: js/data/okusay.js */
import { BaseView } from './BaseView.js';
import { acilir } from '../core/sade.js';
import { ACIK, OYKU, oykuAdres, oykuler } from '../data/okusay.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
const AD = { oo:'Okul öncesi', 1:'1. sınıf', 2:'2. sınıf', 3:'3. sınıf', 4:'4. sınıf' };
const arg = (x) => `'${x.kod}'${x.yas ? `,'${x.yas}'` : ''}`;
const bag = (x, sinif, ic, oz = '') => `<a class="${sinif}" href="${oykuAdres(x)}" target="_blank" rel="noopener noreferrer" onclick="return App._openExternal('${oykuAdres(x)}',event)"${oz}>${ic}</a>`;

export class OykuView extends BaseView {
  /** Konu kartında ve program ekranında tek satır */
  static satir(kod, yas){
    const x = oykuler(kod, yas)[0]; if(!x || window.App?._kidsMode?.isOn()) return '';
    return bag(x, 'prog-etk', `<span aria-hidden="true">📖</span><span>Öyküsü: ${x.acik ? ACIK[x.acik][1] : x.ad}</span><span>OkuSay ${x.acik ? '↗' : '<i role="img" aria-label="hesap ister">🔒</i>'}</span>`, ' data-oyku');
  }
  static #kart(app, x){
    const [ikon, ad] = ACIK[x.acik];
    return `<section class="oyku" aria-labelledby="oyku-${x.acik}"><h2 id="oyku-${x.acik}"><span aria-hidden="true">${ikon}</span> ${ad} <small>${AD[x.s]}</small></h2>
      <div>${bag(x, 'btn btn-primary', '<span aria-hidden="true">📖</span> Oku')}<button class="btn btn-soft" onclick="App._openActivity('${x.etk[0]}')"><span aria-hidden="true">🏠</span> Yap</button><button class="btn btn-soft" onclick="App._okulOyunu(${arg(x)})"><span aria-hidden="true">🎮</span> Oyna</button></div></section>`;
  }
  static render(app){
    const el = document.getElementById('okusay-body'); if(!el) return;
    const s = SINIF[app._getChild()?.ageGroup] || '1', once = (L) => [...L].sort((a, b) => (b.s === s) - (a.s === s)), K = OYKU.filter((x) => x.s === s && !x.acik);
    el.innerHTML = `${once(OYKU.filter((x) => x.acik)).map((x) => this.#kart(app, x)).join('')}
      ${acilir('🔒', `${AD[s]}: ${K.length} öykü daha`, K.map((x) => `<button class="prog-etk" onclick="App._yolKonu(${arg(x)})"><span aria-hidden="true">📖</span><span>${x.ad}</span><span>›</span></button>`).join(''))}`;
  }
}
