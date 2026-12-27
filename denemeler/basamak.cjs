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
    await p.goto(HOST + '/app/#basamak'); await p.waitForFunction(() => window.App); await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' }); await p.waitForSelector('#basamak-body [data-konu]');
    const tas = () => p.evaluate(() => [...document.querySelectorAll('.view.active *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && r.left < innerWidth; }).map((e) => e.tagName + '.' + e.className).slice(0, 3));
    t(ad('20 konu'), await p.locator('#basamak-body [data-konu]').count() === 20); t(ad('liste taşma ' + await tas()), !(await tas()).length);
    if(ag) t(ad('sınıfın konuları önce'), new RegExp(ag === 'preschool' ? '^Okul öncesi' : `^${ag.slice(-1)}\\. sınıf`).test(await p.innerText('#basamak-body h2 >> nth=0')));
    await p.screenshot({ path:`/tmp/abmato-ekran/bsm-liste-${W}${koyu}${ag}.png` });
    // Bütün konular açılır, hiçbir satır boş değil
    const kotu = [];
    for(const k of await p.$$eval('#basamak-body [data-konu]', (L) => L.map((x) => x.dataset.konu))){
      await p.evaluate((k) => App._basamakAc(k), k); await p.waitForSelector('#bsm-ne'); if((await p.innerText('#bsm-ne')).length < 8 || await p.locator('.bsm-s').first().isVisible()) kotu.push(k + ' soru'); await p.click('#basamak-body .bolum summary'); await p.waitForSelector('.bsm-s');
      const x = await p.$$eval('.bsm-s > span', (L) => L.map((e) => e.textContent.trim())); if(x.length < 6 || x.some((y) => y.length < 8 || /undefined|null/.test(y)) || (await tas()).length) kotu.push(k);
    }
    t(ad('konular ' + kotu), !kotu.length);
    // Tek tek sorma: her konuda, çocuğun rahat yaptığı son basamak ne olursa olsun, doğru yanıtlar o basamağa götürür
    const ara = await p.evaluate(async () => { const K = [], bekle = () => new Promise((r) => setTimeout(r)), kay = App._parent; let enCok = 0;
      for(const k of ['count', 'add', 'frac', 'mang', 'sub']){ await App._basamakAc(k); await bekle(); const son = document.querySelectorAll('.bsm-s').length - 1;
        for(let n = 0; n <= son; n++){ App._basamakDegistir(); await bekle(); let q = 0; while(document.getElementById('bsm-ne') && q < 30){ const i = App._basamakAra.i; App._basamakYanit(i <= n); q++; await bekle(); }
          const c = App._getChild(), D = c ? c.basamak : App._basamakSecim; if(D[k] !== n) K.push(`${k} ${n} → ${D[k]}`); enCok = Math.max(enCok, q); } }
      if(kay){ App._parent = kay; App._storage.set('parent', kay); } else App._basamakSecim = {}; return { K, enCok }; });
    t(ad('sorularla doğru basamak ' + ara.K.slice(0, 3)), !ara.K.length); t(ad(`en çok ${ara.enCok} soru`), ara.enCok <= 6);
    await p.evaluate(() => App._basamakAc('add')); await p.waitForSelector('#bsm-ne'); t(ad('tek soru, iki düğme'), /rahat yapıyor mu\?$/.test(await p.innerText('#bsm-soru')) && await p.locator('#basamak-body .oy-iki button').count() === 2); await p.click('#basamak-body .bolum summary'); await p.waitForSelector('.bsm-s'); await p.screenshot({ path:`/tmp/abmato-ekran/bsm-sec-${W}${koyu}${ag}.png` });
    await p.click('.bsm-s[data-n="5"]'); await p.waitForSelector('.bsm-hedef');
    t(ad('sıradaki 6'), (await p.innerText('.bsm-hedef b')) === '6'); t(ad('üç iş'), await p.locator('.bsm-is').count() === 3); t(ad('ilki açık'), await p.locator('.bsm-is[open]').count() === 1);
    t(ad('odak başlıkta'), await p.evaluate(() => document.activeElement?.id === 'bsm-soru')); t(ad('sonuç taşma ' + await tas()), !(await tas()).length);
    await p.screenshot({ path:`/tmp/abmato-ekran/bsm-is-${W}${koyu}${ag}.png`, fullPage:true });
    await p.click('text=Artık rahat yapıyor'); await p.waitForFunction(() => document.querySelector('.bsm-hedef b')?.textContent === '7'); t(ad('ileri'), /Güzel/.test(await p.innerText('.bsm-soz')));
    await p.click('text=Zor geldi'); await p.waitForFunction(() => document.querySelector('.bsm-hedef b')?.textContent === '6'); t(ad('geri sözü yargısız'), /Bir basamak geri geldik/.test(await p.innerText('.bsm-soz')));
    if(ag){
      t(ad('kayıt'), (await p.evaluate(() => JSON.parse(localStorage.getItem('matevde_v2:parent')).children[0].basamak.add)) === 5);
      await p.evaluate(() => App.show('progress')); await p.waitForTimeout(250); t(ad('gelişimde'), /5\. basamak/.test(await p.innerText('#prog-body [data-konu=add]')));
      await p.click('#prog-body [data-konu=add]'); await p.waitForSelector('.bsm-hedef'); t(ad('gelişimden geri'), (await p.innerText('.bsm-hedef b')) === '6');
      if(ag !== 'preschool') t(ad('okul oyunu'), await p.locator('#basamak-body .oyun-kutu').count() >= 1);
      // Okuldaki karşılığı: kod satırda görünmez; dokununca konunun kartı açılır, programın sözleri orada okunur
      const pr = p.locator('.bsm-prog'); t(ad('okuldaki karşılığı'), await pr.count() === 1 && /Okuldaki karşılığı/.test(await pr.innerText()) && !/MAT\./.test(await pr.innerText()));
      await pr.click(); await p.waitForSelector('.yol-konu'); await p.click('.yol-konu .prog-bag-ac summary'); t(ad('programın sözleri'), /MAT\.1\.2\.1[\s\S]+b\) /.test(await p.innerText('.yol-konu .prog-bag-ac'))); await p.waitForTimeout(150);
      t(ad('konu kartı taşma'), await p.evaluate(() => { const m = document.querySelector('.yol-konu'); return m.scrollWidth <= m.clientWidth + 1; })); await p.evaluate(() => App._closeModal()); await p.waitForTimeout(350);
    }
    if(ag){ await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(250); const s = p.locator('[data-bugun=basamak]'); t(ad('bugünde kaldığı konu'), await s.count() === 1 && /Toplama ve çıkarma|Ekleme, eksiltme/.test(await s.innerText())); if(ag === 'grade_2') await p.screenshot({ path:'/tmp/abmato-ekran/bsm-bugun.png' }); await s.click(); await p.waitForSelector('.bsm-hedef'); t(ad('bugünden basamağa'), (await p.innerText('.bsm-hedef b')) === '6'); }
    await p.click('text=Değiştir'); await p.waitForSelector('.bsm-s'); t(ad('değiştir seçili gösterir'), await p.locator('.bsm-s[aria-pressed=true][data-n="5"]').count() === 1);
    await p.click('.bsm-s[data-n="12"]'); await p.waitForSelector('text=Bu konunun son basamağı'); t(ad('son basamak'), !(await p.locator('.bsm-is').count())); if(ag){ await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(200); t(ad('biten konu bugünde yok'), !(await p.locator('[data-bugun=basamak]').count())); await p.evaluate(() => App._basamakAc('add')); await p.waitForSelector('text=Bu konunun son basamağı'); }
    await p.click('text=Değiştir'); await p.click('.bsm-s[data-n="0"]'); await p.waitForSelector('.bsm-hedef'); await p.click('text=Zor geldi'); await p.waitForTimeout(150); t(ad('ilk basamakta geri yok'), (await p.innerText('.bsm-hedef b')) === '1' && /acelesi yok/.test(await p.innerText('.bsm-soz')));
    await p.click('text=← Öteki konular'); await p.waitForTimeout(150); t(ad('listeye dönüş'), await p.locator('#basamak-body [data-konu]').count() === 20);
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
