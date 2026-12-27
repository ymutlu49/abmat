/* Diskalkuli rehberi, Hesap yolları, Yer Sayı Doğrusu: içerik, işaret → öğretmene not, kayıtsız aile, site sayfası */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const Y = ['preschool', 'grade_1', 'grade_2', 'grade_3', 'grade_4'];
const tasma = (p) => p.evaluate(() => [...document.querySelectorAll('.view.active *, main *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.right > innerWidth + 1; }).map((e) => e.className || e.tagName).slice(0, 2));
const YASAK = { test:(s) => !!Y2(s) }, Y2 = (s) => s.match(/undefined|\bNaN\b|\[object/) || s.match(/kırmızı bayrak|kazanım|ondalık|strateji|\brisk/i);
(async () => {
  const b = await chromium.launch();
  await Promise.all([[340, 0], [390, 1], [820, 0]].map(async ([w, koyu]) => {
    const p = await (await b.newContext({ viewport:{ width:w, height:900 }, serviceWorkers:'block', permissions:['clipboard-read', 'clipboard-write'] })).newPage(), ad = (x) => `${w} ${x}`; p.on('pageerror', (e) => hata.push(e.message));
    // kayıtsız aile siteden gelir
    await p.goto(HOST + '/app/#diskalkuli'); await p.waitForFunction(() => window.App?._activeView === 'dyscalculia'); await p.waitForTimeout(300);
    await p.locator('#dysc-body summary', { hasText:'Bu yaşta olağan mı?' }).click(); t(ad('kayıtsız: sınıf seçimi'), await p.locator('#dysc-body .rhb-sinif button').count() === 5);
    await p.locator('#dysc-body .rhb-sinif button', { hasText:'4. sınıf' }).click(); t(ad('kayıtsız: 4. sınıf'), (await p.innerText('#dysc-body')).includes('48 + 35 için 713'));
    // kayıtlı aile
    for(const y of Y){
      await p.evaluate(([y, koyu]) => { App._closeModal(); localStorage.clear(); localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Zerrin', ageGroup:y, completedActivities:[], observations:[] }] })); if(koyu) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify({ contrast:true, dark:true })); }, [y, koyu]);
      await p.goto('about:blank'); await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView === 'dashboard'); await p.evaluate(() => App.show('dyscalculia')); await p.waitForTimeout(150);
      await p.evaluate(() => document.querySelectorAll('#dysc-body details').forEach((d) => d.open = true));
      const m = await p.innerText('#dysc-body'); t(ad(`${y} metin ${Y2(m)}`), !YASAK.test(m) && m.indexOf('Sık görülür, endişelenmeyin') < m.indexOf('Aylardır sürüyorsa not alın'));
      t(ad(`${y} taşma ${await tasma(p)}`), !(await tasma(p)).length); t(ad(`${y} sınıf seçimi yok`), await p.locator('#dysc-body .rhb-sinif').count() === 0);
      t(ad(`${y} not gizli`), await p.locator('#dk-not').isHidden()); const n = await p.locator('#dk-liste input').count(); t(ad(`${y} madde ${n}`), n >= 4);
      await p.locator('#dk-liste label').nth(1).click(); const madde = (await p.locator('#dk-liste label').nth(1).innerText()).trim(), not = await p.innerText('#dk-not [data-kopya]');
      t(ad(`${y} not: ${not}`), not.toLocaleLowerCase('tr').includes(madde.toLocaleLowerCase('tr')) && !not.includes('Zerrin') && /görüyor musunuz\?$/.test(not) && !/görüşün|başvur/.test(not));
      await p.locator('#dk-liste label').nth(1).click(); t(ad(`${y} geri alınca gizli`), await p.locator('#dk-not').isHidden());
      if(y === 'grade_2'){ await p.locator('#dk-liste label').nth(0).click(); await p.waitForTimeout(100); await p.screenshot({ path:`/tmp/abmato-ekran/dk-${w}.png`, fullPage:false }); await p.locator('#dk-not button', { hasText:'Görüşme' }).click(); await p.waitForTimeout(250);
        t(ad('nota eklendi'), await p.evaluate(() => App._activeView === 'teacher' && /10’a kadar olan toplamaları/.test(document.getElementById('teacher-notes').innerText)));
        // hesap yolları
        await p.evaluate(() => App.show("strategies")); await p.waitForTimeout(450); const s = await p.innerText('#strategies-body'); t(ad('yollar yaşa göre'), s.indexOf('Zerrin için') === s.search(/Zerrin için/) && s.includes('Zerrin için') && s.indexOf('Parmakla Hesapla') < s.indexOf('Öbür yollar') && s.indexOf('Araya Ekle') > s.indexOf('Öbür yollar'));
        await p.screenshot({ path:`/tmp/abmato-ekran/yol-${w}.png` });
        for(const id of ['finger_count', 'count_on', 'doubles', 'make10', 'chunking', 'think_add', 'add_up', 'shift', 'double_mul', 'known_mul', 'reverse_mul']){ await p.evaluate((id) => App._hesapYolu(id), id); await p.evaluate(() => document.querySelectorAll('#strategies-body details').forEach((d) => d.open = true)); const x = await p.innerText('#strategies-body'), T = await tasma(p);
          t(ad(`${id} ${Y2(x)} ${T}`), !YASAK.test(x) && !T.length && /= \?/.test(x) && !/\d[+×÷]\d|"/.test(x) && /Neye dayanıyor/.test(x)); t(ad(id + ' masa'), id === 'finger_count' || id === 'chunking' || await p.locator('#strategies-body [onclick*="_masaKisa"]').count() === 1); if(id === "make10") await p.waitForTimeout(400), await p.screenshot({ path:`/tmp/abmato-ekran/yol10-${w}.png` }); }
        await p.locator('#strategies-body .btn-primary').click(); t(ad('denendi'), await p.evaluate(() => JSON.parse(localStorage.getItem('matevde_v2:strategies_done') || '[]').length === 1));
        await p.evaluate(() => App.show('embodied')); await p.waitForTimeout(100); const e = await p.innerText('#embodied-body'), T = await tasma(p); t(ad(`yer ${T}`), !YASAK.test(e) && !T.length && !/"|—|\d-\d/.test(e) && (e.match(/\n\d\. /g) || []).length === 5); await p.screenshot({ path:`/tmp/abmato-ekran/yerd-${w}.png` });
      }
    }
    // bölümlerdeki düğmeler açılıyor
    for(const [is, v] of [["App._openMagnitude()", 'magnitude'], ["App._openStructSub()", 'struct-sub'], ["App._hesapYolu('make10')", 'strategies'], ["App._openFact()", 'fact'], ["App.show('embodied')", 'embodied'], ["App.show('sayidogrusu')", 'sayidogrusu']]){ await p.evaluate(() => { App.show('dyscalculia'); document.querySelectorAll('#dysc-body details').forEach((d) => d.open = true); }); await p.locator(`#dysc-body [onclick="${is}"]`).first().click(); await p.waitForTimeout(60); t(ad(v), await p.evaluate(() => App._activeView) === v); }
    // site
    await p.goto(HOST + '/diskalkuli.html'); await p.evaluate(() => document.querySelectorAll('details').forEach((d) => d.open = true)); await p.waitForTimeout(200); const sm = await p.innerText('main'); t(ad(`site ${Y2(sm)}`), !YASAK.test(sm) && !(await tasma(p)).length && (await p.locator('details.rhb').count()) === 5 && (await p.locator('#ram').count()) === 1);
    await p.screenshot({ path:`/tmp/abmato-ekran/dksite-${w}.png` });
  }));
  console.log(`geçti ${gecti} kaldı`, kaldi, 'hata', hata.slice(0, 5)); await b.close(); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
