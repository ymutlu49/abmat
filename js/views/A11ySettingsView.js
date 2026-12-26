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
    el.innerHTML = `
      <p class="giris">Yazıyı büyütün, renkleri belirginleştirin ya da metinleri dinleyin. Ayarlar yalnız bu cihazda geçerlidir.</p>

      <div class="a11y-panel">
        <label class="a11y-toggle">
          <input type="checkbox" ${p.contrast?'checked':''} onchange="App._a11ySet('contrast', this.checked)">
          <span class="a11y-icon">🌗</span>
          <div class="a11y-info">
            <strong>Belirgin renkler</strong>
            <span>Koyu yazı, belirgin kenarlar</span>
          </div>
        </label>

        <label class="a11y-toggle">
          <input type="checkbox" ${p.dark?'checked':''} onchange="App._a11ySet('dark', this.checked)">
          <span class="a11y-icon">🌙</span>
          <div class="a11y-info">
            <strong>Koyu ekran</strong>
            <span>Loş ortama uygundur; belirgin renkleri de açar</span>
          </div>
        </label>

        <label class="a11y-toggle">
          <input type="checkbox" ${p.large?'checked':''} onchange="App._a11ySet('large', this.checked)">
          <span class="a11y-icon">🔠</span>
          <div class="a11y-info">
            <strong>Büyük yazı</strong>
            <span>Bütün yazılar büyür</span>
          </div>
        </label>

        <label class="a11y-toggle">
          <input type="checkbox" ${p.xlarge?'checked':''} onchange="App._a11ySet('xlarge', this.checked)">
          <span class="a11y-icon">🔡</span>
          <div class="a11y-info">
            <strong>Çok büyük yazı</strong>
            <span>Büyük yazı yetmiyorsa</span>
          </div>
        </label>

        <label class="a11y-toggle">
          <input type="checkbox" ${p.dyslexic?'checked':''} onchange="App._a11ySet('dyslexic', this.checked)">
          <span class="a11y-icon">📖</span>
          <div class="a11y-info">
            <strong>Geniş aralıklı yazı</strong>
            <span>Harf ve kelime araları açılır</span>
          </div>
        </label>

        <label class="a11y-toggle">
          <input type="checkbox" ${p.reduceMotion?'checked':''} onchange="App._a11ySet('reduceMotion', this.checked)">
          <span class="a11y-icon">🐢</span>
          <div class="a11y-info">
            <strong>Hareketi azalt</strong>
            <span>Ekrandaki hareketler durur</span>
          </div>
        </label>

        <label class="a11y-toggle">
          <input type="checkbox" ${p.noPressure?'checked':''} onchange="App._a11ySet('noPressure', this.checked)">
          <span class="a11y-icon">⏱️</span>
          <div class="a11y-info">
            <strong>Süresiz oyun</strong>
            <span>Oyunlarda süre ve hız gösterilmez</span>
          </div>
        </label>

        <label class="a11y-toggle">
          <input type="checkbox" ${p.ttsEnabled?'checked':''} onchange="App._a11ySet('ttsEnabled', this.checked)" ${!ttsOk?'disabled':''}>
          <span class="a11y-icon">🔊</span>
          <div class="a11y-info">
            <strong>Sesli okuma</strong>
            <span>${ttsOk?'Metinlerin yanında “Sesli oku” düğmesi çıkar':'Bu cihazda kullanılamıyor'}</span>
          </div>
        </label>

        ${p.ttsEnabled && ttsOk ? `
          <label class="a11y-toggle">
            <input type="checkbox" ${p.otoOku?'checked':''} onchange="App._a11ySet('otoOku', this.checked)">
            <span class="a11y-icon" aria-hidden="true">🗣️</span>
            <div class="a11y-info">
              <strong>Oyunu kendiliğinden oku</strong>
              <span>Okul oyunlarında soru, kart ve yanıt sesli okunur; henüz okumayan çocuk için</span>
            </div>
          </label>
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
