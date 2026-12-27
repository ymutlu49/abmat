/* Etkinlik bitince “nasıldı?”: tek dokunuş, uygun hâl hemen ve bir dahaki açılışta görünür, zor gelen birkaç gün sonra döner. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, ok) => ok ? gecti++ : kaldi.push(ad);
(async () => {
  const b = await chromium.launch();
  const ac = async (w, h, { cocuk = {}, a11y } = {}) => {
    const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => hata.push(e.message));
    await p.addInitScript(([k, a]) => { if(localStorage.getItem('matevde_v2:parent')) return; if(a) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify(a)); localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[], ...k }] })); }, [cocuk, a11y]);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); return p;
  };
  const bitir = async (p, id) => { await p.evaluate((id) => App._openActivity(id), id); await p.click('.modal-footer .btn:last-child'); };
  const tasma = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.modal *')].every((e) => e.getBoundingClientRect().right <= innerWidth + 1));
  const duzey = (p, id) => p.evaluate(async (id) => (await import(document.querySelector('script[type=module][src]').src.replace(/js\/.*$/, 'js/data/etkinlik-duzey.js'))).ETK_DUZEY[id], id);
  const metin = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  await Promise.all([
    ...[[320, 568, { xlarge:true }], [360, 740, null], [820, 1180, { dark:true, contrast:true }]].map(async ([w, h, a11y]) => {
      const p = await ac(w, h, { a11y }), ad = (x) => w + ' ' + x, D = await duzey(p, 'a05'), M = () => p.innerText('.modal-body').then(metin);
      await p.evaluate(() => App._openActivity('a05')); t(ad('ilk açılışta not yok'), !await p.locator('.hal-not').count());
      await p.click('button:has-text("Tamamladım")'); await p.waitForSelector('.nasildi');
      t(ad('soru: ad ve üç seçenek'), /Deniz için nasıldı\?/.test(await M()) && await p.locator('.nasildi .kutu-dug, .nasildi button').count() === 3); t(ad('rozet aynı pencerede'), /Yeni rozetiniz: İlk Adım/.test(await M())); t(ad('haftaya eklendi'), /Haftanıza eklendi|hedefinize/.test(await M())); t(ad('soru taşmaz'), await tasma(p));
      await p.waitForTimeout(900); t(ad('üstüne pencere binmez'), await p.locator('.nasildi').count() === 1);
      await p.click('.nasildi button:has-text("Zor")'); t(ad('kolay hâli gösterir'), (await M()).includes(metin(D[0])) && /Bir dahaki sefere/.test(await M()));
      await p.click('.nasildi button:has-text("Tamam")'); t(ad('kapanır'), !await p.locator('.modal').count());
      await p.evaluate(() => App._openActivity('a05')); const n = await p.innerText('.hal-not'); t(ad('açılınca kolay hâli'), /Geçen sefer zordu/.test(n) && metin(n).includes(metin(D[0]))); t(ad('not taşmaz'), await tasma(p));
      await p.click('button:has-text("Yeniden yaptık")'); await p.click('.nasildi button:has-text("Kolay")'); t(ad('zor hâli gösterir'), (await M()).includes(metin(D[1]))); await p.evaluate(() => App._closeModal());
      await p.evaluate(() => App._openActivity('a05')); t(ad('açılınca zor hâli'), /Geçen sefer kolaydı/.test(await p.innerText('.hal-not')));
      await p.click('button:has-text("Yeniden yaptık")'); await p.click('.nasildi button:has-text("Tam yerinde")'); t(ad('tam yerinde: pencere kalmaz'), !await p.locator('.modal').count());
      await p.evaluate(() => App._openActivity('a05')); t(ad('tam yerinde: not kalmaz'), !await p.locator('.hal-not').count()); await p.context().close();
    }),
    (async () => { // eğilim: son beşin üçü
      const p = await ac(360, 740); const say = (k, L) => p.evaluate(([k, L]) => { for(const id of L){ App._complete(id); App._nasildiYanit(id, k); App._closeModal(); } }, [k, L]);
      await say('hard', ['a05', 'a06']); await p.evaluate(() => App._openActivity('a12')); t('iki zor yetmez', !await p.locator('.hal-not').count());
      await say('hard', ['a08']); await p.evaluate(() => App._openActivity('a12')); t('üç zor: kolayından', /Kolayından başlayın/.test(await p.innerText('.hal-not')));
      await say('easy', ['a09', 'a10', 'a14']); await p.evaluate(() => App._openActivity('a12')); t('üç kolay: zoru', /Biraz daha zoru/.test(await p.innerText('.hal-not'))); await p.context().close();
    })(),
    (async () => { // yanıtsız kapatan aileye seyrek sorulur
      const p = await ac(360, 740), G = []; for(const id of ['a05', 'a06', 'a08', 'a09', 'a10', 'a14', 'a12']){ await bitir(p, id); await p.waitForTimeout(450); G.push(await p.locator('.nasildi').count()); await p.evaluate(() => App._closeModal()); }
      t('üç kez, sonra seyrek: ' + G, G.join('') === '1110010'); await p.context().close();
    })(),
    (async () => { // zor gelen üç gün sonra döner
      const p = await ac(360, 740); const kur = (gun, zor) => p.evaluate(([gun, zor]) => { App._closeModal(); const f = {}; f.a05 = { difficulty:'hard', date:new Date(Date.now() - gun * 864e5).toISOString(), zor }; App._adaptEng._s.set('activity_feedback', f); App._getChild().completedActivities = ['a05', 'a06', 'a08']; App._storage.remove('bugun'); App.show('dashboard'); App._renderDash(); return App._storage.get('bugun').c.e; }, [gun, zor]);
      t('ertesi gün dönmez', await kur(1, 1) !== 'a05'); t('dört gün sonra döner', await kur(4, 1) === 'a05' && /kolay hâliyle/.test(await p.innerText('.bugun'))); t('taşmaz', await tasma(p));
      t('ikinci zordan sonra dönmez', await kur(4, 2) !== 'a05'); t('bir ay sonra dönmez', await kur(30, 1) !== 'a05'); await p.context().close();
    })(),
    (async () => { // başka çocuğa karışmaz; adsız çocuk
      const p = await ac(360, 740, { cocuk:{ name:'Çocuğum' } }); await bitir(p, 'a05'); t('adsız çocuk', /Çocuğunuz için nasıldı/.test(await p.innerText('.nasildi'))); await p.click('.nasildi button:has-text("Zor")'); await p.evaluate(() => { App._closeModal(); App._parent.children.push({ id:'d', name:'Can', ageGroup:'grade_2', completedActivities:[], badges:[] }); App._setActiveChild('d'); App._openActivity('a05'); }); t('kardeşe geçmez', !await p.locator('.hal-not').count()); await p.context().close();
    })(),
  ]);
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata);
})();
