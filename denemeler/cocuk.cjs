/* Çocuk modu: çıkış kapısı, PIN, yerinde duran kutular, tek cümlelik yönerge; işlem kartları; kardeşlerin ayrı kayıtları; eski ortak kaydın aktarılması */
const { chromium } = require('playwright'); const path = require('path');
const HOST = process.argv[2] || 'http://localhost:8123', EK = '/tmp/abmato-ekran/cocuk-';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
(async () => {
  const { oku } = await import(path.join(__dirname, '../js/data/oyun-cekirdek.js'));
  const b = await chromium.launch(), SAYI = new Map(); for(let i = 0; i < 100000; i++) SAYI.set(oku(i), i);
  const ac = async (C, w = 360, ek = {}) => { const p = await (await b.newContext({ viewport:{ width:w, height:740 }, serviceWorkers:'block' })).newPage(); p.on('pageerror', (e) => hata.push(e.message));
    await p.addInitScript(([C, ek]) => { if(!/^http/.test(location.protocol) || localStorage['matevde_v2:parent']) return; localStorage['matevde_v2:parent'] = JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:C.map(([id, name, ageGroup]) => ({ id, name, ageGroup, completedActivities:[], observations:[] })) }); for(const k in ek) localStorage['matevde_v2:' + k] = JSON.stringify(ek[k]); }, [C, ek]);
    await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView === 'dashboard'); return p; };
  const metin = (p, s) => p.innerText(s), kapiSayi = async (p) => SAYI.get((await p.innerText('.kapi label b')).trim());

  // ── Çıkış kapısı
  { const p = await ac([['c', 'Deniz', 'preschool']]); await p.evaluate(() => App._openKidsMode()); await p.waitForTimeout(300);
    const kutu = () => p.$$eval('#kids-body .oyn-kutu, #kids-body [class*=kutu]', (L) => L.map((x) => x.innerText.replace('✓', '').trim() + '|' + x.className + '|' + (x.getAttribute('style') || '')).join('\n')), once = await kutu(); t('kutular var', once.length > 40);
    await p.evaluate(() => { const [k, y] = [App._storage.get('cocuk_oyun').c.L[0].kod, App._storage.get('cocuk_oyun').c.L[0].yas]; (App._parent.children[0].ciktiOyun ??= {})[k + '@' + y] = { n:5, d:5, t:1 }; App._bugunIsle('oyun', { tur:'yeni', kod:k, yas:y }); App._storage.set('parent', App._parent); App.show('kids'); }); t('oynanınca yer ve renk aynı', await kutu() === once);
    await p.reload(); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(400); t('yenilenince çocuk modunda', await p.evaluate(() => App._activeView === 'kids' && App._kidsMode.isOn())); t('yenilenince aynı kutular', await kutu() === once);
    await p.locator('button:visible', { hasText:'Çıkış' }).first().click(); await p.waitForTimeout(350); t('tek dokunuşla çıkılmaz', await p.evaluate(() => App._kidsMode.isOn() && App._activeView === 'kids')); t('kapı görünür', (await metin(p, '.modal')).includes('Büyükler için')); await p.screenshot({ path:EK + 'kapi.png' });
    const n = await kapiSayi(p); t('iki basamaklı ' + n, n > 12 && n < 100); await p.fill('#kapi-g', String(n + 1)); await p.getByRole('button', { name:'Çık', exact:true }).click(); t('yanlış sayı', await p.evaluate(() => App._kidsMode.isOn()) && (await metin(p, '#kapi-not')) === 'Sayı bu değil.'); t('boş', await p.inputValue('#kapi-g') === '');
    await p.getByRole('button', { name:'Çık', exact:true }).click(); t('boş yanıt açmaz', await p.evaluate(() => App._kidsMode.isOn())); await p.getByRole('button', { name:'Oyuna dön' }).click(); t('oyuna dön', await p.evaluate(() => App._activeView === 'kids' && !document.querySelector('.modal')));
    await p.locator('button:visible', { hasText:'Çıkış' }).first().click(); await p.fill('#kapi-g', String(await kapiSayi(p))); await p.keyboard.press('Enter'); await p.waitForTimeout(200); t('doğru sayı', await p.evaluate(() => !App._kidsMode.isOn() && App._activeView === 'dashboard' && !document.body.classList.contains('kids-mode')));
    // PIN
    await p.evaluate(() => App.show('profile')); await p.getByRole('button', { name:'PIN kur' }).click(); await p.fill('#pin-yeni', '12'); await p.getByRole('button', { name:'Kaydet' }).click(); t('kısa PIN', (await metin(p, '#kapi-not')).includes('4, 5 ya da 6')); t('hiç yokken kaldır yok', await p.getByRole('button', { name:'PIN’i kaldır' }).count() === 0); await p.fill('#pin-yeni', '4821'); await p.getByRole('button', { name:'Kaydet' }).click(); t('PIN kuruldu', await p.evaluate(() => App._kidsMode.verifyPin('4821'))); t('düğme değişti', await p.getByRole('button', { name:'PIN’i değiştir' }).count() === 1);
    await p.getByRole('button', { name:'PIN’i değiştir' }).click(); await p.fill('#pin-eski', '0000'); await p.fill('#pin-yeni', '5555'); await p.getByRole('button', { name:'Kaydet' }).click(); t('eski PIN sorulur', await p.evaluate(() => App._kidsMode.verifyPin('4821')) && (await metin(p, '#kapi-not')).includes('Şimdiki PIN')); await p.waitForTimeout(250); await p.screenshot({ path:EK + 'pin.png' }); await p.evaluate(() => App._closeModal());
    await p.evaluate(() => App._openKidsMode()); await p.evaluate(() => App._kidsExit()); t('kapı PIN ister', (await metin(p, '.kapi label')).includes('PIN’i yazın')); await p.fill('#kapi-g', '1111'); await p.keyboard.press('Enter'); t('yanlış PIN', await p.evaluate(() => App._kidsMode.isOn()));
    await p.getByRole('button', { name:'PIN’i unuttum' }).click(); const z = await kapiSayi(p); t('beş basamaklı ' + z, z >= 10000 && z < 100000); await p.waitForTimeout(250); await p.screenshot({ path:EK + 'unuttum.png' }); await p.fill('#kapi-g', String(z)); await p.keyboard.press('Enter'); t('unutunca çıkar, PIN kalkar', await p.evaluate(() => !App._kidsMode.isOn() && !App._kidsMode.hasPin()));
    t('taşma', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.context().close(); }

  // ── Çocuk modunda büyüklere yazılmış metin yok, sesli yönerge var
  { const p = await ac([['c', 'Deniz', 'grade_1']]); await p.evaluate(() => App._openKidsMode());
    for(const [ad, kod] of [['büyük', "App.show('magnitude')"], ['bakış', "App.show('struct-sub')"], ['blok', "App.show('corsi')"], ['kart', "App.show('fact')"], ['yol', "App.show('sayiyolu')"], ['masa', "App.show('masa')"]]){
      await p.evaluate(kod); await p.waitForTimeout(150); const s = await metin(p, '.view.active'); t(`${ad} çocuğa yazılmış: ${(s.match(/çocuğunuz\S*|siz |sorun\.|deyin/i) || [''])[0]}`, !/çocuğunuz|\bsiz\b|sorun\.|deyin/i.test(s));
      t(`${ad} tek cümle ve hoparlör`, await p.locator('.view.active .cocuk-giris p').count() === 1 && await p.locator('.view.active .cocuk-giris button').count() === 1); if(ad === 'bakış') await p.screenshot({ path:EK + 'bakis.png' }); }
    await p.context().close(); }

  // ── İşlem kartları
  for(const [y, D] of [['preschool', 1], ['grade_1', 3], ['grade_2', 4], ['grade_4', 5]]){ const p = await ac([['c', 'Deniz', y]]); await p.evaluate(() => App.show('fact')); t(`${y} deste ${D}`, await p.locator('#fact-body .satir').count() === D && (await metin(p, '#fact-body')).includes('Bugün 8 kart'));
    const S = await p.evaluate(() => Object.keys(App._spaced.decks()).map((k) => { const d = App._spaced.decks()[k].id, L = App._spaced.dueCards(d, 8); return { d, n:L.length, kolay:L.filter((c) => c.operands.some((x) => x < 2)).length, sira:L.every((c, i) => !i || c.a >= L[i - 1].a), tek:new Set(L.map((c) => c.q)).size }; })); t(`${y} kart ` + JSON.stringify(S), S.every((x) => x.n === 8 && x.tek === 8 && x.kolay <= 2) && S.filter((x) => x.sira).length < 2);
    await p.locator('#fact-body .satir').first().click(); let ilk = ''; for(let i = 0; i < 8; i++){ const c = await p.evaluate(() => { const s = App._factSession; return s.cards[s.idx]; }); if(!i) ilk = `${c.q} = ${c.a}`; await p.evaluate((v) => App._factAnswer(v), i ? c.a : c.a + 1); await p.locator('#fact-body .siradaki button, #fact-body button', { hasText:/Sıradaki|Bitir|Sonraki/ }).first().click(); }
    const s = await metin(p, '#fact-body'); t(`${y} bitiş ${s}`, s.includes('Bugünkü 8 kart bitti') && s.includes(ilk) && s.includes('Doğru: 7 / 8')); await p.getByRole('button', { name:'Destelere dön' }).click(); t(`${y} bitti yazar`, (await metin(p, '#fact-body .satir >> nth=0')).includes('✓ Bugünkü kartlar bitti')); await p.context().close(); }

  // ── Kardeşler: eski ortak kayıt ilk çocuğun, yenisi ayrı; çocuk silinince kayıt da gider
  { const p = await ac([['a', 'Ece', 'grade_2'], ['b', 'Can', 'grade_1']], 360, { corsi_best:5, error_log:[{ q:'2 + 3', expected:5, given:4, t:Date.now() }] }); const al = (k) => p.evaluate((k) => App._cocukDepo.get(k), k);
    t('eski kayıt ilk çocuğun', await al('corsi_best') === 5 && (await al('error_log')).length === 1); await p.evaluate(() => App._setActiveChild('b')); t('kardeşte yok', await al('corsi_best') === null && await al('error_log') === null); await p.evaluate(() => App._cocukDepo.set('corsi_best', 3)); await p.evaluate(() => App._setActiveChild('a')); t('karışmaz', await al('corsi_best') === 5);
    t('eski anahtar durur', await p.evaluate(() => App._storage.get('corsi_best')) === 5); await p.evaluate(() => App._removeChild('a')); t('silinen çocuğun kaydı gider', await p.evaluate(() => !Object.keys(localStorage).some((k) => /@a$/.test(k)) && App._storage.get('corsi_best') === null)); t('kardeşinki durur', await al('corsi_best') === 3 && await p.evaluate(() => App._getChild().id) === 'b'); await p.context().close(); }

  // ── Okunan öykü ana sayfada kendi adıyla durur
  { const p = await ac([['c', 'Deniz', 'grade_1']]); await p.evaluate(() => App._aksamAc()); await p.evaluate(() => App._aksamBaska()); const ad = await metin(p, '#aksam-ad'); await p.locator('#aksam-okuduk').click(); await p.evaluate(() => App.show('dashboard')); await p.waitForTimeout(200); t('okunan öykü: ' + ad, (await metin(p, '#view-dashboard')).includes(ad)); await p.context().close(); }
  console.log(`geçti ${gecti} kaldı`, kaldi.slice(0, 14), 'hata', hata.slice(0, 5)); await b.close(); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
