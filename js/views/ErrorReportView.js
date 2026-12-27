/* ══════════════════════════════════════════════════════════
   ABMATO — ErrorReportView
   ErrorPatternService analiz çıktısını ekrana basar.
   Anlamlı desen yoksa "yeterli veri yok" mesajı.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';

export class ErrorReportView extends BaseView {
  static render(app){
    const el = document.getElementById('errreport-body');
    if(!el) return;
    const a = app._errPatterns.analyze(80);
    el.innerHTML = `
      <p class="giris">${a.totalSeen ? `Son ${a.totalSeen} cevapta ${a.totalErrors} yanlış var.` : 'Oyunlarda yinelenen yanlışlar burada toplanır.'} Neden öyle yaptığını en iyi çocuğunuza “Nasıl buldun?” diye sorarak öğrenirsiniz.</p>

      ${a.significant.length ? `
        <div style="display:flex;flex-direction:column;gap:.6rem;margin-bottom:1rem">
          ${a.significant.map(s => `
            <div class="card">
              <div class="card-body">
                <div style="display:flex;align-items:flex-start;gap:.85rem">
                  <span style="font-size:2rem">${s.icon}</span>
                  <div style="flex:1">
                    <strong style="font-size:var(--t-lg);display:block">${s.ad}</strong>
                    <p class="muted" style="font-size:var(--t-sm);margin-top:.2rem">${s.aciklama}</p>
                    <div style="background:rgba(46,125,50,.08);border-left:3px solid var(--teal);padding:.5rem .75rem;border-radius:0 var(--r-sm) var(--r-sm) 0;margin-top:.5rem">
                      <p style="font-size:var(--t-sm);line-height:1.55"><strong style="color:var(--teal-d)">Deneyin:</strong> ${s.oneri}</p>
                    </div>
                    <p style="font-size:var(--t-xs);color:var(--muted);margin-top:.4rem">Kaç kez: <strong>${s.count}</strong></p>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="card">
          <div class="card-body" style="text-align:center;padding:1.4rem">
            <div style="font-size:2.5rem;margin-bottom:.4rem">${a.totalSeen < 10 ? '🌱' : '🌟'}</div>
            <p style="font-size:var(--t-md);line-height:1.55">
              ${a.totalSeen < 10
                ? 'Henüz yeterli oyun oynanmadı. Birkaç oyun oynadıktan sonra tekrar bakın.'
                : 'Yinelenen bir yanlış türü görünmüyor.'}
            </p>
          </div>
        </div>
      `}

      <div style="display:flex;gap:.5rem;margin-top:1rem">
        ${a.totalSeen ? `<button class="btn btn-ghost btn-sm" onclick="App._errReset()">🗑️ Geçmişi sil</button>
        <button class="btn btn-soft btn-sm" onclick="App._exportSummary()">🖨️ Özet yazdır</button>` : '<button class="btn btn-soft btn-sm" onclick="App.show(\'games\')">Oyunlara git</button>'}
      </div>
    `;
  }
}
