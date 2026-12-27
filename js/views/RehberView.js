/* ABMATO — RehberView (Takıldığınızda)
   Ödevde takılma, okulun yolu, sık yanlışlar, çarpım tablosu, “sevmiyorum”. İçerik: js/data/rehber.js */
import { yerelGun } from '../core/gun.js';
import { islemBag } from '../core/islem.js';
import { BaseView } from './BaseView.js';
import { BOLUM, REHBER_SINIF, YANLIS, masaDug, rehberHtml } from '../data/rehber.js';
import { YANLIS_TUR } from '../data/yanlis-tur.js';
import { OYUN } from '../data/oyunlar.js';
import { AraView } from './AraView.js';
import { BirinciView } from './BirinciView.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };

export class RehberView extends BaseView {
  static kart(){
    return `<div class="baslik-satir"><h2>Takıldığınızda</h2><button class="baglanti" onclick="App._rehberAc()">Hepsi →</button></div>
      ${AraView.kutu()}
      <div class="araclar">${[['odev', 'Ödevde takıldı'], ['okul', 'Okulda nasıl?'], ['yanlis', 'Bu yanlış ne?']].map(([id, ad]) => `<button class="arac kisa" onclick="App._rehberAc('${id}')"><span aria-hidden="true">${BOLUM.find((b) => b.id === id).ikon}</span><strong>${ad}</strong></button>`).join('')}</div>`;
  }
  static #satir(b){ return `<button class="satir" onclick="App._rehberAc('${b.id}')"><span aria-hidden="true">${b.ikon}</span><span><strong>${b.ad}</strong><small>${b.alt}</small></span></button>`; }
  static liste(){ return `<div class="etk-liste">${BOLUM.map((b) => this.#satir(b)).join('')}</div>`; }
  /** Uzun kart listesinde bölüm başlıklarına atlama bağları */
  static #atla(h){
    const T = [...h.matchAll(/<h3 class="rhb-tema">(.*?)<\/h3>/g)].map((m) => m[1]);
    return T.length < 2 ? h : h.replace('<h3 class="rhb-tema">', `<div class="rhb-atla" role="group" aria-label="Bölüme git">${T.map((t, i) => `<button class="baglanti" onclick="App._temaGit(${i})">${t.split(/,| ve /)[0]} ↓</button>`).join('')}</div><h3 class="rhb-tema">`);
  }
  static temaGit(i){ const h = document.querySelectorAll('#rehber-body .rhb-tema')[i]; if(h){ h.tabIndex = -1; h.scrollIntoView({ block:'start' }); h.focus({ preventScroll:true }); } }
  static render(app){
    const el = document.getElementById('rehber-body'); if(!el) return;
    const b = BOLUM.find((x) => x.id === app._rehber);
    document.getElementById('rehber-baslik').textContent = b ? b.ad : 'Takıldığınızda';
    if(!b){ el.innerHTML = islemBag(`<p class="rhb-giris">Evde en çok zorlayan altı an. Size uyanı açın.</p>${AraView.kutu()}${this.liste()}`); return; }
    const s = app._rehberSinif || SINIF[app._getChild()?.ageGroup] || '1';
    const oyun = (k, yas, id) => id ? `<button class="btn btn-soft btn-sm" onclick="App._yanlisAc('${id}')">🎮 Beş soruyla çalış</button>` : OYUN[k] ? `<button class="btn btn-soft btn-sm" onclick="App._okulOyunu('${k}'${yas ? `,'${yas}'` : ''})">🎮 ${OYUN[k].ad}</button>` : '';
    el.innerHTML = islemBag(`<div class="rhb-ic">${b.sinifli ? `<div class="rhb-sinif" role="group" aria-label="Sınıf seçin">${REHBER_SINIF.map(([k, ad]) => `<button class="btn btn-sm ${k === s ? 'btn-primary' : 'btn-soft'}" aria-pressed="${k === s}" onclick="App._rehberSinifSec('${k}')">${ad}</button>`).join('')}</div>` : ''}
      ${b.id === 'yanlis' && s !== 'oo' ? AraView.kutu('İşlemi yanıtıyla yazın: 52 − 27 = 35') : ''}
      ${this.#atla(rehberHtml(b.id, s, oyun, masaDug, '<button class="btn btn-soft btn-sm" onclick="App.show(\'problem\')">📖 Hikâye Problemleri</button>'))}
      ${b.id === 'okul' && s === 'oo' ? BirinciView.satir('Yılın sırası ve sekiz küçük oyun') : ''}
      ${b.id === 'odev' ? AraView.kutu('İşlemi yanıtıyla yazın: 52 − 27 = 35') : ''}
      ${b.id === 'odev' ? '<button class="btn btn-soft btn-block" onclick="App._rehberKopya(this)">Notu kopyala</button>' : ''}
      <button class="baglanti" onclick="App._rehberAc()">← Öteki konular</button></div>`);
  }

  /* ── “Bu yanlış ne?”: o yanlışa özel beş soru. Oyun ekranında oynanır, öğrenme haritasına yazılmaz. ── */
  static ac(app, id){
    const x = YANLIS.find((y) => y.id === id); if(!x) return null;
    return { atolye:'yanlis', yanlisId:id, kod:x.kod, yas:x.yas, L:YANLIS_TUR[id](), i:0, sonuc:[] };
  }
  static baslik(){ return 'Beş soruyla çalış'; }
  static kaydet(app, o){ const c = app._getChild(); if(!c) return; const x = (c.calis ??= {})[o.yanlisId] ??= { n:0 }; x.n++; x.t = yerelGun(); app._storage.set('parent', app._parent); }
  static son(app, el, o){
    const x = YANLIS.find((y) => y.id === o.yanlisId), cocuk = app._kidsMode?.isOn(), zor = o.sonuc.filter((s) => !s.ok).length;
    el.innerHTML = islemBag(`<div class="oy oy-son"><p class="oy-son-ikon" aria-hidden="true">🔎</p>
      <h2 id="oy-soru" tabindex="-1">Beş soru bitti</h2>
      <p class="oy-son-metin">${zor > 1 ? 'Zor geldiyse bugün burada bırakın. Aşağıdakini eşyalarla yapmak daha çok işe yarar.' : 'Bir yanlışın nereden geldiğini bulmak iyi bir iştir.'}</p>
      ${cocuk ? '' : `<div class="kutu"><h3>Şimdi birlikte</h3><p>${x.yap}</p><p><b>Şunu sorun:</b> “${x.sor}”</p></div>`}
      <div class="oy-iki" style="margin-top:1rem"><button class="btn btn-soft" onclick="App._oyunGeri()">Geri dön</button><button class="btn btn-primary" onclick="App._yanlisAc('${x.id}')">Beş soru daha</button></div>
      <h3 class="prog-baslik">Aynı konunun okul oyunu</h3>
      <div class="etk-liste" style="text-align:left"><button class="satir" onclick="App._okulOyunu('${x.kod}'${x.yas ? `,'${x.yas}'` : ''})"><span aria-hidden="true">${OYUN[x.kod].ikon}</span><span><strong>${OYUN[x.kod].ad}</strong><small>Karışık sorular</small></span></button></div></div>`);
    el.querySelector('#oy-soru')?.focus({ preventScroll:true });
  }
}
