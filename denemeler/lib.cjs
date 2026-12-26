const {chromium}=require('playwright');
exports.boot=async(opt={})=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:opt.sw?'allow':'block',locale:'tr-TR'});
 if(!opt.gate)await c.route('**/numap-gate.js*',r=>r.fulfill({contentType:'text/javascript',body:''}));
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,200)));return{b,c,p,errs}};
exports.onboard=async(p,ag='grade_1')=>{await p.goto(exports.url);await p.waitForTimeout(300);await p.click('text=Hemen Başla');await p.fill('#ob-name','Deneme');await p.click('text=Devam →');await p.waitForTimeout(100);await p.evaluate(a=>App._agSel(a),ag);await p.click('text=Devam →');await p.waitForTimeout(100);await p.click('text=Başlayalım');await p.waitForTimeout(2100);await p.evaluate(()=>App._closeModal())};
exports.url=process.env.URL||'http://localhost:8123/app/';
