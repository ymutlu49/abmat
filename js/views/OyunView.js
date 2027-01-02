/* ══════════════════════════════════════════════════════════
   ABMATO — OyunView
   Her öğrenme çıktısının oyunu. İki hâli vardır:
     app._oyun yok → sınıfa / yaşa göre oyun listesi
     app._oyun var → oyunun kendisi
   Süre ve puan yoktur. Yanlışta bir daha denenir; ikinci yanlışta doğrusu gösterilir.
   İçerik: js/data/oyunlar*.js · Çizim sınıfları: css/oyun.css
══════════════════════════════════════════════════════════ */
import { kagitOyunu } from '../data/kagit-oyun.js';
import { sese } from '../core/ses.js';
import { islemBag } from '../core/islem.js';
import { BaseView } from './BaseView.js';
import { YAS, acilir, izgara, kutu, simge, sinifSec } from '../core/sade.js';
import { OYUN, benzerSorular, oyunKur } from '../data/oyunlar.js';
import { anlatKutu, cizimKutu } from '../data/rehber.js';
import { islemCizim } from '../data/islem-cizim.js';
import { bs, kar } from '../data/oyun-cekirdek.js';
import { kesirYazi } from '../data/oyun-gorsel.js';
import { ipucu as konuIpucu, islemOku, yanlisOku } from '../data/oyun-ipucu.js';
import { islemAnlat } from '../core/islem-anlat.js';
import { YolService } from '../services/YolService.js';
import { YolView } from './YolView.js';
import { BugunView } from './BugunView.js';
import { KONU_ADI } from '../data/konu-adi.js';
import { ProblemView } from './ProblemView.js';
import { RehberView } from './RehberView.js';
import { oyunKomsu } from '../data/oyun-yollari.js';
import { DerinView } from './DerinView.js';
import { BasamakView } from './BasamakView.js';
import {
  OO_YASLAR, unitsByGrade, getOutcomesByAge, getOutcomesByGrade, activitiesForOutcome, bilesenListesi, etkinlikHarfleri, veliDili,
} from '../core/tymm.js';

const GRADE = { grade_1:1, grade_2:2, grade_3:3, grade_4:4 };
/** Beş soruluk alıştırmanın sahibi: hikâye problemleri ya da “Bu yanlış ne?” */
const sahip = (o) => o.yanlisId ? RehberView : ProblemView;
const yasAd = (y) => YAS[y];
const SIRA_AD = ['birinci', 'ikinci', 'üçüncü', 'dördüncü', 'beşinci', 'altıncı', 'yedinci', 'sekizinci', 'dokuzuncu']; // “2.” sesli okunurken
export const oyunAnahtar = (kod, yas) => yas ? `${kod}@${yas}` : kod;
const YON = { u:[0, -1, '⬆️', 'yukarı'], d:[0, 1, '⬇️', 'aşağı'], l:[-1, 0, '⬅️', 'sola'], r:[1, 0, '➡️', 'sağa'] };

/** Çizimin ekran okuyucudaki adı (resimli seçenekler “2. seçenek: üçgen” diye okunur). */
const cizimAdi = (h) => [...String(h).matchAll(/<svg[^>]*?aria-label="([^"]*)"/g)].map((m) => m[1]).join(', ');

/** Yan yana oynayan yetişkinin sorusu. Oyun ortasında bir kez durulur (Troseth vd., 2020: içeri konan soru konuşmayı artırdı;
    Hiniker vd., 2018: ara vermeyen oyun yetişkini dışarıda bırakıyor). “Tek başıma oynuyorum” üç kez seçilirse iki hafta durulmaz. */
/** Tahmin sorusunda “Doğru” sözü tahmini değil, ardından gelen “az mı, çok mu?” yanıtını anlatır */
const KIYAS = ['Evet, az söylemiştin.', 'Evet, tam bildin.', 'Evet, çok söylemiştin.'];
const SOR = {
  sec:['Neden onu seçtin?', 'Ötekiler neden olmazdı?'], cok:['Hepsinde aynı olan ne?', 'Başka bir örnek bulabilir misin?'],
  sayi:['Nasıl buldun?', 'Başka bir yolla da bulabilir misin?'], sira:['Sıraya koyarken ilk neye baktın?', 'Araya bir şey daha koysak nereye gelirdi?'],
  esle:['Bu ikisi neden eş?', 'En çok hangisinde düşündün?'], ayir:['Kutuları nasıl ayırdın?', 'Evde bu kutuya girecek ne var?'],
  dog:['Yerini nasıl kestirdin?', 'Tam ortada hangi sayı var?'], boya:['Neden bu kareleri seçtin?', 'Başka türlü boyasak yine olur muydu?'],
  yol:['Hangi adımı değiştirebilirdin?', 'Bana bu yolu sözle anlatır mısın?'], tahmin:['Tahmin ederken neye baktın?', 'Bir daha tahmin etsen ne derdin?'],
};

/** Programın temaları, ailenin diliyle: MAT.sınıf.TEMA.sıra */
const TEMA = [['', 'Sıradaki'], ['1', 'Sayılar'], ['2', 'İşlemler'], ['3', 'Şekil ve ölçme'], ['4', 'Veri']];

/** “Kuruş ve Lira” oyununun konusu da “Kuruş ve lira”dır; iki kez yazmaz. */
const ayni = (x, y) => x.toLocaleLowerCase('tr') === y.toLocaleLowerCase('tr');

export class OyunView extends BaseView {
  static render(app){
    const el = document.getElementById('oyun-body');
    if(!el) return;
    const ad = document.getElementById('oyun-ad');
    if(ad) ad.textContent = app._oyun?.basla ? 'Nereden başlayalım?' : app._oyun?.karisik ? 'Karışık tekrar' : app._oyun?.atolye ? sahip(app._oyun).baslik(app._oyun) : app._oyun ? OYUN[app._oyun.kod].ad : 'Okul Oyunları';
    app._oyun ? this.#ciz(app) : this.#liste(app, el);
  }

