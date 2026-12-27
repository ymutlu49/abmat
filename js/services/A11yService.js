/* ══════════════════════════════════════════════════════════
   ABMATO — A11yService
   Erişilebilirlik servisleri:
     • Kullanıcı ayarları (kontrast, font boyu, disleksi font,
       azaltılmış hareket, zaman baskısız mod)
     • Web Speech API ile Türkçe Text-To-Speech (TTS)
     • Body class yönetimi → css/a11y.css ile koordine
   Kayıt: localStorage 'a11y_prefs'
   Kanıt: WCAG 2.1; OpenDyslexic; Reading Rockets TTS guideline.
══════════════════════════════════════════════════════════ */
import { seseKart } from '../core/ses.js';

const KEY = 'a11y_prefs';

const DEFAULTS = Object.freeze({
  contrast: false,      // yüksek kontrast
  dark: false,          // koyu ekran (belirgin renklerle birlikte)
  large: false,         // büyük tipografi
  xlarge: false,        // ekstra büyük
  dyslexic: false,      // OpenDyslexic font
  reduceMotion: false,  // azaltılmış hareket
  noPressure: false,    // zaman baskısız mod
  ttsEnabled: true,     // TTS düğmesi görünür
  otoOku: false,        // sorular ve yanıtlar kendiliğinden okunur; elle seçilmediyse okul öncesinde açıktır (otoOkur)
  ttsRate: 0.95,        // konuşma hızı
  ttsPitch: 1.0,        // ses tonu
  ttsLang: 'tr-TR',
});

/* Koyu ekran belirgin renklerle, çok büyük yazı büyük yazıyla birlikte çalışır. */
const BAGLI = [['dark', 'contrast'], ['xlarge', 'large']];

class A11yService {
  constructor(storage){
    this._s = storage;
    this._utterance = null;
    this._isSpeaking = false;
    this._currentBtn = null;
    if(this.isTtsSupported()) try{ window.speechSynthesis.getVoices(); }catch{ /* ses yok */ } // bazı tarayıcılar ses listesini ilk istekten sonra yükler
  }

  /* ─── Tercihler ───────────────────────────────────── */
  get prefs(){
    const p = { ...DEFAULTS, ...(this._s.get(KEY) || {}) };
    for(const [ust, alt] of BAGLI) if(p[ust]) p[alt] = true;
    return p;
  }

  set(key, value){
    const once = this.prefs, next = { ...once, [key]: value };
    if(key === 'otoOku') next.otoOkuElle = true; // ailenin seçimi yaşa göre açılanın önüne geçer
    for(const [ust, alt] of BAGLI){
      const oto = alt + 'Oto'; // yanında kendiliğinden açılan ayar, asıl ayar kapanınca kapanır; elle açılan kalır
      if(key === ust && value) next[oto] = !once[alt] || !!once[oto];
      if(key === ust && value) next[alt] = true;
      if(key === ust && !value && once[oto]) next[alt] = next[oto] = false;
      if(key === alt) next[oto] = false;
      if(key === alt && !value) next[ust] = false;
    }
    this._s.set(KEY, next);
    this.apply();
    return next;
  }

  toggle(key){ return this.set(key, !this.prefs[key]); }

  reset(){ this._s.set(KEY, {}); this.apply(); return this.prefs; }

  /* ─── Body class uygulaması ──────────────────────── */
  apply(){
    if(typeof document === 'undefined') return;
    const b = document.body;
    if(!b) return;
    const p = this.prefs;
    b.classList.toggle('a11y-contrast', !!p.contrast);
    b.classList.toggle('a11y-dark', !!p.dark);
    b.classList.toggle('a11y-large', !!p.large || !!p.xlarge);
    document.documentElement.classList.toggle('yazi-buyuk', !!p.large || !!p.xlarge);
    document.documentElement.classList.toggle('yazi-dev', !!p.xlarge);
    b.classList.toggle('a11y-xlarge', !!p.xlarge);
    b.classList.toggle('a11y-dyslexic', !!p.dyslexic);
    b.classList.toggle('a11y-reduce-motion', !!p.reduceMotion);
    b.classList.toggle('a11y-no-pressure', !!p.noPressure);
  }

  /* ─── TTS — Web Speech API ───────────────────────── */
  isTtsSupported(){
    return typeof window !== 'undefined'
      && 'speechSynthesis' in window
      && 'SpeechSynthesisUtterance' in window;
  }

  // Türkçe ses bul (en uyumlu olanı)
  _pickVoice(){
    if(!this.isTtsSupported()) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if(!voices.length) return null;
    const trVoices = voices.filter(v => /^tr\b|^tr[-_]/i.test(v.lang));
    if(trVoices.length){
      const local = trVoices.find(v => v.localService);
      return local || trVoices[0];
    }
    return null; // Türkçe metin başka dilin sesiyle okutulmaz
  }

  /** Sesler yüklendi ama aralarında Türkçe yok. */
  turkceSesYok(){ return this.isTtsSupported() && (window.speechSynthesis.getVoices() || []).length > 0 && !this._pickVoice(); }

