/* ABMATO — Beceri Köprüsü: SkillBridgeView */

import { ICERIK_PROG, bagCoz, bilesenListesi, veliDili } from '../core/tymm.js';
import { acilir } from '../core/sade.js';
import { basamakDikkat } from '../data/basamak.js';
import { MALZEME, MALZEME_YOL } from '../data/malzeme.js';

/** 'Yüzlük tablo, bir düğme' */
export const sbGereken = (mod) => mod.gerekli.map((x, i) => i ? x[0].toLocaleLowerCase('tr') + x.slice(1) : x).join(', ');
/** Malzeme ve adımlardan çıkan güvenlik satırı */
export const sbDikkat = (mod) => basamakDikkat({ t:mod.gerekli.join(' '), adim:mod.adim.map(([is]) => is), soyle:mod.yoksa || '' });
const liste = (L) => `<ul class="sorular">${L.map((x) => `<li>${x}</li>`).join('')}</ul>`;

class SkillBridgeView {
  #container;
  #progressSvc;
  #repo;
  #bolumMeta;

  constructor({ container, progressSvc, repo, bolumMeta }) {
    this.#container  = container;
    this.#progressSvc = progressSvc;
    this.#repo       = repo;
    this.#bolumMeta  = bolumMeta;
  }

  // ── Liste görünümü ──────────────────────────────────────────
  renderList() {
    const summary = this.#progressSvc.summary(), next = this.#progressSvc.nextRecommended();
    const gruplar = this.#repo.bolumler().map(bl => [bl, this.#repo.byBolum(bl)]).filter(([, l]) => l.length);

    this.#container.innerHTML = `
      ${this.#renderHeader(summary)}
      ${next ? this.#renderNextCard(next) : ''}
      ${gruplar.map(([bl, l]) => l.length < 2 ? this.#renderModuleCard(l[0]) : acilir(this.#bolumMeta[bl].emoji, `${this.#bolumMeta[bl].ad}<small>${l.filter(m => this.#progressSvc.isCompleted(m.id)).length} / ${l.length}</small>`, `<div class="sb-module-list">${l.map(m => this.#renderModuleCard(m)).join('')}</div>`)).join('')}
    `;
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
        <div class="sb-progress-bar"><div class="sb-progress-fill" style="width:${yuzde}%"></div></div>
        <p class="sb-progress-text">${tamamlanan} / ${toplam} adım</p>
      </div>
    `;
  }

  #renderNextCard(mod) {
    return `
      <button class="sb-next-card" data-sb-open="${mod.id}">
        <span class="sb-next-emoji" aria-hidden="true">${mod.emoji}</span>
        <span><small>Sıradaki adım · ${mod.sure} dk</small><strong>${mod.baslik}</strong></span>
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
    return `
      <div class="sb-detail-header">
        <div style="display:flex;gap:.9rem;align-items:center;margin:.3rem 0 .6rem">
          <span style="font-size:2.4rem;line-height:1" aria-hidden="true">${mod.emoji}</span>
          <h2 style="font-size:var(--t-2xl)">${mod.baslik}</h2>
        </div>
        <p class="sb-progress-text">${mod.sure} dk${completed ? ' · <span style="color:var(--teal-d)">✓ Bitti</span>' : ''}</p>
      </div>
    `;
  }

  #renderLockNotice(mod) {
    const once = this.#repo.byId(mod.once);
    return `
      <button class="baglanti" data-sb-open="${mod.once}">Önce: ${once?.baslik ?? mod.once} →</button>
    `;
  }

  #renderDetailBody(mod, completed, note) {
    const dikkat = sbDikkat(mod), ipucu = [...mod.adim.map((x) => x[1]), mod.yoksa && `<strong>Malzeme yoksa:</strong> ${mod.yoksa}`].filter(Boolean);
    return `
      ${mod.gerekli.length ? `<p class="gerekli"><span aria-hidden="true">🧺</span><span><span class="sr-only">Gerekenler: </span>${sbGereken(mod)}</span></p>` : ''}
      ${mod.pdf ? `<div class="mlz-satir"><span aria-hidden="true">🖨️</span><a href="${MALZEME_YOL}${mod.pdf}.pdf" target="_blank" rel="noopener">${MALZEME[mod.pdf].ad}</a></div>` : ''}
      ${dikkat ? `<p class="dikkat"><strong>Dikkat:</strong> ${dikkat}</p>` : ''}
      <ol class="adimlar" aria-label="Nasıl yapılır?">${mod.adim.map(([is]) => `<li>${is}</li>`).join('')}</ol>
      ${acilir('💬', 'Sorabilecekleriniz', liste(mod.sorular.map((q) => `“${q}”`)))}
      ${ipucu.length ? acilir('💡', 'İpuçları', liste(ipucu)) : ''}
      ${acilir('🎯', 'Neden bu adım?', `<p>${mod.hedef}</p><h3>Bunlardan kaçının</h3>${liste(mod.kacin)}`)}
      ${this.#renderProgram(mod.id)}

      <!-- Gözlem Notu -->
      <div class="sb-section sb-not">
        <textarea aria-label="Gözlem notunuz"
          class="sb-not-input"
          placeholder="Nasıl geçti?"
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
      <details class="bolum"><summary><span aria-hidden="true">🎓</span><span>Okuldaki karşılığı</span></summary><div>
        <ul style="margin:.3rem 0 0 1.1rem;line-height:1.55">
          ${L.map(({ kod, yas, harf }) => `<li>${veliDili(kod, yas)} <span class="sb-muted">${yas ? yas.replace('-', '–') + ' ay' : kod[4] + '. sınıf'} · ${kod}</span>
            ${harf.length ? `<span class="sb-muted" style="display:block;font-size:var(--t-xs)">${bilesenListesi(kod, yas).filter((b) => harf.includes(b.harf)).map((b) => `${b.harf}) ${b.metin}`).join('<br>')}</span>` : ''}
            <button class="sb-btn sb-btn-ghost" style="margin:.35rem 0 .6rem" onclick="App._okulOyunu('${kod}'${yas ? `,'${yas}'` : ''})">🎮 Oyunu aç</button></li>`).join('')}
        </ul>
        <p class="sb-muted" style="font-size:var(--t-xs);margin-top:.4rem">Maarif Modeli programları (MEB, 2026). Bağı ABMATO kurdu; MEB onayı değildir.</p>
      </div></details>
    `;
  }
}

export { SkillBridgeView };
