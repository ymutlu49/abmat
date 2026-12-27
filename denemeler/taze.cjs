/* Taze gözle yapılan ikinci gezintide bulunan aksaklıklar geri gelmesin (27 Aralık 2026). Numaralar o listenin sırasıdır. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const BUYUK = { large:true, xlarge:true };
(async () => {
  const b = await chromium.launch();
  const ac = async ({ w = 390, h = 844, g = 'grade_2', a11y = {}, ek = {}, saat, adres = '/app/' } = {}) => {
    const p = await (await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block', locale:'tr-TR', timezoneId:'Europe/Istanbul' })).newPage(); p.on('pageerror', (e) => hata.push(e.message));
    if(saat) await p.clock.setFixedTime(saat);
    if(g) await p.addInitScript(([g, a, ek]) => { if(localStorage.getItem('matevde_v2:parent')) return; localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:g, completedActivities:[], observations:[], ...ek }] })); localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify(a)); }, [g, a11y, ek]);
    await p.goto(HOST + adres); if(adres.startsWith('/app')) await p.waitForFunction(() => window.App?._activeView); return p; };
  const soruKoy = (p, s) => p.evaluate((s) => { App._okulOyunu('MAT.2.2.1'); const o = App._oyun; o.L[0] = { harf:'a', tip:'sayi', birim:'', ...s }; o.sonuc = []; o.bitti = false; o.mesaj = ''; o.yanlis = 0; o.s = { y:'' }; App.show('oyun'); }, s);
  const yaz = async (p, n) => { for(const k of String(n)) await p.locator(`.oy-tus [data-i="${k}"]`).click(); await p.locator('.oy-tus .tamam').click(); };
  const bitir = (p, sonuc) => p.evaluate((sonuc) => { const o = App._oyun; o.i = o.L.length - 1; o.bitti = true; o.sonuc = o.L.map((x, i) => ({ harf:x.harf, ...sonuc[i % sonuc.length] })); App._oy('ileri'); }, sonuc);

  await Promise.all([async () => { // 1 · 11 · 23
    const p = await ac({ w:360, h:640 });
    for(const [soru, cevap, y, bekle] of [['92 − 38 = ?', 54, 66, 'boz'], ['92 − 38 = ?', 54, 64, 'bir azalır'], ['48 + 35 = ?', 83, 713, 'bir onluk eder'], ['36 + 27 = ?', 63, 53, 'bir onluk eder'], ['403 − 158 = ?', 245, 355, 'onluk da yok'], ['7 × 6 = ?', 42, 36, 'Bir grup']]){
      await soruKoy(p, { soru, cevap }); await yaz(p, y); let m = await p.innerText('.oy-geri'); t(`1 ${soru} ${y}: ${m}`, m.includes(bekle));
      const k = await p.locator('.oy-tus .tamam').boundingBox(); t(`23 Tamam ekranda ${JSON.stringify(k)}`, k.y + k.height <= 641);
      await p.locator('.oy-tus [data-i="5"]').click(); const k2 = await p.locator('.oy-tus .tamam').boundingBox(); t('23 tuşlar yerinde', Math.abs(k2.y - k.y) < 2 && (await p.innerText('.oy-geri')).includes(bekle));
      await p.locator('.oy-tus [data-i="sil"]').click(); await yaz(p, y); m = await p.innerText('#oyun-body'); t(`1 ikinci yanlışta da ${soru}`, m.includes(bekle));
    }
    await soruKoy(p, { soru:'38 + 54 = 92 ise 92 − 38 = ?', cevap:54 }); await yaz(p, 66); t('1 hazır eşitlik varken onluk bozma söylenmez', !(await p.innerText('.oy-geri')).includes('boz'));
  }, async () => { // 2
    const p = await ac({ g:null, adres:'/app/#oyun=MAT.2.2.1' }); await p.waitForFunction(() => App._activeView === 'oyun'); await bitir(p, [{ ilk:true, ok:true }]);
    let m = await p.innerText('#oyun-body'); t('2 kurulumsuz bitiş', m.includes('Uygulamayı kuralım') && !m.includes('Oyunlara dön')); await p.locator('.oy-kur button').click(); await p.waitForFunction(() => App._activeView === 'onboarding');
    // 13: geri dönünce yazılanlar durur
    await p.fill('#ob-cname', 'Zerrin'); await p.locator('#ob-body label:has([value="grade_2"])').click(); await p.locator('#view-onboarding button[aria-label="Geri"]').click(); await p.evaluate(() => App.beginFree());
    t('13 ad durur', await p.inputValue('#ob-cname') === 'Zerrin' && await p.locator('#ob-body [value="grade_2"]').isChecked()); await p.locator('#ob-body .btn-primary').click(); await p.waitForFunction(() => App._activeView === 'dashboard');
    t('2 oyun çocuğa geçti', await p.locator('.satir.tamam[data-bugun=oyun]').count() === 1); await p.evaluate(() => App.show('progress')); m = await p.innerText('#prog-body'); t('2 gelişimde görünür', m.includes('Zerrin ile: 1 oyun') && m.includes('Problem Dedektifi'));
    t('2 misafir kaydı silinir', await p.evaluate(() => !localStorage.getItem('matevde_v2:misafir')));
  }, async () => { // 3 · 14
    const p = await ac({ g:'grade_4' }); let n = 0;
    for(const k of ['onluk', 'dogru', 'terazi', 'bloklar', 'alan', 'kesir', 'saat', 'para']){ await p.evaluate((k) => App._masaAc(k), k);
      for(let i = 0; i < 9; i++){ const d = p.locator('#masa-body button:has-text("soru")').first(); if(!await d.count()) break; await d.click(); const g = p.locator('#masa-body button:has-text("Yanıtı göster")'); if(!await g.count()) break; t(`3 ${k} yanıt kapalı`, await p.locator('.ms-yanit').count() === 0); await g.click(); const y = await p.innerText('.ms-yanit'); t(`3 ${k}: ${y}`, /^Yanıt: .{2,}/.test(y)); n++; } }
    t(`3 yeterince soru (${n})`, n > 30);
    await p.evaluate(() => App._masaKisa('kesir:2+3/8')); t('14 iki renk', await p.locator('.ms-parca .dolu').count() === 5 && await p.locator('.ms-parca .iki').count() === 3 && (await p.innerText('#masa-body')).includes('2/8 + 3/8 = 5/8'));
  }, async () => { // 4 · 5 · 6 · 7 · 16
    const p = await ac(); await p.evaluate(() => { App._baslangic(); for(let k = 0; k < 40 && App._oyun?.i < 8; k++){ const o = App._oyun, x = o.L[o.i]; if(!x) break; o.bitti = true; o.sonuc[o.i] = { harf:x.harf, ilk:true, ok:true, kod:x.kod, yas:x.yas }; App._oy('ileri'); } }); await p.evaluate(() => App.show('dashboard'));
    t('4 başlangıç oyunu işaretlenir', (await p.innerText('.satir.tamam[data-bugun=oyun]').catch(() => '')).includes('Nereden başlayalım'));
    const q = await ac(); await q.evaluate(() => { App.show('problem'); App._problemAc('azal'); }); await bitir(q, [{ ilk:true, ok:true }]); await q.evaluate(() => App.show('dashboard')); t('4 hikâye problemi', (await q.innerText('.satir.tamam[data-bugun=oyun]').catch(() => '')).includes('Hikâye Problemleri'));
    await q.evaluate(() => App.show('progress')); let m = await q.innerText('#prog-body'); t('5 gelişimde sayılır', m.includes('1 oyun') && m.includes('Hikâye Problemleri') && !m.includes('İlk etkinliğiniz sizi bekliyor'));
    await q.evaluate(() => { App._rehberAc('yanlis'); App._yanlisAc('onlukboz'); }); if(await q.evaluate(() => App._activeView === 'oyun')){ await bitir(q, [{ ilk:true, ok:true }]); await q.evaluate(() => App.show('progress')); t('5 beş soru', (await q.innerText('#prog-body')).includes('Beş soruyla çalış')); }
    await q.evaluate(() => App._aksamAc()); await q.locator('.aksam-yanit summary').first().click(); t('6 yanıt işaretlemez', await q.locator('#aksam-okuduk').count() === 1); await q.locator('#aksam-okuduk').click(); t('6 okuduk', (await q.innerText('.aksam-tamam')).includes('Bugün okudunuz'));
    await q.evaluate(() => App._okulOyunu('MAT.2.2.1')); await bitir(q, [{ ilk:false, ok:false }]); m = await q.innerText('#oyun-body'); t('7 zorlanana üst basamak yok', !m.includes('Bir adım ilerisi') && m.includes('Biraz daha kolayı'));
    const kolaysiz = await q.evaluate(() => { for(const k of ['MAT.1.1.1', 'MAT.1.1.2', 'MAT.1.2.1', 'MAT.1.3.1', 'MAT.1.4.1']){ App._okulOyunu(k); const o = App._oyun; if(!o) continue; o.i = o.L.length - 1; o.bitti = true; o.sonuc = o.L.map((x) => ({ harf:x.harf, ilk:false, ok:false })); App._oy('ileri'); const m = document.getElementById('oyun-body').innerText; if(!m.includes('Biraz daha kolayı')) return m; } return 'Bugünlük bu kadar yeter'; }); t('7 kolayı yoksa', kolaysiz.includes('Bugünlük bu kadar yeter') && !kolaysiz.includes('Bir adım ilerisi'));
    await q.evaluate(() => App._okulOyunu('MAT.2.2.1')); await bitir(q, [{ ilk:true, ok:true }, { ilk:false, ok:true }]); t('16 kendisi buldu', /soruyu yeniden deneyip kendisi buldu/.test(await q.innerText('#oyun-body')));
  }, async () => { // 9 · 12
    const p = await ac({ saat:new Date('2027-01-05T20:30:00+03:00') }); t('9 akşam', (await p.innerText('#view-dashboard')).includes('İyi akşamlar')); await p.evaluate(() => App._bugunIsle('oyun', { tur:'yol' })); await p.evaluate(() => App.show('games')); await p.evaluate(() => App.show('dashboard')); t('9 işaretli', await p.locator('.satir.tamam').count() === 1);
    await p.clock.setFixedTime(new Date('2027-01-06T08:10:00+03:00')); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); t('9 sabah yeni gün', (await p.innerText('#view-dashboard')).includes('Günaydın') && await p.locator('.satir.tamam').count() === 0);
    await p.evaluate(() => App._takvimAc()); const gun = () => p.$$eval('[name="takvim-gun"]:checked', (l) => l.map((x) => x.value).join()); const an = (i) => p.locator('.takvim-an label').nth(i).click();
    await an(0); const g0 = await gun(), s0 = await p.inputValue('#takvim-saat'); await an(1); t('12 öneri gelir', await gun() !== g0 || await p.inputValue('#takvim-saat') !== s0); await p.locator('.takvim-gun label').nth(6).click(); await p.fill('#takvim-saat', '18:15'); const g1 = await gun(); await an(2); t('12 elle seçilen durur', await gun() === g1 && await p.inputValue('#takvim-saat') === '18:15');
  }, async () => { // 10 · 22 · 15 · 24
    const p = await ac(); await p.evaluate(() => { App.show('progress'); App._basamakAc(); }); t('22 alt menüde Gelişim', (await p.innerText('#bnav .active')).includes('Gelişim')); await p.locator('[data-konu=add]').click(); await p.click('#basamak-body summary:has-text("Bütün basamaklar")'); await p.waitForSelector('.bsm-s'); t('10 örnekli satırlar', /5 \+ 6 = 11/.test(await p.innerText('.bsm-s[data-n="10"]')));
    for(let n = 0; n <= 12; n++){ await p.evaluate((n) => App._basamakSec(n), n); const m = await p.innerText('.bsm-cik'); t(`10 çıkarma ${n}`, m.length > 40 && !/undefined/.test(m)); }
    const m = await p.innerText('#basamak-body'), etk = await p.locator('#basamak-body .prog-etk').count(); t('10 “etkinlik” yalnız varsa', m.includes('etkinliklerle') === etk > 0); await p.locator('#view-basamak button[aria-label="Geri"]').click(); await p.waitForTimeout(50); t('22 listeye döner', await p.locator('#basamak-body [data-konu]').count() === 20); await p.locator('#view-basamak button[aria-label="Geri"]').click(); t('22 sonra Gelişim', await p.evaluate(() => App._activeView) === 'progress');
    await p.evaluate(() => App._rehberAc('okul')); const D = p.locator('#rehber-body details'); const N = await D.count(); let i = 0; for(; i < N; i++) if(await D.nth(i).locator('button:has-text("Masa")').count()) break;
    await D.nth(i).locator('summary').click(); await p.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {})))); await D.nth(i).locator('button:has-text("Masa")').first().scrollIntoViewIfNeeded(); await D.nth(i).evaluate((d) => d.addEventListener('click', () => { window.__y0 = d.getBoundingClientRect().y; }, true)); await D.nth(i).locator('button:has-text("Masa")').first().click(); const y0 = { y:await p.evaluate(() => window.__y0) }; // dokunulan andaki yer: denemenin kendi kaydırması sayılmasın
     await p.waitForFunction(() => App._activeView === 'masa'); await p.locator('#view-masa button[aria-label="Geri"]').click(); await p.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {})))); // ekranın açılış hareketi bitmeden ölçülmesin
    const y1 = await D.nth(i).boundingBox(); t(`15 konu açık ve yerinde (${Math.round(y0.y)} → ${Math.round(y1.y)})`, await D.nth(i).evaluate((d) => d.open) && Math.abs(y0.y - y1.y) < 4);
    // Akşam öyküsü kartı: adı yazan öykü açılır
    t('okunan öykü yeniden açılır', await p.evaluate(() => { const v = App._storage.get('bugun'), c = App._childId, ad = () => document.querySelector('#view-dashboard [data-bugun=aksam] strong, #view-dashboard [data-bugun=aksam] h2').textContent.trim(); App.show('dashboard'); const gunun = ad(); App._aksamAc(gunun === 'Arının Evi' ? 'ip' : 'ari'); const id = App._aksam; App._aksam = (id + 3) % 20; App.show('aksam'); document.getElementById('aksam-okuduk').click(); App.show('dashboard'); const a = ad(), k = document.querySelector('#view-dashboard [data-bugun=aksam]'); (k.tagName === 'BUTTON' ? k : k.querySelector('.btn')).click(); return a !== gunun && document.getElementById('view-aksam').innerText.includes(a); }));
    await p.evaluate(() => App.show('kalkmis-ekran')); t('bilinmeyen ekran Bugün’e döner', await p.evaluate(() => App._activeView) === 'dashboard' && (await p.innerText('#view-dashboard')).length > 100);
    await p.evaluate(() => App._openActivity('v04')); const e = await p.innerText('.modal-body'); t('24 malzeme gerekmezken “Yoksa” denmez', e.includes('Şöyle de olur') && !e.includes('Yoksa:'));
  }, async () => { // 8 · 18
    const p = await ac({ g:null, adres:'/ogretmenler/okuma/1-sinif-yanlis' }); if(await p.locator('.ok-madde').count()){ const o = () => p.evaluate(() => [...document.querySelectorAll('.ok-madde')].indexOf(document.activeElement.closest('.ok-madde'))), S = [];
      const n = await p.locator('.ok-madde').count(); for(let k = 0; k <= n; k++){ await p.locator('[data-ok="git"]').click(); S.push(await o()); } t('8 ilerler, sonda başa döner: ' + S, S[0] === 0 && S[1] === 1 && S[n] === 0); t('18 Çocuğa sorun', (await p.innerText('.ok-form')).includes('Çocuğa sorun')); } else t('8 sayfa yok', false);
  }, async () => { // 20 · 21
    const p = await ac({ w:320, h:640, a11y:BUYUK }); await p.evaluate(() => App._masaKisa('bloklar:1,3,5')); const K = await p.$$eval('.ms-sut .ms-say', (l) => l.map((x) => x.getBoundingClientRect()).map((r) => [r.left, r.right])); t('21 düğmeler ayrı ' + K, K[0][1] <= K[1][0] && K[1][1] <= K[2][0]);
    await p.evaluate(() => App._takvimAc()); t('21 gün adları kutusunda', await p.$$eval('.takvim-gun span', (l) => l.every((x) => x.scrollWidth <= x.clientWidth + 1))); await p.evaluate(() => App._closeModal());
    for(const y of ['10', '20', '100']){ await p.evaluate((y) => { App.show('sayiyolu'); App._syBirak?.(); App._syYol(y); App._syBasla(); }, y); const s = await p.evaluate((y) => { const k = document.querySelector(`.sy-kare[data-n="${y}"]`), a = k.querySelector('span').getBoundingClientRect(), f = k.querySelector('.bayrak'), r = f.getBoundingClientRect(); const c = document.createRange(); c.selectNodeContents(f); const q = c.getBoundingClientRect(); return { a:[a.right, a.bottom], q:r.width ? [q.left, q.top] : null, ic:a.width > 0 && a.width <= k.clientWidth }; }, y); t(`20 ${y} okunur ${JSON.stringify(s)}`, s.ic && (!s.q || s.q[0] >= s.a[0] - 3 || s.q[1] >= s.a[1] - 3)); }
  }].map((f) => f()));
  await b.close(); console.log('taze: geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
