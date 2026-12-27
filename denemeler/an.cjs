/* Günün anı: her an ve yaşta tek soru; hatırlatmayı bir ana bağlamak; dördüncü hafta sorusu; aradan sonra karşılama; haftalık hedef; site sayfası. */
const { chromium } = require('playwright'), fs = require('fs');
const HOST = process.argv[2] || 'http://localhost:8123', U = HOST.includes('localhost') ? '.html' : '';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const HAFTA = 6048e5, GUN = 864e5;
const veli = (g) => ({ id:'p', name:'ilknur', onboardingComplete:true, activeChildId:'c', anxietyLevel:'low', badges:[], children:[{ id:'c', name:'Deniz', ageGroup:g, programYas:g === 'preschool' ? '48-60' : undefined, supportLevel:'normal', xp:0, completedActivities:[] }] });
(async () => {
  const b = await chromium.launch();
  const ac = async (w, h, K = {}) => { const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block', acceptDownloads:true, timezoneId:'Europe/Istanbul' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => hata.push(e.message)); await p.addInitScript((K) => { if(!sessionStorage.kuruldu){ sessionStorage.kuruldu = 1; for(const k in K) localStorage.setItem('matevde_v2:' + k, JSON.stringify(K[k])); } }, K); return p; };
  const hazir = (p, v) => p.waitForFunction((v) => window.App?._activeView === v, v);
  const tas = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.view.active *, .modal *')].some((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }));
  await Promise.all([
    ...['preschool', 'grade_1', 'grade_2', 'grade_3', 'grade_4'].map(async (g) => {
      const p = await ac(320, 700, { parent:veli(g), a11y_prefs:{ xlarge:g === 'grade_1', contrast:g === 'grade_3', dark:g === 'grade_3' } }); await p.goto(HOST + '/app/'); await hazir(p, 'dashboard');
      t(g + ' Bugün’de altı an', await p.locator('.anlar [data-an]').count() === 6); t(g + ' uzun aradan söz yok', !(await p.locator('.donus').count()));
      for(const k of ['meal', 'commute', 'market', 'waiting', 'bath', 'bedtime']){
        const r = await p.evaluate((k) => { App.show('dashboard'); document.querySelector(`.anlar [data-an="${k}"]`).click(); const n = App._an.L.length, S = [], T = []; for(let i = 0; i < n; i++){ const e = document.getElementById('an-body'); if(e.querySelector('.an-kart details').open) S.push(S[0]); e.querySelector('.an-kart details').open = true; S.push(e.querySelector('h2').textContent); T.push(e.innerText); document.querySelector('#an-body button[onclick="App._anBaska()"]')?.click(); } return { n, S, T, bas:document.querySelector('#an-body h2').textContent }; }, k);
        t(`${g} ${k} en az iki soru`, r.n >= 2 && new Set(r.S).size === r.n); t(`${g} ${k} başa döner`, r.bas === r.S[0]); t(`${g} ${k} metin`, !r.T.some((x) => /undefined|NaN|null/.test(x)));
        const no = +g.at(-1) || 0; t(`${g} ${k} başka sınıfın adımı yok`, !r.T.some((x) => (x.match(/^([1-4])\. sınıf:/gm) || []).length)); t(`${g} ${k} taşma`, !(await tas(p)));
      }
      const id = await p.evaluate(() => App._an.L[App._an.i]); await p.click('button:has-text("Sorduk")');
      t(g + ' kaydedilir', await p.evaluate((id) => App._getChild().completedActivities.includes(id) && App._streakSvc.getWeeklyProgress().thisWeekCount === 1, id)); t(g + ' bitiş', /Bugünlük bu yeter/.test(await p.innerText('#an-body')));
      await p.waitForTimeout(500); await p.evaluate(() => App._closeModal()); await p.waitForTimeout(350); await p.evaluate(() => App._anAc('bedtime')); t(g + ' yapılan sona gider', await p.evaluate((id) => App._an.L.at(-1) === id, id)); await p.context().close();
    }),
    (async () => { // kayıtsız aile, adres
      const p = await ac(360, 740); await p.goto(HOST + '/app/#an=commute'); await hazir(p, 'an'); t('adresten', /Yolda/.test(await p.innerText('.an-kart>small'))); t('sürücü uyarısı', /Direksiyon/.test(await p.innerText('.an-kart .dikkat')) && await p.isVisible('.an-ilk') && !(await p.isVisible('.an-kart .adimlar')));
      await p.click('[data-g="grade_3"]'); t('sınıf seçilir', await p.getAttribute('[data-g="grade_3"]', 'aria-pressed') === 'true' && await p.evaluate(() => App._an.L.every((i) => App._repo.byId(i).ageGroups.includes('grade_3'))));
      await p.click('button:has-text("Sorduk")'); t('kayıtsız bitiş', /Bugünlük/.test(await p.innerText('#an-body'))); await p.click('#an-body button:has-text("Çocuğuma göre başlat")'); await hazir(p, 'onboarding'); t('kayıtsız kurulum', true);
      await p.goto(HOST + '/app/#an=yok'); await p.reload(); await p.waitForFunction(() => window.App?._activeView); t('bozuk adres', await p.evaluate(() => App._activeView !== 'an'));
    })(),
    (async () => { // hatırlatma bir ana bağlanır
      const p = await ac(360, 740, { parent:veli('grade_1') }); await p.goto(HOST + '/app/#an=meal'); await hazir(p, 'an'); await p.click('#an-body .satir'); await p.waitForTimeout(300);
      t('an seçili gelir', await p.isChecked('[name="takvim-an"][value="meal"]') && await p.inputValue('#takvim-saat') === '19:00');
      await p.click('.takvim-an label:has-text("Yatağa girince")'); t('öneri değişir', await p.inputValue('#takvim-saat') === '20:45' && await p.isChecked('[name="takvim-gun"][value="0"]') && !(await p.isChecked('[name="takvim-gun"][value="1"]'))); await p.fill('#takvim-saat', '21:10'); t('takvim taşma', !(await tas(p)));
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('button:has-text("Takvime ekle")')]), ics = fs.readFileSync(await d.path(), 'utf8'), duz = ics.replace(/\r\n /g, '');
      t('ics', /SUMMARY:Yatağa girince: bir matematik sorusu/.test(duz) && /URL:https:\/\/abmato\.com\/app\/#an=bedtime/.test(duz) && /DTSTART:\d{8}T211000/.test(duz) && /BYDAY=MO,TH;/.test(duz)); t('ics satır, ad', ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75) && !/ilknur|Deniz/.test(ics));
      await p.evaluate(() => App.show('progress')); t('kartta an', /Yatağa girince: Pzt, Per · 21:10/.test(await p.innerText('.ritim-ek')));
    })(),
    ...[['uyuyor', 1], ['degis', 1], ['kaldir', 0]].map(async ([y, dur]) => { // dördüncü hafta
      const p = await ac(360, 740, { parent:veli('grade_2'), takvim:{ gunler:[1, 3], saat:'19:00', an:'meal', bitis:Date.now() + 8 * HAFTA - GUN } }); await p.goto(HOST + '/app/'); await hazir(p, 'dashboard');
      t('dördüncü hafta sorusu', /hâlâ uyuyor mu/.test(await p.innerText('.donus')) && /Sofra kurulunca: Sal, Per/.test(await p.innerText('.donus')));
      await p.click(`.donus button[onclick*="${y}"]`); await p.waitForTimeout(250); t(y + ' yanıtı', !(await p.locator('.donus').count()) && await p.evaluate(() => !!App._storage.get('takvim')) === !!dur); t(y + ' pencere', (await p.locator('.takvim').count() > 0) === (y === 'degis'));
      if(y === 'degis') t('eski kayıt uyarısı', /iki kez çalmasın/.test(await p.innerText('.takvim')) && await p.isChecked('[name="takvim-an"][value="meal"]'));
      await p.reload(); await hazir(p, 'dashboard'); t(y + ' bir daha sorulmaz', !(await p.locator('.donus').count()));
    }),
    (async () => { // üçüncü haftada soru yok; aradan sonra karşılama; hedef
      const p = await ac(360, 740, { parent:veli('grade_2'), takvim:{ gunler:[1], saat:'19:00', bitis:Date.now() + 9 * HAFTA + GUN }, weekly_rhythm:{ goal:2, weeks:{ '2026-W01':[new Date(Date.now() - 12 * GUN).toDateString()] } } }); await p.goto(HOST + '/app/'); await hazir(p, 'dashboard');
      const m = await p.innerText('.donus'); t('karşılama', /Yeniden hoş geldiniz/.test(m) && !/gün|hafta|ara ver/.test(m) && await p.locator('.donus').count() === 1); await p.screenshot({ path:'/tmp/abmato-ekran/an-donus.png' });
      await p.click('.donus button'); await hazir(p, 'an'); await p.click('button:has-text("Sorduk")'); await p.waitForTimeout(500); await p.evaluate(() => { App._closeModal(); App.show('dashboard'); }); t('yapınca karşılama gider', !(await p.locator('.donus').count()));
      await p.waitForTimeout(350); await p.evaluate(() => App.show('progress')); await p.click('.ritim-hedef button:has-text("1")'); t('hedef', /Bu hafta tamam/.test(await p.innerText('.view.active .kutu:has(.ritim)')) && await p.evaluate(() => App._streakSvc.getWeeklyProgress().goal) === 1); await p.locator('.kutu:has(.ritim)').first().screenshot({ path:'/tmp/abmato-ekran/an-hedef.png' });
      await p.click('.view.active .ritim-hedef button:has-text("3")'); t('gelişimde hedef', await p.getAttribute('.view.active .ritim-hedef button:has-text("3")', 'aria-pressed') === 'true');
    })(),
    (async () => { // site
      const p = await ac(320, 740); await p.goto(HOST + '/gunun-ani' + U); t('site taşma', !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))); t('site: altı an kapalı durur', await p.locator('details[data-an]').count() === 6 && await p.locator('details[data-an][open]').count() === 0); await p.evaluate(() => document.querySelectorAll('details[data-an]').forEach((d) => { d.open = true; })); const n = await p.locator('[data-yas]:visible').count(); await p.click('[data-y="grade_4"]'); const m = await p.locator('[data-yas]:visible').count(); t('site süzgeç', m > 11 && m < n);
      for(const d of ['okul-oncesi', '1-sinif', '2-sinif', '3-sinif', '4-sinif']){ const r = await p.request.get(`${HOST}/gunun-ani/${d}.pdf`); t('pdf ' + d, r.ok() && (await r.body()).subarray(0, 4).toString() === '%PDF'); }
      await p.click('#market a[href="/app/#an=market"]'); await hazir(p, 'an'); t('siteden uygulamaya', /Alışverişte/.test(await p.innerText('.an-kart>small'))); await p.click('.view.active button[aria-label="Geri"]'); await p.waitForURL(/gunun-ani/); await p.waitForTimeout(200); t('dönüşte sınıf ve açık bölüm durur', await p.getAttribute('[data-y="grade_4"]', 'aria-pressed') === 'true' && await p.locator('#market[open]').count() === 1);
      await p.goto(HOST + '/etkinlikler/a04' + U); t('bunu sorun', /20 liramız var/.test(await p.innerText('.bunu-sor')));
    })(),
  ]);
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
