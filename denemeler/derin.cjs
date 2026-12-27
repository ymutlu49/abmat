/* Derine inme: soru seçimi, işaret, sınıf, oyun bitişi, harita ve program bağlantısı, site sayfaları, PDF.
   Canlıda da çalışır: node denemeler/derin.cjs https://abmato.com */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const tasma = (p) => p.evaluate(() => { const W = innerWidth; return [...document.querySelectorAll('.view.active *, body > main *, .section *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1; }).slice(0, 3).map((e) => e.className || e.tagName); });
const kucuk = (p, s) => p.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 43.5; }).slice(0, 4).map((e) => e.textContent.trim().slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().height)), s);
const kayit = (y, ek = {}) => ({ id:'p', name:'Deneme', onboardingComplete:true, activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:y, supportLevel:'normal', xp:0, ...ek }, { id:'d', name:'Kardeş', ageGroup:'grade_2', supportLevel:'normal', xp:0 }] });
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 1], [390, 0], [1280, 0]].map(async ([w, koyu]) => {
    const c = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), p = await c.newPage(), ad = (x) => `${w}${koyu ? 'k' : ''} ${x}`;
    c.setDefaultTimeout(9000); p.on('pageerror', (e) => hata.push(e.message));
    const koy = () => koyu && p.evaluate(() => document.body.classList.add('a11y-contrast', 'a11y-dark')), yer = (x) => `/tmp/abmato-ekran/derin/${x}-${w}.png`;
    const kart = () => p.getAttribute('#derin-kart [data-derin]', 'data-derin'), gor = () => p.evaluate(() => App._activeView);
    // Oyunu bitirir: ilk=true ise bütün sorular ilk denemede
    const bitir = (kod, ilk) => p.evaluate(([k, i]) => { App._okulOyunu(k); const o = App._oyun; o.sonuc = o.L.map((x, n) => ({ harf:x.harf, ilk:i || n > 0, ok:true, atla:false })); o.i = o.L.length; App.show('oyun'); }, [kod, ilk]);

    const sinif = async (g) => { if(!(await p.locator('#derin-body .yas-sec[open]').count())) await p.click('#derin-body .yas-sec summary'); await p.click(`#derin-body .prog-sec:has-text("${g}. sınıf")`); };

    // Kaydı olmayan aile
    await p.goto(HOST + '/app/#derine-inme'); await p.waitForSelector('#derin-kart [data-derin]'); await koy(); await p.waitForTimeout(300);
    t(ad('adresten açıldı'), /Derine İnme/.test(await p.title()) && !(await p.evaluate(() => location.hash)) && (await kart()).startsWith('MAT.1.'));
    t(ad('1. sınıf: 19 konu 38 soru'), await p.locator('#derin-body details.rhb').count() === 19 && await p.locator('#derin-body details.rhb .rhb-drn').count() === 38);
    t(ad('ipucu ve açıklama kapalı'), await p.locator('#derin-kart details[open]').count() === 0);
    await p.screenshot({ path:yer('ilk') });
    const k0 = await kart(), G = new Set(); for(let i = 0; i < 12; i++){ const once = await kart(); await p.click('#derin-kart button:has-text("Başka soru")'); const k = await kart(); if(k === once) kaldi.push(ad('aynı soru üst üste')); G.add(k); }
    t(ad('sorular değişiyor'), G.size > 5 && !!k0); t(ad('odak soruda'), await p.evaluate(() => document.activeElement?.className) === 'rhb-drn-soru');
    await p.click('#derin-kart summary:has-text("İpucu")'); await p.click('#derin-kart summary:has-text("Ne duymalısınız")'); const k1 = await kart();
    await p.click('#derin-kart [data-konustuk]'); t(ad('konuştuk'), await p.locator(`[data-konustuk="${k1}"][aria-pressed="true"]`).count() === 2 && await p.locator('#derin-kart details[open]').count() === 2 && (await p.textContent(`[data-iz="${k1.split(':')[0]}"]`)) === '✓');
    await p.waitForTimeout(200); await p.screenshot({ path:yer('acik') });
    t(ad('kayıtsız depoya yazmaz'), await p.evaluate(() => !JSON.stringify(localStorage).includes('derin')));
    await p.click('#derin-kart [data-konustuk]'); t(ad('geri alınır'), await p.locator('[data-konustuk][aria-pressed="true"]').count() === 0 && (await p.textContent(`[data-iz="${k1.split(':')[0]}"]`)) === '');
    await sinif(2); t(ad('2. sınıf: 25 konu 50 soru'), (await kart()).startsWith('MAT.2.') && await p.locator('#derin-body details.rhb').count() === 25 && await p.locator('#derin-body details.rhb .rhb-drn').count() === 50);
    for(const [g, n] of [['3', 33], ['4', 34]]){ await sinif(g); t(ad(`${g}. sınıf: ${n} konu ${n * 2} soru`), (await kart()).startsWith(`MAT.${g}.`) && await p.locator('#derin-body details.rhb').count() === n && await p.locator('#derin-body details.rhb .rhb-drn').count() === n * 2 && await p.locator('#derin-body .og-kesir').count() > 5); t(ad(`${g}. sınıf taşma`), !(await tasma(p)).length); }
    await sinif(2); t(ad('yazdırma 2. sınıfa döndü'), await p.locator('#derin-body a[href="/derine-inme/2-sinif.pdf"]').count() === 1);
    t(ad('taşma'), !(await tasma(p)).length); const kk = await kucuk(p, '#derin-body button, #derin-body summary, #derin-body .oy-iki a'); t(ad('dokunma boyu ' + kk), !kk.length);
    await p.click('#view-derin button[aria-label="Geri"]'); t(ad('kayıtsız geri'), await gor() === 'splash');
    // Konu adresi
    await p.goto(HOST + '/app/?k#derine-inme=MAT.2.1.8'); await p.waitForSelector('#derin-kart [data-derin]'); await koy();
    t(ad('konu adresi'), await kart() === 'MAT.2.1.8:0' && await p.evaluate(() => document.querySelector('#derin-body details.rhb[open]')?.dataset.derinKonu) === 'MAT.2.1.8');
    for(const [h, g] of [['1', '1'], ['2', '2'], ['4', '4'], ['5', '1'], ['MAT.3.1.1', '3'], ['yok', '1']]){ await p.goto(HOST + `/app/?${h}#derine-inme=${h}`); await p.waitForSelector('#derin-kart [data-derin]'); t(ad('adres ' + h), (await kart())[4] === g); }

    // Kayıtsız aile oyunu bitirince
    await bitir('MAT.1.2.2', true); t(ad('oyun sonu: soru çıktı'), await p.getAttribute('.oy-derin [data-derin]', 'data-derin') === 'MAT.1.2.2:0' && /Bir adım ileri/.test(await p.innerText('.oy-yol.on')) && !await p.locator('.oy-derin[open]').count()); await p.click('.oy-derin > summary');
    await koy(); await p.waitForTimeout(200); await p.screenshot({ path:yer('oyun') }); t(ad('oyun sonu taşma'), !(await tasma(p)).length);
    await p.click('.oy-derin [data-konustuk]'); await p.click('.oy-derin button:has-text("Bu konunun soruları")');
    t(ad('konunun ikinci sorusu'), await gor() === 'derin' && await kart() === 'MAT.1.2.2:1');
    await p.goBack(); await p.waitForTimeout(250); t(ad('geri tuşu oyun sonuna'), await gor() === 'oyun' && await p.locator('.oy-son .oy-derin').count() === 1); const ac = () => p.evaluate(() => { document.querySelector('.oy-derin').open = true; });
    await bitir('MAT.1.2.2', false); t(ad('yanlış varsa çıkmaz'), await p.locator('.oy-derin').count() === 0 && await p.locator('.oy-son').count() === 1);
    for(const [g, k] of [['2', 'MAT.2.1.9'], ['3', 'MAT.3.1.11'], ['4', 'MAT.4.1.11']]){ await bitir(k, true); await ac(); t(ad(`${g}. sınıfta çıkar`), await p.getAttribute('.oy-derin [data-derin]', 'data-derin') === k + ':0' && !(await tasma(p)).length); }
    t(ad('kesir alt alta, adı okunur'), await p.locator('.oy-derin .og-kesir[aria-label="2 bölü 7"]').count() >= 1); await koy(); await p.waitForTimeout(200); await p.screenshot({ path:yer('oyun4') });
    t(ad('sesli metin'), await p.evaluate(() => { const b = document.querySelector('.oy-derin .rhb-drn-ust button'); return !b || /2 bölü 7 artı 3 bölü 7 eşittir 5 bölü 14/.test(b.getAttribute('onclick')); }));

    // Kayıtlı aile
    const rahat = { 'MAT.2.2.4':{ n:3, son:new Date().toISOString().slice(0, 10), s:[[6, 6, '2026-01-05'], [6, 6, '2026-01-08'], [6, 6, '2026-01-12']], b:{} } };
    await p.evaluate((r) => { App._parent = r; App._childId = 'c'; App._derin = null; App._derinKonu = null; App._storage.set('parent', r); App.show('learn'); }, kayit('grade_2', { ciktiOyun:rahat })); await koy();
    await p.click('#learn-body summary:has-text("Evde matematik")'); await p.click('#learn-body button:has-text("Derine inme")'); t(ad('Akademi’den açıldı, rahat konudan soru'), await gor() === 'derin' && (await kart()).startsWith('MAT.2.2.4:'));
    await p.click('#derin-kart [data-konustuk]'); const iz = await p.evaluate(() => App._getChild().derin); t(ad('kayda geçti'), Object.keys(iz).length === 1 && await p.evaluate(() => Object.values(localStorage).some((v) => /"derin":\{"MAT\.2\.2\.4/.test(v))));
    await p.click('#derin-kart button:has-text("Başka soru")'); t(ad('önce rahat konunun öbür sorusu'), (await kart()).startsWith('MAT.2.2.4:') && !(await kart() in iz));
    t(ad('kardeşe karışmaz'), await p.evaluate(() => !App._parent.children[1].derin));
    await p.reload(); await p.waitForFunction(() => window.App?._activeView); await p.evaluate(() => App._derinAc()); t(ad('yenileyince durur'), await p.locator('#derin-body details.rhb [data-konustuk][aria-pressed="true"]').count() === 1);
    await p.evaluate(() => App.show('yol')); await p.evaluate(() => App._yolKonu('MAT.2.2.4')); await koy(); t(ad('haritada rahat konuda bağlantı'), await p.locator('.yol-konu [data-derin-ac="MAT.2.2.4"]').count() === 1);
    await p.click('.yol-konu [data-derin-ac]'); await p.waitForTimeout(200); t(ad('haritadan açıldı'), await gor() === 'derin' && await p.locator('.modal-overlay').count() === 0 && (await kart()).startsWith('MAT.2.2.4:'));
    await p.evaluate(() => App.show('yol')); await p.evaluate(() => App._yolKonu('MAT.2.1.3')); t(ad('oynanmamış konuda yok'), await p.locator('.yol-konu [data-derin-ac]').count() === 0); await p.evaluate(() => App._closeModal());
    await p.evaluate(() => App.show('tymm')); t(ad('programda 25 bağlantı'), await p.locator('#tymm-body [data-derin-ac]').count() === 25);
    await p.evaluate(() => App._progSec('3')); t(ad('3. sınıf programında 33 bağlantı'), await p.locator('#tymm-body [data-derin-ac]').count() === 33);
    await p.evaluate((r) => { App._parent = r; App._derin = null; App.show('derin'); }, kayit('grade_4')); t(ad('4. sınıf çocuğu'), (await kart())[4] === '4' && !/hazırlanıyor/.test(await p.innerText('#derin-body')));
    await p.click('#derin-body .bolum summary:has-text("bütün soruları")'); await p.locator('#derin-body details.rhb[data-derin-konu="MAT.4.1.7"] > summary').click(); await koy(); await p.locator('[data-derin-konu="MAT.4.1.7"] details summary').nth(1).click(); await p.waitForTimeout(200); await p.locator('[data-derin-konu="MAT.4.1.7"]').screenshot({ path:yer('kesir') });
    await p.evaluate((r) => { App._parent = r; App._derin = null; App.show('derin'); }, kayit('grade_1')); t(ad('1. sınıf çocuğu'), (await kart())[4] === '1');
    await p.evaluate(() => { App._kidsMode.isOn = () => true; }); await bitir('MAT.1.2.2', true); t(ad('çocuk ekranında çıkmaz'), await p.locator('.oy-son').count() === 1 && await p.locator('.oy-derin').count() === 0);

    // Site
    for(const [y, n] of [['/derine-inme', 6], ['/derine-inme/1-sinif', 38], ['/derine-inme/2-sinif', 50], ['/derine-inme/3-sinif', 66], ['/derine-inme/4-sinif', 68]]){
      await p.goto(HOST + y); await p.waitForSelector('h1'); t(ad(`site ${y}`), await p.locator('.rhb-drn').count() === n && await p.locator('h1').count() === 1);
      await p.waitForTimeout(200); await p.screenshot({ path:yer('site' + y.replace(/\//g, '-')) }); t(ad(`site taşma ${y}`), !(await tasma(p)).length);
    }
    await p.goto(HOST + '/derine-inme/2-sinif#MAT.2.2.4'); await p.waitForTimeout(400); const d = p.locator('[id="MAT.2.2.4"]'); if(!(await d.evaluate((e) => e.open))) await d.locator('summary').first().click();
    t(ad('kapalı ipucu + gösterir'), await d.locator('.rhb-drn summary').first().evaluate((e) => getComputedStyle(e, '::after').content) === '"+"');
    t(ad('site konu bağlantıları'), await d.locator('a[href="/app/#oyun=MAT.2.2.4"]').count() === 1 && await d.locator('a[href="/maarif-modeli/2-sinif#MAT.2.2.4"]').count() === 1); const sk = await kucuk(p, '.rhb-ic summary, .rhb-ic .btn'); t(ad('site dokunma ' + sk), !sk.length);
    await d.locator('summary:has-text("İpucu")').first().click(); await p.waitForTimeout(150); await p.screenshot({ path:yer('site-konu') });
    if(w === 1280){ t(ad('menü tek satır, bütün içerik tek dokunuşta'), await p.evaluate(() => { const L = [...document.querySelectorAll('.nav-links a')].map((x) => x.getBoundingClientRect()); return L.length === 6 && Math.max(...L.map((r) => r.top)) - Math.min(...L.map((r) => r.top)) < 12 && L.every((r) => r.right < innerWidth) && !!document.querySelector('.nav-links a[href="/icerik"]'); })); }
    if(w === 1280) for(const g of [1, 2, 3, 4]){ const r = await p.request.get(`${HOST}/derine-inme/${g}-sinif.pdf`), m = await r.body(); t(`PDF ${g}`, r.ok() && m.subarray(0, 5).toString() === '%PDF-' && m.length > 20000); }
    await c.close();
  }));
  await b.close();
  console.log(`geçti ${gecti} kaldı`, kaldi, 'hata', hata);
  process.exit(kaldi.length || hata.length ? 1 : 0);
})().catch((e) => { console.log('ÇÖKTÜ', e.message, kaldi, hata); process.exit(1); });
