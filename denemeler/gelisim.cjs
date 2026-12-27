/* Gelişim ekranı: neyi rahat yapıyor, neyde zorlandı, şimdi ne yapalım? */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, ok) => ok ? gecti++ : kaldi.push(ad);
const gun = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const D = (...s) => ({ n:s.length, b:{ a:[1, 1] }, s:s.map(([a, b, g]) => [a, b, gun(g)]), son:gun(s.at(-1)[2]), t:1 });
const RAHAT = (g) => D([6, 6, g + 4], [6, 6, g + 2], [6, 6, g]), ZOR = (g) => D([1, 6, g + 2], [1, 6, g]), SURER = (g) => D([4, 6, g + 1], [4, 6, g]);
(async () => {
  const b = await chromium.launch();
  const ac = async (cocuk, fb = {}, { w = 360, h = 740, a11y, once = 1 } = {}) => {
    const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => hata.push(e.message));
    await p.addInitScript(([k, a]) => { if(localStorage.getItem('matevde_v2:parent')) return; if(a) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify(a)); localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[], ...k }] })); }, [cocuk, a11y]);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView);
    await p.evaluate(([fb, once]) => { const f = {}; Object.entries(fb).forEach(([id, d], i) => { f[id] = { difficulty:d, date:new Date(Date.now() - once * 864e5 + i * 1000).toISOString(), zor:d === 'hard' ? 1 : 0 }; }); App._adaptEng._s.set('activity_feedback', f); App.show('progress'); }, [fb, once]); await p.waitForTimeout(350); return p;
  };
  const obek = (p, h) => p.locator(`.gel-obek[data-hal=${h}] button`).allInnerTexts().then((L) => L.map((x) => x.replace(/\s+/g, ' ').trim()));
  const tasma = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#prog-body *')].filter((e) => e.checkVisibility()).every((e) => e.getBoundingClientRect().right <= innerWidth + 1));
  const DOLU = { completedActivities:['a05', 'a06', 'a08'], ciktiOyun:{ 'MAT.2.1.1':RAHAT(5), 'MAT.2.1.3':RAHAT(1), 'MAT.2.1.4':RAHAT(9), 'MAT.2.2.1':ZOR(1), 'MAT.2.1.2':SURER(0) } };
  await Promise.all([
    ...[[320, 568, { xlarge:true }], [360, 740, null], [820, 1180, { dark:true, contrast:true }]].map(async ([w, h, a11y]) => {
      const p = await ac(DOLU, { a05:'easy', a08:'hard' }, { w, h, a11y }), ad = (x) => w + ' ' + x;
      t(ad('rahat: en yeni ikisi'), (await obek(p, 'rahat')).join('|') === 'Sayıları sıralama|100’e kadar sayılar'); const z = await obek(p, 'zor'); t(ad('zor: konu, sonra etkinlik'), z.length === 2 && z[0] === 'Toplama ve çıkarma problemleri' && /Zor dediniz$/.test(z[1])); t(ad('süren'), (await obek(p, 'surer')).join() === 'Onluk ve birlik');
      t(ad('taşmaz'), await tasma(p)); t(ad('dokunma yeri'), await p.evaluate(() => [...document.querySelectorAll('.gel-ozet button')].every((e) => e.getBoundingClientRect().height >= 44)));
      if(w > 320) t(ad('şimdi ilk bakışta'), await p.evaluate(() => { const n = document.getElementById('bnav'); return document.querySelector('.gel-simdi button').getBoundingClientRect().bottom <= (n.checkVisibility() && n.getBoundingClientRect().top > 100 ? n.getBoundingClientRect().top : innerHeight); }));
      t(ad('geçmiş kapalı'), await p.locator('#prog-body details[data-gecmis]').count() === 2 && !await p.locator('#prog-body details[open]').count());
      await p.click('[data-gecmis=etkinlik] summary'); const e = await p.innerText('[data-gecmis=etkinlik]'); t(ad('yanıt etkinlikte'), /😊 Kolay/.test(e) && /😅 Zor/.test(e)); t(ad('açık bölüm taşmaz'), await tasma(p));
      await p.click('.gel-obek[data-hal=zor] button'); t(ad('konu aynı adla açılır'), /Toplama ve çıkarma problemleri[\s\S]*Biraz zorladı/.test(await p.innerText('.yol-konu')) && await p.locator('.yol-konu .prog-etk').count() > 0); await p.evaluate(() => App._closeModal());
      await p.click('.gel-simdi button'); t(ad('şimdi: evde etkinlik'), await p.locator('.modal button:has-text("Tamamladım"), .modal button:has-text("Yeniden yaptık")').count() === 1); await p.context().close();
    }),
    (async () => { const p = await ac({}); const m = await p.innerText('#prog-body'); t('boş: davet', /İlk etkinliğiniz sizi bekliyor/.test(m) && !await p.locator('.gel-ozet, #prog-body details').count()); await p.click('.gel-ilk'); t('boş: etkinliklere gider', await p.evaluate(() => App._activeView) === 'activities'); await p.context().close(); })(),
    (async () => { const p = await ac({ completedActivities:['a05', 'a08'] }, { a05:'easy', a08:'hard' }, { once:4 }); t('yalnız etkinlik: kolay ve zor', (await obek(p, 'rahat')).length === 1 && (await obek(p, 'zor')).length === 1); t('yalnız etkinlik: liste açık', await p.locator('[data-gecmis=etkinlik][open]').count() === 1); await p.click('.gel-simdi button'); t('zor etkinlik kolay hâliyle açılır', /Geçen sefer zordu/.test(await p.innerText('.hal-not'))); await p.context().close(); })(),
    (async () => { // zor gelen aynı gün yeniden önerilmez; önce başlangıç oyunu, o da oynandıysa yeni bir etkinlik
      const p = await ac({ completedActivities:['a08'], name:'Çocuğum' }, { a08:'hard' }); t('ertesi gün: başlangıç oyunu', /Nereden başlayalım/.test(await p.innerText('.gel-simdi'))); t('adsız çocuk', /Birlikte: 1 etkinlik/.test(await p.innerText('#prog-body')));
      await p.evaluate(() => { App._getChild().baslangic = { tarih:new Date().toISOString().slice(0, 10), alan:{} }; App.show('progress'); }); t('başlangıç oyunu sayılır', /1 etkinlik, 1 oyun/.test(await p.innerText('#prog-body'))); await p.click('.gel-simdi button'); t('yeni bir etkinlik açılır', await p.locator('.modal button:has-text("Tamamladım")').count() === 1); await p.context().close();
    })(),
    (async () => { const p = await ac({ completedActivities:['a05'] }); t('yanıtsız: öbek yok', !await p.locator('.gel-obek').count() && /1 etkinlik/.test(await p.innerText('#prog-body'))); await p.context().close(); })(),
    (async () => { const p = await ac({ ageGroup:'preschool', programYas:'48-60', ciktiOyun:{ 'MAB.1@48-60':RAHAT(0) } }); t('okul öncesi adı', (await obek(p, 'rahat')).join() === 'Sayma'); await p.click('.gel-obek button'); t('okul öncesi konusu', await p.locator('.yol-konu').count() === 1); await p.context().close(); })(),
    (async () => { // her konunun kısa adı var; yazılar kısa
      const p = await ac({}); const x = await p.evaluate(async () => { const kok = document.querySelector('script[type=module][src]').src.replace(/js\/.*$/, ''), { KONU_ADI:K } = await import(kok + 'js/data/konu-adi.js'), { OYUN } = await import(kok + 'js/data/oyunlar.js'); return { eksik:Object.keys(OYUN).filter((k) => !K[k]), fazla:Object.keys(K).filter((k) => !OYUN[k]), uzun:Object.values(K).filter((s) => s.split(' ').length > 5) }; }); t('kısa adlar ' + JSON.stringify(x), !x.eksik.length && !x.fazla.length && !x.uzun.length); await p.context().close();
    })(),
    (async () => { const X = '<img src=x onerror="window.__k=1">', p = await ac({ ...DOLU, name:X }); t('ad kaçışlı', !await p.evaluate(() => window.__k) && !await p.locator('#prog-body img').count()); await p.context().close(); })(),
  ]);
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata);
})();
