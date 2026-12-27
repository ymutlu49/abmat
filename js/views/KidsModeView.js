/* ══════════════════════════════════════════════════════════
   ABMATO — KidsModeView
   Çocuk modu UI: büyük tuşlar, sade dil, sadece çocuğun
   kullanabileceği oyunlar. Çıkış: PIN, yoksa yazıyla verilen sayı.
══════════════════════════════════════════════════════════ */

import { yerelGun } from '../core/gun.js';
import { oku } from '../data/oyun-cekirdek.js';
import { OYUN } from '../data/oyunlar.js';
import { BaseView } from './BaseView.js';
import { OyunView } from './OyunView.js';
import { BugunView } from './BugunView.js';
import { ProblemView } from './ProblemView.js';

const RENK = ['#14627F', '#95501F', '#6B3FA0', '#1F6B62', '#A8322D', '#2A6E2E'];

export class KidsModeView extends BaseView {
  static render(app){
    const el = document.getElementById('kids-body');
    if(!el) return;
    document.body.classList.add('kids-mode');
    el.innerHTML = `
      <h1 class="cocuk-bas">Hadi oynayalım!</h1>
      <div class="cocuk-iki">
        <button style="background:#A8322D" onclick="App.show('sayiyolu')"><span aria-hidden="true">🎲</span><strong>Sayı Yolu</strong></button>
        <button style="background:#14627F" onclick="App._masaAc()"><span aria-hidden="true">🧮</span><strong>Masa</strong></button>
      </div>
      <div class="oyun-izgara cocuk">${this.bugunkuOyunlar(app).map((x) => OyunView.kutu(app, x.kod, x.yas, this.#renk(x.kod + (x.yas || '')))).join('')}
        ${[['mag', '⚖️', 'Hangisi Büyük?'], ['ssub', '👀', 'Bir Bakışta Kaç?'], ['nl', '📏', 'Sayı Doğrusu'], ['corsi', '🧠', 'Hafıza Blokları'], ...(ProblemView.uygun(app) ? [['fact', '🧩', 'İşlem Kartları']] : []), ['sub', '🎯', 'Kaç Nokta?']].map(([id, ikon, ad], i) => `<button class="oyun-kutu" style="background:${RENK[(i + 3) % 6]}" onclick="App._kidsPlay('${id}')"><span aria-hidden="true">${ikon}</span><strong>${ad}</strong></button>`).join('')}</div>
      <div class="etk-liste">${ProblemView.uygun(app) ? '<button class="satir" onclick="App.show(\'problem\')"><span aria-hidden="true">📖</span><span><strong>Hikâye Problemleri</strong></span></button>' : ''}
      <button class="satir" onclick="App._okulOyunlari('${OyunView.varsayilan(app)}')"><span aria-hidden="true">🎒</span><span><strong>Bütün oyunlar</strong></span></button></div>

      <div style="text-align:center;margin-top:1.5rem">
        <button class="btn btn-soft btn-sm" onclick="App._kidsExit()" style="font-size:.9rem">
          Büyükler için çıkış
        </button>
      </div>
    `;
  }

  /** Çocuğun ekranı gün boyu aynı kalır: okuyamayan çocuk oyunu yerinden ve renginden tanır. Oynanan oyun da yerinde durur. */
  static bugunkuOyunlar(app){
    const c = app._getChild(); if(!c) return BugunView.siradakiOyunlar(app, 6);
    const K = app._storage.get('cocuk_oyun') || {}, ne = `${yerelGun()} ${OyunView.varsayilan(app)}`;
    if(K[c.id]?.ne !== ne || !K[c.id].L?.every?.((x) => OYUN[x.kod])){ K[c.id] = { ne, L:BugunView.siradakiOyunlar(app, 6) }; app._storage.set('cocuk_oyun', K); }
    return K[c.id].L;
  }
  static #renk(kod){ let t = 0; for(const h of kod) t = (t * 31 + h.charCodeAt(0)) % 997; return RENK[t % RENK.length]; }

