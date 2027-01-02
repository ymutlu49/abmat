/* Kullanışlılık: sık yapılan işler kaç dokunuş, neresi ilk bakışta görünür? node denemeler/kullanim.cjs [adres] */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, ok) => ok ? gecti++ : kaldi.push(ad);
(async () => {
  const b = await chromium.launch();
  const ac = async (cocuk, { w = 360, h = 740, a11y } = {}) => {
    const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block', locale:'tr-TR' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => hata.push(e.message));
    await p.addInitScript(([k, a]) => { if(localStorage.getItem('matevde_v2:parent')) return; if(a) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify(a)); localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', completedActivities:[], observations:[], ...k }] })); }, [cocuk, a11y]);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(150); return p;
  };
  const gorunur = (p, s) => p.evaluate((s) => document.querySelector(s).getBoundingClientRect().bottom <= document.getElementById('bnav').getBoundingClientRect().top, s);
  const git = (p, ad) => p.click(`#bnav .nav-btn[aria-label="${ad}"]`);
  const tasma = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.view.active .page *')].filter((e) => e.checkVisibility()).every((e) => e.getBoundingClientRect().right <= innerWidth + 1));
  const SAY = { grade_1:19, grade_2:25, grade_3:33, grade_4:34 };
  await Promise.all([
    ...Object.entries(SAY).map(async ([g, n]) => { // her sınıfta konu düğmeleri bütün oyunlara ulaştırır
      const p = await ac({ ageGroup:g }), ad = (x) => `${g} ${x}`, L = [];
      await git(p, 'Oyna'); t(ad('sıradaki altı'), await p.locator('#oyna-konu .oyun-kutu').count() === 6);
      for(const k of ['Sayılar', 'İşlemler', 'Şekil ve ölçme', 'Veri']){ await p.click(`#oyna-konu .sec-dugme:has-text("${k}")`); t(ad(k + ' seçili'), await p.locator('#oyna-konu [aria-pressed=true]').innerText() === k); L.push(...await p.locator('#oyna-konu .oyun-kutu').evaluateAll((E) => E.map((e) => e.getAttribute('onclick')))); }
      t(ad(`bütün oyunlar ${L.length}`), L.length === n && new Set(L).size === n); await p.context().close();
    }),
    ...[[320, 568, { xlarge:true }], [360, 740, null], [820, 1180, { dark:true, contrast:true }]].map(async ([w, h, a11y]) => {
      const p = await ac({ ageGroup:'grade_2' }, { w, h, a11y }), ad = (x) => `${w} ${x}`;
      if(w > 320) t(ad('ödev araması ilk bakışta'), await gorunur(p, '#dash-body .ara-kutu'));
      t(ad('bugün taşma'), await tasma(p)); await p.click('#dash-body .ara-kutu'); t(ad('ödev: bir dokunuş'), await p.evaluate(() => App._activeView) === 'ara'); await git(p, 'Bugün');
      await git(p, 'Oyna'); await p.click('#oyna-konu .sec-dugme:has-text("İşlemler")'); t(ad('konu oyunun altında'), await p.locator('#oyna-konu .oyun-kutu:has-text("Çarp")').count() > 0); t(ad('oyna taşma'), await tasma(p));
      await p.locator('#oyna-konu .oyun-kutu').first().click(); await p.click('#view-oyun .nav-action-btn[aria-label="Geri"]'); await p.waitForTimeout(150); t(ad('dönünce konu yerinde'), await p.evaluate(() => App._activeView) === 'games' && await p.locator('#oyna-konu [aria-pressed=true]').innerText() === 'İşlemler');
      await p.click('[data-oyna=sayi] > summary'); await p.click('[data-oyna=sayi] .oyun-kutu:has-text("Hangisi Büyük?")'); await git(p, 'Oyna'); t(ad('açık bölüm açık kalır'), await p.locator('[data-oyna=sayi][open]').count() === 1);
      await git(p, 'Yardım'); t(ad('yardım: arama ve altı an'), await p.locator('#learn-body .ara-kutu').count() === 1 && /Ödevde[\s\S]*Ebeveyn Akademisi/.test(await p.innerText('#learn-body'))); t(ad('yardım taşma'), await tasma(p)); await p.context().close();
    }),
    (async () => { const p = await ac({ ageGroup:'grade_1' }); await p.click('.selam .baglanti'); await p.click('.modal label:has-text("2. sınıf")'); await p.click('.modal button:has-text("Kaydet")'); await p.waitForTimeout(350);
      t('sınıf Bugün’den değişir', /Deniz · 2\. sınıf/.test(await p.innerText('.selam')) && await p.evaluate(() => App._getChild().ageGroup) === 'grade_2'); await p.context().close(); })(),
    (async () => { const p = await ac({ ageGroup:'preschool', programYas:'48-60' }); await git(p, 'Oyna'); t('okul öncesinde konu düğmesi yok', await p.locator('#oyna-konu .sec-dugme').count() === 0 && await p.locator('#oyna-konu .oyun-kutu').count() === 6); await p.context().close(); })(),
    (async () => { const p = await ac({ ageGroup:'grade_2' }); await git(p, 'Oyna'); const A = await p.evaluate(() => [...document.querySelectorAll('#oyna-konu .oyun-kutu')].map((e) => [e.querySelector('strong').textContent, e.querySelector('small')?.textContent || '']));
      t('ad ile konu aynıysa bir kez yazar', A.every(([x, y]) => x.toLocaleLowerCase('tr') !== y.toLocaleLowerCase('tr'))); await p.context().close(); })(),
  ]);
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata);
})();
