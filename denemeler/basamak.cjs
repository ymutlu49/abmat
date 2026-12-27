/* “Çocuğum hangi basamakta?”: konu seçimi, işaretleme, sıradaki basamak, geri adım, kayıt, çevrimdışı, taşma */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
(async () => {
  const b = await chromium.launch(), hata = [], R = []; const t = (a, x) => R.push([a, !!x]);
  for(const [W, koyu, ag, iri] of [[390, 0, 'grade_2', 0], [320, 1, 'preschool', 1], [320, 0, 'grade_4', 1], [390, 0, '', 0]]){
    const S = await b.newContext({ viewport:{ width:W, height:844 }, serviceWorkers:'block' }), p = await S.newPage(), dis = [];
    p.on('pageerror', (e) => hata.push('JS ' + e.message)); p.on('console', (m) => m.type() === 'error' && hata.push('C ' + m.text()));
    p.on('request', (r) => { if(!r.url().startsWith(HOST) && !/^(data|blob):/.test(r.url())) dis.push(r.url()); });
    const ad = (x) => `${W}${koyu ? 'k' : ''}${ag || ' kayıtsız'} ${x}`;
    if(ag) await S.addInitScript(([ag, koyu, iri]) => { if(!localStorage.getItem('matevde_v2:parent')) localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:ag, completedActivities:[], observations:[] }] })); localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify({ contrast:!!koyu, dark:!!koyu, xlarge:!!iri })); }, [ag, koyu, iri]);
    await p.goto(HOST + '/app/#basamak'); await p.waitForFunction(() => window.App); await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' }); await p.waitForSelector('#basamak-body .satir');
    const tas = () => p.evaluate(() => [...document.querySelectorAll('.view.active *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && r.left < innerWidth; }).map((e) => e.tagName + '.' + e.className).slice(0, 3));
    t(ad('20 konu'), await p.locator('#basamak-body .satir').count() === 20); t(ad('liste taşma ' + await tas()), !(await tas()).length);
    if(ag) t(ad('sınıfın konuları önce'), new RegExp(ag === 'preschool' ? 'Okul öncesinde geçen' : `${ag.slice(-1)}. sınıfta geçen`).test(await p.innerText('#basamak-body h2 >> nth=0')));
    await p.screenshot({ path:`/tmp/abmato-ekran/bsm-liste-${W}${koyu}${ag}.png` });
    // Bütün konular açılır, hiçbir satır boş değil
    const kotu = [];
    for(const k of await p.$$eval('#basamak-body .satir', (L) => L.map((x) => x.dataset.konu))){
      await p.evaluate((k) => App._basamakAc(k), k); await p.waitForSelector('.bsm-s');
      const x = await p.$$eval('.bsm-s > span', (L) => L.map((e) => e.textContent.trim())); if(x.length < 6 || x.some((y) => y.length < 8 || /undefined|null/.test(y)) || (await tas()).length) kotu.push(k);
    }
    t(ad('konular ' + kotu), !kotu.length);
    await p.evaluate(() => App._basamakAc('add')); await p.waitForSelector('.bsm-s'); await p.screenshot({ path:`/tmp/abmato-ekran/bsm-sec-${W}${koyu}${ag}.png` });
    await p.click('.bsm-s[data-n="5"]'); await p.waitForSelector('.bsm-hedef');
    t(ad('sıradaki 6'), (await p.innerText('.bsm-hedef b')) === '6'); t(ad('üç iş'), await p.locator('.bsm-is').count() === 3); t(ad('ilki açık'), await p.locator('.bsm-is[open]').count() === 1);
    t(ad('odak başlıkta'), await p.evaluate(() => document.activeElement?.id === 'bsm-soru')); t(ad('sonuç taşma ' + await tas()), !(await tas()).length);
    await p.screenshot({ path:`/tmp/abmato-ekran/bsm-is-${W}${koyu}${ag}.png`, fullPage:true });
    await p.click('text=Artık rahat yapıyor'); await p.waitForFunction(() => document.querySelector('.bsm-hedef b')?.textContent === '7'); t(ad('ileri'), /Güzel/.test(await p.innerText('.bsm-soz')));
    await p.click('text=Zor geldi'); await p.waitForFunction(() => document.querySelector('.bsm-hedef b')?.textContent === '6'); t(ad('geri sözü yargısız'), /Bir basamak geri geldik/.test(await p.innerText('.bsm-soz')));
    if(ag){
      t(ad('kayıt'), (await p.evaluate(() => JSON.parse(localStorage.getItem('matevde_v2:parent')).children[0].basamak.add)) === 5);
      await p.evaluate(() => App.show('progress')); await p.waitForTimeout(250); t(ad('gelişimde'), /5\. basamağı rahat yapıyor/.test(await p.innerText('#prog-body [data-konu=add]')));
      await p.click('#prog-body [data-konu=add]'); await p.waitForSelector('.bsm-hedef'); t(ad('gelişimden geri'), (await p.innerText('.bsm-hedef b')) === '6');
      if(ag !== 'preschool') t(ad('okul oyunu'), await p.locator('#basamak-body .satir:not(.bsm-prog)').count() >= 1);
      // Okuldaki karşılığı: basamağın öğrenme çıktısı yazar, dokununca konunun kartı açılır ve programın sözleri okunur
      const pr = p.locator('.bsm-prog'); t(ad('okuldaki karşılığı'), await pr.count() === 1 && /Maarif Modeli[\s\S]+MAT\.1\.2\.1, süreç bileşeni b/.test(await pr.innerText()));
      await pr.click(); await p.waitForSelector('.yol-konu'); await p.click('.yol-konu .prog-bag-ac summary'); t(ad('programın sözleri'), /MAT\.1\.2\.1[\s\S]+b\) /.test(await p.innerText('.yol-konu .prog-bag-ac'))); await p.waitForTimeout(150);
      t(ad('konu kartı taşma'), await p.evaluate(() => { const m = document.querySelector('.yol-konu'); return m.scrollWidth <= m.clientWidth + 1; })); await p.evaluate(() => App._closeModal()); await p.waitForTimeout(350);
    }
    if(ag){ await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(250); const s = p.locator('[data-bugun=basamak]'); t(ad('bugünde kaldığı konu'), await s.count() === 1 && /Toplama ve çıkarma/.test(await s.innerText())); if(ag === 'grade_2') await p.screenshot({ path:'/tmp/abmato-ekran/bsm-bugun.png' }); await s.click(); await p.waitForSelector('.bsm-hedef'); t(ad('bugünden basamağa'), (await p.innerText('.bsm-hedef b')) === '6'); }
    await p.click('text=Değiştir'); await p.waitForSelector('.bsm-s'); t(ad('değiştir seçili gösterir'), await p.locator('.bsm-s[aria-pressed=true][data-n="5"]').count() === 1);
    await p.click('.bsm-s[data-n="12"]'); await p.waitForSelector('text=Bu konunun son basamağı'); t(ad('son basamak'), !(await p.locator('.bsm-is').count())); if(ag){ await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(200); t(ad('biten konu bugünde yok'), !(await p.locator('[data-bugun=basamak]').count())); await p.evaluate(() => App._basamakAc('add')); await p.waitForSelector('text=Bu konunun son basamağı'); }
    await p.click('text=Değiştir'); await p.click('.bsm-s[data-n="0"]'); await p.waitForSelector('.bsm-hedef'); await p.click('text=Zor geldi'); await p.waitForTimeout(150); t(ad('ilk basamakta geri yok'), (await p.innerText('.bsm-hedef b')) === '1' && /acelesi yok/.test(await p.innerText('.bsm-soz')));
    await p.click('text=← Öteki konular'); await p.waitForTimeout(150); t(ad('listeye dönüş'), await p.locator('#basamak-body .satir').count() === 20);
    t(ad('dış istek ' + dis.slice(0, 2)), !dis.length); await S.close();
  }
  // Oyunda zorlanınca basamak yolu çıkar, kolay geçince çıkmaz
  { const S = await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:'block' }), p = await S.newPage(); p.on('pageerror', (e) => hata.push('JS ' + e.message));
    await S.addInitScript(() => localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[] }] })));
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App);
    for(const ok of [false, true]){
      await p.evaluate(() => App._okulOyunu('MAT.2.2.1')); await p.waitForTimeout(300);
      await p.evaluate((ok) => { const o = App._oyun; o.sonuc = o.L.map((s) => ({ harf:s.harf || 'a', ok, ilk:ok })); o.i = o.L.length; App.show('oyun'); }, ok); await p.waitForTimeout(300);
      const n = await p.locator('.oy-son [data-konu]').count(); t(`oyun sonu ${ok ? 'kolayken yok' : 'zorken var'} (${n})`, ok ? n === 0 : n === 1);
    }
    await S.close(); }
  // Uygulama açıkken gelen bağlantı (takvim, karekod, site): doğru ekran açılır, uygulamadan çıkılmaz, geri tuşu ana ekrana döner
  for(const kayit of [true, false]){ const S = await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:'block' }), p = await S.newPage(); p.on('pageerror', (e) => hata.push('JS ' + e.message));
    if(kayit) await S.addInitScript(() => localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[] }] })));
    await p.goto(HOST + '/gizlilik'); await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App); await p.waitForTimeout(500);
    const ilk = await p.evaluate(() => App._activeView), ac = () => p.evaluate(() => [location.pathname, location.hash, window.App?._activeView, !!document.querySelector('.modal-overlay')].join(' '));
    for(const [h, v] of [['#basamak=add', 'basamak'], ['#rehber', 'rehber'], ['#masa', 'masa'], ['#an=meal', 'an'], ['#yok-boyle', '']]){
      await p.evaluate((h) => { const a = document.createElement('a'); a.href = h; document.body.append(a); a.click(); a.remove(); }, h); await p.waitForTimeout(350);
      const x = await ac(); t(`açıkken ${kayit} ${h}: ${x}`, x.startsWith('/app/  ' + v));
    }
    await p.evaluate(() => App.show(App._parent ? 'dashboard' : 'splash')); await p.waitForTimeout(200);
    await p.evaluate(() => { location.hash = '#basamak=add'; }); await p.waitForTimeout(400); await p.goBack().catch(() => {}); await p.waitForTimeout(400);
    const y = await ac(); t(`geri tuşu ${kayit} (${ilk}): ${y}`, y.startsWith('/app/ ') && !/ basamak /.test(y)); await S.close(); }
  // Çevrimdışı: bir kez açılan uygulama, basamakları internetsiz de gösterir
  { const S = await b.newContext({ viewport:{ width:390, height:844 } }), p = await S.newPage(); p.on('pageerror', (e) => hata.push('JS ' + e.message));
    await p.goto(HOST + '/app/'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => { for(const k of await caches.keys()){ const L = await (await caches.open(k)).keys(); if(L.some((r) => /home-trajectory/.test(r.url))) return true; } return false; }, null, { timeout:15000 }).catch(() => {});
    await p.waitForTimeout(500); await S.setOffline(true); await p.goto(HOST + '/app/#basamak=frac').catch(() => {}); await p.reload().catch(() => {}); await p.waitForTimeout(1200);
    await p.evaluate(() => window.App && App._basamakAc('frac')); await p.waitForTimeout(700); t('çevrimdışı açılıyor', await p.locator('.bsm-s').count() === 12); await S.close(); }
  const k = R.filter((x) => !x[1]); console.log('geçti', R.length - k.length, 'kaldı', k.map((x) => x[0]), 'hata', [...new Set(hata)].slice(0, 5)); await b.close();
})();
