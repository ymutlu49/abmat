/* “Bu yanlış ne?” → beş soru: 32 alıştırmanın hepsi, bir doğru bir yanlış yolla; bitiş ekranı ve geri dönüş. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
(async () => {
  const b = await chromium.launch();
  const kayit = { id:'p', name:'', onboardingComplete:true, activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:'grade_2', supportLevel:'normal', xp:0 }] };
  await Promise.all([[360, 0, 0], [320, 1, 1]].map(async ([w, koyu, buyuk]) => {
    const c = await b.newContext({ viewport:{ width:w, height:740 }, serviceWorkers:'block' }), p = await c.newPage(), ad = (x) => `${w} ${x}`;
    p.on('pageerror', (e) => hata.push(e.message));
    await p.addInitScript(([k, koyu, buyuk]) => { localStorage.setItem('matevde_v2:parent', JSON.stringify(k)); if(koyu) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify({ contrast:true, dark:true, xlarge:!!buyuk })); }, [kayit, koyu, buyuk]);
    await p.goto(HOST + '/app/#yanlis=bozma'); await p.waitForSelector('#oyun-body .oy');
    t(ad('adresten açıldı'), await p.innerText('#oyun-ad') === 'Beş soruyla çalış' && /birlikler yetmiyor/.test(await p.innerText('#oy-soru')));
    const idler = await p.evaluate(async () => (await import(document.querySelector('script[type=module][src]').src.replace('main.js', 'data/rehber.js'))).YANLIS.map((x) => x.id));
    t(ad('32 yanlış'), idler.length === 32);
    for(const [n, id] of idler.entries()){
      await p.evaluate((id) => App._yanlisAc(id), id);
      const yanlis = (n + (w === 320)) % 2;
      for(let i = 0; i < 5; i++){
        const x = await p.evaluate(() => App._oyun.L[App._oyun.i]);
        const tas = await p.evaluate(() => [...document.querySelectorAll('#oyun-body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('svg'); }).map((e) => e.className).slice(0, 2));
        t(ad(`${id} ${i + 1} taşma ${tas}`), !tas.length);
        if(i < 2 && ['uzun', 'bozma', 'sifirdan', 'kesirtop', 'hiza', 'cetvel', 'cevrealan', 'acikol', 'zincir', 'saatoku', 'ters', 'geri', 'elde', 'kalan', 'altmis', 'denk', 'sifirsay'].includes(id)) await p.waitForTimeout(i ? 0 : 400), await p.screenshot({ path:`/tmp/abmato-ekran/yanlis-${id}-${i}-${w}.png` });
        for(let k = 0; k < (yanlis ? 2 : 0); k++){
          if(x.tip === 'sec') await p.locator(`.oy-sec button:not(:disabled):not([data-i="${x.dogru}"])`).first().click();
          else if(x.tip === 'sayi') await p.evaluate(() => { for(let j = 0; j < 5; j++) App._oy('tus', 9); App._oy('kontrol'); });
          else if(x.tip === 'dog') await p.evaluate(() => { const t = App._oyun.L[App._oyun.i]; App._oy('dog', t.hedef > t.max / 2 ? t.min : t.max); App._oy('kontrol'); });
          else await p.evaluate(() => { App._oyun.s.d = App._oyun.L[App._oyun.i].ogeler.map((_, i) => i).reverse(); App._oy('kontrol'); });
          if(!k) t(ad(`${id} ${i + 1} ipucu`), (await p.innerText('.oy-geri')).includes(x.bak.replace(/\s+/g, ' ')));
        }
        if(!yanlis){
          if(x.tip === 'sec') await p.click(`.oy-sec [data-i="${x.dogru}"]`);
          else if(x.tip === 'sayi'){ for(const k of String(x.cevap)) await p.click(`.oy-tus [data-i="${k}"]`); await p.click('.tamam'); }
          else if(x.tip === 'dog') await p.evaluate((v) => { App._oy('dog', v); App._oy('kontrol'); }, x.hedef);
          else { for(let j = 0; j < x.ogeler.length; j++) await p.click(`.oy-karolar [data-i="${j}"]`); await p.click('.oy-kontrol'); }
        }
        t(ad(`${id} ${i + 1} ${yanlis ? 'gösterildi' : 'doğru'}`), await p.locator(yanlis ? '.oy-geri.goster' : '.oy-geri.iyi').count() === 1);
        await p.click('.oy-devam');
      }
      const m = await p.innerText('#oyun-body'); t(ad(id + ' bitiş'), /Beş soru bitti/.test(m) && /Şimdi birlikte/.test(m) && /Aynı konunun okul oyunu/.test(m) && !/undefined/.test(m));
      t(ad(id + ' yumuşak dil'), /bugün burada bırakın/.test(m) === !!yanlis);
    }
    t(ad('haritaya yazılmaz'), await p.evaluate(() => !Object.keys(App._getChild().ciktiOyun || {}).length && !App._storage.get('yarim')));
    await p.waitForTimeout(350); await p.screenshot({ path:`/tmp/abmato-ekran/yanlis-son-${w}.png`, fullPage:true });
    await p.locator('.oy-son .btn:has-text("Geri dön")').click(); t(ad('rehbere döner'), await p.evaluate(() => App._activeView === 'rehber' && App._rehber === 'yanlis'));
    await p.locator('#rehber-body details.rhb summary').first().click(); await p.locator('#rehber-body details.rhb[open] .btn:has-text("Beş soruyla çalış")').click(); t(ad('rehberden açılır'), await p.innerText('#oy-soru').then((x) => /birlikler yetmiyor/.test(x)));
    await p.click('#view-oyun .back-btn, #view-oyun [onclick*="_oyunGeri"]'); t(ad('başlıktan geri'), await p.evaluate(() => App._activeView) === 'rehber');
    await p.goto(HOST + '/takildiginizda.html'); t(ad('sitede 32 bağ'), await p.locator('a[href^="/app/#yanlis="]').count() === 32);
    await c.close();
  }));
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
