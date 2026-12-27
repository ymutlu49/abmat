/* ABMATO — AraView (Konu ara)
   Tek kutu: konu yazılırsa bütün içerikten öneriler; işlem yazılırsa (52 − 27) önce sorulacak soru, sonra adımlar.
   Adımlar tek tek açılır: ailenin işi yanıtı vermek değil, bir sonraki soruyu sormaktır. Çocuk modunda bu ekran yoktur.
   Çocuğun yanıtı da yazılırsa (52 − 27 = 35) ne düşünmüş olabileceği çıkar; bir benzeri sorulup iki yanıt karşılaştırılır. Yazılanlar saklanmaz. */
import { islemBag } from '../core/islem.js';
import { islemCizim } from '../data/islem-cizim.js';
import { cizimKutu } from '../data/rehber.js';
import { islemAnlat, islemCoz, islemKonu, islemSinif, islemYaz } from '../core/islem-anlat.js';
import { ayirtEden, yanitBak, yanitOku } from '../core/islem-yanlis.js';
import { ARA_OBEK, araBul, araDisi } from '../services/AraService.js';
import { SIK } from '../data/rehber.js';
import { BaseView } from './BaseView.js';
import { acilir, simge } from '../core/sade.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
const AD = { oo:'Okul öncesi', 1:'1. sınıf', 2:'2. sınıf', 3:'3. sınıf', 4:'4. sınıf' };
const ORNEK = { 1:['8 + 5', '5 + ? = 12'], 2:['52 − 27', '3 × ? = 12'], 3:['50 ÷ 4', '403 − 158'], 4:['2/8 + 3/8', '612 ÷ 6'] };
const ORNEK_YANIT = { 1:'8 + 3 = 10', 2:'52 − 27 = 35', 3:'24 × 3 = 62', 4:'2/8 + 3/8 = 5/16' };
const GEVSEK = ['yakin', 'basamak', 'tablo', 'kalan']; // belli bir yol değil; başka soruda aranmaz
const KAC = ['', '', 'İki', 'Üç', 'Dört', 'Beş'];
const ILK = 3;

