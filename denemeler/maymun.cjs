// Rastgele dokunma: altı ayrı ailede, görünen herhangi bir düğmeye. Hata, boş ekran, yatay taşma, “undefined”, çıkışsız pencere aranır.
// Süre ve tohum değişebilir: node denemeler/maymun.cjs http://localhost:8123 90 7
const { chromium } = require('playwright');
const HOST = process.argv[2] || 'http://localhost:8123', SURE = +(process.argv[3] || 25) * 1000, TOHUM = +(process.argv[4] || 1);
const AILE = [['preschool', 360], ['grade_1', 360], ['grade_2', 320], ['grade_3', 390], ['grade_4', 820], [null, 360]];
(async () => { const b = await chromium.launch(), HATA = new Map(), GEZ = new Set(); let tik = 0;
  await Promise.all(AILE.map(async ([yas, en], no) => {
    let s = TOHUM * 7919 + no * 104729; const rast = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    const c = await b.newContext({ viewport:{ width:en, height:740 }, serviceWorkers:'block' }), p = await c.newPage(), iz = [];
    const yaz = (t) => { if(!HATA.has(t)) HATA.set(t, `${yas} ${en} px, son dokunuşlar: ${iz.slice(-6).join(' > ')}`); };
    p.on('pageerror', (e) => yaz('HATA ' + e.message)); p.on('dialog', (d) => d.dismiss().catch(() => {})); c.on('page', (q) => { if(q !== p) q.close().catch(() => {}); });
    p.on('console', (m) => { if(m.type() === 'error' && !/Failed to load|net::/.test(m.text())) yaz('KONSOL ' + m.text()); });
    await p.addInitScript((y) => { window.open = () => null; if(y && /^http/.test(location.protocol) && !localStorage['matevde_v2:parent']) localStorage['matevde_v2:parent'] = JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[],
      children:[{ id:'c', name:'Deniz', ageGroup:y, completedActivities:[], observations:[] }, { id:'d', name:'Can', ageGroup:'grade_2', completedActivities:[], observations:[] }] }); }, yas);
    const ac = async () => { await p.goto(HOST + '/app/'); await p.waitForFunction(() => window.App?._activeView); };
    const dokun = (z) => p.evaluate((z) => { const ust = document.querySelector('.modal-overlay') || document;
      const L = [...ust.querySelectorAll('button,a[href],summary,select,input,[onclick]')].filter((e) => { const q = e.getBoundingClientRect(); return q.width > 4 && q.height > 4 && !e.disabled && e.type !== 'file' && getComputedStyle(e).visibility !== 'hidden'
        && !(e.tagName === 'A' && /^(https?:|mailto|tel|\/)/.test(e.getAttribute('href') || '')) && !/Sıfırla|sil, baştan|Yedek|Dosya|yükle|İndir|PDF/i.test(e.innerText || e.ariaLabel || ''); });
      if(!L.length) return null;
      const e = L[Math.floor(z * L.length)], ad = (e.innerText || e.ariaLabel || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 28), oldu = (t) => e.dispatchEvent(new Event(t, { bubbles:true }));
      if(e.tagName === 'SELECT'){ e.selectedIndex = Math.floor(z * e.options.length); oldu('change'); }
      else if(e.tagName === 'INPUT' && !/checkbox|radio|button/.test(e.type)){ e.value = { range:String(+e.min + (e.max - e.min) * z), date:'2019-05-05', time:'18:30' }[e.type] ?? (z < .5 ? '12' : 'Şule 7'); oldu('input'); oldu('change'); }
      else e.click?.();
      return ad; }, z);
    await ac(); const son = Date.now() + SURE; let ayni = 0, once = '';
    while(Date.now() < son){ let ad;
      try { ad = await dokun(rast()); if(ad === null){ await p.waitForTimeout(600); ad = await dokun(rast()); if(ad === null){ if(/\/app\//.test(p.url())) yaz('dokunulacak bir şey yok: ' + await p.evaluate(() => [App?._activeView, document.querySelector('.modal-overlay')?.outerHTML.slice(0, 200), document.readyState].join(' ')).catch(String)); await ac(); continue; } } }
      catch(e){ if(!/Execution context|navigat/i.test(e.message)) yaz('HATA ' + e.message.split('\n')[0]); await p.waitForFunction(() => window.App?._activeView).catch(() => {}); continue; }
      tik++; iz.push(ad); await p.waitForTimeout(25);
      if(rast() < .02) await p.goBack({ timeout:1500 }).catch(() => {}); if(rast() < .01) await p.reload().catch(() => {});
      const d = await p.evaluate(() => { const v = document.querySelector('.view.active'), y = v?.innerText || ''; return { v:window.App?._activeView, bos:!!v && y.trim().length < 8, tas:document.documentElement.scrollWidth - innerWidth, kotu:y.match(/.{0,30}(undefined|\bNaN\b|\[object|\bnull\b).{0,20}/)?.[0], ev:/\/app\//.test(location.href) }; }).catch(() => null);
      if(!d) continue; if(!d.ev){ await ac(); continue; }
      GEZ.add(d.v); if(d.tas > 1) yaz(`taşma ${d.v} ${d.tas} px`); if(d.kotu) yaz(`bozuk söz ${d.v}: ${d.kotu}`);
      if(d.bos){ await p.waitForTimeout(400); if(await p.evaluate(() => (document.querySelector('.view.active')?.innerText.trim().length || 0) < 8).catch(() => false)) yaz('boş ekran ' + d.v); }
      // Aynı ekranda çok kalırsa başka bir ekrana geçilir (çocuk modunun kapısı da böyle aşılır)
      ayni = d.v === once ? ayni + 1 : 0; once = d.v; if(ayni > 50){ ayni = 0; await p.evaluate((z) => { App._closeModal?.(); if(App._kidsMode?.isOn()){ App._kidsMode.setOn(false); document.body.classList.remove('kids-mode'); } const L = ['dashboard', 'games', 'learn', 'activities', 'profile', 'program', 'rehber', 'yol']; App.show(L[Math.floor(z * L.length)]); }, rast()).catch((e) => { if(!/Execution context|navigat/i.test(e.message)) yaz('HATA ' + e.message.split('\n')[0]); }); }
    }
    await c.close();
  }));
  console.log('maymun: dokunma', tik, 'ekran', GEZ.size, 'kaldı', HATA.size); for(const [k, v] of HATA) console.log('•', k, '\n   ', v);
  await b.close(); if(HATA.size || GEZ.size < 25) process.exit(1); })();
