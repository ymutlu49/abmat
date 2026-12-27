/* Siteden uygulamaya gidip dönmek: yer, süzgeç, sınıf kaybolmaz. Dar ekranda menü ve klavye. Büyük yazı. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123', U = HOST.includes('localhost') ? '.html' : '';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const yeni = async (b, w, h, k) => { const p = await (await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block' })).newPage(); p.on('pageerror', (e) => hata.push(e.message)); if(k) await p.addInitScript((k) => localStorage.setItem('matevde_v2:parent', JSON.stringify(k)), k); return p; };
const uyg = (p, v) => p.waitForFunction((v) => window.App?._activeView === v, v);
(async () => {
  const b = await chromium.launch();
  const kayit = (g, y) => ({ id:'p', name:'', onboardingComplete:true, activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:g, programYas:y, supportLevel:'normal', xp:0 }] });
  await Promise.all([
    (async () => { // menü
      const p = await yeni(b, 360, 740); await p.goto(HOST + '/');
      const O = []; for(let i = 0; i < 5; i++){ await p.keyboard.press('Tab'); O.push(await p.evaluate(() => !!document.activeElement.closest('.nav-links'))); }
      t('kapalı menü odak almaz', !O.some(Boolean));
      await p.click('.nav-toggle'); await p.waitForTimeout(350); t('menü açılır', await p.locator('.nav-links a').first().isVisible() && await p.locator('.nav-links a').count() <= 7);
      await p.keyboard.press('Escape'); t('Esc kapatır', await p.getAttribute('.nav', 'data-open') === 'false' && await p.evaluate(() => document.activeElement.className === 'nav-toggle'));
    })(),
    (async () => { // bir hafta sonra: kaldığı yer görünür, kırmızı nokta ve suçlama yok
      const K = kayit('grade_2'), g = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10); K.children[0].ciktiOyun = { 'MAT.2.2.1':{ n:1, b:{ a:[2, 0], b:[2, 1] }, s:[[1, 4, g(8)]], t:0, son:g(8) } };
      const p = await yeni(b, 360, 740, K); await p.goto(HOST + '/app/'); await uyg(p, 'dashboard'); await p.waitForTimeout(400); const m = await p.innerText('#dash-body');
      t('dönünce kısa tekrar', /Problem Dedektifi\s+3–5 dk · tekrar/.test(m)); t('dönünce suçlama yok', !/kaçır|unuttun|özledik|neredeydiniz|gün oldu/i.test(m)); t('kırmızı nokta yok', !(await p.locator('#notif-btn').isVisible()));
    })(),
    (async () => { // süzgeç
      const p = await yeni(b, 390, 800); await p.goto(HOST + '/etkinlikler' + U);
      await p.click('[data-filter-age="grade_3"]'); await p.click('[data-hizli="mlz0"]'); await p.click('.suz summary'); const n = await p.innerText('#ac-count');
      t('adrese yazılır', /yas=grade_3&mlz0=1/.test(p.url()));
      await p.locator('.ac-card-wrap a:visible').first().click(); await p.waitForSelector('[data-liste]');
      if(!U){ await p.click('[data-liste]'); await p.waitForSelector('#ac-count'); t('bağlantıyla dönüş', await p.innerText('#ac-count') === n); await p.goBack(); await p.waitForSelector('[data-liste]'); }
      await p.goBack(); await p.waitForSelector('#ac-count'); t('geri tuşuyla dönüş', await p.innerText('#ac-count') === n && await p.getAttribute('[data-hizli="mlz0"]', 'aria-pressed') === 'true');
      await p.goto(HOST + '/etkinlikler' + U + '?yas=yok&konu=%3Cb%3E&yol=yok&n=x'); t('bozuk adres', /268/.test(await p.innerText('#ac-count')));
    })(),
    (async () => { // rehber → masa → geri
      const p = await yeni(b, 360, 740); await p.goto(HOST + '/takildiginizda' + U); t('altı başlık kapalı durur', await p.locator('details.acc.rhb-ic').count() === 6 && await p.locator('details.acc[open]').count() === 0); await p.click('#okul > summary'); await p.click('#yanlis > summary');
      t('tek sınıf görünür', await p.locator('#okul [data-rs]:visible').count() === 1 && await p.locator('#yanlis [data-rs]:visible').count() === 1);
      await p.click('#okul [data-rs-sec="4"]'); t('iki bölüm birden', await p.locator('#yanlis [data-rs="4"]').isVisible());
      const d = p.locator('#okul details:visible').filter({ has:p.locator('summary', { hasText:'Kesirlerle toplama' }) }); await d.locator('summary').click(); await d.locator('a:has-text("Masada göster")').click(); await uyg(p, 'masa');
      await p.goBack(); await p.waitForURL(/takildiginizda/); await p.waitForTimeout(250);
      t('telefon geri tuşu', await p.locator('#okul [data-rs="4"] details[open]').isVisible() && await p.evaluate(() => scrollY) > 500);
      await d.locator('a:has-text("Masada göster")').click(); await uyg(p, 'masa'); await p.click('.view.active button[aria-label="Geri"]'); await p.waitForURL(/takildiginizda/); t('ekrandaki geri', true);
      await p.goto(HOST + '/takildiginizda' + U + '#yanlis-3'); await p.waitForTimeout(150); t('adresten sınıf', await p.locator('#yanlis [data-rs="3"]').isVisible()); if(!await p.locator('#yanlis [data-rs="3"] summary').first().isVisible()) kaldi.push('adresten açılmadı');
      await p.click('#yanlis [data-rs="3"] summary >> nth=0'); await p.click('#yanlis [data-rs="3"] a:has-text("Beş soruyla")'); await uyg(p, 'oyun'); await p.goBack(); await p.waitForURL(/takildiginizda/); t('beş sorudan dönüş', true);
      await p.goto(HOST + '/app/#masa=saat:3'); await uyg(p, 'masa'); await p.goBack(); await p.waitForTimeout(300); t('doğrudan gelen uygulamada kalır', await p.evaluate(() => window.App ? App._activeView === 'splash' : true));
    })(),
    (async () => { // üstteki geri oku: ayrıntıdan listeye, listeden geldiği ekrana; doğrudan açılan ayrıntıdan geldiği ekrana
      const p = await yeni(b, 390, 844, kayit('grade_2')); await p.goto(HOST + '/app/'); await uyg(p, 'dashboard'); const G = '.view.active button[aria-label="Geri"]', v = () => p.evaluate(() => App._activeView);
      for(const [ad, ekran, liste, ic, dogrudan] of [['hesap yolu', 'strategies', '#strategies-body .oyun-kutu', '#strategies-body .str-bas', "App._hesapYolu('make10')"], ['beceri adımı', 'skill', '#skill-body .sb-next-card', '#skill-body .sb-detail', ''], ['rehber', 'rehber', '#rehber-body .oyun-kutu', '#rehber-body .rhb-ic', "App._rehberAc('odev')"]]){
        await p.evaluate((e) => { App._rehber = null; App.show('learn'); App.show(e); }, ekran); await p.locator(liste).first().click(); t(ad + ' açılır', await p.locator(ic).count() === 1);
        await p.click(G); t(ad + ': önce liste', await v() === ekran && await p.locator(liste).count() > 0 && await p.locator(ic).count() === 0); await p.click(G); t(ad + ': sonra geldiği ekran', await v() === 'learn');
        if(dogrudan){ await p.evaluate(dogrudan); t(ad + ' doğrudan', await p.locator(ic).count() === 1); await p.click(G); t(ad + ' doğrudan: geldiği ekran', await v() === 'learn'); } }
      await p.evaluate(() => App.show('skill')); await p.evaluate(() => { document.querySelectorAll('#skill-body details').forEach((d) => { d.open = true; }); }); await p.locator('#skill-body .sb-card:has-text("Onluk kart")').click(); await p.locator('#skill-body [data-sb-open]:has-text("Önce:")').click(); t('önceki adım açılır', /Beşlik kart/.test(await p.innerText('#skill-body h2')));
    })(),
    (async () => { // etkinlikte yaşa göre, büyük yazı
      const p = await yeni(b, 640, 400, kayit('preschool', '48-60')); await p.goto(HOST + '/app/'); await uyg(p, 'dashboard');
      await p.evaluate(() => { App._a11y.set('xlarge', true); App.show('activities'); App._openActivity('u29'); }); await p.waitForTimeout(300);
      t('yaş satırı öne çıkar', /^4 yaş/.test(await p.innerText('.yasa-gore .benim')));
      t('adımlardan önce', await p.evaluate(() => document.querySelector('.yasa-gore').compareDocumentPosition(document.querySelector('.adimlar')) & 4) === 4);
      t('düğmeler içerikle kayar', await p.evaluate(() => document.querySelector('.modal').scrollHeight > document.querySelector('.modal').clientHeight + 200 && document.querySelector('.modal-footer').getBoundingClientRect().top > innerHeight));
      await p.screenshot({ path:'/tmp/abmato-ekran/donus-buyuk.png' });
      await p.evaluate(() => { App._closeModal(); App.show('dashboard'); });
      t('alt menü yazıları ayrık', await p.evaluate(() => { const L = [...document.querySelectorAll('.view.active .nav-btn, .bottom-nav:not([hidden]) .nav-btn')].filter((e) => e.offsetParent).map((e) => { const r = document.createRange(); r.selectNodeContents(e.lastElementChild || e); return r.getBoundingClientRect(); }); return L.length > 4 && L.every((r, i) => !i || r.left < L[i - 1].left || r.left - L[i - 1].right > 2); }));
      await p.setViewportSize({ width:360, height:740 }); await p.evaluate(async () => { App._okulOyunu('MAT.4.4.1'); for(let i = 0; i < 40 && App._oyun.L[App._oyun.i].tip !== 'ayir'; i++) App._okulOyunu('MAT.4.4.1', undefined, true); }); await p.waitForTimeout(300);
      t('kutu adı taşmaz', await p.evaluate(() => [...document.querySelectorAll('.oy-kutular strong')].every((e) => e.scrollWidth <= e.closest('button').clientWidth))); await p.screenshot({ path:'/tmp/abmato-ekran/donus-kutu.png' });
    })(),
    (async () => { // Yapılmadan geçilen öneri sırasını başkasına verir
      const p = await (await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:'block' })).newPage(); p.on('pageerror', (e) => hata.push(e.message)); await p.clock.install({ time:new Date('2027-01-04T18:10:00') }); await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App);
      await p.evaluate(() => { App._parent = { id:'p', name:'', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[] }] }; App._childId = 'c'; });
      const L = []; for(let i = 0; i < 14; i++){ await p.clock.setSystemTime(new Date(2027, 0, 4 + i, 18, 10)); L.push(await p.evaluate(() => { App.show('dashboard'); const d = App._storage.get('bugun').c; return { e:d.e, o:d.o.kod || d.o.tur }; })); }
      const say = (k) => Math.max(...Object.values(L.reduce((T, x) => ({ ...T, [x[k]]:(T[x[k]] || 0) + 1 }), {}))); t('aynı etkinlik en çok iki gün', say('e') <= 2); t('aynı oyun en çok üç gün', say('o') <= 3); t('gün içinde öneri değişmez', await p.evaluate(() => { const a = App._storage.get('bugun').c.e; App.show('games'); App.show('dashboard'); return App._storage.get('bugun').c.e === a; }));
      await p.evaluate(() => { App._getChild().completedActivities = ['a05']; App.show('progress'); }); t('konular kapalı gelir', await p.locator('#prog-body .konu').count() === 1 && !await p.locator('#prog-body .konu').isVisible());
      const adim = (g, id, y) => p.evaluate(([g, id, y]) => { Object.assign(App._getChild(), { ageGroup:g, programYas:y }); App._openActivity(id); return document.querySelector('.modal .adimlar').innerText; }, [g, id, y]);
      t('başka sınıfın adımı görünmez', !/yedişer/.test(await adim('grade_2', 'y10')) && /Altışar ya da yedişer/.test(await adim('grade_3', 'y10')));
      const u = await adim('grade_4', 'y16'); t('iki sınıflı adımda yalnız kendi satırı', /mililitre/.test(u) && !/sınıf|Yarım litreden/.test(u));
      t('5 yaş satırı 3 yaşta çıkmaz', /geriye sayın/.test(await adim('preschool', 'y22', '60-72')) && !/geriye sayın|sınıf/.test(await adim('preschool', 'y22', '36-48'))); await p.context().close();
    })(),
    (async () => { // 3 yaş ailesi: okul çağı başlıkları ve büyük yaşın etkinlikleri öne çıkmaz
      const p = await (await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:'block' })).newPage(); p.on('pageerror', (e) => hata.push(e.message)); await p.clock.install({ time:new Date('2027-01-04T10:10:00') }); await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App);
      await p.evaluate(() => { App._parent = { id:'p', name:'', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Can', ageGroup:'preschool', programYas:'36-48', completedActivities:[], observations:[] }] }; App._childId = 'c'; App._storage.set('parent', App._parent); });
      const BUYUK = ['y07', 'y26', 'y27', 'y23', 'y06', 'y33', 'y36', 'v45', 'u29', 'k07', 'a11']; // etiketinde yalnız 4 yaş ve üstü olanlar
      const L = []; for(let i = 0; i < 12; i++){ await p.clock.setSystemTime(new Date(2027, 0, 4 + i, 10, 10)); L.push(...await p.evaluate(() => { App.show('dashboard'); App.autoplan(); return [App._storage.get('bugun').c.e, ...Object.values(App._storage.get('week_plan'))]; })); }
      t('3 yaşa büyük yaşın etkinliği önerilmez ' + L.filter((x) => BUYUK.includes(x)), !L.some((x) => BUYUK.includes(x)));
      t('haftada üç ayrı konu', await p.evaluate(() => { App.autoplan(); const K = Object.values(App._storage.get('week_plan')).map((id) => App._repo.byId(id).category); return K.length === 3 && new Set(K).size === 3; }));
      await p.evaluate(() => App.show('dashboard')); t('okul öncesinde ödev sorulmaz', !/Ödev/.test(await p.innerText('#dash-body')));
      await p.evaluate(() => App.show('games')); t('okul öncesinde işlem ve problem yok', !/İşlem Kartları|Hikâye Problemleri/.test(await p.innerText('#games-body')) && /Akşam Sorusu/.test(await p.innerText('#games-body')));
      t('uzun başlık kapatma düğmesine girmez', await p.evaluate(() => App._repo.all().filter((a) => { App._openActivity(a.id); const r = document.createRange(); r.selectNodeContents(document.querySelector('.modal .etk-bas h2')); const k = document.querySelector('.modal-close, .modal [aria-label="Kapat"]').getBoundingClientRect(), kesen = [...r.getClientRects()].some((x) => x.right > k.left && x.bottom > k.top && x.top < k.bottom); App._closeModal(); return kesen; }).map((a) => a.id).join()) === '');
      t('3 yaşa her anda en az iki iş', await p.evaluate(() => ['meal', 'commute', 'market', 'waiting', 'bath', 'bedtime'].every((k) => { App._anAc(k); return App._an.L.length > 1; })));
      await p.evaluate(() => App.show('learn')); t('çarpım tablosu kapalı durur', !await p.getByText('Çarpım tablosu').first().isVisible() && await p.getByText('Nasıl anlatayım?').first().isVisible());
      const n = await p.evaluate(() => { App.show('activities'); return App._actListe.length; }); await p.evaluate(() => { while(/Daha fazla/.test(document.getElementById('act-body').innerText)) App._actMore(); }); await p.getByText('Daha büyük yaşlar da').click();
      t('büyük yaşlar istenince gelir', n > 30 && await p.evaluate((n) => App._actListe.length > n + 20, n));
      await p.context().close();
    })(),
  ]);
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
