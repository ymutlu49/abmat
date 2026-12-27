/* ABMATO — BasamakView (Çocuğum hangi basamakta?)
   Konu seçilir; aile çocuğun rahat yaptığı son satıra dokunur; sıradaki basamağın üç kısa işi açılır. Puan ve yaş karşılaştırması yok.
   Seçim çocuğun kaydında durur: c.basamak = { add:5 } (0: en baştan); c.basamakSon son çalışılan konudur (Bugün’de tek satır). Kaydı olmayan ailede yalnız açık ekranda.
   Basamak metinleri büyük olduğundan ekran açılınca iner; service worker çevrimdışı kullanım için saklar. */
import { BaseView } from './BaseView.js';
import { BASAMAK, basamakKonusu, basamakSinif, basamakOyun, basamakDikkat, CIKARMA, ORNEK } from '../data/basamak.js';
import { OYUN } from '../data/oyunlar.js';
import { islemBag } from '../core/islem.js';
import { veliDili } from '../core/tymm.js';

const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
const IS = [['gunluk', '🏠', 'Günlük hayatta'], ['oyun', '🎲', 'Oyunla'], ['yaprak', '📝', 'Masa başında']];
let VERI = null;
const buyuk = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
/** Çocuk o basamağı yapınca ne görülür? */
export const gorulen = (l, k) => buyuk((l.gunluk?.isaret || l.oyun?.isaret || '').replace(/^Çocuk /, '')) + (ORNEK[k]?.[l.order] ? ' ' + ORNEK[k][l.order] : '');

export class BasamakView extends BaseView {
  static #durum(app){ const c = app._getChild(); return (c ? c.basamak : app._basamakSecim) || {}; }
  static #sinif(app){ return SINIF[app._getChild()?.ageGroup] || ''; }
  static ac(app, k){ app._basamak = BASAMAK[k] ? k : null; app._basamakDegis = false; app._basamakSoz = ''; }

