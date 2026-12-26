/* ══════════════════════════════════════════════════════════
   ABMATO — YolView: öğrenme haritası
     render()         → harita ekranı (sınıfın bütün konuları, oynananların durumu)
     kart()           → ana sayfadaki “Sıradaki adımlar”
     konu()           → haritadaki bir konunun ayrıntısı
     baslangicSonu()  → başlangıç oyununun bitişi
   Hesaplar: js/services/YolService.js
══════════════════════════════════════════════════════════ */
import { BaseView } from './BaseView.js';
import { YolService, ALAN, anahtar } from '../services/YolService.js';
import { OYUN } from '../data/oyunlar.js';
import { oyunKomsu } from '../data/oyun-yollari.js';
import { DerinView } from './DerinView.js';
import { OO_YASLAR, unitsByGrade, activitiesForOutcome, veliDili } from '../core/tymm.js';

const yasAd = (y) => y.replace('-', '–') + ' ay';
const arg = (kod, yas) => `'${kod}'${yas ? `,'${yas}'` : ''}`;
const HAL = {
  rahat:['●', 'Rahat geliyor'], surer:['◐', 'Üzerinde çalışıyorsunuz'], zor:['○', 'Biraz zorladı'], bos:['', 'Henüz oynamadınız'],
};

export class YolView extends BaseView {

