/* ABMATO — DiskalkuliView (Diskalkuli Rehberi)
   Tanı koymaz, puan vermez. İşaretlenen maddeler öğretmene not olur. İşaretler kaydedilmez; ekran kapanınca silinir. İçerik: js/data/diskalkuli.js */
import { BaseView } from './BaseView.js';
import { acilir } from '../core/sade.js';
import { NEDIR, DESTEK, UYARI, OLCU, YAS, YAS_SIRA, NEDEN, ALAN, EVDE, EVDE_SINIR, KIME, RAM, dkNot, dkKanit } from '../data/diskalkuli.js';

const bolum = (ikon, ad, ic) => acilir(ikon, ad, `<div class="rhb-ic">${ic}</div>`);
const madde = (L) => `<ul>${L.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join('')}</ul>`;

export class DiskalkuliView extends BaseView {
  static #yas(app){ const g = app._getChild()?.ageGroup || app._dkSinif; return YAS[g] ? g : 'grade_1'; }
  static #etk(app){ const g = app._getChild()?.ageGroup || app._dkSinif; return app._repo.forDyscalculia().filter((a) => !g || a.ageGroups.includes(g)); }
  static hepsi(app){ return this.#etk(app).map((a) => app._actCard(a)).join(''); }
  /** Not kutusu: seçim yoksa gizli */
  static sec(app){
    const not = dkNot(this.#yas(app), [...document.querySelectorAll('#dk-liste input:checked')].map((x) => +x.value)), k = document.getElementById('dk-not');
    if(!k) return;
    k.hidden = !not; k.querySelector('[data-kopya]').textContent = not;
  }
  static ekle(app){ const m = document.querySelector('#dk-not [data-kopya]')?.textContent; if(!m) return; app._teacherSvc.addNote(m); app.show('teacher'); app._toast('Görüşme notunuza eklendi', 'ok'); }
  static render(app){
    const el = document.getElementById('dysc-body'); if(!el) return;
    const [ad, giris, olagan, not] = YAS[this.#yas(app)];
    el.innerHTML = `
      <p class="prog-not">Bu sayfa tanı koymaz.</p>
      ${bolum('❓', 'Diskalkuli nedir?', `<p>${NEDIR}</p><p><strong>${DESTEK}</strong></p>`)}
      ${bolum('🌱', app._getChild() ? `${ad}: ne olağan?` : 'Bu yaşta ne olağan?', `${app._getChild() ? '' : `<div class="rhb-sinif" role="group" aria-label="Çocuğunuzun sınıfı">${YAS_SIRA.map((g) => `<button class="sec-dugme" aria-pressed="${g === this.#yas(app)}" onclick="App._dkYas('${g}')">${YAS[g][0]}</button>`).join('')}</div>`}<p>${giris}</p>
        <h3>Sık görülür, endişelenmeyin</h3><ul>${olagan.map((x) => `<li>${x}</li>`).join('')}</ul>
        <h3>Aylardır sürüyorsa not alın</h3><p>${OLCU}</p>
        <div id="dk-liste">${not.map((x, i) => `<label class="dk-sec"><input type="checkbox" value="${i}" onchange="App._dkSec()"><span>${x}</span></label>`).join('')}</div>
        <div class="rhb-kutu" id="dk-not" hidden><h3>Öğretmenine sorun</h3><p data-kopya></p><div class="rhb-dug">${app._getChild() ? '<button class="btn btn-soft btn-sm" onclick="App._dkEkle()">🤝 Görüşme notuma ekle</button>' : ''}<button class="btn btn-soft btn-sm" onclick="App._rehberKopya(this)">Kopyala</button></div></div>
        <p class="muted">${UYARI}</p>`)}
      ${bolum('🔎', 'Başka ne olabilir?', madde(NEDEN))}
      ${bolum('🧭', 'En çok nerede zorlanıyor?', ALAN.map(([i, a, g, y, d]) => `<div class="rhb-kutu"><h3>${i} ${a}</h3><p>${g}</p><p class="rhb-de"><b>Ne yapın?</b> ${y}</p><div class="rhb-dug">${d.map(([is, t]) => `<button class="btn btn-soft btn-sm" onclick="${is}">${t}</button>`).join('')}</div></div>`).join(''))}
      ${bolum('🏠', 'Evde ne yapabilirim?', `<ul class="dk-evde">${EVDE.map(([i, a, b]) => `<li><span aria-hidden="true">${i}</span><span><b>${a}.</b> ${b}</span></li>`).join('')}</ul><p>${EVDE_SINIR}</p>`)}
      ${bolum('🏛️', 'Kime başvurayım?', `<ol class="rhb-basamak">${KIME.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol><p>${RAM}</p>
        ${app._getChild() ? '<button class="btn btn-soft btn-block" onclick="App.show(\'teacher\')">🤝 Görüşme notu hazırla</button>' : ''}`)}
      ${bolum('🧩', 'Elle yapılan etkinlikler', `<div class="etk-izgara">${this.hepsi(app)}</div>`)}
      ${dkKanit()}
      ${app._getChild() ? '<button class="btn btn-soft btn-block" style="margin-top:1.4rem" onclick="App._completeDyscModule()">Rehberi okudum ✓</button>' : ''}`;
  }
}
