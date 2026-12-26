/* ABMATO — YazView (Yaz Planı)
   Sekiz hafta, haftada üç gün: elle, oyunla, yazın içinde. Sıra ailenindir; gün sayacı, puan ve gecikme uyarısı yoktur.
   İçerik: js/data/yaz.js · İşaretler çocuğun kaydında durur: c.yaz = { k:bitirdiği sınıf, yap:{ '2':['1e','1o'] } } */
import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { YAZ, YAZ_SINIF, YAZ_GUN, YAZ_DAYANAK, yazYas } from '../data/yaz.js';
import { OYUN } from '../data/oyunlar.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
export class YazView extends BaseView {
  static sinif(app){ const c = app._getChild(); return (c ? c.yaz?.k || SINIF[c.ageGroup] : app._yazSinif) || '1'; }
  static #yapilan(app, k){ return new Set(app._getChild()?.yaz?.yap?.[k] || []); }
  static #yaz(app, k, L){
    const c = app._getChild(); if(!c) return;
    const yaz = { k, yap:{ ...c.yaz?.yap, ...(L && { [k]:[...L] }) } };
    app._parent = { ...app._parent, children:app._parent.children.map((x) => x.id === c.id ? { ...x, yaz } : x) };
    app._storage.set('parent', app._parent);
  }
  /** Sıradaki hafta: en son işaret konan hafta; o bittiyse ardından gelen. Boş geçilen haftaya geri dönülmez. */
  static hafta(app, k = this.sinif(app)){
    const Y = this.#yapilan(app, k), son = Math.max(0, ...[...Y].map((x) => +x[0]));
    if(!son) return 1;
    return YAZ_GUN.every(([g]) => Y.has(son + g)) ? Math.min(YAZ[k].length, son + 1) : son;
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
  static #ac(app, is){ app._yazHafta = { c:app._getChild()?.id, k:this.sinif(app), n:+is[0] }; }
  /** Etkinliği ya da oyunu plandan açar */
  static git(app, is){
    const k = this.sinif(app), x = YAZ[k][is[0] - 1]; this.#ac(app, is); this.#yaz(app, k);
    is[1] === 'e' ? app._openActivity(x.e) : app._okulOyunu(x.o, yazYas(k));
  }
  /** Bitirilen etkinlik ya da oyun plandaysa kendiliğinden işaretlenir */
  static isle(app, tur, ne){
    const k = app._getChild()?.yaz?.k; if(!k || !ne) return;
    const g = tur === 'etkinlik' ? 'e' : 'o', i = YAZ[k].findIndex((x) => tur === 'etkinlik' ? x.e === ne : x.o === ne.kod && yazYas(k) === (ne.yas || undefined));
    const Y = this.#yapilan(app, k); if(i < 0 || Y.has(i + 1 + g)) return;
    this.#yaz(app, k, Y.add(i + 1 + g)); if(app._activeView === 'yaz') this.render(app);
  }
  /** Ana sayfadaki ve haftalık plandaki satır */
  static kart(app){
    const k = this.sinif(app), h = this.hafta(app, k), basladi = this.#yapilan(app, k).size;
    return `<button class="satir yaz-kart" onclick="App.show('yaz')"><span aria-hidden="true">☀️</span><span><strong>Yaz planı</strong><small>${basladi ? `${h}. hafta: ${YAZ[k][h - 1].ad}` : 'Sekiz hafta. Haftada üç gün, 10 dakika.'}</small></span></button>`;
  }
  static render(app){
    const el = document.getElementById('yaz-body'); if(!el) return;
    const c = app._getChild(), k = this.sinif(app), S = YAZ_SINIF.find((x) => x.k === k), Y = this.#yapilan(app, k), H = app._yazHafta, acik = H?.c === c?.id && H?.k === k ? H.n : this.hafta(app, k);
    const ses = (m) => app._a11y?.ttsButton?.(m, { label:'🔊' }) || '';
    const tik = (is, ad) => c ? `<button class="yaz-tik" data-is="${is}" aria-pressed="${Y.has(is)}" aria-label="${app._esc(ad)}: yaptık" onclick="App._yazIsaret('${is}')"><span aria-hidden="true">✓</span></button>` : '';
    const satir = (is, ikon, ust, ad) => `<div class="yaz-is"><button class="satir" onclick="App._yazGit('${is}')"><span aria-hidden="true">${ikon}</span><span><small>${ust}</small><strong>${app._esc(ad)}</strong></span></button>${tik(is, ad)}</div>`;
    const hafta = (x, i) => {
      const n = i + 1, a = app._repo.byId(x.e), yap = YAZ_GUN.filter(([g]) => Y.has(n + g)).length;
      return `<details class="bolum yaz-hafta" name="yaz"${n === acik ? ' open' : ''}><summary><span class="yaz-no${yap === 3 ? ' tamam' : ''}" aria-hidden="true">${yap === 3 ? '✓' : n}</span><span>${app._esc(x.ad)}<small>${n}. hafta${yap ? ` · ${yap === 3 ? 'üçü de tamam' : yap + ' iş yapıldı'}` : ''}</small></span></summary><div>
        ${satir(n + 'e', a.emoji, `Elle · ${a.dur} dk`, a.title)}
        ${satir(n + 'o', OYUN[x.o].ikon, 'Oyunla · 3–5 dk', OYUN[x.o].ad)}
        <section class="yaz-dis"><div class="yaz-is"><h3><span aria-hidden="true">${x.i}</span><span><small>Yazın içinde</small>${app._esc(x.d)}</span></h3>${tik(n + 'd', x.d)}</div>
          <p>${app._esc(x.yap)}</p>
          <div class="aksam-s"><p>“${app._esc(x.sor)}”</p>${ses(x.sor)}</div>
          <details class="aksam-yanit"><summary>Nasıl düşünülür?</summary><p>${app._esc(x.y)}</p></details>
          ${x.dk ? `<p class="yaz-dk"><strong>Dikkat:</strong> ${app._esc(x.dk)}</p>` : ''}
          ${ProgramView.bag(app, x.prog, { hepsi:true })}</section></div></details>`;
    };
    el.innerHTML = `<div class="rhb-ic">
      <p class="rhb-giris">Haftada üç gün, günde yaklaşık 10 dakika. Kâğıt ödevi yok, tatile gitmek de gerekmez.</p>
      <p class="yaz-et" id="yaz-et">Bitirdiği sınıf</p>
      <div class="rhb-sinif" role="group" aria-labelledby="yaz-et">${YAZ_SINIF.map((x) => `<button class="btn btn-sm ${x.k === k ? 'btn-primary' : 'btn-soft'}" aria-pressed="${x.k === k}" onclick="App._yazSec('${x.k}')">${x.ad}</button>`).join('')}</div>
      ${k === 'oo' ? '<p class="aksam-not">Bu plan 1. sınıfa başlayacak çocuğa göre. Çocuğunuz daha küçükse haftada yalnız “Elle” gününü yapın.</p>' : ''}
      ${c ? '<p class="aksam-not">Yaptıkça yanındaki <span aria-hidden="true">✓</span><span class="sr-only">onay</span> işaretine dokunun.</p>' : ''}
      <div class="etk-liste">${YAZ[k].map(hafta).join('')}</div>
      <p class="aksam-not" style="margin-top:1rem"><strong>Sıra sizin.</strong> Günleri istediğiniz gibi değiştirin. Kaçırdığınız günü telafi etmeyin, kaldığınız yerden sürdürün.</p>
      ${c ? '' : '<p class="aksam-not">Yaptıklarınızı işaretlemek için önce çocuğunuzu ekleyin. <button class="baglanti" onclick="App.show(\'splash\')">Çocuk ekle →</button></p>'}
      <div class="oy-iki"><a class="btn btn-soft" href="/yaz-plani/${S.slug}.pdf" target="_blank" rel="noopener">🖨️ Yazdır</a>${c ? '<button class="btn btn-soft" onclick="App._takvimAc()">🗓️ Hatırlatma ekle</button>' : `<a class="btn btn-soft" href="/yaz-plani/${S.slug}" target="_blank" rel="noopener">Sitede oku</a>`}</div>
      <details class="prog-bag-ac" style="margin-top:1rem"><summary>Neden böyle bir plan?</summary><p>${YAZ_DAYANAK}</p></details>
      <p class="aksam-not">Yarıyıl tatilinde de kullanılır: bir önceki sınıfın planından iki hafta seçin.</p></div>`;
  }
}
