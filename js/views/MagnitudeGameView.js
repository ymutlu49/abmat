/* ══════════════════════════════════════════════════════════
   ABMATO — MagnitudeGameView
   "Hangisi daha büyük?" magnitude comparison oyunu.
   Kanıt: Butterworth (2010); Wilson & Dehaene (2006).

   Gösterim modları:
     • symbolic    : iki sayı (rakam)
     • dot         : iki nokta kümesi
     • mixed       : sayı vs nokta
   Adaptif: doğru → yakın sayılar (oran 1.2), yanlış → uzak (oran 2.0)
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';

const UST = { preschool:10, grade_1:20, grade_2:100, grade_3:1000, grade_4:9999 };

export class MagnitudeGameView extends BaseView {
  static render(app){
    const el = document.getElementById('magnitude-body');
    if(!el) return;
    el.innerHTML = `
      ${this.giris(app, 'İki miktardan büyük olanı seçin. Sonra çocuğunuza “Nereden anladın?” diye sorun.', 'Hangisi daha büyük? Büyük olana dokun.')}

      <div class="card">
        <div class="card-body" style="text-align:center;padding:var(--s-lg)">
          <div id="mag-hud" style="font-size:var(--t-sm);color:var(--muted);margin-bottom:.6rem">
            Tur: <strong id="mag-turn">0</strong> · Doğru: <strong id="mag-correct">0</strong>
            
          </div>

          <div style="display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin-bottom:.8rem">
            <button class="btn btn-soft btn-sm" id="mag-mode-symbolic" onclick="App._magSetMode('symbolic')">🔢 Sayılar</button>
            <button class="btn btn-soft btn-sm" id="mag-mode-dot" onclick="App._magSetMode('dot')">⚫ Noktalar</button>
            <button class="btn btn-soft btn-sm" id="mag-mode-mixed" onclick="App._magSetMode('mixed')">🔀 Karışık</button>
          </div>

          <div id="mag-question" style="display:flex;align-items:center;justify-content:center;gap:.6rem;min-height:140px;background:var(--raised);border-radius:var(--r-md);padding:1rem;margin-bottom:.8rem">
            <p class="muted" style="font-size:var(--t-md)">“Başla” düğmesi oyunu açar.</p>
          </div>

          <div id="mag-feedback" style="font-size:var(--t-md);font-weight:700;min-height:1.5rem;margin-bottom:.6rem"></div>

          <div style="display:flex;gap:.5rem;justify-content:center">
            <button id="mag-start-btn" class="btn btn-primary btn-sm" onclick="App._magStart()">Başla →</button>
            <button id="mag-reset-btn" class="btn btn-ghost btn-sm" onclick="App._magReset()" style="display:none">Baştan başla</button>
          </div>
          ${this.yalnizBuyuk(app, '<p class="muted" style="font-size:var(--t-xs);margin-top:.6rem;line-height:1.5">Sayılar birbirine yaklaştıkça soru zorlaşır.</p>')}
        </div>
      </div>
    `;
    this.setMode(app, app._mag?.mode || 'symbolic');
  }

  /* ─── Oyun mantığı (App.js'e bağlı) ────────────── */
  static start(app){
    app._mag = {
      turn: 0, correct: 0, total: 10,
      mode: app._mag?.mode || 'symbolic',
      ratio: 2.0,           // başlangıç oranı (1.2 zorlaşır, 2.0 kolay)
      current: null,
      startedAt: 0,
    };
    document.getElementById('mag-start-btn').style.display = 'none';
    document.getElementById('mag-reset-btn').style.display = 'inline-flex';
    MagnitudeGameView.next(app);
  }

  static setMode(app, mode){
    if(app._mag){ app._mag.mode = mode; }
    else { app._mag = { mode }; }
    ['symbolic','dot','mixed'].forEach(m => {
      const b = document.getElementById('mag-mode-' + m);
      b?.classList.toggle('btn-primary', m === mode); b?.classList.toggle('btn-soft', m !== mode); b?.setAttribute('aria-pressed', m === mode);
    });
  }

  static next(app){
    const g = app._mag;
    if(!g) return;
    if(g.turn >= g.total){ MagnitudeGameView.finish(app); return; }
    g.turn++; g.bekle = false;
    // Adaptive zorluk: doğruluk oranına göre ratio güncelle
    const prevAcc = g.turn > 1 ? g.correct / (g.turn - 1) : .5;
    if(prevAcc > .7) g.ratio = Math.max(1.15, g.ratio - .15);
    if(prevAcc < .3) g.ratio = Math.min(3.0, g.ratio + .25);
    // Sayı çifti: rakamlarda sınıfın sayılarından, noktalarda en çok 20'den
    const ust = g.mode === 'symbolic' ? UST[app._getChild()?.ageGroup] || 20 : 20;
    const small = Math.max(1, Math.floor(Math.random() * (ust > 20 ? ust * .6 : Math.min(9, ust * .6)) + (ust > 20 ? ust * .1 : 1)));
    const big = Math.min(ust, Math.max(small + 1, Math.round(small * (ust > 20 ? 1 + (g.ratio - 1) / 2 : g.ratio))));
    const arr = Math.random() < .5 ? [big, small] : [small, big];
    g.current = { left: arr[0], right: arr[1], correct: arr.indexOf(big) === 0 ? 'left' : 'right' };
    g.startedAt = Date.now();
    // Render
    MagnitudeGameView._renderQuestion(app, g);
    // HUD güncelle
    const t = document.getElementById('mag-turn'); if(t) t.textContent = g.turn;
    const fb = document.getElementById('mag-feedback'); if(fb){ fb.textContent = ''; }
  }

  static _renderQuestion(app, g){
    const q = document.getElementById('mag-question');
    if(!q) return;
    const useDotLeft = g.mode === 'dot' || (g.mode === 'mixed' && Math.random() < .5);
    const useDotRight = g.mode === 'dot' || (g.mode === 'mixed' && !useDotLeft);
    const renderSide = (n, isDot, side) => isDot
      ? `<button onclick="App._magAnswer('${side}')" style="background:transparent;border:2px solid var(--alan);border-radius:var(--r-md);padding:.6rem;min-width:0;flex:1;min-height:120px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px">
           ${'<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:var(--teal)"></span>'.repeat(n)}
         </button>`
      : `<button onclick="App._magAnswer('${side}')" style="background:transparent;border:2px solid var(--alan);border-radius:var(--r-md);padding:1rem .6rem;min-width:0;flex:1;min-height:120px;cursor:pointer;font-size:${n > 999 ? '2rem' : n > 99 ? '2.4rem' : '3rem'};font-weight:900;color:var(--text);font-feature-settings:'tnum'">${n}</button>`;
    q.innerHTML = renderSide(g.current.left, useDotLeft, 'left') +
      `<div style="font-size:var(--t-md);color:var(--muted);font-weight:800">yoksa</div>` +
      renderSide(g.current.right, useDotRight, 'right');
    // Sesli oku (ttsEnabled ise) — soru
    if(app._a11y?.prefs?.ttsEnabled){
      app._a11y.speak(useDotLeft || useDotRight ? 'Hangisi daha çok?' : `Hangisi daha büyük? ${g.current.left}, yoksa ${g.current.right}.`);
    }
  }

  static answer(app, side){
    const g = app._mag;
    if(!g || !g.current || g.bekle) return;
    g.bekle = true;
    const elapsed = Date.now() - g.startedAt;
    const isCorrect = (side === g.current.correct);
    if(isCorrect) g.correct++;
    // Hata logla
    if(app._errPatterns){
      const expected = g.current.correct === 'left' ? g.current.left : g.current.right;
      const given = side === 'left' ? g.current.left : g.current.right;
      app._errPatterns.logAnswer({
        gameId: 'magnitude', q: `${g.current.left} vs ${g.current.right}`,
        expected, given, elapsedMs: elapsed,
      });
    }
    // Subtype skoru
    if(!isCorrect && app._subtype){
      app._subtype.addScores({ number_sense: 1 }, 'magnitude_game');
    }
    const cok = Math.max(g.current.left, g.current.right);
    const metin = `${isCorrect ? 'Doğru.' : 'Birlikte bakalım.'} ${g.mode === 'symbolic' ? `Büyük olan: ${cok}.` : `Çok olan: ${cok} tane.`}`;
    document.querySelectorAll('#mag-question button').forEach(b => { b.disabled = true; });
    document.getElementById('mag-correct').textContent = g.correct;
    app._sirada(document.getElementById('mag-feedback')?.parentElement, metin, isCorrect, () => { if(app._mag === g) MagnitudeGameView.next(app); });
  }

  static finish(app){
    const g = app._mag;
    const q = document.getElementById('mag-question');
    const fb = document.getElementById('mag-feedback');
    app._kisaBitti(q, g.correct, g.total, g.correct >= 8 ? 'Yakın sayılarda da büyüğü buluyor.' : g.correct >= 5 ? 'Birbirine yakın sayılar daha zordur. Yarın bir tur daha oynayın.' : 'Önce noktalarla oynayın. Evde iki avuç mandalı da karşılaştırabilirsiniz.');
    if(fb) fb.textContent = '';
  }

  static reset(app){
    app._mag = null;
    document.querySelector('#magnitude-body .siradaki')?.remove();
    document.getElementById('mag-start-btn').style.display = 'inline-flex';
    document.getElementById('mag-reset-btn').style.display = 'none';
    document.getElementById('mag-question').innerHTML =
      '<p class="muted" style="font-size:var(--t-md)">“Başla” düğmesi oyunu açar.</p>';
    document.getElementById('mag-feedback').textContent = '';
    ['mag-turn','mag-correct'].forEach(id => {
      const el = document.getElementById(id);
      if(el) el.textContent = '0';
    });
  }
}
