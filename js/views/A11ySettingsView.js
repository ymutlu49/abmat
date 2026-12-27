/* ══════════════════════════════════════════════════════════
   ABMATO — A11ySettingsView
   Profil sayfasından açılan erişilebilirlik ayar paneli.
   Tercihler localStorage’da; A11yService.apply() ile body class’a uygulanır.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';

export class A11ySettingsView extends BaseView {
  static render(app){
    const el = document.getElementById('a11y-body');
    if(!el) return;
    const p = app._a11y.prefs;
    const ttsOk = app._a11y.isTtsSupported();
    const sec = (k, ikon, ad, kapali = '') => `<label class="a11y-toggle"><input type="checkbox" ${(k === 'otoOku' ? app._otoOkur() : p[k]) ? 'checked' : ''} onchange="App._a11ySet('${k}', this.checked)"${kapali ? ' disabled' : ''}><span class="a11y-icon" aria-hidden="true">${ikon}</span><div class="a11y-info"><strong>${ad}</strong>${kapali ? `<span>${kapali}</span>` : ''}</div></label>`;
    el.innerHTML = `
      <div class="a11y-panel">
        ${sec('large', '🔠', 'Büyük yazı')}
        ${sec('xlarge', '🔡', 'Çok büyük yazı')}
        ${sec('dark', '🌙', 'Koyu ekran')}
        ${sec('contrast', '🌗', 'Belirgin renkler')}
        ${sec('dyslexic', '📖', 'Geniş aralıklı yazı')}
        ${sec('reduceMotion', '🐢', 'Hareketi azalt')}
        ${sec('noPressure', '⏱️', 'Süresiz oyun')}
        ${sec('ttsEnabled', '🔊', 'Sesli okuma', ttsOk ? '' : 'Bu cihazda kullanılamıyor')}

        ${p.ttsEnabled && ttsOk ? `
          ${sec('otoOku', '🗣️', 'Oyunu kendiliğinden oku')}
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);padding:.7rem .9rem">
            <p style="font-size:var(--t-sm);font-weight:700;margin-bottom:.5rem">Okuma hızı: <span id="tts-rate-val" style="color:var(--teal-d)">${p.ttsRate}x</span></p>
            <input type="range" aria-label="Okuma hızı" min="0.5" max="1.5" step="0.05" value="${p.ttsRate}"
              oninput="App._a11ySet('ttsRate', parseFloat(this.value));document.getElementById('tts-rate-val').textContent=this.value+'x'"
              style="width:100%;height:44px">
            <button class="btn btn-soft btn-sm" style="margin-top:.5rem" onclick="App._a11y.speak('Bu bir test cümlesidir. Okuma hızı böyle duyulur.')">🔊 Dene</button>
          </div>
        ` : ''}
      </div>

      <div style="display:flex;gap:.5rem;margin-top:1rem">
        <button class="btn btn-ghost btn-sm" onclick="App._a11yReset()">Eski hâline getir</button>
      </div>
    `;
  }
}
