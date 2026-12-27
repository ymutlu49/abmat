const { chromium } = require('playwright'), fs = require('fs');
const HOST = process.argv[2] || 'http://localhost:8123', U = (u) => HOST + u + (HOST.includes('localhost') ? '.html' : ''), D = HOST.includes('localhost') ? '/tmp/abmato-ekran/' : 'canli//tmp/abmato-ekran/';
(async () => {
  const b = await chromium.launch(), hata = [], R = []; const t = (a, x) => R.push([a, !!x]);
  for(const [W, koyu, ag] of [[390, 0, 'grade_2'], [320, 1, 'preschool']]){
    const S = await b.newContext({ viewport:{ width:W, height:844 }, serviceWorkers:'block', acceptDownloads:true, timezoneId:'Europe/Istanbul' }), p = await S.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', (e) => hata.push('JS ' + e.message)); p.on('console', (m) => m.type() === 'error' && hata.push('C ' + m.text()));
    const ad = (x) => `${W} ${x}`, tas = () => p.evaluate(() => [...document.querySelectorAll('.view.active *, #modal *, .modal *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && r.left < innerWidth && !e.closest('.secenek'); }).map((e) => e.className || e.tagName).slice(0, 4));
    await p.goto(HOST + '/app/#aksam'); await p.waitForFunction(() => window.App); await p.waitForTimeout(500);
    t(ad('kayıtsız akşam'), await p.isVisible('#aksam-ad')); await p.click('#view-aksam .nav-action-btn'); await p.waitForTimeout(200); t(ad('kayıtsız geri'), await p.isVisible('#view-splash'));
    await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' });
    await p.evaluate(([ag]) => { App._parent = { name:'ilknur', onboardingComplete:true, parentingStyle:'mixed', badges:[], children:[{ id:'c1', name:'Deniz', ageGroup:ag, programYas:'60-72', completedActivities:[] }] }; App._childId = 'c1'; App._storage.set('parent', App._parent); }, [ag]);
    if(koyu) await p.evaluate(() => { App._a11ySet('contrast', true); App._a11ySet('dark', true); });
    await p.evaluate(() => App.show('progress')); await p.click('.ritim-ek'); await p.waitForTimeout(200);
    await p.screenshot({ path:`${D}takvim-${W}.png` }); t(ad('takvim taşma ' + await tas()), !(await tas()).length);
    await p.evaluate(() => document.querySelectorAll('[name="takvim-gun"]').forEach((e) => e.checked = false)); await p.click('button:has-text("Takvime ekle")'); t(ad('gün uyarısı'), /En az bir gün/.test(await p.innerText('#takvim-uyari')));
    await p.click('.takvim-gun label:nth-child(3)'); await p.click('.takvim-gun label:nth-child(6)'); await p.fill('#takvim-saat', '20:05');
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('button:has-text("Takvime ekle")')]); const ics = fs.readFileSync(await d.path(), 'utf8'); fs.writeFileSync('takvim.ics', ics);
    t(ad('ics kural'), /RRULE:FREQ=WEEKLY;BYDAY=WE,SA;COUNT=24/.test(ics) && /DTSTART:\d{8}T200500/.test(ics)); t(ad('ics satır'), ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75)); t(ad('ics ad yok'), !/ilknur|Deniz/.test(ics));
    t(ad('kartta görünüyor'), /Çar, Cmt · 20:05/.test(await p.innerText('.ritim-ek')));
    await p.evaluate(() => { window.open = (u) => { window.__u = u; }; }); await p.click('.ritim-ek'); await p.click('button:has-text("Google Takvim")'); t(ad('google'), /calendar\.google\.com.*recur=RRULE/.test(await p.evaluate(() => window.__u)));
    for(const [v, id] of [['planner', 'activities'], ['games', 'learn'], ['profile', 'dashboard'], ['a11y', 'dashboard'], ['strategies', 'learn'], ['aksam', 'dashboard']]){ await p.evaluate((v) => App.show(v), v); const s = await p.evaluate(() => [...document.querySelectorAll('.nav-btn.active')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.trim())[0]); t(ad(v + ' menü ' + s), !!s); t(ad(v + ' taşma ' + await tas()), !(await tas()).length); }
    await p.evaluate(() => App.show('profile')); await p.screenshot({ path:`${D}prof-${W}.png` }); t(ad('çıkış yok'), !(await p.locator('#prof-body button:has-text("Çıkış")').count())); t(ad('İ harfi'), (await p.innerText('.prof-ust>span')) === 'İ');
    await p.evaluate(() => App.show('notifications')); await p.screenshot({ path:`${D}bild-${W}.png` }); await p.click('#notif-body .satir:has-text("Akşam sorusu")'); await p.waitForTimeout(150); t(ad('bildirim açar'), await p.isVisible('#aksam-ad'));
    await p.evaluate(() => App.show('activities')); await p.screenshot({ path:`${D}etk-${W}.png` });
    if(ag === 'grade_2'){ await p.evaluate(() => App.show('mtext')); const Q = new Set(); for(let i = 0; i < 60; i++){ Q.add(await p.innerText('#mt-random-q')); await p.click('button:has-text("Başka soru")'); } t(ad('sınıfı aşan soru yok ' + Q.size), Q.size > 1 && ![...Q].some((q) => /60 km/.test(q))); console.log([...Q].join(' / ')); }
    await S.close();
  }
  const S = await b.newContext({ permissions:HOST.startsWith('https') || 1 ? ['clipboard-read', 'clipboard-write'] : [] });
  for(const w of [390, 1280]) for(const u of ['ogretmenler', 'ogretmenler/2-sinif', 'ogretmenler/okul-oncesi', 'ogretmenler/aile-atolyesi', 'ogretmenler/konu-sirasi']){ const p = await S.newPage(); await p.setViewportSize({ width:w, height:900 }); p.on('pageerror', (e) => hata.push(e.message)); await p.goto(U('/' + u)); if(u === 'ogretmenler' && w === 390) t('öğretmen sayfası kapalı durur', await p.locator('main details[open]').count() === 0 && await p.locator('main .kutucuk').count() === 5); await p.evaluate(() => document.querySelectorAll('main details').forEach((d) => { d.open = true; })); t(`${u} ${w}`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.screenshot({ path:`${D}ogr-${u.replace('/', '_')}-${w}.png`, fullPage:true });
    if(u.includes('konu')){ t(`${u} bölümler ${w}`, await p.locator('.sira li').count() >= 10 && await p.locator('.sira-tur > div').count() >= 12); await p.close(); continue; }
    const k = p.locator('[data-kopyala]:visible').first(); await k.click(); await p.waitForTimeout(100); t(`${u} kopya ${w}`, /Kopyalandı/.test(await k.innerText()) && (await p.evaluate(() => navigator.clipboard.readText())).length > 40); if(w === 390 && u.includes('2-')) console.log(await p.evaluate(() => navigator.clipboard.readText())); await p.close(); }
  { const p = await b.newPage({ viewport:{ width:1000, height:700 } }); await p.goto(U('/ogretmenler')); t('menü 1000', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.screenshot({ path:`${D}ogr-1000.png` }); }
  console.log('geçti', R.filter((x) => x[1]).length, 'kaldı', R.filter((x) => !x[1]).map((x) => x[0]), 'hata', hata); await b.close();
})().catch((e) => { console.log('ÇÖKTÜ', e.message.slice(0, 600)); process.exit(1); });
