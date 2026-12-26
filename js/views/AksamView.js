/* ══════════════════════════════════════════════════════════
   ABMATO — AksamView (Akşam Sorusu)
   Her akşam bir kısa öykü ve üç düzeyde soru. Yanıt, dokununca açılır.
   Puan, süre ve gün sayacı yoktur.
   İçerik: js/data/aksam-sorulari.js
══════════════════════════════════════════════════════════ */
import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { AKSAM_SORULARI as Q, AKSAM_DUZEY } from '../data/aksam-sorulari.js';

const DUZEY = { preschool:0, grade_1:1, grade_2:1, grade_3:2, grade_4:2 };

export class AksamView extends BaseView {
  /** Yerel güne göre sıradaki öykü; aynı gün hep aynı öykü gelir. */
  static bugun(d = new Date()){
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % Q.length;
  }
  static baslik(){ const q = Q[this.bugun()]; return `Bu akşamın öyküsü: ${q.ad}`; }
  static kart(app){
    const q = Q[this.bugun()];
    return `<section class="aksam-kart" aria-label="Bu akşamın sorusu">
      <small>Bu akşamın sorusu · 3 dk</small>
      <div><span aria-hidden="true">${q.ikon}</span><div><h2>${q.ad}</h2><p>${app._esc(q.oyku)}</p></div></div>
      <button class="btn btn-block" onclick="App._aksamAc()">Soruyu aç</button></section>`;
  }
  static ac(app, id){
    const i = id ? Q.findIndex((q) => q.id === id) : this.bugun();
    app._aksam = i < 0 ? this.bugun() : i;
  }
  static metin(q){
    return [`${q.ikon} *${q.ad}*`, '', q.oyku, '', ...q.s.map((s, i) => `• ${AKSAM_DUZEY[i][0]}: ${s[0]}`), '', 'Yanıtlar: https://abmato.com/aksam-sorulari#' + q.id].join('\n');
  }
  static render(app){
    const el = document.getElementById('aksam-body');
    if(!el) return;
    if(app._aksam == null) this.ac(app);
    const q = Q[app._aksam], c = app._getChild(), benim = DUZEY[c?.ageGroup] ?? 0;
    const sira = [benim, ...[0, 1, 2].filter((i) => i !== benim)];
    const ses = (m) => app._a11y?.ttsButton?.(m, { label:'🔊' }) || '';
    const soru = (i) => {
      const [s, yanit, nasil, prog] = q.s[i];
      return `<section class="aksam-soru${i === benim ? ' benim' : ''}">
        <h2>${AKSAM_DUZEY[i][0]}${i === benim && c ? ` <small>${app._esc(c.name)} için</small>` : ''}</h2>
        <div class="aksam-s"><p>${app._esc(s)}</p>${ses(s)}</div>
        <details class="aksam-yanit"><summary>Yanıtı göster</summary><p><strong>${app._esc(yanit)}</strong></p><p>${app._esc(nasil)}</p></details>
        ${ProgramView.bag(app, prog, { hepsi:true })}</section>`;
    };
    el.innerHTML = `
      <section class="aksam-oyku"><span aria-hidden="true">${q.ikon}</span>
        <h1 id="aksam-ad" tabindex="-1">${q.ad}</h1>
        <p>${app._esc(q.oyku)}</p>${ses(q.oyku)}</section>
      ${soru(sira[0])}
      <p class="aksam-not"><strong>Sorun, bekleyin, dinleyin.</strong> Yanıtı açmadan önce “Nasıl buldun?” deyin. Yorgunsa yalnız öyküyü okuyun.</p>
      <h2 class="prog-baslik">Kardeşine ya da daha isteyene</h2>
      ${soru(sira[1])}${soru(sira[2])}
      <div class="oy-iki"><button class="btn btn-soft" onclick="App._aksamBaska()">Başka öykü</button><button class="btn btn-soft" onclick="App._aksamPaylas()">WhatsApp’ta paylaş</button></div>`;
  }
  static baska(app){ app._aksam = (app._aksam + 1) % Q.length; this.render(app); document.getElementById('aksam-ad')?.focus(); document.getElementById('aksam-body')?.scrollTo?.(0, 0); }
  static paylas(app){ window.open('https://wa.me/?text=' + encodeURIComponent(this.metin(Q[app._aksam])), '_blank', 'noopener,noreferrer'); }
}
