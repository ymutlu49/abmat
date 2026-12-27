/* Kaldığınız yer: sayfa yenilenince (telefon arka plandaki sayfayı boşaltınca) aynı ekran, aynı pencere, aynı soru açılır.
   Yeni açılışta Bugün gelir; üst üste iki yenileme ana ekrana döner; çocuk modu kilidi sürer. */
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123';
let gecti = 0; const kaldi = [], hata = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const KAYIT = { id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_2', completedActivities:[], observations:[] }, { id:'d', name:'Ali', ageGroup:'preschool', completedActivities:[], observations:[] }] };
(async () => {
  const b = await chromium.launch();
  const ac = async (k = KAYIT, yol = '/app/') => { const p = await (await b.newContext({ viewport:{ width:390, height:760 }, serviceWorkers:'block' })).newPage(); p.on('pageerror', (e) => hata.push(process.env.AYRINTI ? e.stack.slice(0, 900) : e.message)); p.on('console', (m) => m.type() === 'warning' && /kaldığı yer/.test(m.text()) && hata.push(m.text()));
    if(k) await p.addInitScript((k) => { if(!localStorage.getItem('matevde_v2:parent')) localStorage.setItem('matevde_v2:parent', JSON.stringify(k)); }, k);
    await p.goto(HOST + yol); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(250); return p; };
  const yenile = async (p) => { await p.evaluate(() => { if(App._yer) App._yer._an = 0; }); await p.reload(); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(450); };
  // sonradan yüklenen bölümler (“Basamaklar açılıyor…”) yerine oturmadan okunmasın; oturmuyorsa deneme düşer
  const metin = async (p) => { await p.waitForFunction(() => !/açılıyor…/.test((document.querySelector('.modal-body') || document.querySelector('.view.active')).innerText), null, { timeout:8000 }); return oku(p); };
  const oku = (p) => p.evaluate(() => { const k = document.querySelector('.modal-body') || document.querySelector('.view.active'); return k.innerText.replace(/\s+/g, ' ').trim(); });
  const gorunum = (p) => p.evaluate(() => App._activeView);
  /** Ekranı kurar, yeniler, metnin aynı kaldığına bakar. */
  const ayni = async (ad, kur, { k, yol, bekle = 250 } = {}) => {
    const p = await ac(k, yol); if(kur) await p.evaluate(kur); await p.waitForTimeout(bekle); const v = await gorunum(p), m = await metin(p); await yenile(p);
    const v2 = await gorunum(p), m2 = await metin(p); t(`${ad}: ekran ${v} → ${v2}`, v === v2); t(`${ad}: metin`, m.length > 40 && m === m2); if(m !== m2 && process.env.AYRINTI) console.log(ad, '\n', m.slice(0, 400), '\n', m2.slice(0, 400)); return p;
  };
  await Promise.all([
    (async () => { // süzülmüş listeden etkinlik; geri ve kapat eskisi gibi
      const p = await ayni('etkinlik', () => { App._suzAc({ malzeme:0 }); App._openActivity('y05'); }); await p.click('.modal-close, .modal [aria-label="Kapat"]'); await p.waitForTimeout(200);
      t('pencere kapanınca liste', await gorunum(p) === 'activities'); t('süzgeç durur', await p.evaluate(() => App._filter.malzeme === 0)); await p.goBack(); await p.waitForTimeout(250); t('geri tuşu ana ekrana', await gorunum(p) === 'dashboard'); await p.context().close(); })(),
    (async () => { const p = await ayni('Bugün’den etkinlik', () => App._openActivity('g02')); await yenile(p); await p.context().close(); })(),
    (async () => { // okurken kaydırılan yer
      const p = await ac(); await p.evaluate(() => App._openActivity('g02')); await p.waitForTimeout(300); const y = await p.evaluate(() => { const e = [document.querySelector('.modal-body'), ...document.querySelectorAll('.modal-overlay *')].find((e) => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY)); e.scrollTop = 180; return e.scrollTop; });
      await yenile(p); t('kaydırılan yer', y > 100 && await p.waitForFunction((y) => [...document.querySelectorAll('.modal-overlay *')].some((e) => Math.abs(e.scrollTop - y) < 32), y, { timeout:3000 }).then(() => true, () => false)); /* bir satırlık pay: yük altında yer 28 px kayabiliyor (olası neden: yazı tipinin geç gelmesi) */ await p.context().close(); })(),
    ...[['akşam öyküsü', () => App._aksamAc('q-ay')], ['basamak', () => { App._basamakAc('add'); App._basamakSec(5); }, 500], ['masa', () => { App._masaAc('onluk'); App._masa('gizle'); }], ['derine inme', () => App._derinAc('1')], ['günün anı', () => App._anAc('meal')], ['rehber', () => App._rehberAc('yanlis')],
      ['yarıyıl planı', () => App._tatilAc('yariyil')], ['kâğıt oyunu', () => App._kagitAc('buyuk-kart')], ['harita', () => App.show('yol')], ['program', () => App._progAc()], ['sayı doğrusu', () => App._sdAc('20')]].map(async ([ad, f, bekle]) => { const p = await ayni(ad, f, { bekle }); await p.context().close(); }),
    (async () => { const p = await ayni('Sayı Yolu', () => { App.show('sayiyolu'); App._syBasla(); App._syZar(); }); await p.context().close(); })(),
    ...[['okul oyunu', () => { App._okulOyunu('MAT.2.1.10'); const q = App._oyun.L[0]; App._oy('sec', q.dogru); App._oy('ileri'); }], ['hikâye problemleri', () => App._problemAc('karisik')], ['bu yanlış ne', () => App._yanlisAc('cetvel')], ['başlangıç oyunu', () => App._baslangic()]].map(async ([ad, f]) => {
      const p = await ayni(ad, f); await p.evaluate(() => { const o = App._oyun; App._oy(o.L[o.i].tip === 'yap' ? 'yaptik' : 'goster'); }).catch(() => {}); t(`${ad}: sürüyor`, await p.locator('#view-oyun button:visible').count() > 1); await p.context().close(); }),
    (async () => { // iki yenileme → ana ekran; yeni açılış → Bugün; çocuk değişirse açılmaz
      const p = await ac(); await p.evaluate(() => App._aksamAc('q-ay')); await yenile(p); t('ilk yenileme', await gorunum(p) === 'aksam'); await p.reload(); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(300); t('hemen ikinci yenileme ana ekrana', await gorunum(p) === 'dashboard');
      await p.evaluate(() => App._aksamAc('q-ay')); await yenile(p); await p.evaluate(() => { App._yer.yaz(); App._yer._dur = true; const y = JSON.parse(sessionStorage.abmato_yer); y.an -= 6e5; y.acildi -= 6e5; sessionStorage.abmato_yer = JSON.stringify(y); }); await p.reload(); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(300); t('dönüp hemen ayrılan, on dakika sonra yine bulur', await gorunum(p) === 'aksam');
      await p.evaluate(() => App._aksamAc('q-ay')); await p.goto(HOST + '/app/offline.html'); await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(300); t('yeni açılışta Bugün', await gorunum(p) === 'dashboard');
      await p.evaluate(() => App._openActivity('g02')); await p.evaluate(() => { const y = JSON.parse(localStorage['matevde_v2:parent']); y.aktif = 'd'; localStorage['matevde_v2:parent'] = JSON.stringify(y); }); await yenile(p); t('çocuk değişince açılmaz', !(await p.locator('.modal-overlay').count()));
      await p.evaluate(() => App._aksamAc('q-ay')); await p.evaluate(() => { App._yer._an = 0; const e = Date.now; Date.now = () => e() - 3 * 36e5; }); await p.reload(); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(300); t('üç saat sonra Bugün', await gorunum(p) === 'dashboard'); await p.context().close(); })(),
    (async () => { // kaydı olmayan, siteden doğrudan gelen
      const p = await ayni('kayıtsız masa', null, { k:null, yol:'/app/#masa=onluk' }); await p.evaluate(() => { App._yer._an = 0; App.show('splash'); }); await yenile(p); t('karşılama', await gorunum(p) === 'splash'); await p.context().close(); })(),
    (async () => { // çocuk modu
      const p = await ac(); await p.evaluate(() => { App._kidsMode.setOn(true); App.show('kids'); App._okulOyunu('MAT.2.1.10'); }); await yenile(p); t('çocuk modunda oyun sürer', await gorunum(p) === 'oyun' && await p.evaluate(() => App._kidsMode.isOn() && document.getElementById('bnav').hidden)); await p.evaluate(() => App.show('profile')); t('kilit sürer', await gorunum(p) === 'kids'); await p.context().close(); })(),
    (async () => { // kişisel bilgi yazılmaz
      const p = await ac(); await p.evaluate(() => { App._openActivity('g02'); App._yer.yaz(); }); const y = await p.evaluate(() => sessionStorage.getItem('abmato_yer')); t('ad yazılmaz', y && !/Deniz|Ela|Ali/.test(y)); await p.context().close(); })(),
  ]);
  console.log(`geçti ${gecti} kaldı`, kaldi, 'hata', hata.slice(0, 5)); await b.close(); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