  speak(text, opts = {}){
    if(!this.isTtsSupported() || !text) return false;
    if(opts.sonra) this._kes(); else this.stop();
    if(!opts.lang && this.turkceSesYok()){
      if(!this._sesUyari && !opts.sessiz){ this._sesUyari = true; window.App?._toast?.('Bu cihazda Türkçe ses yok. Telefonun metin okuma ayarından ekleyebilirsiniz.', 'err'); }
      return false;
    }
    const u = new SpeechSynthesisUtterance(String(text).trim());
    const p = this.prefs;
    u.lang = opts.lang || p.ttsLang;
    u.rate = typeof opts.rate === 'number' ? opts.rate : p.ttsRate;
    u.pitch = typeof opts.pitch === 'number' ? opts.pitch : p.ttsPitch;
    const voice = this._pickVoice();
    if(voice) u.voice = voice;
    // Kesilen eski sesin geç gelen bitiş haberi yenisini bozmasın.
    const bitti = (sonra) => { if(this._utterance !== u) return; this._onTtsEnd(); sonra?.(); };
    u.onend = () => bitti(opts.sonra);
    u.onerror = () => bitti(() => this._liste?.());
    this._utterance = u;
    this._isSpeaking = true;
    if(opts.btn){
      this._currentBtn = opts.btn;
      opts.btn.setAttribute('aria-pressed', 'true');
    }
    try{
      window.speechSynthesis.speak(u);
    }catch{ this._onTtsEnd(); return false; }
    return true;
  }

  stop(){
    if(!this.isTtsSupported()) return;
    this._kes();
    this._liste?.();
  }
  _kes(){ this._utterance = null; try{ window.speechSynthesis.cancel(); }catch{} this._onTtsEnd(); }

  /** Kaptaki [data-oku] parçalarını sırayla okur, okunanı işaretler. data-oku değeri başa eklenir (“1. adım.”).
      Uzun metin tek seferde verilirse bazı tarayıcılar yarıda kesiyor; bu yüzden parça parça. */
  dinle(btn){
    if(this._dinleBtn === btn) return this.stop();
    this.stop();
    const L = [...(btn.closest('[data-oku-kap], .modal')?.querySelectorAll('[data-oku]') || [])].filter((x) => x.offsetParent), ad = btn.innerHTML;
    const isaret = (x) => L.forEach((y) => y.classList.toggle('okunuyor', y === x));
    this._dinleBtn = btn; btn.setAttribute('aria-pressed', 'true'); btn.textContent = btn.dataset.kisa !== undefined ? '⏹' : '⏹ Durdur';
    this._liste = () => { this._liste = this._dinleBtn = null; isaret(null); btn.setAttribute('aria-pressed', 'false'); btn.innerHTML = ad; };
    const bir = (i) => {
      if(this._dinleBtn !== btn) return;
      if(i >= L.length || !btn.isConnected) return this._liste();
      isaret(L[i]); if(i) L[i].scrollIntoView({ block:'nearest' });
      if(!this.speak(`${L[i].dataset.oku} ${seseKart(L[i].innerHTML)}`, { sonra:() => bir(i + 1) })) this._liste?.();
    };
    bir(0);
  }
  dinleButton(ad = '🔊 Dinle', kisa = false){
    if(!this.prefs.ttsEnabled || !this.isTtsSupported()) return '';
    return `<button class="tts-btn dinle" type="button"${kisa ? ' data-kisa aria-label="Dinle"' : ''} aria-pressed="false" onclick="App._a11y.dinle(this)">${kisa ? '🔊' : ad}</button>`;
  }

  _onTtsEnd(){
    this._isSpeaking = false;
    if(this._currentBtn){
      this._currentBtn.setAttribute('aria-pressed', 'false');
      this._currentBtn = null;
    }
    this._utterance = null;
  }

  isSpeaking(){ return this._isSpeaking; }

  /**
   * Bir HTML butonuna tıklamayı dinleyip text okuma fonksiyonu.
   * Kullanım: <button class="tts-btn" onclick="App._a11y.speakFromBtn(this, 'okunacak metin')">🔊</button>
   */
  speakFromBtn(btn, text){
    if(!btn) return;
    if(this._isSpeaking && this._currentBtn === btn){
      this.stop();
      return;
    }
    this.speak(text, { btn });
  }

  /** Oyun kendiliğinden okunsun mu? Okumayı bilmeyen küçük çocukta (okul öncesi) aile kapatmadıkça evet. */
  otoOkur(kucuk){ const p = this.prefs; return !!p.ttsEnabled && (p.otoOku || (!p.otoOkuElle && !!kucuk)); }

  /* ─── HTML üreticisi: standart TTS düğmesi ───────── */
  ttsButton(text, opts = {}){
    if(!this.prefs.ttsEnabled || !this.isTtsSupported()) return '';
    const safe = String(text).replace(/'/g, "\\'").replace(/\n/g, ' ').slice(0, 380);
    const cls = opts.cls || 'tts-btn';
    const label = opts.label || '🔊 Sesli oku';
    return `<button class="${cls}" type="button" aria-label="${label === '🔊' ? 'Sesli oku' : label}" aria-pressed="false"
      onclick="App._a11y && App._a11y.speakFromBtn(this, '${safe}')">${label}</button>`;
  }
}

export { A11yService };
