/* ══════════════════════════════════════════════════════════
   ABMATO — SubtypeProfileView (Destek Alanı Notları)
   Oyunlarda ve mini gözlemde zorlanılan alanları gösterir.
   Tanı ya da alt tip belirlemez; yeterli veri yoksa alan önermez.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';
import { acilir } from '../core/sade.js';

const GAMES = {
  number_sense:    [['App._openMagnitude()','⚖️ Hangisi Büyük?'], ['App._openStructSub()','👀 Bir Bakışta Kaç?']],
  fact_retrieval:  [['App._openFact()','🧩 İşlem Kartları'], ['App._openStrategies()','🛠️ Hesap yolları']],
  working_memory:  [['App._openCorsi()','🧠 Hafıza Blokları'], ['App._openStrategies()','🛠️ Hesap yolları']],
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
      <p class="prog-not">Tanı koymaz.</p>
      ${!hasData ? `<div class="bos"><p><span aria-hidden="true">🌱</span> Henüz not yok. Birkaç kısa oyundan sonra yeniden bakın.</p><button class="btn btn-soft" onclick="App.show('games')">Oyunlara git</button></div>` : `
        <p>${dom.length
          ? `En çok <strong>${dom.map(k => meta[k].ad.toLocaleLowerCase('tr')).join(' ve ')}</strong> alanında takılma var. Buradan başlayın.`
          : 'Şimdilik öne çıkan bir alan yok. Çocuğunuzun ilgisini çekenle başlayın.'}</p>
        ${Object.keys(meta).sort((a, b) => dom.includes(b) - dom.includes(a)).map(k => acilir(meta[k].icon, meta[k].ad, `<p>${meta[k].aciklama}</p><p><strong>Deneyin:</strong> ${meta[k].yaklasim}</p>
          <div class="rhb-dug">${GAMES[k].map(([fn, ad]) => `<button class="btn btn-soft btn-sm" onclick="${fn}">${ad}</button>`).join('')}</div>`, { acik:dom[0] === k })).join('')}`}
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">
        <button class="btn btn-soft btn-sm" onclick="App.show('teacher')">🤝 Görüşme notu yaz</button>
        <button class="btn btn-soft btn-sm" onclick="App._openErrorReport()">🔍 Yinelenen yanlışlar</button>
        ${hasData ? '<button class="btn btn-ghost btn-sm" onclick="App._subtypeReset()">🗑️ Notları sil</button>' : ''}
      </div>
    `;
  }
}
