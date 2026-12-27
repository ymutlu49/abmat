/* ABMATO — AraView (Konu ara)
   Tek kutu: konu yazılırsa bütün içerikten öneriler; işlem yazılırsa (52 − 27) önce sorulacak soru, sonra adımlar.
   Adımlar tek tek açılır: ailenin işi yanıtı vermek değil, bir sonraki soruyu sormaktır. Çocuk modunda bu ekran yoktur. */
import { islemBag } from '../core/islem.js';
import { islemCizim } from '../data/islem-cizim.js';
import { cizimKutu } from '../data/rehber.js';
import { islemAnlat, islemCoz, islemKonu, islemSinif, islemYaz, benzerIslem } from '../core/islem-anlat.js';
import { ARA_OBEK, araBul, araDisi } from '../services/AraService.js';
import { SIK } from '../data/rehber.js';
import { BaseView } from './BaseView.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
const AD = { oo:'Okul öncesi', 1:'1. sınıf', 2:'2. sınıf', 3:'3. sınıf', 4:'4. sınıf' };
const ORNEK = { 1:'8 + 5', 2:'52 − 27', 3:'50 ÷ 4', 4:'2/8 + 3/8' };
const ILK = 3;

export class AraView extends BaseView {
  /** Başka ekranlarda aramaya götüren kutu */
  static kutu(){ return '<button class="ara-kutu" onclick="App._araAc()"><span aria-hidden="true">🔎</span><span>Konu ya da işlem yazın: kesir, 52 − 27</span></button>'; }
  static #sinif(app){ return SINIF[app._getChild()?.ageGroup] || ''; }
  static render(app){
    const el = document.getElementById('ara-body'); if(!el) return;
    const o = app._ara ||= { q:'' };
    el.innerHTML = `<div class="ara-ust"><label for="ara-q">Konuyu ya da işlemi yazın</label>
      <input class="input" type="search" id="ara-q" value="${app._esc(o.q)}" placeholder="kesir, saat, 52 − 27" autocomplete="off" enterkeyhint="search" oninput="App._araYaz(this.value)" onkeydown="if(event.key==='Enter')this.blur()"></div>
      <div id="ara-sonuc"></div>`;
    this.sonuc(app);
  }
  static sonuc(app){
    const el = document.getElementById('ara-sonuc'), o = app._ara; if(!el || !o) return;
    const q = o.q.trim(), islem = islemCoz(q);
    el.innerHTML = islemBag(!q ? this.#bos(app) : islem ? this.#islem(app, islem) + this.#liste(app, islemKonu(islem)[0], islemSinif(islem), [islemKonu(islem)[1]]) : this.#liste(app, q, this.#sinif(app)));
  }
  static #bos(app){
    const s = this.#sinif(app) || '1', K = [...new Set(SIK[s] || [])], or = ORNEK[s];
    const dug = (y) => `<button class="btn btn-soft btn-sm" onclick="App._araDoldur('${y}')">${y}</button>`;
    return `<h3 class="prog-baslik">${AD[s]} konuları</h3><div class="ara-cip">${K.map(dug).join('')}</div>
      ${or ? `<h3 class="prog-baslik">Ödevdeki işlemi yazın</h3><p class="ara-not">Önce soracağınız soruyu, sonra adımları gösterir.</p><div class="ara-cip">${dug(or)}</div>` : ''}`;
  }
  /* ── İşlem ── */
  static #islem(app, x){
    const y = islemAnlat(x), ad = islemYaz(x), n = Math.min(app._ara.n || 0, y.adim?.length || 0);
    if(y.uyari) return `<section class="kutu ara-islem"><h2>${ad}</h2><p>${y.uyari}</p></section>`;
    const bitti = n >= y.adim.length;
    return `<section class="kutu ara-islem" aria-label="${ad} nasıl anlatılır"><h2>${ad}</h2>
      <p>Önce çocuğunuz denesin. Takılırsa şunu sorun:</p><p class="rhb-de">“${y.sor}”</p>
      ${n ? `<h3>${y.yol}</h3><ol class="ara-adim">${y.adim.slice(0, n).map((a, i) => `<li${i === n - 1 ? ' tabindex="-1" class="son"' : ''}>${a}</li>`).join('')}</ol>` : ''}
      ${bitti ? `${cizimKutu(islemCizim(x, y))}${y.kon ? `<p>${y.kon}</p>` : ''}${y.not ? `<p class="ara-not">${y.not}</p>` : ''}<p class="ara-not">Çocuğunuz başka bir yoldan aynı sonuca varıyorsa o yol da doğrudur.</p>` : ''}
      <div class="rhb-dug">${bitti ? '<button class="btn btn-primary btn-sm" onclick="App._araBenzer()">Bir benzerini sorun</button>' : `<button class="btn btn-primary btn-sm" onclick="App._araAdim()">${n ? 'Sonraki adım' : 'İlk adımı göster'} <small>${n + 1}/${y.adim.length}</small></button>`}${y.masa ? `<button class="btn btn-soft btn-sm" onclick="App._masaKisa('${y.masa}')">🧮 Masada göster</button>` : ''}</div></section>`;
  }
  static benzer(app){ const x = islemCoz(app._ara.q); if(x) this.doldur(app, islemYaz(benzerIslem(x)).replace(/\u00A0/g, ' ')); }
  static adim(app){ app._ara.n = (app._ara.n || 0) + 1; this.sonuc(app); document.querySelector('.ara-adim .son')?.focus({ preventScroll:true }); }
  static doldur(app, q){ app._ara = { q }; const i = document.getElementById('ara-q'); if(i) i.value = q; this.sonuc(app); document.getElementById('ara-body')?.scrollTo?.(0, 0); }
  /* ── Sonuçlar ── */
  static #liste(app, q, sinif, ek = []){
    if(/\d\s*[+\-−×x*:÷]\s*\d/.test(q)) return '<div class="kutu"><h3>Bir seferde tek işlem yazın</h3><p>Örneğin 5 + 3. Sonra çıkan sayıyla sürdürün.</p></div>';
    const disi = araDisi(q); if(disi) return `<div class="kutu"><h3>${disi}</h3><p>Bu konu ilkokul programında yok. Ödevde geçiyorsa öğretmenine sorun.</p></div>`;
    const R = araBul(q, { cocuk:sinif, etk:app._repo.all(), ek }), G = ARA_OBEK.map(([k, ad]) => [k, ad, R.L.filter((x) => x.g === k)]).filter(([, , L]) => L.length), acik = app._ara.acik || {};
    if(!R.L.length) return `<div class="kutu" role="status"><h3>Bunu bulamadık</h3><p>Daha kısa yazmayı deneyin: kesir, saat, bölme.</p></div>${this.#bos(app)}`;
    return `<p class="ara-not" role="status">${R.gevsek ? 'Tam karşılığı yok; yakın olanlar:' : `${R.L.length} sonuç`}</p>${G.map(([k, ad, L]) => { const t = acik[k] ? L.slice(0, 30) : L.slice(0, ILK);
      return `<h3 class="prog-baslik">${ad}</h3><div class="etk-liste">${t.map((x) => `<button class="satir" onclick="App._araSec('${x.is.join('|')}')"><span aria-hidden="true">${x.ikon}</span><span>${this.#yas(x.s, sinif)}<strong>${app._esc(x.ad)}</strong><small>${app._esc(x.alt)}</small></span></button>`).join('')}</div>${L.length > ILK && !acik[k] ? `<button class="baglanti" onclick="App._araHepsi('${k}')">${Math.min(L.length, 30) - ILK} tane daha</button>` : ''}`; }).join('')}`;
  }
  /** Başka sınıfın içeriğinde sınıfı yazar; çocuğun kendi sınıfında yazmaz. */
  static #yas(S, s){ if(!S.length || S.includes(s)) return ''; const N = S.map((x) => AD[x]); return `<small>${N.length > 1 ? `${N[0].replace(' sınıf', '')}–${N[N.length - 1]}` : N[0]}</small>`; }
  static hepsi(app, k){ (app._ara.acik ||= {})[k] = 1; this.sonuc(app); }
  static sec(app, is){
    const [ne, a, b] = is.split('|');
    if(ne === 'okul' || ne === 'yanlis'){ app._rehberSinif = a; app._rehberAc(ne); const d = document.querySelectorAll('#rehber-body details.rhb')[+b]; if(d){ d.open = true; setTimeout(() => { d.scrollIntoView({ block:'start' }); d.querySelector('summary')?.focus({ preventScroll:true }); }, 60); } return; }
    if(ne === 'rehber') return app._rehberAc(a);
    if(ne === 'oyun') return app._okulOyunu(a, b);
    if(ne === 'masa') return app._masaKisa(a);
    if(ne === 'kagit') return app._kagitAc(a);
    if(ne === 'etkinlik') return app._openActivity(a);
    if(ne === 'basamak') return app._basamakAc(a);
    if(ne === 'okuma') return app._openLearn(a);
    if(ne === 'plan') return app._tatilAc(a);
    return app.show(a);
  }
}
