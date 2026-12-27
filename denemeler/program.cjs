const L=require('./lib.cjs');const fs=require('fs');(async()=>{const {b,c,p,errs}=await L.boot();let ok=0,ko=[];const t=(n,v)=>v?ok++:ko.push(n);
const txt=s=>p.evaluate(s=>document.querySelector(s)?.innerText||'',s);
await L.onboard(p,'grade_2');
await p.evaluate(()=>(App._okulAcik=true,App.show('dashboard')));await p.waitForTimeout(300);
let k=await txt('.prog-hafta');t('hafta 2. sınıf',/^2\. sınıf/.test(k));t('3 öneri',await p.locator('.prog-hafta .prog-etk:not(.oyun)').count()===3);
await p.locator('.prog-hafta').screenshot({path:'/tmp/abmato-ekran/p-hafta.png'});
await p.click('.prog-hafta-ust button');await p.waitForTimeout(300);
t('program görünümü',await p.evaluate(()=>document.querySelector('.view.active').id==='view-tymm'));
t('6 bölüm',await p.locator('details.prog-unite').count()===6);t('bölümler kapalı',await p.locator('details.prog-unite[open]').count()===0);
t('25 çıktı',await p.locator('.prog-cikti').count()===25);
await p.screenshot({path:'/tmp/abmato-ekran/p-sinif.png'});
await p.locator('.prog-unite > summary').nth(2).click();await p.locator('details.prog-unite').nth(2).locator('button:has-text("Okulda bunu")').click();await p.waitForTimeout(200);
t('tema seçildi, açık durur',await p.locator('.prog-unite.secili[open]').count()===1);
{const d=p.locator('.prog-unite.secili .prog-cikti').first();await d.locator('> summary').click();await d.screenshot({path:'/tmp/abmato-ekran/p-cikti.png'});}
await p.evaluate(()=>(App._okulAcik=true,App.show('dashboard')));await p.waitForTimeout(300);k=await txt('.prog-hafta');t('okulda kartı',/^İşlemlerden Cebirsel/.test(k));
await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>(App._okulAcik=true,App.show('dashboard')));await p.waitForTimeout(200);t('kalıcı',/^İşlemlerden/.test(await txt('.prog-hafta')));
// her yaş/sınıf + her çıktı
for(const s of ['36-48','48-60','60-72','1','2','3','4']){await p.evaluate(()=>App.show('tymm'));await p.evaluate(s=>App._progSec(s),s);
 const r=await p.evaluate(()=>({n:document.querySelectorAll('.prog-cikti').length,bos:[...document.querySelectorAll('.prog-cikti')].filter(d=>!d.querySelector('.prog-etk')).length,u:/undefined|null|NaN/.test(document.getElementById('tymm-body').innerText+document.getElementById('tymm-body').textContent),tas:document.documentElement.scrollWidth-innerWidth}));console.log(s,JSON.stringify(r));t(s+' boş',r.bos===0&&!r.u&&r.tas<=0);t(s+' çıktı sayısı '+r.n,r.n==={'36-48':6,'48-60':12,'60-72':13,1:19,2:25,3:33,4:34}[s]);t(s+' başlıkları kapalı',await p.locator('#tymm-body details.prog-unite').count()>=4&&!await p.locator('#tymm-body details.prog-unite:not(.secili)[open]').count())}
// her etkinlik ayrıntısı
const bad=await p.evaluate(async()=>{const o=[];for(const a of App._repo.all()){App._openActivity(a.id);await new Promise(r=>setTimeout(r,5));const m=document.querySelector('.prog-kutu');if(!m||/undefined|NaN/.test(m.textContent)||!m.querySelector('details[open]'))o.push(a.id)}return o});t('etkinlik kutuları '+bad,!bad.length);
await p.evaluate(()=>{App._openActivity('r02');App._etkEk('okul')});await p.waitForTimeout(300);await p.locator('.prog-kutu').screenshot({path:'/tmp/abmato-ekran/p-kutu.png'});
await p.evaluate(()=>{App._closeModal();App.show('activities')});await p.waitForTimeout(300);t('kart etiketi',await p.locator('.etk').count()>3);await p.screenshot({path:'/tmp/abmato-ekran/p-etk.png'});
// okul öncesi
await p.evaluate(()=>{App._parent.children.push({id:'ada',name:'Ada',ageGroup:'preschool',supportLevel:'normal',xp:0,completedActivities:[]});App._setActiveChild('ada')});await p.waitForTimeout(200);await p.evaluate(()=>(App._okulAcik=true,App.show('dashboard')));await p.waitForTimeout(300);
t('yaş sorusu',/kaç aylık/.test(await txt('.prog-hafta')));await p.locator('.prog-hafta').screenshot({path:'/tmp/abmato-ekran/p-yas.png'});
await p.click('.prog-hafta .prog-sec >> nth=0');await p.waitForTimeout(200);k=await txt('.prog-hafta');t('36–48 kart',/36–48 ay/.test(k)&&await p.locator('.prog-hafta .prog-etk:not(.oyun)').count()===3);
await p.click('.prog-hafta-ust button');await p.waitForTimeout(200);t('oö ekran',await p.locator('.prog-cikti').count()>0&&/^36–48 ay/.test(await txt('#tymm-body .yas-sec summary')));await p.screenshot({path:'/tmp/abmato-ekran/p-oo.png'});
await p.evaluate(()=>App._setActiveChild(App._parent.children[0].id));await p.evaluate(()=>(App._okulAcik=true,App.show('dashboard')));await p.waitForTimeout(200);t('çocuk ayrımı',/^İşlemlerden/.test(await txt('.prog-hafta')));
console.log('geçti',ok,'kaldı',ko,'hata',errs);
const s=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const q=await s.newPage();
for(const [u,f] of [['maarif-modeli.html','s-hub'],['maarif-modeli/1-sinif.html#MAT.1.1.4','s-1'],['etkinlikler/r02.html','s-r02'],['evde-destek/count.html','s-count']]){await q.goto('http://localhost:8123/'+u);await q.waitForTimeout(500);await q.screenshot({path:`/tmp/abmato-ekran/${f}.png`,fullPage:f==='s-r02'});if(f==='s-1')console.log('açıldı',await q.evaluate(()=>document.getElementById('MAT.1.1.4').open))}
// çapa denetimi
const D=require('path').join(__dirname,'..','dist')+'/';let kirik=0,say=0;const ids={};const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='app'?[]:walk(d+e.name+'/')):e.name.endsWith('.html')?[d+e.name]:[]);
for(const f of walk(D)){for(const m of fs.readFileSync(f,'utf8').matchAll(/href="(\/maarif-modeli\/[^"#]+)#([^"]+)"/g)){say++;const h=ids[m[1]]??=fs.readFileSync(D+m[1].slice(1)+'.html','utf8');if(!h.includes(`id="${m[2]}"`)){kirik++;if(kirik<4)console.log('KIRIK',f,m[0])}}}console.log('çapa',say,'kırık',kirik);
await b.close()})()
