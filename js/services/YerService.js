/* ABMATO — YerService (kaldığınız yer)
   Telefon arka plandaki sayfayı boşaltınca ya da sayfa yenilenince aile aynı ekranı bulur: açık etkinlik, öykü, süzgeç, oyun.
   Yalnız bu sekmede (sessionStorage), aynı sürümde, aynı çocukta, en çok iki saat. Uygulamayı yeniden açan Bugün’ü görür.
   Yeni bir ekran kendi seçimini app._xxx içinde tutuyorsa adını ALAN’a ekleyin (düz veri olmalı). */
const ANAHTAR = 'abmato_yer', SURE = 2 * 36e5, ERKEN = 4000;
const ALAN = ['_aksam', '_an', '_derin', '_derinKonu', '_basamak', '_basamakDegis', '_basamakAra', '_basamakSecim', '_basamakListeden', '_rehber', '_rehberListeden', '_rehberSinif', '_ara', '_tatil', '_yazSinif', '_yazHafta', '_prSinif', '_progSel', '_yolSel', '_filter', '_mtFilter',
  '_sy', '_sd', '_masaD', '_oyun', '_oyunListeden', '_oyunSinif', '_birinci', '_birinciAcik', '_navHistory'];
const HARIC = new Set(['splash', 'onboarding', 'admin']);
const surum = () => document.querySelector('script[type=module][src*="main"]')?.getAttribute('src') || '';
/** Açık ekranda gerçekten kayan öge (pencere açıksa pencerenin gövdesi) */
const kayan = () => { const k = document.querySelector('.modal-body') || document.querySelector('.view.active'); return k && [k, ...k.querySelectorAll('*')].find((e) => e.scrollTop > 0) || null; };
const yolu = (e, kok) => { const y = []; for(; e && e !== kok; e = e.parentElement) y.unshift([...e.parentElement.children].indexOf(e)); return y; };

/** Bir ekranın açık bölümleri ve kaydırma yeri: başka ekrandan geri dönünce aile bıraktığı yeri bulur. */
const baslik = (k) => k.querySelector('h1,h2')?.textContent || '';
export const konumAl = (k) => { const e = k && [k, ...k.querySelectorAll('*')].find((x) => x.scrollTop > 0), D = k ? [...k.querySelectorAll('details')] : [], ac = D.map((d, i) => d.open ? i : -1).filter((i) => i > -1); return k && (e || ac.length) ? { yol:e && yolu(e, k), y:e?.scrollTop || 0, n:D.length, ac, ad:baslik(k) } : null; };
export const konumKoy = (k, v, son) => {
  const D = [...k.querySelectorAll('details')];
  if(D.length !== v.n || baslik(k) !== v.ad) return son || setTimeout(() => k.classList.contains('active') && konumKoy(k, v, true), 180); // veri sonradan iniyorsa bir kez daha bakılır
  D.forEach((d, i) => { d.open = v.ac.includes(i); });
  if(v.yol){ let e = k; for(const i of v.yol) e = e?.children[i]; if(e) e.scrollTop = v.y; }
};

export class YerService {
  constructor(app){ this._app = app; this._an = 0; }
  basla(){
    if(this._bagli) return; this._bagli = true;
    addEventListener('pagehide', () => this.yaz());
    document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') this.yaz(); });
  }
  sil(){ this._dur = true; try { sessionStorage.removeItem(ANAHTAR); } catch {} }
  yaz(){
    if(this._dur) return;
    try {
      const a = this._app, v = a._activeView;
      if(!v || HARIC.has(v)) return sessionStorage.removeItem(ANAHTAR);
      const e = kayan(), kok = document.querySelector('.modal-body') || document.querySelector('.view.active');
      sessionStorage.setItem(ANAHTAR, JSON.stringify({ v, an:Date.now(), acildi:this._an, s:surum(), c:a._childId || '', p:a._pencere || null, site:!!a._siteden, kay:e && { yol:yolu(e, kok), y:e.scrollTop },
        d:Object.fromEntries(ALAN.filter((k) => a[k] !== undefined).map((k) => [k, a[k]])) }));
    } catch { try { sessionStorage.removeItem(ANAHTAR); } catch {} }
  }
  /** Sayfa yenilendiyse kaldığı ekranı açar. Döner: açıldı mı? */
  ac(){
    let y = null; try { y = JSON.parse(sessionStorage.getItem(ANAHTAR)); sessionStorage.removeItem(ANAHTAR); } catch {}
    const a = this._app, tur = performance.getEntriesByType?.('navigation')[0]?.type;
    if(!y || !(document.wasDiscarded || tur === 'reload' || tur === 'back_forward')) return false;
    // Açılan yer işe yaramadıysa (aile hemen yeniden yeniledi) ana ekrana dönülür; arka plandan dönüş bundan sayılmaz.
    if(y.an - y.acildi < ERKEN && Date.now() - y.an < ERKEN) return false;
    if(Date.now() - y.an > SURE || y.s !== surum() || y.c !== (a._childId || '') || y.v === 'oyun' && !y.d._oyun) return false;
    try {
      if(y.v === 'dashboard' && !y.p && !y.kay) return false;
      const { _navHistory, ...D } = y.d; Object.assign(a, D);
      if(y.v !== a._activeView) a.show(y.v);
      a._navHistory = _navHistory || [];
      if(y.p) a[y.p[0]](...y.p.slice(1));
      if(y.site) a._sitedenKaydet();
      if(y.kay) setTimeout(() => { let e = document.querySelector('.modal-body') || document.querySelector('.view.active'); for(const i of y.kay.yol) e = e?.children[i]; if(e) e.scrollTop = y.kay.y; }, 120);
      this._an = Date.now();
      return true;
    } catch(e) { console.warn('[ABMATO] kaldığı yer açılamadı', e); a._closeModal?.(); a.show(a._parent ? 'dashboard' : 'splash'); return false; }
  }
}
