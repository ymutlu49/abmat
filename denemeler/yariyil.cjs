/* Yarıyıl planı: uygulama ekranı, yaz planıyla karışmaması, ana sayfa kartının zamanı, site sayfası, PDF. Ortak ekranın ayrıntısı yaz.cjs'de denenir. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const tasma = (p) => p.evaluate(() => { const W = innerWidth; return [...document.querySelectorAll('.view.active *, body > main *, .section *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && getComputedStyle(e).position !== 'absolute'; }).map((e) => e.className || e.tagName).slice(0, 3); });
const S = [['oo', 'okul-oncesi'], ['1', '1-sinif'], ['2', '2-sinif'], ['3', '3-sinif'], ['4', '4-sinif']];
const YAS = { oo:'preschool', 1:'grade_1', 2:'grade_2', 3:'grade_3', 4:'grade_4' };
const kayit = (y) => ({ id:'p', name:'Deneme', onboardingComplete:true, activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:y, supportLevel:'normal', xp:0 }] });
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 1], [390, 0], [1280, 0]].map(async ([w, koyu]) => {
    const c = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), p = await c.newPage(), ad = (x) => `${w}${koyu ? 'k' : ''} ${x}`;
    c.setDefaultTimeout(9000); p.on('pageerror', (e) => hata.push(e.message));
    const koy = () => koyu && p.evaluate(() => document.body.classList.add('a11y-contrast', 'a11y-dark'));
    const baslik = () => p.innerText('#yaz-baslik'), yer = (x) => `/tmp/abmato-ekran/yariyil/${x}-${w}.png`;
    // Kaydı olmayan aile
    await p.goto(HOST + '/app/#yariyil-plani=3'); await p.waitForSelector('#yaz-body .yaz-hafta');
    t(ad('adresten açıldı'), await baslik() === 'Yarıyıl Planı' && (await p.textContent('#yaz-body .prog-sec[aria-pressed="true"]')) === '3. sınıf' && await p.locator('.yaz-tik').count() === 0);
    t(ad('sitede oku'), await p.getAttribute('#yaz-body a:has-text("Sitede oku")', 'href') === '/yariyil-plani#3-sinif');
    for(const [k, slug] of S){
      await p.evaluate(([r]) => { App._parent = r; App._childId = 'c'; App._yazHafta = null; App._storage.set('parent', r); App._tatilAc('yariyil'); }, [kayit(YAS[k])]); await koy(); await p.waitForTimeout(300);
      t(ad(`${k} iki hafta`), await p.locator('.yaz-hafta').count() === 2 && await p.locator('.yaz-tik').count() === 6);
      t(ad(`${k} sınıf kendiliğinden`), await p.evaluate(() => document.querySelector('#yaz-body .prog-sec[aria-pressed="true"]')?.getAttribute('onclick')) === `App._yazSec('${k}')`);
      await p.evaluate(() => document.querySelectorAll('#yaz-body details').forEach((d) => { d.removeAttribute('name'); d.open = true; }));
      const m = await p.innerText('#yaz-body'), T = await tasma(p);
      t(ad(`${k} metin`), m.length > 1200 && /Tatilin içinde/.test(m) && /Okuduğu sınıf/.test(m) && !/Yazın içinde|Bitirdiği|undefined|null|NaN/.test(m)); t(ad(`${k} taşma ${T}`), !T.length);
      t(ad(`${k} pdf bağı`), await p.getAttribute('#yaz-body a:has-text("Yazdır")', 'href') === `/yariyil-plani/${slug}.pdf`);
      if(k === '4') await p.screenshot({ path:yer('hepsi'), fullPage:true });
    }
    // İki plan birbirine karışmaz
    await p.evaluate(([r]) => { App._parent = r; App._childId = 'c'; App._yazHafta = null; App._storage.set('parent', r); App._tatilAc('yariyil'); }, [kayit('grade_2')]); await koy();
    await p.waitForTimeout(400); await p.screenshot({ path:yer('ilk') });
    await p.click('[data-is="1d"]'); await p.locator('details[open] .satir').first().click(); await p.waitForTimeout(300);
    const e = await p.evaluate(() => { App._complete('v10'); return App._parent.children[0]; }); await p.waitForTimeout(500);
    t(ad('etkinlik işaretlendi'), e.yariyil.yap[2].join() === '1d,1e' && !e.yaz);
    await p.evaluate(() => { App._closeModal(); App._yazGit('1o'); }); t(ad('oyun plandan'), await p.evaluate(() => App._activeView) === 'oyun');
    await p.evaluate(() => { App._bugunIsle('oyun', { tur:'yeni', kod:'MAT.2.1.4', yas:undefined }); App.back(); }); await p.waitForTimeout(250);
    t(ad('plana dönüş'), await baslik() === 'Yarıyıl Planı' && /üçü de tamam/.test(await p.innerText('.yaz-hafta >> nth=0')));
    await p.evaluate(() => { App.show('dashboard'); App._tatilAc('yaz'); }); t(ad('yaz planı boş'), await baslik() === 'Yaz Planı' && await p.locator('.yaz-hafta').count() === 8 && await p.locator('.yaz-tik[aria-pressed="true"]').count() === 0);
    await p.click('[data-is="1d"]'); await p.evaluate(() => { App.show('dashboard'); App._tatilAc('yariyil'); });
    t(ad('yarıyıl işaretleri duruyor'), await p.locator('.yaz-tik[aria-pressed="true"]').count() === 3 && await p.evaluate(() => { const c = App._parent.children[0]; return c.yaz.yap[2].join() === '1d' && c.yariyil.yap[2].length === 3; }));
    t(ad('ikinci hafta açık'), await p.evaluate(() => { App._yazHafta = null; App._tatilAc('yariyil'); return [...document.querySelectorAll('.yaz-hafta')].findIndex((d) => d.open); }) === 1);
    await p.reload(); await p.waitForFunction(() => window.App?._activeView); t(ad('yenileyince duruyor'), await p.evaluate(() => App._parent.children[0].yariyil?.yap[2].length) === 3);
    const seneye = await p.evaluate(() => { App._parent.children[0].ageGroup = 'grade_3'; App._childId = 'c'; App._yazHafta = null; App._tatilAc('yariyil'); const a = document.querySelector('#yaz-body .prog-sec[aria-pressed="true"]').textContent; App._tatilAc('yaz'); return [a, document.querySelector('#yaz-body .prog-sec[aria-pressed="true"]').textContent].join(); });
    t(ad('sınıf değişince ' + seneye), seneye === '3. sınıf,2. sınıf'); // yazın bitirdiği sınıf kalır
    // Ana sayfa kartı yalnız tatil zamanı; haftalık planda iki plan da var, mevsimin planı önde
    for(const [gun, bek, ilk] of [['2027-01-17', '', '❄️'], ['2027-01-18', 'Yarıyıl planı', '❄️'], ['2027-01-25', 'Yarıyıl planı', '❄️'], ['2027-02-10', 'Yarıyıl planı', '❄️'], ['2027-02-11', '', '❄️'], ['2027-06-20', 'Yaz planı', '☀️'], ['2027-10-05', '', '❄️']]){
      const q = await c.newPage(); q.on('pageerror', (x) => hata.push(x.message)); await q.clock.setFixedTime(new Date(gun + 'T10:00:00')); await q.goto(HOST + '/app/?x'); await q.waitForFunction(() => window.App?._activeView);
      await q.evaluate((r) => { App._parent = r; App._childId = 'c'; App.show('dashboard'); }, kayit('grade_1'));
      const K = await q.locator('#dash-body .yaz-kart strong').allInnerTexts(); t(ad(`ana sayfa ${gun} ${K}`), K.join() === bek);
      if(gun === '2027-01-25') await q.waitForTimeout(400), await q.screenshot({ path:yer('ana') });
      await q.evaluate(() => App.show('planner')); const P = await q.locator('#planner-body .yaz-kart').allInnerTexts(); t(ad(`haftalık plan ${gun}`), P.length === 2 && P[0].includes(ilk));
      if(gun === '2027-01-25'){ await q.locator('#planner-body .yaz-kart').first().click(); t(ad('karttan açıldı'), await q.innerText('#yaz-baslik') === 'Yarıyıl Planı'); }
      await q.close();
    }
    // Site
    await p.goto(HOST + '/yariyil-plani.html#3-sinif'); await p.waitForTimeout(150); t(ad('site: yalnız istenen sınıf açık'), await p.locator('details.acc[open]').count() === 1 && await p.locator('[id="3-sinif"][open] article').first().isVisible()); await p.evaluate(() => document.querySelectorAll('details').forEach((d) => d.open = true));
    const m = await p.innerText('body'), T = await tasma(p); t(ad('site'), await p.locator('article.card').count() === 10 && !/undefined|null|NaN/.test(m)); t(ad('site taşma ' + T), !T.length); await p.evaluate(() => document.querySelectorAll('article details').forEach((d) => d.open = false)); await p.screenshot({ path:yer('site'), fullPage:true });
    for(const [k, slug] of S){
      t(ad(`site ${slug}`), await p.locator(`[id="${slug}"] article`).count() === 2 && await p.getAttribute(`[id="${slug}"] a:has-text("Uygulamada aç")`, 'href') === `/app/#yariyil-plani=${k}`);
      const r = await p.request.get(`${HOST}/yariyil-plani/${slug}.pdf`), g = await r.body(); t(ad(`pdf ${slug}`), r.status() === 200 && g.subarray(0, 4).toString() === '%PDF' && g.length > 1.5e4);
    }
    await p.click('[id="4-sinif"] a:has-text("Uygulamada aç")'); await p.waitForSelector('#yaz-body .yaz-hafta'); t(ad('siteden uygulamaya'), await baslik() === 'Yarıyıl Planı' && (await p.textContent('#yaz-body .prog-sec[aria-pressed="true"]')) === '4. sınıf');
    await c.close();
  }));
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
