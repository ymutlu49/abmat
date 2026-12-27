/* ABMATO — RehberView (Takıldığınızda)
   Ödevde takılma, okulun yolu, sık yanlışlar, çarpım tablosu, “sevmiyorum”. İçerik: js/data/rehber.js */
import { yerelGun } from '../core/gun.js';
import { islemBag } from '../core/islem.js';
import { BaseView } from './BaseView.js';
import { acilir, izgara, katla, kutu, sinifSec } from '../core/sade.js';
import { BOLUM, REHBER_SINIF, YANLIS, masaDug, rehberHtml } from '../data/rehber.js';
import { YANLIS_TUR } from '../data/yanlis-tur.js';
import { OYUN } from '../data/oyunlar.js';
import { AraView } from './AraView.js';
import { BirinciView } from './BirinciView.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };

export class RehberView extends BaseView {
  /** Altı an, simge ve ad. Okul öncesinde ödev, çarpım tablosu gibi okul çağı başlıkları kapalı durur. */
  static liste(app){
    const iz = (L) => izgara(L.map((b) => kutu(b.ikon, b.kisa, `App._rehberAc('${b.id}')`)));
    if(app._getChild()?.ageGroup !== 'preschool') return iz(BOLUM);
    const oo = (b) => b.oo; return iz(BOLUM.filter(oo)) + acilir('🎒', 'Okula başlayınca', iz(BOLUM.filter((b) => !oo(b))));
  }
  static render(app){
    const el = document.getElementById('rehber-body'); if(!el) return;
    const b = BOLUM.find((x) => x.id === app._rehber);
    document.getElementById('rehber-baslik').textContent = b ? b.ad : 'Takıldığınızda';
    if(!b){ el.innerHTML = `${AraView.kutu()}${this.liste(app)}`; return; }
    const s = app._rehberSinif || SINIF[app._getChild()?.ageGroup] || '1';
    const oyun = (k, yas, id) => id ? `<button class="btn btn-soft btn-sm" onclick="App._yanlisAc('${id}')">🎮 Beş soruyla çalış</button>` : OYUN[k] ? `<button class="btn btn-soft btn-sm" onclick="App._okulOyunu('${k}'${yas ? `,'${yas}'` : ''})">🎮 ${OYUN[k].ad}</button>` : '';
    el.innerHTML = islemBag(`<div class="rhb-ic">${b.sinifli ? sinifSec(s, 'App._rehberSinifSec', { L:REHBER_SINIF, acik:!app._getChild() && !app._rehberSinif }) : ''}
      ${b.id === 'yanlis' && s !== 'oo' ? AraView.kutu('Yanıtıyla yazın: 52 − 27 = 35') : ''}
      <div class="kat">${rehberHtml(b.id, s, oyun, masaDug, '<button class="btn btn-soft btn-sm" onclick="App.show(\'problem\')">📖 Hikâye Problemleri</button>', '<button class="btn btn-soft btn-sm" onclick="App._rehberKopya(this)">Notu kopyala</button>')}</div>
      ${b.id === 'okul' && s === 'oo' ? BirinciView.satir() : ''}
      ${b.id === 'odev' ? AraView.kutu('Yanıtıyla yazın: 52 − 27 = 35') : ''}
      <button class="baglanti" onclick="App._rehberAc()">← Öteki konular</button></div>`);
    if(b.id !== 'sevmiyor') el.querySelector('.rhb-giris')?.remove(); // açıklaması üstteki “i” düğmesinde
    katla(el.querySelector('.kat'));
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
      ${izgara([kutu(OYUN[x.kod].ikon, OYUN[x.kod].ad, `App._okulOyunu('${x.kod}'${x.yas ? `,'${x.yas}'` : ''})`)])}</div>`);
    el.querySelector('#oy-soru')?.focus({ preventScroll:true });
  }
}
