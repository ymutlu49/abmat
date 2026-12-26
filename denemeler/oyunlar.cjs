// Her oyunu baştan sona oynar. argv: genişlik, koyu(0/1), yanlış(0/1), ekran(0/1), süzgeç
const { chromium } = require('playwright');
const [W=390, KOYU=0, YANLIS=0, EKRAN=0, RE='.'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), S = await b.newContext({ viewport:{ width:+W, height:844 }, serviceWorkers:'block' });
  const p = await S.newPage(); const hata = [];
  p.on('pageerror', (e) => hata.push('JS ' + e.message)); p.on('console', (m) => m.type() === 'error' && hata.push('C ' + m.text()));
  await p.goto('http://localhost:8123/app/'); await p.waitForFunction(() => window.App);
  await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' }); await p.evaluate((k) => { App._parent = { onboardingComplete:true, children:[{ id:'c1', name:'Deneme', ageGroup:'grade_2', completedActivities:[] }] }; App._childId = 'c1'; if(+k) document.body.classList.add('a11y-contrast','a11y-dark'); }, KOYU);
  const K = await p.evaluate(async () => { const { OYUN } = await import(document.querySelector('script[type=module][src]').src.replace('main.js', 'data/oyunlar.js')); return Object.entries(OYUN).flatMap(([k, o]) => o.yas ? Object.keys(o.yas).map((y) => [k, y]) : [[k]]); });
  let tur = 0; const tip = {};
  for(const [kod, yas] of K.filter((x) => new RegExp(RE).test(x.join('@')))){
    await p.evaluate(([k, y]) => App._okulOyunu(k, y), [kod, yas]);
    for(let g = 0; g < 40; g++){
      const d = await p.evaluate(() => { const o = App._oyun; if(!o) return null; if(o.i >= o.L.length) return { son:1 }; return { t:o.L[o.i], s:o.s, i:o.i }; });
      if(!d || d.son) break;
      const { t } = d; tur++; tip[t.tip] = (tip[t.tip] || 0) + 1;
      const c = (s) => p.click(`#oyun-body ${s}`, { timeout:4000 });
      const tas = await p.evaluate(() => { const W = innerWidth, k = []; document.querySelectorAll('#oyun-body *').forEach((e) => { const r = e.getBoundingClientRect(); if(r.width && r.right > W + 1 && !e.closest('.oy-gorsel')) k.push(e.tagName + '.' + (e.className.baseVal ?? e.className)); }); const g = document.querySelector('.oy-gorsel'); if(g && g.scrollWidth > g.clientWidth + 1) k.push('gorsel ' + g.scrollWidth + '>' + g.clientWidth); document.querySelectorAll('#oyun-body button').forEach((e) => { if(e.scrollWidth > e.clientWidth + 2) k.push('btn ' + e.textContent.slice(0, 20)); }); return [...new Set(k)].slice(0, 3); });
      if(tas.length) hata.push(`${kod} ${yas || ''} ${t.harf} taşma ${tas}`);
      if(+EKRAN) await p.screenshot({ path:`${__dirname}/oy/${kod}_${yas || ''}_${d.i}_${t.harf}.png` });
      try {
        if(+YANLIS && t.tip !== 'yap'){
          // iki yanlış → doğrusu gösterilmeli
          for(let k = 0; k < 9 && !(await p.$('.oy-devam')); k++){
            if(t.tip === 'sec') await c(`.oy-sec button:not(:disabled):not([data-i="${t.dogru}"])`);
            else if(t.tip === 'cok'){ const y = t.secenek.findIndex((_, i) => !t.dogru.includes(i)); await p.evaluate(([y, d]) => { if(!App._oyun.s.sec.length) App._oy('cok', y >= 0 ? y : d); }, [y, t.dogru[0]]); await c('.oy-kontrol'); }
            else if(t.tip === 'sira'){ await p.evaluate(() => { const s = App._oyun.s; s.d = App._oyun.L[App._oyun.i].ogeler.map((_, i) => i).reverse(); App._oy('kontrol'); }); }
            else if(t.tip === 'esle'){ await c('[data-l]:not(:disabled)'); await c('[data-r]:not([data-r="0"]):not(:disabled)'); }
            else if(t.tip === 'ayir'){ await p.evaluate(() => { const s = App._oyun.s, t = App._oyun.L[App._oyun.i]; App._oy('ayir', (t.oge[s.i][1] + 1) % t.kutu.length); }); }
            else if(t.tip === 'dog'){ await p.evaluate(() => { const t = App._oyun.L[App._oyun.i]; App._oy('dog', t.hedef - t.min > t.max - t.hedef ? t.min : t.max); }); await c('.oy-kontrol'); }
            else if(t.tip === 'sayi'){ await c('.oy-tus [data-i="9"]'); await c('.oy-tus [data-i="9"]'); await c('.oy-tus [data-i="9"]'); await c('.oy-tus [data-i="9"]'); await c('.oy-tus [data-i="9"]'); await c('.tamam'); }
            else if(t.tip === 'boya'){ await p.evaluate(() => { const t = App._oyun.L[App._oyun.i]; if(!App._oyun.s.sec.length) [...Array(t.w * t.h).keys()].filter((i) => !t.on.includes(i) && !(t.hedef || []).includes(i)).slice(0, t.say === 1 ? 2 : 1).forEach((i) => App._oy('boya', i)); }); await c('.oy-kontrol'); }
            else if(t.tip === 'tahmin'){ await p.evaluate(() => { const o = App._oyun; if(!o.s.asama){ App._oy('tahmin', 1); document.querySelector('.oy-kontrol').click(); } else App._oy('kiyas', 'cok'); }); }
            else break;
          }
        }
        if(t.tip === 'yol' || !(await p.$('.oy-devam'))) {
          if(t.tip === 'sec') await c(`[data-i="${t.dogru}"]`);
          else if(t.tip === 'cok'){ for(const i of t.dogru) await c(`[data-i="${i}"]`); await c('.oy-kontrol'); }
          else if(t.tip === 'sira'){ for(let i = 0; i < t.ogeler.length; i++) await c(`.oy-karolar [data-i="${i}"]`); await c('.oy-kontrol'); }
          else if(t.tip === 'esle'){ for(let i = 0; i < t.cift.length; i++){ await c(`[data-l="${i}"]`); await c(`[data-r="${i}"]`); } }
          else if(t.tip === 'ayir'){ for(const x of t.oge) await c(`[data-i="${x[1]}"]`); }
          else if(t.tip === 'dog'){ await p.evaluate((v) => { const e = document.querySelector('.oy-kaydir'); e.value = v; e.dispatchEvent(new Event('input')); }, t.hedef); await c('.oy-kontrol'); }
          else if(t.tip === 'sayi'){ for(const k of String(t.cevap)) await c(`.oy-tus [data-i="${k}"]`); await c('.tamam'); }
          else if(t.tip === 'boya'){ const L = t.say ? [...Array(t.say).keys()] : t.hedef; for(const i of L) await c(`[data-i="${i}"]`); await c('.oy-kontrol'); }
          else if(t.tip === 'tahmin'){ await p.evaluate(() => { const e = document.querySelector('.oy-kaydir'); e.value = 3; e.dispatchEvent(new Event('input')); }); await c('.oy-kontrol'); await c(`[data-i="${3 < t.cevap ? 'az' : 3 > t.cevap ? 'cok' : 'tam'}"]`); }
          else if(t.tip === 'yap') await c('.oy-iki .btn-primary');
          else if(t.tip === 'yol'){
            const e = new Set(t.engel.map((i) => `${i % t.w},${Math.floor(i / t.w)}`)), q = [[t.bas, '']], g = new Set([String(t.bas)]); let yol;
            while(q.length){ const [[x, y], iz] = q.shift(); if(x === t.hedef[0] && y === t.hedef[1]){ yol = iz; break; } for(const [k, dx, dy] of [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]]){ const n = [x + dx, y + dy]; if(n[0] < 0 || n[1] < 0 || n[0] >= t.w || n[1] >= t.h || e.has(String(n)) || g.has(String(n))) continue; g.add(String(n)); q.push([n, iz + k]); } }
            for(const k of yol) await c(`.oy-oklar .${k}`);
          }
        }
        const m = await p.evaluate(() => document.querySelector('.oy-geri')?.className + '|' + document.querySelector('.oy-geri')?.textContent);
        const bek = +YANLIS && !['yap', 'yol'].includes(t.tip) ? 'goster' : 'iyi';
        if(!m.includes(bek)) hata.push(`${kod} ${yas || ''} ${t.harf} ${t.tip}: ${bek} beklendi → ${m.slice(0, 90)}`);
        if(+EKRAN === 2) await p.screenshot({ path:`${__dirname}/oy/${kod}_${yas || ''}_${d.i}_${t.harf}_z.png` });
        await c('.oy-devam');
      } catch(e) { hata.push(`${kod} ${yas || ''} ${t.harf} ${t.tip}: ${e.message.split('\n')[0]}`); break; }
    }
    if(!(await p.$('.oy-son'))) hata.push(`${kod} ${yas || ''}: bitiş yok`);
  }
  const say = await p.evaluate(() => Object.keys(App._getChild()?.ciktiOyun || {}).length);
  console.log(`${W}px koyu:${KOYU} yanlış:${YANLIS} → ${tur} tur, kayıt ${say}`, JSON.stringify(tip));
  console.log(hata.length ? [...new Set(hata)].slice(0, 30).join('\n') : '✓ hata yok');
  await b.close();
})();
