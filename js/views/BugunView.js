/* ABMATO — BugunView (ana sayfanın “Bugün” kartı)
   Her gün üç küçük iş: bir etkinlik, bir oyun, bir akşam öyküsü. Biri yeter. Seçim gün içinde değişmez. */
import { simge } from '../core/sade.js';
import { KAGIT_OYUN } from '../data/kagit-oyun.js';
import { BaseView } from './BaseView.js';
import { AksamView } from './AksamView.js';
import { AnView } from './AnView.js';
import { BasamakView } from './BasamakView.js';
import { OyunView } from './OyunView.js';
import { ProgramView } from './ProgramView.js';
import { YolService } from '../services/YolService.js';
import { OYUN } from '../data/oyunlar.js';
import { obekBilgi } from '../data/problem.js';
import { getOutcomesByGrade, getOutcomesByAge, unitsByGrade, veliDili } from '../core/tymm.js';

const gunAd = () => new Date().toDateString();
export class BugunView extends BaseView {
  /** Bugünün kaydı: { gun, e: etkinlik, o: oyun, yap: [tamamlananlar] } */
  static plan(app){
    const c = app._getChild(); if(!c) return null;
    const K = app._storage.get('bugun') || {}; let d = K[c.id];
    if(d?.gun === gunAd() && d.yas === c.ageGroup && app._repo.byId(d.e)) return d;
    // Yapılmadan geçilen öneri her gün yeniden çıkmaz: etkinlik iki, oyun üç ayrı günden sonra sırasını verir.
    const pas = { ...d?.pas }, gec = (k) => { if(k){ const n = (pas[k] || 0) + 1; delete pas[k]; pas[k] = n; } };
    if(d?.yas === c.ageGroup) [['etkinlik', d.e], ['oyun', d.o && this.#ad(d.o)]].forEach(([tur, k]) => { if(d.yap.includes(tur)) delete pas[k]; else gec(k); });
    Object.keys(pas).slice(0, -12).forEach((k) => delete pas[k]); // eskiler yeniden önerilebilir
    const L = YolService.oneriler(app, 8).filter((x) => x.etkinlik ? !(pas[x.etkinlik] > 1) : !(pas[this.#ad(x)] > 2)), done = new Set(c.completedActivities || []);
    const uygun = new Set(app._repo.byAgeGroup(c.ageGroup).map((a) => a.id)), yine = app._adaptEng.yeniden().find((id) => uygun.has(id) && !(pas[id] > 1));
    const e = L.find((x) => x.etkinlik)?.etkinlik || yine
      || app._recEngine.recommend(app._parent, c, 24, app._adaptEng, (a) => ProgramView.yakinlik(c, a), ProgramView.yasindan(c, app._repo.byAgeGroup(c.ageGroup))).find((a) => !done.has(a.id) && !(pas[a.id] > 1))?.id || app._getDailyProblem()?.id;
    d = { gun:gunAd(), yas:c.ageGroup, e, o:this.#oyun(app, c, L, pas), yap:[], pas };
    app._storage.set('bugun', { ...K, [c.id]:d });
    return d;
  }
  static #ad(o){ return (o.kod || o.tur) + (o.yas ? '@' + o.yas : ''); }
  static #oyun(app, c, L, pas){
    const x = L.find((y) => !y.etkinlik); if(x) return { tur:x.tur, kod:x.kod, yas:x.yas, neden:x.neden, konular:x.konular };
    if(!c.baslangic && !YolService.oynadi(c) && !(pas.basla > 2)) return { tur:'basla' };
    const S = this.siradakiOyunlar(app, 12), s = S.find((x) => !(pas[this.#ad(x)] > 2)) || S[0]; return { tur:'yeni', kod:s.kod, yas:s.yas };
  }
  /** Sınıfın henüz oynanmamış oyunları; hepsi oynandıysa baştan. */
  static siradakiOyunlar(app, n){
    const c = app._getChild(), sel = OyunView.varsayilan(app), oo = sel.includes('-');
    const u = !oo && unitsByGrade(+sel).find((x) => x.id === c?.programUnite), H = oo ? getOutcomesByAge(sel) : getOutcomesByGrade(+sel);
    const T = [...(u ? u.outcomes : []), ...H].filter((o, i, A) => A.findIndex((y) => y.code === o.code) === i).map((o) => ({ kod:o.code, yas:oo ? sel : undefined }));
    return [...T.filter((x) => !YolService.durum(c, x.kod, x.yas)), ...T].filter((x, i, A) => A.indexOf(x) === i).slice(0, n);
  }
  static isle(app, tur, ne){ // ne: önerilenden başkası yapıldıysa kart yapılanı gösterir
    const d = this.plan(app); if(!d) return;
    if(!d.yap.includes(tur)){ d.yap.push(tur); if(tur === 'aksam') d.q = ne; else if(ne && tur === 'etkinlik') d.e = ne; else if(ne && !(ne.tur === 'karisik' && d.o.tur === 'karisik')) d.o = ne; const K = app._storage.get('bugun') || {}; K[app._getChild().id] = d; app._storage.set('bugun', K); }
    app._streakSvc.recordActivity();
  }
  /** Bugünün etkinliğini (henüz yapılmadıysa) kısa ve malzemesi az bir etkinlikle değiştirir. */
  static kolaylastir(app){
    const d = this.plan(app), c = app._getChild(); if(!d || d.yap.includes('etkinlik')) return null;
    const done = new Set(c.completedActivities || []), L = ProgramView.yasindan(c, app._repo.byAgeGroup(c.ageGroup)).filter((a) => a.dur <= 5 && a.anxFriendly && !done.has(a.id));
    const a = L.sort((x, y) => ProgramView.yakinlik(c, x) - ProgramView.yakinlik(c, y) || x.dur - y.dur)[0]; if(!a) return null;
    d.e = a.id; app._storage.set('bugun', { ...app._storage.get('bugun'), [c.id]:d });
    return a;
  }
  /** Uzun aradan sonra: sayı ve sitem yok, tek küçük iş. */
  static donus(app){
    const g = app._streakSvc.sonGundenBeri(); if(g === null || g <= 10) return '';
    return `<section class="kutu donus" aria-label="Yeniden hoş geldiniz"><h3>Yeniden hoş geldiniz</h3><button class="btn btn-primary" onclick="App._anAc('${AnView.simdi()}')">Bir soru göster</button></section>`;
  }
  static kart(app){
    const d = this.plan(app); if(!d) return '';
    const a = app._repo.byId(d.e), o = d.o, saat = new Date().getHours(), ak = saat >= 17 || saat < 4, oy = OYUN[o.kod];
    const arg = `'${o.kod}'${o.yas ? `,'${o.yas}'` : ''}`;
    const S = {
      etkinlik:a && { ust:`${a.dur} dk${!d.yap.includes('etkinlik') && app._adaptEng.yeniden().includes(a.id) ? ' · kolay hâliyle' : ''}`, ikon:a.emoji, ad:a.title, alt:a.desc, is:`App._openActivity('${a.id}')`, dug:'Birlikte yapalım' },
      oyun:o.tur === 'basla' ? { ust:'5 dk', ikon:'🧭', ad:'Nereden başlayalım?', alt:'8 kısa soruyla çocuğunuza uygun ilk konuları bulun.', is:'App._baslangic()', dug:'Birlikte oynayalım' }
        : o.tur === 'yol' ? { ust:'Oyun', ikon:'🎲', ad:'Sayı Yolu', alt:'', is:"App.show('sayiyolu')", dug:'Birlikte oynayalım' }
        : o.tur === 'kagit' && KAGIT_OYUN[o.id] ? { ust:'Kâğıt oyunu', ikon:'✏️', ad:KAGIT_OYUN[o.id].ad, alt:'', is:`App._kagitAc('${o.id}')`, dug:'Birlikte oynayalım' }
        : o.tur === 'problem' ? { ust:'5 dk', ikon:'📖', ad:`Hikâye Problemleri: ${obekBilgi(o.kod).ad}`, alt:'', is:"App.show('problem')", dug:'Birlikte oynayalım' }
        : o.tur === 'yanlis' ? { ust:'3 dk', ikon:'🔍', ad:'Beş soruyla çalış', alt:'', is:"App._rehberAc('yanlis')", dug:'Birlikte oynayalım' }
        : o.tur === 'karisik' ? { ust:'3–5 dk', ikon:'🔀', ad:'Karışık tekrar', alt:o.neden || '', is:'App._bugunKarisik()', dug:'Birlikte oynayalım' }
        : { ust:`3–5 dk${{ tekrar:' · tekrar', ileri:' · sıradaki' }[o.tur] || ''}`, ikon:oy.ikon, ad:oy.ad, alt:o.neden || veliDili(o.kod, o.yas), is:`App._okulOyunu(${arg})`, dug:'Birlikte oynayalım' },
      aksam:{ ust:'Akşam · 3\u00a0dk', ...AksamView.ozet(d.q), dug:'Soruyu aç' },
    };
    const sira = (ak ? ['aksam', 'etkinlik', 'oyun'] : ['etkinlik', 'oyun', 'aksam']).filter((k) => S[k]), kalan = sira.filter((k) => !d.yap.includes(k)), ilk = kalan[0];
    const buyuk = ilk && S[ilk], n = d.yap.length, yarim = OyunView.yarim(app);
    return `<section class="bugun" aria-label="Bugün">
      <div class="baslik-satir"><h2>Bugün</h2><span>${n ? (kalan.length ? 'Bugün için yeter.' : 'Hepsi tamam!') : 'Biri yeter.'}</span></div>
      ${buyuk ? `<div class="${ilk === 'aksam' ? 'aksam-kart' : 'gunun'}" data-bugun="${ilk}" data-oku-kap><div><span aria-hidden="true">${buyuk.ikon}</span><div><h2 data-oku="Bugün için öneri:">${app._esc(buyuk.ad)}</h2><small>${buyuk.ust}</small><p class="sr-only" data-oku="">${app._esc(buyuk.alt)}</p></div></div><div class="bgn-dug"><button class="btn btn-block" onclick="${buyuk.is}">${buyuk.dug}</button>${app._a11y?.dinleButton?.('', true) || ''}</div></div>` : ''}
      ${yarim ? `<button class="satir oy-surdur" onclick="App._okulOyunu('${yarim.kod}'${yarim.yas ? `,'${yarim.yas}'` : ''})"><span aria-hidden="true">${OYUN[yarim.kod].ikon}</span><span><small>Yarım kaldı</small><strong>${OYUN[yarim.kod].ad}</strong></span></button>` : ''}
      <div class="bugun-iki">${sira.filter((k) => k !== ilk).map((k) => `<button class="satir${d.yap.includes(k) ? ' tamam' : ''}" data-bugun="${k}" onclick="${S[k].is}">${simge(S[k].ikon)}<span><strong>${app._esc(S[k].ad)}</strong><small>${S[k].ust}</small></span>${d.yap.includes(k) ? '<b class="oy-ok" aria-label="Yapıldı">✓</b>' : ''}</button>`).join('')}${BasamakView.bugun(app)}</div></section>`;
  }
}
