/* Yaz planı (yarıyıl planıyla ortak ekran): uygulama ekranı, işaretler, ana sayfa kartının zamanı, site sayfaları, PDF. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const tasma = (p) => p.evaluate(() => { const W = innerWidth; return [...document.querySelectorAll('.view.active *, body > main *, .section *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && getComputedStyle(e).position !== 'absolute'; }).map((e) => e.className || e.tagName).slice(0, 3); });
const kontrast = (p, sec) => p.evaluate((sec) => {
  const L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const bg = (e) => { for(; e; e = e.parentElement){ const c = getComputedStyle(e).backgroundColor, a = c.match(/[\d.]+/g); if(a && (a[3] === undefined || +a[3] > .95)) return c; } return 'rgb(255,255,255)'; };
  return [...document.querySelectorAll(sec + ' *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\d]/u.test(n.textContent)) && e.offsetParent && !e.closest('[aria-pressed="false"].yaz-tik')).map((e) => { const a = L(getComputedStyle(e).color), b = L(bg(e)); return [(Math.max(a, b) + .05) / (Math.min(a, b) + .05), e.textContent.trim().slice(0, 30)]; }).filter((x) => x[0] < 4.5).slice(0, 3);
}, sec);
const S = [['oo', 'okul-oncesi'], ['1', '1-sinif'], ['2', '2-sinif'], ['3', '3-sinif'], ['4', '4-sinif']];
const YAS = { oo:'preschool', 1:'grade_1', 2:'grade_2', 3:'grade_3', 4:'grade_4' };
const kayit = (y) => ({ id:'p', name:'Deneme', activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:y, supportLevel:'normal', xp:0 }, { id:'k', name:'Kardeş', ageGroup:'grade_4', supportLevel:'normal', xp:0 }] });
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 1], [390, 0], [1280, 0]].map(async ([w, koyu]) => {
    const c = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), p = await c.newPage(), ad = (x) => `${w}${koyu ? 'k' : ''} ${x}`;
    c.setDefaultTimeout(9000); p.on('pageerror', (e) => hata.push(e.message));
    const koy = () => koyu && p.evaluate(() => document.body.classList.add('a11y-contrast', 'a11y-dark'));
    // Kaydı olmayan aile: adresten açılır, sınıf seçer, işaret düğmesi görmez
    await p.goto(HOST + '/app/#yaz-plani=3'); await p.waitForSelector('#yaz-body .yaz-hafta');
    t(ad('adresten 3. sınıf'), (await p.textContent('#yaz-body .prog-sec[aria-pressed="true"]')) === '3. sınıf');
    t(ad('kayıtsız: işaret yok'), await p.locator('.yaz-tik').count() === 0);
    if(!await p.locator('#yaz-body .yas-sec[open]').count()) await p.click('#yaz-body .yas-sec summary'); await p.locator('#yaz-body .prog-sec:has-text("1. sınıf")').click();
    t(ad('kayıtsız: sınıf değişti'), /Önce tahmin et/.test(await p.innerText('#yaz-body')));
    await p.locator('details[open] .satir').nth(1).click(); t(ad('kayıtsız: oyun açıldı'), await p.evaluate(() => App._activeView) === 'oyun');
    for(const [k, slug] of S){
      await p.evaluate(([r]) => { App._parent = r; App._childId = 'c'; App._yazHafta = null; App._storage.set('parent', r); App.show('yaz'); }, [kayit(YAS[k])]); await koy(); await p.waitForTimeout(350); // renk geçişi bitsin
      t(ad(`${k} sınıf kendiliğinden`), await p.evaluate(() => document.querySelector('#yaz-body .prog-sec[aria-pressed="true"]')?.getAttribute('onclick')) === `App._yazSec('${k}')`);
      t(ad(`${k} sekiz hafta`), await p.locator('.yaz-hafta').count() === 8 && await p.locator('.yaz-tik').count() === 24);
      await p.evaluate(() => document.querySelectorAll('#yaz-body details').forEach((d) => { d.removeAttribute('name'); d.open = true; }));
      const m = await p.innerText('#yaz-body'), T = await tasma(p), K = await kontrast(p, '#yaz-body');
      t(ad(`${k} metin`), m.length > 3000 && !/undefined|null|NaN/.test(m)); t(ad(`${k} taşma ${T}`), !T.length); t(ad(`${k} kontrast ${JSON.stringify(K)}`), !K.length);
      const kucuk = await p.evaluate(() => [...document.querySelectorAll('#yaz-body button, #yaz-body summary, #yaz-body a')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 40; }).map((e) => e.textContent.trim().slice(0, 20)));
      t(ad(`${k} küçük düğme ${kucuk}`), !kucuk.length);
      if(k === '2') await p.screenshot({ path:`/tmp/abmato-ekran/yaz/hepsi-${w}.png`, fullPage:true });
    }
    // İşaretler: hafta ilerler, kayıt kalır, boş geçilen haftaya dönülmez, kardeşe karışmaz
    await p.evaluate(([r]) => { App._parent = r; App._childId = 'c'; App._yazHafta = null; App._storage.set('parent', r); App.show('yaz'); }, [kayit('grade_2')]); await koy();
    const acik = () => p.evaluate(() => [...document.querySelectorAll('.yaz-hafta')].findIndex((d) => d.open) + 1);
    t(ad('ilk hafta açık'), await acik() === 1); await p.waitForTimeout(400); await p.screenshot({ path:`/tmp/abmato-ekran/yaz/ilk-${w}.png` });
    await p.click('[data-is="1d"]'); t(ad('işaret'), await p.getAttribute('[data-is="1d"]', 'aria-pressed') === 'true' && await p.evaluate(() => document.activeElement?.dataset.is) === '1d');
    await p.locator('details[open] .satir').first().click(); await p.waitForTimeout(300);
    const e = await p.evaluate(() => { App._complete('v09'); return App._parent.children[0]; });
    t(ad('etkinlik kendiliğinden işaretlendi'), e.yaz.yap[2].includes('1e') && e.completedActivities.includes('v09'));
    await p.waitForTimeout(500); await p.evaluate(() => { App._closeModal(); App._yazGit('1o'); }); t(ad('oyun plandan'), await p.evaluate(() => App._activeView) === 'oyun');
    await p.evaluate(() => { App._bugunIsle('oyun', { tur:'yeni', kod:'MAT.2.1.2', yas:undefined }); App.back(); }); await p.waitForTimeout(200);
    t(ad('oyundan plana dönüş'), await p.evaluate(() => App._activeView) === 'yaz'); t(ad('hafta bitti'), /üçü de tamam/.test(await p.innerText('.yaz-hafta >> nth=0')));
    await p.evaluate(() => { App._yazHafta = null; App.show('dashboard'); App.show('yaz'); }); t(ad('ikinci hafta açık'), await acik() === 2);
    await p.evaluate(() => { document.querySelectorAll('.yaz-hafta')[3].open = true; }); await p.click('[data-is="4d"]'); await p.evaluate(() => { App._yazHafta = null; App.show('yaz'); });
    t(ad('atlanan haftaya dönmez'), await acik() === 4);
    await p.click('[data-is="4d"]'); t(ad('işaret geri alınır'), await p.getAttribute('[data-is="4d"]', 'aria-pressed') === 'false');
    await p.evaluate(() => { App._childId = 'k'; App.show('yaz'); }); t(ad('kardeş ayrı'), await p.locator('.yaz-tik[aria-pressed="true"]').count() === 0 && (await p.textContent('#yaz-body .prog-sec[aria-pressed="true"]')) === '4. sınıf');
    const yedek = await p.evaluate(() => JSON.stringify(App._storage.exportAll?.() || localStorage)); t(ad('yedekte var'), /1e/.test(yedek) && /yaz/.test(yedek));
    await p.evaluate(() => { App._childId = 'c'; App.show('planner'); }); t(ad('haftalık planda kapı'), /Yaz planı/.test((await p.locator('#planner-body .yaz-kart').allInnerTexts()).join())); await koy(); await p.waitForTimeout(300); await p.screenshot({ path:`/tmp/abmato-ekran/yaz/plan-${w}.png` });
    // Ana sayfa kartı yalnız yazın
    for(const [gun, var_] of [['2027-06-01T10:00:00', 1], ['2027-08-10T10:00:00', 1], ['2027-09-15T10:00:00', 1], ['2027-09-16T10:00:00', 0], ['2027-03-20T10:00:00', 0]]){
      const q = await c.newPage(); q.on('pageerror', (e) => hata.push(e.message)); await q.clock.setFixedTime(new Date(gun)); await q.goto(HOST + '/app/?x'); await q.waitForFunction(() => window.App?._activeView);
      await q.evaluate((r) => { App._parent = r; App._childId = 'c'; App.show('dashboard'); }, kayit('grade_1'));
      t(ad(`ana sayfa ${gun.slice(0, 10)}`), await q.locator('#dash-body .yaz-kart').count() === var_);
      if(gun.includes('08-10')) await q.waitForTimeout(400), await q.screenshot({ path:`/tmp/abmato-ekran/yaz/ana-${w}.png` });
      await q.close();
    }
    // Site
    await p.goto(HOST + '/yaz-plani.html'); t(ad('site beş sınıf'), await p.locator('main nav[aria-label*="bitirdiği"] a, .section nav[aria-label*="bitirdiği"] a').count() === 5); let T = await tasma(p); t(ad('site kapı taşma ' + T), !T.length); await p.screenshot({ path:`/tmp/abmato-ekran/yaz/site-${w}.png` });
    for(const [k, slug] of S){
      await p.goto(`${HOST}/yaz-plani/${slug}.html`); t(ad(`site ${slug} haftalar kapalı durur`), await p.locator('details.acc[id^="hafta-"]').count() === 8 && await p.locator('details[open]').count() === 0); await p.evaluate(() => document.querySelectorAll('details').forEach((d) => d.open = true));
      const m = await p.innerText('body'); T = await tasma(p); t(ad(`site ${slug}`), await p.locator('details.acc h3').count() === 8 && !/undefined|null|NaN/.test(m)); t(ad(`site ${slug} taşma ${T}`), !T.length);
      const r = await p.request.get(`${HOST}/yaz-plani/${slug}.pdf`), g = await r.body(); t(ad(`pdf ${slug}`), r.status() === 200 && g.subarray(0, 4).toString() === '%PDF' && g.length > 2e4);
    }
    await p.goto(HOST + '/yaz-plani/2-sinif.html'); await p.screenshot({ path:`/tmp/abmato-ekran/yaz/site2-${w}.png` });
    await p.click('a:has-text("Uygulamada aç")'); await p.waitForSelector('#yaz-body .yaz-hafta'); t(ad('siteden uygulamaya'), (await p.textContent('#yaz-body .prog-sec[aria-pressed="true"]')) === '2. sınıf');
    await c.close();
  }));
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
