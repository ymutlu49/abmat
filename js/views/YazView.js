/* ABMATO — YazView (Yaz ve yarıyıl planı)
   Haftada üç gün: elle, oyunla, tatilin içinde. Sıra ailenindir; gün sayacı, puan ve gecikme uyarısı yoktur.
   Açık plan: app._tatil ('yaz' | 'yariyil'). İçerik: js/data/tatil.js
   İşaretler çocuğun kaydında durur: c.yaz ve c.yariyil = { k:sınıf, g:o günkü yaş grubu, yap:{ '2':['1e','1o'] } } */
import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { BirinciView } from './BirinciView.js';
import { YAZ_SINIF, YAZ_GUN, yazYas } from '../data/yaz.js';
import { TATIL } from '../data/tatil.js';
import { OYUN } from '../data/oyunlar.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
export class YazView extends BaseView {
  static plan(app){ return TATIL[app._tatil] ? app._tatil : 'yaz'; }
  static ac(app, p, k){ app._tatil = p; if(k) this.sec(app, k); app.show('yaz'); }
  /** Seçili sınıf. Yarıyıl planı okuduğu sınıfa bağlıdır: çocuk sınıf değiştirince eski seçim geçersizdir */
  static #secili(c, p){ const s = c?.[p]; return s && (p === 'yaz' || s.g === c.ageGroup) ? s.k : undefined; }
  static sinif(app, p = this.plan(app)){ const c = app._getChild(); return (c ? this.#secili(c, p) || SINIF[c.ageGroup] : app._yazSinif) || '1'; }
  static #yapilan(app, k, p = this.plan(app)){ return new Set(app._getChild()?.[p]?.yap?.[k] || []); }
  static #yaz(app, k, L, p = this.plan(app)){
    const c = app._getChild(); if(!c) return;
    const kayit = { k, g:c.ageGroup, yap:{ ...c[p]?.yap, ...(L && { [k]:[...L] }) } };
    app._parent = { ...app._parent, children:app._parent.children.map((x) => x.id === c.id ? { ...x, [p]:kayit } : x) };
    app._storage.set('parent', app._parent);
  }
  /** Sıradaki hafta: en son işaret konan hafta; o bittiyse ardından gelen. Boş geçilen haftaya geri dönülmez. */
  static hafta(app, k = this.sinif(app), p = this.plan(app)){
    const Y = this.#yapilan(app, k, p), son = Math.max(0, ...[...Y].map((x) => +x[0]));
    if(!son) return 1;
    return YAZ_GUN.every(([g]) => Y.has(son + g)) ? Math.min(TATIL[p].L[k].length, son + 1) : son;
  }
  static sec(app, k){ if(app._getChild()) this.#yaz(app, k); else app._yazSinif = k; app._yazHafta = null; this.render(app); document.querySelector('#yaz-body .rhb-sinif [aria-pressed="true"]')?.focus(); }
  static isaret(app, is){
    const k = this.sinif(app), Y = this.#yapilan(app, k);
    Y.has(is) ? Y.delete(is) : Y.add(is);
    this.#yaz(app, k, Y); this.#ac(app, is);
    if(Y.has(is)) app._streakSvc.recordActivity();
    this.render(app); document.querySelector(`#yaz-body [data-is="${is}"]`)?.focus();
  }
  /** Dönünce aynı hafta açık kalsın */
  static #ac(app, is){ app._yazHafta = { p:this.plan(app), c:app._getChild()?.id, k:this.sinif(app), n:+is[0] }; }
  /** Etkinliği ya da oyunu plandan açar */
  static git(app, is){
    const k = this.sinif(app), x = TATIL[this.plan(app)].L[k][is[0] - 1]; this.#ac(app, is); this.#yaz(app, k);
    is[1] === 'e' ? app._openActivity(x.e) : app._okulOyunu(x.o, yazYas(k));
  }
  /** Bitirilen etkinlik ya da oyun plandaysa kendiliğinden işaretlenir */
  static isle(app, tur, ne){
    if(ne) for(const p in TATIL){
      const k = this.#secili(app._getChild(), p); if(!k) continue;
      const g = tur === 'etkinlik' ? 'e' : 'o', i = TATIL[p].L[k].findIndex((x) => tur === 'etkinlik' ? x.e === ne : ne.kod && x.o === ne.kod && yazYas(k) === (ne.yas || undefined));
      const Y = this.#yapilan(app, k, p); if(i < 0 || Y.has(i + 1 + g)) continue;
      this.#yaz(app, k, Y.add(i + 1 + g), p); if(app._activeView === 'yaz') this.render(app);
    }
  }
  /** Ana sayfadaki ve haftalık plandaki satır */
  static kart(app, p){
    const P = TATIL[p], k = this.sinif(app, p), h = this.hafta(app, k, p), basladi = this.#yapilan(app, k, p).size;
    return `<button class="satir yaz-kart" onclick="App._tatilAc('${p}')"><span aria-hidden="true">${P.ikon}</span><span><strong>${P.ad}</strong><small>${basladi ? `${h}. hafta: ${P.L[k][h - 1].ad}` : P.kart}</small></span></button>`;
  }
  static render(app){
    const el = document.getElementById('yaz-body'); if(!el) return;
    const p = this.plan(app), P = TATIL[p], c = app._getChild(), k = this.sinif(app), S = YAZ_SINIF.find((x) => x.k === k), Y = this.#yapilan(app, k), H = app._yazHafta, acik = H?.p === p && H?.c === c?.id && H?.k === k ? H.n : this.hafta(app, k);
    document.getElementById('yaz-baslik').textContent = P.baslik;
    const ses = (m) => app._a11y?.ttsButton?.(m, { label:'🔊' }) || '';
    const tik = (is, ad) => c ? `<button class="yaz-tik" data-is="${is}" aria-pressed="${Y.has(is)}" aria-label="${app._esc(ad)}: yaptık" onclick="App._yazIsaret('${is}')"><span aria-hidden="true">✓</span></button>` : '';
    const satir = (is, ikon, ust, ad) => `<div class="yaz-is"><button class="satir" onclick="App._yazGit('${is}')"><span aria-hidden="true">${ikon}</span><span><small>${ust}</small><strong>${app._esc(ad)}</strong></span></button>${tik(is, ad)}</div>`;
    const hafta = (x, i) => {
      const n = i + 1, a = app._repo.byId(x.e), yap = YAZ_GUN.filter(([g]) => Y.has(n + g)).length;
      return `<details class="bolum yaz-hafta" name="yaz"${n === acik ? ' open' : ''}><summary><span class="yaz-no${yap === 3 ? ' tamam' : ''}" aria-hidden="true">${yap === 3 ? '✓' : n}</span><span>${app._esc(x.ad)}<small>${n}. hafta${yap ? ` · ${yap === 3 ? 'üçü de tamam' : yap + ' iş yapıldı'}` : ''}</small></span></summary><div>
        ${satir(n + 'e', a.emoji, `Elle · ${a.dur} dk`, a.title)}
        ${satir(n + 'o', OYUN[x.o].ikon, 'Oyunla · 3–5 dk', OYUN[x.o].ad)}
        <section class="yaz-dis"><div class="yaz-is"><h3><span aria-hidden="true">${x.i}</span><span><small>${P.gun3}</small>${app._esc(x.d)}</span></h3>${tik(n + 'd', x.d)}</div>
          <p>${app._esc(x.yap)}</p>
          <div class="aksam-s"><p>“${app._esc(x.sor)}”</p>${ses(x.sor)}</div>
          <details class="aksam-yanit"><summary>Nasıl düşünülür?</summary><p>${app._esc(x.y)}</p></details>
          ${x.dk ? `<p class="yaz-dk"><strong>Dikkat:</strong> ${app._esc(x.dk)}</p>` : ''}
          ${ProgramView.bag(app, x.prog, { hepsi:true })}</section></div></details>`;
    };
    el.innerHTML = `<div class="rhb-ic">
      <p class="rhb-giris">${P.giris}</p>
      <p class="yaz-et" id="yaz-et">${P.et}</p>
      <div class="rhb-sinif" role="group" aria-labelledby="yaz-et">${YAZ_SINIF.map((x) => `<button class="btn btn-sm ${x.k === k ? 'btn-primary' : 'btn-soft'}" aria-pressed="${x.k === k}" onclick="App._yazSec('${x.k}')">${x.ad}</button>`).join('')}</div>
      ${k === 'oo' ? `<p class="aksam-not">${P.oo}</p>${p === 'yaz' ? BirinciView.satir('Ne beklemeli, hangi oyunla başlamalı?') : ''}` : ''}
      ${c ? '<p class="aksam-not">Yaptıkça yanındaki <span aria-hidden="true">✓</span><span class="sr-only">onay</span> işaretine dokunun.</p>' : ''}
      <div class="etk-liste">${P.L[k].map(hafta).join('')}</div>
      <p class="aksam-not" style="margin-top:1rem"><strong>Sıra sizin.</strong> Günleri istediğiniz gibi değiştirin. Kaçırdığınız günü telafi etmeyin, kaldığınız yerden sürdürün. ${P.son}</p>
      ${c ? '' : '<p class="aksam-not">Yaptıklarınızı işaretlemek için önce çocuğunuzu ekleyin. <button class="baglanti" onclick="App.show(\'splash\')">Çocuk ekle →</button></p>'}
      <div class="oy-iki"><a class="btn btn-soft" href="${P.adres}/${S.slug}.pdf" target="_blank" rel="noopener">🖨️ Yazdır</a>${c ? '<button class="btn btn-soft" onclick="App._takvimAc()">🗓️ Hatırlatma ekle</button>' : `<a class="btn btn-soft" href="${P.adres}${p === 'yaz' ? '/' : '#'}${S.slug}" target="_blank" rel="noopener">Sitede oku</a>`}</div>
      <details class="prog-bag-ac" style="margin-top:1rem"><summary>Neden böyle bir plan?</summary><p>${P.dayanak}</p></details></div>`;
  }
}
