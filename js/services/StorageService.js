/* ABMATO — localStorage sarmalayıcı servisi */

// Yedeğe girmeyen ve yedekten geri yüklenmeyen anahtarlar: hesap/şifre özetleri ve çocuk kilidi
const PRIVATE_KEYS = /^(auth:|kids_pin$|kids_mode$|yarim$)/; // yarim: içinde hazır HTML var, dosyadan alınmaz

/** Yedek dosyası elden ele gezer: içindeki yazı ekranda kod olarak çalışamaz. Etiket açan “<” ile düz tırnaklar sökülür (tırnak, düğmenin içindeki yazıdan taşmasın), “&#…” çözülmez; oyun kayıtlarında yalnız sayı, tarih ve bilinen biçimde anahtar kalır. */
const KIMLIK = /^[\p{L}\p{N}_.:@-]{1,80}$/u;
const sok = (v) => typeof v === 'string' ? v.replace(/<(?=[a-z!?/])/gi, '‹').replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’').replace(/`/g, '’').replace(/&(?=[#a-z])/gi, '& ') : Array.isArray(v) ? v.map(sok) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !/[<>"'`\\]/.test(k) && k !== '__proto__').map(([k, x]) => [k, sok(x)])) : v;
const kayit = (v) => typeof v === 'number' || typeof v === 'boolean' || v === null ? v : typeof v === 'string' ? (KIMLIK.test(v) ? v : '') : Array.isArray(v) ? v.map(kayit) : Object.fromEntries(Object.entries(v || {}).filter(([k]) => KIMLIK.test(k)).map(([k, x]) => [k, k === 'n' ? +x || 0 : kayit(x)]));
const temizle = (data) => {
  const d = sok(data); delete d.bugun; delete d.cocuk_oyun; // günlük öneriler açılışta yeniden kurulur
  for(const c of d.parent.children){ if(!KIMLIK.test(c.id)) throw new Error('dosyadaki çocuk kaydı tanınmadı'); for(const k of ['ciktiOyun', 'problem', 'calis', 'baslangic', 'completedActivities', 'basamak']) if(c[k] && typeof c[k] === 'object') c[k] = kayit(c[k]); }
  return d;
};

class StorageService {
  constructor(ns='matevde_v2'){ this._ns=ns; this.hataOlunca=null }
  _k(k){ return `${this._ns}:${k}` }
  set(k,v){ try{ localStorage.setItem(this._k(k),JSON.stringify(v));return true }catch{ this.hataOlunca?.(k); return false } }
  /** Kayıt var ama okunamıyorsa ham metni ayrı anahtarda saklar ve true döner. */
  bozukMu(k){
    let r=null;
    try{ r=localStorage.getItem(this._k(k)); if(r===null) return false; JSON.parse(r); return false }
    catch{ if(r===null) return false; try{ localStorage.setItem(this._k('bozuk_'+k), r) }catch{} return true }
  }
  get(k,fb=null){ try{ const r=localStorage.getItem(this._k(k));return r!==null?JSON.parse(r):fb }catch{return fb} }
  remove(k){ localStorage.removeItem(this._k(k)) }
  clear(){ Object.keys(localStorage).filter(k=>k.startsWith(this._ns+':')).forEach(k=>localStorage.removeItem(k)) }

  /**
   * Namespace altındaki TÜM anahtar-değer çiftlerini düz obje olarak döndürür.
   * Obje JSON.stringify ile bir dosyaya yazılabilir.
   */
  exportAll(){
    const out = {};
    const prefix = this._ns + ':';
    for(let i=0; i<localStorage.length; i++){
      const fullKey = localStorage.key(i);
      if(!fullKey || !fullKey.startsWith(prefix)) continue;
      const shortKey = fullKey.slice(prefix.length);
      if(PRIVATE_KEYS.test(shortKey)) continue;
      try{ out[shortKey] = JSON.parse(localStorage.getItem(fullKey)); }
      catch{ out[shortKey] = localStorage.getItem(fullKey); }
    }
    return {
      _format: 'abmat-backup',
      _version: 1,
      _ns: this._ns,
      _exportedAt: new Date().toISOString(),
      data: out,
    };
  }

  /**
   * exportAll() formatındaki nesneyi alıp namespace'i sıfırlayıp yeniden yazar.
   * Format doğrulaması: _format === 'abmat-backup' ve data obje olmalı.
   * replace=true → önce mevcut namespace temizlenir (varsayılan).
   * replace=false → merge: mevcut anahtarlar üzerine yazılır, diğerleri kalır.
   */
  importAll(payload, { replace = true } = {}){
    if(!payload || typeof payload !== 'object') throw new Error('Geçersiz yedek: obje değil');
    if(payload._format !== 'abmat-backup') throw new Error('Geçersiz yedek: format imzası yok');
    if(!payload.data || typeof payload.data !== 'object') throw new Error('Geçersiz yedek: data alanı yok');
    // Eski kayıt silinmeden önce içerik denetlenir; bozuk dosya var olan veriyi götürmesin.
    const p = payload.data.parent;
    if(!p || typeof p !== 'object' || !p.onboardingComplete || !Array.isArray(p.children) || !p.children.length || p.children.some(c => !c || typeof c.id !== 'string'))
      throw new Error('dosyada aile kaydı bulunamadı');
    const veri = temizle(payload.data), eski = Object.entries(localStorage).filter(([k]) => k.startsWith(this._ns + ':'));
    if(replace){
      const prefix = this._ns + ':';
      Object.keys(localStorage)
        .filter(k => k.startsWith(prefix) && !PRIVATE_KEYS.test(k.slice(prefix.length)))
        .forEach(k => localStorage.removeItem(k));
    }
    let written = 0;
    for(const [k, v] of Object.entries(veri)){
      if(PRIVATE_KEYS.test(k)) continue;
      try{ localStorage.setItem(this._k(k), JSON.stringify(v)); written++; }
      catch{
        // Yer yetmedi: eski hâle dön
        this.clear();
        for(const [ek, ev] of eski) localStorage.setItem(ek, ev);
        throw new Error('bu cihazda yer yok; eski kayıtlarınız duruyor');
      }
    }
    return { written };
  }
}

export { StorageService };
