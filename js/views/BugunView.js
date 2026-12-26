/* ABMATO — BugunView (ana sayfanın “Bugün” kartı)
   Her gün üç küçük iş: bir etkinlik, bir oyun, bir akşam öyküsü. Biri yeter. Seçim gün içinde değişmez. */
import { BaseView } from './BaseView.js';
import { AksamView } from './AksamView.js';
import { OyunView } from './OyunView.js';
import { ProgramView } from './ProgramView.js';
import { YolService } from '../services/YolService.js';
import { OYUN } from '../data/oyunlar.js';
import { getOutcomesByGrade, getOutcomesByAge, unitsByGrade, veliDili } from '../core/tymm.js';

const gunAd = () => new Date().toDateString();
export class BugunView extends BaseView {
  /** Bugünün kaydı: { gun, e: etkinlik, o: oyun, yap: [tamamlananlar] } */
  static plan(app){
    const c = app._getChild(); if(!c) return null;
    const K = app._storage.get('bugun') || {}; let d = K[c.id];
    if(d?.gun === gunAd() && d.yas === c.ageGroup && app._repo.byId(d.e)) return d;
    const L = YolService.oneriler(app, 8), done = new Set(c.completedActivities || []);
    const e = L.find((x) => x.etkinlik)?.etkinlik
      || app._recEngine.recommend(app._parent, c, 9, app._adaptEng, (a) => ProgramView.yakinlik(c, a)).find((a) => !done.has(a.id))?.id || app._getDailyProblem()?.id;
    d = { gun:gunAd(), yas:c.ageGroup, e, o:this.#oyun(app, c, L), yap:[] };
    app._storage.set('bugun', { ...K, [c.id]:d });
    return d;
  }
  static #oyun(app, c, L){
    const x = L.find((y) => !y.etkinlik); if(x) return { tur:x.tur, kod:x.kod, yas:x.yas, neden:x.neden, konular:x.konular };
    if(!c.baslangic && !YolService.oynadi(c)) return { tur:'basla' };
    const s = this.siradakiOyunlar(app, 1)[0]; return { tur:'yeni', kod:s.kod, yas:s.yas };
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
    if(!d.yap.includes(tur)){ d.yap.push(tur); if(ne && tur === 'etkinlik') d.e = ne; else if(ne) d.o = ne; const K = app._storage.get('bugun') || {}; K[app._getChild().id] = d; app._storage.set('bugun', K); }
    app._streakSvc.recordActivity();
  }
  static kart(app){
    const d = this.plan(app); if(!d) return '';
    const a = app._repo.byId(d.e), o = d.o, ak = new Date().getHours() >= 17, oy = OYUN[o.kod];
    const arg = `'${o.kod}'${o.yas ? `,'${o.yas}'` : ''}`;
    const S = {
      etkinlik:a && { ust:`Etkinlik · ${a.dur} dk`, ikon:a.emoji, ad:a.title, alt:a.desc, is:`App._openActivity('${a.id}')`, dug:'Birlikte yapalım' },
      oyun:o.tur === 'basla' ? { ust:'Oyun · 5 dk', ikon:'🧭', ad:'Nereden başlayalım?', alt:'8 kısa soruyla çocuğunuza uygun ilk konuları bulun.', is:'App._baslangic()', dug:'Birlikte oynayalım' }
        : o.tur === 'yol' ? { ust:'Birlikte oyun', ikon:'🎲', ad:'Sayı Yolu', alt:'', is:"App.show('sayiyolu')", dug:'Birlikte oynayalım' }
        : o.tur === 'karisik' ? { ust:'Oyun · 3–5 dk', ikon:'🔀', ad:'Karışık tekrar', alt:o.neden, is:'App._bugunKarisik()', dug:'Birlikte oynayalım' }
        : { ust:'Oyun · 3–5 dk', ikon:oy.ikon, ad:oy.ad, alt:o.neden || veliDili(o.kod, o.yas), is:`App._okulOyunu(${arg})`, dug:'Birlikte oynayalım' },
      aksam:{ ust:'Akşam öyküsü · 3 dk', ...AksamView.ozet(), is:'App._aksamAc()', dug:'Soruyu aç' },
    };
    const sira = (ak ? ['aksam', 'etkinlik', 'oyun'] : ['etkinlik', 'oyun', 'aksam']).filter((k) => S[k]), kalan = sira.filter((k) => !d.yap.includes(k)), ilk = kalan[0];
    const buyuk = ilk && S[ilk], n = d.yap.length;
    return `<section class="bugun" aria-label="Bugün">
      <div class="baslik-satir"><h2>Bugün</h2><span>${n ? (kalan.length ? 'Bugün için yeter; isterseniz sürdürün.' : 'Hepsi tamam!') : 'Biri yeter.'}</span></div>
      ${buyuk ? `<div class="${ilk === 'aksam' ? 'aksam-kart' : 'gunun'}" data-bugun="${ilk}"><small>${buyuk.ust}</small><div><span aria-hidden="true">${buyuk.ikon}</span><div><h2>${app._esc(buyuk.ad)}</h2><p>${app._esc(buyuk.alt)}</p></div></div><button class="btn btn-block" onclick="${buyuk.is}">${buyuk.dug}</button></div>` : ''}
      <div class="etk-liste">${sira.filter((k) => k !== ilk).map((k) => `<button class="satir${d.yap.includes(k) ? ' tamam' : ''}" data-bugun="${k}" onclick="${S[k].is}"><span aria-hidden="true">${S[k].ikon}</span><span><small>${S[k].ust}</small><strong>${app._esc(S[k].ad)}</strong></span>${d.yap.includes(k) ? '<b class="oy-ok" aria-label="Yapıldı">✓</b>' : ''}</button>`).join('')}</div></section>`;
  }
}
