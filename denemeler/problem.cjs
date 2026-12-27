/* Hikâye Problemleri: türlerin sınıf sınırları ve sağlaması, şerit resmi, ipucu, kayıt, çocuk ekranı. */
const { chromium } = require('playwright'); const HOST = process.argv[2] || 'http://localhost:8123', E = '/tmp/abmato-ekran/prb-';
(async () => {
  const { OBEK, SINIF_TUR, obekTur, problemUret, atolyeKur, resimdenHikaye } = await import('../js/data/problem.js');
  const b = await chromium.launch(), R = [], hata = [], t = (ad, x) => R.push([ad, !!x]);
  // Veri: her sınıfta karşılaştırma, parça–bütün, değişen ve (2’den başlayarak) başlangıç bilinmeyen türler var
  for(const g of [1, 2, 3, 4]){ const S = SINIF_TUR[g]; t(`${g}. sınıf tür dengesi`, S.includes('ek-gel') && S.includes('az-git') && S.includes('fark') && S.includes('par') && (g < 2 || (S.includes('ek-bas') && S.includes('az-bas'))) && Object.keys(OBEK).filter((o) => obekTur(o, g).length).length >= [0, 4, 6, 7, 7][g]); }
  t('tur beş ayrı soru', [1, 2, 3, 4].every((g) => ['karisik', ...(g > 1 ? ['ikiz'] : []), ...Object.keys(OBEK)].filter((o) => !OBEK[o] || obekTur(o, g).length).every((o) => { for(let i = 0; i < 40; i++){ const L = atolyeKur(o, g); if(L.length !== 5 || new Set(L.map((x) => x.soru)).size !== 5) return false; } return true; })));
  const { ACTIVITIES:ET } = await import('../js/data/activities.js'); t('her tür ve sınıfta en az iki etkinlik', [1, 2, 3, 4].every((g) => Object.keys(OBEK).filter((o) => obekTur(o, g).length).every((o) => OBEK[o].etk.map((i) => ET.find((a) => a.id === i)).filter((a) => a.ageGroups.includes('grade_' + g)).length >= 2)));
  t('resimdeki ad şıkkı ele vermez', Array.from({ length:200 }, () => resimdenHikaye(3)).every((x) => !/Elif|Can|Zeynep|Baran|Defne|Mert|Rojin|Ali|Ece|Umut|parkur|Portakal/.test(x.gorsel)));
  t('sayısız anlatımda sayı yok', [1, 2, 3, 4].every((g) => SINIF_TUR[g].every((x) => !/\d/.test(problemUret(x, g).oz))));
  for(const [W, koyu, g] of [[390, 0, 2], [320, 1, 4]]){
    const S = await b.newContext({ viewport:{ width:W, height:844 }, serviceWorkers:'block' }), p = await S.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', (e) => hata.push('JS ' + e.message)); p.on('console', (m) => m.type() === 'error' && hata.push('C ' + m.text()));
    const ad = (x) => `${W} ${x}`, tas = () => p.evaluate(() => [...document.querySelectorAll('.view.active *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.oy-gorsel,.prog-secim'); }).map((e) => e.className || e.tagName).slice(0, 3).join());
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App); await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' });
    await p.evaluate((g) => { App._parent = { name:'Deneme', onboardingComplete:true, parentingStyle:'mixed', badges:[], children:[{ id:'c1', name:'Deniz', ageGroup:'grade_' + g, completedActivities:[], badges:[] }], activeChildId:'c1' }; App._storage.set('parent', App._parent); App.show('games'); }, g);
    if(koyu) await p.evaluate(() => { App._a11ySet('contrast', true); App._a11ySet('dark', true); });
    await p.click('#games-body .oyun-kutu:has-text("Hikâye Problemleri")'); await p.screenshot({ path:`${E}liste-${W}.png`, fullPage:true }); t(ad('liste taşma ' + await tas()), !(await tas()));
    t(ad('çocuğun sınıfı seçili'), await p.getAttribute(`#problem-body .prog-sec:nth-child(${g})`, 'aria-pressed') === 'true'); t(ad('öbek sayısı'), await p.locator('[data-obek]').count() === Object.keys(OBEK).filter((o) => obekTur(o, g).length).length + 2);
    for(const o of Object.keys(OBEK).filter((x) => obekTur(x, g).length)){
      await p.click(`[data-obek="${o}"]`);
      for(let i = 0; i < 5; i++){
        const s = await p.evaluate(() => { const t = App._oyun.L[App._oyun.i]; return { c:t.cevap, serit:!!t.serit, bak:t.bak, tur:t.pt }; }), yaz = async (n) => { for(const c of String(n)) await p.click(`.oy-tus [data-i="${c}"]`); await p.click('.oy-tus .tamam'); };
        if(i === 0 && s.serit){ await p.click('.oy-resim'); t(ad(`${s.tur} şerit açılır, cevap yok`), (await p.locator('.oy-serit svg text:text-is("?")').count()) >= 1 || /kaç/.test(await p.innerHTML('.oy-serit'))); await p.screenshot({ path:`${E}${o}-${W}.png` }); }
        if(i === 1){ await yaz(s.c + 1); t(ad(`${s.tur} ipucu`), (await p.innerText('.oy-geri')).includes(s.bak)); if(s.serit) t(ad(`${s.tur} şerit kendiliğinden`), await p.isVisible('.oy-serit')); await p.screenshot({ path:`${E}${o}-ipucu-${W}.png` }); }
        t(ad(`${o} ${i} taşma ${await tas()}`), !(await tas())); await yaz(s.c); t(ad(`${o} ${i} doğru`), /Doğru|Şimdi oldu/.test(await p.innerText('.oy-geri')));
        if(s.serit) t(ad(`${s.tur} şerit doldu`), !(await p.locator('.oy-serit svg text:text-is("?")').count()));
        if(i === 1) await p.screenshot({ path:`${E}${o}-son-${W}.png` });
        await p.click('.oy-devam');
      }
      t(ad(`${o} bitti`), /Hikâyeler bitti/.test(await p.innerText('#oyun-body'))); t(ad(`${o} etkinlik`), await p.locator('.oy-son .prog-etk').count() >= 2); if(o === 'kiyas') await p.screenshot({ path:`${E}bitis-${W}.png`, fullPage:true });
      await p.click('.oy-son .btn-soft'); t(ad(`${o} kayıt`), /5 sorudan 4 tanesi/.test(await p.innerText(`[data-obek="${o}"]`)));
    }
    const k = await p.evaluate(() => JSON.parse(localStorage.getItem('matevde_v2:parent')).children[0]); t(ad('kayıt haritaya karışmaz'), Object.keys(k.problem[g]).length >= 6 && !k.ciktiOyun);
    // Aynı sayılar, iki hikâye: bir yanlış, sonra doğru; açıklamada iki işlem de yazar
    await p.click('[data-obek="ikiz"]'); for(let i = 0; i < 5; i++){ const { d, bak } = await p.evaluate(() => { const x = App._oyun.L[App._oyun.i]; return { d:x.dogru, bak:x.bak }; }); if(!i){ await p.screenshot({ path:`${E}ikiz-${W}.png`, fullPage:true }); await p.click(`.oy-sec [data-i="${(d + 1) % 3}"]`); t(ad('iki hikâye ipucu'), (await p.innerText('.oy-geri')).includes(bak)); }
      await p.click(`.oy-sec [data-i="${d}"]`); t(ad(`iki hikâye ${i}`), /yol (başka|aynı)/.test(await p.innerText('.oy-geri'))); t(ad(`iki hikâye ${i} taşma ${await tas()}`), !(await tas())); if(!i) await p.screenshot({ path:`${E}ikiz-son-${W}.png`, fullPage:true }); await p.click('.oy-devam'); }
    t(ad('iki hikâye biter'), /Hikâyeler bitti/.test(await p.innerText('.oy-son'))); await p.click('.oy-son .btn-soft'); t(ad('iki hikâye kaydı'), /5 sorudan 4 tanesi/.test(await p.innerText('[data-obek="ikiz"]')));
    await p.evaluate(() => App._problemSinif(1)); t(ad('1. sınıfta dört öbek'), await p.locator('[data-obek]').count() === 5);
    await p.click('[data-obek="karisik"]'); await p.evaluate(() => { const o = App._oyun; while(o.i < 4 || !o.bitti){ if(o.bitti) App._oy('ileri'); else { o.s.y = String(o.L[o.i].cevap); App._oy('kontrol'); } } App._oy('ileri'); }); t(ad('karışık biter'), /Başka bir tür/.test(await p.innerText('.oy-son')) || /BAŞKA BİR TÜR/.test(await p.innerText('.oy-son')));
    await p.click('#view-oyun .nav-action-btn'); t(ad('geri türlere'), await p.isVisible('#problem-body'));
    // Çıktı oyunu: şerit seçenekli soru tek sütun durur, okunan ad resmi anlatır
    await p.evaluate((g) => { const kod = { 2:'MAT.2.2.1', 4:'MAT.4.2.7' }[g]; for(let i = 0; i < 60; i++){ App._okulOyunu(kod); const j = App._oyun.L.findIndex((x) => x.secenek && /og-serit/.test(x.secenek[0])); if(j >= 0){ const o = App._oyun; while(o.i < j){ o.bitti = true; App._oy('ileri'); } break; } } }, g);
    t(ad('şerit seçenek'), await p.locator('.oy-sec.tek svg').count() === 3); t(ad('şerit adı'), /Üstte hepsi|Aradaki fark|parça/.test(await p.getAttribute('.oy-sec.tek button', 'aria-label') || await p.innerHTML('.oy-sec.tek button'))); await p.screenshot({ path:`${E}secenek-${W}.png`, fullPage:true }); t(ad('seçenek taşma ' + await tas()), !(await tas()));
    // Çocuk ekranı
    await p.evaluate(() => { App._kidsMode.enter?.(); App.show('kids'); }); t(ad('çocuk ekranında'), await p.locator('#kids-body button:has-text("Hikâye Problemleri")').count() === 1);
    await S.close();
  }
  { const p = await b.newPage({ viewport:{ width:390, height:844 } }); p.on('pageerror', (e) => hata.push('konuk ' + e.message)); await p.goto(HOST + '/app/#problem=3'); await p.waitForSelector('[data-obek]'); t('siteden 3. sınıf', await p.getAttribute('#problem-body .prog-sec:nth-child(3)', 'aria-pressed') === 'true');
    await p.click('[data-obek="kat"]'); await p.waitForSelector('.oy-tus'); t('kayıtsız kişi oynar', true); await p.evaluate(() => { const o = App._oyun; while(o.i < 4 || !o.bitti){ if(o.bitti) App._oy('ileri'); else { o.s.y = String(o.L[o.i].cevap); App._oy('kontrol'); } } App._oy('ileri'); }); t('kayıtsız biter', await p.isVisible('.oy-son')); await p.close(); }
  await b.close(); const K = R.filter((x) => !x[1]); console.log(`problem: ${R.length - K.length}/${R.length}`); K.forEach((x) => console.log('  ✗', x[0])); [...new Set(hata)].forEach((x) => console.log('  !', x)); process.exit(K.length || hata.length ? 1 : 0);
})();
