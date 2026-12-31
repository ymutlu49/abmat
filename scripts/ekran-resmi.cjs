// Ana sayfadaki iki uygulama ekranını yeniden çeker (örnek kayıtla). Uygulamanın görünüşü değişince çalıştırın:
//   node scripts/ekran-resmi.cjs [adres]   (önce derleyip dist/ klasörünü sunun)
const { chromium } = require('playwright'), { join } = require('node:path');
const H = process.argv[2] || 'http://localhost:8123', YER = join(__dirname, '..', 'web', 'assets', 'img');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport:{ width:360, height:640 }, deviceScaleFactor:1.5, serviceWorkers:'block', locale:'tr-TR' }), p = await c.newPage();
  await p.clock.setFixedTime(new Date('2027-01-05T10:00:00+03:00'));
  await p.addInitScript(() => localStorage.setItem('matevde_v2:parent', JSON.stringify({ id:'p', name:'', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:'grade_1', completedActivities:[], observations:[], baslangic:{ tarih:'2027-01-02', alan:{} } }] })));
  await p.goto(H + '/app/'); await p.waitForFunction(() => window.App?._activeView);
  await p.addStyleTag({ content:'*{animation:none!important;transition:none!important}' });
  for(const [ad, is] of [['bugun', "App.show('dashboard')"], ['oyun', "App._okulOyunu('MAT.1.1.3')"]]){
    await p.evaluate(is); await p.waitForTimeout(600);
    await p.screenshot({ path:join(YER, `ekran-${ad}.jpg`), type:'jpeg', quality:84, clip:{ x:0, y:0, width:360, height:470 } });
  }
  await b.close();
})();