  static satir(app, k, ek){
    const n = this.#durum(app)[k], [ikon, ad, ne] = BASAMAK[k];
    return `<button class="satir" data-konu="${k}" onclick="App._basamakAc('${k}')"><span aria-hidden="true">${ikon}</span><span><strong>${ad}</strong><small>${ek || (n == null ? ne : n ? `${n}. basamağı rahat yapıyor` : 'En baştan başladınız')}</small></span></button>`;
  }
  static kart(){ return `<button class="satir" onclick="App._basamakAc()"><span aria-hidden="true">🪜</span><span><strong>Çocuğum hangi basamakta?</strong><small>20 konu. Bir satır seçin, sıradaki küçük işi görün</small></span></button>`; }
  /** Bir öğrenme çıktısından basamak listesine geçiş (oyun bitişi, konu ayrıntısı). */
  static bag(app, kod, ek = 'Basamak basamak: sıradaki küçük iş'){ const k = basamakKonusu(kod); return k ? `<div class="etk-liste" style="margin-top:.6rem">${this.satir(app, k, ek)}</div>` : ''; }
  /** Bugün: en son bakılan konunun sıradaki işi. Hiç basamak seçmemiş ailede görünmez. */
  static bugun(app){ const k = app._getChild()?.basamakSon; return BASAMAK[k] ? `<button class="satir" data-bugun="basamak" onclick="App._basamakAc('${k}')"><span aria-hidden="true">${BASAMAK[k][0]}</span><span><small>Kaldığınız basamak</small><strong>${BASAMAK[k][1]}: sıradaki küçük iş</strong></span></button>` : ''; }
  /** Gelişim ekranı: işaretlenen konular */
  static gelisim(app){
    const L = Object.keys(this.#durum(app)).filter((k) => BASAMAK[k]);
    return `<div class="baslik-satir"><h2>Basamaklar</h2>${L.length ? '<button class="baglanti" onclick="App._basamakAc()">Bütün konular →</button>' : ''}</div><div class="etk-liste">${L.length ? L.map((k) => this.satir(app, k)).join('') : this.kart()}</div>`;
  }

  static async render(app){
    const el = document.getElementById('basamak-body'); if(!el) return;
    const k = app._basamak;
    document.getElementById('basamak-baslik').textContent = k ? BASAMAK[k][1] : 'Hangi Basamakta?';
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
    const s = this.#sinif(app), B = s ? basamakSinif(s) : [], O = Object.keys(BASAMAK).filter((k) => !B.includes(k)), c = app._getChild();
    const ad = s === 'oo' ? 'Okul öncesinde geçen konular' : s ? `${s}. sınıfta geçen konular` : 'Konular';
    el.innerHTML = `<p class="prog-giris">Bir konu seçin. ${c ? app._esc(c.name) : 'Çocuğunuz'} hangi satırları rahat yapıyor, birlikte bakın. Sıradaki küçük işi biz gösterelim.</p>
      ${B.length ? `<h2 class="prog-baslik">${ad}</h2><div class="etk-liste">${B.map((k) => this.satir(app, k)).join('')}</div>` : ''}
      ${O.length ? `<h2 class="prog-baslik">${B.length ? 'Öteki konular' : ad}</h2><div class="etk-liste">${O.map((k) => this.satir(app, k)).join('')}</div>` : ''}
      <p class="prog-not" style="margin-top:1rem">Çocuklar bu yolu kendi hızlarında yürür. Basamaklar yaşı geride ya da ileride demek için kullanılmaz.</p>
      <p class="prog-not">Konular Maarif Modeli matematik programlarındandır; okuldaki karşılığı her basamağın içinde yazar. Bağı ABMATO ekibi kurdu. Basamakların sırası çocuk gelişimi araştırmalarından uyarlandı (Clements ve Sarama).</p>`;
  }
  /** Basamağın Maarif Modeli programındaki karşılığı; dokununca konunun kartı açılır. */
  static #program(k, n){
    const x = VERI.prog[k][n]; if(!x) return '';
    return `<button class="satir bsm-prog" onclick="App._yolKonu('${x.kod}'${x.yas ? `,'${x.yas}'` : ''})"><span aria-hidden="true">🏫</span><span><small>Okuldaki karşılığı · Maarif Modeli</small><strong>${veliDili(x.kod, x.yas)}</strong><small>${x.kod}${x.harf ? `, süreç bileşeni ${x.harf}` : ''}</small></span></button>`;
  }
  static #is(l){
    return IS.filter(([t]) => l[t]).map(([t, ikon, ad], i) => { const x = l[t], dk = basamakDikkat(x); return `<details class="rhb bsm-is" name="bsm-is"${i ? '' : ' open'}><summary><span>${ikon} ${ad}</span></summary><div data-oku-kap>
      <div class="kg-ust"><h3 data-oku="">${x.t}</h3>${window.App?._a11y?.dinleButton?.('', true) || ''}</div>
      <ol class="kg-adim">${x.adim.map((a) => `<li data-oku="">${a}</li>`).join('')}</ol>
      <p data-oku=""><b>Söyleyin:</b> ${x.soyle}</p><p class="prog-not" data-oku=""><b>Oldu mu?</b> ${buyuk(x.isaret.replace(/^Çocuk /, ''))}</p>${dk ? `<p class="dikkat" data-oku=""><strong>Dikkat:</strong> ${dk}</p>` : ''}</div></details>`; }).join('');
  }
  static #konu(app, el, k){
    const L = VERI.yol[k].levels, D = this.#durum(app), n = D[k], c = app._getChild(), ad = c ? app._esc(c.name) : 'Çocuğunuz', son = n >= L.length, sec = n == null || app._basamakDegis;
    const soz = app._basamakSoz ? `<p class="bsm-soz" role="status">${app._basamakSoz}</p>` : '';
    if(sec){
      el.innerHTML = islemBag(`<h2 class="prog-baslik" id="bsm-soru" tabindex="-1">${ad} hangilerini rahat yapıyor?</h2>
        <p class="prog-giris">Yukarıdan aşağı okuyun. Rahat yaptığı <b>son satıra</b> dokunun. Emin değilseniz bir öncekini seçin.</p>
        <div class="bsm" role="group" aria-labelledby="bsm-soru"><button class="bsm-s" data-n="0" aria-pressed="${n === 0}" onclick="App._basamakSec(0)"><b aria-hidden="true">–</b><span>Henüz hiçbiri. En baştan başlayalım.</span></button>
        ${L.map((l) => `<button class="bsm-s" data-n="${l.order}" aria-pressed="${n === l.order}" onclick="App._basamakSec(${l.order})"><b>${l.order}</b><span>${gorulen(l, k)}</span></button>`).join('')}</div>`);
      return;
    }
    const l = L[n], s = this.#sinif(app);
    const oyun = s && s !== 'oo' ? basamakOyun(k, s).filter((x) => OYUN[x]).slice(0, 2) : [];
    const etk = Object.entries(VERI.etk).filter(([, x]) => x.traj.some((t) => t.traj === k && t.levels[0] <= n + 1 && (t.levels[1] ?? t.levels[0]) >= n + 1)).map(([id, x]) => ({ a:app._repo.byId(id), ana:x.primary === k }))
      .filter(({ a }) => a && (!c || a.ageGroups.includes(c.ageGroup))).sort((x, y) => (y.ana - x.ana) || (x.a.dur - y.a.dur)).slice(0, 3);
    el.innerHTML = islemBag(`${soz}
      <div class="bsm-simdi"><p>${n ? `<b>Rahat yapıyor:</b> ${gorulen(L[n - 1], k)}` : '<b>En baştan başladınız.</b>'}</p><button class="baglanti" onclick="App._basamakDegistir()">Değiştir</button></div>
      ${son ? `<div class="kutu"><h2 id="bsm-soru" tabindex="-1">Bu konunun son basamağı</h2><p>Yolun sonuna geldiniz. ${oyun.length || etk.length ? `Aşağıdaki ${!etk.length ? 'oyunlarla' : oyun.length ? 'oyun ve etkinliklerle' : 'etkinliklerle'} sürdürebilir ya da başka` : 'Başka'} bir konu seçebilirsiniz.</p></div>${k === 'add' ? `<div class="kutu bsm-cik"><h3>Çıkarmayı da rahat yapıyor mu?</h3><p data-oku="">${CIKARMA[11]}</p><button class="btn btn-soft btn-sm" onclick="App._masaKisa('bloklar:0,4,3')">Masada gösterin</button></div>` : ''}`
      : `<h2 class="prog-baslik" id="bsm-soru" tabindex="-1">Sıradaki basamak</h2><p class="bsm-hedef"><b>${l.order}</b><span>${gorulen(l, k)}</span></p>
      <p class="prog-not">Birini seçin; birkaç gün, beşer dakika yeter.</p>
      ${this.#is(l)}
      ${this.#program(k, n)}
      ${k === 'add' && CIKARMA[n] ? `<div class="kutu bsm-cik"><h3>Aynı basamak, çıkarmayla</h3><p data-oku="">${CIKARMA[n]}</p></div>` : ''}
      <div class="oy-iki" style="margin-top:1rem"><button class="btn btn-soft" onclick="App._basamakAdim(-1)">Zor geldi</button><button class="btn btn-primary" onclick="App._basamakAdim(1)">Artık rahat yapıyor</button></div>`}
      ${oyun.length ? `<h3 class="prog-baslik">Aynı konunun okul oyunu</h3><div class="etk-liste">${oyun.map((x) => `<button class="satir" onclick="App._okulOyunu('${x}')"><span aria-hidden="true">${OYUN[x].ikon}</span><span><strong>${OYUN[x].ad}</strong><small>Telefonda, 3–5 dk</small></span></button>`).join('')}</div>` : ''}
      ${etk.length ? `<h3 class="prog-baslik">Bu basamağa uygun etkinlikler</h3>${etk.map(({ a }) => `<button class="prog-etk" onclick="App._openActivity('${a.id}')"><span aria-hidden="true">${a.emoji}</span><span>${app._esc(a.title)}</span><span>${a.dur} dk</span></button>`).join('')}` : ''}
      <button class="baglanti" style="margin-top:1rem" onclick="App._basamakAc()">← Öteki konular</button>`);
  }
  static #yaz(app, k, n){
    const c = app._getChild(), D = { ...this.#durum(app), [k]:n }, son = n < (VERI?.yol[k].levels.length ?? 99) ? k : null; // konu bittiyse Bugün’de anılmaz
    if(c){
      app._parent = { ...app._parent, children:app._parent.children.map((x) => x.id === c.id ? { ...x, basamak:D, basamakSon:son } : x) };
      app._storage.set('parent', app._parent);
    } else app._basamakSecim = D;
  }
  static async sec(app, n, soz = ''){
    app._a11y?.stop?.(); this.#yaz(app, app._basamak, n); app._basamakDegis = false; app._basamakSoz = soz;
    await this.render(app);
    const g = document.getElementById('basamak-body'); g?.closest('.view')?.scrollTo?.(0, 0); g?.scrollTo?.(0, 0); document.getElementById('bsm-soru')?.focus({ preventScroll:true });
  }
  static adim(app, d){
    const n = this.#durum(app)[app._basamak] || 0;
    if(d > 0) return this.sec(app, n + 1, 'Güzel. Bir sonraki basamağı açtık.');
    return n ? this.sec(app, n - 1, 'Bir basamak geri geldik. Birkaç gün burada oynayın, sonra yeniden deneyin.') : this.sec(app, 0, 'İlk basamaktasınız. Birkaç gün sonra başka eşyayla yeniden deneyin; acelesi yok.');
  }
}
