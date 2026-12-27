const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
(async () => {
  const b = await chromium.launch(), hata = [], R = []; const t = (a, x) => R.push([a, !!x]);
  for(const [W, koyu, ag] of [[390, 0, 'grade_1'], [320, 1, 'grade_4'], [320, 0, 'preschool']]){
    const S = await b.newContext({ viewport:{ width:W, height:844 }, serviceWorkers:'block' }), p = await S.newPage();
    p.on('pageerror', (e) => hata.push('JS ' + e.message)); p.on('console', (m) => m.type() === 'error' && hata.push('C ' + m.text()));
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App);
    await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' });
    await p.evaluate(([ag]) => { App._parent = { name:'Ela', onboardingComplete:true, badges:[], children:[{ id:'c1', name:'Deneme', ageGroup:ag, completedActivities:[] }] }; App._childId = 'c1'; App._storage.set('parent', App._parent); }, [ag]);
    if(koyu) await p.evaluate(() => { App._a11ySet('contrast', true); App._a11ySet('dark', true); });
    const tas = () => p.evaluate(() => [...document.querySelectorAll('.view.active *, #modal *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && r.left < innerWidth; }).map((e) => e.tagName + '.' + e.className).slice(0, 4));
    const ad = (x) => `${W}${koyu ? 'k' : ''} ${x}`;
    await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(300);
    t(ad('kart'), await p.locator('[data-bugun=aksam]').count() === 1); t(ad('pano taşma ' + await tas()), !(await tas()).length);
    await p.locator('[data-bugun=aksam]').scrollIntoViewIfNeeded(); await p.screenshot({ path:`/tmp/abmato-ekran/aks-pano-${W}${koyu}.png` });
    await p.evaluate(() => App._aksamAc()); await p.waitForTimeout(300);
    t(ad('ilk düzey çocuğun'), /Deneme için/.test(await p.innerText('.aksam-soru >> nth=0'))); t(ad('yanıt kapalı'), !(await p.locator('.aksam-yanit p').first().isVisible()));
    await p.locator('.aksam-yanit summary').first().click(); t(ad('yanıt açık'), await p.locator('.aksam-yanit p').first().isVisible());
    await p.screenshot({ path:`/tmp/abmato-ekran/aks-${W}${koyu}.png`, fullPage:true });
    const n = await p.evaluate(async () => { const src = document.querySelector('script[type=module][src]').src; return (await import(src.replace('main.js', 'data/aksam-sorulari.js'))).AKSAM_SORULARI.length; });
    const gor = new Set(); let kotu = [];
    for(let i = 0; i < n; i++){ gor.add(await p.innerText('#aksam-ad')); await p.evaluate(() => document.querySelectorAll('#aksam-body details').forEach((d) => d.open = true)); const x = await tas(); if(x.length) kotu.push(x); await p.click('button:has-text("Başka öykü")'); }
    t(ad(`hepsi gezildi ${gor.size}/${n}`), gor.size === n); t(ad('taşma ' + kotu.slice(0, 2)), !kotu.length);
    await p.evaluate(() => { window.__u = ''; window.open = (u) => { window.__u = u; }; }); await p.click('button:has-text("WhatsApp")');
    t(ad('paylaş'), /aksam-sorulari%23q-/.test(await p.evaluate(() => window.__u)));
    await p.evaluate(() => App.back()); await p.waitForTimeout(200); t(ad('geri'), await p.isVisible('#dash-body'));
    // etkinlik: kolay/zor
    let et = 0; for(const id of await p.evaluate(() => App._repo.all().map((a) => a.id))){ await p.evaluate((i) => App._openActivity(i), id); if(await p.locator('.duzey p').count() !== 2 || (await tas()).length) et++; if(id === 'a05') { t(ad('kolay/zor kapalı durur'), !(await p.isVisible('.duzey'))); await p.click('.etk-ekler button:has-text("Zor ya da kolay")'); await p.locator('.duzey').scrollIntoViewIfNeeded(); await p.screenshot({ path:`/tmp/abmato-ekran/duz-${W}${koyu}.png` }); } }
    t(ad('etkinlik düzeyi ' + et), et === 0);
    await p.evaluate(() => App._shareActivityOnWhatsApp('a05')); const u = decodeURIComponent(await p.evaluate(() => window.__u)); t(ad('etkinlik paylaş'), /abmato\.com\/etkinlikler\/a05/.test(u) && /Zor geldiyse/.test(u));
    await p.evaluate(() => App._closeModal());
    // oyun sonu: üç durum
    for(const [d, m] of [['iyi', 'Bir adım ileri'], ['zor', 'Daha kolay'], ['karma', 'Takıldığın 1 soru']]){
      await p.evaluate((d) => { App._okulOyunu('MAT.2.1.2'); const o = App._oyun; o.sonuc = o.L.map((x, i) => ({ harf:x.harf, ok:d !== 'zor', ilk:d === 'iyi' || (d === 'karma' && i > 0) })); o.i = o.L.length - 1; o.bitti = true; App._oy('ileri'); }, d);
      t(ad('oyun sonu ' + d), (await p.locator('.oy-yol.on small').allInnerTexts()).join().includes(m) && (await p.locator('.oy-yol.on').count() === (m ? 1 : 0)) && (d !== 'zor' || !(await p.innerText('.oy-yollar')).includes('Bir adım ileri'))); t(ad('derine inme yalnız iyide ' + d), await p.locator('.oy-derin').count() === (d === 'iyi' ? 1 : 0)); if(d === 'zor') await p.screenshot({ path:`/tmp/abmato-ekran/yol-${W}${koyu}.png` });
    }
    t(ad('yol taşma'), !(await tas()).length);
    await p.click('.oy-yol.on, .oy-yol'); await p.waitForTimeout(150); t(ad('yola geçti'), await p.evaluate(() => App._oyun?.i === 0));
    const src = await p.evaluate(() => { App._okulOyunu('MAT.1.1.4'); const s = App._oyun; const x = s.L[0]; return x.tip; });
    await p.evaluate(() => { App._getChild().ageGroup = 'grade_3'; App._aksamAc('q-pizza'); }); await p.waitForTimeout(250);
    t(ad('4. sınıf sorusu 3. sınıfa açıkça yazılıyor'), /^4\. sınıf\s+Deneme için bir adım ilerisi/.test(await p.innerText('.aksam-soru.benim h2')));
    await p.goto('about:blank'); await p.goto(HOST + '/app/#aksam=q-ay'); await p.waitForFunction(() => document.querySelector('#aksam-ad')?.offsetParent); t(ad('adresten'), (await p.innerText('#aksam-ad')) === 'Ay Her Gece Değişir');
    await S.close();
  }
  for(const w of [390, 1280]){ const p = await b.newPage({ viewport:{ width:w, height:900 } }); p.on('pageerror', (e) => hata.push(e.message)); await p.goto(HOST + '/aksam-sorulari' + (HOST.includes('localhost') ? '.html' : '')); t('site ' + w, await p.locator('details.acc[id^="q-"]').count() === 48 && await p.locator('details.acc[open]').count() === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.screenshot({ path:`/tmp/abmato-ekran/site-aks-${w}.png` }); await p.goto(HOST + '/etkinlikler/a05' + (HOST.includes('localhost') ? '.html' : '')); { const u = await b.newPage({ viewport:{ width:w, height:900 } }); await u.goto(HOST + '/aksam-sorulari' + (HOST.includes('localhost') ? '.html' : '')); const id = await u.locator('details.acc').nth(20).getAttribute('id'); await u.goto('about:blank'); await u.goto(HOST + '/aksam-sorulari' + (HOST.includes('localhost') ? '.html' : '') + '#' + id); await u.waitForTimeout(250); t('site adresten açılır ' + w, await u.locator('details.acc[open]').count() === 1 && await u.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return document.getElementById(i).open && r.top >= 0 && r.top < innerHeight / 2; }, id)); await u.close(); } t('site etkinlik kapalı ' + w, !/Zor geldiyse:/.test(await p.innerText('main')) && await p.locator('main .steps').isVisible()); await p.locator('main summary:has-text("Zor ya da kolay geldiyse")').click(); t('site etkinlik ' + w, /Zor geldiyse:/.test(await p.innerText('main'))); await p.close(); }
  console.log('geçti', R.filter((x) => x[1]).length, 'kaldı', R.filter((x) => !x[1]).map((x) => x[0]), 'hata', hata); await b.close();
})().catch((e) => { console.log('ÇÖKTÜ', e.message.slice(0, 500)); process.exit(1); });
