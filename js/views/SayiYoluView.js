/* ABMATO — SayiYoluView (Sayı Yolu)
   Aynı telefonda 2–4 kişiyle oynanan kutu oyunu. Taş, geçilen sayılar sırayla söylenerek ilerler (üstüne sayma).
   Kısa yollarda her kareye tek tek dokunulur; 100’lük ve kesirli yolda varış karesi bulunur. Süre, puan, ceza yoktur. */
import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { YOLLAR, KESIR, yildiz } from '../data/masa.js';
import { kagitYolAdimlari } from '../data/kagit-oyun.js';
import { MALZEME_YOL } from '../data/malzeme.js';

const KESIR_SES = (n) => { const b = Math.floor(n / 4), k = n % 4, K = ['', 'çeyrek', 'yarım', 'üç çeyrek'][k], S = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş']; return !k ? S[b] : !b ? K : k === 2 ? `${S[b]} buçuk` : `${S[b]} tam ${K}`; };
const TAS = [['🦊', 'Tilki'], ['🐢', 'Kaplumbağa'], ['🐰', 'Tavşan'], ['🐝', 'Arı']];
const SINIF = { preschool:'10', grade_1:'20', grade_2:'100', grade_3:'100', grade_4:'kesir' };
const yaz = (y, n) => YOLLAR[y].kesir ? KESIR(n) : String(n), soyle = (y, n) => YOLLAR[y].kesir ? KESIR_SES(n) : String(n);

/** Yıldızlı karede sorulacak soru: [soru, yanıt] */
export function yolSorusu(y, n, r = Math.random()){
  const Y = YOLLAR[y], S = Y.son;
  const L = Y.kesir ? [
    [`Şimdi ${KESIR(n)} üzerindesin. Yolun sonuna kaç çeyrek kaldı?`, `${S - n} çeyrek`],
    ['İki tane çeyrek, tek başına başka hangi kesre eşit?', 'Yarım: 2/4 ile 1/2 aynı uzunluk.'],
    ['Bir bütünde kaç çeyrek var? Üç bütünde kaç çeyrek var?', '4 çeyrek; 12 çeyrek'],
  ] : y === '100' ? [
    [`${n} sayısında kaç onluk, kaç birlik var?`, `${Math.floor(n / 10)} onluk, ${n % 10} birlik`],
    [`Şimdi ${n} üzerindesin. 100 için kaç gerekir?`, String(100 - n)],
    [`${n} ve 10 daha: kaç olur? Aşağıdaki kareye bak.`, String(n + 10)],
  ] : [
    [`Şimdi ${n} üzerindesin. Bir sonraki sayı kaç?`, String(n + 1)],
    [`Şimdi ${n} üzerindesin. Bir önceki sayı kaç?`, String(n - 1)],
    [`Yolun sonuna kaç kare kaldı? Önce tahmin et, sonra say.`, String(S - n)],
    [`Parmaklarınla ${Math.min(n, 10)} göster. Kaç parmağın kapalı?`, String(10 - Math.min(n, 10))],
  ];
  return L[Math.floor(r * L.length) % L.length];
}

export class SayiYoluView extends BaseView {
  static render(app){
    const el = document.getElementById('sayiyolu-body'); if(!el) return;
    const o = app._sy;
    if(!o?.basladi) return this.#kurulum(app, el);
    const Y = YOLLAR[o.yol], k = o.kisi[o.sira];
    const kare = (n) => { const T = o.kisi.filter((x) => x.yer === n), hedef = o.ipucu && n === o.ipucu;
      return `<button class="sy-kare${yildiz(o.yol, n) ? ' yildiz' : ''}${n === Y.son ? ' son' : ''}${hedef ? ' ipucu' : ''}${T.some((x) => x === k) ? ' sira' : ''}${n <= k.yer ? ' gecti' : ''}" data-n="${n}" onclick="App._syKare(${n})" aria-label="${soyle(o.yol, n)}${T.length ? ': ' + T.map((x) => x.ad).join(', ') : ''}"><span>${yaz(o.yol, n)}</span>${T.length ? `<b class="t${T.length}">${T.map((x) => x.ikon).join('')}</b>` : n === Y.son ? '<b class="bayrak">🏁</b>' : yildiz(o.yol, n) ? '<i>★</i>' : ''}</button>`; };
    const kalan = o.hedef ? o.hedef - k.yer : 0;
    const komut = o.bitti ? '' : o.soru ? '' : o.hedef
      ? (Y.adim ? (kalan > 1 ? `${kalan} adım kaldı. Sıradaki sayıyı söyle, sonra ona dokun.` : 'Bir adım kaldı. Söyle ve dokun.') : `${Y.kesir ? KESIR(o.zar) : o.zar} ileri. Hangi kareye varırsın? Söyle ve dokun.`)
      : `Sıra: ${k.ad}`;
    el.innerHTML = `<div class="sy">
      <div class="sy-kisiler">${o.kisi.map((x, i) => `<span class="${i === o.sira && !o.bitti ? 'sec' : ''}">${x.ikon} ${x.yer ? yaz(o.yol, x.yer) : '0'}${x.bitti ? ' 🏁' : ''}</span>`).join('')}</div>
      <div class="sy-komut" aria-live="polite"><p>${o.not || komut}</p></div>
      ${o.bitti ? `<div class="kutu sy-son"><h2>${o.kisi.filter((x) => x.bitti).at(-1).ikon} Yol bitti!</h2><p>${app._kidsMode?.isOn() ? 'En çok hangi atışta ilerledin?' : 'Çocuğunuza sorun: “En çok hangi atışta ilerledin? Nereden anladın?”'}</p>${o.kisi.every((x) => x.bitti) ? '' : '<button class="btn btn-soft btn-block" onclick="App._syDevam()">Öbürleri de bitirsin</button>'}<button class="btn btn-primary btn-block" onclick="App._syYeni()">Yeniden oyna</button></div>`
        : o.soru ? `<div class="kutu sy-soru"><h2>★ ${o.soru[0]}</h2>${o.acik ? `<p><strong>${o.soru[1]}</strong></p>` : ''}<div class="oy-iki">${o.acik ? '' : '<button class="btn btn-soft" onclick="App._syYanit()">Yanıtı göster</button>'}<button class="btn btn-primary" onclick="App._sySoruBitti()">Devam</button></div></div>`
        : `<button class="btn btn-primary btn-lg btn-block sy-zar" onclick="App._syZar()" ${o.hedef ? 'disabled' : ''}>${o.hedef ? `<span aria-hidden="true">🎲</span> ${Y.kesir ? KESIR(o.zar) : o.zar}` : `<span aria-hidden="true">🎲</span> ${k.ikon} Zarı at`}</button>`}
      <div class="sy-tahta s${Y.sut}" role="group" aria-label="Sayı yolu">${[...Array(Y.son)].map((_, i) => kare(i + 1)).join('')}</div>
      ${this.yalnizBuyuk(app, '<p class="prog-not">Geçtiğiniz her sayıyı yüksek sesle söyleyin. Çocuk yanılırsa siz söylemeyin; “Neredeydin, bir sonraki ne?” diye sorun.</p>')}
      ${app._kidsMode?.isOn() ? '' : ProgramView.bag(app, Y.prog)}
      <button class="baglanti" onclick="App._syBirak()">Oyunu bırak, yolu değiştir</button></div>`;
  }
  static #kurulum(app, el){
    const c = app._getChild(), o = app._sy ||= { yol:SINIF[c?.ageGroup] || '20', kac:2 };
    const sec = (a, ad, v, f) => `<button class="prog-sec" aria-pressed="${a}" onclick="App.${f}('${v}')">${ad}</button>`;
    el.innerHTML = `<div class="sy">${this.giris(app, 'Sırayla ilerleyin; geçtiğiniz her sayıyı yüksek sesle söyleyin.', 'Zarı at. Sayarak ilerle. Yolun sonuna varınca oyun biter.', 'rhb-giris')}
      <h2 class="prog-baslik">Hangi yol?</h2><div class="prog-secim">${['10', '20', '100', 'kesir'].map((k) => sec(k === o.yol, YOLLAR[k].ad, k, '_syYol')).join('')}</div>
      <p class="prog-not">${{ 10:'Okul öncesi için. 5 dakika.', 20:'1. sınıf için. 5–8 dakika.', 100:'2. ve 3. sınıf için. Onar onar atlamalar var. 10 dakika.', kesir:'3. ve 4. sınıf için. Çeyrek çeyrek ilerlenir. 5–8 dakika.' }[o.yol]}</p>
      <h2 class="prog-baslik">Kaç kişi?</h2><div class="prog-secim">${[2, 3, 4].map((n) => sec(n === o.kac, `${n} kişi`, n, '_syKac')).join('')}</div>
      <p class="sy-taslar">${TAS.slice(0, o.kac).map(([i, a]) => `<span>${i} ${a}</span>`).join('')}</p>
      <h2 class="prog-baslik">Nerede oynayalım?</h2>
      <div class="sy-yer"><button class="btn btn-primary btn-lg" onclick="App._syBasla()"><span aria-hidden="true">📱</span>Telefonda<small>Masaya yatırın</small></button>
        <button class="btn btn-primary btn-lg" onclick="App._syKagit()"><span aria-hidden="true">✏️</span>Kâğıtta<small>Çizin, yazdırın</small></button></div></div>`;
  }
  /** Aynı oyunun kâğıttaki hâli: çizilecek yol, çekilecek kâğıtlar, sorulacak soru. */
  static kagit(app){
    const o = app._sy, el = document.getElementById('sayiyolu-body'), Y = YOLLAR[o.yol]; if(!el) return;
    el.innerHTML = `<div class="sy" data-oku-kap><h2 class="prog-baslik">${Y.ad} yolu, kâğıtta</h2>
      ${app._kidsMode?.isOn() ? '' : `<p class="mlz-satir"><span>🖨️ Yazıcınız varsa:</span><a href="${MALZEME_YOL}yol-tahtasi.pdf" target="_blank" rel="noopener">Hazır tahta (PDF)</a></p>`}
      <div class="kg-ust"><h3>Yazıcı yoksa çizin</h3>${app._a11y?.dinleButton?.('🔊 Dinle') || ''}</div>
      <ol class="kg-adim">${kagitYolAdimlari(o.yol).map((x) => `<li data-oku="">${x}</li>`).join('')}</ol>
      <p class="prog-not">Çocuk yanılırsa siz söylemeyin. “Neredeydin, bir sonraki ne?” diye sorun. Düğmeleri küçük kardeşten uzak tutun.</p>
      <div class="oy-iki"><button class="btn btn-soft" onclick="App._syBirak()">Yolu değiştir</button><button class="btn btn-primary" onclick="App._syKagitBitti()">✓ Oynadık</button></div></div>`;
  }
  static kagitBitti(app){
    app._bugunIsle?.('oyun', { tur:'yol' });
    document.getElementById('sayiyolu-body').innerHTML = `<div class="sy"><div class="kutu sy-son"><h2 tabindex="-1">Elinize sağlık</h2><p>Çocuğunuza sorun: “En çok hangi çekişte ilerledin? Nereden anladın?”</p>
      <div class="oy-iki"><button class="btn btn-soft" onclick="App.show('games')">Oyunlara dön</button><button class="btn btn-primary" onclick="App._syKagit()">Yeniden oynayalım</button></div></div></div>`;
    document.querySelector('.sy-son h2').focus({ preventScroll:true });
  }
  static basla(app){ const o = app._sy; app._sy = { yol:o.yol, kac:o.kac, basladi:true, sira:0, kisi:TAS.slice(0, o.kac).map(([ikon, ad]) => ({ ikon, ad, yer:0 })) }; this.render(app); }
  static zar(app, r = Math.random()){
    const o = app._sy, Y = YOLLAR[o.yol], k = o.kisi[o.sira]; if(o.hedef || o.soru || o.bitti) return;
    o.not = ''; o.yanlis = 0; o.zar = Math.min(Y.zar[Math.floor(r * Y.zar.length)], Y.son - k.yer); o.hedef = k.yer + o.zar;
    this.render(app); this.#ses(app, `${Y.kesir ? KESIR_SES(o.zar) : o.zar} ileri`);
    (document.querySelector(`.sy-kare[data-n="${k.yer || 1}"]`))?.focus({ preventScroll:true });
  }
  static kare(app, n){
    const o = app._sy, Y = YOLLAR[o.yol], k = o.kisi[o.sira];
    if(!o.hedef){ if(!o.soru && !o.bitti){ o.not = `Önce zar: sıra ${k.ad} oyuncusunda.`; this.render(app); } return; }
    if(n !== (Y.adim ? k.yer + 1 : o.hedef)){
      o.yanlis++;
      o.not = Y.adim ? `Taş ${k.yer || 0} üzerinde. Bir sonraki sayı hangisi?` : `Taş ${yaz(o.yol, k.yer)} üzerinde. ${Y.kesir ? 'Çeyrek çeyrek say.' : o.zar >= 10 ? 'Bir sıra aşağı inmek 10 ileri gitmektir.' : 'Birer birer say.'}`;
      if(o.yanlis > 1) o.ipucu = Y.adim ? k.yer + 1 : o.hedef;
      this.render(app); return;
    }
    o.not = ''; o.ipucu = 0; o.yanlis = 0; k.yer = n; this.#ses(app, soyle(o.yol, n));
    if(n === o.hedef){
      o.hedef = 0;
      if(n === Y.son){ k.bitti = true; o.bitti = true; app._confetti?.(); app._bugunIsle?.('oyun', { tur:'yol' }); }
      else if(yildiz(o.yol, n)){ o.soru = yolSorusu(o.yol, n); o.acik = false; }
      else this.#sonraki(o);
    }
    this.render(app);
    (document.querySelector(o.hedef ? `.sy-kare[data-n="${n}"]` : '.sy-son .btn, .sy-soru .btn, .sy-zar'))?.focus({ preventScroll:true });
  }
  static #sonraki(o){ if(o.kisi.every((x) => x.bitti)) return; do o.sira = (o.sira + 1) % o.kisi.length; while(o.kisi[o.sira].bitti); }
  static soruBitti(app){ const o = app._sy; o.soru = null; this.#sonraki(o); this.render(app); document.querySelector('.sy-zar')?.focus({ preventScroll:true }); }
  static devam(app){ const o = app._sy; o.bitti = false; this.#sonraki(o); this.render(app); }
  static #ses(app, m){ if(app._a11y?.prefs.otoOku) app._a11y.speak(m); }
}
