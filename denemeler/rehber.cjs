/* Takıldığınızda: uygulama ekranı, site sayfası, stratejiler, öğretmen sayfası. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const tasma = (p) => p.evaluate(() => { const W = innerWidth; return [...document.querySelectorAll('.view.active *, body > main *, .section *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.nav-drawer,.mobile-nav,[hidden],svg'); }).slice(0, 3).map((e) => e.className || e.tagName); });
const kontrast = (p, sec) => p.evaluate((sec) => {
  const L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const bg = (e) => { for(; e; e = e.parentElement){ const c = getComputedStyle(e).backgroundColor, a = c.match(/[\d.]+/g); if(a && (a[3] === undefined || +a[3] > .95)) return c; } return 'rgb(255,255,255)'; };
  return [...document.querySelectorAll(sec + ' *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.offsetParent).map((e) => { const a = L(getComputedStyle(e).color), b = L(bg(e)); return [e.className || e.tagName, +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1)]; }).filter((x) => x[1] < 4.5).slice(0, 4);
}, sec);
(async () => {
  const b = await chromium.launch();
  const kayit = { id:'p', name:'Deneme', activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:'grade_2', supportLevel:'normal', xp:0 }] };
  await Promise.all([[360, 0], [390, 1], [1280, 0]].map(async ([w, koyu]) => {
    const c = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), p = await c.newPage(), ad = (x) => `${w}${koyu ? 'k' : ''} ${x}`;
    p.on('pageerror', (e) => hata.push(e.message));
    await p.goto(HOST + '/app/#rehber=odev'); await p.waitForSelector('.rhb-basamak'); t(ad('adresten'), await p.locator('.rhb-basamak li').count() === 5);
    await p.evaluate((k) => localStorage.setItem('matevde_v2:parent', JSON.stringify(k)), kayit); await p.goto(HOST + '/app/?x'); await p.waitForFunction(() => window.App?._activeView);
    await p.evaluate((k) => { App._parent = k; App.show('dashboard'); if(App._activeView !== 'dashboard') throw Error('pano'); }, kayit);
    if(koyu) await p.evaluate(() => document.body.classList.add('a11y-contrast', 'a11y-dark'));
    await p.evaluate(() => App.show('learn')); await p.locator('#learn-body .oyun-kutu:has-text("Bu yanlış ne")').click();
    t(ad('sınıf kendiliğinden'), (await p.innerText('#rehber-body .yas-sec summary')).trim() === '2. sınıf');
    for(const id of ['odev', 'problem', 'okul', 'yanlis', 'tablo', 'sevmiyor']) for(const s of ['oo', '1', '2', '3', '4']){
      await p.evaluate(([id, s]) => { App._rehberSinif = s; App._rehberAc(id); document.querySelectorAll('#rehber-body details').forEach((d) => d.open = true); }, [id, s]);
      const m = await p.innerText('#rehber-body'), T = await tasma(p), K = await kontrast(p, '#rehber-body');
      t(ad(`${id} ${s} metin`), m.length > 120 && !/undefined|null/.test(m)); t(ad(`${id} ${s} taşma ${T}`), !T.length); t(ad(`${id} ${s} kontrast ${JSON.stringify(K)}`), !K.length);
      if(['odev', 'problem', 'tablo'].includes(id) || id === 'okul' && s === '3') await p.waitForTimeout(450), await p.screenshot({ path:`/tmp/abmato-ekran/rehber-${id}-${w}${koyu}.png` });
      if(id !== 'okul' && id !== 'yanlis') break;
    }
    // “Evde nasıl anlatayım?” kutusu: program listesinde her konuda, haritada, zorlanılan oyunun sonunda; çocuk modunda ve rahat geçen oyunda yok
    for(const g of ['1', '2', '3', '4']){
      const r = await p.evaluate((g) => { App._progSel = g; App._progAc(); App._progSec?.(g); const L = [...document.querySelectorAll('.prog-cikti')]; L.forEach((d) => { d.open = true; d.querySelectorAll('.rhb-anlat').forEach((x) => { x.open = true; }); }); return [L.length, L.filter((d) => d.querySelector('.rhb-anlat ol li')).length, document.querySelector('#tymm-body .yas-sec summary').textContent.trim()[0]]; }, g);
      t(ad(`program ${g} anlatım ${r}`), r[0] >= 19 && r[0] === r[1] && r[2] === g); const T = await tasma(p); t(ad(`program ${g} taşma ${T}`), !T.length);
    }
    const son = await p.evaluate(async () => {
      const bit = (kac, kids) => { App._okulOyunu('MAT.2.2.2'); const o = App._oyun; o.sonuc = o.L.map((_, i) => ({ harf:'a', ilk:i >= kac, ok:true })); o.i = o.L.length; const K = App._kidsMode.isOn; if(kids) App._kidsMode.isOn = () => true; App.show('oyun'); const v = document.querySelectorAll('#view-oyun .rhb-anlat').length; App._kidsMode.isOn = K; return v; };
      const L = [bit(3), bit(1), bit(3, true)]; App.show('home'); App._yolKonu('MAT.2.2.2'); await new Promise((ok) => setTimeout(ok, 100)); L.push(document.querySelectorAll('.yol-konu .rhb-anlat').length); App._closeModal(); return L.join();
    });
    t(ad('oyun sonu ve harita: ' + son), son === '1,0,0,1');
    // Her anlatım kartının oyunu ve masası açılıyor mu; bölüm atlama bağı başlığı görünür yere getiriyor mu
    if(!koyu && w !== 320) for(const [g, n] of [['oo', 7], ['1', 20], ['2', 27], ['3', 35], ['4', 34]]){
      const r = await p.evaluate(async ([g]) => {
        const ac = () => { App._rehberSinif = g; App._rehberAc('okul'); return [...document.querySelectorAll('#rehber-body details.rhb')]; }, bekle = (ms) => new Promise((ok) => setTimeout(ok, ms));
        const N = ac().length, kotu = [];
        for(let i = 0; i < N; i++) for(const s of ['🎮', '🧮']){
          const k = ac()[i], b = [...k.querySelectorAll('.btn')].find((x) => x.textContent.includes(s)); if(!b){ if(s === '🎮') kotu.push(k.querySelector('span').textContent + ' oyunsuz'); continue; }
          const ad = k.querySelector('span').textContent; b.click(); await bekle(5);
          if(App._activeView !== (s === '🎮' ? 'oyun' : 'masa')) kotu.push(`${ad} ${s} ${App._activeView}`);
          if(s === '🎮' && !document.querySelector('#view-oyun.active').innerText.trim()) kotu.push(ad + ' boş oyun');
        }
        ac(); const A = [...document.querySelectorAll('#rehber-body .kat > details.bolum')], acik = A.filter((d) => d.open).length, icte = A.reduce((n, d) => n + d.querySelectorAll('details.rhb').length, 0);
        return { N, kotu, A:A.length, acik, icte };
      }, [g]);
      t(ad(`okul ${g} kart sayısı ${r.N}`), r.N === n); t(ad(`okul ${g} düğmeler ${r.kotu}`), !r.kotu.length); t(ad(`okul ${g} temalar kapalı ${r.A} ${r.acik} ${r.icte}`), g === 'oo' ? r.A === 0 : r.A === 4 && !r.acik && r.icte === n);
    }
    await p.evaluate(() => { App._rehberSinif = '2'; App._rehberAc('yanlis'); document.querySelector('#rehber-body details.rhb').open = true; });
    await p.locator('#rehber-body details.rhb[open] .btn:has-text("🎮")').click(); t(ad('oyun açıldı'), await p.evaluate(() => App._activeView) === 'oyun');
    await p.evaluate(() => App.show('strategies')); t(ad('11 yol'), await p.locator('#strategies-body [onclick*="_strategyOpen"]').count() === 11);
    for(const id of ['make10', 'think_add', 'add_up', 'shift', 'double_mul', 'known_mul', 'reverse_mul']){ await p.evaluate((id) => App._strategyOpen(id), id); const m = await p.innerText('#strategies-body'); t(ad(id), !/undefined|NaN/.test(m) && /= \?/.test(m)); }
    await p.goto(HOST + '/takildiginizda.html'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelectorAll('details').forEach((d) => d.open = true));
    const T = await tasma(p), K = await kontrast(p, '.rhb-ic'); t(ad('site taşma ' + T), !T.length); t(ad('site kontrast ' + JSON.stringify(K)), !K.length); t(ad('site bölümler'), await p.locator('.rhb-ic').count() === 6);
    if(!koyu){ await p.evaluate(() => document.querySelector('#okul').scrollIntoView()); await p.screenshot({ path:`/tmp/abmato-ekran/rehber-site-${w}.png` }); }
    await p.goto(HOST + '/ogretmenler/2-sinif.html'); t(ad('WhatsApp grubu düğmesi yok'), await p.locator('main a[href*="wa.me"], .mesaj a[href*="wa.me"]').count() === 0); await p.locator('main details.acc > summary').first().click(); await p.locator('main details.acc details.acc > summary').first().click(); t(ad('kopyala görünür'), await p.locator('[data-kopyala]').first().isVisible());
    await c.close();
  }));
  await b.close(); console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
