/* Kod incelemesinde bulunan hatalar geri gelmesin: baştan başla, son seçilen çocuk, kesilmeyen ses, çocuk modunda dış bağlantı,
   geri düğmesinin yolu, odak, düzenlenmiş içerik, yeni sürümde açık işin kaybolması. Yalnız yerelde çalışır. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), U = 'http://localhost:8123/app/';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const COCUK = (id, name, ageGroup) => ({ id, name, ageGroup, completedActivities:[], observations:[] });
const aile = (ek = {}) => ({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[COCUK('c', 'Deniz', 'grade_2'), COCUK('d', 'Ali', 'grade_1')], ...ek });
// Ses motorunun taklidi: neyin okunduğu ve durdurulduğu izlenir
const SES = () => {
  if(location.protocol !== 'http:') return;
  window.__ses = { okunan:null, L:[] };
  class U { constructor(m){ this.text = m; } }
  window.SpeechSynthesisUtterance = U;
  Object.defineProperty(window, 'speechSynthesis', { configurable:true, value:{ getVoices:() => [{ lang:'tr-TR', localService:true, name:'tr' }], speak(u){ window.__ses.okunan = u; window.__ses.L.push(u.text); }, cancel(){ window.__ses.okunan = null; }, addEventListener(){}, removeEventListener(){}, onvoiceschanged:null } });
};
(async () => {
  const b = await chromium.launch();
  const ac = async (is, { kayit = aile(), sw = 'block', ek = {} } = {}) => {
    const c = await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:sw, locale:'tr-TR' }), p = await c.newPage();
    p.on('pageerror', (e) => hata.push(e.message)); p.setDefaultTimeout(8000);
    await p.addInitScript(SES); await p.addInitScript(([k, e]) => { if(location.protocol !== 'http:') return; if(!localStorage.getItem('matevde_v2:parent')){ if(k) localStorage.setItem('matevde_v2:parent', JSON.stringify(k)); for(const [a, v] of Object.entries(e)) localStorage.setItem('matevde_v2:' + a, JSON.stringify(v)); } }, [kayit, ek]);
    try { await is(p, c); } catch(e) { kaldi.push('HATA ' + e.message.split('\n').slice(0, 4).join(' ')); }
    await c.close();
  };
  const git = async (p, h = '') => { await p.goto('about:blank'); await p.goto(U + h); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(250); };
  const okunan = (p) => p.evaluate(() => window.__ses.okunan?.text || '');
  await Promise.all([
    // 1. Yarım kalan 2. sınıf oyununda “Baştan başla”
    ac(async (p) => {
      await git(p); await p.evaluate(() => App._okulOyunu('MAT.2.1.1')); await p.waitForSelector('#oyun-body .oy');
      for(let i = 0; i < 2; i++){ await p.evaluate(() => { const o = App._oyun, x = o.L[o.i]; for(let n = 0; n < 6 && !o.bitti; n++){ if(x.tip === 'sec') App._oy('sec', x.dogru); else if(x.tip === 'sayi'){ String(x.cevap).split('').forEach((r) => App._oy('tus', r)); App._oy('kontrol'); } else if(x.tip === 'cok'){ x.dogru.forEach((j) => App._oy('cok', j)); App._oy('kontrol'); } else if(x.tip === 'sira'){ x.ogeler.forEach((_, j) => App._oy('sira', j)); App._oy('kontrol'); } else if(x.tip === 'esle') x.cift.forEach((_, j) => { App._oy('sol', j); App._oy('sag', j); }); else if(x.tip === 'ayir') x.oge.forEach((g) => App._oy('ayir', g[1])); } }); await p.click('.oy-devam'); await p.waitForTimeout(120); }
      const i = await p.evaluate(() => App._oyun.i); await p.evaluate(() => App._oyunGeri()); await p.evaluate(() => App._okulOyunu('MAT.2.1.1')); await p.waitForTimeout(200);
      const d = p.locator('.oy-yarim button'); t(`yarım kalan sürer (${i})`, i === 2 && await d.count() === 1 && await p.evaluate(() => App._oyun.i) === 2);
      await d.click(); await p.waitForTimeout(200);
      t('baştan başlar', await p.evaluate(() => App._oyun.i === 0 && App._oyun.L.length > 2) && await d.count() === 0 && await p.locator('#oyun-body .oy-soru').count() === 1);
    }),
    // 2. Son seçilen çocuk
    ac(async (p) => {
      await git(p); t('ilk çocuk', await p.evaluate(() => App._getChild().id) === 'c'); await p.evaluate(() => App._setActiveChild('d')); await git(p);
      t('seçilen çocuk kalır', await p.evaluate(() => App._getChild().id) === 'd'); await p.evaluate(() => { App._removeChild('d'); }); await git(p); t('silinen çocuk aranmaz', await p.evaluate(() => App._getChild().id) === 'c');
    }),
    // 4. Ses, soruyla birlikte biter
    ac(async (p) => {
      await git(p, '#an=meal'); await p.click('.an-soru button'); t('soru okunur', (await okunan(p)).length > 5); await p.click('button:has-text("Başka soru")'); t('başka soruda ses kesilir', !await okunan(p));
      await p.click('.an-soru button'); await p.click('button:has-text("✓ Sorduk")'); t('sorulunca ses kesilir', !await okunan(p));
      await git(p, '#an=meal'); await p.click('.an-soru button'); await p.evaluate(() => App.show('dashboard')); t('ekran değişince ses kesilir', !await okunan(p));
      await git(p, '#derine-inme=2'); const s = p.locator('#derin-kart button:has-text("🔊")').first(); await s.click(); t('derin okunur', (await okunan(p)).length > 5); await p.locator('#derin-body button:has-text("Başka soru")').first().click(); t('derinde ses kesilir', !await okunan(p));
      // 12. Ses motoru hata verirse düğme eski hâline döner
      await git(p, '#an=meal'); const d = p.locator('.an-ad button'), ad = await d.innerText(); await d.click(); t('dinle sürer', /Durdur|⏹/.test(await d.innerText())); await p.evaluate(() => window.__ses.okunan.onerror({ error:'synthesis-failed' })); t('ses hatasında düğme döner', await d.innerText() === ad && await p.locator('.okunuyor').count() === 0);
    }),
    // 5. Çocuk modunda dışarı bağlantı yok
    ac(async (p) => {
      await git(p); await p.evaluate(() => { App.show('sayiyolu'); App._syKagit(); }); await p.waitForTimeout(150); t('büyükte hazır tahta var', await p.locator('#sayiyolu-body a').count() === 1);
      await p.evaluate(() => { App._kidsMode.isOn = () => true; App._syKagit(); }); await p.waitForTimeout(150); t('çocuk modunda bağlantı yok', await p.locator('#sayiyolu-body a').count() === 0 && await p.locator('.kg-adim li').count() > 2);
    }),
    // 7. Rehberden açılan kısa oyundan sonra geri
    ac(async (p) => {
      await git(p); await p.evaluate(() => App.show('learn')); await p.evaluate(() => { App._rehber = 'yanlis'; App.show('rehber'); }); await p.waitForTimeout(200);
      const id = await p.evaluate(() => /_yanlisAc\('([^']+)'/.exec(document.querySelector('#view-rehber').innerHTML)?.[1]); t('rehberde kısa oyun var', !!id);
      await p.evaluate((x) => { App._yanlisAc(x); App._oyunGeri(); }, id); t('oyundan rehbere', await p.evaluate(() => App._activeView) === 'rehber'); await p.evaluate(() => App.back()); t('rehberden Akademi’ye', await p.evaluate(() => App._activeView) === 'learn');
    }),
    // 9. Eski, düzenlenmiş içerik kaydı
    ac(async (p) => { await git(p, '#an=meal'); t('eski içerik kaydında an açılır', await p.locator('.an-soru h2').count() === 1 && (await p.innerText('.an-soru h2')).length > 5); t('düzenlenen ad kalır', await p.evaluate(() => App._repo.byId('y09').title) === 'Benim adım'); },
      { ek:{ 'content:activities':[{ id:'y09', title:'Benim adım', desc:'x', emoji:'🍎', ageGroups:['preschool', 'grade_1', 'grade_2'], category:'sayilar', dur:5, materials:[], steps:['Sayın.'], tip:'x', tags:[], context:['meal'], difficulty:'easy' }] } }),
    // 11. Odak geldiği yere döner; düğme yoksa başlığa
    ac(async (p) => {
      await git(p); await p.evaluate(() => { document.querySelector('.view.active button').focus(); document.activeElement.id = 'ilk'; App._openModal('<h2>Bir</h2><button id="ic">iç</button>'); }); await p.waitForTimeout(200); await p.focus('#ic'); await p.evaluate(() => App._openModal('<h2>İki</h2><button>iç</button>')); await p.waitForTimeout(200);
      await p.evaluate(() => App._closeModal()); await p.waitForTimeout(80); t('odak ilk düğmeye döner', await p.evaluate(() => document.activeElement.id) === 'ilk');
      await p.evaluate(() => { const d = document.createElement('button'); d.textContent = 'x'; document.querySelector('.view.active').append(d); d.focus(); App._openModal('<h2>Bir</h2><button>iç</button>'); d.remove(); }); await p.waitForTimeout(200); await p.evaluate(() => App._closeModal()); await p.waitForTimeout(80);
      t('odak başlığa düşer', await p.evaluate(() => /^H[12]$/.test(document.activeElement.tagName) && !!document.activeElement.closest('.view.active')));
    }),
    // 10. Siteden gelen kişi pencereyi kapatıp başka etkinlik açarsa geri yalnız pencereyi kapatır
    ac(async (p) => {
      await p.goto('http://localhost:8123/etkinlikler/a01.html'); const a = p.locator('a[href="/app/#etkinlik=a01"]').first(); await a.click(); await p.waitForFunction(() => window.App?._activeView); await p.waitForSelector('.modal-overlay'); await p.waitForTimeout(300);
      await p.evaluate(() => { App._closeModal(); App._openActivity('a02'); }); await p.waitForTimeout(300); await p.goBack().catch(() => {}); await p.waitForTimeout(400); t('geri uygulamadan çıkarmaz', /\/app\//.test(p.url()) && await p.locator('.modal-overlay').count() === 0);
    }),
    // 3. Yeni sürüm: sayfa zaten yeniyse yenilenmez; eskiyse açık iş kaybolmaz
    (async () => {
      const D = path.join(__dirname, '..', 'dist'), TUR = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.json':'application/json' }; let sw = 1, ad = null;
      const s = http.createServer((q, r) => { let y = decodeURIComponent(new URL(q.url, 'http://x').pathname); if(y.endsWith('/')) y += 'index.html';
        try { let v = fs.readFileSync(path.join(D, path.normalize(y))); if(y.endsWith('service-worker.js')) v = String(v).replace(/(CACHE_VERSION\s*=\s*')[^']*/, `$1deneme-${sw}`); if(ad && y === '/app/index.html') v = String(v).replace(/s\/[a-f0-9]{10}\//g, ad);
          r.writeHead(200, { 'content-type':TUR[path.extname(y)] || 'application/octet-stream', 'cache-control':'no-cache' }); r.end(v); } catch { r.writeHead(404); r.end(); } });
      await new Promise((o) => s.listen(0, o)); const A = `http://localhost:${s.address().port}/app/`;
      const c = await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:'allow' }), p = await c.newPage(); p.on('pageerror', (e) => hata.push(e.message));
      try {
        const ayni = () => p.evaluate(() => window.__ayni === 1), denet = () => p.evaluate(async () => { const g = await navigator.serviceWorker.getRegistration(); await g.update(); });
        await p.goto(A); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout:30000 }); await p.waitForTimeout(500);
        sw = 2; await p.goto('about:blank'); await p.goto(A + '#an=meal'); await p.waitForSelector('.an-soru'); await p.evaluate(() => { window.__ayni = 1; }); const soru = await p.innerText('.an-soru h2'); await denet(); await p.waitForTimeout(6000);
        t('güncel sayfa yenilenmez', await ayni() && await p.innerText('.an-soru h2') === soru); t('güncel sayfada bant yok', await p.locator('#sw-update-banner').count() === 0);
        // Sayfa eski kaldı: yayındaki dosyanın adı artık başka
        sw = 3; ad = 's/0000000000/'; await p.click('.an-soru'); await denet(); await p.waitForSelector('#sw-update-banner', { timeout:20000 }); t('eski sayfada açık soru kalır', await ayni() && await p.locator('.an-soru').count() === 1);
        ad = null; await p.click('.sw-update-go'); await p.waitForTimeout(2500); t('Yenile düğmesi yeniler', !(await ayni()) && await p.locator('#sw-update-banner').count() === 0);
      } catch(e) { kaldi.push('HATA sürüm ' + e.message.split('\n')[0]); }
      await c.close(); s.close();
    })(),
  ]);
  await b.close();
  console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata, '\nbitti');
})();
