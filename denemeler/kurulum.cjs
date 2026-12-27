/* Kurulum, profil düzenleme, yarım kalan oyun ve oyun ekranında hiçbir şeyin menü altında kalmaması.
   Kullanım: node denemeler/kurulum.cjs [adres] */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123', E = '/tmp/abmato-ekran/kurulum-';
let ok = 0; const kaldi = [], hata = [], t = (ad, k) => { k ? ok++ : kaldi.push(ad); };
(async () => {
  const b = await chromium.launch();
  const ac = async (w, h, ek = {}) => { const c = await b.newContext({ viewport:{ width:w, height:h }, locale:'tr-TR', serviceWorkers:'block', ...ek }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => hata.push(e.message)); return p; };
  const sec = (p, v) => p.check(`[name=sinif][value="${v}"]`, { force:true });
  const tasma = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  for(const [w, h, kr] of [[360, 740, 0], [320, 568, 1]]){
    const p = await ac(w, h), ad = (x) => `${w} ${x}`;
    await p.goto(HOST + '/app/'); t(ad('siyah çerçeve yok'), await p.evaluate(() => { const r = document.getElementById('app').getBoundingClientRect(); return r.left === 0 && r.top === 0 && r.width === innerWidth; }));
    if(kr) await p.evaluate(() => { App._a11y.toggle('contrast'); App._a11y.toggle('dark'); });
    await p.click('text=Hemen Başla'); await p.waitForSelector('#ob-cname');
    // Önce ad yazılır, sonra sınıf seçilir: ad silinmez
    await p.fill('#ob-cname', 'Deniz'); await p.click('button:has-text("Başlayalım")'); t(ad('sınıf istenir'), /yaş ya da sınıf seçin/.test(await p.innerText('#ob-uyari')));
    await sec(p, 'grade_2'); t(ad('ad durur'), await p.inputValue('#ob-cname') === 'Deniz'); await p.waitForTimeout(350), await p.screenshot({ path:`${E}${w}.png` }); t(ad('kurulum taşmaz'), !await tasma(p));
    await p.click('button:has-text("Başlayalım")'); await p.waitForSelector('.bugun'); t(ad('adsız ebeveyn'), !/,\s*$/.test((await p.innerText('#dash-body h1')).trim()) && !/undefined/.test(await p.innerText('#dash-body')));
    await p.waitForTimeout(2200); t(ad('üstüne pencere açılmaz'), !await p.locator('.modal').count());
    // Profil: ad ve sınıf düzenlenir, kayıtlar kalır
    await p.evaluate(() => { const c = App._getChild(); c.completedActivities = ['a01']; App.show('profile'); }); await p.click('#prof-body [aria-label*="sınıfını düzenle"]'); t(ad('sınıfı seçili'), await p.isChecked('[name=sinif][value=grade_2]')); await p.fill('#cocuk-ad', 'Deniz Ada'); await sec(p, 'grade_3'); await p.waitForTimeout(350), await p.screenshot({ path:`${E}duzenle-${w}.png` }); await p.click('.modal button:has-text("Kaydet")');
    t(ad('düzenlendi'), await p.evaluate(() => { const c = JSON.parse(localStorage['matevde_v2:parent']).children[0]; return c.name === 'Deniz Ada' && c.ageGroup === 'grade_3' && c.completedActivities.length === 1; }));
    await p.click('text=Adımı ekle'); await p.fill('#veli-ad', 'Umut'); await p.click('.modal button:has-text("Kaydet")'); t(ad('ebeveyn adı'), /Umut/.test(await p.innerText('.prof-ust h1')));
    await p.click('text=Çocuk ekle'); await p.fill('#cocuk-ad', 'Ekin'); await sec(p, '36-48'); await p.click('.modal button:has-text("Ekle")'); t(ad('ikinci çocuk'), await p.evaluate(() => App._parent.children.length === 2 && App._getChild().programYas === '36-48' && App._getChild().ageGroup === 'preschool')); await p.waitForTimeout(350), await p.screenshot({ path:`${E}profil-${w}.png` }); t(ad('profil taşmaz'), !await tasma(p)); t(ad('düzenleyici bağlantısı ailede yok'), !/düzenleyici/.test(await p.innerText('#prof-body')));
    await p.evaluate(() => App._setActiveChild(App._parent.children[0].id));

    // Oyun: cevaptan sonra açıklama ve düğme görünür, üstlerini bir şey örtmez
    await p.evaluate(() => App._okulOyunu('MAT.3.2.2'));
    const gorunur = () => p.evaluate(() => ['.oy-geri', '.oy-devam'].every((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), x = r.left + r.width / 2; if(r.top < 0 || r.bottom > innerHeight + 1) return false; const u = document.elementFromPoint(x, r.top + r.height / 2); return e === u || e.contains(u); }));
    const cevapla = () => p.evaluate(() => { const o = App._oyun, x = o.L[o.i]; for(let n = 0; n < 6 && !o.bitti; n++){ if(x.tip === 'sec') App._oy('sec', x.dogru); else if(x.tip === 'sayi'){ String(x.cevap).split('').forEach((r) => App._oy('tus', r)); App._oy('kontrol'); } else if(x.tip === 'cok'){ x.dogru.forEach((i) => App._oy('cok', i)); App._oy('kontrol'); } else if(x.tip === 'sira'){ x.ogeler.forEach((_, i) => App._oy('sira', i)); App._oy('kontrol'); } else if(x.tip === 'esle') x.cift.forEach((_, i) => { App._oy('sol', i); App._oy('sag', i); }); else if(x.tip === 'ayir') x.oge.forEach((g) => App._oy('ayir', g[1])); else break; } return o.bitti; });
    let n = 0, gor = 0; const toplam = await p.evaluate(() => App._oyun.L.length);
    t(ad('oyunda menü çekilir'), await p.evaluate(() => document.getElementById('bnav').hidden));
    for(let i = 0; i < 3; i++){ if(await cevapla()){ n++; if(await gorunur()) gor++; else await p.waitForTimeout(350), await p.screenshot({ path:`${E}ortulu-${w}-${i}.png` }); } await p.click('.oy-devam'); }
    t(ad(`düğme ve açıklama görünür ${gor}/${n}`), n === 3 && gor === 3); await p.waitForTimeout(350), await p.screenshot({ path:`${E}oyun-${w}.png` });
    // Yarıda çıkan aynı sorudan sürer
    const soru = await p.innerText('#oy-soru'); await p.click('#view-oyun [aria-label="Geri"], #view-oyun .nav-action-btn'); await p.evaluate(() => App.show('dashboard')); t(ad('menü geri gelir'), await p.isVisible('#bnav')); t(ad('Bugün’de yarım oyun'), /^Yarım kaldı\s+\S/i.test((await p.innerText('.oy-surdur')).replace(/^\S+\s+(?=Yarım)/, ''))); await p.waitForTimeout(350), await p.screenshot({ path:`${E}bugun-${w}.png` });
    await p.reload(); await p.waitForSelector('.oy-surdur'); await p.evaluate(() => { App._childId = App._parent.children[0].id; App.show('dashboard'); }); await p.click('.oy-surdur'); t(ad('kaldığı sorudan'), await p.innerText('#oy-soru') === soru && await p.evaluate(() => App._oyun.i === 3 && App._oyun.sonuc.length === 3));
    for(let i = 3; i < toplam; i++){ await cevapla(); await p.click('.oy-devam'); }
    t(ad('oyun biter, menü gelir'), /Oyun bitti/.test(await p.innerText('#oyun-body')) && await p.isVisible('#bnav')); t(ad('kayıt tam'), await p.evaluate(() => { const d = App._getChild().ciktiOyun['MAT.3.2.2']; return d.n === 1 && !App._storage.get('yarim'); }));
    await p.evaluate(() => App._okulOyunu('MAT.3.2.2')); t(ad('biten oyun baştan'), await p.evaluate(() => App._oyun.i === 0));
    // Oyunlar da sayılır
    await p.evaluate(() => { App._oyun = null; App.show('progress'); document.querySelectorAll('#prog-body details').forEach((x) => { x.open = true; }); }); const g = await p.innerText('#prog-body'); t(ad('Gelişim oyunu sayar'), /1 etkinlik, 1 oyun/.test(g) && /Son oyunlar/i.test(g)); await p.waitForTimeout(350), await p.screenshot({ path:`${E}gelisim-${w}.png` }); t(ad('gelişim taşmaz'), !await tasma(p));
    await p.evaluate(() => { App._getChild().ageGroup = 'grade_1'; App._yolAc(); }); await p.click('#yol-body .yas-sec summary'); t(ad('harita öbür sınıfı söyler'), await p.locator('.yol-say').count() === 1 && /^3\. sınıf/.test(await p.innerText('.prog-sec:has(.yol-say)')) && await p.isVisible('.yol-say')); await p.waitForTimeout(350), await p.screenshot({ path:`${E}harita-${w}.png` });
    // Kaygı soruları: ad klavyeye ve ekran okuyucuya açık, yanıt karşılık bulur
    await p.evaluate(() => { App.show('dashboard'); App._openAnxAssessment(); }); t(ad('tek soru, beş yanıt'), await p.locator('.kaygi h2').count() === 1 && await p.locator('.kaygi-sec button').count() === 5 && /^1 \/ 8/.test(await p.innerText('.kaygi')) && /tanı koymaz/.test(await p.innerText('.kaygi'))); t(ad('odak soruda'), await p.evaluate(() => document.activeElement.matches('.kaygi h2')));
    await p.click('.kaygi-sec button:has-text("Kararsızım")'); t(ad('sıradaki soru'), /^2 \/ 8/.test(await p.innerText('.kaygi'))); await p.click('.modal-footer button:has-text("Önceki soru")'); t(ad('önceki yanıt durur'), await p.innerText('.kaygi-sec [aria-pressed]') === 'Kararsızım' && /^1 \/ 8/.test(await p.innerText('.kaygi')));
    for(const ters of await p.evaluate(() => App._anxQs.map((q) => q.rev))) await p.getByRole('button', { name:ters ? 'Hiç katılmıyorum' : 'Tamamen katılıyorum', exact:true }).click(); const y = await p.innerText('.modal'); t(ad('gergin ebeveyne karşılık'), /gerildiğinizi belirttiniz/.test(y) && /Bugün için/i.test(y) && /Nefes molası/.test(y)); await p.waitForTimeout(350), await p.screenshot({ path:`${E}kaygi-${w}.png` });
    t(ad('bugünün etkinliği kısa'), await p.evaluate(() => { const d = App._storage.get('bugun')[App._childId]; return App._repo.byId(d.e).dur <= 5; }));
    await p.context().close();
  }
  { // Çok büyük yazı: hiçbir sayı ortadan bölünmez
    const p = await ac(360, 740); await p.goto(HOST + '/app/'); await p.evaluate(() => { App._a11y.toggle('large'); App._a11y.toggle('xlarge'); }); let bolunen = [];
    for(const k of ['MAT.4.1.3', 'MAT.4.1.2', 'MAT.4.2.4', 'MAT.3.1.3', 'MAT.4.1.13', 'MAT.4.2.3']) bolunen = bolunen.concat(await p.evaluate((kod) => { const L = []; App._okulOyunu(kod); const o = App._oyun; for(o.i = 0; o.i < o.L.length; o.i++){ const x = o.L[o.i]; if(x.tip !== 'sec') continue; o.s = { elendi:[] }; o.bitti = false; App.show('oyun'); for(const e of document.querySelectorAll('.oy-sec button')){ const w = document.createTreeWalker(e, 4); let n; while(n = w.nextNode()) for(const m of n.data.matchAll(/\d+/g)){ const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if(r.getClientRects().length > 1) L.push(kod + ' ' + m[0]); } if(e.scrollWidth > e.clientWidth + 1) L.push(kod + ' taşma ' + e.innerText); } } App._oyun = null; return L; }, k));
    t('sayılar bölünmez ' + bolunen.slice(0, 4), !bolunen.length); await p.context().close();
  }
  { // Telefona kurma daveti: ilk kayıttan sonra, menünün üstünde; oyunda ve çocuk modunda yok; “Sonra” diyene yeniden sorulmaz
    const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
    for(const [ad, w, iri, ek] of [['iPhone', 390, 0, { userAgent:UA }], ['Android, çok büyük yazı', 320, 1, {}]]){
      const p = await ac(w, 740, ek), git = async () => { await p.goto(HOST + '/app/?n=' + Math.random()); await p.waitForFunction(() => window.App?._activeView); if(iri) await p.evaluate(() => dispatchEvent(new Event('beforeinstallprompt', { cancelable:true }))); await p.waitForTimeout(500); }, C = p.locator('#pwa-install-banner');
      await git(); t(`${ad}: ilk açılışta davet yok`, !await C.isVisible());
      await p.evaluate((y) => { localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[] }] })); if(y) localStorage.setItem('matevde_v2:a11y_prefs', '{"xlarge":true}'); }, iri);
      await git(); await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(400); t(`${ad}: kayıt yokken davet yok`, !await C.isVisible());
      await p.evaluate(() => { App._getChild().completedActivities.push('a05'); App.show('dashboard'); }); await p.waitForTimeout(600); t(`${ad}: kayıttan sonra davet`, await C.isVisible());
      t(`${ad}: menüyü ve kendi yazısını örtmez`, await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), k = r('#pwa-install-banner'), y = r('#pwa-install-banner strong'), a = r('#pwa-install-banner small'), d = r('.alt-dug'); return k.bottom <= r('#bnav').top && k.left >= 0 && k.right <= innerWidth && (d.top >= a.bottom || d.left >= Math.max(y.right, a.right)); }));
      await p.evaluate(() => App._okulOyunu('MAT.2.2.1')); await p.waitForTimeout(400); t(`${ad}: oyunda davet yok`, !await C.isVisible()); await p.evaluate(() => { App._oyun = null; App.show('profile'); }); t(`${ad}: Profil’de durur`, await p.isVisible('#pwa-install-row button'));
      if(!iri){ await p.click('#pwa-install-row button'); t(`${ad}: adımlar açılır`, /Ana Ekrana Ekle/.test(await p.innerText('.modal'))); await p.click('.modal [aria-label="Kapat"]'); }
      await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(400); await C.locator('text=Sonra').click(); await p.waitForTimeout(450); await git(); await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(400); t(`${ad}: “Sonra” diyene yeniden sorulmaz`, !await C.isVisible()); await p.context().close(); }
  }
  { // Kayıtta tek zorunlu soru, tek isteğe bağlı alan; seçilen yaş aynı adla geri söylenir. “Dokunarak say”: işaret konur, sayı söylenmez
    const p = await ac(320, 640); await p.goto(HOST + '/app/'); await p.click('text=Hemen Başla'); t('kayıtta tek yazı alanı', await p.locator('#ob-body input.input').count() === 1); await sec(p, '60-72'); await p.click('button:has-text("Başlayalım")'); await p.waitForSelector('.bugun'); t('seçilen yaş yazar', /Çocuğum · 5 yaş/.test(await p.innerText('.selam')));
    let bul = false; for(let i = 0; i < 12 && !bul; i++) bul = await p.evaluate(() => { App._okulOyunu('MAB.1', '60-72', true); const n = App._oyun.L.findIndex((x) => /dokunarak say/.test(x.soru)); if(n < 0) return false; App._oyun.i = n; App.show('oyun'); return true; }); t('dokunarak say sorusu var', bul);
    const N = p.locator('.oy-gorsel.dokun .og-emoji>span'), n = await N.count(), k = await N.first().boundingBox(); t('saymaya yetecek büyüklük', n > 1 && k.width >= 44 && k.height >= 44); t('sayma resmi taşmaz', !await tasma(p) && await p.evaluate(() => { const e = document.querySelector('.oy-gorsel'); return e.scrollWidth <= e.clientWidth + 1; }));
    await N.nth(0).click(); await N.nth(1).click(); t('sayılan işaretlenir', await p.locator('.sayildi').count() === 2); await N.nth(1).click(); t('işaret geri alınır', await p.locator('.sayildi').count() === 1 && !await p.evaluate(() => App._oyun.bitti)); await p.context().close();
  }
  { // Yavaş bağlantı: uygulama gelmeden dokunulan düğme unutulmaz
    const p = await ac(390, 800); await p.route('**/js/main.js*', async (r) => { await new Promise((x) => setTimeout(x, 1500)); r.continue(); });
    await p.goto(HOST + '/app/', { waitUntil:'commit' }); await p.click('text=Hemen Başla'); t('dokununca “Açılıyor…”', /Açılıyor/.test(await p.innerText('#view-splash'))); await p.waitForSelector('#ob-cname'); t('gelince kurulum açılır', await p.isVisible('#ob-cname')); t('düğme eski hâline döner', /Hemen Başla/.test(await p.evaluate(() => document.getElementById('view-splash').textContent))); await p.context().close();
  }
  { // Kurulumdan önce tek soru: iki dokunuşta soru ekranda, sonra kurulum
    for(const [w, h] of [[320, 568], [390, 800]]){ const p = await ac(w, h); await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._anIlk); t(w + ' açılışta iki yol da görünür', await p.evaluate(() => [...document.querySelectorAll('#view-splash button')].filter((b) => /Hemen Başla|Önce bir soru/.test(b.textContent)).every((b) => b.getBoundingClientRect().bottom <= innerHeight)));
      await p.click('text=Önce bir soru göster'); t(w + ' soru ekranda', /\?/.test(await p.innerText('#an-body .an-soru h2'))); await p.click('#an-body [data-g="grade_3"]'); await p.click('text=Sorduk'); await p.click('text=Çocuğuma göre başlat'); await p.waitForSelector('#ob-cname'); t(w + ' oradan kurulum', await p.isVisible('#ob-cname')); await p.context().close(); }
    const p = await ac(390, 800); await p.route('**/js/main.js*', async (r) => { await new Promise((x) => setTimeout(x, 1200)); r.continue(); }); await p.goto(HOST + '/app/', { waitUntil:'commit' }); await p.click('text=Önce bir soru göster'); await p.waitForSelector('#an-body .an-soru'); t('erken dokunuş unutulmaz', true); await p.context().close();
  }
  { // Saat 00.30: “Günaydın” denmez, akşam öyküsü öndedir; dünkü bildirim adını söylediği öyküyü açar
    const p = await ac(390, 800); await p.clock.install({ time:new Date('2027-01-12T00:30:00') }); await p.goto(HOST + '/app/'); await p.click('text=Hemen Başla'); await sec(p, 'grade_1'); await p.click('button:has-text("Başlayalım")'); await p.waitForSelector('.bugun');
    t('gece selamı', /İyi geceler/.test(await p.innerText('#dash-body h1'))); t('gece akşam öyküsü önde', await p.getAttribute('.bugun [data-bugun]', 'data-bugun') === 'aksam');
    const q = await p.evaluate(() => { App._bildirimAc('aksam:q-yol'); return document.querySelector('.aksam-oyku h1').textContent; }); t('bildirim doğru öyküyü açar', q === 'Kısa Yol'); await p.context().close();
  }
  await b.close(); console.log('geçti', ok, 'kaldı', kaldi, 'hata', hata.slice(0, 4)); process.exit(kaldi.length || hata.length ? 1 : 0);
})().catch((e) => { console.log('ÇÖKTÜ HATA', e.message, 'kaldı', kaldi, hata.slice(0, 3)); process.exit(1); });
