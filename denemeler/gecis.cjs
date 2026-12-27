/* Yayım geçişi: yeni sürüm yayılırken bazı dosyalar ilk istekte “bulunamadı” döner. Uygulama yine açılmalı.
   Kendi sunucusunu kurar; başlıkları dist/_headers dosyasından okur. Yalnız yerelde çalışır. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..', 'dist'), TUR = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.json':'application/json' };
const KURAL = [...fs.readFileSync(path.join(D, '_headers'), 'utf8').matchAll(/^(\/\S+)\n\s+Cache-Control: (.+)$/gm)].map((m) => [m[1].replace('*', ''), m[2]]);
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
/** yok(yol, kaçıncı istek, toplam istek) → bu istek “bulunamadı” mı dönsün; sakla: dosyaların saklama başlığı */
const sunucu = (yok, sakla) => new Promise((ok) => {
  const n = {}; let top = 0, s = http.createServer((q, r) => {
    let y = decodeURIComponent(new URL(q.url, 'http://x').pathname); if(y.endsWith('/')) y += 'index.html'; if(!path.extname(y)) y += '.html';
    n[y] = (n[y] || 0) + 1; top++;
    const cc = (sakla && y.includes('/s/') ? sakla : (KURAL.find(([k]) => y.startsWith(k)) || [0, 'public, max-age=0, must-revalidate'])[1]), bas = (kod, tur) => r.writeHead(kod, { 'content-type':tur, 'cache-control':cc });
    if(s.yok(y, n[y], top)){ s.eksik++; bas(404, 'text/html'); return r.end('<!DOCTYPE html><title>yok</title>'); }
    try { const v = fs.readFileSync(path.join(D, path.normalize(y))); bas(200, TUR[path.extname(y)] || 'application/octet-stream'); r.end(v); } catch { bas(404, 'text/html'); r.end(); }
  });
  s.yok = yok; s.n = n; s.eksik = 0; s.listen(0, () => { s.adres = `http://localhost:${s.address().port}`; ok(s); });
});
const ESKI = 'public, max-age=31536000, immutable';
(async () => {
  const b = await chromium.launch(), acik = (p, sure = 25000) => p.waitForFunction(() => window.App?._activeView, null, { timeout:sure }).then(() => true, () => false);
  const dene = async (ad, yok, is, { sakla, isci = 'block' } = {}) => {
    const s = await sunucu(yok, sakla), c = await b.newContext({ viewport:{ width:390, height:800 }, serviceWorkers:isci }), p = await c.newPage(), yuk = () => s.n['/app/index.html']; // sayfa kaç kez istendi
    p.on('pageerror', (e) => hata.push(`${ad}: ${e.message}`));
    try { await is(p, s, yuk); } catch(e) { kaldi.push(`${ad} HATA ${e.message.split('\n')[0]}`); }
    await c.close(); s.close();
  };
  const ilkte = (...K) => (y, n) => n === 1 && K.some((k) => y.endsWith(k));
  await Promise.all([
    dene('sorunsuz', () => false, async (p, s, yuk) => { await p.goto(s.adres + '/app/'); t('sorunsuz açılır', await acik(p) && yuk() === 1 && !(await p.locator('#acilis-not').count())); }),
    ...[['yeni ayar', undefined], ['eski ayarla saklanmış', ESKI]].map(([ad, sakla]) => dene(ad, ilkte('js/main.js', 'css/masa.css', 'css/oyun.css'), async (p, s, yuk) => {
      await p.goto(s.adres + '/app/#derine-inme=1'); t(`${ad}: açılır`, await acik(p)); await p.waitForTimeout(2500);
      t(`${ad}: döngüye girmez (${yuk()})`, yuk() <= 4 && await p.evaluate(() => !sessionStorage.getItem('_yuk'))); t(`${ad}: uyarı kalmaz`, !(await p.locator('#acilis-not').count()));
      t(`${ad}: biçem gelir`, await p.evaluate(() => [...document.styleSheets].some((x) => /oyun\.css/.test(x.href) && x.cssRules.length > 20))); t(`${ad}: istenen ekran`, await p.locator('#derin-kart [data-derin]').count() === 1);
    }, { sakla })),
    // Canlıda ölçülenden çok daha kötü: ilk 40 istekte her iki dosyadan biri bulunamaz
    dene('karışık geçiş', (y, n, top) => /\.(js|css)$/.test(y) && top < 40 && top % 2 === 1, async (p, s, yuk) => { await p.goto(s.adres + '/app/'); const ac = await acik(p); t(`karışık geçişte açılır (${ac}, ${s.eksik} eksik, ${yuk()} yükleme)`, ac && s.eksik > 3); }, { sakla:ESKI }),
    // Sayfa eski sürümden, biçemi silinmiş: yenilenince düzelir; hiç gelmezse yenileme döngüsüne girmez
    dene('biçem geç gelir', (y, n) => y.endsWith('css/oyun.css') && n <= 5, async (p, s, yuk) => { await p.goto(s.adres + '/app/'); await acik(p); await p.waitForTimeout(12000); t(`biçem geç gelir (${yuk()} yükleme)`, yuk() === 2 && await p.evaluate(() => [...document.styleSheets].some((x) => /oyun\.css/.test(x.href) && x.cssRules.length > 20))); }, { sakla:ESKI }),
    dene('biçem hiç gelmez', (y) => y.endsWith('css/oyun.css'), async (p, s, yuk) => { await p.goto(s.adres + '/app/'); await acik(p); await p.waitForTimeout(24000); t(`biçem hiç gelmezse durur (${yuk()} yükleme)`, yuk() === 3 && await p.evaluate(() => !!window.App?._activeView)); }, { sakla:ESKI }),
    dene('hiç gelmezse', (y) => y.endsWith('js/main.js'), async (p, s, yuk) => {
      await p.goto(s.adres + '/app/'); await p.waitForSelector('#acilis-not'); t('bekleyin der', /birkaç saniye/.test(await p.innerText('#acilis-not')));
      await p.waitForSelector('#acilis-not button', { timeout:45000 }); const y = yuk(); await p.screenshot({ path:'/tmp/abmato-ekran/gecis.png' }); await p.waitForTimeout(3000);
      t('açıkça söyler', /açılamadı/.test(await p.innerText('#acilis-not')) && (await p.locator('#acilis-not button').boundingBox()).height >= 44); t('durur', yuk() === y);
      s.yok = () => false; await p.click('#acilis-not button'); t('düzelince düğmeyle açılır', await acik(p));
    }, { sakla:ESKI }),
    dene('site', ilkte('.css'), async (p, s) => { await p.goto(s.adres + '/hakkinda'); await p.waitForTimeout(3000); t('sitede biçem gelir', s.eksik > 0 && await p.evaluate(() => [...document.styleSheets].filter((x) => x.href && x.cssRules.length > 0).length) === 2 && await p.evaluate(() => getComputedStyle(document.body).fontFamily.includes('Nunito'))); }),
    dene('çevrimdışı', (y, n) => /(js\/main\.js|css\/masa\.css)$/.test(y) && n === 1, async (p, s) => {
      await p.goto(s.adres + '/app/'); t('servis işçisiyle açılır', await acik(p)); await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); // kurulum, yani önbellek, bitince hazır olur
      const ek = await p.evaluate(async () => { const k = (await caches.keys()).find((x) => x.startsWith('abmat-')), L = (await (await caches.open(k)).keys()).map((r) => r.url); return { n:L.length, yok:['main.js', 'masa.css', 'oyun.css', 'nunito-tr-wght-normal.woff2'].filter((d) => !L.some((u) => u.endsWith('/' + d))) }; }); t(`çevrimdışı kopya eksiksiz ${JSON.stringify(ek)}`, !ek.yok.length && ek.n > 14);
    }, { sakla:ESKI, isci:'allow' }),
  ]);
  t('“bulunamadı” uzun saklanmaz', KURAL.filter(([k]) => /css|js|\/s\//.test(k)).length === 3 && KURAL.filter(([k]) => /css|js|\/s\//.test(k)).every(([, v]) => !/immutable/.test(v) && +/max-age=(\d+)/.exec(v)[1] <= 3600));
  await b.close(); console.log(`geçti ${gecti} kaldı`, kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})().catch((e) => { console.log('ÇÖKTÜ', e.message, kaldi, hata); process.exit(1); });