export class AraView extends BaseView {
  /** Başka ekranlarda aramaya götüren kutu */
  static kutu(soz = 'Konu ya da işlem yazın'){ return `<button class="ara-kutu" onclick="App._araAc()"><span aria-hidden="true">🔎</span><span>${soz}</span></button>`; }
  static #sinif(app){ return SINIF[app._getChild()?.ageGroup] || ''; }
  static render(app){
    const el = document.getElementById('ara-body'); if(!el) return;
    const o = app._ara ||= { q:'' };
    el.innerHTML = `<div class="ara-ust"><label for="ara-q" class="sr-only">Konuyu ya da işlemi yazın</label>
      <input class="input" type="search" id="ara-q" value="${app._esc(o.q)}" placeholder="${this.#sinif(app) === 'oo' ? 'sayma, örüntü, şekil' : 'kesir, saat, 52 − 27'}" autocomplete="off" enterkeyhint="search" oninput="App._araYaz(this.value)" onkeydown="if(event.key==='Enter')this.blur()"></div>
      <div id="ara-sonuc"></div>`;
    this.sonuc(app);
  }
  static sonuc(app){
    const el = document.getElementById('ara-sonuc'), o = app._ara; if(!el || !o) return;
    const q = o.q.trim(), islem = islemCoz(q);
    el.innerHTML = islemBag(!q ? this.#bos(app) : islem ? this.#islem(app, islem) + this.#liste(app, islemKonu(islem)[0], islemSinif(islem), [islemKonu(islem)[1]], true) : this.#liste(app, q, this.#sinif(app)));
  }
  static #bos(app){
    const s = this.#sinif(app) || '1', K = [...new Set(SIK[s] || [])], or = ORNEK[s];
    const dug = (y) => `<button class="btn btn-soft btn-sm" onclick="App._araDoldur('${y}')">${y}</button>`;
    return `<h3 class="prog-baslik">${AD[s]} konuları</h3><div class="ara-cip">${K.map(dug).join('')}</div>
      ${or ? `<h3 class="prog-baslik">Ödevdeki işlem</h3><div class="ara-cip">${[...or, ORNEK_YANIT[s]].map(dug).join('')}</div>` : ''}`;
  }
  /* ── İşlem ──
     app._araGor: bu açılışta bakılan yanlış yanıtların olası yolları { soru:[yol, …] }. Aynı yol başka bir soruda da çıkınca söylenir; saklanmaz.
     app._araIz: “Bir benzerini sorun” ile gelen soru; yol: önceki yanıt yanlışsa onun olası yolları */
  static #yanit(app, x, sor){ const ham = String(app._ara.y ?? x.yanit ?? '').trim(), y = ham && yanitOku(ham); return { ham, bak:y ? yanitBak(x, y, sor) : null }; }
  static #islem(app, x){
    const y = islemAnlat(x), ad = islemYaz(x), n = Math.min(app._ara.n || 0, y.adim?.length || 0);
    if(y.uyari) return `<section class="kutu ara-islem"><h2>${ad}</h2><p>${y.uyari}</p></section>`;
    const bitti = n >= y.adim.length, { ham, bak } = this.#yanit(app, x, y.sor), iz = app._araIz?.soru === ad ? app._araIz : null, durum = bak?.durum, gor = app._araGor ||= {};
    if(durum === 'yanlis') gor[ad] = this.#yollar(bak);
    const kac = (id) => Object.values(gor).filter((L) => L.includes(id)).length, ortak = durum === 'yanlis' ? bak.neden.filter((k) => !GEVSEK.includes(k.id) && kac(k.id) > 1) : [], yine = ortak.length === 1 ? { ...ortak[0], kac:kac(ortak[0].id) } : null;
    const kayma = iz?.yol?.length >= 0 && !iz.yol.some((id) => kac(id) > 1); // önceki yanlış bir kez görülmüştü
    const metin = x.p || x.op === '÷' && !x.bos, adimDug = bitti ? '' : `<button class="btn ${durum === 'dogru' || yine?.calis ? 'btn-soft' : 'btn-primary'} btn-sm" onclick="App._araAdim()">${n ? 'Sonraki adım' : 'İlk adımı göster'} <small>${n + 1}/${y.adim.length}</small></button>`;
    const benzer = `<button class="btn ${bitti || durum === 'dogru' ? 'btn-primary' : 'btn-soft'} btn-sm" onclick="App._araBenzer()">Bir benzerini sorun</button>`;
    return `<section class="kutu ara-islem" aria-label="${ad} nasıl anlatılır"><h2 tabindex="-1">${ad}</h2>
      ${iz && !ham ? '<p class="ara-not">Kâğıda yazıp sorun. Sonra yanıtını buraya ekleyin.</p>' : ''}
      <form class="ara-yanit" onsubmit="App._araYanit(this.elements[0].value);return false"><label for="ara-y">Çocuğunuzun yanıtı</label><input class="input" id="ara-y" value="${app._esc(ham)}" inputmode="${metin ? 'text' : 'numeric'}" maxlength="24" autocomplete="off" enterkeyhint="done"${metin ? ' aria-describedby="ara-y-not"' : ''}><button class="btn btn-soft btn-sm" type="submit">Bak</button>${metin ? `<small id="ara-y-not">${x.p ? 'Şöyle yazın: 3/4' : 'Kalan varsa şöyle yazın: 3 kalan 1'}</small>` : ''}</form>
      ${bak ? this.#bak(bak, yine, !!iz?.yol, kayma, ortak.length > 1) : ham ? '<div class="ara-bak" tabindex="-1"><p>Bunu okuyamadık. Yanıtı rakamla yazın.</p></div>' : `<p>Önce kendisi denesin. Takılırsa şunu sorun:</p><p class="rhb-de">“${y.sor}”</p>`}
      ${n ? `<h3>${y.yol}</h3><ol class="ara-adim">${y.adim.slice(0, n).map((a, i) => `<li${i === n - 1 ? ' tabindex="-1" class="son"' : ''}>${a}</li>`).join('')}</ol>` : ''}
      ${bitti ? `${cizimKutu(islemCizim(x, y))}${y.kon ? `<p>${y.kon}</p>` : ''}${y.not ? `<p class="ara-not">${y.not}</p>` : ''}<p class="ara-not">Çocuğunuz başka bir yoldan aynı sonuca varıyorsa o yol da doğrudur.</p>` : ''}
      <div class="rhb-dug">${yine?.calis ? `<button class="btn btn-primary btn-sm" onclick="App._yanlisAc('${yine.calis}')">🎮 Beş soruyla çalış</button>` : ''}${durum === 'dogru' ? benzer + adimDug : adimDug + ((bitti || durum) && !yine?.calis ? benzer : '')}${y.masa ? `<button class="btn btn-soft btn-sm" onclick="App._masaKisa('${y.masa}')">🧮 Masada göster</button>` : ''}</div></section>`;
  }
  /** Yanıtın değerlendirmesi. Tek yanlıştan hüküm çıkmaz; bu yüzden hep “olabilir” denir ve bir benzeri önerilir. */
  static #yollar(bak){ return bak.neden.map((k) => k.id).filter((k) => !GEVSEK.includes(k)); }
  static #bak({ durum, soz, neden, sor }, yine, iz, kayma, ikisiDe){
    const s = (t) => `<p class="rhb-de">“${t}”</p>`, kap = (ic, iyi = '') => `<div class="ara-bak${iyi}" tabindex="-1">${ic}</div>`;
    if(durum === 'dogru') return kap(`<h3>${iz ? 'Bu kez doğru' : 'Doğru'}</h3>${soz ? `<p>${soz}</p>` : ''}<p>${kayma ? 'Önceki yanlış dikkat kayması olabilir. ' : ''}Nasıl bulduğunu anlatmasını isteyin:</p>${s('Nasıl buldun? Başka bir yolu da var mı?')}`, ' iyi');
    if(durum === 'yarim') return kap(`<h3>Az kaldı</h3><p>${soz}</p>${s(sor)}`);
    const son = yine ? '' : `<p class="ara-not">${ikisiDe ? 'Aynı iki yol yine olası. Bir benzerini sorun; yanıtı ikisini ayırır.' : 'Dikkat kayması da olabilir. Bir benzerini sorun; aynı yol yine çıkarsa orada takılıyor olabilir.'}</p>`;
    if(!neden.length) return kap(`<h3>Bu yanıt doğru değil</h3><p>Nasıl vardığını çıkaramadık. En iyi kendisi anlatır:</p>${s('Nasıl buldun? Baştan gösterir misin?')}<p>Takılırsa:</p>${s(sor)}`);
    const L = yine ? [yine] : neden;
    return kap(`<h3>${yine ? `${KAC[yine.kac] || 'Birçok'} soruda aynı yol` : 'Doğru değil. Ne düşünmüş olabilir?'}</h3>${yine ? '<p>Burada takılıyor olabilir. Acele etmeden bu adımı çalışın.</p>' : ''}${L.length > 1 ? `<p>Bu yanıta iki yoldan varılabilir. Önce “Nasıl buldun?” diye sorun.</p><ol>${L.map((k) => `<li><p>${k.dus}</p>${s(k.sor)}</li>`).join('')}</ol>` : `<p>${L[0].dus}</p><p>Şunu sorun:</p>${s(L[0].sor)}`}${son}`);
  }
  static yanit(app, v){ app._ara.y = String(v || '').trim().slice(0, 24); app._ara.n = 0; document.activeElement?.blur?.(); this.sonuc(app); const k = document.querySelector('.ara-bak'); k?.focus({ preventScroll:true }); k?.scrollIntoView?.({ block:'nearest' }); }
  /** Bir benzeri: yanlış yanıttan sonra, olası yolları birbirinden ayıran bir soru seçilir. */
  static benzer(app){
    const x = islemCoz(app._ara.q); if(!x) return;
    const { bak } = this.#yanit(app, x, ''), yol = bak?.durum === 'yanlis' ? this.#yollar(bak) : null, z = ayirtEden(x, yol || []);
    this.doldur(app, islemYaz(z).replace(/\u00A0/g, ' ').replace('▢', '?')); app._araIz = { soru:islemYaz(z), yol }; this.sonuc(app);
    document.querySelector('.ara-islem h2')?.focus({ preventScroll:true });
  }
  static adim(app){ app._ara.n = (app._ara.n || 0) + 1; this.sonuc(app); document.querySelector('.ara-adim .son')?.focus({ preventScroll:true }); }
  static doldur(app, q){ app._ara = { q }; const i = document.getElementById('ara-q'); if(i) i.value = q; this.sonuc(app); document.getElementById('ara-body')?.scrollTo?.(0, 0); }
  /* ── Sonuçlar ── */
  static #liste(app, q, sinif, ek = [], kisa = false){
    if(/\d\s*[+\-−×x*:÷]\s*\d/.test(q)) return '<div class="kutu"><h3>Bir seferde tek işlem yazın</h3><p>Örneğin 5 + 3. Sonra çıkan sayıyla sürdürün.</p></div>';
    const disi = araDisi(q); if(disi) return `<div class="kutu"><h3>${disi}</h3><p>Bu konu ilkokul programında yok. Ödevde geçiyorsa öğretmenine sorun.</p></div>`;
    const R = araBul(q, { cocuk:sinif, etk:app._repo.all(), ek }), G = ARA_OBEK.map(([k, ad]) => [k, ad, R.L.filter((x) => x.g === k)]).filter(([, , L]) => L.length), acik = app._ara.acik || {};
    if(!R.L.length) return `<div class="kutu" role="status"><h3>Bunu bulamadık</h3><p>Daha kısa yazmayı deneyin: kesir, saat, bölme.</p></div>${this.#bos(app)}`;
    const obek = ([k, ad, L]) => { const t = acik[k] ? L.slice(0, 30) : L.slice(0, ILK);
      return `<h3 class="prog-baslik">${ad}</h3><div class="etk-liste">${t.map((x) => `<button class="satir" onclick="App._araSec('${x.is.join('|')}')">${simge(x.ikon)}<span>${this.#yas(x.s, sinif)}<strong>${app._esc(x.ad)}</strong></span></button>`).join('')}</div>${L.length > ILK && !acik[k] ? `<button class="baglanti" onclick="App._araHepsi('${k}')">${Math.min(L.length, 30) - ILK} tane daha</button>` : ''}`; };
    if(kisa) return obek(G[0]) + (G.length > 1 ? acilir('', 'Oyunlar, etkinlikler, okumalar', G.slice(1).map(obek).join(''), { acik:app._ara.daha, oz:' ontoggle="App._ara.daha=this.open"' }) : '');
    return `<p class="${R.gevsek ? 'ara-not' : 'sr-only'}" role="status">${R.gevsek ? 'Tam karşılığı yok; yakın olanlar:' : `${R.L.length} sonuç`}</p>${G.map(obek).join('')}`;
  }
  /** Başka sınıfın içeriğinde sınıfı yazar; çocuğun kendi sınıfında yazmaz. */
  static #yas(S, s){ if(!S.length || S.includes(s)) return ''; const N = S.map((x) => AD[x]); return `<small>${N.length > 1 ? `${N[0].replace(' sınıf', '')}–${N[N.length - 1]}` : N[0]}</small>`; }
  static hepsi(app, k){ (app._ara.acik ||= {})[k] = 1; this.sonuc(app); }
  static sec(app, is){
    const [ne, a, b] = is.split('|');
    if(ne === 'okul' || ne === 'yanlis'){ app._rehberSinif = a; app._rehberAc(ne); const d = document.querySelectorAll('#rehber-body details.rhb')[+b]; if(d){ for(let u = d; u; u = u.parentElement.closest('details')) u.open = true; setTimeout(() => { d.scrollIntoView({ block:'start' }); d.querySelector('summary')?.focus({ preventScroll:true }); }, 60); } return; }
    if(ne === 'rehber') return app._rehberAc(a);
    if(ne === 'oyun') return app._okulOyunu(a, b);
    if(ne === 'masa') return app._masaKisa(a);
    if(ne === 'kagit') return app._kagitAc(a);
    if(ne === 'etkinlik') return app._openActivity(a);
    if(ne === 'basamak') return app._basamakAc(a);
    if(ne === 'okuma') return app._openLearn(a);
    if(ne === 'plan') return app._tatilAc(a);
    if(ne === 'oyku') return app._yolKonu(a, b);
    return app.show(a);
  }
}
