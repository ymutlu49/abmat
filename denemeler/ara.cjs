/* Konu ara: aranan söz doğru yere götürüyor mu; işlem yazılınca adımlar tek tek açılıyor mu; geri dönünce arama duruyor mu. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
(async () => {
  const { araBul, araDizin, araDisi } = await import('../js/services/AraService.js'), D = araDizin();
  t('kayıt sayısı', D.length > 500); t('işler sade', D.every((x) => !/['"<>&\\]/.test(x.is.join('')) && !x.is.some((y) => String(y).includes('|')))); t('boş ad yok', D.every((x) => x.ad && x.alt !== undefined && !/undefined/.test(x.ad + x.alt)));
  const bul = (q, c) => araBul(q, { cocuk:c }).L;
  for(const [q, c, g, ad] of [['kesir', '3', 'anlat', 'Kesir'], ['kesirler', '4', 'anlat', 'Denk kesirler'], ['kesır', '3', 'anlat', 'Kesir'], ['KESİR', '3', 'anlat', 'Kesir'], ['kalanli bolme', '3', 'anlat', 'Kalanlı bölme'], ['Kalanlı bölme nasıl anlatılır?', '3', 'anlat', 'Kalanlı bölme'], ['kerrat cetveli', '2', 'anlat', 'Çarpım tablosu'], ['çarpım tablosu', '3', 'anlat', 'Çarpım tablosu'], ['onluk bozma', '2', 'anlat', 'Onluk bozarak çıkarma'],
    ['eldeli toplama', '2', 'anlat', 'Eldeli toplama'], ['açı', '4', 'anlat', 'Açı'], ['alan çevre', '4', 'anlat', 'Alan ve çevre'], ['saat', '2', 'anlat', 'Saat'], ['denk kesir', '4', 'anlat', 'Denk kesirler'], ['ağlıyor', '1', 'anlat', '“Matematiği sevmiyorum”'], ['problem çözemiyor', '2', 'anlat', 'Problemi anlamıyor'], ['simetri', '3', 'oyna', 'Simetri Kodu'], ['diskalkuli', '1', 'oku', 'Diskalkuli rehberi'], ['yaz tatili', '1', 'oku', 'Yaz planı'], ['yazı büyütme', '1', 'oku', 'Yazı boyu ve renkler']]){
    const x = bul(q, c).find((y) => y.g === g); t(`“${q}” → ${ad} (çıkan: ${x?.ad})`, x && x.ad.startsWith(ad)); }
  t('çocuğun sınıfı önce', bul('saat', '3').find((x) => x.g === 'anlat').s[0] === '3' && bul('saat', '2').find((x) => x.g === 'anlat').s[0] === '2');
  t('sınıf yazılınca yalnız o sınıf', bul('4. sınıf toplama', '1').every((x) => !x.s.length || x.s.includes('4')) && bul('okul öncesi şekil', '3').every((x) => !x.s.length || x.s.includes('oo')));
  t('kökü başka söz karışmaz', !bul('kaygı', '1').some((x) => /Geri/.test(x.ad)) && !bul('aci', '4').some((x) => /açık/i.test(x.ad) && x.g === 'anlat'));
  t('anlamsız söz boş', !bul('zzzq', '1').length && !bul('', '1').length && !bul('   ', '1').length);
  t('programda olmayan', araDisi('yüzde') && araDisi('ondalık sayılar') && araDisi('EBOB') && !araDisi('yüzlük') && !araDisi('basal metin') && !araDisi('yüz'));
  const b = await chromium.launch();
  const kayit = (g) => ({ id:'p', name:'', role:'parent', onboardingComplete:true, badges:[], activeChildId:'c', children:[{ id:'c', name:'Deneme', ageGroup:g, completedActivities:[], observations:[] }] });
  await Promise.all([[390, 0, 'grade_2'], [320, 1, 'grade_4']].map(async ([w, zor, g]) => {
    const c = await b.newContext({ viewport:{ width:w, height:780 }, serviceWorkers:'block' }), p = await c.newPage(), ad = (x) => `${w} ${x}`; p.on('pageerror', (e) => hata.push(e.message));
    await p.addInitScript(([k, z]) => { if(!/^http/.test(location.protocol)) return; localStorage.getItem('matevde_v2:parent') || localStorage.setItem('matevde_v2:parent', JSON.stringify(k)); if(z) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify({ contrast:true, dark:true, large:true, xlarge:true })); }, [kayit(g), zor]);
    const yaz = async (q) => { await p.fill('#ara-q', q); await p.waitForTimeout(260); }, tas = () => p.evaluate(() => [...document.querySelectorAll('.view.active *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).map((e) => e.className || e.tagName).slice(0, 3));
    await p.goto(HOST + '/app/'); await p.waitForSelector('#view-dashboard.active .ara-kutu'); await p.click('#view-dashboard .ara-kutu');
    t(ad('kutu odakta'), await p.evaluate(() => document.activeElement?.id === 'ara-q')); t(ad('sınıfın konuları'), await p.locator('.ara-cip button').count() > 6); t(ad('taşma boş'), !(await tas()).length);
    // işlem: soru önce, adımlar tek tek, sonuç en sonda
    await yaz('403-158'); t(ad('işlem başlığı'), await p.innerText('.ara-islem h2') === '403 − 158'); t(ad('önce soru'), /şunu sorun/.test(await p.innerText('.ara-islem')) && !/245/.test(await p.innerText('.ara-islem')) && await p.locator('.ara-adim').count() === 0);
    for(let i = 1; i <= 4; i++){ await p.click('.ara-islem .btn-primary'); t(ad(`adım ${i}`), await p.locator('.ara-adim li').count() === i); if(i < 4) t(ad(`adım ${i} sonucu söylemez`), !/245/.test(await p.innerText('.ara-islem'))); }
    t(ad('sonuç ve kontrol'), /= 245/.test(await p.innerText('.ara-islem')) && /245 \+ 158 = 403/.test((await p.innerText('.ara-islem')).replace(/\s+/g, ' '))); t(ad('taşma işlem'), !(await tas()).length); await p.screenshot({ path:`/tmp/abmato-ekran/ara-islem-${w}.png` });
    await p.click('.ara-islem .btn-primary'); t(ad('benzeri'), /^\d{3} − \d{3}$/.test(await p.innerText('.ara-islem h2')) && await p.innerText('.ara-islem h2') !== '403 − 158' && await p.inputValue('#ara-q') === await p.innerText('.ara-islem h2') && await p.locator('.ara-adim').count() === 0);
    await yaz('1/2 + 1/3'); t(ad('payda uyarısı'), /1\/2 \+ 1\/3/.test(await p.innerText('.ara-islem h2')) && /programında yok/.test(await p.innerText('.ara-islem')));
    await yaz('5+3-2'); t(ad('tek işlem'), /tek işlem/.test(await p.innerText('#ara-sonuc'))); await yaz('yüzde'); t(ad('program dışı'), /programında yok/.test(await p.innerText('#ara-sonuc')));
    await yaz('zzzq'); t(ad('bulunamadı'), /bulamadık/.test(await p.innerText('#ara-sonuc')) && await p.locator('.ara-cip button').count() > 6);
    await yaz('<img src=x onerror=alert(1)>'); t(ad('yazılan metin kod olmaz'), await p.locator('#ara-sonuc img').count() === 0); await p.evaluate(() => App.show('dashboard')); await p.evaluate(() => { App._ara = { q:'"><img src=x onerror=alert(1)>' }; App.show('ara'); }); t(ad('kutudaki metin kod olmaz'), await p.locator('#ara-body img').count() === 0);
    // her tür sonuç açılır, geri dönünce arama durur
    const G = {}; for(const x of D) (G[x.is[0]] ||= []).push(x.is.join('|')); const IS = Object.values(G).flatMap((L) => L.length > 40 && L[0][0] !== 'o' ? L.filter((_, i) => i % 19 === 0) : L);
    t(ad('iş türleri'), new Set(IS.map((x) => x.split('|')[0])).size >= 11);
    for(const is of IS){
      await p.evaluate(() => { App._closeModal(); App._ara = { q:'kesir' }; App.show('ara'); }); await p.evaluate((x) => App._araSec(x), is); await p.waitForTimeout(is.startsWith('okuma') ? 60 : 15);
      const s = await p.evaluate(() => ({ v:App._activeView, m:!!document.querySelector('.modal-body, .modal-sheet, .modal'), acik:document.querySelectorAll('#view-rehber.active details[open]').length, bos:!document.querySelector('.view.active')?.innerText.trim() }));
      t(ad(`${is} açıldı (${s.v})`), !s.bos && (s.v !== 'ara' || s.m)); if(/^(okul|yanlis)\|/.test(is)) t(ad(`${is} kartı açık`), s.acik === 1);
    }
    await p.evaluate(() => { App._closeModal(); App.show('dashboard'); }); await p.click('#view-dashboard .ara-kutu'); await yaz('bölme'); const ilk = await p.locator('#ara-sonuc .satir').count();
    t(ad('daha fazla'), await p.locator('#ara-sonuc .baglanti').count() > 0); await p.locator('#ara-sonuc .baglanti').first().click(); t(ad('daha fazla açıldı'), await p.locator('#ara-sonuc .satir').count() > ilk); t(ad('taşma sonuç'), !(await tas()).length); await p.screenshot({ path:`/tmp/abmato-ekran/ara-sonuc-${w}.png` });
    await p.locator('#ara-sonuc .satir').first().click(); await p.waitForSelector('#view-rehber.active details[open]'); await p.click('#view-rehber .nav-action-btn'); await p.waitForSelector('#view-ara.active'); t(ad('geri dönünce arama duruyor'), await p.inputValue('#ara-q') === 'bölme' && await p.locator('#ara-sonuc .satir').count() > ilk);
    // adresle açma
    await p.goto('about:blank'); await p.goto(HOST + '/app/#ara=' + encodeURIComponent('52 − 27')); await p.waitForSelector('#view-ara.active .ara-islem'); t(ad('adresten işlem'), await p.innerText('.ara-islem h2') === '52 − 27');
    // etkinlik araması boş kalınca buraya yol var
    await p.evaluate(() => App.show('activities')); await p.fill('#act-body input[type=search]', 'kerrat'); await p.waitForTimeout(450); await p.click('#act-body .kutu .btn'); await p.waitForSelector('#view-ara.active'); t(ad('etkinlikten aramaya'), await p.inputValue('#ara-q') === 'kerrat' && await p.locator('#ara-sonuc .satir').count() > 3);
    // siteden arama: kayıtsız aile de sonucu görür
    const c2 = await b.newContext({ viewport:{ width:w, height:780 }, serviceWorkers:'block' }), m = await c2.newPage(); m.on('pageerror', (e) => hata.push(e.message));
    await m.goto(HOST + '/takildiginizda.html'); t(ad('site taşma'), await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await m.screenshot({ path:`/tmp/abmato-ekran/ara-site-${w}.png` });
    await m.fill('#ara-s', '36 + 27'); await m.click('.ara-form button'); await m.waitForSelector('#view-ara.active .ara-islem'); t(ad('siteden işlem'), await m.innerText('.ara-islem h2') === '36 + 27'); await m.locator('#ara-sonuc .satir').first().click(); t(ad('kayıtsız açılır'), await m.waitForSelector('#view-rehber.active details[open]').then(() => true, () => false)); await c2.close();
    await c.close();
  }));
  await b.close();
  console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
