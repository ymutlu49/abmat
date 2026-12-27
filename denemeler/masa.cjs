/* Bugün, Oyna, Matematik Masası, Sayı Yolu ve çocuk modu. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123', EKRAN = '/tmp/abmato-ekran/masa-';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const tasma = (p) => p.evaluate(() => [...document.querySelectorAll('.view.active *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed' && !e.closest('svg'); }).slice(0, 3).map((e) => e.className || e.tagName));
const kucuk = (p) => p.evaluate(() => [...document.querySelectorAll('.view.active .ms button, .view.active .sy button, .oyun-kutu')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.ms-blok,.ms-parca,.s10') && (r.width < 43 || r.height < 43); }).map((e) => e.className + ':' + e.textContent.trim()).slice(0, 4));
const kontrast = (p) => p.evaluate(() => {
  const L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const bg = (e) => { for(; e; e = e.parentElement){ const s = getComputedStyle(e), a = s.backgroundColor.match(/[\d.]+/g); if(s.backgroundImage !== 'none') return null; if(a && (a[3] === undefined || +a[3] > .95)) return s.backgroundColor; } return 'rgb(255,255,255)'; };
  return [...document.querySelectorAll('.view.active .page *')].filter((e) => !e.closest(':disabled,svg,[aria-hidden]') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.offsetParent && bg(e)).map((e) => { const a = L(getComputedStyle(e).color), b = L(bg(e)); return [e.className || e.tagName, e.textContent.trim().slice(0, 14), +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1)]; }).filter((x) => x[2] < 4.5).slice(0, 4);
});
const veli = (yas) => ({ id:'p', name:'Deneme', onboardingComplete:true, badges:[], activeChildId:'c', anxietyLevel:'low', children:[{ id:'c', name:'Deneme', ageGroup:yas, supportLevel:'normal', xp:0, completedActivities:[] }] });
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 1, 'grade_2'], [360, 0, 'grade_1'], [390, 1, 'grade_4'], [390, 0, 'preschool'], [1100, 0, 'grade_3']].map(async ([w, koyu, yas]) => {
    const ad = (x) => `${w}${koyu ? 'k' : ''} ${yas} ${x}`, c = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => hata.push(ad(e.message)));
    const cek = async (x) => { if(!process.env.EKRAN) return; const h = await p.evaluate(() => Math.min(3600, document.querySelector('.view.active .page').scrollHeight + 150)); await p.setViewportSize({ width:w, height:Math.max(800, h) }); await p.screenshot({ path:`${EKRAN}${x}-${w}-${yas}.png` }); await p.setViewportSize({ width:w, height:800 }); };
    const denetle = async (x) => { let r = await tasma(p); t(ad(`${x} taşma ${r}`), !r.length); r = await kucuk(p); t(ad(`${x} küçük düğme ${r}`), !r.length); r = await kontrast(p); t(ad(`${x} kontrast ${JSON.stringify(r)}`), !r.length); await cek(x); };
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' });
    await p.evaluate(([k, d]) => { localStorage.setItem('matevde_v2:parent', JSON.stringify(k)); App._parent = k; App.show('dashboard'); if(d) document.body.classList.add('a11y-contrast', 'a11y-dark'); }, [veli(yas), koyu]);
    /* Bugün */
    t(ad('üç iş'), await p.locator('[data-bugun]').count() === 3); t(ad('hafta şeridi kartta'), await p.evaluate(() => { App.show('progress'); const r = document.querySelector('#prog-body .ritim'); return r.lastElementChild.lastElementChild.getBoundingClientRect().right <= r.getBoundingClientRect().right + .5; })); await denetle('gelisim'); await p.evaluate(() => App.show('dashboard')); await denetle('bugun');
    const e1 = await p.evaluate(() => App._storage.get('bugun').c.e); await p.evaluate(() => { App._complete(App._storage.get('bugun').c.e); App._closeModal(); }); await p.waitForTimeout(600);
    await p.evaluate(() => { App._closeModal(); App.show('dashboard'); });
    t(ad('etkinlik işaretli'), /tamam/.test(await p.locator('[data-bugun=etkinlik]').getAttribute('class'))); t(ad('gün içinde aynı'), e1 === await p.evaluate(() => App._storage.get('bugun').c.e));
    t(ad('ritim'), await p.evaluate(() => App._streakSvc.getWeeklyProgress().thisWeekCount) === 1);
    await p.evaluate((e) => { App._openActivity(e); }, e1); await p.click('button:has-text("Yeniden yaptık")'); t(ad('yeniden yapıldı'), await p.evaluate(() => App._parent.children[0].completedActivities.length) === 1); await p.click('.nasildi button:has-text("Tam yerinde")'); await p.evaluate(() => App.show('dashboard'));
    t(ad('menü'), (await p.locator('#bnav .nav-btn').allInnerTexts()).map((x) => x.trim()).join() === 'Bugün,Oyna,Etkinlikler,Akademi,Gelişim');
    /* Oyna */
    await p.click('#bnav .nav-btn[aria-label="Oyna"]'); { const n = await p.locator('#games-body .oyun-izgara').first().locator('.oyun-kutu').count(); t(ad('oyun ızgarası ' + n), n > 2 && n < 10); } await denetle('oyna');
    await p.locator('#games-body .oyun-kutu').first().click(); t(ad('oyun açıldı'), await p.evaluate(() => App._activeView) === 'oyun');
    /* Masa */
    await p.evaluate(() => App._masaAc()); t(ad('sekiz araç'), await p.locator('#masa-body .oyun-kutu').count() === 8); await denetle('masa');
    for(const k of ['onluk', 'dogru', 'bloklar', 'terazi', 'alan', 'kesir', 'saat', 'para']){
      await p.evaluate((k) => App._masaAc(k), k); await denetle('ilk-' + k);
      const n = await p.evaluate((k) => { const L = App._masaD; let s = 0; do { App._masa('sor'); s++; } while(L.soru < 20 && s < 9); return s; }, k); t(ad(k + ' soru'), n === 9);
      t(ad(k + ' gizli'), (await p.innerText('.ms-oku strong')) === '?'); await p.click('[data-k="gizle-"]'); t(ad(k + ' göster'), (await p.innerText('.ms-oku strong')) !== '?');
      const bozuk = await p.evaluate((k) => { // rastgele 250 dokunuş: ekranda bozuk değer kalmamalı
        for(let i = 0; i < 250; i++){ const B = [...document.querySelectorAll('.ms-alan-kutu button:not(:disabled), .ms-alt button:not(:disabled)')]; B[Math.floor(Math.random() * B.length)].click(); const m = document.querySelector('#masa-body').innerHTML; if(/NaN|undefined|-\d+ (?:onluk|birlik)|null/.test(m)) return m.match(/.{30}(?:NaN|undefined|null).{10}/)?.[0] || 'eksi'; } return ''; }, k);
      t(ad(`${k} rastgele: ${bozuk}`), !bozuk); await denetle('son-' + k);
    }
    /* Kesirli sayı doğrusu */
    const oku = () => p.innerText('.ms-oku strong'), alt = () => p.innerText('.ms-oku span'), bas = (k) => p.click(`[data-k="${k}"]`);
    await p.evaluate(() => { App._masaD.gizli = false; App._masaKisa('dogru:20,17'); }); await bas('aralik-1'); t(ad('0–1 sıfırdan başlar'), await oku() === '0' && /Bütün 4 eş parça/.test(await alt()));
    await bas('zip-1'); await bas('zip-1'); await bas('zip-1'); t(ad('üç zıplama 3/4'), await oku() === '0 → 3/4'); t(ad('sınırdan taşmaz'), await p.isDisabled('[data-k="zip-2"]')); await denetle('kesir-1');
    await p.evaluate(() => App._masaKisa('dogru:1,1/2')); await bas('ikile-'); t(ad('ikiye böl'), await oku() === '2/4' && /1\/2 = 2\/4/.test(await alt())); await bas('ikile-'); t(ad('dörtten sekize'), await oku() === '4/8'); await bas('birles-'); t(ad('birleştir'), await oku() === '2/4');
    await p.evaluate(() => App._masaKisa('dogru:1,1/3')); for(let i = 0; i < 3; i++) await bas('cok-p'); t(ad('1/3 → 6 parça'), /^6 eş parça$/.test((await p.innerText('.ms-say span')).trim()));
    await p.evaluate(() => App._masaKisa('dogru:2,5/4')); t(ad('1’i geçen'), await oku() === '5/4 = 1 tam 1/4'); const say = () => p.locator('.ms-dogru .kc').count(), acik = await say(); await bas('gizle-'); t(ad('gizliyken kesir yazmaz'), acik > 5 && await say() === 0); await bas('gizle-');
    { await p.locator('.ms-dogru').scrollIntoViewIfNeeded(); const k = await p.locator('.ms-dogru').boundingBox(); await p.mouse.click(k.x + k.width * (16 + 328 * .75) / 360, k.y + k.height * .6); t(ad('dokununca 6/4'), await oku() === '6/4 = 1 tam 2/4'); } await denetle('kesir-2');
    await bas('aralik-1'); t(ad('0–2’den 0–1’e'), await oku() === '4/4 = 1'); await bas('aralik-20'); t(ad('tam sayıya dönüş'), await oku() === '0' && await p.locator('.ms-dogru rect').count() === 0);
    /* Sayı Yolu */
    for(const y of ['10', '20', '100', 'kesir']){
      await p.evaluate((y) => { App._sy = null; App.show('sayiyolu'); App._syYol(y); App._syKac(3); }, y); if(y === '10') await denetle('yol-kur');
      await p.click("#sayiyolu-body .btn-lg"); let s = 0, orta = false;
      while(await p.locator('.sy-son').count() === 0 && s++ < 900){
        const d = await p.evaluate(() => { const o = App._sy, k = o.kisi[o.sira]; if(o.soru){ const a = o.soru[1]; App._syYanit(); if(/NaN|undefined/.test(o.soru.join())) return 'bozuk soru'; App._sySoruBitti(); return a ? '' : 'yanıtsız'; } if(!o.hedef){ App._syZar(); return ''; } const e = k.yer, h = o.hedef, y = o.yol; App._syKare(e || 99); if(k.yer !== e) return 'yanlış kabul'; App._syKare(y === '10' || y === '20' ? e + 1 : h); return k.yer === (y === '10' || y === '20' ? e + 1 : h) ? '' : 'doğru kabul edilmedi'; });
        if(d){ t(ad(`yol ${y} ${d}`), false); break; } if(!orta && await p.evaluate(() => App._sy.kisi[0].yer > 6)){ orta = true; await denetle('yol-' + y); }
      }
      t(ad(`yol ${y} bitti (${s})`), await p.locator('.sy-son').count() === 1); await p.click('text=Öbürleri de bitirsin'); t(ad(`yol ${y} sürüyor`), await p.locator('.sy-zar').count() === 1);
    }
    t(ad('oyun bugüne işlendi'), await p.evaluate(() => { const d = App._storage.get('bugun').c; App.show('dashboard'); return d.yap.includes('oyun') && /Sayı Yolu/.test(document.querySelector('.tamam[data-bugun=oyun]')?.innerText); }));
    /* adresler */
    for(const [h, v, x] of [['#masa=bloklar:0,5,13', 'masa', '63'], ['#masa=kesir:1/8,1/4', 'masa', '1/8 < 1/4'], ['#masa=terazi:5+3,6', 'masa', '5 + 3 > 6'], ['#masa=saat:1125', 'masa', '18.45'], ['#masa=dogru:1,3/4', 'masa', '3/4'], ['#masa=dogru:2,5/4', 'masa', '5/4 = 1 tam 1/4'], ['#masa=dogru:20,17', 'masa', '17'], ['#sayi-yolu', 'sayiyolu', '']]){
      await p.goto('about:blank'); await p.goto(HOST + '/app/' + h); await p.waitForFunction((v) => window.App?._activeView === v, v); if(x) t(ad(h), (await p.innerText('.ms-oku strong')) === x);
    }
    for(const y of ['onluk:8,5', 'dogru:20,17', 'terazi:5+3,6', 'bloklar:0,5,13', 'alan:4,3', 'bloklar:5,12,12', 'kesir:5/8', 'terazi:5+3,2', 'bloklar:3,0,2']){ await p.evaluate((y) => App._masaKisa(y), y); t(ad('rehber ' + y), !/NaN|undefined/.test(await p.innerText('#masa-body')) && await p.locator('.ms-oku strong').count() === 1); }
    for(const id of ['make10', 'doubles', 'count_on', 'think_add', 'add_up', 'shift', 'double_mul', 'known_mul', 'reverse_mul']){ await p.evaluate((id) => { App.show('strategies'); App._strategyOpen(id); }, id); await p.locator('#strategies-body button:has-text("Masada göster")').click(); t(ad('strateji ' + id), await p.evaluate(() => App._activeView) === 'masa'); await p.click('#view-masa .nav-action-btn'); t(ad('masadan stratejiye'), await p.evaluate(() => App._activeView) === 'strategies'); }
    /* Akşam: öykü öne geçer, “Okuduk” deyince işaretlenir */
    await p.clock.setFixedTime(new Date(2027, 0, 5, 20, 0)); await p.evaluate(() => App.show('dashboard')); t(ad('akşam önde'), await p.locator('.aksam-kart[data-bugun=aksam]').count() === 1); await denetle('aksam');
    await p.click('.aksam-kart .btn'); await p.locator('.aksam-yanit summary').first().click(); await p.locator('#aksam-okuduk').click(); await p.evaluate(() => App.show('dashboard')); t(ad('akşam işaretli'), await p.locator('.satir.tamam[data-bugun=aksam]').count() === 1);
    /* Çocuk modu */
    await p.evaluate(() => { App._kidsMode.setOn(true); App.show('kids'); }); t(ad('çocukta menü yok'), await p.locator('#bnav').isHidden());
    t(ad('çocuk kutuları'), await p.locator('#kids-body .oyun-kutu').count() === (/preschool/.test(ad('')) ? 11 : 12)); await denetle('cocuk'); await p.click('#kids-body .cocuk-iki button >> nth=1'); t(ad('çocukta masa'), await p.evaluate(() => App._activeView) === 'masa' && await p.locator('#bnav').isHidden()); await p.click('#view-masa .nav-action-btn'); t(ad('masadan çocuğa dönüş'), await p.evaluate(() => App._activeView) === 'kids');
    await c.close();
    if(w !== 360) return; /* profilsiz ziyaretçi: siteden doğrudan gelir */
    const m = await b.newContext({ viewport:{ width:w, height:800 }, serviceWorkers:'block' }), q = await m.newPage(); q.on('pageerror', (e) => hata.push('profilsiz ' + e.message));
    for(const [h, v] of [['#masa', 'masa'], ['#sayi-yolu', 'sayiyolu']]){ await q.goto('about:blank'); await q.goto(HOST + '/app/' + h); await q.waitForFunction((v) => window.App?._activeView === v, v);
      if(v === 'masa'){ await q.locator('#masa-body .oyun-kutu').first().click(); t('profilsiz araç', await q.locator('.ms-oku').count() === 1); } else { await q.click('#sayiyolu-body .btn-lg'); await q.click('.sy-zar'); t('profilsiz oyun', await q.evaluate(() => !!App._sy.hedef)); }
      if(await q.locator('#bnav').isVisible()) for(const y of ['Oyna', 'Bugün']){ await q.locator(`#bnav [aria-label="${y}"]`).click(); t(`profilsiz ${h} ${y}`, await q.evaluate(() => document.querySelector('.view.active').innerText.trim().length) > 60); } }
    for(const v of await q.evaluate(() => [...document.querySelectorAll('.view')].map((e) => e.id.slice(5)).filter((v) => !['admin', 'onboarding'].includes(v)))){ const n = await q.evaluate((v) => { App._closeModal(); App.show(v); return document.querySelector('.view.active').innerText.trim().length; }, v); t(`profilsiz ${v} ${n}`, n > 20); }
    await m.close();
  }));
  await b.close(); console.log(`geçti ${gecti} kaldı`, kaldi, 'hata', hata);
})();
