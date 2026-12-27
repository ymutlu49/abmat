/* ══════════════════════════════════════════════════════════
   ABMATO — ErrorReportView
   ErrorPatternService analiz çıktısını ekrana basar.
   Anlamlı desen yoksa "yeterli veri yok" mesajı.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';
import { acilir } from '../core/sade.js';

export class ErrorReportView extends BaseView {
  static render(app){
    const el = document.getElementById('errreport-body');
    if(!el) return;
    const a = app._errPatterns.analyze(80);
    el.innerHTML = `
      ${a.totalSeen ? `<p>Son ${a.totalSeen} yanıtta ${a.totalErrors} yanlış var.</p>` : ''}
      ${a.significant.length ? a.significant.map((s, i) => acilir(s.icon, `${s.ad}<small>${s.count} kez</small>`, `<p>${s.aciklama}</p><p><strong>Deneyin:</strong> ${s.oneri}</p>`, { acik:!i })).join('')
        : `<div class="bos"><p><span aria-hidden="true">${a.totalSeen < 10 ? '🌱' : '🌟'}</span> ${a.totalSeen < 10 ? 'Henüz yeterli oyun oynanmadı.' : 'Yinelenen bir yanlış türü görünmüyor.'}</p>${a.totalSeen ? '' : '<button class="btn btn-soft" onclick="App.show(\'games\')">Oyunlara git</button>'}</div>`}
      ${a.totalSeen ? `<div style="display:flex;gap:.5rem;margin-top:1rem"><button class="btn btn-ghost btn-sm" onclick="App._errReset()">🗑️ Geçmişi sil</button>
        <button class="btn btn-soft btn-sm" onclick="App._exportSummary()">🖨️ Özet yazdır</button></div>` : ''}
    `;
  }
}
