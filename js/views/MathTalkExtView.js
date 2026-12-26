/* ══════════════════════════════════════════════════════════
   ABMATO — MathTalkExtView (Sayı Sohbeti)
   Günün anlarına göre hazır sorular. Yönetici kartları
   (app._sayiSohbetiKartlari) "Her yerde" başlığında görünür.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { MATH_TALK_CONTEXTS, MATH_TALK_EXTENDED } from '../data/math-talk-extended.js';

const YASLAR = [['3-5','3–5 yaş'], ['5-7','5–7 yaş'], ['7-10','7–10 yaş']];
const YAS = { preschool:'3-5', grade_1:'5-7', grade_2:'7-10', grade_3:'7-10', grade_4:'7-10' };

export class MathTalkExtView extends BaseView {
  static #sorular(app){
    return [...MATH_TALK_EXTENDED, ...(app._sayiSohbetiKartlari || []).map(k => ({
      ctx:'her', age:YAS[k.ageMin] || '3-5', kategori:(k.concept || '').toLocaleLowerCase('tr-TR'), soru:k.prompt, prog:k.prog }))];
  }

  static #liste(app){
    app._mtFilter ??= { ctx:null, age:YAS[app._getChild()?.ageGroup] || null };
    const { ctx, age } = app._mtFilter;
    return this.#sorular(app).filter(t => (!ctx || t.ctx === ctx) && (!age || t.age === age));
  }

  static rastgele(app){
    const L = this.#liste(app), simdi = document.getElementById('mt-random-q')?.textContent;
    // Yaş seçimi çocuğun kendi yaşıysa öne çıkan soru sınıfına göre seçilir (7–10 yaş 2. sınıf için geniş kalıyor)
    const c = app._getChild(), { ctx, age } = app._mtFilter, kendi = c && age === YAS[c.ageGroup];
    const uygun = kendi ? this.#sorular(app).filter(t => (!ctx || t.ctx === ctx) && t.prog && ProgramView.uygun(c, t.prog)) : [];
    const aday = (uygun.length > 1 ? uygun : L).filter(t => t.soru !== simdi);
    return (aday.length ? aday : L)[Math.floor(Math.random() * (aday.length || L.length))]?.soru || '';
  }

  static render(app){
    const el = document.getElementById('mtext-body');
    if(!el) return;
    const L = this.#liste(app), { ctx, age } = app._mtFilter;
    const yerler = [...MATH_TALK_CONTEXTS, { id:'her', emoji:'💬', ad:'Her yerde' }];
    const d = (ad, secili, is) => `<button class="sec-dugme" aria-pressed="${secili}" onclick="${is}">${ad}</button>`;
    el.innerHTML = `
      <section class="gunun" aria-label="Bir soru">
        <small>Bugün bunu sorabilirsiniz</small>
        <p id="mt-random-q" style="font-size:var(--t-xl);font-weight:800;line-height:1.4;color:#fff;margin:.4rem 0 .9rem" aria-live="polite">${this.rastgele(app)}</p>
        <button class="btn btn-block" onclick="App._mtRandom()">Başka soru</button>
      </section>
      <p style="font-size:var(--t-md);line-height:1.6;color:var(--text2);margin-bottom:1.1rem"><strong>Sorun, bekleyin, dinleyin.</strong> Günde bir soru yeter. Yanlış cevapta da “Nasıl buldun?” deyin.</p>
      <div class="secenek" aria-label="Yer">${d('Her an', !ctx, 'App._mtFilterCtx(null)')}${yerler.map(c => d(`${c.emoji} ${c.ad}`, ctx === c.id, `App._mtFilterCtx('${c.id}')`)).join('')}</div>
      <div class="secenek sar" aria-label="Yaş">${d('Tüm yaşlar', !age, 'App._mtFilterAge(null)')}${YASLAR.map(([k, ad]) => d(ad, age === k, `App._mtFilterAge('${k}')`)).join('')}</div>
      ${L.length ? yerler.map(c => [c, L.filter(t => t.ctx === c.id)]).filter(([, l]) => l.length).map(([c, l]) => `
        <div class="baslik-satir"><h2>${c.emoji} ${c.ad}</h2></div>
        <div class="etk-liste">${l.map(t => `<div class="soru"><p>${app._esc(t.soru)}<small>${age ? '' : t.age.replace('-', '–') + ' yaş · '}${app._esc(t.kategori)}</small></p>${app._a11y ? app._a11y.ttsButton(t.soru, { label:'🔊' }) : ''}${ProgramView.bag(app, t.prog, { hepsi:true })}</div>`).join('')}</div>`).join('')
        : '<div class="kutu"><p>Bu seçimde soru yok. Başka bir yaş ya da yer seçin.</p></div>'}
      <button class="btn btn-soft btn-block" style="margin-top:1.4rem" onclick="App._markSayiSohbetiUsed()">Bugün bir soru sorduk ✓</button>`;
  }
}
