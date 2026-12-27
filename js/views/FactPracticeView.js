/* ══════════════════════════════════════════════════════════
   ABMATO — FactPracticeView
   Spaced retrieval practice (Leitner) UI’sı.
   Çocuk vadesi gelen olgu kartlarını cevaplar; doğru → kutu+1,
   yanlış → kutu=1 (yarın yine). Mezun olan kartlar 30 gün sonra döner.

   Zaman baskısı YOK (a11y mode aktif olsa da olmasa da).
   Cevap input olarak rakam veya seçenek (4 şık) — yaşa göre.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';

const SINIF = { preschool:0, grade_1:1, grade_2:2, grade_3:3, grade_4:4 };

export class FactPracticeView extends BaseView {
  static render(app){
    const el = document.getElementById('fact-body');
    if(!el) return;
    const g = SINIF[app._getChild()?.ageGroup] ?? 4, H = Object.values(app._spaced.decks()), L = H.filter((d) => d.min <= g);
    el.innerHTML = `
      ${this.giris(app, 'Bilinen kart giderek daha seyrek sorulur: 1, 2, 4, 7, 14, 30 gün sonra. Bilinmeyen kart ertesi gün yeniden gelir.', 'Bir deste seç. Sekiz kart çıkacak.')}
      <div class="etk-liste">${L.map((d) => { const o = app._spaced.summary(d.id);
        return `<button class="satir" onclick="App._factOpen('${d.id}')"><span aria-hidden="true">${d.emoji}</span><span><strong>${d.ad}</strong><small>${o.bugun ? '✓ Bugünkü kartlar bitti' : 'Bugün 8 kart'}${o.mastered ? ` · ${o.mastered} kart öğrenildi` : ''}</small></span></button>`; }).join('')}</div>
      ${this.yalnizBuyuk(app, '<p class="muted" style="font-size:var(--t-sm);margin-top:1rem;line-height:1.55">Çocuğunuz hatırlamıyorsa söylemek yerine “10’a tamamlasak?” diye sorun. Parmakla bulması da olur.</p>')}`;
  }

  static openDeck(app, deckId){
    const el = document.getElementById('fact-body');
    if(!el) return;
    const cards = app._spaced.dueCards(deckId, 8);
    if(!cards.length){ // boş deste olmaz; yine de ekran boş kalmasın
      el.innerHTML = `
        <div style="text-align:center;padding:2rem 1rem">
          <div style="font-size:3rem;margin-bottom:.5rem">🌟</div>
          <h3>Bugünkü kartlar bitti!</h3>
          <p class="muted" style="font-size:var(--t-md);margin-bottom:1rem">Bu deste için yarın yeni kartlar hazır olacak.</p>
          <button class="btn btn-primary btn-sm" onclick="App._factHome()">← Destelere dön</button>
        </div>
      `;
      return;
    }
    app._factSession = { deckId, cards, idx: 0, correct: 0, startedAt: 0 };
    FactPracticeView._renderCard(app);
  }

  static _renderCard(app){
    const sess = app._factSession;
    if(!sess) return;
    const el = document.getElementById('fact-body');
    const card = sess.cards[sess.idx];
    if(!card){ FactPracticeView._finish(app); return; }
    sess.startedAt = Date.now();
    // 4 seçenek üret: doğru + 3 yakın
    const opts = new Set([card.a]);
    while(opts.size < 4){
      const delta = (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 4));
      const cand = Math.max(0, card.a + delta);
      if(cand !== card.a) opts.add(cand);
    }
    const shuffled = [...opts].sort(() => Math.random() - .5);
    const isCocuk = app._kidsMode?.isOn(), ttsBtn = app._a11y ? app._a11y.ttsButton(`${card.q} kaç eder?`, { cls:'tts-btn' }) : '';
    el.innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="App._factHome()" style="margin-bottom:.6rem">← Desteler</button>
      <div class="card">
        <div class="card-body" style="text-align:center;padding:var(--s-lg)">
          <p style="font-size:var(--t-sm);color:var(--muted);margin-bottom:.4rem">
            ${sess.idx + 1} / ${sess.cards.length}
          </p>
          <div style="font-size:3rem;font-weight:900;margin-bottom:.5rem;font-feature-settings:'tnum';color:var(--teal-d)">
            ${card.q} = ?
          </div>
          ${ttsBtn ? `<div style="margin-bottom:.5rem">${ttsBtn}</div>` : ''}
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:.6rem;max-width:320px;margin:0 auto">
            ${shuffled.map(v => `
              <button class="btn btn-soft" style="font-size:var(--t-xl);font-weight:900;padding:1rem .5rem;font-feature-settings:'tnum'"
                onclick="App._factAnswer(${v})">${v}</button>
            `).join('')}
          </div>
          <p class="muted" style="font-size:var(--t-xs);margin-top:.7rem;line-height:1.5">
            ${isCocuk ? '' : 'Bilmiyorsa birlikte bulun. Bu kartı yarın yine görürsünüz.'}
          </p>
        </div>
      </div>
    `;
  }

  static answer(app, value){
    const sess = app._factSession;
    if(!sess) return;
    const card = sess.cards[sess.idx];
    const elapsed = Date.now() - sess.startedAt;
    const isCorrect = (Number(value) === Number(card.a));
    app._spaced.recordAnswer(sess.deckId, card.q, isCorrect);
    if(isCorrect) sess.correct++; else sess.cards[sess.idx] = { ...card, zor:true };
    if(app._errPatterns){
      app._errPatterns.logAnswer({
        gameId: 'fact-' + sess.deckId, q: card.q,
        expected: card.a, given: value, elapsedMs: elapsed,
      });
    }
    if(!isCorrect && app._subtype){
      app._subtype.addScores({ fact_retrieval: 1 }, 'fact_practice');
    }
    // Inline feedback
    const el = document.getElementById('fact-body');
    const fbText = isCorrect ? `Doğru: ${card.q} = ${card.a}` : `Birlikte bakalım: ${card.q} = ${card.a}`;
    el.querySelectorAll('button').forEach(b => b.disabled = true);
    app._sirada(el.querySelector('.card .card-body'), fbText, isCorrect, () => {
      if(app._factSession !== sess) return;
      sess.idx++;
      FactPracticeView._renderCard(app);
    });
  }

  static _finish(app){
    const sess = app._factSession;
    if(!sess) return;
    app._spaced.finishSession(sess.deckId);
    const zor = sess.cards.filter((c) => c.zor), cocuk = app._kidsMode?.isOn();
    document.getElementById('fact-body').innerHTML = `
      <div style="text-align:center;padding:1.2rem .4rem">
        <h3>Bugünkü ${sess.cards.length} kart bitti</h3>
        <p style="font-size:var(--t-md);line-height:1.55;margin:.5rem 0">${zor.length ? `${cocuk ? 'Bunlara' : 'Şunlara'} yarın yeniden bakalım: <b>${zor.map((c) => `${c.q} = ${c.a}`).join(', ')}</b>` : `Hepsini ${cocuk ? 'buldun' : 'buldu'}. Bu kartlar birkaç gün sonra yeniden gelecek.`}</p>
        <p class="muted" style="font-size:var(--t-sm);margin-bottom:1rem">Doğru: ${sess.correct} / ${sess.cards.length}</p>
        <button class="btn btn-primary btn-sm" onclick="App._factHome()">Destelere dön</button>
      </div>`;
    app._duyur?.(`Bugünkü ${sess.cards.length} kart bitti.`);
    app._factSession = null;
  }
}