  /* ── Liste ──────────────────────────────────────────────── */
  static varsayilan(app){
    const c = app._getChild();
    return GRADE[c?.ageGroup] ? String(GRADE[c.ageGroup]) : (c?.programYas || '48-60');
  }
  /** Küçük kutu: ikon ve ad */
  static kutu(app, kod, yas, renk = '', konu = false){
    const d = app._getChild()?.ciktiOyun?.[oyunAnahtar(kod, yas)];
    return `<button class="oyun-kutu" ${renk ? `style="background:${renk}"` : ''} onclick="App._okulOyunu('${kod}'${yas ? `,'${yas}'` : ''})">${simge(OYUN[kod].ikon)}<strong>${OYUN[kod].ad}</strong>${konu && !ayni(OYUN[kod].ad, KONU_ADI[kod]) ? `<small>${KONU_ADI[kod]}</small>` : ''}${d ? '<b aria-label="Oynandı">✓</b>' : ''}</button>`;
  }
  /** Oyna ekranı: sıradaki altı oyun ya da seçilen konunun bütün oyunları; oyunun altında konusu yazar. */
  static konudanSec(app, sinif){
    const oo = OO_YASLAR.includes(sinif), sec = oo ? '' : app._oynaTema || '';
    const L = sec ? getOutcomesByGrade(+sinif).filter((x) => x.code.split('.')[2] === sec).map((x) => ({ kod:x.code })) : BugunView.siradakiOyunlar(app, 6);
    return `<div id="oyna-konu">${oo ? '' : `<div class="cip-sira" role="group" aria-label="Konu seçin">${TEMA.map(([k, ad]) => `<button class="sec-dugme" aria-pressed="${k === sec}" onclick="App._oynaTemaSec('${k}')">${ad}</button>`).join('')}</div>`}
      <div class="oyun-izgara">${L.map((x) => this.kutu(app, x.kod, x.yas, '', true)).join('')}</div></div>`;
  }
  static #liste(app, el){
    const sel = app._oyunSinif || this.varsayilan(app), oo = OO_YASLAR.includes(sel);
    const grup = oo ? [{ ad:'', L:getOutcomesByAge(sel) }] : unitsByGrade(+sel).map((u) => ({ ad:u.ad, L:u.outcomes }));
    el.innerHTML = `${sinifSec(sel, 'App._oyunSinifSec', { acik:!app._getChild() && !app._oyunSinif })}
      ${grup.map((g) => `${g.ad ? `<h2 class="yol-tema">${g.ad}</h2>` : ''}<div class="oyun-izgara">${g.L.map((x) => this.kutu(app, x.code, oo ? sel : undefined)).join('')}</div>`).join('')}`;
  }

  /* ── Oyun akışı ─────────────────────────────────────────── */
  static ac(app, kod, yas){
    const L = oyunKur(kod, yas);
    if(!L.length) return false;
    app._oyun = { kod, yas, L, i:0, sonuc:[] };
    this.#kur(app._oyun);
    return true;
  }
  /* Yarım kalan oyun: her soru geçişinde saklanır, iki gün içinde kaldığı yerden sürer. */
  static yarim(app){
    const y = app._storage.get('yarim');
    return y && y.c === app._getChild()?.id && OYUN[y.kod] && y.i > 0 && y.i < y.L.length && Date.now() - y.an < 1728e5 ? y : null;
  }
  static surdur(app){
    const y = this.yarim(app); if(!y) return false;
    app._oyun = { kod:y.kod, yas:y.yas, L:y.L, i:y.i, sonuc:y.sonuc, surdu:true, mola:-1 };
    this.#kur(app._oyun);
    return true;
  }
  static #sakla(app){
    const o = app._oyun, c = app._getChild();
    if(!c || o.basla || o.karisik || o.atolye || o.benzer) return;
    if(o.i < o.L.length) app._storage.set('yarim', { c:c.id, kod:o.kod, yas:o.yas, L:o.L, i:o.i, sonuc:o.sonuc, an:Date.now() });
    else app._storage.set('yarim', null);
  }
  /** Başlangıç oyunu: dört alandan ikişer soru; ikinci soru birincinin sonucuna göre seçilir. */
  static acBaslangic(app){
    app._oyun = YolService.basla(app._getChild());
    this.#kur(app._oyun);
  }
  static acKarisik(app, konular){
    app._oyun = YolService.karisik(konular);
    this.#kur(app._oyun);
  }
  /** Takıldığı soruların benzerleri: en çok üç soru. Yanıt az önce konuşulduğu için sonuç kaydedilmez. */
  static #takildi(o){ return o.L.filter((t, i) => { const s = o.sonuc[i]; return s && !s.ilk && !s.atla; }).sort((a, b) => o.sonuc[o.L.indexOf(a)].ok - o.sonuc[o.L.indexOf(b)].ok).slice(0, 3); }
  static acBenzer(app){
    const e = app._oyun, L = e ? benzerSorular(e.kod, e.yas, this.#takildi(e)) : []; if(!L.length) return false;
    app._oyun = { kod:e.kod, yas:e.yas, L, i:0, sonuc:[], benzer:true, dur:-1 };
    this.#kur(app._oyun); return true;
  }
  /** Hikâye Problemleri: bir türden beş soru. */
  static acAtolye(app, obek){
    const o = ProblemView.ac(app, obek); if(!o) return false;
    this.#kur(app._oyun = o); return true;
  }
  static acYanlis(app, id){
    const o = RehberView.ac(app, id); if(!o) return false;
    this.#kur(app._oyun = o); return true;
  }
  /** Tura girerken oyuncunun yapacağı seçimleri sıfırlar. */
  static #kur(o){
    const t = o.L[o.i];
    if(o.karisik) Object.assign(o, { kod:t.kod, yas:t.yas });
    o.yanlis = 0; o.bitti = false; o.mesaj = ''; o.resim = false;
    o.s = {
      sec:() => ({ elendi:[] }), cok:() => ({ sec:[] }), sayi:() => ({ y:'' }), yap:() => ({}),
      sira:() => { let k; do { k = kar(t.ogeler.map((_, i) => i)); } while(k.every((x, i) => x === i)); return { k, d:[] }; },
      esle:() => { const L = t.cift.map((_, i) => i); let sag; do sag = kar(L); while(L.length > 1 && sag.every((x, i) => x === i)); return { sag, sol:null, ok:[] }; }, // karşı karşıya gelmesin
      ayir:() => ({ i:0, yer:[] }), dog:() => ({ v:t.min }), boya:() => ({ sec:[] }),
      yol:() => ({ p:[...t.bas], iz:[] }), tahmin:() => ({ v:0, asama:0 }),
    }[t.tip]();
  }

  static #ciz(app, odak){
    const el = document.getElementById('oyun-body'), o = app._oyun, t = o.L[o.i];
    if(o.i >= o.L.length) return o.basla ? YolView.baslangicSonu(app, el, o) : o.karisik ? YolView.karisikSonu(app, el, o) : o.atolye ? sahip(o).son(app, el, o) : this.#son(app, el);
    const kac = o.toplam || o.L.length, kagit = !o.i && !o.bitti && !o.yanlis && !o.basla && !o.karisik && !o.atolye && !o.benzer && !app._kidsMode?.isOn() && kagitOyunu(o.kod);
    const soz = sese(t.soru), metin = `${soz}${/[.?!:”]$/.test(soz) ? '' : '.'}${this.#secenekSesi(t, o)}`;
    const ses = app._a11y?.ttsButton?.(metin, { label:'🔊' }) || '';
    const geri = `<div class="oy-geri${o.mesaj ? ' ' + o.mesajTur : ''}">${o.mesaj ? `<div>${o.mesaj}</div>${app._a11y?.ttsButton?.(sese(o.mesaj), { label:'🔊' }) || ''}` : ''}</div>`, ustte = t.pt && !o.bitti, tek = app._storage.get('tek') || {}, dur = o.bitti && o.dur === o.i && !app._kidsMode?.isOn() && !(tek.n >= 3 && Date.now() - tek.an < 12096e5); // problemde ipucu tuşların üstünde
    // Uzun oyunun ortasında bir kez; o soruda duraklama varsa bir sonrakinde.
    const mola = o.bitti && !dur && kac > 7 && o.i + 1 >= kac / 2 && o.i + 2 < kac && !o.surdu && !o.atolye && !o.karisik && app._getChild() && (o.mola ??= o.i) === o.i;
    el.innerHTML = islemBag(`<div class="oy" data-tip="${t.tip}">
      <div class="oy-ilerleme" role="img" aria-label="${kac} sorudan ${o.i + 1}. soru">${Array.from({ length:kac }, (_, i) => `<i class="${i < o.i ? 'gecti' : i === o.i ? 'simdi' : ''}"></i>`).join('')}</div>
      ${o.surdu ? `<p class="oy-yarim">Kaldığınız yerden sürüyor. <button class="baglanti" onclick="App._okulOyunu('${o.kod}',${o.yas ? `'${o.yas}'` : 'undefined'},true)">Baştan başla</button></p>` : ''}
      <div class="oy-soru"><p id="oy-soru" tabindex="-1">${t.soru}</p>${ses}</div>
      ${t.gorsel ? `<div class="oy-gorsel${/dokun/i.test(t.soru) ? ' dokun' : ''}" onclick="App._oySay(event)">${t.gorsel}</div>` : ''}
      ${t.serit ? this.#serit(t, o) : ''}
      ${ustte ? geri : ''}<div class="oy-alan">${this.#alan(t, o)}</div>${ustte ? '' : geri}
      ${this.#adimlar(t, o)}
      ${dur ? `<section class="oy-dur" aria-labelledby="oy-dur-ad"><p id="oy-dur-ad">Büyüğün sana sorsun</p><div><strong>${o.durSoru}</strong>${app._a11y?.ttsButton?.(o.durSoru, { label:'🔊' }) || ''}</div><small>Büyükler: Bekleyin, düzeltmeyin.</small>
        <button class="btn btn-primary btn-block oy-devam" onclick="App._oy('konustuk')">Konuştuk</button><button class="btn btn-soft btn-block" onclick="App._oy('tek')">Tek başıma oynuyorum</button></section>`
      : o.bitti ? `<button class="btn btn-primary btn-block oy-devam" onclick="App._oy('ileri')">${o.i + 1 === kac ? 'Bitir' : 'Sıradaki'}</button>${mola ? `<button class="baglanti oy-gec" onclick="App._oyMola()">Mola verelim</button>` : ''}` : o.basla ? `<button class="baglanti oy-gec" onclick="App._oy('gec')">Bunu geçelim</button>` : ''}
      ${kagit ? `<button class="baglanti oy-kagit" onclick="App._kagitAc('${kagit}','${o.kod}'${o.yas ? `,'${o.yas}'` : ''})"><span aria-hidden="true">✏️</span> Kâğıtta oynayalım</button>` : ''}
      ${o.basla || o.atolye ? '' : this.#bilesen(app, o, t)}</div>`);
    if(odak) el.querySelector(odak)?.focus({ preventScroll:odak !== '#oy-soru' });
    if(o.mesajTur === 'tekrar' && o.mesaj && !o.s?.y) el.querySelector('.oy-tus')?.scrollIntoView({ block:'nearest' }); // küçük ekranda “Tamam” ekranın altında kalmasın
    if(o.mesaj !== o.duyuldu){ o.duyuldu = o.mesaj; app._duyur?.(o.mesaj ? sese(o.mesaj) : ''); if(o.mesaj) app._kendiOku(sese(o.mesaj), el.querySelector('.oy-geri .tts-btn'), o.yas); }
    if(o.okundu !== o.i){ o.okundu = o.i; app._kendiOku(metin, el.querySelector('.oy-soru .tts-btn'), o.yas); }
    if(o.mesaj) el.querySelector('.oy-geri')?.scrollIntoView({ block:'nearest' });
    if(dur) el.querySelector('.oy-dur').scrollIntoView({ block:'nearest' }); // iki düğmesi de görünsün
  }
  /** “a; b; c.” — cümle olan seçenekte noktalama ikilenmez. */
  static #dizi(L){ return `${L.map((x) => x.replace(/\.$/, '')).join('; ')}.`.replace(/([?!])[;.]/g, '$1'); }
  /** Sesli okumaya eklenen seçenek ya da kart metinleri. */
  static #secenekSesi(t, o){
    const oku = (ad, L) => L.every((x) => /[\p{L}\d]/u.test(x)) ? ` ${ad}: ${this.#dizi(L)}` : '';
    if(t.tip === 'sira') return oku('Kartlar', o.s.k.map((i) => sese(t.ogeler[i])));
    if(t.tip === 'esle') return oku('Solda', t.cift.map((c) => sese(c[0]))) + oku('Sağda', o.s.sag.map((i) => sese(t.cift[i][1])));
    if(t.tip === 'ayir') return oku('Kutular', t.kutu.map(sese)) + (t.oge[o.s.i] ? oku('Elindeki', [sese(t.oge[o.s.i][0])]) : '');
    if(t.tip !== 'sec' && t.tip !== 'cok') return '';
    const kare = t.secenek.some((x) => / kare$/.test(sese(x)));
    const L = t.secenek.map(sese).map((x) => SIRA_AD[/^(\d)\.$/.exec(x)?.[1] - 1] || (kare ? x.replace(/^(?:kırmızı|mavi|sarı|yeşil)$/, '$& daire') : x));
    return L.every((x) => /[\p{L}\d]/u.test(x) && x !== 'artı') && new Set(L).size === L.length ? ' Seçenekler: ' + this.#dizi(L) : '';
  }
  /** Problemin şerit resmi: istenince ya da ilk yanlıştan sonra açılır, soru bitince cevapla dolar. */
  static #serit(t, o){
    return o.resim || o.yanlis || o.bitti ? `<figure class="oy-serit">${o.bitti ? t.seritTam : t.serit}${o.bitti || o.mesaj ? '' : '<figcaption><b>?</b> aranan yer</figcaption>'}</figure>`
      : '<button class="baglanti oy-resim" onclick="App._oy(\'resim\')"><span aria-hidden="true">✏️</span> Resmini göster</button>';
  }
  static #bilesen(app, o, t){
    const b = bilesenListesi(o.kod, o.yas).find((x) => x.harf === t.harf);
    return app._kidsMode?.isOn() ? '' : `<details class="oy-okul"><summary>Okuldaki karşılığı</summary>
      <p>${app._esc(veliDili(o.kod, o.yas))}</p><p><b>${o.kod}${b ? ' · ' + b.harf : ''}</b> ${app._esc(b ? b.metin : '')}</p></details>`;
  }

  static #alan(t, o){
    const s = o.s, kapali = o.bitti ? 'disabled' : '';
    // Resimli seçenekler ekran okuyucuda aynı adı taşımasın.
    const adlar = (t.secenek || []).map((x) => sese(x)), adsiz = adlar.some((x) => !/[\p{L}\d]/u.test(x)) || new Set(adlar).size < adlar.length;
    const no = (x, i) => adsiz ? ` aria-label="${i + 1}. seçenek${adlar[i] ? ': ' + adlar[i] : cizimAdi(x) ? ': ' + cizimAdi(x) : ''}"` : '';
    const kontrol = (hazir, ad = 'Kontrol et') => o.bitti ? '' : `<button class="btn btn-primary btn-block oy-kontrol" ${hazir ? '' : 'disabled'} onclick="App._oy('kontrol')">${ad}</button>`;
    const resimli = t.secenek?.some((x) => /<svg|og-(emoji|tabak|yan|para)/.test(x));
    // Kısa seçenekler (sayı, tek resim) yan yana ve büyük durur.
    const bicim = !t.secenek ? '' : resimli ? (/og-tabak/.test(t.secenek.join()) ? ' resim genis' : /og-serit|og-boy/.test(t.secenek[0]) ? ' resim tek' : ' resim' + (t.secenek.length === 4 ? ' dort' : '')) : !/og-satir/.test(t.secenek[0]) && t.secenek.every((x) => { const y = x.replace(/<span class="og-kesir.*/, '1/2').replace(/<[^>]+>/g, '').trim(); return y.length <= (t.secenek.length > 3 ? 5 : 6) && (t.secenek.length < 3 || !/\p{L}{4}/u.test(y)); }) ? ' kisa' + (t.secenek.length === 4 && t.secenek.some((x) => x.length > 4) ? ' iki' : '') : '';
    const im = (d) => `<span class="oy-im" aria-hidden="true">${d}</span>`;
    switch(t.tip){
      case 'sec': return `<div class="oy-sec${bicim}">${t.secenek.map((x, i) => {
        const dogru = o.bitti && i === t.dogru, elendi = s.elendi.includes(i);
        return `<button data-i="${i}"${no(x, i)} class="${dogru ? 'dogru' : elendi ? 'elendi' : ''}" ${kapali || (elendi ? 'disabled' : '')} onclick="App._oy('sec',${i})">${x}${dogru ? im('✓') : ''}</button>`; }).join('')}</div>`;
      case 'cok': return `<p class="oy-ipucu">Birden çok seçebilirsin.</p><div class="oy-sec${bicim}">${t.secenek.map((x, i) => {
        const v = s.sec.includes(i), dogru = o.bitti && t.dogru.includes(i);
        return `<button data-i="${i}"${no(x, i)} aria-pressed="${v}" class="${dogru ? 'dogru' : ''}" ${kapali} onclick="App._oy('cok',${i})">${x}${dogru || v ? im('✓') : ''}</button>`; }).join('')}</div>${kontrol(s.sec.length)}`;
      case 'sira': return `<p class="oy-ipucu">Sırayla dokun: baştan başla.</p>
        <ol class="oy-sirali" aria-label="Senin sıran">${t.ogeler.map((_, i) => s.d[i] === undefined ? `<li class="bos">${i === 0 ? t.uc[0] : i === t.ogeler.length - 1 ? t.uc[1] : ''}</li>`
          : `<li><button ${kapali} data-d="${i}" aria-label="${sese(t.ogeler[s.d[i]])}, geri al" onclick="App._oy('siraGeri',${i})">${t.ogeler[s.d[i]]}</button></li>`).join('')}</ol>
        <div class="oy-karolar">${s.k.filter((x) => !s.d.includes(x)).map((x) => `<button data-i="${x}" onclick="App._oy('sira',${x})">${t.ogeler[x]}</button>`).join('')}</div>
        ${kontrol(s.d.length === t.ogeler.length)}`;
      case 'esle': { const no = (i) => s.ok.includes(i) ? `<b class="oy-cift"><span class="rhb-gizli">, çift </span>${'ABCDEFGH'[s.ok.indexOf(i)]}</b>` : ''; // çift yalnız renkten değil, harfinden de belli olsun (rakam, sayı kartıyla karışır)
        return `<p class="oy-ipucu">Önce soldan, sonra sağdan birine dokun.</p><div class="oy-esle">
        <div>${t.cift.map((c, i) => `<button data-l="${i}" aria-pressed="${s.sol === i}" class="${s.ok.includes(i) ? 'dogru c' + i % 4 : ''}" ${s.ok.includes(i) ? 'disabled' : kapali} onclick="App._oy('sol',${i})">${c[0]}${no(i)}</button>`).join('')}</div>
        <div>${s.sag.map((i) => `<button data-r="${i}" class="${s.ok.includes(i) ? 'dogru c' + i % 4 : ''}" ${s.ok.includes(i) || s.sol === null ? 'disabled' : kapali} onclick="App._oy('sag',${i})">${t.cift[i][1]}${no(i)}</button>`).join('')}</div></div>`; }
      case 'ayir': { const x = t.oge[s.i];
        return `<div class="oy-elde">${x ? x[0] : ''}</div>
        <div class="oy-kutular${t.kutu.length === 3 ? ' uc' : ''}">${t.kutu.map((k, j) => `<button data-i="${j}" ${kapali} onclick="App._oy('ayir',${j})"><strong>${k}</strong><span>${t.oge.map((g, n) => s.yer[n] === j ? `<em>${g[0]}</em>` : '').join('')}</span></button>`).join('')}</div>`; }
      case 'dog': return `${this.#dogru(t, s, o.bitti)}<input class="oy-kaydir" type="range" min="${t.min}" max="${t.max}" step="${(t.max - t.min) / 200}" value="${s.v}" ${kapali} aria-label="Sayı doğrusunda yer" oninput="App._oy('dog',this.value)">${kontrol(true, 'Buraya koy')}`;
      case 'sayi': return `<div class="oy-yaz"><output id="oy-yazi" aria-label="Yazdığın sayı">${s.y ? bs(s.y) : '<i>?</i>'}</output>${t.birim ? `<span>${t.birim}</span>` : ''}</div>
        ${o.bitti ? '' : `<div class="oy-tus">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'sil', 0].map((k) => `<button data-i="${k}" ${k === 'sil' ? 'aria-label="Son rakamı sil"' : ''} onclick="App._oy('tus','${k}')">${k === 'sil' ? '⌫' : k}</button>`).join('')}<button class="tamam" ${s.y ? '' : 'disabled'} onclick="App._oy('kontrol')">Tamam</button></div>`}`;
      case 'boya': return `${t.say ? `<p class="oy-ipucu">Boyadığın: ${s.sec.length}</p>` : ''}${this.#izgara(t, s, kapali)}${kontrol(s.sec.length)}`;
      case 'yol': return `${this.#harita(t, s)}<p class="oy-iz" aria-label="Komutların">${s.iz.map((y) => YON[y][2]).join(' ') || '&nbsp;'}</p>
        ${o.bitti ? '' : `<div class="oy-oklar">${Object.entries(YON).map(([k, y]) => `<button class="${k}" data-i="${k}" aria-label="Bir kare ${y[3]}" onclick="App._oy('yol','${k}')">${y[2]}</button>`).join('')}<button class="g" ${s.iz.length ? '' : 'disabled'} onclick="App._oy('yolGeri')">Geri al</button></div>`}`;
      case 'tahmin': return s.asama === 0 ? `<div class="oy-yaz"><output id="oy-yazi">${bs(s.v) || 0}</output><span>${t.birim}</span></div>
          <input class="oy-kaydir" type="range" min="0" max="${t.max}" step="1" value="${s.v}" aria-label="Tahminin" oninput="App._oy('tahmin',this.value)">
          <button class="btn btn-primary btn-block oy-kontrol" ${s.v ? '' : 'disabled'} onclick="App._oy('kontrol')">Tahminim bu</button>`
        : `<p class="oy-kiyas">Tahminin <b>${bs(s.v)}</b> · Gerçekte <b>${bs(t.cevap)}</b> ${t.birim}</p>${o.bitti ? '' : `<p class="oy-ipucu">Tahminin nasıldı?</p>
          <div class="oy-sec uc">${[['az', 'Az söyledim'], ['tam', 'Tam bildim'], ['cok', 'Çok söyledim']].map(([k, ad]) => `<button data-i="${k}" onclick="App._oy('kiyas','${k}')">${ad}</button>`).join('')}</div>`}`;
      case 'yap': return `<div class="kutu"><p>${t.ipucu}</p></div>${o.bitti ? '' : `<div class="oy-iki"><button class="btn btn-soft" onclick="App._oy('yap',0)">Şimdi değil</button><button class="btn btn-primary" onclick="App._oy('yap',1)">${t.bitince}</button></div>`}`;
    }
  }
  static #dogru(t, s, bitti){
    if(t.kesir) return this.#kesirDogru(t, s, bitti);
    const x = (v) => 14 + (v - t.min) / (t.max - t.min) * 272, orta = (t.min + t.max) / 2;
    const isaret = [t.min, ...(t.etiket || bitti ? [orta] : []), t.max];
    return `<svg class="og oy-dogru" viewBox="0 0 300 62" ${bitti ? '' : 'onclick="App._oyDokun(event)"'} role="img" aria-label="${t.min} ile ${t.max} arasında sayı doğrusu"><line class="og-c" x1="14" y1="34" x2="286" y2="34"/>
      ${isaret.map((v) => `<line class="og-c" x1="${x(v)}" y1="27" x2="${x(v)}" y2="41"/><text class="og-y" x="${x(v)}" y="54" font-size="12" text-anchor="middle">${bs(v)}</text>`).join('')}
      ${bitti ? `<path class="oy-hedef" d="M${x(t.hedef)} 32l-6-11h12z"/><text class="og-y" x="${Math.min(280, Math.max(20, x(t.hedef)))}" y="15" font-size="13" text-anchor="middle">${bs(t.hedef)}</text>` : ''}
      <circle id="oy-top" class="og-b og-k1" cx="${x(s.v)}" cy="34" r="8"/></svg>`;
  }
  /** Resimdeki nesneye dokununca “sayıldı” işareti konur, yeniden dokununca kalkar. Kaç tane olduğu söylenmez; saymak çocuğun işidir. */
  static say(app, ev){
    const e = ev.target.closest?.('.og-emoji>span'); if(e && !app._oyun?.bitti) e.classList.toggle('sayildi');
  }
  /** Doğruya dokununca top oraya gider; kaydırıcı da aynı yere gelir. */
  static dokun(app, ev){
    const t = app._oyun?.L[app._oyun.i], k = document.querySelector('.oy-kaydir'), r = ev.currentTarget.getBoundingClientRect(); if(t?.tip !== 'dog' || !k) return;
    k.value = t.min + Math.min(1, Math.max(0, ((ev.clientX - r.left) / r.width * 300 - 14) / 272)) * (t.max - t.min); app._oy('dog', k.value);
  }
  /** 0–1 ve 0–2: tam sayılar hep yazılı; eş parçalar sorudaysa baştan, değilse yanıttan sonra görünür. */
  static #kesirDogru(t, s, bitti){
    const [a, p] = t.kesir, x = (v) => 14 + v / t.max * 272, L = [];
    for(let i = 0; i <= t.max * p; i++) if(i % p === 0 || t.bol || bitti) L.push(`<line class="og-c" x1="${x(i / p)}" y1="${i % p ? 51 : 47}" x2="${x(i / p)}" y2="${i % p ? 61 : 65}"/>${i % p ? '' : `<text class="og-y" x="${x(i / p)}" y="80" font-size="14" text-anchor="middle">${i / p}</text>`}`);
    return `<svg class="og oy-dogru" viewBox="0 0 300 86" ${bitti ? '' : 'onclick="App._oyDokun(event)"'} role="img" aria-label="0 ile ${t.max} arasında sayı doğrusu${t.bol ? `; bütün ${p} eş parça` : ''}"><line class="og-c" x1="14" y1="56" x2="286" y2="56"/>${bitti ? `<line class="oy-gidis" x1="14" y1="56" x2="${x(t.hedef)}" y2="56"/>` : ''}${L.join('')}
      ${bitti ? `<path class="oy-hedef" d="M${x(t.hedef)} 54l-6-11h12z"/>${kesirYazi(x(t.hedef), 22, a, p, 15)}` : ''}<circle id="oy-top" class="og-b og-k1" cx="${x(s.v)}" cy="56" r="8"/></svg>`;
  }
  static #izgara(t, s, kapali){
    return `<div class="oy-izgara${t.eksen ? ' eksen-' + t.eksen : ''}" style="--w:${t.w};--h:${t.h}">${Array.from({ length:t.w * t.h }, (_, i) => {
      const sabit = t.on.includes(i), v = sabit || s.sec.includes(i), ad = t.et?.[i] ?? `${Math.floor(i / t.w) + 1}. sıra, ${i % t.w + 1}. kare`;
      return `<button data-i="${i}" class="${sabit ? 'sabit' : ''}" aria-pressed="${v}" aria-label="${ad}" ${sabit ? 'disabled' : kapali} onclick="App._oy('boya',${i})">${t.et?.[i] ?? ''}</button>`; }).join('')}</div>`;
  }
  static #harita(t, s){
    const e = new Set(t.engel);
    return `<div class="oy-harita" style="--w:${t.w}" role="img" aria-label="Robot ${s.p[0] + 1}. sütun ${s.p[1] + 1}. satırda, bayrak ${t.hedef[0] + 1}. sütun ${t.hedef[1] + 1}. satırda">${Array.from({ length:t.w * t.h }, (_, i) => {
      const k = `${i % t.w},${Math.floor(i / t.w)}`;
      return `<span>${k === s.p.join() ? '🤖' : k === t.hedef.join() ? '🚩' : e.has(i) ? '🪨' : ''}</span>`; }).join('')}</div>`;
  }

  /* ── Hamleler ───────────────────────────────────────────── */
  static hamle(app, is, v){
    const o = app._oyun, t = o?.L[o.i];
    if(!o) return;
    if(is === 'konustuk' || is === 'tek'){ const n = app._storage.get('tek')?.n || 0; app._storage.set('tek', { n:is === 'tek' ? n + 1 : 0, an:Date.now() }); is = 'ileri'; }
    if(is === 'ileri'){
      app._a11y?.stop?.(); o.surdu = false;
      if(o.basla){
        o.sonuclar = YolService.ilerle(o);
        o.i++;
        if(o.sonuclar){ YolView.kaydet(app, o.sonuclar); app._bugunIsle?.('oyun', { tur:'basla' }); } else this.#kur(o);
      } else {
        o.i++;
        if(o.i < o.L.length) this.#kur(o); else if(!o.benzer){ this.#kaydet(app); app._bugunIsle?.('oyun', o.karisik ? { tur:'karisik', konular:[...new Map(o.L.map((x) => [oyunAnahtar(x.kod, x.yas), { kod:x.kod, yas:x.yas }])).values()] } : o.yanlisId ? { tur:'yanlis', kod:o.yanlisId } : o.atolye ? { tur:'problem', kod:o.atolye } : { tur:'yeni', kod:o.kod, yas:o.yas }); }
      }
      this.#sakla(app); app._updateBnavs?.('oyun');
      this.#ciz(app, '#oy-soru');
      document.getElementById('oyun-body')?.scrollTo?.(0, 0);
      return;
    }
    if(!t || o.bitti) return;
    const s = o.s;
    if(is !== 'tus') o.mesaj = ''; // ipucu yazarken de dursun; tuşlar parmağın altından kaymasın
    const ciz = (odak) => this.#ciz(app, odak);
    // Kendiliğinden okuma açıksa dokunulan kart da söylenir.
    const soyle = (h) => app._kendiOku(sese(h), null, o.yas);
    const dogru = () => { this.#bitir(o, true); ciz('.oy-devam'); };
    /** İlk yanlışta neye bakacağı söylenir; `sinir` kez yanlışta doğrusu gösterilir. */
    const yanlis = (ipucu, odak, { goster, sifirla, sinir = 2, yanit } = {}) => {
      const oku = yanit === undefined ? '' : yanlisOku(t, yanit);
      if(++o.yanlis >= sinir){ if(oku) o.ek = oku; goster?.(); this.#bitir(o, false); ciz('.oy-devam'); }
      else { sifirla?.(); o.mesajTur = 'tekrar'; const k = t.ipucu ? '' : oku || t.bak || konuIpucu(t, o.kod, o.yas); o.mesaj = k ? `${(/^.*?[.!?](?= )/s.exec(ipucu) || [ipucu])[0]} <b class="oy-bak">${k}</b>` : ipucu; ciz(odak); }
    };
    switch(is){
      case 'resim': o.resim = true; return ciz(t.tip === 'sayi' ? '[data-i="1"]' : '.oy-sec button');
      case 'sec':
        if(v === t.dogru) return dogru();
        s.elendi.push(v);
        return yanlis('Bu değil. Bir daha bak, sonra başka birini dene.', '.oy-sec button:not(:disabled)', { sinir:t.secenek.length === 2 ? 1 : 2, yanit:+sese(t.secenek[v]).replace(/\s/g, '') });
      case 'cok': s.sec = s.sec.includes(v) ? s.sec.filter((x) => x !== v) : [...s.sec, v]; return ciz(`[data-i="${v}"]`);
      case 'sira': s.d.push(v); soyle(t.ogeler[v]); return ciz(s.d.length === t.ogeler.length ? '.oy-kontrol' : '.oy-karolar button');
      case 'siraGeri': s.d.splice(v, 1); return ciz('.oy-karolar button');
      case 'sol': s.sol = s.sol === v ? null : v; soyle(t.cift[v][0]); return ciz(`[data-l="${v}"]`);
      case 'sag': {
        // Sağda aynı yazan iki kart varsa ikisi de doğrudur.
        if(t.cift[v][1] === t.cift[s.sol][1]){
          if(v !== s.sol){ const a = s.sag.indexOf(v), b = s.sag.indexOf(s.sol); [s.sag[a], s.sag[b]] = [s.sag[b], s.sag[a]]; }
          s.ok.push(s.sol); s.sol = null;
          return s.ok.length === t.cift.length ? dogru() : ciz('[data-l]:not(:disabled)');
        }
        s.sol = null;
        return yanlis('Bu ikisi eş değil. İkisine de yeniden bak.', '[data-l]:not(:disabled)', { sinir:3, goster:() => { s.ok = t.cift.map((_, i) => i); s.sag = s.ok.slice(); } });
      }
      case 'ayir':
        if(t.oge[s.i][1] !== v) return yanlis('Bu kutuya uymuyor. Kutunun adına bir daha bak.', `[data-i="${v}"]`, { sinir:3, goster:() => { s.yer = t.oge.map((x) => x[1]); s.i = t.oge.length; } });
        s.yer[s.i++] = v;
        if(t.oge[s.i]) soyle(t.oge[s.i][0]);
        return s.i === t.oge.length ? dogru() : ciz(`[data-i="${v}"]`);
      case 'dog': { s.v = +v; const c = document.getElementById('oy-top'); return c?.setAttribute('cx', 14 + (s.v - t.min) / (t.max - t.min) * 272); }
      case 'tahmin': { const once = !!s.v; s.v = +v; document.getElementById('oy-yazi').textContent = bs(s.v); if(once !== !!s.v) document.querySelector('.oy-kontrol').disabled = !s.v; return; }
      case 'tus': s.y = v === 'sil' ? s.y.slice(0, -1) : (s.y + v).replace(/^0+(?=\d)/, '').slice(0, 7); return ciz(`[data-i="${v}"]`);
      case 'boya': s.sec = s.sec.includes(v) ? s.sec.filter((x) => x !== v) : [...s.sec, v]; return ciz(`[data-i="${v}"]`);
      case 'yolGeri': { const [dx, dy] = YON[s.iz.pop()]; s.p = [s.p[0] - dx, s.p[1] - dy]; return ciz('.g'); }
      case 'yol': {
        const [dx, dy] = YON[v], p = [s.p[0] + dx, s.p[1] + dy];
        if(p[0] < 0 || p[1] < 0 || p[0] >= t.w || p[1] >= t.h || t.engel.includes(p[1] * t.w + p[0])){ o.mesajTur = 'tekrar'; o.mesaj = 'O yana geçilmez. Başka bir yön dene.'; return ciz(`[data-i="${v}"]`); }
        s.p = p; s.iz.push(v);
        if(p.join() !== t.hedef.join()) return ciz(`[data-i="${v}"]`);
        if(!t.enCok || s.iz.length <= t.enCok) return dogru();
        const n = s.iz.length;
        return yanlis(`Robot vardı ama ${n} adımda. Daha kısa bir yol var; bir daha dene.`, '[data-i="u"]', {
          goster:() => { o.ek = `Sen ${n} adımda vardın; en kısası ${t.enCok} adım.`; }, sifirla:() => { s.p = [...t.bas]; s.iz = []; } });
      }
      case 'kiyas': {
        const g = s.v < t.cevap ? 'az' : s.v > t.cevap ? 'cok' : 'tam';
        return v === g ? dogru() : yanlis(`İki sayıyı karşılaştır: ${bs(s.v)} ve ${bs(t.cevap)}.`, '.oy-sec button');
      }
      case 'gec': this.#bitir(o, false); o.mesaj = 'Olur, geçtik.'; return ciz('.oy-devam');
      case 'yap': o.atla = !v; this.#bitir(o, !!v); return ciz('.oy-devam');
      case 'kontrol': return this.#kontrol(t, s, o, dogru, yanlis, ciz);
    }
  }
  static #kontrol(t, s, o, dogru, yanlis, ciz){
    const ayni = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
    if(t.tip === 'cok') return ayni(s.sec, t.dogru) ? dogru()
      : yanlis(s.sec.every((x) => t.dogru.includes(x)) ? 'Seçtiklerin doğru ama eksik var.' : 'Seçtiklerinden biri uymuyor. Tek tek yeniden bak.', '.oy-sec button', { goster:() => { s.sec = [...t.dogru]; } });
    if(t.tip === 'sira') return s.d.every((x, i) => t.ogeler[x] === t.ogeler[i]) ? dogru()
      : yanlis('Sıra tam değil. Yerini değiştirmek istediğine dokun.', '.oy-sirali button', { goster:() => { s.d = t.ogeler.map((_, i) => i); } });
    if(t.tip === 'sayi') return +s.y === t.cevap ? dogru()
      : yanlis(t.gorsel ? 'Tam o değil. Resme ve soruya bir daha bak.' : 'Tam o değil. Soruyu bir daha oku.', '[data-i="1"]', { yanit:+s.y, goster:() => { s.y = String(t.cevap); }, sifirla:() => { s.y = ''; } });
    if(t.tip === 'dog') return Math.abs(s.v - t.hedef) <= t.tol ? dogru() : yanlis(s.v < t.hedef ? 'Biraz daha sağda olmalı.' : 'Biraz daha solda olmalı.', '.oy-kaydir');
    if(t.tip === 'boya') return (t.say ? s.sec.length === t.say : ayni(s.sec, t.hedef)) ? dogru()
      : yanlis(t.say ? 'Boyadığın kareleri say; istenen kadar mı?' : t.hedef.length > s.sec.length ? 'Eksik kare var.' : 'Bir ya da birkaç kare yerinde değil.', '.oy-izgara button:not(:disabled)', { goster:() => { s.sec = t.say ? Array.from({ length:t.say }, (_, i) => i) : [...t.hedef]; } });
    if(t.tip === 'tahmin'){ s.asama = 1; return ciz('.oy-sec button'); }
  }
  /** Tek işlemli soruyu bulamayan çocuk isterse yolu da görür; kendiliğinden açılmaz. */
  static #adimlar(t, o){
    const x = o.bitti && o.mesajTur === 'goster' && t.tip !== 'yap' && islemOku(t), y = x && islemAnlat(x);
    if(!y?.adim || y.adim.length < 2 || (t.acik?.match(/=/g) || []).length > 1) return '';
    return `<details class="oy-adim"><summary>Adım adım bak</summary><p>${y.yol}</p><ol>${y.adim.map((a) => `<li>${a}</li>`).join('')}</ol>${cizimKutu(islemCizim(x, y))}</details>`;
  }
  static #bitir(o, ok){
    const t = o.L[o.i];
    o.bitti = true;
    o.mesajTur = ok ? 'iyi' : 'goster';
    o.mesaj = t.tip === 'yap' ? (ok ? '<b>Güzel iş.</b>' : 'Sonra da yapabilirsiniz.') : `<b>${!ok ? 'Birlikte bakalım.' : t.tip === 'tahmin' ? KIYAS[Math.sign(o.s.v - t.cevap) + 1] : o.yanlis ? 'Şimdi oldu.' : 'Doğru.'}</b> ${o.ek ? o.ek + ' ' : ''}${t.acik || ''}`;
    o.ek = '';
    o.sonuc.push({ harf:t.harf, ilk:ok && !o.yanlis, ok, atla:!!o.atla, tahminli:t.tip === 'sec' && t.secenek.length === 2, ...(o.karisik && { kod:t.kod, yas:t.yas }) });
    const son = o.sonuc.at(-1); // duraklama: oyunun ortasında, kendi bulduğu ilk soruda, bir kez
    if(!o.basla && o.dur === undefined && ok && !son.atla && SOR[t.tip] && o.i >= (o.L.length > 4 ? 2 : 1) && o.i + 1 < o.L.length){ o.dur = o.i; o.durSoru = SOR[t.tip][Math.floor(Math.random() * 2)]; if(t.secenek?.length === 2) o.durSoru = o.durSoru.replace('Ötekiler', 'Öbürü'); }
    o.atla = false;
  }

  /* ── Bitiş ──────────────────────────────────────────────── */
  static #kaydet(app){
    const c = app._getChild(), o = app._oyun;
    if(o.benzer) return;
    if(!c) return o.kod && !o.atolye && !o.karisik ? YolService.misafir(app, o) : undefined;
    if(o.atolye) return sahip(o).kaydet(app, o);
    if(o.karisik) for(const k of new Set(o.sonuc.map((x) => oyunAnahtar(x.kod, x.yas)))){ const L = o.sonuc.filter((x) => oyunAnahtar(x.kod, x.yas) === k); YolService.isle(c, L[0].kod, L[0].yas, L); }
    else YolService.isle(c, o.kod, o.yas, o.sonuc);
    app._storage.set('parent', app._parent);
  }
  /** Sonuca göre öne çıkan sıradaki oyun: çoğunda yardım gerektiyse kolayı, hepsi ilk denemede olduysa ilerisi. */
  static #siradaki(app, o){
    const y = o.sonuc.filter((x) => !x.atla), ilk = y.filter((x) => x.ilk).length, n = o.benzer ? 0 : this.#takildi(o).length, { once, sonra } = oyunKomsu(o.kod, o.yas);
    const zor = y.length && ilk < y.length / 2, kolay = y.length && ilk === y.length;
    const kart = (k, ad, on) => k ? `<button class="oy-yol${on ? ' on' : ''}" onclick="App._okulOyunu('${k.kod}'${k.yas ? `,'${k.yas}'` : ''})"><small>${ad} · ${k.yas ? yasAd(k.yas) : k.kod[4] + '. sınıf'}</small><strong>${simge(OYUN[k.kod].ikon)} ${OYUN[k.kod].ad}</strong></button>` : '';
    const a = kart(once, 'Daha kolay', zor), b = zor || o.benzer ? '' : kart(sonra, 'Bir adım ileri', kolay); // zorlanana üst basamak önerilmez
    // Takıldığı sorunun doğrusunu gördü; benzerini kendisi denesin. Çoğunda zorlandıysa üstüne gidilmez.
    const benzer = n && !zor ? `<button class="oy-yol on" onclick="App._oyBenzer()"><small>Takıldığın ${n} soru</small><strong>🔁 Benzerini dene</strong></button>` : '';
    const derin = kolay && !o.benzer ? DerinView.oyunSonu(app, o.kod) : '';
    if(zor && !a) return `<div class="oy-yollar"><p>Bugünlük bu kadar yeter.</p></div>`;
    if(!a && !b && !benzer) return derin;
    return `<div class="oy-yollar">${benzer}${a || b ? `<div>${a}${b}</div>` : ''}</div>${derin}`;
  }
  static #son(app, el){
    const o = app._oyun, cocuk = app._kidsMode?.isOn(), arg = `'${o.kod}'${o.yas ? `,'${o.yas}'` : ''}`;
    const B = bilesenListesi(o.kod, o.yas), done = new Set(app._getChild()?.completedActivities || []);
    const durum = (h) => { const L = o.sonuc.filter((x) => x.harf === h), y = L.filter((x) => !x.atla); return !y.length ? '' : y.every((x) => x.ilk) ? 'ilk denemede' : y.every((x) => x.ok) ? 'yeniden deneyerek' : 'birlikte baktık'; };
    const zor = new Set(o.sonuc.filter((x) => !x.ok && !x.atla).map((x) => x.harf));
    const soru = o.sonuc.filter((x) => !x.atla), ilk = soru.filter((x) => x.ilk).length, birlikte = soru.filter((x) => !x.ok).length, yeniden = soru.length - ilk - birlikte;
    const takilan = o.L.filter((_, i) => o.sonuc[i] && !o.sonuc[i].ok && !o.sonuc[i].atla);
    // Açıklamada geçmeyen yanıt ayrıca yazılır.
    const yanit = (t) => { const y = t.tip === 'sec' ? t.secenek[t.dogru] : t.tip === 'sayi' ? bs(t.cevap) : ''; return !y || /<svg|og-(?:emoji|tabak|yan|para)/.test(y) || sese(t.acik || '').toLocaleLowerCase('tr').includes(sese(y).toLocaleLowerCase('tr')) ? '' : `<p>✓ ${y}${t.tip === 'sayi' && t.birim ? ' ' + t.birim : ''}</p>`; };
    const etk = cocuk ? [] : activitiesForOutcome(o.kod, o.yas).map((x) => ({ a:app._repo.byId(x.id), ana:x.ana, uyan:etkinlikHarfleri(x.id, o.kod, o.yas).some((h) => zor.has(h)) }))
      .filter((x) => x.a).sort((x, y) => (y.uyan - x.uyan) || (y.ana - x.ana) || (done.has(x.a.id) - done.has(y.a.id))).slice(0, 3);
    el.innerHTML = islemBag(`<div class="oy oy-son">
      <p class="oy-son-ikon">${simge(OYUN[o.kod].ikon)}</p>
      <h2 id="oy-soru" tabindex="-1">Oyun bitti</h2>
      <div class="oy-iki"><button class="btn btn-soft" onclick="App._oyunGeri()">${app._parent ? 'Oyunlara dön' : app._sitedenMi() ? 'Sayfaya dön' : 'Başa dön'}</button><button class="btn btn-primary" onclick="App._okulOyunu(${arg})">Yeniden oyna</button></div>
      ${app._parent || cocuk ? '' : `<div class="kutu oy-kur"><h3>Bu oyunu kaydedelim mi?</h3><p>Üyelik yok.</p><button class="btn btn-soft" onclick="App.beginFree()">Kaydet</button></div>`}
      ${this.#siradaki(app, o)}
      ${cocuk ? '' : `${etk.length ? `<h3 class="prog-baslik">Evde, ekransız</h3>${izgara(etk.map(({ a }) => kutu(a.emoji, app._esc(a.title), `App._openActivity('${a.id}')`, done.has(a.id) ? '✓' : a.dur + ' dk')))}` : ''}
        ${acilir('🔎', 'Nasıl geçti?', `<p>${app._esc(veliDili(o.kod, o.yas))}</p>
          ${soru.length ? `<p>${soru.length} sorunun ${ilk === soru.length ? 'hepsi' : ilk ? `${ilk} tanesi` : 'hiçbiri'} ilk denemede ${ilk ? 'oldu' : 'olmadı'}.${yeniden ? ` ${yeniden === soru.length ? 'Hepsini' : `${yeniden} soruyu`} yeniden deneyip kendisi buldu.` : ''}${birlikte ? ` ${birlikte} soruya birlikte baktınız.` : ''} Tek bir oyun çocuğun ne bildiğini göstermez.</p>` : ''}
          ${takilan.length ? `<details class="oy-bil-ac"><summary>Takıldığı sorular ▾</summary><ul class="oy-takil">${takilan.map((t) => `<li>${t.soru}${t.gorsel ? `<div class="oy-gorsel">${t.gorsel}</div>` : ''}${yanit(t)}${t.acik ? `<p>${t.acik}</p>` : ''}</li>`).join('')}</ul></details>` : ''}
          ${B.length ? `<details class="oy-bil-ac"><summary>Programdaki maddeler ▾</summary><p><b>${o.kod}</b></p><ul class="oy-bil">${B.map((b) => `<li><span>${b.harf}) ${app._esc(b.metin)}</span><small>${durum(b.harf)}</small></li>`).join('')}</ul></details>` : ''}
          ${app._parent ? '<button class="baglanti" onclick="App._yolAc()">Öğrenme haritasında gör →</button>' : ''}`, { sinif:'oy-nasil' })}
        ${soru.length && birlikte + yeniden > 1 ? anlatKutu(o.kod) : ''}${soru.length && ilk < soru.length / 2 ? BasamakView.bag(app, o.kod) : ''}`}
    </div>`);
    el.querySelector('#oy-soru')?.focus({ preventScroll:true });
  }
}
