/* Oyun sonu: takıldığı sorunun benzeri, takıldığı soruların dökümü, uzun oyunda mola. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, ok) => ok ? gecti++ : kaldi.push(ad);
(async () => {
  const b = await chromium.launch();
  const ac = async (w, h, cocuk = { ageGroup:'grade_2' }) => {
    const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => hata.push(e.message));
    if(cocuk) await p.addInitScript((k) => { if(!sessionStorage.k){ sessionStorage.k = 1; localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', completedActivities:[], observations:[], ...k }] })); } }, cocuk);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); return p;
  };
  // Oyunu düğmelerden bağımsız bitirir: hangi soruda takılacağı `kotu` ile verilir.
  const bitir = (p, kod, yas, kotu, dur) => p.evaluate(([kod, yas, kotu, dur]) => {
    App._okulOyunu(kod, yas, true); const o = App._oyun;
    while(o.i < (dur ?? o.L.length)){ const k = kotu === 'hep' || kotu.includes(o.i); o.bitti = true; o.sonuc.push({ harf:o.L[o.i].harf, ilk:!k, ok:!k, atla:false }); App._oy('ileri'); }
    return o.L.length;
  }, [kod, yas, kotu, dur]);
  const kayit = (p) => p.evaluate(() => JSON.stringify([App._parent?.children[0].ciktiOyun, App._storage.get('yarim')]));
  await Promise.all([
    // Bütün oyunlarda her sorunun yeni bir benzeri bulunur
    (async () => {
      const p = await ac(390, 800);
      const r = await p.evaluate(async () => {
        const kok = document.querySelector('script[type=module][src]').src.replace(/js\/.*$/, ''), M = await import(kok + 'js/data/oyunlar.js');
        const yok = [], ayni = [], harf = [], tip = []; let n = 0, tek = 0;
        for(const [k, o] of Object.entries(M.OYUN)) for(const y of o.t ? [undefined] : Object.keys(o.yas)) for(const s of M.oyunKur(k, y)){
          if(s.tip === 'yap') continue;
          n++; const [x] = M.benzerSorular(k, y, [s]), ad = k + (y || '') + s.harf;
          if(!x){ yok.push(ad); continue; }
          if(x.harf !== s.harf) harf.push(ad); if(x.tip !== s.tip) tip.push(ad);
          const iz = (q) => JSON.stringify([q.soru, q.gorsel, q.cevap, q.hedef, q.dogru, q.secenek, q.ogeler, q.oge, q.cift]);
          if(iz(x) === iz(s)){ tek++; if(new Set(Array.from({ length:30 }, () => iz(M.turlar(k, y)[s.harf]()))).size > 1) ayni.push(ad); }
        }
        return { n, tek, yok, ayni, harf, tip };
      });
      t('600’den çok soru denendi: ' + r.n, r.n > 600); t('tek hâli olan soru az: ' + r.tek, r.tek < r.n * .05); t('benzeri olmayan soru: ' + r.yok, !r.yok.length); t('aynı soru gelmez: ' + r.ayni, !r.ayni.length); t('aynı bileşen: ' + r.harf, !r.harf.length); t('başka türde benzer az: ' + r.tip, r.tip.length <= r.n * .03);
      await p.context().close();
    })(),
    ...[[320, 640], [390, 800], [820, 1180]].map(async ([w, h]) => {
      const p = await ac(w, h), ad = (x) => w + ' ' + x;
      await bitir(p, 'MAT.2.2.2', undefined, [1, 4]);
      const on = p.locator('.oy-yol.on');
      t(ad('tek öne çıkan: benzer'), await on.count() === 1 && /Takıldığın 2 soru\s*🔁 Benzerini dene/.test(await on.innerText()));
      t(ad('taşma yok'), await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.click('.oy-nasil summary'); await p.click('.oy-nasil summary:has-text("Takıldığı sorular")');
      t(ad('takıldığı iki soru'), await p.locator('.oy-takil li').count() === 2 && await p.locator('.oy-takil li').first().isVisible() && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const once = await kayit(p), harf = await p.evaluate(() => App._oyun.L.filter((_, i) => i === 1 || i === 4).map((x) => x.harf).join());
      await on.click(); await p.waitForTimeout(100);
      t(ad('iki soruluk tur'), await p.evaluate(() => App._oyun.benzer && App._oyun.L.map((x) => x.harf).join()) === harf && await p.locator('.oy-ilerleme i').count() === 2);
      await p.evaluate(() => { const o = App._oyun; while(o.i < o.L.length){ o.bitti = true; o.sonuc.push({ harf:o.L[o.i].harf, ilk:true, ok:true, atla:false }); App._oy('ileri'); } });
      t(ad('kayda girmez'), await kayit(p) === once);
      t(ad('ikinci tur önerilmez'), !await p.locator('.oy-yol.on').count() && !/Bir adım ileri|Benzerini dene|Düşündüren/.test(await p.innerText('#oyun-body')));
      await bitir(p, 'MAT.2.2.2', undefined, 'hep'); t(ad('zorlanana benzer değil kolayı'), await on.count() === 1 && /Daha kolay/.test(await on.innerText()) && !/Benzerini dene/.test(await p.innerText('#oyun-body')));
      await bitir(p, 'MAT.2.2.2', undefined, []); t(ad('hepsini bilene ilerisi'), /Bir adım ileri/.test(await on.innerText()) && !/Benzerini dene|Takıldığı/.test(await p.textContent('#oyun-body')));
      // Mola
      const n = await bitir(p, 'MAT.2.2.1', undefined, [], 4); t(ad('on soruluk oyun'), n === 10);
      await p.evaluate(() => App._oy('sec', 0)); const mola = p.locator('button:has-text("Mola verelim")');
      const bit = () => p.evaluate(() => { const o = App._oyun; o.bitti = true; o.dur = -1; o.mesaj = ''; o.sonuc[o.i] = { harf:o.L[o.i].harf, ilk:true, ok:true, atla:false }; App._oy('sec', 0); App.show('oyun'); });
      await p.evaluate(() => { App._oyun.sonuc.length = 4; }); await bit(); t(ad('beşinci soruda mola'), await mola.count() === 1);
      await mola.click(); await p.waitForTimeout(100); t(ad('mola: oyundan çıktı'), await p.evaluate(() => !App._oyun && App._storage.get('yarim')?.i === 5));
      await p.evaluate(() => App._okulOyunu('MAT.2.2.1')); t(ad('altıncı sorudan sürer'), await p.evaluate(() => App._oyun.i === 5 && App._oyun.sonuc.length === 5)); await bit(); t(ad('altıncıda mola yok'), !await mola.count());
      await p.context().close();
    }),
    // Okul öncesi ve kayıtsız aile
    (async () => {
      const p = await ac(360, 740, { ageGroup:'preschool', programYas:'48-60' }); await bitir(p, 'MAB.1', '48-60', [0]);
      t('okul öncesi: benzer', /Takıldığın 1 soru/.test(await p.innerText('.oy-yol.on'))); await p.click('.oy-yol.on'); t('okul öncesi: yaşı korunur', await p.evaluate(() => App._oyun.benzer && App._oyun.yas === '48-60')); await p.context().close();
      const m = await ac(360, 740, null); await bitir(m, 'MAT.1.1.3', undefined, [0]); t('kayıtsız: benzer', /Benzerini dene/.test(await m.innerText('.oy-yol.on'))); await m.click('.oy-yol.on'); t('kayıtsız: açılır', await m.evaluate(() => App._oyun?.benzer === true)); await m.context().close();
    })(),
  ]);
  await b.close();
  console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata);
})();
