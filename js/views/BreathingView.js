/* ══════════════════════════════════════════════════════════
   ABMATO — BreathingView
   Kaygı yönetimi / 4-4-6 nefes tekniği sayfası.
   Örnek / ref: App.js monolitinden çıkarılan ilk view.

   Kontrat:
     - render(app) → #breathing-body içine innerHTML yazar
     - onclick'ler global `App.xxx()` çağırmaya devam eder
     - Tüm bağımlılıklar app instance üzerinden okunur
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';

export class BreathingView extends BaseView {
  static render(app){
    const el = document.getElementById('breathing-body');
    if(!el) return;

    el.innerHTML = `
      <div style="background:var(--raised);border-radius:var(--r-lg);padding:var(--s-lg);margin-bottom:1.4rem">
        <h3 style="margin-bottom:.3rem">Gerildiyseniz kısa bir ara verin</h3>
        <p style="font-size:var(--t-md);line-height:1.6">Matematikte zaman zaman gerilmek olağandır. Çalışmayı bitirmek zorunda değilsiniz; ara verip sonra dönebilirsiniz.</p>
      </div>

      <!-- Nefes egzersizi -->
      <div style="margin-bottom:1.4rem">
        <div class="sec-header"><span class="sec-title">🧘 4-4-6 Nefes Tekniği</span></div>
        <div class="card">
          <div class="card-body" style="text-align:center;padding:1.5rem">
            <div id="breath-icon" style="font-size:4rem;margin-bottom:.5rem;transition:transform .5s ease" aria-hidden="true">🫁</div>
            <h3 id="breath-label" style="font-size:1.2rem;margin-bottom:.4rem">Hazır mısınız?</h3>
            <p id="breath-instruction" class="muted" style="font-size:var(--t-lg);line-height:1.55;min-height:3rem">Omuzlarınızı gevşetin, rahat bir yere oturun. Rahatsız olursanız bırakın.</p>
            <div id="breath-progress" style="margin:.9rem 0">
              <div class="progress" style="height:6px"><div class="progress-fill" id="breath-bar" style="width:0%;transition:width linear"></div></div>
            </div>
            <div id="breath-phase" class="muted" style="font-size:var(--t-sm);margin-bottom:1rem" aria-live="polite">3 tekrar · ~42 saniye</div>
            <button id="breath-btn" class="btn btn-primary" onclick="App._startBreathing()" style="min-width:160px">Başlat</button>
          </div>
        </div>
      </div>

      <button class="btn btn-soft btn-block" onclick="App._openAnxAssessment()">Matematikle aranızı düşünmek için 8 kısa soru</button>
    `;
  }
}
