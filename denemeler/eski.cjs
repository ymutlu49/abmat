// Eski telefon (iOS 13–15.3, Chrome 80–91): eksik işlevler silinip kurulum, etkinlik ve oyun denenir; paketin söz dizimine bakılır.
// Gerçek eski tarayıcının yerini tutmaz: gece defteri 16. turda Chrome 80 ile ayrıca denendi.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const H = process.argv[2] || 'http://localhost:8123';
(async () => { let gec = 0; const kal = [], hata = [], t = (ad, v) => v ? gec++ : kal.push(ad);
  const D = path.join(__dirname, '..', 'dist'), gez = (d) => fs.readdirSync(d, { withFileTypes:true }).flatMap((e) => e.isDirectory() ? gez(path.join(d, e.name)) : [path.join(d, e.name)]);
  if(!process.argv[2]) {
    const F = gez(path.join(D, 'app')), oku = (f) => fs.readFileSync(f, 'utf8');
    const js = F.filter((f) => /\/js\/[^/]+\.js$/.test(f)), css = [...F, ...gez(path.join(D, 'assets'))].filter((f) => f.endsWith('.css'));
    t('paket var', js.length > 3); t('?. ve ?? çevrilmiş', js.every((f) => !/\?\.[A-Za-z_$[(]|[\w)\]] ?\?\? ?[\w"'(]/.test(oku(f)))); t('geriye bakan ifade yok', js.every((f) => !/\(\?<[=!]/.test(oku(f))));
    t('seçicide :is/:has yok', js.every((f) => !/querySelector(All)?\([^)]{0,80}:(is|has|where)\(/.test(oku(f))));
    t('kısa CSS adları açılmış', css.length > 6 && css.every((f) => !/[;{\s](inset|(padding|margin)-(inline|block)(-start|-end)?):/.test(oku(f))));
    t('site sayfaları', ['index.html', 'evde-destek/count.html', 'ogretmenler.html'].every((f) => !/style="[^"]*(inset|padding-(inline|block)):/.test(oku(path.join(D, f)))));
  }
  const b = await chromium.launch(), c = await b.newContext({ viewport:{ width:360, height:740 }, serviceWorkers:'block' }), p = await c.newPage(); p.on('pageerror', (e) => hata.push(e.message));
  await p.addInitScript(() => { for(const x of ['at', 'findLast', 'findLastIndex', 'toSorted', 'toReversed', 'with']) delete Array.prototype[x]; for(const x of ['at', 'replaceAll']) delete String.prototype[x]; delete Crypto.prototype.randomUUID; delete Object.hasOwn; delete Object.groupBy; delete window.structuredClone; delete Promise.any; delete AbortSignal.timeout; });
  await p.goto(H + '/app/'); await p.waitForFunction(() => window.App?.show); t('işlevler gerçekten silindi', await p.evaluate(() => typeof structuredClone === 'undefined' && !''.replaceAll && Object.prototype.hasOwnProperty.call(crypto, 'randomUUID')));
  t('at', await p.evaluate(() => [1, 2, 3].at(-1) === 3 && [1].at(4) === undefined)); t('kimlik', await p.evaluate(() => { const a = crypto.randomUUID(); return /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(a) && a !== crypto.randomUUID(); }));
  await p.getByRole('button', { name:/Hemen Başla/ }).click(); await p.getByText('2. sınıf', { exact:true }).click(); await p.getByRole('button', { name:'Başlayalım' }).click(); await p.waitForSelector('#view-dashboard.active'); t('kurulum bitti', await p.evaluate(() => JSON.parse(localStorage['matevde_v2:parent']).children.length === 1));
  await p.evaluate(() => { location.hash = '#etkinlik=a01'; }); await p.waitForSelector('.modal-body'); t('etkinlik', /Mutfakta/.test(await p.locator('.modal-body').innerText())); await p.keyboard.press('Escape');
  for(const h of ['basamak=add', 'masa', 'sayi-yolu']) { await p.evaluate((x) => { location.hash = '#' + x; }, h); await p.waitForTimeout(400); t(h, (await p.locator('.view.active').innerText()).length > 60); }
  const say = await p.evaluate(async () => { const { OYUN } = await import(document.querySelector('script[type=module][src]').src.replace('main.js', 'data/oyunlar.js')); let n = 0; const H = []; for(const [k, o] of Object.entries(OYUN)) for(const y of o.yas ? Object.keys(o.yas) : ['']) try { App._okulOyunu(k, y); for(let i = 0; i < App._oyun.L.length; i++) { App._oyun.i = i; App._oyunCiz(); n++; } } catch(e) { H.push(k + ' ' + e.message); } return { n, H }; });
  t('oyunlar', say.n > 700 && !say.H.length); if(say.H.length) hata.push(...say.H.slice(0, 5));
  for(const y of ['/', '/evde-destek/count', '/ogretmenler/okuma', '/gunun-ani']) { await p.goto(H + y); await p.waitForTimeout(150); } t('site', !hata.length);
  console.log(`geçti ${gec} kaldı`, kal, 'hata', hata); await b.close(); process.exit(kal.length || hata.length ? 1 : 0); })();
