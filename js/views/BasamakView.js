/* ABMATO — BasamakView (Çocuğum hangi basamakta?)
   Konu seçilir; “bunu rahat yapıyor mu?” diye tek tek sorulur (isteyen listeden seçer); sıradaki basamağın üç kısa işi açılır. Puan ve yaş karşılaştırması yok.
   Seçim çocuğun kaydında durur: c.basamak = { add:5 } (0: en baştan); c.basamakSon son çalışılan konudur (Bugün’de tek satır). Kaydı olmayan ailede yalnız açık ekranda.
   Basamak metinleri büyük olduğundan ekran açılınca iner; service worker çevrimdışı kullanım için saklar. */
import { BaseView } from './BaseView.js';
import { acilir, izgara, kutu, simge } from '../core/sade.js';
import { BASAMAK, basamakKonusu, basamakSinif, basamakOyun, basamakDikkat, CIKARMA, ORNEK } from '../data/basamak.js';
import { OYUN } from '../data/oyunlar.js';
import { islemBag } from '../core/islem.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
const IS = [['gunluk', '🏠', 'Günlük hayatta'], ['oyun', '🎲', 'Oyunla'], ['yaprak', '📝', 'Masa başında']];
let VERI = null;
const buyuk = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
/** Çocuk o basamağı yapınca ne görülür? */
export const gorulen = (l, k) => buyuk((l.gunluk?.isaret || l.oyun?.isaret || '').replace(/^Çocuk /, '')) + (ORNEK[k]?.[l.order] ? ' ' + ORNEK[k][l.order] : '');

/* “Söyleyin” sözü adımlardaki tırnaklı sözün aynısıysa ikinci kez yazılmaz */
const SAYI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];
const kelime = (s) => (s.toLocaleLowerCase('tr').match(/[a-zçğıöşü\d]+/g) || []).map((w) => SAYI.includes(w) ? '' + SAYI.indexOf(w) : w);
const yineler = (x) => { const A = new Set(kelime((x.adim.join(' ').match(/“[^”]+”/g) || []).join(' '))), S = kelime(x.soyle); return S.filter((w) => A.has(w)).length >= S.length * .7; };

const OO_AD = { multdiv:'Eşit paylaştırma', frac:'Bütün, yarım, çeyrek', add:'Ekleme, eksiltme' };

