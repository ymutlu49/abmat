/* Etkinlik süzgeçleri: süre, malzeme, kardeşlerle, arama, birini seç; uygulama ve site. */
const { chromium } = require('playwright'); const HOST = process.argv[2] || 'http://localhost:8123', E = '/tmp/abmato-ekran/suz-';
(async () => {
  const { ACTIVITIES:A } = await import('../js/data/activities.js'), { malzemeDuzeyi, ararBulur } = await import('../js/core/etkinlik-suz.js');
  const b = await chromium.launch(), R = [], hata = [], t = (ad, x) => R.push([ad, !!x]);
  // Veri: “malzemesiz” denen etkinlikte zorunlu malzeme olmamalı
  t('malzemesiz listesi temiz', A.filter((a) => malzemeDuzeyi(a) === 0).every((a) => a.materials.every((m) => /gerekmez|eller|hiçbir|açık alan|kapı|merdiven|opsiyonel|isterseniz|varsa/i.test(m))));
  t('şapkasız arama', A.filter((a) => ararBulur(a, 'KAGIT makas')).length >= 5 && !A.some((a) => ararBulur(a, 'zzz')));
  for(const [W, koyu, iki] of [[390, 0, 1], [320, 1, 0]]){
    const S = await b.newContext({ viewport:{ width:W, height:844 }, serviceWorkers:'block' }), p = await S.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', (e) => hata.push('JS ' + e.message)); p.on('console', (m) => m.type() === 'error' && hata.push('C ' + m.text()));
    const ad = (x) => `${W} ${x}`, tas = () => p.evaluate(() => [...document.querySelectorAll('.view.active *, #modal *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('#act-kat, #sr-only, [role=tablist]'); }).map((e) => e.className || e.tagName).slice(0, 4));
    const sayi = () => p.evaluate(() => +document.querySelector('.etk-sayi p').textContent.match(/\d+/)[0]), hizli = (x) => p.click(`.hizli .sec-dugme:has-text("${x}")`);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App);
    await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' });
    await p.evaluate((iki) => { App._parent = { name:'Deneme', onboardingComplete:true, parentingStyle:'mixed', badges:[], children:[{ id:'c1', name:'Deniz', ageGroup:'grade_3', completedActivities:[], badges:[] }, ...(iki ? [{ id:'c2', name:'Ada', ageGroup:'grade_1', completedActivities:[], badges:[] }] : [])] }; App._childId = 'c1'; App._storage.set('parent', App._parent); App.show('dashboard'); }, iki);
    if(koyu) await p.evaluate(() => { App._a11ySet('contrast', true); App._a11ySet('dark', true); });
    const G3 = A.filter((a) => a.ageGroups.includes('grade_3'));
    await p.click('.cip-sira .sec-dugme:has-text("10 dakikam var")'); t(ad('ana sayfadan 10 dk'), await sayi() === G3.filter((a) => a.dur <= 10).length);
    t(ad('basılı görünür'), await p.getAttribute('.hizli .sec-dugme:has-text("10 dakika")', 'aria-pressed') === 'true');
    await hizli('Malzemesiz'); const n = await sayi(); t(ad('iki süzgeç birlikte'), n === G3.filter((a) => a.dur <= 10 && malzemeDuzeyi(a) === 0).length && n > 3);
    t(ad('odak düğmede kalır'), await p.evaluate(() => document.activeElement.textContent.includes('Malzemesiz')));
    await p.screenshot({ path:`${E}hizli-${W}.png` }); t(ad('taşma ' + await tas()), !(await tas()).length);
    await hizli('Malzemesiz'); await hizli('10 dakika'); t(ad('kapanınca hepsi'), await sayi() === G3.length);
    await hizli('Kardeşlerle');
    if(iki) t(ad('tek kardeş kendiliğinden seçilir'), await p.getAttribute('.kardes .sec-dugme:has-text("Ada")', 'aria-pressed') === 'true');
    else { t(ad('yaş sorulur, liste daralmaz'), await sayi() === G3.length); await p.click('.kardes .sec-dugme:has-text("1. Sınıf")'); }
    t(ad('kardeş sayısı'), await sayi() === G3.filter((a) => a.ageGroups.includes('grade_1')).length);
    await p.screenshot({ path:`${E}kardes-${W}.png` }); t(ad('kardeş taşma ' + await tas()), !(await tas()).length);
    await p.click('#act-body .etk'); await p.waitForTimeout(150); const m = await p.innerText('.iki-cocuk');
    t(ad('küçüğe kolay, büyüğe zor'), iki ? /Ada için[\s\S]*Deniz için/.test(m) : /Kardeşi için[\s\S]*Deniz için/.test(m)); t(ad('kardeş işareti'), await p.locator('#kardes-yapti').count() === (iki ? 1 : 0));
    await p.locator('.iki-cocuk').scrollIntoViewIfNeeded(); await p.screenshot({ path:`${E}iki-${W}.png` }); t(ad('pencere taşma ' + await tas()), !(await tas()).length);
    await p.click('button:has-text("Tamamladım")'); await p.waitForTimeout(500);
    const y = await p.evaluate(() => JSON.parse(localStorage.getItem('matevde_v2:parent')).children.map((c) => c.completedActivities.length)); t(ad('kayıt ' + y), y.join() === (iki ? '1,1' : '1'));
    await p.evaluate(() => App._closeModal()); await p.evaluate(() => App.show('activities'));
    await p.click('#act-filter-btn'); await p.click('#act-filter-panel .sec-dugme:has-text("Yapmadıklarımız")'); t(ad('yapılmamışlar'), await sayi() === G3.filter((a) => a.ageGroups.includes('grade_1')).length - 1);
    await p.screenshot({ path:`${E}panel-${W}.png` }); t(ad('panel taşma ' + await tas()), !(await tas()).length); await p.click('#act-filter-btn');
    await p.click('.etk-sayi .baglanti:has-text("Birini seç")'); await p.waitForTimeout(150); t(ad('birini seç açar'), await p.isVisible('.adimlar')); await p.evaluate(() => App._closeModal());
    await p.waitForTimeout(400); await p.click('.etk-sayi .baglanti:has-text("Temizle")'); t(ad('temizle'), await sayi() === G3.length && !await p.locator('.kardes').count());
    await p.fill('#act-body input', 'kagit makas'); await p.waitForTimeout(350); t(ad('arama'), await sayi() === G3.filter((a) => ararBulur(a, 'kağıt makas')).length); await p.fill('#act-body input', ''); await p.waitForTimeout(300);
    await p.evaluate(() => App.show('dashboard')); await p.click('.cip-sira .sec-dugme:has-text("Kardeşlerle")'); t(ad('ana sayfadan kardeş'), await p.isVisible('.kardes'));
    await p.evaluate(() => App.show('dashboard')); await p.locator('.cip-sira:has-text("Kardeşlerle")').scrollIntoViewIfNeeded(); await p.screenshot({ path:`${E}ana-${W}.png` });
    // Yaşı uzak kardeş: az sonuçta öneri çıkar, boş ekran kalmaz
    await p.evaluate(() => { App._getChild().ageGroup = 'grade_4'; App._suzAc({ kardesAc:true, kardes:'preschool' }); }); t(ad('uzak yaş önerisi'), /Sayı Yolu/.test(await p.innerText('.kardes')) && await sayi() === A.filter((a) => a.ageGroups.includes('grade_4') && a.ageGroups.includes('preschool')).length);
    await S.close();
  }
  { // Siteden gelen, profili olmayan kişi
    const p = await b.newPage({ viewport:{ width:390, height:844 } }); p.setDefaultTimeout(6000); p.on('pageerror', (e) => hata.push('konuk ' + e.message));
    await p.goto(HOST + '/etkinlikler/o05' + (HOST.includes('localhost') ? '.html' : '')); t('site kaynağı', /Etkinliğin kaynağı: NCTM/.test(await p.innerText('main'))); await p.click('a:has-text("Uygulamada aç")');
    await p.waitForSelector('.adimlar'); t('siteden etkinlik açılır', /Terazi Dengesi/.test(await p.innerText('#modal, .modal'))); await p.screenshot({ path:`${E}konuk.png` });
    t('konukta işe yaramayan düğme yok', !await p.locator('button:has-text("Tamamladım")').count()); await p.click('button:has-text("Çocuğuma göre öner")'); await p.waitForTimeout(300); t('konuk kaydını tamamlar', await p.isVisible('#ob-name')); await p.fill('#ob-name', 'Deneme'); await p.check('[name=sinif][value=grade_1]', { force:true }); await p.click('button:has-text("Başlayalım")'); t('kayıt ilerler', await p.evaluate(() => App._activeView === 'dashboard' && App._parent.name === 'Deneme'));
    await p.evaluate(() => { localStorage.clear(); });
    await p.goto(HOST + '/app/#etkinlik=zz9'); await p.reload(); await p.waitForTimeout(600); t('geçersiz adres sorun çıkarmaz', await p.isVisible('#view-splash')); await p.close();
  }
  for(const W of [320, 1280]){
    const p = await b.newPage({ viewport:{ width:W, height:800 } }); p.on('pageerror', (e) => hata.push('site ' + e.message)); await p.goto(HOST + '/etkinlikler' + (HOST.includes('localhost') ? '.html' : ''));
    const say = async () => parseInt(await p.innerText('#ac-count')), ad = (x) => `site ${W} ${x}`; t(ad('tümü'), await say() === A.length);
    await p.click('[data-hizli=mlz0]'); t(ad('malzemesiz'), await say() === A.filter((a) => malzemeDuzeyi(a) === 0).length); await p.click('[data-hizli=mlz1]'); t(ad('kâğıt kalem'), await say() === A.filter((a) => malzemeDuzeyi(a) < 2).length && await p.getAttribute('[data-hizli=mlz0]', 'aria-pressed') === 'false');
    await p.click('[data-hizli=sure]'); await p.click('[data-hizli=mlz1]'); t(ad('süre'), await say() === A.filter((a) => a.dur <= 10).length); await p.click('[data-hizli=sure]');
    t(ad('kardeş satırı gizli'), !await p.isVisible('#ac-kardes')); await p.click('[data-hizli=kardes]'); await p.click('[data-filter-age=grade_2]'); await p.click('[data-filter-kardes=preschool]'); t(ad('kardeş'), await say() === A.filter((a) => a.ageGroups.includes('grade_2') && a.ageGroups.includes('preschool')).length);
    t(ad('taşma'), await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.screenshot({ path:`${E}site-${W}.png` }); await p.click('[data-hizli=kardes]'); await p.click('[data-filter-age=all]'); await p.fill('#ac-search', 'KAGIT makas'); t(ad('arama'), await say() === A.filter((a) => ararBulur(a, 'kagit makas')).length); await p.close();
  }
  console.log('geçti', R.filter((x) => x[1]).length, 'kaldı', R.filter((x) => !x[1]).map((x) => x[0]), 'hata', hata); await b.close();
})().catch((e) => { console.log('ÇÖKTÜ HATA', e.message.slice(0, 600)); process.exit(1); });
