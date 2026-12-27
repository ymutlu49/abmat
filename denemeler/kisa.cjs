/* Kısa oyunlar (Kaç Nokta, Hangisi Büyük, Bir Bakışta Kaç, Hafıza Blokları) ve Kitaplar: baştan sona oynanır, bitişte yargı yok */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const YARGI = /undefined|\bNaN\b|%|pratik gerek|harika|süper|mükemmel|hızlı|sayı hissi|"|—/i;
(async () => {
  const b = await chromium.launch();
  await Promise.all([['preschool', 340], ['grade_1', 390], ['grade_3', 820]].map(async ([y, w]) => {
    const p = await (await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' })).newPage(), ad = (x) => `${y} ${x}`; p.on('pageerror', (e) => hata.push(e.message));
    await p.addInitScript((y) => localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Zerrin', ageGroup:y, completedActivities:[], observations:[] }] })), y);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView === 'dashboard');
    const sirada = () => p.locator('.view.active .siradaki button'), metin = () => p.innerText('.view.active .siradaki p');
    const dogrular = async (sec) => { for(const d of [true, false]) await sec(d); };
    // Kaç Nokta: ilk turun yarısı doğru, yarısı yanlış
    await p.evaluate(() => { App.show('games'); App._oyunAc('subitizing'); }); await p.locator('#sub-start-btn').click(); let once = 0;
    for(let i = 0; i < 8; i++){
      const n = await p.evaluate(() => App._sub.current), say = await p.locator('#sub-dots-container [style*="border-radius:50%"]').count();
      t(ad(`nokta ${n}/${say}`), n === say && n !== once && n <= (y === 'preschool' ? 5 : 9)); once = n;
      const s = await p.$$eval('#sub-options button', (l) => l.map((x) => +x.innerText)); t(ad('nokta seçenek ' + s), new Set(s).size === 4 && s.includes(n));
      const dogru = i % 2 === 0; await p.evaluate((v) => App._subAnswer(v), dogru ? n : s.find((x) => x !== n)); await p.waitForTimeout(i ? 20 : 1300);
      const m = await metin(); t(ad(`nokta ileti: ${m}`), dogru ? m.startsWith('Doğru: ' + n) : m === `Birlikte sayalım: ${n} nokta.`);
      t(ad('nokta bekler'), await p.evaluate(() => App._sub.current) === n); await sirada().click();
    }
    let x = await p.innerText('#sub-dots-container'); t(ad('nokta bitiş ' + x), x.includes('Doğru: 4 / 8') && !YARGI.test(x)); await p.locator('#sub-reset-btn').click(); t(ad('nokta baştan'), await p.isVisible('#sub-start-btn') && await p.locator('#sub-dots-container #sub-message').count() === 1 && await p.locator('#sub-options button').count() === 0);
    // Hangisi Büyük
    for(const kip of ['symbolic', 'dot']){ await p.evaluate((k) => { App._openMagnitude(); App._magReset(); App._magSetMode(k); }, kip); await p.locator('#mag-start-btn').click();
      for(let i = 0; i < 10; i++){ const [l, r, c] = await p.evaluate(() => [App._mag.current.left, App._mag.current.right, App._mag.current.correct]); t(ad(`büyük ${l},${r}`), l !== r && c === (l > r ? 'left' : 'right')); await p.locator('#mag-question button').nth((c === 'left') === (i < 9) ? 0 : 1).click(); const m = await metin(); t(ad('büyük ' + m), m.includes(kip === 'dot' ? `Çok olan: ${Math.max(l, r)} tane.` : `Büyük olan: ${Math.max(l, r)}.`) && Math.max(l, r) <= (kip === 'dot' ? 20 : { preschool:10, grade_1:20, grade_3:1000 }[y])); await sirada().click(); }
      x = await p.innerText('#mag-question'); t(ad('büyük bitiş ' + x), x.includes('Doğru: 9 / 10') && !YARGI.test(x)); }
    // Bir Bakışta Kaç
    for(const kip of ['dice', 'frame', 'finger', 'domino', 'mix']){ await p.evaluate((k) => { App._openStructSub(); App._ssubReset(); App._ssubMode(k); }, kip); await p.locator('#ssub-start').click(); const N = await p.evaluate(() => App._ssub.total);
      for(let i = 0; i < N; i++){ await p.waitForFunction(() => App._ssub.current && !App._ssub.bekle); const { n, mode:c } = await p.evaluate(() => App._ssub.current);
        if(y === 'preschool') t(ad(`küçük sayı ${c} ${n}`), n <= (c === 'domino' ? 6 : 5)); // karışıkta da sorunun kendi türüne bakılır
        const cizili = await p.evaluate((c) => { const K = document.getElementById('ssub-canvas'), say = (f) => [...K.querySelectorAll('div')].filter(f).length; return c === 'finger' ? say((d) => d.style.height === '50px') : c === 'frame' ? null : say((d) => /50%/.test(d.style.borderRadius) && /translate/.test(d.style.transform)); }, c); if(cizili !== null) t(ad(`${c} çizim ${cizili}/${n}`), cizili === n);
        await p.evaluate((n) => App._ssubAnswer(n), i < 2 ? n : n + 1); await sirada().click(); }
      x = await p.innerText('#ssub-canvas'); t(ad(`${kip} bitiş ${x}`), x.includes(`Doğru: 2 / ${N}`) && !YARGI.test(x)); }
    t(ad('taşma'), await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    // Hafıza Blokları ekranı
    await p.evaluate(() => App._openCorsi?.()); x = await p.innerText('.view.active'); t(ad('blok ' + (x.match(YARGI) || '')), !/"|—|%/.test(x));
    // Kitaplar
    await p.evaluate(() => App.show('books')); x = await p.innerText('#books-body'); t(ad('kitap'), x.includes('Zerrin ile okuyun') && x.includes('Sizin için') && x.indexOf('Zerrin ile okuyun') < x.indexOf('Sizin için') && !/undefined|"|—/.test(x));
    const say = () => p.locator('#books-body .kitap').count(), az = await say(); await p.locator('#books-body button', { hasText:'Öbür yaşların' }).click(); t(ad(`hepsi ${az}→${await say()}`), await say() === 16 && az < 16); t(ad('başa döner'), await p.evaluate(() => document.getElementById('books-body').scrollTop) === 0); await p.locator('#books-body button', { hasText:'Yalnız yaşına' }).click(); t(ad('geri'), await say() === az);
    await p.waitForTimeout(400); await p.screenshot({ path:`/tmp/abmato-ekran/kitap-${y}.png` });
  }));
  console.log(`geçti ${gecti} kaldı`, kaldi.slice(0, 12), 'hata', hata.slice(0, 5)); await b.close(); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
