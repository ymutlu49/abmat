/* ══════════════════════════════════════════════════════════
   ABMATO — SubtypeProfileView (Destek Alanı Notları)
   Oyunlarda ve mini gözlemde zorlanılan alanları gösterir.
   Tanı ya da alt tip belirlemez; yeterli veri yoksa alan önermez.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';

const GAMES = {
  number_sense:    [['App._openMagnitude()','⚖️ Hangisi Büyük?'], ['App._openStructSub()','🎲 Bir Bakışta']],
  fact_retrieval:  [['App._openFact()','⏰ Aralıklı Tekrar'], ['App._openStrategies()','🛠️ Stratejiler']],
  working_memory:  [['App._openCorsi()','🧠 Hafıza Blokları'], ['App._openStrategies()','🛠️ Stratejiler']],
  spatial_numeric: [["App.show('embodied')",'🚶 Yer Sayı Doğrusu']],
};

export class SubtypeProfileView extends BaseView {
  static render(app){
    const el = document.getElementById('subtype-body');
    if(!el) return;
    const { scores } = app._subtype.profile;
    const meta = app._subtype.allMeta();
    const dom = app._subtype.dominant();
    const hasData = Object.values(scores).some(v => v > 0);

    el.innerHTML = `
      <div style="background:var(--raised);border-radius:var(--r-lg);padding:var(--s-lg);margin-bottom:1.2rem">
        <h3 style="margin-bottom:.4rem">Evde nereden başlayayım?</h3>
        <p style="font-size:var(--t-md);line-height:1.6">Bu notlar oyunlarda takılınan yerleri toplar. <strong>Tanı koymaz, alt tip belirlemez</strong> ve yaşıtlarıyla karşılaştırmaz. Çocuğun yorgun, dalgın ya da oyuna yabancı olması da sonucu değiştirir.</p>
      </div>
      ${!hasData ? `
        <div class="card"><div class="card-body" style="text-align:center;padding:1.4rem">
          <div style="font-size:2.5rem;margin-bottom:.4rem" aria-hidden="true">🌱</div>
          <p style="font-size:var(--t-md);line-height:1.6">Henüz not yok. Farklı günlerde birkaç kısa oyun oynadıktan sonra yeniden bakın.</p>
        </div></div>` : `
        <p style="font-size:var(--t-md);line-height:1.6;margin-bottom:.9rem">${dom.length
          ? `Kayıtlarda en çok <strong>${dom.map(k => meta[k].ad.toLocaleLowerCase('tr')).join(' ve ')}</strong> alanında takılma var. Buradan başlayabilirsiniz.`
          : 'Şimdilik öne çıkan bir alan yok ya da kayıt az. Çocuğunuzun ilgisini çeken herhangi biriyle başlayın.'}</p>
        <div style="display:flex;flex-direction:column;gap:.6rem">
          ${Object.keys(meta).sort((a, b) => dom.includes(b) - dom.includes(a)).map(k => `
            <div style="border:1.5px solid ${dom.includes(k) ? meta[k].renk : 'var(--border)'};border-radius:var(--r-md);padding:.8rem 1rem;background:var(--surface)">
              <strong style="font-size:var(--t-md)">${meta[k].icon} ${meta[k].ad}</strong>
              <p style="font-size:var(--t-sm);color:var(--muted);margin:.25rem 0;line-height:1.5">${meta[k].aciklama}</p>
              <p style="font-size:var(--t-sm);line-height:1.55;margin-bottom:.6rem"><strong>Deneyin:</strong> ${meta[k].yaklasim}</p>
              <div style="display:flex;gap:.45rem;flex-wrap:wrap">${GAMES[k].map(([fn, ad]) => `<button class="btn btn-soft btn-sm" onclick="${fn}">${ad}</button>`).join('')}</div>
            </div>`).join('')}
        </div>`}
      <p style="font-size:var(--t-sm);color:var(--muted);line-height:1.55;margin-top:1.1rem">Güçlük günlük hayatta da sürüyorsa sınıf öğretmeni ve okul rehber öğretmeniyle görüşün.</p>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">
        <button class="btn btn-soft btn-sm" onclick="App.show('teacher')">🤝 Görüşme notu yaz</button>
        <button class="btn btn-soft btn-sm" onclick="App._openErrorReport()">🔍 Yinelenen yanlışlar</button>
        ${hasData ? '<button class="btn btn-ghost btn-sm" onclick="App._subtypeReset()">🗑️ Notları sil</button>' : ''}
      </div>
    `;
  }
}
