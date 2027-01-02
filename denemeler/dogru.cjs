/* Sayı Doğrusu (“Nerede?”): aralıklar, tahmin, doğru yer, bitiş, klavye, çocuk ekranı, adresler; kesir oyunlarındaki doğru soruları. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const tasma = (p) => p.evaluate(() => [...document.querySelectorAll('.view.active *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed' && !e.closest('svg'); }).slice(0, 3).map((e) => e.className || e.tagName));
const kucuk = (p) => p.evaluate(() => [...document.querySelectorAll('.view.active .sd button, .view.active .sd input')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 43 || r.height < 43); }).map((e) => e.className + ':' + e.textContent.trim()));
const veli = (yas) => ({ id:'p', name:'Deneme', onboardingComplete:true, badges:[], activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:yas, supportLevel:'normal', xp:0, completedActivities:[] }] });
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 1, 'grade_4', '1'], [390, 0, 'grade_3', '100'], [360, 0, 'preschool', '10'], [1100, 1, 'grade_1', '20']].map(async ([w, koyu, yas, ilk]) => {
    const ad = (x) => `${w} ${yas} ${x}`, c = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => hata.push(ad(e.message))); p.on('console', (m) => m.type() === 'error' && hata.push(ad(m.text())));
    const denetle = async (x) => { let r = await tasma(p); t(ad(`${x} taşma ${r}`), !r.length); r = await kucuk(p); t(ad(`${x} küçük ${r}`), !r.length); };
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' });
    await p.evaluate(([k, d]) => { App._parent = k; App.show('games'); if(d) document.body.classList.add('a11y-contrast', 'a11y-dark'); }, [veli(yas), koyu]);
    await p.click('[data-oyna=sayi] > summary'); await p.click('#games-body .oyun-kutu[onclick*="_sdAc"]'); t(ad('açıldı'), await p.evaluate(() => App._activeView) === 'sayidogrusu'); t(ad('ilk aralık'), await p.evaluate(() => App._sd.k) === ilk);
    const kucukCocuk = yas === 'preschool', aralik = kucukCocuk ? ['10', '20'] : ['10', '20', '100', '1', '2']; t(ad('aralıklar yaşa göre'), await p.locator('.sd-sec .prog-sec').count() === aralik.length);
    for(const k of aralik){
      await p.click(`.sd-sec button:text-is("0–${k}")`); t(ad(`${k} seçili`), await p.locator('.sd-sec [aria-pressed="true"]').innerText() === `0–${k}`);
      for(let i = 0; i < 6; i++){
        t(ad(`${k}/${i} başta kapalı`), await p.isDisabled('#sd-koy') && await p.locator('.oy-hedef').count() === 0);
        const orta = await p.evaluate(() => { const o = App._sd, h = o.L[o.i]; return h.deger === h.m / 2; }); if(i < 3) t(ad(`${k}/${i} ortası sorulmaz`), !orta);
        const kutu = await p.locator('.sd-cizgi').boundingBox(), h = await p.evaluate(() => { const h = App._sd.L[App._sd.i]; return { d:h.deger, m:h.m }; }), kay = i % 3 === 2 ? (h.d > h.m / 2 ? -.4 : .4) : 0;
        await p.mouse.click(kutu.x + kutu.width * (20 + 300 * (h.d / h.m + kay)) / 340, kutu.y + kutu.height * .6); await p.click('#sd-koy');
        const y = await p.evaluate(() => App._sd.sonuc.at(-1)); t(ad(`${k}/${i} yakınlık ${y}`), kay ? y === 3 : y < 2);
        t(ad(`${k}/${i} doğru yer`), await p.locator('.oy-hedef').count() === 1 && !/NaN|undefined/.test(await p.innerHTML('#sayidogrusu-body'))); if(!i) await denetle(`${k} tur`);
        await p.mouse.click(kutu.x + 30, kutu.y + kutu.height * .6); t(ad(`${k}/${i} ikinci dokunuş sayılmaz`), await p.evaluate(() => App._sd.sonuc.length) === i + 1);
        await p.click('#sayidogrusu-body .oy-devam');
      }
      t(ad(`${k} bitti`), /Altı tahmin bitti/.test(await p.innerText('#sayidogrusu-body')) && /4 tahminin/.test(await p.innerText('#sayidogrusu-body .oy-son-metin'))); await denetle(`${k} son`);
      t(ad(`${k} ekransız`), (await p.locator('#sayidogrusu-body .prog-etk').innerText()).includes(+k < 3 ? 'Kesir Sayı Doğrusu' : 'Tahminler Yarışıyor'));
    }
    await p.click('#sayidogrusu-body summary:has-text("Büyüğe not")'); await p.click('#sayidogrusu-body button:has-text("Masada göster")'); t(ad('masa'), await p.evaluate(() => App._activeView === 'masa' && App._masaD.d.dogru.m === +App._sd.k)); await p.click('#view-masa .nav-action-btn'); t(ad('geri'), await p.evaluate(() => App._activeView) === 'sayidogrusu');
    /* klavye */
    await p.click('#sayidogrusu-body .oy-son .btn-primary'); await p.focus('#sd-kaydir'); for(let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight'); t(ad('ok tuşu'), !(await p.isDisabled('#sd-koy')) && await p.evaluate(() => App._sd.v) > 0);
    /* çocuk ekranı: kesirler 3. sınıftan önce yok */
    await p.evaluate(() => { App._kidsMode.setOn(true); App.show('kids'); }); await p.click('#kids-body .oyun-kutu:has-text("Sayı Doğrusu")'); const kes = await p.locator('.sd-sec').count(); t(ad(`çocukta kesir ${kes}`), kes === (/3|4/.test(yas) ? 2 : 1)); await denetle('çocuk'); await p.click('#view-sayidogrusu .nav-action-btn'); t(ad('çocuğa dönüş'), await p.evaluate(() => App._activeView) === 'kids'); await p.evaluate(() => App._kidsMode.setOn(false));
    /* adresler */
    for(const [h, k] of [['#sayi-dogrusu=1', '1'], ['#sayi-dogrusu=2', '2'], ['#sayi-dogrusu', '100']]){ await p.goto('about:blank'); await p.goto(HOST + '/app/' + h); await p.waitForFunction(() => window.App?._activeView === 'sayidogrusu'); t(ad(h), await p.evaluate(() => App._sd.k) === k); }
    /* kesir oyunlarında doğruya dokunma */
    if(w < 1000) for(const kod of ['MAT.3.1.11', 'MAT.4.1.6']){
      const v = await p.evaluate((kod) => { for(let i = 0; i < 300; i++){ App._okulOyunu(kod); const o = App._oyun, j = o.L.findIndex((x) => x.kesir); if(j < 0) continue; while(o.i < j){ o.bitti = true; App._oy('ileri'); } const q = o.L[j]; return { h:q.hedef, m:q.max }; } }, kod);
      t(ad(`${kod} doğru sorusu`), !!v); if(!v) continue; const k = await p.locator('.oy-dogru').boundingBox(), x = (d) => k.x + k.width * (14 + d / v.m * 272) / 300;
      await p.mouse.click(x(v.h > v.m / 2 ? v.h - v.m * .4 : v.h + v.m * .4), k.y + k.height * .6); await p.click('.oy-kontrol'); t(ad(`${kod} ipucu`), await p.locator('.oy-bak').count() === 1);
      await p.mouse.click(x(v.h), k.y + k.height * .6); await p.click('.oy-kontrol'); t(ad(`${kod} şimdi oldu`), /Şimdi oldu/.test(await p.innerText('.oy-geri')) && await p.locator('.oy-hedef').count() === 1); const r = await tasma(p); t(ad(`${kod} taşma ${r}`), !r.length);
    }
    await c.close();
  }));
  await b.close(); console.log(`geçti ${gecti} kaldı`, kaldi, 'hata', hata);
})();
