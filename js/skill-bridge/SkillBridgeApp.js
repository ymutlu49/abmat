/* ABMATO — Beceri Köprüsü: SkillBridgeApp */

class SkillBridgeApp {
  #view;
  #progressSvc;
  #state;

  constructor({ view, progressSvc }) {
    this.#view        = view;
    this.#progressSvc = progressSvc;
    this.#state       = { screen: 'list', moduleId: null };
  }

  /** Ana giriş noktası */
  mount() {
    this.#showList();
  }

  openModule(moduleId) {
    this.#state = { screen: 'detail', moduleId };
    this.#view.renderDetail(moduleId);
    this.#reattachEvents();
  }

  back() {
    this.#state = { screen: 'list', moduleId: null };
    this.#showList();
  }

  // ── Özel ───────────────────────────────────────────────────

  #showList() {
    this.#view.renderList();
    this.#reattachEvents();
  }

  #reattachEvents() {
    const c = this.#view.container ?? document.querySelector('[data-sb-root]');
    if (!c) return;

    // Modül açma
    c.querySelectorAll('[data-sb-open]').forEach(el => {
      el.addEventListener('click', () => this.openModule(el.dataset.sbOpen));
    });

    // Geri
    c.querySelectorAll('[data-sb-back]').forEach(el => {
      el.addEventListener('click', () => this.back());
    });
  }
}

export { SkillBridgeApp };
