/* Sade ekran: çok yazı aileyi ürkütür. Kural docs/gelistirme-istemi.md içinde: ekranda simge ve kısa ad durur, açıklama dokununca açılır.
   1) Her ekranda, hiçbir yere dokunmadan görünen sözcükler sayılır: ilk bakışta ve sayfanın tamamında. Sınırı aşan ekran denemeden geçmez.
   2) Aynı ölçü sitenin sayfalarında da yapılır (SITE); yeni bir sayfa eklenince buraya da yazılır.
   3) Dar telefonda ve en büyük yazıda, bölümler kapalıyken ve açıkken: ortasından bölünen sözcük, ekrandan taşan öge, düğmesine sığmayan yazı aranır.
   node denemeler/sade.cjs [adres] [liste]   liste: bütün ölçüleri yazar. Canlıda da çalışır. */
const { chromium } = require('playwright'), EKRAN = require('./ekranlar.cjs');
const HOST = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://localhost:8123', LISTE = process.argv.includes('liste');
/* Sınırlar: [ilk bakışta, sayfanın tamamında]. Listedekiler dışında bir ekrana daha geniş sınır vermeden önce yazıyı azaltmayı deneyin. */
const SINIR = [62, 100], GENIS = { 'Kitaplar':[62, 145], 'Ara: kesir':[62, 125], 'Harita':[62, 130], 'Okul oyunları':[62, 125], 'Etkinlik penceresi':[75, 125], 'Etkinlik, düzey açık':[100, 130], 'Ara: 52 − 27 = 35':[80, 110], 'Konu kartı: problem':[70, 100], 'Okuma':[75, 110], 'Hesap yolu':[90, 100], 'Beceri adımı':[90, 100], 'Çarpım tablosu':[62, 110], 'Kâğıt oyunu':[75, 125], 'Sayı Yolu kâğıtta':[75, 125] };
/* Sitenin sayfaları: [adres, ilk bakışta, sayfanın tamamında]; sınır yazılmamışsa 64 ve 110 */
const SITE = [['malzemeler', 64, 345], ['gizlilik', 100, 330], ['etkinlikler', 64, 290], ['evde-destek/count', 64, 225], ['kaynaklar', 64, 180], ['bilim', 64, 145], ['aksam-sorulari', 64, 135], ['etkinlikler/a05', 64, 135], [''], ['hakkinda'], ['maarif-modeli'], ['maarif-modeli/2-sinif'], ['maarif-modeli/okul-oncesi'], ['yaz-plani'], ['yaz-plani/2-sinif'], ['yaz-plani/okul-oncesi'], ['okusay'], ['ogretmenler'], ['ogretmenler/2-sinif'], ['evde-destek'], ['ozellikler'], ['gunun-ani'], ['hikayeler'], ['yariyil-plani'], ['takildiginizda'], ['diskalkuli'], ['akademi'], ['icerik'], ['derine-inme'], ['derine-inme/2-sinif'], ['ebeveyn'], ['birinci-sinifa-baslarken'], ['beceri-koprusu'], ['sayi-sohbeti'], ['404']];
let gecti = 0; const kaldi = [], hata = [], olcu = [], t = (ad, x) => x ? gecti++ : kaldi.push(ad);
const kayit = (sinif, dolu) => JSON.stringify({ id:'p', name:'Ela', role:'parent', onboardingComplete:true, badges:[], children:[{ id:'c', name:'Deniz', ageGroup:sinif, completedActivities:dolu ? ['a05', 'v45', 'c01', 'n05'] : [], observations:[], ...(dolu && { basamak:{ add:5, count:7 }, basamakSon:'add', ciktiOyun:{ 'MAT.2.1.4':{ n:3, son:new Date().toISOString(), s:[1, .8] }, 'MAT.2.2.1':{ n:1, son:new Date(Date.now() - 864e5).toISOString(), s:[.4] } } }) }] });
/* Sayfada çalışır: açık pencere varsa o, yoksa etkin ekran; gizli ve yalnız ekran okuyucuya yazılan metin sayılmaz */
const say = () => {
  const kap = [...document.querySelectorAll('.modal-overlay .modal')].pop(), kok = kap || document.querySelector('.view.active') || document.querySelector('main'), g = (e) => e.checkVisibility ? e.checkVisibility({ visibilityProperty:true }) : true, r = document.createRange(), T = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
  let ilk = 0, hep = 0; while(T.nextNode()){ const n = T.currentNode, e = n.parentElement; if(!n.data.trim() || !g(e) || e.closest('svg,script,style,.sr-only')) continue; r.selectNodeContents(n); const k = r.getBoundingClientRect(); if(!k.width) continue;
    const s = (n.data.match(/[\p{L}\d][\p{L}\d’'.,/×÷+−=%–-]*/gu) || []).length; hep += s; if(k.top < innerHeight - 60 && k.bottom > 0) ilk += s; }
  return { ilk, hep }; };
const tara = (ac) => {
  const kok = [...document.querySelectorAll('.modal-overlay .modal')].pop() || document.querySelector('.view.active') || document.querySelector('main'); if(ac) kok.querySelectorAll('details').forEach((d) => { d.open = true; });
  const R = new Set(), g = (e) => e.checkVisibility ? e.checkVisibility({ visibilityProperty:true }) : true, T = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT), r = document.createRange();
  while(T.nextNode()){ const n = T.currentNode, e = n.parentElement; if(!n.data.trim() || !g(e) || e.closest('svg,script,style,.sr-only,textarea') || /^(https:\/\/)?abmato\.com\//.test(n.data.trim())) continue; // uzun adres bölünebilir
    for(const m of n.data.matchAll(/[\p{L}\d’'.,;:!?“”‘()%]{2,}/gu)){ r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const k = [...r.getClientRects()].filter((x) => x.width > .5); if(k.length > 1 && Math.abs(k[0].top - k[k.length - 1].top) > 6) R.add(`bölünen “${m[0]}”`); } }
  for(const e of kok.querySelectorAll('*')){ if(!g(e) || e.closest('.secenek:not(.sar),.cat-scroll,svg,.sr-only')) continue; const b = e.getBoundingClientRect(), y = e.textContent.trim().slice(0, 30);
    if(b.width && b.height && b.right > innerWidth + 1 && b.left < innerWidth + 200 && (y || e.tagName !== 'DIV')) R.add(`taşan ${e.tagName} “${y}”`);
    if(/^(BUTTON|A|SUMMARY)$/.test(e.tagName) && getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 2) R.add(`sığmayan “${y}”`); }
  return [...R]; };
(async () => {
  const b = await chromium.launch();
  /* Bir iş: [genişlik, yükseklik, sınıf, yazı, sözcük mü taşma mı] için ekranların bir bölümü */
  const kos = async ([w, h, sinif, a11y, olc], L) => {
    const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block', locale:'tr-TR' }), p = await c.newPage(); let ad = ''; p.on('pageerror', (e) => hata.push(`${sinif} ${ad}: ${e.message}`)); c.setDefaultTimeout(15000);
    await p.goto(HOST + '/app/');
    for(const [a, kay, is] of L){ ad = a;
      await p.evaluate(([par, y]) => { localStorage.clear(); sessionStorage.clear(); if(par) localStorage.setItem('matevde_v2:parent', par); if(y) localStorage.setItem('matevde_v2:a11y_prefs', JSON.stringify(y)); }, [kay === 'yok' ? '' : kayit(sinif, kay === 'dolu'), a11y]);
      await p.goto(HOST + '/app/?n=' + Math.random()); await p.waitForFunction(() => window.App?._activeView); await p.waitForTimeout(120);
      try { await p.evaluate((s) => { (0, eval)(s); }, is); } catch(e){ hata.push(`${sinif} ${a}: ${e.message.slice(0, 120)}`); continue; }
      await p.waitForTimeout(480);
      if(olc){ const { ilk, hep } = await p.evaluate(say), [x, y] = GENIS[a] || SINIR; olcu.push([a, sinif, ilk, hep]); t(`${sinif} · ${a}: ilk bakışta ${ilk} sözcük (sınır ${x})`, ilk <= x); t(`${sinif} · ${a}: sayfada ${hep} sözcük (sınır ${y})`, hep <= y); t(`${sinif} · ${a}: boş değil`, hep > 2); }
      else { const K = await p.evaluate(tara, false), A = await p.evaluate(tara, true); t(`${w}px ${sinif} · ${a}: ${K.slice(0, 3).join(', ')}`, !K.length); const y = A.filter((q) => !K.includes(q)); t(`${w}px ${sinif} · ${a}, bölümler açık: ${y.slice(0, 3).join(', ')}`, !y.length); }
    }
    await c.close(); };
  const BUYUK = { large:true, xlarge:true }, IS = [[390, 844, 'grade_2', null, true], [390, 844, 'grade_4', null, true], [390, 844, 'preschool', null, true], [320, 640, 'grade_2', BUYUK, false], [360, 740, 'preschool', null, false]];
  const is = IS.flatMap((x) => { const L = EKRAN.filter(([a]) => x[2] === 'grade_2' || !/^(Oyun sonu|Beş soru|Hikâye sonu|Konu kartı)/.test(a)); return Array.from({ length:3 }, (_, n) => [x, L.filter((_, i) => i % 3 === n)]); });
  await Promise.all(Array.from({ length:6 }, async () => { while(is.length) await kos(...is.shift()); }));
  const sira = [...SITE];
  await Promise.all(Array.from({ length:6 }, async () => { const c = await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:'block', locale:'tr-TR' }), p = await c.newPage(); let ad = ''; p.on('pageerror', (e) => hata.push(`site ${ad}: ${e.message}`));
    while(sira.length){ const [y, x1 = 64, x2 = 110] = sira.shift(); ad = y; await p.setViewportSize({ width:390, height:844 }); await p.goto(`${HOST}/${y}`); await p.waitForTimeout(250);
      const { ilk, hep } = await p.evaluate(say); olcu.push(['/' + y, 'site', ilk, hep]); t(`site /${y}: ilk bakışta ${ilk} sözcük (sınır ${x1})`, ilk <= x1); t(`site /${y}: sayfada ${hep} sözcük (sınır ${x2})`, hep <= x2); t(`site /${y}: boş değil`, hep > 5);
      await p.setViewportSize({ width:320, height:640 }); await p.waitForTimeout(150); const K = await p.evaluate(tara, false), A = await p.evaluate(tara, true); t(`320px site /${y}: ${K.slice(0, 3).join(', ')}`, !K.length); const q = A.filter((z) => !K.includes(z)); t(`320px site /${y}, bölümler açık: ${q.slice(0, 3).join(', ')}`, !q.length); }
    await c.close(); }));
  await b.close(); if(LISTE) for(const x of olcu.sort((m, n) => n[3] - m[3])) console.log(x.join(' | '));
  console.log('sade: geçti', gecti, 'kaldı', kaldi, 'hata', hata); process.exit(kaldi.length || hata.length ? 1 : 0);
})();
