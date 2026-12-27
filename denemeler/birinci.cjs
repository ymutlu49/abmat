/* 1. sınıfa başlarken: seçimler, öneriler, not, kayıt, kartın zamanı, bağlantılar, site sayfası, PDF.
   Canlıda da çalışır: node denemeler/birinci.cjs https://abmato.com */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const tasma = (p) => p.evaluate(() => { const W = innerWidth; return [...document.querySelectorAll('.view.active *, body > main *, .section *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && getComputedStyle(e).position !== 'fixed'; }).map((e) => e.className || e.tagName).slice(0, 4); });
const kayit = (y, ek = {}) => ({ id:'p', name:'Deneme', onboardingComplete:true, activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:y, supportLevel:'normal', xp:0, ...ek }, { id:'d', name:'Kardeş', ageGroup:'grade_3', supportLevel:'normal', xp:0 }] });
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 1], [390, 0], [1280, 0]].map(async ([w, koyu]) => {
    const c = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), p = await c.newPage(), ad = (x) => `${w}${koyu ? 'k' : ''} ${x}`;
    c.setDefaultTimeout(9000); p.on('pageerror', (e) => hata.push(e.message));
    const koy = () => koyu && p.evaluate(() => document.body.classList.add('a11y-contrast', 'a11y-dark')), yer = (x) => `/tmp/abmato-ekran/birinci/${x}-${w}.png`;
    const metin = () => p.innerText('#birinci-body'), sec = (id, d) => p.evaluate(([i, x]) => App._birinciSec(i, x), [id, d]), acik = () => p.evaluate(() => [...document.querySelectorAll('#birinci-body details.rhb[open] summary span')].map((x) => x.textContent).join());
    // Kaydı olmayan aile
    await p.goto(HOST + '/app/#birinci-sinif'); await p.waitForSelector('#birinci-body details.rhb'); await koy(); await p.waitForTimeout(300);
    t(ad('adresten açıldı'), await p.locator('#birinci-body details.rhb').count() === 8 && /1\. Sınıfa Başlarken/.test(await p.title()) && !(await p.evaluate(() => location.hash)));
    t(ad('öneri kendiliğinden çıkmaz'), await p.locator('#birinci-oneri').count() === 0);
    await p.screenshot({ path:yer('ilk') });
    await p.click('#birinci-body summary:has-text("Ayıcık nerede?")'); await p.click('[data-sec="yon:h"]');
    t(ad('henüz: adım ve oyun'), /Sıradaki: Gün içinde siz söyleyin/.test(await metin()) && await p.locator('#birinci-oneri button').count() === 1 && await acik() === '🧸 Ayıcık nerede?');
    t(ad('odak düğmede'), await p.evaluate(() => document.activeElement?.dataset.sec) === 'yon:h' && await p.getAttribute('[data-sec="yon:h"]', 'aria-pressed') === 'true');
    await p.waitForTimeout(250); await p.locator('[data-sec="yon:h"]').scrollIntoViewIfNeeded(); await p.screenshot({ path:yer('secim') });
    await p.click('[data-sec="yon:h"]'); t(ad('geri alınır'), await p.locator('#birinci-oneri').count() === 0 && await p.locator('[aria-pressed="true"][data-sec]').count() === 0);
    t(ad('kayıtsız depoya yazmaz'), await p.evaluate(() => !JSON.stringify(localStorage).includes('birinci')));
    // Kaydı olmayan aile oyundan geldiği ekrana döner; doğrudan oyuna gelen açılış ekranına
    await p.click('[data-sec="yon:h"]'); await p.click('#birinci-oneri button'); t(ad('kayıtsız oyun'), await p.evaluate(() => App._activeView) === 'oyun');
    await p.goBack(); await p.waitForTimeout(250); t(ad('kayıtsız geri tuşu'), await p.evaluate(() => App._activeView) === 'birinci' && await p.getAttribute('[data-sec="yon:h"]', 'aria-pressed') === 'true');
    await p.click('#birinci-oneri button'); await p.click('#view-oyun button[aria-label="Geri"]'); t(ad('kayıtsız geri düğmesi'), await p.evaluate(() => App._activeView) === 'birinci');
    await p.click('#view-birinci button[aria-label="Geri"]'); t(ad('sonra açılış'), await p.evaluate(() => App._activeView) === 'splash');
    for(const [h, v, dug] of [['#rehber=tablo', 'rehber', '#rehber-body button:has-text("🎮")'], ['#yaz-plani=1', 'yaz', '#yaz-body details[open] .satir >> nth=1']]){
      await p.goto(HOST + '/app/?' + v + h); await p.waitForFunction((x) => window.App?._activeView === x, v); await p.locator(dug).first().click(); t(ad(`${v} oyunu`), await p.evaluate(() => App._activeView) === 'oyun');
      await p.click('#view-oyun button[aria-label="Geri"]'); t(ad(`${v} dönüşü`), await p.evaluate(() => App._activeView) === v);
    }
    await p.goto(HOST + '/app/?o#oyun=MAT.1.1.1'); await p.waitForFunction(() => window.App?._activeView === 'oyun'); await p.click('#view-oyun button[aria-label="Geri"]'); t(ad('doğrudan oyundan açılışa'), await p.evaluate(() => App._activeView) === 'splash');
    await p.evaluate(() => App.show('birinci'));
    // Kayıtlı aile
    await p.evaluate((r) => { App._parent = r; App._childId = 'c'; App._birinciAcik = null; App._storage.set('parent', r); App.show('birinci'); }, kayit('preschool', { programYas:'60-72' })); await koy();
    await sec('rakam', 'h'); await sec('yon', 'y'); await sec('say', 'k'); await sec('uzun', 'y');
    const B = await p.locator('#birinci-oneri button').allInnerTexts(); t(ad('önce henüz ' + B), B.length === 2 && /Şekiller ve İşaretler/.test(B[0]) && /Göster Bakalım/.test(B[1]));
    await p.click('#birinci-body summary:has-text("Öğretmene not")'); const n = await p.innerText('#birinci-body [data-kopya]'); t(ad('not'), n === 'Merhaba. Evde kısa oyunlar oynadık. Kolay gelenler: nesne sayma. Biraz yardım gerekenler: yön ve yer sözleri, rakam ve miktar, uzunluk ve ağırlık. Evde hangi oyunu sürdürelim?' && !/Deneme/.test(n));
    await p.evaluate(() => { window.__k = ''; navigator.clipboard.writeText = async (x) => { window.__k = x; }; }); await p.click('#birinci-body button:has-text("Notu kopyala")'); t(ad('not kopyalandı'), await p.evaluate(() => window.__k) === n);
    t(ad('yalnız bu çocuğa'), await p.evaluate(() => { const [x, y] = App._parent.children; return Object.keys(x.birinci).length === 4 && !y.birinci; }));
    await p.locator('#birinci-oneri button').first().click(); t(ad('öneriden oyuna'), await p.evaluate(() => App._activeView === 'oyun' && App._oyun?.kod === 'MAB.9' && App._oyun?.yas === '48-60'));
    await p.evaluate(() => App.back()); await p.waitForTimeout(250); t(ad('geri dönüş'), await p.evaluate(() => App._activeView) === 'birinci' && await p.locator('[data-sec][aria-pressed="true"]').count() === 4);
    for(const x of ['yon', 'es', 'say', 'bakis', 'rakam', 'uzun', 'artma', 'sekil']) if(await p.evaluate((i) => App._parent.children[0].birinci[i], x) !== 'k') await sec(x, 'k');
    t(ad('hepsi kolay'), /ilk konuları/.test(await p.innerText('#birinci-oneri')) && /Robotu Götür/.test(await p.innerText('#birinci-oneri')) && /Eş mi/.test(await p.innerText('#birinci-oneri')));
    await p.reload(); await p.waitForFunction(() => window.App?._activeView); t(ad('yenileyince duruyor'), await p.evaluate(() => Object.keys(App._parent.children[0].birinci || {}).length) === 8);
    // Her oyunun üç düzeyi de açılır, metin eksiksiz, taşma yok
    await p.evaluate(() => { App._childId = 'c'; App.show('birinci'); }); await koy();
    for(const d of ['h', 'y', 'k']){
      await p.evaluate((x) => { for(const e of new Set([...document.querySelectorAll('[data-sec]')].map((q) => q.dataset.sec.split(':')[0]))) if(App._parent.children[0].birinci[e] !== x) App._birinciSec(e, x); document.querySelectorAll('#birinci-body details').forEach((q) => { q.removeAttribute('name'); q.open = true; }); }, d);
      const m = await metin(), T = await tasma(p); t(ad(`${d} metin`), m.length > 3500 && (m.match(/Sıradaki:/g) || []).length === 8 && !/undefined|null|NaN/.test(m)); t(ad(`${d} taşma ${T}`), !T.length);
      t(ad(`${d} dokunma alanı`), await p.evaluate(() => [...document.querySelectorAll('#birinci-body .sec-dugme')].every((x) => x.offsetHeight >= 44)));
      const K = await p.evaluate(() => [...document.querySelectorAll('#birinci-body details.rhb .rhb-dug button')].map((x) => x.getAttribute('onclick')).filter((x) => x.includes('_okulOyunu')));
      for(const k of new Set(K)){ const ok = await p.evaluate((q) => { (0, eval)(q); const v = App._activeView === 'oyun' && !!App._oyun?.L?.length; App.show('birinci'); return v; }, k); t(ad(`${d} ${k}`), ok); }
      if(d === 'h') await koy(), await p.evaluate(() => document.querySelectorAll('#birinci-body details').forEach((q) => { q.removeAttribute('name'); q.open = true; })), await p.setViewportSize({ width:w, height:7600 }), await p.waitForTimeout(200), await p.screenshot({ path:yer('hepsi') }), await p.setViewportSize({ width:w, height:800 });
    }
    // En büyük yazıda taşma yok
    await p.evaluate(() => { document.documentElement.style.fontSize = '24px'; }); const T2 = await tasma(p); t(ad('büyük yazı ' + T2), !T2.length); await p.evaluate(() => { document.documentElement.style.fontSize = ''; });
    // Ana sayfa kartının zamanı
    for(const [gun, y, ek, bek] of [['2027-01-12', 'preschool', { programYas:'60-72' }, 1], ['2027-01-12', 'preschool', {}, 0], ['2027-05-12', 'preschool', {}, 1], ['2027-05-12', 'preschool', { programYas:'36-48' }, 0], ['2027-09-20', 'grade_1', {}, 1], ['2027-12-20', 'grade_1', {}, 0], ['2027-09-20', 'grade_2', {}, 0]]){
      const q = await c.newPage(); q.on('pageerror', (x) => hata.push(x.message)); await q.clock.setFixedTime(new Date(gun + 'T10:00:00')); await q.goto(HOST + '/app/?x'); await q.waitForFunction(() => window.App?._activeView);
      await q.evaluate((r) => { App._parent = r; App._childId = 'c'; App.show('dashboard'); }, kayit(y, ek));
      const k = q.locator('#dash-body .satir:has-text("1. sınıfa başlarken")'); t(ad(`ana sayfa ${gun} ${y} ${JSON.stringify(ek)}`), await k.count() === bek);
      if(gun === '2027-09-20' && bek){ await q.waitForTimeout(300); await q.screenshot({ path:yer('ana') }); await k.click(); t(ad('karttan açıldı'), await q.evaluate(() => App._activeView) === 'birinci'); }
      await q.close();
    }
    // Öbür kapılar
    await p.evaluate((r) => { App._parent = r; App._childId = 'c'; App.show('learn'); }, kayit('preschool')); t(ad('Akademi’den'), await p.locator('#learn-body .oyun-kutu:has-text("1. sınıfa başlarken")').count() === 1);
    await p.evaluate(() => { App._rehberSinif = 'oo'; App._rehberAc('okul'); }); t(ad('rehberden'), await p.locator('#rehber-body .satir:has-text("1. sınıfa başlarken")').count() === 1);
    await p.evaluate(() => { App._rehberSinif = '1'; App._rehberAc('okul'); }); t(ad('öbür sınıfta yok'), await p.locator('#rehber-body .satir:has-text("1. sınıfa başlarken")').count() === 0);
    await p.evaluate(() => App._tatilAc('yaz')); t(ad('yaz planından'), await p.locator('#yaz-body .satir:has-text("1. sınıfa başlarken")').count() === 1);
    // Site
    await p.goto(HOST + '/birinci-sinifa-baslarken.html'); await p.waitForTimeout(200); await p.screenshot({ path:yer('site') }); await p.evaluate(() => document.querySelectorAll('.section details').forEach((d) => d.open = true));
    const m = await p.innerText('main, body'), T = await tasma(p); t(ad('site'), await p.locator('details.rhb').count() === 8 && await p.locator('details.rhb a[href^="/app/#oyun="]').count() === 24 && /yaklaşık 11 hafta/.test(m) && !/undefined|null|NaN/.test(m)); t(ad('site taşma ' + T), !T.length);
    await p.screenshot({ path:yer('site-hepsi'), fullPage:true });
    const r = await p.request.get(HOST + '/birinci-sinifa-baslarken.pdf'), g = await r.body(); t(ad('pdf'), r.status() === 200 && g.subarray(0, 4).toString() === '%PDF' && g.length > 1.5e4);
    await p.goto(HOST + '/ogretmenler.html'); t(ad('öğretmenlerden'), await p.locator('a[href="/birinci-sinifa-baslarken.pdf"]').count() === 1);
    await p.goto(HOST + '/birinci-sinifa-baslarken.html'); await p.click('a:has-text("Uygulamada aç")'); await p.waitForSelector('#birinci-body details.rhb'); t(ad('siteden uygulamaya'), await p.evaluate(() => App._activeView) === 'birinci');
    await c.close();
  }));
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
