/* Kâğıtta oynama: Sayı Yolu’nun kâğıttaki hâli, telefon oyunundan kâğıda geçiş, kâğıt oyunları listesi, malzeme sayfası. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123', U = HOST.includes('localhost') ? '.html' : '';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const veli = (g) => ({ id:'p', name:'', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:g, programYas:g === 'preschool' ? '48-60' : undefined, completedActivities:[], observations:[] }] });
(async () => {
  const { KAGIT_OYUN:K, kagitListesi, KAGIT_YOL, kagitYolAdimlari } = await import('../js/data/kagit-oyun.js'), { MALZEME:M } = await import('../js/data/malzeme.js'), { OYUN } = await import('../js/data/oyunlar.js');
  const P = Object.values(K).flatMap((x) => x.prog), A = [...Object.values(K).flatMap((x) => [...x.adim, x.dikkat || '']), ...Object.keys(KAGIT_YOL).flatMap(kagitYolAdimlari)];
  t('her konu bir kez', new Set(P).size === P.length); t('konular var', P.every((k) => OYUN[k])); t('malzemeler var', Object.values(K).every((x) => M[x.mlz] && x.adim.length === 4));
  const uzun = A.flatMap((a) => a.split(/[.?!:]/)).filter((c) => c.trim().split(/\s+/).length > 12); t('kısa cümle ' + uzun, !uzun.length);
  t('kazananlı söz yok', !A.some((a) => /kazan|yarış|süre tut|çabuk/i.test(a))); t('her sınıfta oyun', ['oo', 1, 2, 3, 4].every((y) => kagitListesi(y).length >= 5));
  const b = await chromium.launch();
  const ac = async (w, g, pr = {}) => { const c = await b.newContext({ viewport:{ width:w, height:740 }, serviceWorkers:'block', timezoneId:'Europe/Istanbul' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => hata.push(e.message));
    if(g) await p.addInitScript(([v, pr]) => { if(!sessionStorage.k){ sessionStorage.k = 1; localStorage.setItem('matevde_v2:parent', JSON.stringify(v)); localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify(pr)); } }, [veli(g), pr]);
    await p.goto(HOST + '/app/'); await p.waitForFunction((v) => window.App?._activeView === v, g ? 'dashboard' : 'splash'); return p; };
  const tas = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.view.active *, .modal *')].some((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }));
  await Promise.all([
    ...[['preschool', 320, {}], ['grade_1', 320, { xlarge:true }], ['grade_2', 390, { contrast:true, dark:true }], ['grade_3', 390, {}], ['grade_4', 360, {}]].map(async ([g, w, pr]) => {
      const p = await ac(w, g, pr), ad = (x) => `${g} ${x}`;
      await p.evaluate(() => App.show('sayiyolu')); t(ad('iki yer eşit'), await p.evaluate(() => { const [a, b] = document.querySelectorAll('.sy-yer .btn'), r = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.abs(r.width - q.width) < 1 && Math.abs(r.height - q.height) < 1 && a.className === b.className; }));
      for(const y of ['10', '20', '100', 'kesir']){ await p.evaluate((y) => { App._syBirak(); App._syYol(y); }, y); await p.click('.sy-yer .btn:has-text("Kâğıtta")'); t(ad(y + ' adımlar'), await p.locator('.kg-adim li').count() === 7); t(ad(y + ' taşma'), !(await tas(p))); }
      t(ad('hazır tahta'), /yol-tahtasi\.pdf$/.test(await p.getAttribute('.mlz-satir a', 'href')));
      await p.click('button:has-text("Oynadık")'); t(ad('bitiş sorusu'), /Nereden anladın/.test(await p.innerText('.sy-son'))); t(ad('bugüne işlendi'), await p.evaluate(() => App._storage.get('bugun').c.yap.includes('oyun')));
      await p.click('.sy-son button:has-text("Oyunlara dön")'); await p.click('[data-oyna=ekransiz] > summary'); await p.click('button:has-text("Kâğıt oyunları")'); const say = await p.locator('[data-kagit]').count(); t(ad('liste ' + say), say === kagitListesi(g === 'preschool' ? 'oo' : +g.at(-1)).length); t(ad('liste taşma'), !(await tas(p)));
      for(let i = 0; i < say; i++){ await p.locator('[data-kagit]').nth(i).click(); const m = await p.innerText('.modal'); t(ad(i + ' metin'), !/undefined|NaN|null/.test(m) && /Yazıcı (ya da zar )?yoksa/.test(m)); t(ad(i + ' taşma'), !(await tas(p))); await p.click('.modal button:has-text("Başka oyun")'); }
      await p.locator('[data-kagit]').first().click(); await p.click('.modal button:has-text("Oynadık")'); await p.evaluate(() => { App._closeModal(); App.show('dashboard'); }); t(ad('bugün kartında'), /tamam/.test(await p.getAttribute('[data-bugun=oyun]', 'class')));
      // Telefon oyunundan kâğıda
      const kod = { grade_1:'MAT.1.2.3', grade_2:'MAT.2.2.4', grade_3:'MAT.3.2.8', grade_4:'MAT.4.1.7' }[g];
      await p.evaluate(([k, y]) => App._okulOyunu(k, y), kod ? [kod] : ['MAB.4', '48-60']); await p.click('.oy-kagit'); t(ad('oyundan açıldı'), await p.locator('.kg-adim li').count() === 4); await p.click('button:has-text("Telefonda sürdürelim")'); t(ad('oyuna döndü'), await p.isVisible('#oy-soru'));
      await p.click('.oy-kagit'); await p.click('.modal button:has-text("Oynadık")'); t(ad('oyundan çıkıldı'), await p.evaluate(() => App._activeView !== 'oyun' && !App._oyun));
      if(g === 'grade_2'){ await p.evaluate(() => { App._okulOyunu('MAT.2.2.4'); App._oyun.i = 1; App._oy('gec'); }); t('ikinci soruda çıkmaz', !(await p.locator('.oy-kagit').count())); await p.evaluate(() => App._okulOyunu('MAT.2.1.10')); t('kâğıdı olmayan oyunda çıkmaz', !(await p.locator('.oy-kagit').count())); await p.evaluate(() => { App._kidsMode.isOn = () => true; App._okulOyunu('MAT.2.2.4'); }); t('çocuk modunda çıkmaz', !(await p.locator('.oy-kagit').count())); }
      await p.context().close();
    }),
    (async () => { const p = await ac(360); await p.evaluate(() => App.show('sayiyolu')); await p.click('.sy-yer .btn:has-text("Kâğıtta")'); await p.click('button:has-text("Oynadık")'); t('kayıtsız kâğıt', /Elinize sağlık/.test(await p.innerText('.sy-son'))); await p.evaluate(() => App._okulOyunu('MAT.1.2.3')); await p.click('.oy-kagit'); await p.click('.modal button:has-text("Oynadık")'); t('kayıtsız oyun', true); await p.context().close(); })(),
    ...[320, 1100].map(async (w) => { const p = await (await b.newContext({ viewport:{ width:w, height:800 } })).newPage(); await p.goto(HOST + '/malzemeler' + U); t(w + ' oyunlar sayfada', await p.locator('.mlz h3:has-text("İki kişilik oyun")').count() === Object.keys(K).length); t(w + ' güvenlik notu açıkta', await p.locator('p:has-text("üç yaşından küçük")').first().isVisible()); await p.evaluate(() => document.querySelectorAll('.mlz details').forEach((d) => { d.open = true; })); t(w + ' site taşma', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      t(w + ' tahta indirilir', (await p.request.get(HOST + '/malzemeler/yol-tahtasi.pdf')).ok()); await p.context().close(); }),
  ]);
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
