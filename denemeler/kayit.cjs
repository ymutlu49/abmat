/* Kayıt doğru çocuğa mı gidiyor, yanlış yanıta söylenen söz doğru mu, yedek dosyası güvenli mi, ekran yenilenince odak duruyor mu. (Bağımsız kod incelemesinin bulguları.) */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [];
const t = (ad, x) => x ? gecti++ : kaldi.push(ad);
(async () => {
  const { yanlisOku } = await import('../js/data/oyun-ipucu.js'), { yerelGun } = await import('../js/core/gun.js');
  const oku = (a, op, b, y) => yanlisOku({ tip:'sayi', soru:`${a} ${op} ${b} kaç eder?`, cevap:op === '+' ? a + b : a - b }, y);
  t('7007 − 3418: olmayan yüzlük bozdurulmaz', /onluk da yüzlük de yok.*binliği/.test(oku(7007, '−', 3418, 4411))); t('5000 − 2025', /binliği/.test(oku(5000, '−', 2025, 3025))); t('403 − 158: yüzlük var', /Önce bir yüzlüğü/.test(oku(403, '−', 158, 355)));
  t('eksik sayma', /Sayarak bulduysan/.test(oku(8, '+', 3, 10)) && /Sayarak bulduysan/.test(oku(13, '−', 3, 11))); t('ters yönde yön verilmez', [oku(8, '+', 3, 12), oku(13, '−', 3, 9)].every((x) => x === 'Çok yaklaştın. Bir daha, yavaşça say.')); t('verilen sayıyı yazan', !/Sayarak/.test(oku(5, '−', 3, 3)) && !/Sayarak/.test(oku(9, '+', 1, 9)));
  t('10’a inme yalnız 11–19', oku(10, '−', 3, 13) === '' && !/10’a in/.test(oku(20, '−', 7, 27)) && /10’a in/.test(oku(13, '−', 5, 12))); t('10’a tamamlama yalnız 10’dan küçükte', !/10’a tamamla/.test(oku(12, '+', 8, 10)));
  t('tam 10 olunca da doğru söz', /10 ya da daha çok/.test(oku(57, '+', 13, 60)) && !/geçti/.test(oku(424, '+', 296, 710)));
  // Bütün üç basamaklı bozmalar: bozulacağı söylenen basamak gerçekten var mı?
  let yanlis = 0, bakilan = 0; for(let i = 0; i < 40000; i++){ const a = 21 + Math.floor(Math.random() * 9979), b = 1 + Math.floor(Math.random() * (a - 1)), y = [0, 1, 2, 3].reduce((x, k) => x + Math.abs(Math.floor(a / 10 ** k) % 10 - Math.floor(b / 10 ** k) % 10) * 10 ** k, 0), s = oku(a, '−', b, y); if(!s) continue; bakilan++; const r = (k) => Math.floor(a / 10 ** k) % 10; if(/Bir onluğu/.test(s) && !r(1) || /bir yüzlüğü|Bir yüzlüğü/.test(s) && !r(2) || /binliği/.test(s) && !r(3)) yanlis++; }
  t(`bozulacak basamak hep var (${yanlis}/${bakilan})`, bakilan > 5000 && !yanlis);
  t('yerel gün', /^\d{4}-\d\d-\d\d$/.test(yerelGun()) && yerelGun(new Date(2026, 0, 5, 0, 30)) === '2026-01-05');

  const b = await chromium.launch();
  const kayit = (ek = {}, C = [{}]) => ({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:C.map((c, i) => ({ id:'c' + i, name:'Deneme ' + i, ageGroup:'grade_2', completedActivities:[], observations:[], ...c })), ...ek });
  const ac = async (P, hash = '', ctx = {}) => { const c = await b.newContext({ viewport:{ width:390, height:780 }, serviceWorkers:'block', locale:'tr-TR', ...ctx }), p = await c.newPage(); p.on('pageerror', (e) => hata.push(e.message)); if(ctx.saat) await p.clock.install({ time:new Date(ctx.saat) }); await p.addInitScript((k) => { if(/^http/.test(location.protocol) && k && !localStorage.getItem('matevde_v2:parent')) localStorage.setItem('matevde_v2:parent', JSON.stringify(k)); }, P); await p.goto(HOST + '/app/' + hash); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(300); return p; };
  const oku2 = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('matevde_v2:parent')));
  await Promise.all([
    async () => { // yeni çocuk etkin olur ve yeniden açılınca da etkin kalır
      const p = await ac(kayit({ aktif:'c0' }, [{ ageGroup:'grade_4' }])); await p.evaluate(() => { App._yolSel = '3'; App._prSinif = 4; App._progSel = '4'; App.show('profile'); App._addChildPrompt(); });
      await p.fill('#cocuk-ad', 'Yeni'); await p.locator('.kurulum label', { hasText:'1. sınıf' }).first().click(); await p.click('.kurulum .btn-primary'); await p.waitForTimeout(300);
      let P = await oku2(p); const yeni = P.children[1]?.id; t('yeni çocuk eklendi', !!yeni); t('yeni çocuk etkin diye yazıldı', P.aktif === yeni);
      t('eski sınıf seçimi kalmadı', await p.evaluate(() => !App._yolSel && !App._prSinif && !App._progSel)); await p.reload(); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(300); t('yeniden açılınca yeni çocuk', await p.evaluate(() => App._getChild()?.name) === 'Yeni');
      await p.evaluate(() => { App.show('yol'); App._yolSec('3'); App._setActiveChild('c0'); }); t('çocuk değişince harita kendi sınıfında', await p.evaluate(() => { App.show('yol'); return document.querySelector('#view-yol .prog-sec[aria-pressed="true"]')?.textContent.trim(); }).then((x) => /^4/.test(x || '')));
    },
    async () => { // kayıtsız ziyaretçi Diskalkuli sayfasında: hesap isteyen düğme yok, kopyalama var
      const p = await ac(null, '#diskalkuli'); await p.waitForSelector('#view-dyscalculia.active details'); const s = await p.evaluate(() => { document.querySelectorAll('#dysc-body details').forEach((d) => d.open = true); return [...document.querySelectorAll('#dysc-body button')].map((x) => x.textContent.trim()); });
      t('kayıtsızda not düğmesi yok', !s.some((x) => /Görüşme notu|okudum/.test(x))); t('kopyala var', s.includes('Kopyala'));
      const q = await ac(kayit()); const r = await q.evaluate(() => { App.show('dyscalculia'); document.querySelectorAll('#dysc-body details').forEach((d) => d.open = true); return document.getElementById('dysc-body').textContent; }); t('kayıtlıda var', /Görüşme notu hazırla/.test(r) && /okudum/.test(r));
    },
    async () => { // karışık hikâye oyunu Gelişim’de görünür
      const g = yerelGun(); const p = await ac(kayit({}, [{ problem:{ 2:{ karisik:{ n:1, s:[4, 5], t:g } } } }])); await p.evaluate(() => { App.show('progress'); document.querySelectorAll('#prog-body details').forEach((x) => { x.open = true; }); }); const x = await p.innerText('#prog-body'); t('karışık satırı', /Hikâye Problemleri\s+Karışık/.test(x) && !/İlk etkinliğiniz/.test(x));
    },
    async () => { // yedekten gelen yazı kod olarak çalışmaz; sağlam yedek aynen geri gelir
      const p = await ac(kayit({}, [{ ciktiOyun:{ 'MAT.2.1.1':{ n:2, b:{ a:[4, 3], 'ç':[2, 1] }, s:[[3, 5, '2026-12-20']], t:1, son:'2026-12-24' } }, basamak:{ add:5 }, problem:{ 2:{ artis:{ n:1, s:[4, 5], t:'2026-12-20' } } } }]));
      const r = await p.evaluate(() => { const S = App._storage, y = S.exportAll(), once = JSON.stringify(y.data.parent); S.importAll(JSON.parse(JSON.stringify(y))); const ayni = JSON.stringify(S.get('parent')) === once;
        const k = JSON.parse(JSON.stringify(y)), c = k.data.parent.children[0], X = '<img src=x onerror="window.__k=1">'; c.name = X; c.ciktiOyun['MAT.2.1.1'].n = X; c.ciktiOyun["MAT.2.1.2@');window.__k=1;('"] = { n:1, son:'2026-12-24' }; c.problem[2].artis.n = X; c.calis = { ters:{ n:X, t:X } }; k.data.obs_notes = [{ text:X }]; S.importAll(k); App._parent = S.get('parent'); App._childId = 'c0'; for(const v of ['dashboard', 'profile', 'progress', 'yol', 'teacher', 'planner', 'notifications']) App.show(v); const kotu = JSON.parse(JSON.stringify(y)); kotu.data.parent.children[0].id = "c0');alert(1);('"; let geri = false; try { S.importAll(kotu); } catch { geri = true; } return { ayni, geri, ad:S.get('parent').children[0].name }; });
      await p.waitForTimeout(300); t('sağlam yedek değişmez', r.ayni); t('kötü kimlik geri çevrilir', r.geri); t('kod çalışmadı', !(await p.evaluate(() => window.__k)) && !/<img/.test(r.ad));
    },
    async () => { // yedekteki tırnaklar düğmenin içinden taşıp kod olmaz
      const p = await ac(kayit({}, [{ ageGroup:'preschool', programYas:'48-60' }])); const s = await p.evaluate(() => { const S = App._storage; App.show('dashboard'); const k = JSON.parse(JSON.stringify(S.exportAll())), X = `x" onanimationstart="window.__k=1" style="animation:spin 1s" data-a="`, Y = `');window.__k=1;('`; App._openKidsMode(); const co = S.get('cocuk_oyun'); App._kidsMode.setOn(false);
        k.data.parent.children[0].programYas = X; k.data.bugun = S.get('bugun'); k.data.bugun.c0.o = { tur:'yeni', kod:'MAT.2.1.1', yas:X }; k.data.cocuk_oyun = { c0:{ ne:co.c0.ne.replace('48-60', X), L:co.c0.L.map((x) => ({ ...x, yas:Y })) } }; k.data['fact_practice@c0'] = { add10:{ cards:{ k:{ q:X, a:1, operands:[3, 4], box:1, op:'+' } }, stats:{} } }; k.data['obs_notes@c0'] = { a01:'“Kaç?” dedi, "üç" dedim; Ela\'nın &#39; işi' };
        S.importAll(k); App._parent = S.get('parent'); App._childId = 'c0'; for(const v of ['dashboard', 'fact', 'progress', 'profile']) App.show(v); try { App._factOpen('add10'); } catch { /* boş */ } App._openKidsMode(); document.querySelectorAll('#kids-body .oyun-kutu')[0]?.click(); return { not:S.get('obs_notes@c0').a01, kalan:S.get('cocuk_oyun')?.c0?.L?.some((x) => /window/.test(x.yas || '')) }; });
      await p.waitForTimeout(400); t('tırnakla gelen kod çalışmadı', !(await p.evaluate(() => window.__k))); t('günlük öneri dosyadan alınmaz', !s.kalan); t(`not okunur kalır (${s.not})`, s.not.startsWith('“Kaç?” dedi, “üç” dedim; Ela’nın &'));
    },
    async () => { // telefonda yer yokken eski ortak kayıt gözden kaybolmaz; silinen çocuğun günlük kaydı da gider
      const p = await ac(kayit({}, [{}, {}])); const r = await p.evaluate(() => { const L = Array.from({ length:200 }, (_, i) => ({ q:'3 + 4', given:i, expected:7 })); for(const k of Object.keys(localStorage)) if(/error_log/.test(k)) localStorage.removeItem(k); App._storage.set('error_log', L); const S = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(/@/.test(k)) throw new Error('dolu'); return S.call(this, k, v); }; const dolu = App._cocukDepo.get('error_log', []).length; Storage.prototype.setItem = S; const sonra = App._cocukDepo.get('error_log', []).length;
        App.show('dashboard'); App._setActiveChild('c1'); App.show('dashboard'); const once = !!App._storage.get('bugun')?.c1; App._removeChild('c1'); return { dolu, sonra, once, kaldi:!!App._storage.get('bugun')?.c1 }; });
      t(`yer yokken kayıt görünür (${r.dolu}, ${r.sonra})`, r.dolu === 200 && r.sonra === 200); t('silinen çocuğun günlük kaydı gider', r.once && !r.kaldi);
    },
    async () => { // Hesap yolları: ayrıntı baştan açılır
      const p = await ac(kayit()); await p.evaluate(() => App.show('strategies')); await p.click('#strategies-body summary:has-text("Öbür yollar")'); const s = p.locator('#strategies-body .oyun-kutu').last(); await s.scrollIntoViewIfNeeded(); await s.click(); await p.waitForTimeout(150); t('yol baştan', await p.evaluate(() => { const r = document.querySelector('#strategies-body h2').getBoundingClientRect(); return r.top > 40 && r.top < 400 && document.activeElement.tagName === 'H2'; }));
    },
    async () => { // iki kez bulamayan çocuk isterse yolu görür; bulan görmez
      const p = await ac(kayit()); await p.evaluate(() => App._problemAc('azal'));  await p.waitForSelector('#view-oyun.active .oy-soru, .oy-soru'); await p.evaluate(() => { const t = App._oyun.L[0]; Object.assign(t, { soru:'52 fındığın 27’si yendi. Kaç fındık kaldı?', isl:'52 − 27', tip:'sayi', cevap:25, acik:'52 − 27 = 25' }); App._oyun.s = { y:'' }; delete t.secenek; delete t.gorsel; delete t.serit; delete t.seritTam; App._oy('tus', 9); });
      for(let i = 0; i < 2; i++){ await p.evaluate(() => { App._oyun.s.y = ''; App._oy('tus', 3); App._oy('tus', 5); }); t(`${i + 1}. denemede adım yok`, await p.locator('.oy-adim').count() === 0); await p.evaluate(() => App._oy('kontrol')); await p.waitForTimeout(120); }
      t('adımlar kapalı durur', await p.locator('.oy-adim').count() === 1 && !(await p.locator('.oy-adim[open]').count())); await p.click('.oy-adim summary'); const m = await p.innerText('.oy-adim'); t('adımlar', /Bir onluğu boz/.test(m) && /12 − 7 = 5/.test(m.replace(/\u00A0/g, ' ')) && /Sonuç 25/.test(m)); await p.screenshot({ path:'/tmp/abmato-ekran/oy-adim.png' });
      await p.click('.oy-devam'); t('sıradaki soruda kapanır', await p.locator('.oy-adim').count() === 0);
    },
    async () => { // Kaç Nokta: okul öncesine beşten çok nokta denmez
      const f = async (g) => { const p = await ac(kayit({}, [{ ageGroup:g }])); return p.evaluate(() => { App.show('subitizing'); let y = ''; const eski = App._kisaBitti; App._kisaBitti = (k, d, n, m) => { y = m; }; App._sub = { correct:5, maxTurns:8 }; App._subFinish(); App._kisaBitti = eski; return y; }); };
      const [o, i] = [await f('preschool'), await f('grade_2')]; t(`okul öncesi sözü (${o})`, /Dört ve beş/.test(o)); t('2. sınıf sözü', /Beşten çok/.test(i));
    },
    async () => { // yenilenen ekranda odak kaybolmaz
      const p = await ac(kayit()); for(const [v, sec] of [['aksam', '#aksam-okuduk'], ['books', '#books-body .btn-ghost'], ['activities', '#act-body [onclick*="_setFilter"], #act-body .sec-dugme'], ['yol', '#view-yol .prog-sec:not([aria-pressed="true"])']]){
        await p.evaluate((x) => App.show(x), v); await p.waitForTimeout(150); const d = p.locator(sec).first(); if(!await d.count()){ t(`${v}: düğme bulunamadı`, false); continue; } await d.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(260); t(`${v}: odak duruyor`, await p.evaluate(() => document.activeElement !== document.body && document.querySelector('.view.active').contains(document.activeElement))); }
      const q = await ac(null, '#diskalkuli'); await q.waitForSelector('#view-dyscalculia.active details'); await q.locator('#dysc-body summary', { hasText:'Bu yaşta ne olağan?' }).click(); const s = q.locator('#dysc-body .rhb-sinif .sec-dugme:not([aria-pressed="true"])').last(), ad = await s.innerText(); await s.focus(); await q.keyboard.press('Enter'); await q.waitForTimeout(200);
      t('diskalkuli: odak seçilen sınıfta', await q.evaluate(() => document.activeElement.matches('.rhb-sinif [aria-pressed="true"]') && document.activeElement.textContent) === ad);
    },
    async () => { // gece yarısından sonra oynanan oyun aynı gün “bugün”
      const p = await ac(kayit(), '', { timezoneId:'Europe/Istanbul', saat:'2026-12-26T22:30:00Z' }); await p.evaluate(() => { const c = App._getChild(); App._oyunKayit = 1; return c; });
      const x = await p.evaluate(async () => { App._okulOyunu('MAT.2.1.1'); return App._activeView; }); t('oyun açıldı', x === 'oyun'); const g = await p.evaluate(() => { const o = App._oyun; return !!o; }); t('oyun var', g);
      const gun = await p.evaluate(() => { const d = new Date(); return d.getHours() + ' ' + d.toISOString().slice(0, 10); }); t(`saat 01 iken UTC dünü gösteriyor (${gun})`, gun === '1 2026-12-26'); t('yerel gün 27', yerelGun(new Date(2026, 11, 27, 1, 30)) === '2026-12-27');
    },
  ].map((f) => f().catch((e) => hata.push(e.message.split('\n')[0]))));
  await b.close();
  console.log('geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