  /* ── Harita ─────────────────────────────────────────────── */
  static render(app){
    const el = document.getElementById('yol-body'), c = app._getChild();
    if(!el || !c) return;
    const benim = YolService.sinif(c), sel = app._yolSel || benim, oo = OO_YASLAR.includes(sel);
    const btn = (k, ad) => `<button class="prog-sec" aria-pressed="${sel === k}" onclick="App._yolSec('${k}')">${ad}</button>`;
    const K = YolService.konular(sel), oynanan = K.filter((k) => YolService.durum(c, k.kod, k.yas)).length;
    const grup = oo ? [{ ad:'', L:K }] : unitsByGrade(+sel).map((u) => ({ ad:u.ad, L:u.outcomes.map((o) => ({ kod:o.code })) }));
    const oneri = YolService.oneriler(app, 3);
    el.innerHTML = `
      <p class="prog-giris">${app._esc(c.name)} ile oynadığınız okul konuları burada renklenir. Bir konuya dokunun: oyunu ve evde yapılacak etkinlikleri açılır.</p>
      ${c.baslangic || YolService.oynadi(c) ? '' : this.#davet()}
      ${oneri.length ? `<h2 class="prog-baslik">Sıradaki adımlar</h2><div class="etk-liste">${oneri.map((x) => this.#oneri(app, x)).join('')}</div>` : ''}
      <h2 class="prog-baslik">${oo ? yasAd(sel) : sel + '. sınıf'} konuları</h2>
      <p class="prog-not" id="yol-ozet">${K.length} konunun ${oynanan} tanesini oynadınız.</p>
      <div class="prog-secim yol-secim">${OO_YASLAR.map((y) => btn(y, yasAd(y))).join('')}${[1, 2, 3, 4].map((g) => btn(String(g), g + '. sınıf')).join('')}</div>
      <ul class="yol-anahtar">${Object.entries(HAL).map(([k, [, ad]]) => `<li><i class="yol-im ${k}" aria-hidden="true">${HAL[k][0]}</i>${ad}</li>`).join('')}</ul>
      ${grup.map((g) => `${g.ad ? `<h3 class="yol-tema">${g.ad}</h3>` : ''}<div class="yol-harita">${g.L.map((k) => this.#tas(c, k)).join('')}</div>`).join('')}
      <p class="prog-not" style="margin-top:1.2rem">Harita yalnız oyunlarda olanı gösterir; çocuğunuzun düzeyini ölçmez. “Rahat geliyor” ve “biraz zorladı” işaretleri en az iki oyundan sonra çıkar. Kayıt bu cihazda kalır.</p>
      ${c.baslangic ? `<button class="btn btn-ghost btn-block" style="margin-top:.6rem" onclick="App._baslangic()">Başlangıç oyununu yeniden oyna</button>` : ''}`;
  }
  static #tas(c, { kod, yas }){
    const h = YolService.durum(c, kod, yas) || 'bos';
    return `<button class="yol-tas ${h}" data-kod="${anahtar(kod, yas)}" onclick="App._yolKonu(${arg(kod, yas)})" aria-label="${OYUN[kod].ad}. ${HAL[h][1]}"><span aria-hidden="true">${OYUN[kod].ikon}</span><strong>${OYUN[kod].ad}</strong>${h === 'bos' ? '' : `<i class="yol-im ${h}" aria-hidden="true">${HAL[h][0]}</i>`}</button>`;
  }
  static #davet(){
    return `<div class="kutu yol-davet"><h3>Nereden başlayalım?</h3><p>8 kısa soruyla çocuğunuza uygun ilk konuları seçelim. Yan yana oynayın; soruyu siz okuyabilirsiniz. Yaklaşık 5 dakika.</p>
      <button class="btn btn-primary btn-block" onclick="App._baslangic()">Başlangıç oyununu oyna</button></div>`;
  }

  /* ── Öneriler ───────────────────────────────────────────── */
  static #oneri(app, x){
    if(x.tur === 'karisik') return `<button class="satir yol-oneri" data-tur="karisik" onclick="App._karisik()"><span aria-hidden="true">🔀</span>
      <span><small class="yol-tur">Oyun · 3–5 dk</small><strong>Karışık tekrar</strong><small>${x.konular.map((k) => OYUN[k.kod].ad).join(', ')}</small><small class="yol-neden">${x.neden}</small></span></button>`;
    const a = x.etkinlik && app._repo.byId(x.etkinlik);
    return `<button class="satir yol-oneri" data-tur="${x.tur}" onclick="${a ? `App._openActivity('${a.id}')` : `App._okulOyunu(${arg(x.kod, x.yas)})`}"><span aria-hidden="true">${a ? a.emoji : OYUN[x.kod].ikon}</span>
      <span><small class="yol-tur">${a ? `Etkinlik · ${a.dur} dk` : 'Oyun · 3–5 dk'}</small><strong>${app._esc(a ? a.title : OYUN[x.kod].ad)}</strong><small>${app._esc(veliDili(x.kod, x.yas))}</small><small class="yol-neden">${x.neden}</small></span></button>`;
  }
  /** Ana sayfa bölümü. `yedek`: oyun kaydı yokken ya da azken eklenen etkinlik kartları. */
  static kart(app){
    const c = app._getChild(), L = YolService.oneriler(app, 3), yeni = !c.baslangic && !YolService.oynadi(c);
    return `<div class="baslik-satir"><h2>${yeni ? 'İlk oyun' : 'Sıradaki adımlar'}</h2><button class="baglanti" onclick="App.show('yol')">Harita →</button></div>
      ${yeni ? this.#davet() : `<div class="etk-liste">${L.map((x) => this.#oneri(app, x)).join('') || '<p class="prog-not">Şimdilik sırada bekleyen konu yok. Aşağıdan yeni bir oyun seçin.</p>'}</div>`}`;
  }

  /* ── Konu ayrıntısı ─────────────────────────────────────── */
  static konu(app, kod, yas){
    const c = app._getChild(), h = YolService.durum(c, kod, yas) || 'bos', d = c?.ciktiOyun?.[anahtar(kod, yas)], done = new Set(c?.completedActivities || []);
    const son = d?.s?.at(-1), g = d?.son ? YolService.gun(d.son) : 0, { once, sonra } = oyunKomsu(kod, yas);
    const etk = activitiesForOutcome(kod, yas).map((x) => ({ ana:x.ana, a:app._repo.byId(x.id) })).filter((x) => x.a).sort((x, y) => (done.has(x.a.id) - done.has(y.a.id)) || (y.ana - x.ana)).slice(0, 4);
    const kom = (k, ad) => k ? `<button class="oy-yol" onclick="App._yolKonu(${arg(k.kod, k.yas)})"><small>${ad} · ${k.yas ? yasAd(k.yas) : k.kod[4] + '. sınıf'}</small><strong><span aria-hidden="true">${OYUN[k.kod].ikon}</span> ${OYUN[k.kod].ad}</strong></button>` : '';
    app._openModal(`<div class="yol-konu"><p class="oy-son-ikon" aria-hidden="true">${OYUN[kod].ikon}</p><h2>${OYUN[kod].ad}</h2>
      <p class="yol-ne">${app._esc(veliDili(kod, yas))}</p>
      <p class="yol-hal"><i class="yol-im ${h}" aria-hidden="true">${HAL[h][0]}</i><span><b>${HAL[h][1]}.</b> ${d ? `${d.n} kez oynadınız${g > 0 ? `, en son ${g} gün önce` : ', en son bugün'}.${son ? ` Son oyunda ${son[1]} sorudan ${son[0]} tanesi ilk denemede oldu.` : ''}${d.n === 1 ? ' Tek oyun pek bir şey söylemez; başka bir gün yeniden bakın.' : ''}` : ''}</span></p>
      ${etk.length ? `<h3 class="prog-baslik">Evde, ekransız</h3>${etk.map(({ a }) => `<button class="prog-etk" onclick="App._openActivity('${a.id}')"><span aria-hidden="true">${a.emoji}</span><span>${app._esc(a.title)}</span><span>${done.has(a.id) ? '✓' : a.dur + ' dk'}</span></button>`).join('')}` : ''}
      ${h === 'rahat' && !yas ? DerinView.dugme(kod) : ''}
      ${once || sonra ? `<h3 class="prog-baslik">Aynı konunun devamı</h3><div class="oy-yollar"><div>${kom(once, 'Biraz daha kolayı')}${kom(sonra, 'Bir adım ilerisi')}</div></div>` : ''}</div>`,
    `<div class="modal-footer-row"><button class="btn btn-ghost" onclick="App._closeModal()">Kapat</button><button class="btn btn-primary" onclick="App._closeModal();App._okulOyunu(${arg(kod, yas)})">Oyunu oyna</button></div>`);
  }

  /* ── Başlangıç oyununun sonu ────────────────────────────── */
  static kaydet(app, alan){
    const c = app._getChild();
    if(!c) return;
    c.baslangic = { tarih:new Date().toISOString().slice(0, 10), alan };
    app._storage.set('parent', app._parent);
  }
  static karisikSonu(app, el, o){
    const K = [...new Map(o.L.map((t) => [anahtar(t.kod, t.yas), t])).values()];
    el.innerHTML = `<div class="oy oy-son"><p class="oy-son-ikon" aria-hidden="true">🔀</p><h2 id="oy-soru" tabindex="-1">Tekrar bitti</h2>
      <p class="oy-son-metin">Karışık sorularda önce hangi yolu kullanacağını seçmek gerekir; biraz daha zor gelmesi olağan.</p>
      <div class="etk-liste" style="text-align:left">${K.map(({ kod, yas }) => { const L = o.sonuc.filter((x) => x.kod === kod && x.yas === yas), n = L.filter((x) => x.ilk).length; return `<button class="satir" onclick="App._okulOyunu(${arg(kod, yas)})"><span aria-hidden="true">${OYUN[kod].ikon}</span><span><strong>${OYUN[kod].ad}</strong><small>${n === L.length ? 'İlk denemede oldu' : n ? 'Biri ilk denemede, öbürü yeniden bakınca' : 'Bu konuya bir tur daha bakabilirsiniz'}</small></span></button>`; }).join('')}</div>
      <button class="btn btn-primary btn-block" onclick="App._yolAc()">Öğrenme haritasını aç</button></div>`;
    el.querySelector('#oy-soru')?.focus({ preventScroll:true });
  }
  static baslangicSonu(app, el, o){
    el.innerHTML = `<div class="oy oy-son"><p class="oy-son-ikon" aria-hidden="true">🧭</p><h2 id="oy-soru" tabindex="-1">İlk konularınız hazır</h2>
      <p class="oy-son-metin">Her alandan bir oyun seçtik. İstediğinizden başlayın; günde bir tanesi yeter.</p>
      <div class="etk-liste" style="text-align:left">${Object.entries(o.sonuclar).map(([k, { kod, yas }]) => `<button class="satir" onclick="App._okulOyunu(${arg(kod, yas)})"><span aria-hidden="true">${OYUN[kod].ikon}</span><span><small class="yol-tur">${ALAN[k].ad} · ${yas ? yasAd(yas) : kod[4] + '. sınıf'}</small><strong>${OYUN[kod].ad}</strong><small>${app._esc(veliDili(kod, yas))}</small></span></button>`).join('')}</div>
      <p class="prog-not" style="text-align:left">Bu bir test değil: sekiz soru çocuğun ne bildiğini göstermez, yalnız nereden başlayacağınızı kolaylaştırır. Konu sınıfından küçükse dert etmeyin; kolay başlamak iyidir.</p>
      <button class="btn btn-primary btn-block" onclick="App._yolAc()">Öğrenme haritasını aç</button></div>`;
    el.querySelector('#oy-soru')?.focus({ preventScroll:true });
  }
}
