/* ══════════════════════════════════════════════════════════
   ABMATO — KidsModeView
   Çocuk modu UI: büyük tuşlar, sade dil, sadece çocuğun
   kullanabileceği oyunlar. Çıkış için ebeveyn PIN’i (varsa).
══════════════════════════════════════════════════════════ */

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
      <div class="oyun-izgara cocuk">${BugunView.siradakiOyunlar(app, 6).map((x, i) => OyunView.kutu(app, x.kod, x.yas, RENK[i])).join('')}
        ${[['mag', '⚖️', 'Hangisi Büyük?'], ['ssub', '🎲', 'Bir Bakışta Kaç?'], ['nl', '📏', 'Sayı Doğrusu'], ['corsi', '🧠', 'Hafıza Blokları'], ['fact', '🧩', 'Toplama Kartları'], ['sub', '🎯', 'Kaç Nokta?']].map(([id, ikon, ad], i) => `<button class="oyun-kutu" style="background:${RENK[(i + 3) % 6]}" onclick="App._kidsPlay('${id}')"><span aria-hidden="true">${ikon}</span><strong>${ad}</strong></button>`).join('')}</div>
      ${ProblemView.uygun(app) ? '<button class="satir" onclick="App.show(\'problem\')"><span aria-hidden="true">📖</span><span><strong>Hikâye Problemleri</strong></span></button>' : ''}
      <button class="satir" onclick="App._okulOyunlari('${OyunView.varsayilan(app)}')"><span aria-hidden="true">🎒</span><span><strong>Bütün oyunlar</strong></span></button>

      <div style="text-align:center;margin-top:1.5rem">
        <button class="btn btn-soft btn-sm" onclick="App._kidsExit()" style="font-size:.9rem">
          Büyükler için çıkış
        </button>
      </div>
    `;
  }

  /** PIN sorma modal HTML */
  static promptPin(app){
    return `
      <div style="background:rgba(0,0,0,.5);position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem">
        <div style="background:#fff;border-radius:var(--r-lg);padding:1.4rem;max-width:340px;width:100%;text-align:center">
          <div style="font-size:2.5rem;margin-bottom:.3rem">🔒</div>
          <h3 style="margin-bottom:.4rem">Çıkış PIN’i</h3>
          <p style="color:var(--muted);font-size:var(--t-sm);margin-bottom:.85rem">Çocuk modundan çıkmak için PIN gerekli</p>
          <input id="kids-pin-input" type="password" inputmode="numeric" maxlength="6" autocomplete="off"
            style="width:160px;text-align:center;font-size:1.6rem;letter-spacing:.4em;padding:.6rem;border:2px solid var(--border);border-radius:var(--r-md);margin-bottom:.8rem;font-feature-settings:'tnum'"
            onkeydown="if(event.key==='Enter')App._kidsVerifyPin()">
          <p id="kids-pin-err" style="display:none;color:var(--danger);font-size:var(--t-sm);margin-bottom:.5rem">Yanlış PIN</p>
          <div style="display:flex;gap:.5rem;justify-content:center">
            <button class="btn btn-ghost btn-sm" onclick="App._kidsCancelPin()">İptal</button>
            <button class="btn btn-primary btn-sm" onclick="App._kidsVerifyPin()">Doğrula</button>
          </div>
        </div>
      </div>
    `;
  }
}