export class BasamakView extends BaseView {
  /** Okul öncesinde konunun o yaştaki adı söylenir */
  static ad(app, k){ return (this.#sinif(app) === 'oo' && OO_AD[k]) || BASAMAK[k][1]; }
  static #durum(app){ const c = app._getChild(); return (c ? c.basamak : app._basamakSecim) || {}; }
  static #sinif(app){ return SINIF[app._getChild()?.ageGroup] || ''; }
  static ac(app, k){ app._basamak = BASAMAK[k] ? k : null; app._basamakDegis = false; app._basamakSoz = ''; app._basamakAra = null; }

  static satir(app, k, ek){
    const n = this.#durum(app)[k], ikon = BASAMAK[k][0], ad = this.ad(app, k), alt = ek ?? (n ? `${n}. basamak` : '');
    return `<button class="satir" data-konu="${k}" onclick="App._basamakAc('${k}')">${simge(ikon)}<span><strong>${ad}</strong>${alt ? `<small>${alt}</small>` : ''}</span></button>`;
  }
  /** Bir öğrenme çıktısından basamak listesine geçiş (oyun bitişi, konu ayrıntısı). */
  static bag(app, kod, ek = 'Basamak basamak'){ const k = basamakKonusu(kod); return k ? `<div class="etk-liste" style="margin-top:.6rem">${this.satir(app, k, ek)}</div>` : ''; }
  /** Bugün: en son bakılan konunun sıradaki işi. Hiç basamak seçmemiş ailede görünmez. */
  static bugun(app){ const k = app._getChild()?.basamakSon; return BASAMAK[k] ? `<button class="satir" data-bugun="basamak" onclick="App._basamakAc('${k}')">${simge(BASAMAK[k][0])}<span><strong>${this.ad(app, k)}</strong><small>Sıradaki basamak</small></span></button>` : ''; }
  /** Gelişim ekranı: işaretlenen konular */
  static gelisim(app){
    const L = Object.keys(this.#durum(app)).filter((k) => BASAMAK[k]);
    return L.length ? `<div class="baslik-satir"><h2>Basamaklar</h2><button class="baglanti" onclick="App._basamakAc()">Bütün konular →</button></div>${this.#kare(app, L)}` : '';
  }

  static #kare(app, L){ const D = this.#durum(app); return izgara(L.map((k) => kutu(BASAMAK[k][0], this.ad(app, k), `App._basamakAc('${k}')`, D[k] ? `${D[k]}. basamak` : '', ` data-konu="${k}"`))); }

  static async render(app){
    const el = document.getElementById('basamak-body'); if(!el) return;
    const k = app._basamak;
    document.getElementById('basamak-baslik').textContent = k ? this.ad(app, k) : 'Hangi Basamakta?';
    if(!k) return this.#liste(app, el);
    if(!VERI){
      el.innerHTML = '<p class="prog-giris" role="status">Basamaklar açılıyor…</p>';
      try { const [a, b, p] = await Promise.all([import('../data/home-trajectory.js'), import('../data/activity-trajectory.js'), import('../data/basamak-program.js')]); VERI = { yol:a.HOME_TRAJ.trajectories, etk:b.ACT_TRAJ, prog:p.BASAMAK_PROG }; }
      catch { el.innerHTML = '<div class="kutu"><p>Bu bölüm ilk açılışta internet ister. Bağlanınca yeniden deneyin.</p></div><button class="btn btn-soft btn-block" onclick="App._basamakAc(App._basamak)">Yeniden dene</button>'; return; }
      if(app._basamak !== k) return;
    }
    this.#konu(app, el, k);
  }
  static #liste(app, el){
    const s = this.#sinif(app), B = s ? basamakSinif(s) : [], O = Object.keys(BASAMAK).filter((k) => !B.includes(k));
    const ad = s === 'oo' ? 'Okul öncesi' : `${s}. sınıf`;
    const kare = (L) => this.#kare(app, L);
    el.innerHTML = `${B.length ? `<h2 class="prog-baslik">${ad}</h2>${kare(B)}` : ''}
      ${O.length ? B.length ? acilir('', 'Öteki konular', kare(O)) : kare(O) : ''}`;
  }
  /** Basamağın Maarif Modeli programındaki karşılığı; dokununca konunun kartı açılır. */
  static #program(k, n){
    const x = VERI.prog[k][n]; if(!x) return '';
    return `<button class="satir bsm-prog" onclick="App._yolKonu('${x.kod}'${x.yas ? `,'${x.yas}'` : ''})"><span aria-hidden="true">🏫</span><span><strong>Okuldaki karşılığı</strong></span></button>`;
  }
  static #is(l){
    const hedef = (l.gunluk || l.oyun)?.isaret; // üstte yazıyor; aynı söz ikinci kez yazılmaz
    return IS.filter(([t]) => l[t]).map(([t, ikon, ad], i) => { const x = l[t], dk = basamakDikkat(x); return `<details class="rhb bsm-is" name="bsm-is"${i ? '' : ' open'}><summary><span>${ikon} ${ad}</span></summary><div data-oku-kap>
      <div class="kg-ust"><h3 data-oku="">${x.t}</h3>${window.App?._a11y?.dinleButton?.('', true) || ''}</div>
      <ol class="kg-adim">${x.adim.map((a) => `<li data-oku="">${a}</li>`).join('')}</ol>
      ${yineler(x) ? '' : `<p data-oku=""><b>Söyleyin:</b> ${x.soyle}</p>`}${x.isaret === hedef ? '' : `<p data-oku=""><b>Oldu mu?</b> ${buyuk(x.isaret.replace(/^Çocuk /, ''))}</p>`}${dk ? `<p class="dikkat" data-oku=""><strong>Dikkat:</strong> ${dk}</p>` : ''}</div></details>`; }).join('');
  }
  static #konu(app, el, k){
    const L = VERI.yol[k].levels, D = this.#durum(app), n = D[k], c = app._getChild(), ad = c ? app._esc(c.name) : 'Çocuğunuz', son = n >= L.length, sec = n == null || app._basamakDegis;
    const soz = app._basamakSoz ? `<p class="bsm-soz" role="status">${app._basamakSoz}</p>` : '';
    if(sec){
      const a = app._basamakAra ||= { evet:0, degil:L.length + 1, i:this.#ilk(app, k) };
      el.innerHTML = islemBag(`<h2 class="prog-baslik" id="bsm-soru" tabindex="-1" aria-describedby="bsm-ne">${ad} bunu rahat yapıyor mu?</h2>
        <p class="bsm-ne" id="bsm-ne">${gorulen(L[a.i - 1], k)}</p>
        <div class="oy-iki"><button class="btn btn-soft" onclick="App._basamakYanit(false)">Henüz değil</button><button class="btn btn-primary" onclick="App._basamakYanit(true)">Evet</button></div>
        ${acilir('', 'Bütün basamaklar', `<p class="prog-not">Rahat yaptığı son satıra dokunun.</p><div class="bsm" role="group" aria-label="Rahat yaptığı son basamak"><button class="bsm-s" data-n="0" aria-pressed="${n === 0}" onclick="App._basamakSec(0)"><b aria-hidden="true">–</b><span>Henüz hiçbiri</span></button>
        ${L.map((l) => `<button class="bsm-s" data-n="${l.order}" aria-pressed="${n === l.order}" onclick="App._basamakSec(${l.order})"><b>${l.order}</b><span>${gorulen(l, k)}</span></button>`).join('')}</div>`, { acik:n != null })}`);
      return;
    }
    const l = L[n], s = this.#sinif(app);
    const oyun = s && s !== 'oo' ? basamakOyun(k, s).filter((x) => OYUN[x]).slice(0, 2) : [];
    const etk = Object.entries(VERI.etk).filter(([, x]) => x.traj.some((t) => t.traj === k && t.levels[0] <= n + 1 && (t.levels[1] ?? t.levels[0]) >= n + 1)).map(([id, x]) => ({ a:app._repo.byId(id), ana:x.primary === k }))
      .filter(({ a }) => a && (!c || a.ageGroups.includes(c.ageGroup))).sort((x, y) => (y.ana - x.ana) || (x.a.dur - y.a.dur)).slice(0, 3);
    el.innerHTML = islemBag(`${soz}
      <div class="baslik-satir"><h2 id="bsm-soru" tabindex="-1">${son ? 'Bu konunun son basamağı' : 'Sıradaki basamak'}</h2><button class="baglanti" onclick="App._basamakDegistir()">Değiştir</button></div>
      ${son ? k === 'add' ? acilir('➖', 'Çıkarmayı da rahat yapıyor mu?', `<p>${CIKARMA[11]}</p><button class="btn btn-soft btn-sm" onclick="App._masaKisa('bloklar:0,4,3')">Masada gösterin</button>`) : ''
      : `<p class="bsm-hedef"><b>${l.order}</b><span>${gorulen(l, k)}</span></p>
      ${this.#is(l)}
      ${this.#program(k, n)}
      ${k === 'add' && CIKARMA[n] ? acilir('➖', 'Çıkarmayla', `<p>${CIKARMA[n]}</p>`) : ''}
      <div class="oy-iki" style="margin-top:1rem"><button class="btn btn-soft" onclick="App._basamakAdim(-1)">Zor geldi</button><button class="btn btn-primary" onclick="App._basamakAdim(1)">Artık rahat yapıyor</button></div>`}
      ${oyun.length ? `<h3 class="prog-baslik">Oyunu</h3>${izgara(oyun.map((x) => kutu(OYUN[x].ikon, OYUN[x].ad, `App._okulOyunu('${x}')`)))}` : ''}
      ${etk.length ? `<h3 class="prog-baslik">Evde, ekransız</h3>${etk.map(({ a }) => `<button class="prog-etk" onclick="App._openActivity('${a.id}')">${simge(a.emoji)}<span>${app._esc(a.title)}</span><span>${a.dur} dk</span></button>`).join('')}` : ''}
      <button class="baglanti" style="margin-top:1rem" onclick="App._basamakAc()">← Öteki konular</button>`);
  }
  /** İlk sorulan basamak: programda çocuğun sınıfına düşenlerin ilki; yoksa altındaki son basamak */
  static #ilk(app, k){
    const g = +this.#sinif(app) || 0, S = VERI.yol[k].levels.map((_, i) => { const x = VERI.prog[k][i]; return x?.kod.startsWith('MAT') ? +x.kod[4] : 0; });
    return 1 + Math.max(0, S.includes(g) ? S.indexOf(g) : S.findLastIndex ? S.findLastIndex((x) => x < g) : 0);
  }
  /** Her yanıttan sonra kalan aralığın ortası sorulur; arada basamak kalmayınca bulunmuştur (en çok altı soru). */
  static yanit(app, evet){
    const a = app._basamakAra; a[evet ? 'evet' : 'degil'] = a.i;
    if(a.degil - a.evet === 1) return this.sec(app, a.evet);
    a.i = Math.floor((a.evet + a.degil) / 2);
    this.render(app).then(() => document.getElementById('bsm-soru')?.focus({ preventScroll:true }));
  }
  static #yaz(app, k, n){
    const c = app._getChild(), D = { ...this.#durum(app), [k]:n }, son = n < (VERI?.yol[k].levels.length ?? 99) ? k : null; // konu bittiyse Bugün’de anılmaz
    if(c){
      app._parent = { ...app._parent, children:app._parent.children.map((x) => x.id === c.id ? { ...x, basamak:D, basamakSon:son } : x) };
      app._storage.set('parent', app._parent);
    } else app._basamakSecim = D;
  }
  static async sec(app, n, soz = ''){
    app._a11y?.stop?.(); this.#yaz(app, app._basamak, n); app._basamakDegis = false; app._basamakSoz = soz; app._basamakAra = null;
    await this.render(app);
    const g = document.getElementById('basamak-body'); g?.closest('.view')?.scrollTo?.(0, 0); g?.scrollTo?.(0, 0); document.getElementById('bsm-soru')?.focus({ preventScroll:true });
  }
  static adim(app, d){
    const n = this.#durum(app)[app._basamak] || 0;
    if(d > 0) return this.sec(app, n + 1, 'Güzel. Bir sonraki basamağı açtık.');
    return n ? this.sec(app, n - 1, 'Bir basamak geri geldik. Birkaç gün burada oynayın, sonra yeniden deneyin.') : this.sec(app, 0, 'İlk basamaktasınız. Birkaç gün sonra başka eşyayla yeniden deneyin; acelesi yok.');
  }
}