  /* ── Çıkış kapısı ── PIN varsa PIN; yoksa yazıyla verilen sayı. Okuyamayan çocuk tek dokunuşla büyüklerin ekranına düşmesin. */
  static kapi(app, unuttum = false){
    const pin = app._kidsMode.hasPin() && !unuttum, n = pin ? 0 : unuttum ? 10000 + Math.floor(Math.random() * 89999) : 13 + Math.floor(Math.random() * 86);
    app._kapi = { pin, n, unuttum };
    app._openModal(`<div class="kapi"><h2>Büyükler için</h2>
      <label for="kapi-g">${pin ? 'Çıkmak için PIN’i yazın.' : `Çıkmak için bu sayıyı rakamla yazın: <b>${oku(n)}</b>`}</label>
      <input id="kapi-g" class="input" type="${pin ? 'password' : 'text'}" inputmode="numeric" maxlength="6" autocomplete="off" onkeydown="if(event.key==='Enter')App._kidsKapi()">
      <p id="kapi-not" role="alert"></p>
      ${pin ? '<button class="baglanti" onclick="App._kidsUnuttum()">PIN’i unuttum</button>' : unuttum ? '<p class="muted">Çıkınca PIN kalkar. İsterseniz yenisini koyarsınız.</p>' : ''}</div>`,
      '<div class="modal-footer-row"><button class="btn btn-ghost" style="white-space:nowrap" onclick="App._closeModal()">Oyuna dön</button><button class="btn btn-primary" onclick="App._kidsKapi()">Çık</button></div>');
    document.getElementById('kapi-g')?.focus();
  }
  static kapiAc(app){
    const k = app._kapi, v = (document.getElementById('kapi-g')?.value || '').replace(/[\s.,]/g, ''); if(!k) return false; // “15.681” da yazılır
    if(k.pin ? app._kidsMode.verifyPin(v) : +v === k.n && v){ if(k.unuttum) app._kidsMode.removePin(); app._kapi = null; return true; }
    document.getElementById('kapi-not').textContent = k.pin ? 'PIN bu değil.' : 'Sayı bu değil.'; const g = document.getElementById('kapi-g'); g.value = ''; g.focus(); return false;
  }

  /* ── PIN ayarı ── */
  static pin(app, hata = ''){
    const var_ = app._kidsMode.hasPin();
    app._openModal(`<div class="kapi"><h2>Çocuk modunun PIN’i</h2><p>${var_ ? 'PIN kurulu. Çocuk modundan çıkarken sorulur.' : 'PIN kurarsanız çocuk modundan yalnız PIN’i bilen çıkar.'}</p>
      ${var_ ? '<label for="pin-eski">Şimdiki PIN</label><input id="pin-eski" class="input" type="password" inputmode="numeric" maxlength="6" autocomplete="off">' : ''}
      <label for="pin-yeni">Yeni PIN (4–6 rakam)</label><input id="pin-yeni" class="input" type="text" inputmode="numeric" maxlength="6" autocomplete="off">
      <p id="kapi-not" role="alert">${hata}</p>${var_ ? '<button class="baglanti" onclick="App._kidsPinKaydet(true)">PIN’i kaldır</button>' : ''}</div>`,
      '<div class="modal-footer-row"><button class="btn btn-ghost" onclick="App._closeModal()">Vazgeç</button><button class="btn btn-primary" onclick="App._kidsPinKaydet()">Kaydet</button></div>');
  }
  static pinKaydet(app, kaldir){
    const M = app._kidsMode, al = (id) => document.getElementById(id)?.value.trim() || '', de = (m) => { document.getElementById('kapi-not').textContent = m; };
    if(M.hasPin() && !M.verifyPin(al('pin-eski'))) return de('Şimdiki PIN bu değil.');
    if(kaldir) M.removePin(); else { if(!/^\d{4,6}$/.test(al('pin-yeni'))) return de('PIN 4, 5 ya da 6 rakam olmalı.'); M.setPin(al('pin-yeni')); if(!M.hasPin() || !M.verifyPin(al('pin-yeni'))) return de('PIN kaydedilemedi. Telefonda yer kalmamış olabilir.'); }
    app._closeModal(); app._toast(kaldir ? 'PIN kaldırıldı' : 'PIN kaydedildi', 'ok'); if(app._activeView === 'profile') app._renderProfile();
  }
}
