/* ══════════════════════════════════════════════════════════
   ABMATO — AksamView (Akşam Sorusu)
   Her akşam bir kısa öykü ve üç düzeyde soru. Yanıt, dokununca açılır.
   Puan, süre ve gün sayacı yoktur.
   İçerik: js/data/aksam-sorulari.js
══════════════════════════════════════════════════════════ */
import { BaseView } from './BaseView.js';
import { BugunView } from './BugunView.js';
import { ProgramView } from './ProgramView.js';
import { AKSAM_SORULARI as Q, aksamDuzeyAd } from '../data/aksam-sorulari.js';

const DUZEY = { preschool:0, grade_1:1, grade_2:1, grade_3:2, grade_4:2 };

export class AksamView extends BaseView {
  /** Yerel güne göre sıradaki öykü; aynı gün hep aynı öykü gelir. */
  static bugun(d = new Date()){
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % Q.length;
  }
  static bugunId(){ return Q[this.bugun()].id; }
  static baslik(){ const q = Q[this.bugun()]; return `Bu akşamın öyküsü: ${q.ad}`; }
  /** Okunan öykü biliniyorsa o; yoksa günün öyküsü */
  static ozet(id){ const q = Q.find((x) => x.id === id) || Q[this.bugun()]; return { ikon:q.ikon, ad:q.ad, alt:q.oyku, is:`App._aksamAc('${q.id}')` }; }
  static ac(app, id){
    const i = id ? Q.findIndex((q) => q.id === id) : this.bugun();
    app._aksam = i < 0 ? this.bugun() : i;
  }
  static metin(q){
    return [`${q.ikon} *${q.ad}*`, '', q.oyku, '', ...q.s.map((s, i) => `• ${aksamDuzeyAd(q, i)}: ${s[0]}`), '', 'Yanıtlar: https://abmato.com/aksam-sorulari#' + q.id].join('\n');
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
        <h2>${aksamDuzeyAd(q, i)}${i === benim && c ? ` <small>${app._esc(c.name)} için${c.ageGroup === 'grade_3' && aksamDuzeyAd(q, i) === '4. sınıf' ? ' bir adım ilerisi' : ''}</small>` : ''}</h2>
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
      ${c ? this.dugme(app) : ''}
      <h2 class="prog-baslik">Kardeşine ya da daha isteyene</h2>
      ${soru(sira[1])}${soru(sira[2])}
      <div class="oy-iki"><button class="btn btn-soft" onclick="App._aksamBaska()">Başka öykü</button><button class="btn btn-soft" onclick="App._aksamPaylas()">WhatsApp’ta paylaş</button></div>`;
  }
  /** Yalnız öyküyü okuyan aile de sayılır; işaret yanıta bağlı değildir. */
  static kimlik(app){ return Q[app._aksam ?? this.bugun()]?.id; }
  static dugme(app){ return BugunView.plan(app)?.yap.includes('aksam') ? '<p class="aksam-tamam" role="status">✓ Bugün okudunuz</p>' : '<button class="btn btn-primary btn-block" id="aksam-okuduk" onclick="App._aksamOkuduk()">✓ Okuduk</button>'; }
  static baska(app){ app._aksam = (app._aksam + 1) % Q.length; this.render(app); document.getElementById('aksam-ad')?.focus(); document.getElementById('aksam-body')?.scrollTo?.(0, 0); }
  static paylas(app){ window.open('https://wa.me/?text=' + encodeURIComponent(this.metin(Q[app._aksam])), '_blank', 'noopener,noreferrer'); }
}
