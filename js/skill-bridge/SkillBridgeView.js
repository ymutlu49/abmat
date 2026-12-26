/* ABMATO — Beceri Köprüsü: SkillBridgeView */

import { ICERIK_PROG, bagCoz, bilesenListesi, veliDili } from '../core/tymm.js';

class SkillBridgeView {
  #container;
  #progressSvc;
  #repo;
  #bolumMeta;
  #onOpen;    // (moduleId) => void
  #onClose;   // () => void

  constructor({ container, progressSvc, repo, bolumMeta, onOpen, onClose }) {
    this.#container  = container;
    this.#progressSvc = progressSvc;
    this.#repo       = repo;
    this.#bolumMeta  = bolumMeta;
    this.#onOpen     = onOpen;
    this.#onClose    = onClose;
  }

  // ── Liste görünümü ──────────────────────────────────────────
  renderList(filterBolum = null, filterSinif = null) {
    const summary  = this.#progressSvc.summary();
    const modules  = filterBolum
      ? this.#repo.byBolum(filterBolum)
      : filterSinif
        ? this.#repo.bySinif(filterSinif)
        : this.#repo.all();
    const next     = this.#progressSvc.nextRecommended();
    const bolumler = this.#repo.bolumler();

    const gruplar  = bolumler.map(bl => [bl, modules.filter(m => m.bolum === bl)]).filter(([, l]) => l.length);

    this.#container.innerHTML = `
      ${this.#renderHeader(summary)}
      ${next && !filterBolum ? this.#renderNextCard(next) : ''}
      ${this.#renderFilters(bolumler, filterBolum)}
      ${gruplar.map(([bl, l]) => `
        <h3 class="sb-grup">${this.#bolumMeta[bl].ad.replace(/^Y\d+ · /, '')}<span>${l.filter(m => this.#progressSvc.isCompleted(m.id)).length} / ${l.length}</span></h3>
        <div class="sb-module-list">${l.map(m => this.#renderModuleCard(m)).join('')}</div>`).join('')}
    `;

    // Event delegation — tek listener, sınıf tabanlı
    this.#container.querySelectorAll('[data-sb-open]').forEach(el => {
      el.addEventListener('click', () => this.#onOpen(el.dataset.sbOpen));
    });
  }

  // ── Modül detay görünümü ────────────────────────────────────
  renderDetail(moduleId) {
    const mod = this.#repo.byId(moduleId);
    if (!mod) { this.renderList(); return; }

    const locked    = this.#progressSvc.isLocked(moduleId);
    const completed = this.#progressSvc.isCompleted(moduleId);
    const note      = this.#progressSvc.getNote(moduleId);

    this.#container.innerHTML = `
      <div class="sb-detail">
        ${this.#renderDetailHeader(mod, completed)}
        ${locked && !completed ? this.#renderLockNotice(mod) : ''}
        ${this.#renderDetailBody(mod, completed, note)}
      </div>
    `;

    // Not alanı
    const noteEl = this.#container.querySelector('[data-sb-note]');
    if (noteEl) {
      noteEl.addEventListener('input', e =>
        this.#progressSvc.saveNote(moduleId, e.target.value)
      );
    }

    // Geri butonu
    this.#container.querySelector('[data-sb-back]')
      ?.addEventListener('click', () => this.#onClose());

    // Tamamlandı butonu
    this.#container.querySelector('[data-sb-complete]')
      ?.addEventListener('click', () => {
        this.#progressSvc.complete(moduleId);
        this.renderDetail(moduleId); // yenile
      });
  }

  // ── Yardımcı render metodları ───────────────────────────────

  #renderHeader({ tamamlanan, toplam, yuzde }) {
    return `
      <div class="sb-header">
        <p class="sb-subtitle">Bir beceriyi önce nesneyle, sonra çizimle, en son sayıyla çalıştıran ${toplam} adım. Önerilen sıra budur; çocuğunuzun bildiği adımı atlayabilirsiniz.</p>
        <div class="sb-progress-bar"><div class="sb-progress-fill" style="width:${yuzde}%"></div></div>
        <p class="sb-progress-text">${toplam} adımdan ${tamamlanan} tanesini tamamladınız</p>
      </div>
    `;
  }

  #renderFilters(bolumler, active) {
    const btn = (b, ad) => `<button class="sec-dugme" aria-pressed="${(active || '') === b}" data-sb-filter="${b}">${ad}</button>`;
    return `<div class="secenek">${btn('', 'Tümü')}${bolumler.filter(b => this.#repo.byBolum(b).length > 1)
      .map(b => btn(b, this.#bolumMeta[b].ad.replace(/^Y\d+ · | \(.*/g, ''))).join('')}</div>`;
  }

  #renderNextCard(mod) {
    return `
      <button class="sb-next-card" data-sb-open="${mod.id}">
        <span class="sb-next-emoji" aria-hidden="true">${mod.emoji}</span>
        <span><small>Sıradaki adım · ${mod.sure} dk</small><strong>${mod.baslik}</strong><small>${mod.altBaslik}</small></span>
      </button>
    `;
  }

  static #sinifAd(mod) {
    const l = mod.siniflar.map(String);
    return l.length > 1 ? `${l[0]} – ${l[l.length - 1]}` : l[0];
  }

  #renderModuleCard(mod) {
    const completed = this.#progressSvc.isCompleted(mod.id);
    return `
      <button class="sb-card ${completed ? 'sb-card--done' : ''}" data-sb-open="${mod.id}">
        <span class="sb-card-emoji" aria-hidden="true">${mod.emoji}</span>
        <span class="sb-card-body">
          <span class="sb-card-title">${mod.baslik}</span>
          <span class="sb-card-sub">${SkillBridgeView.#sinifAd(mod)} · ${mod.sure} dk</span>
        </span>
        <span class="sb-card-state">${completed ? '✓ Bitti' : '›'}</span>
      </button>
    `;
  }

  #renderDetailHeader(mod, completed) {
    const y = mod.yorunge;
    return `
      <div class="sb-detail-header">
        <button class="baglanti" data-sb-back>← Tüm adımlar</button>
        <div style="display:flex;gap:.9rem;align-items:center;margin:.3rem 0 .6rem">
          <span style="font-size:2.4rem;line-height:1" aria-hidden="true">${mod.emoji}</span>
          <div>
            <h2 style="font-size:var(--t-2xl)">${mod.baslik}</h2>
            <p class="sb-card-sub" style="font-size:var(--t-md)">${mod.altBaslik}</p>
          </div>
        </div>
        <p class="sb-progress-text">${SkillBridgeView.#sinifAd(mod)} · ${mod.sure} dk${completed ? ' · <span style="color:var(--teal-d)">✓ Bitti</span>' : ''}</p>
        ${y ? `<details class="bolum" style="margin-top:.8rem"><summary><span aria-hidden="true">🪜</span><span>Gelişim sırasındaki yeri</span></summary>
          <div><p style="font-size:var(--t-sm);line-height:1.55"><b>${y.ad}</b><br>${y.duzey}</p></div></details>` : ''}
      </div>
    `;
  }

  #renderLockNotice(mod) {
    const once = this.#repo.byId(mod.onKosul);
    return `
      <div class="kutu" style="margin-top:.8rem">
        <p>Bu adımdan önce <strong>${once?.baslik ?? mod.onKosul}</strong> adımı önerilir. Çocuğunuz onu rahatça yapıyorsa buradan devam edin.</p>
        <button class="baglanti" data-sb-open="${mod.onKosul}">Önce onu aç →</button>
      </div>
    `;
  }

  #renderDetailBody(mod, completed, note) {
    return `
      <!-- Hedef -->
      <div class="sb-section sb-hedef">
        <h4>Bu adımda ne var?</h4>
        <p>${mod.hedef}</p>
      </div>

      <!-- Araçlar -->
      <div class="sb-section sb-araclar">
        <h4>Gerekenler</h4>
        ${mod.araclar.zorunlu.length
          ? `<ul>${mod.araclar.zorunlu.map(a => `<li>${a}</li>`).join('')}</ul>`
          : '<p class="sb-muted">Malzeme gerekmez</p>'
        }
        ${mod.araclar.evYapimi
          ? `<div class="sb-ev-yapimi">♻️ <strong>Ev yapımı:</strong> ${mod.araclar.evYapimi}</div>`
          : ''
        }
      </div>

      <!-- Adımlar -->
      <div class="sb-section sb-adimlar">
        <h4>Nasıl yapılır?</h4>
        <ol class="sb-steps">
          ${mod.adimlar.map(s => `
            <li class="sb-step">
              <div class="sb-step-no">${s.no}</div>
              <div class="sb-step-body">
                <p class="sb-step-eylem">${s.eylem}</p>
                ${s.ipucu
                  ? `<p class="sb-step-ipucu">💡 ${s.ipucu}</p>`
                  : ''
                }
              </div>
            </li>`).join('')}
        </ol>
      </div>

      <!-- Sorular -->
      <div class="sb-section sb-sorular">
        <h4>Sorabileceğiniz sorular</h4>
        <p class="sb-muted">Sorun, bekleyin, dinleyin. Doğru cevabı hemen beklemeyin.</p>
        <ul class="sb-q-list">
          ${mod.sorular.map(q => `<li>${q}</li>`).join('')}
        </ul>
      </div>

      <!-- Dikkat -->
      ${mod.dikkatler.length ? `
      <div class="sb-section sb-dikkatler">
        <h4>Bunlardan kaçının</h4>
        <ul class="sb-d-list">
          ${mod.dikkatler.map(d => `<li>${d}</li>`).join('')}
        </ul>
      </div>` : ''}

      <!-- SES Alternatifi -->
      ${mod.sesAlt ? `
      <div class="sb-section sb-sesalt">
        <h4>Malzeme yoksa</h4>
        <p>${mod.sesAlt}</p>
      </div>` : ''}

      ${this.#renderProgram(mod.id)}

      <!-- Gözlem Notu -->
      <div class="sb-section sb-not">
        <h4>Gözlem notunuz</h4>
        <textarea
          class="sb-not-input"
          placeholder="Nasıl geçti? Ne fark ettiniz? Çocuğunuz ne söyledi?"
          data-sb-note
        >${note}</textarea>
      </div>

      <!-- Tamamla butonu -->
      <div class="sb-actions">
        ${completed
          ? `<div class="sb-done-badge">✓ Bu adımı tamamladınız</div>`
          : `<button class="sb-btn sb-btn-primary" data-sb-complete>
               Tamamladım ✓
             </button>`
        }
      </div>
    `;
  }

  #renderProgram(id) {
    const L = bagCoz(ICERIK_PROG[id]);
    if (!L.length) return '';
    return `
      <div class="sb-section">
        <h4>Okuldaki karşılığı</h4>
        <ul style="margin:.3rem 0 0 1.1rem;line-height:1.55">
          ${L.map(({ kod, yas, harf }) => `<li>${veliDili(kod, yas)} <span class="sb-muted">${yas ? yas.replace('-', '–') + ' ay' : kod[4] + '. sınıf'} · ${kod}</span>
            ${harf.length ? `<span class="sb-muted" style="display:block;font-size:var(--t-xs)">${bilesenListesi(kod, yas).filter((b) => harf.includes(b.harf)).map((b) => `${b.harf}) ${b.metin}`).join('<br>')}</span>` : ''}
            <button class="sb-btn sb-btn-ghost" style="margin:.35rem 0 .6rem" onclick="App._okulOyunu('${kod}'${yas ? `,'${yas}'` : ''})">🎮 Oyunu aç</button></li>`).join('')}
        </ul>
        <p class="sb-muted" style="font-size:var(--t-xs);margin-top:.4rem">Maarif Modeli programları (MEB, 2026). Bağı ABMATO ekibi kurmuştur.</p>
      </div>
    `;
  }
}

export { SkillBridgeView };
