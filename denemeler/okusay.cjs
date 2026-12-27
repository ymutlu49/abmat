/* ABMATO ↔ OkuSay: önce öykü, sonra evde. Uygulamadaki ekran ve satırlar, sitedeki sayfa, öteki siteler için bağ dosyası.
   OkuSay’a hiç bağlanılmaz: açılan adres yakalanır, yerine boş sayfa konur.   node denemeler/okusay.cjs [adres] */
const { chromium } = require('playwright'), path = require('path'), { pathToFileURL } = require('url');
const HOST = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://localhost:8123', YEREL = HOST.includes('localhost'), sf = (y) => HOST + (YEREL ? y.replace(/^(\/[^#?]+?)(?=[#?]|$)/, (m) => /\.\w+$|\/$/.test(m) ? m : m + '.html') : y);
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const kayit = (sinif) => JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Zerrin', ageGroup:sinif, completedActivities:[], observations:[] }] });
(async () => {
  const D = await import(pathToFileURL(path.join(__dirname, '..', 'js', 'data', 'okusay.js')).href), { OYKU, ACIK, OKUSAY, oykuAdres } = D, b = await chromium.launch(), S = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
  const ac = async (sinif, w = 390) => { const c = await b.newContext({ viewport:{ width:w, height:844 }, serviceWorkers:'block', locale:'tr-TR' }), G = []; await c.route(/okusay\.com\.tr/, (r) => { G.push(r.request()); r.fulfill({ contentType:'text/html', body:'<title>OkuSay</title>' }); });
    const p = await c.newPage(); p.on('pageerror', (e) => hata.push(e.message)); p._g = G; p._c = c; if(sinif) await p.addInitScript((k) => { if(/^http/.test(location.protocol) && location.pathname.startsWith('/app') && !localStorage.getItem('matevde_v2:parent')) localStorage.setItem('matevde_v2:parent', k); }, kayit(sinif)); return p; };
  const hazir = (p) => p.waitForFunction(() => window.App?._activeView), ekran = (p) => p.evaluate(() => App._activeView);
  await Promise.all([
    ...Object.entries(S).map(([sinif, s], n) => async () => {
      const p = await ac(sinif, n % 2 ? 320 : 390), ad = (x) => `${sinif} ${x}`; await p.goto(HOST + '/app/#okusay'); await hazir(p); t(ad('adresten açılır'), await ekran(p) === 'okusay'); await p.waitForSelector('.oyku');
      const K = await p.$$eval('.oyku', (L) => L.map((x) => ({ ad:x.querySelector('h2').textContent, a:x.querySelector('a').href, rel:x.querySelector('a').rel, hedef:x.querySelector('a').target })));
      t(ad('dört açık öykü'), K.length === 4 && Object.values(ACIK).every(([, x]) => K.some((k) => k.ad.includes(x)))); t(ad('kendi sınıfının öyküsü başta'), s === '3' || K[0].ad.includes(ACIK[OYKU.find((x) => x.s === s && x.acik).acik][1]));
      t(ad('bağlantılar temiz'), K.every((k) => /^https:\/\/www\.okusay\.com\.tr\/#oyku-[a-z]+$/.test(k.a) && /noopener/.test(k.rel) && /noreferrer/.test(k.rel) && k.hedef === '_blank'));
      t(ad('açılırken istek yok'), p._g.length === 0);
      // Oku: yeni sekmede açılır, uygulama yerinde kalır, aileye ait hiçbir şey gitmez
      const [y] = await Promise.all([p._c.waitForEvent('page'), p.locator('.oyku a').first().click()]); await y.waitForLoadState(); await p.waitForTimeout(150);
      t(ad(`öykü yeni sekmede ${y.url()}`), y.url() === K[0].a && p.url().startsWith(HOST + '/app/') && await ekran(p) === 'okusay' && p._c.pages().length === 2);
      t(ad('giden istekte ad, sınıf, geldiği sayfa yok'), p._g.length > 0 && p._g.every((r) => !/Zerrin|\bEla\b|grade_\d|preschool/.test(r.url() + JSON.stringify(r.headers())) && !r.headers().referer && !r.postData())); await y.close();
      const ilk = OYKU.find((x) => x.acik && K[0].ad.includes(ACIK[x.acik][1]));
      await p.locator('.oyku button:has-text("Yap")').first().click(); t(ad('Yap: ilk etkinlik'), await p.locator('.modal-overlay').count() === 1 && await p.evaluate((id) => document.querySelector('.modal-overlay').innerText.includes(App._repo.byId(id).title), ilk.etk[0])); await p.evaluate(() => App._closeModal());
      await p.locator('.oyku button:has-text("Oyna")').first().click(); t(ad('Oyna: aynı çıktının oyunu'), await ekran(p) === 'oyun' && await p.evaluate(() => App._oyun.kod) === ilk.kod); await p.click('#view-oyun button[aria-label="Geri"]'); t(ad('oyundan öykülere'), await ekran(p) === 'okusay');
      // Kilitli konular: kapalı durur; konunun kartı açılır, kartta öykü satırı vardır
      const L = OYKU.filter((x) => x.s === s && !x.acik); t(ad('kilitli konular kapalı'), !await p.locator('#okusay-body details[open]').count()); await p.click('#okusay-body summary'); t(ad(`${L.length} konu`), await p.locator('#okusay-body details .prog-etk').count() === L.length);
      for(const x of [L[0], L[L.length - 1]]){ await p.locator('#okusay-body details .prog-etk', { hasText:x.ad }).first().click(); await p.waitForSelector('.yol-konu'); t(ad(`${x.ad}: kart`), await p.locator('.yol-konu a[data-oyku]').count() === 1 && (await p.innerText('.yol-konu')).includes('Öyküsü:')); await p.evaluate(() => App._closeModal()); }
      // Programda: öyküsü olan her konuda bir satır
      await p.evaluate(() => App.show('tymm')); if(s !== 'oo'){ const kod = new Set(OYKU.filter((x) => x.s === s).map((x) => x.kod)); t(ad(`programda ${kod.size} öykü satırı`), await p.locator('#tymm-body a[data-oyku]').count() === kod.size); }
      // Konu ara
      await p.evaluate((q) => App._araAc(q), L[0].ad); t(ad('aramada çıkar'), (await p.innerText('#ara-body')).includes('Öyküsü: ' + L[0].ad));
      // Çocuk modunda yok
      await p.evaluate(() => { App._kidsMode.isOn = () => true; App.show('okusay'); }); t(ad('çocuk modunda açılmaz'), await ekran(p) !== 'okusay'); await p.evaluate(() => App._yolKonu('MAT.2.1.4')); t(ad('çocuk modunda satır yok'), await p.locator('a[data-oyku]:visible').count() === 0);
      await p._c.close(); }),
    async () => { // Giriş kapıları ve kurulumsuz aile
      const p = await ac('grade_2'); await p.goto(HOST + '/app/'); await hazir(p);
      for(const [v, sel] of [['dashboard', '#dash-body .oyun-kutu:has-text("Öyküler")'], ['learn', '#learn-body .oyun-kutu:has-text("Öyküler")'], ['books', '#books-body .satir:has-text("OkuSay")']]){ await p.evaluate((v) => { App.show(v); document.querySelectorAll('.view.active details').forEach((d) => { d.open = true; }); }, v); await p.locator(sel).first().click(); t(`${v} kapısı`, await ekran(p) === 'okusay'); await p.click('#view-okusay button[aria-label="Geri"]'); t(`${v} dönüşü`, await ekran(p) === v); }
      await p._c.close(); const q = await ac(null); await q.goto(HOST + '/app/#okusay'); await hazir(q); t('kurulumsuz aile de açar', await ekran(q) === 'okusay' && await q.locator('.oyku').count() === 4); await q._c.close(); },
    async () => { // Site: sayfa, konu satırları, bağ dosyası
      for(const w of [320, 1280]){ const p = await ac(null, w); await p.goto(sf('/okusay')); const m = await p.innerText('main'); t(`site ${w}: dört öykü`, Object.values(ACIK).every(([, x]) => m.includes(x))); t(`site ${w}: taşma yok`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); t(`site ${w}: etki sözü yok`, !/geliştirir|artırır|kanıtlan|MEB onaylı/i.test(m));
        const B = await p.$$eval('main a[href]', (L) => L.map((x) => x.getAttribute('href'))); t(`site ${w}: bütün konular`, B.filter((h) => h.startsWith('/maarif-modeli/')).length >= OYKU.filter((x) => !x.acik).length); t(`site ${w}: OkuSay bağları`, B.filter((h) => h.startsWith(OKUSAY)).length === 4 && OYKU.filter((x) => x.acik).every((x) => B.includes(oykuAdres(x)))); t('sitede kendiliğinden istek yok', p._g.length === 0); await p._c.close(); }
      const p = await ac(null), r = await p.request.get(HOST + '/data/konu-baglari.json'), j = await r.json(), ham = JSON.stringify(j); t('bağ dosyası', r.status() === 200 && j.konular.length === OYKU.length && /MEB onayı değildir/.test(j.aciklama)); t('bağ dosyasında açık öyküler dışında öykü adı yok', !Object.values(ACIK).some(([, x]) => ham.includes(x)));
      const sayfa = {}; for(const x of j.konular){ const [u, id] = x.sayfa.replace('https://abmato.com', '').split('#'); sayfa[u] ??= await (await p.request.get(sf(u))).text(); if(!sayfa[u].includes(`id="${id}"`)) kaldi.push(`bağ kırık ${x.sayfa}`); else gecti++; if(!/^MA[TB]\./.test(x.kod) || !x.etkinlikler.length || !x.oyun.ad) kaldi.push('eksik ' + x.okusay); else gecti++; }
      const E = [...new Set(j.konular.flatMap((x) => x.etkinlikler.map((e) => e.url.replace('https://abmato.com', ''))))]; await Promise.all(Array.from({ length:4 }, async () => { while(E.length){ const u = E.pop(), q = await p.request.get(sf(u)); t('etkinlik sayfası ' + u, q.status() === 200); } }));
      for(const [u, m] of Object.entries(sayfa)){ const n = (m.match(/öyküsü:/g) || []).length, k = new Set(j.konular.filter((x) => x.sayfa.includes(u + '#')).map((x) => x.sayfa)).size; t(`${u}: ${n} öykü satırı, ${k} konu`, n === k); }
      await p._c.close(); },
    async () => { // OkuSay’dan ya da öğretmen iletisinden gelen aile konunun bölümünü açık ve ekranda bulur
      const p = await ac(null), j = await (await p.request.get(HOST + '/data/konu-baglari.json')).json(), G = {}; for(const x of j.konular){ const a = x.sayfa.replace('https://abmato.com', ''); (G[a.split('#')[0]] ??= new Set()).add(a); }
      for(const A of Object.values(G)){ const L = [...A]; for(const a of [L[0], L[L.length >> 1], L[L.length - 1]]){ await p.goto('about:blank'); await p.goto(sf(a)); await p.waitForTimeout(700);
        t(`${a}: bölüm açık ve ekranda`, await p.evaluate(() => { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))); for(let d = e; d; d = d.parentElement) if(d.tagName === 'DETAILS' && !d.open) return false; const y = (e.querySelector('summary') || e).getBoundingClientRect(); return y.height > 0 && y.top >= document.querySelector('.site-header').getBoundingClientRect().bottom - 4 && y.top < 600; })); } }
      await p._c.close(); },
  ].map((f) => f()));
  await b.close(); console.log('okusay: geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})().catch((e) => { console.log('ÇÖKTÜ', e.message.slice(0, 600)); process.exit(1); });
