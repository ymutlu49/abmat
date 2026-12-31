/* Öğretmene kısa özet: veli seçer, görür, kendisi gönderir. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, ok) => ok ? gecti++ : kaldi.push(ad);
const gun = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const D = (...s) => ({ n:s.length, b:{ a:[1, 1] }, s:s.map(([a, b, g]) => [a, b, gun(g)]), son:gun(s.at(-1)[2]), t:1 });
const OYUN = { 'MAT.2.1.1':D([6, 6, 5], [6, 6, 2]), 'MAT.2.2.1':D([1, 6, 4], [1, 6, 1]), 'MAT.2.1.2':D([4, 6, 1]) };
(async () => {
  const b = await chromium.launch();
  const ac = async (cocuk, { w = 360, h = 740, a11y, paylas = true, kardes } = {}) => {
    const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => hata.push(e.message)); p.dis = []; p.on('request', (r) => { if(!r.url().startsWith(HOST) && !/^(data|blob):|cloudflareinsights/.test(r.url())) p.dis.push(r.url()); });
    await p.addInitScript(([k, a, s, kr]) => {
      Object.defineProperty(navigator, 'share', { configurable:true, value:s ? async (d) => { window.__s = d; } : undefined }); Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{ writeText:async (x) => { window.__k = x; } } }); window.open = (u) => { window.__acilan = u; };
      if(localStorage.getItem('matevde_v2:parent')) return; if(a) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify(a));
      const cocuk = (id, x) => ({ id, name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[], ...x });
      localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[cocuk('c', k), ...(kr ? [cocuk('d', kr)] : [])] }));
    }, [cocuk, a11y, paylas, kardes]);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); await p.evaluate(() => App.show('progress')); return p;
  };
  const yazi = (p) => p.evaluate(() => document.getElementById('ozet-yazi').textContent);
  const tasma = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.view.active .navbar *, .modal *')].filter((e) => e.checkVisibility()).every((e) => e.getBoundingClientRect().right <= innerWidth + 1));
  const DOLU = { completedActivities:['a05', 'a06', 'a08', 'a09'], ciktiOyun:OYUN };
  await Promise.all([
    ...[[320, 568, { xlarge:true }], [360, 740, null], [820, 1180, { dark:true, contrast:true }]].map(async ([w, h, a11y]) => {
      const p = await ac(DOLU, { w, h, a11y }), ad = (x) => w + ' ' + x; await p.evaluate(() => { App._teacherSvc.addNote('Toplarken baştan sayıyor'); App._adaptEng.recordFeedback('a08', 'hard'); });
      await p.click('#view-progress .navbar button:has-text("Öğretmene yaz")'); await p.waitForTimeout(350); const y = await yazi(p);
      t(ad('konular'), /Deniz ile evde/.test(y) && /Rahat yaptıkları:\n• 100’e kadar sayılar\n/.test(y) && /Biraz zorlandıkları:\n• Toplama ve çıkarma problemleri\n/.test(y) && /Üzerinde çalıştıklarımız:\n• Onluk ve birlik\n/.test(y));
      t(ad('son üç etkinlik, yanıtıyla'), (y.split('Evde denediklerimiz:\n')[1] || '').split('\n\n')[0].split('\n').length === 3 && /\(zor geldi\)/.test(y)); t(ad('ölçme değildir'), /ölçme sonucu değildir/.test(y)); t(ad('not seçili gelmez'), !/baştan sayıyor/.test(y) && await p.locator('.ozet-satir:has-text("baştan sayıyor") input:not(:checked)').count() === 1);
      t(ad('taşmaz'), await tasma(p)); t(ad('dokunma yeri'), await p.evaluate(() => [...document.querySelectorAll('.ozet-satir')].every((e) => e.getBoundingClientRect().height >= 44)));
      await p.click('.ozet-satir:has-text("Toplama ve çıkarma")'); await p.click('.ozet-satir:has-text("Adı yazsın")'); await p.click('.ozet-satir:has-text("baştan sayıyor")'); await p.click('.ozet summary'); const z = await yazi(p);
      t(ad('çıkarılan gitmez'), !/zorlandıkları|Toplama ve çıkarma/.test(z) && !/Deniz/.test(z) && /çocuğumla evde/.test(z) && /baştan sayıyor/.test(z)); t(ad('açık yazı taşmaz'), await tasma(p));
      t(ad('dokunmadan gönderilmez'), !await p.evaluate(() => window.__s || window.__k || window.__acilan)); await p.click('[data-ozet-is]:has-text("Gönder")'); t(ad('görünen yazı gider'), await p.evaluate(() => window.__s?.text) === z && await p.evaluate(() => Object.keys(window.__s).join()) === 'text'); t(ad('dış istek yok'), !p.dis.length && !await p.evaluate(() => window.__acilan)); await p.context().close();
    }),
    (async () => { const p = await ac(DOLU, { paylas:false }); await p.evaluate(() => App._ozetAc()); t('paylaşım yoksa yalnız Kopyala', await p.locator('[data-ozet-is]').count() === 1); await p.click('[data-ozet-is]'); t('kopyalanır', await p.evaluate(() => window.__k) === await yazi(p));
      await p.evaluate(() => { document.querySelectorAll('.ozet input:checked').forEach((x) => x.click()); }); t('hepsi kapalı: düğme kapalı', await p.locator('[data-ozet-is]:disabled').count() === 1 && /Bir satır seçin/.test(await yazi(p))); await p.context().close(); })(),
    (async () => { const p = await ac({}); await p.click('#view-progress .navbar button:has-text("Öğretmene yaz")'); t('boş: pencere açılmaz', !await p.locator('.ozet').count()); await p.context().close(); })(),
    (async () => { const p = await ac({ ciktiOyun:{ 'MAT.2.1.2':OYUN['MAT.2.1.2'] } }); await p.evaluate(() => App._ozetAc()); t('tek oyun yeter', /Onluk ve birlik/.test(await yazi(p)));
      await p.evaluate(() => { App._closeModal(); const c = App._getChild(); c.ciktiOyun = {}; c.baslangic = { tarih:'2026-12-27', alan:{} }; App._ozetAc(); }); t('başlangıç oyunu yeter', /Başlangıç oyunu/.test(await yazi(p))); await p.context().close(); })(),
    (async () => { const p = await ac({ name:'Çocuğum', ciktiOyun:OYUN }); await p.evaluate(() => App._ozetAc()); t('adsız çocuk', /çocuğumla evde/.test(await yazi(p)) && !await p.locator('.ozet-satir:has-text("Adı yazsın")').count()); await p.context().close(); })(),
    (async () => { // notlar kardeşe geçmez; eski ortak notlar yerinde durur
      const p = await ac(DOLU, { kardes:{ name:'Can', ciktiOyun:OYUN } }); await p.evaluate(() => { App._storage.set('teacher_msgs', [{ id:'e', text:'Eski not', date:new Date().toISOString() }]); App._teacherSvc.addNote('Deniz notu'); App.show('teacher'); });
      t('eski not durur', /Eski not/.test(await p.innerText('#teacher-notes')) && /Deniz notu/.test(await p.innerText('#teacher-notes'))); await p.click('button:has-text("Özet gönder")'); t('öğretmen ekranından notlar seçili', /Deniz notu/.test(await yazi(p)));
      await p.evaluate(() => { App._closeModal(); App._setActiveChild('d'); App.show('teacher'); App._ozetAc(true); }); const y = await yazi(p); t('kardeşin özeti kendisinin', /Can ile/.test(y) && !/Deniz|Eski not/.test(y)); await p.context().close();
    })(),
    (async () => { // site, uygulamanın yaptığını doğru anlatır
      const p = await ac(DOLU); await p.evaluate(() => App._ozetAc()); const once = await yazi(p); await p.click('.ozet-satir:has-text("Adı yazsın")'); t('işaret kalkınca ad gitmez', /Deniz/.test(once) && !/Deniz/.test(await yazi(p)));
      await p.goto(HOST + '/gizlilik'); const g = await p.innerText('main'); t('gizlilik sayfası adı söyler', /adı yalnız “Öğretmene yaz” metninde/.test(g) && !/çocuğun adı yoktur/.test(g));
      await p.goto(HOST + '/ogretmenler#ozet'); await p.waitForTimeout(300); t('öğretmen sayfasında özet açık', await p.locator('#ozet[open]').count() === 1);
      await p.goto(HOST + '/'); t('ana sayfada iki ekran', await p.evaluate(() => { const L = [...document.querySelectorAll('.hero-ekran img')]; return L.length === 2 && L.every((x) => x.complete && x.naturalWidth); }));
      await p.goto(HOST + '/malzemeler'); t('malzeme sayfası telefonda kısa', await p.evaluate(() => document.documentElement.scrollHeight) < 7000); t('llms doldu', !/\{\{/.test(await (await p.request.get(HOST + '/llms.txt')).text())); await p.context().close();
    })(),
    (async () => { const X = '<img src=x onerror="window.__x=1">', p = await ac({ ...DOLU, name:X }); await p.evaluate((x) => { App._teacherSvc.addNote(x); App._ozetAc(true); }, X); await p.click('.ozet summary'); t('kaçışlı', !await p.evaluate(() => window.__x) && !await p.locator('.ozet img').count()); await p.context().close(); })(),
  ]);
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata);
})();
