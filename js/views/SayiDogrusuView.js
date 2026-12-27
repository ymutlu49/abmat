/* ══════════════════════════════════════════════════════════
   ABMATO — SayiDogrusuView (“Nerede?”)
   Sayının ya da kesrin yerini göz kararı bulma: 0–10, 0–20, 0–100, 0–1, 0–2.
   Altı tur. Her tahminden sonra doğru yer ve nedeni gösterilir; çocuk hazır olunca geçer.
   Puan ve süre yoktur. Hedefler: js/data/sayi-dogrusu.js
══════════════════════════════════════════════════════════ */
import { BaseView } from './BaseView.js';
import { acilir, simge } from '../core/sade.js';
import { ARALIK, TUR, ilkAralik, hedefler, yakinlik } from '../data/sayi-dogrusu.js';
import { kesirYazi } from '../data/oyun-gorsel.js';

const SINIF = { preschool:0, grade_1:1, grade_2:2, grade_3:3, grade_4:4 };
const SOZ = ['Tam yeri burası.', 'Çok yakın.', 'Yakınına geldin.', 'Yeri burası.'];
const X = (v, m) => 20 + v / m * 300;
const duz = (h) => h.replace(/<b>(\d+)<\/b><b>(\d+)<\/b>/g, '$1 bölü $2').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export class SayiDogrusuView extends BaseView {
  static #sinif(app){ return SINIF[app._getChild()?.ageGroup]; }
  /** Çocuk ekranında kesirler 3. sınıftan önce görünmez. */
  static #aralik(app){ const g = this.#sinif(app); return Object.keys(ARALIK).filter((k) => g === 0 ? k === '10' || k === '20' : !ARALIK[k].kesir || !app._kidsMode?.isOn() || g === undefined || g > 2); }
  static #basla(app, k){ app._sd = { k:String(k), L:hedefler(k), i:0, v:null, bitti:false, sonuc:[] }; }
  static ac(app, k){ if(ARALIK[k]) this.#basla(app, k); }
  static render(app, odak){
    const el = document.getElementById('sayidogrusu-body'); if(!el) return;
    if(!app._sd || !this.#aralik(app).includes(app._sd.k)) this.#basla(app, ilkAralik(this.#sinif(app)));
    const o = app._sd, h = o.L[o.i], cocuk = app._kidsMode?.isOn(), sec = this.#aralik(app);
    const dugme = (k) => `<button class="prog-sec" aria-pressed="${k === o.k}" onclick="App._sdOyna('aralik','${k}')">0–${k}</button>`;
    const grup = (kes) => { const L = ['10', '20', '100', '1', '2'].filter((k) => sec.includes(k) && !!ARALIK[k].kesir === kes); return L.length ? `<div class="sd-sec" role="group" aria-label="${kes ? 'Kesir aralığı' : 'Sayı aralığı'}"><span>${kes ? 'Kesirler' : 'Sayılar'}</span>${L.map(dugme).join('')}</div>` : ''; };
    el.innerHTML = `<div class="oy sd">${grup(false)}${grup(true)}${h ? this.#tur(app, o, h) : this.#son(app, o, cocuk)}</div>`;
    if(odak) el.querySelector(odak)?.focus({ preventScroll:odak !== '#sd-soru' });
    if(h && o.okundu !== o.i + (o.bitti ? '+' : '')){ o.okundu = o.i + (o.bitti ? '+' : ''); app._kendiOku(o.bitti ? `${SOZ[yakinlik(o.v, h)]} ${duz(h.neden)}` : this.#soru(h), el.querySelector(o.bitti ? '.oy-geri .tts-btn' : '.oy-soru .tts-btn')); }
  }
  static #soru(h){ return `${duz(h.yazi)} nerede? Doğru 0 ile ${h.m} arasında.`; }
  static #tur(app, o, h){
    const soru = this.#soru(h), tts = app._a11y?.ttsButton?.(soru, { label:'🔊' }) || '', y = o.bitti ? yakinlik(o.v, h) : 0;
    return `<div class="oy-ilerleme" role="img" aria-label="${TUR} turdan ${o.i + 1}. tur">${o.L.map((_, i) => `<i class="${i < o.i ? 'gecti' : i === o.i ? 'simdi' : ''}"></i>`).join('')}</div>
      <div class="oy-soru"><p id="sd-soru" tabindex="-1"><b class="sd-hedef">${h.yazi}</b> nerede?</p>${tts}</div>
      ${this.#cizgi(o, h)}
      ${o.bitti ? `<p class="sd-anahtar"><span><i class="top"></i> senin yerin</span><span><i class="ok"></i> doğru yer</span></p>
        <div class="oy-geri ${y < 2 ? 'iyi' : 'goster'}"><div><b>${SOZ[y]}</b> ${h.neden}</div>${app._a11y?.ttsButton?.(`${SOZ[y]} ${duz(h.neden)}`, { label:'🔊' }) || ''}</div>
        <button class="btn btn-primary btn-block oy-devam" onclick="App._sdOyna('ileri')">${o.i + 1 === TUR ? 'Bitir' : 'Sıradaki'}</button>`
      : `<input class="oy-kaydir" id="sd-kaydir" type="range" min="0" max="${h.m}" step="${h.m > 2 ? 1 : h.m / 200}" value="${o.v ?? 0}" aria-label="Sayı doğrusunda yer" aria-valuetext="${this.#yerSozu(o.v ?? 0, h.m)}" oninput="App._sdOyna('yer',this.value)">
        <button class="btn btn-primary btn-block oy-kontrol" id="sd-koy" ${o.v === null ? 'disabled' : ''} onclick="App._sdOyna('koy')">Buraya koy</button>
        ${o.i ? '' : '<p class="oy-ipucu">Doğruya dokun ya da topu kaydır.</p>'}`}`;
  }
  static #yerSozu(v, m){ return m > 2 ? String(v) : `Yolun yüzde ${Math.round(v / m * 100)} kadarı`; }
  /** Uçlar hep yazılı; ortası ilk üç turda ve yanıttan sonra yazılır. Kesirde yanıttan sonra eş parçalar görünür. */
  static #cizgi(o, h){
    const { m } = h, b = o.bitti, C = 72, S = [], t = X(h.deger, m), orta = o.i < 3 || b;
    const cent = (v, boy) => `<line class="og-c" x1="${X(v, m)}" x2="${X(v, m)}" y1="${C - boy}" y2="${C + boy}"/>`, ad = (v, y) => `<text class="og-y" x="${X(v, m)}" y="${C + 28}" font-size="16" text-anchor="middle">${y}</text>`;
    if(b && h.p){ const n = m * h.p, a = Math.round(h.deger * h.p); for(let i = 0; i < n; i++) S.push(`<rect class="${i < a ? 'og-a' : 'og-bos'} og-k1" x="${X(i / h.p, m)}" y="${C - 20}" width="${300 / n}" height="20"/>`); }
    else if(b) S.push(`<line class="oy-gidis" x1="20" x2="${t}" y1="${C}" y2="${C}"/>`);
    const tepe = C - (h.p ? 22 : 10), et = b ? `<path class="oy-hedef" d="M${t} ${tepe}l-7-11h14z"/>${h.p ? (h.karma ? `<text class="og-y" x="${t - 9}" y="${tepe - 21}" font-size="17" text-anchor="middle">1</text>${kesirYazi(t + 6, tepe - 27, h.a - h.p, h.p, 14)}` : kesirYazi(t, tepe - 27, h.a, h.p, 14)) : `<text class="og-y" x="${t}" y="${tepe - 16}" font-size="17" text-anchor="middle">${h.ad}</text>`}` : '';
    return `<svg class="og sd-cizgi${b ? ' bitti' : ''}" viewBox="0 0 340 112" role="img" aria-label="0 ile ${m} arası sayı doğrusu${b ? `; doğru yer ${h.ad}` : ''}" ${b ? '' : 'onclick="App._sdDokun(event)"'}>
      <line class="og-c" x1="10" x2="330" y1="${C}" y2="${C}"/>${S.join('')}${cent(0, 10)}${ad(0, 0)}${cent(m, 10)}${ad(m, m)}${orta ? cent(m / 2, 8) + (m === 1 ? kesirYazi(170, C + 24, 1, 2, 14) : ad(m / 2, m / 2)) : ''}${et}
      <circle id="sd-top" class="og-b og-k1" cx="${X(o.v ?? 0, m)}" cy="${C}" r="9" ${o.v === null ? 'opacity=".45"' : ''}/></svg>`;
  }
  static #son(app, o, cocuk){
    const x = ARALIK[o.k], n = o.sonuc.filter((y) => y < 2).length, L = ['10', '20', '100', '1', '2'].filter((k) => this.#aralik(app).includes(k)), s = L[L.indexOf(o.k) + 1], a = cocuk ? null : app._repo.byId(x.kesir ? 'p01' : 'g06');
    return `<div class="oy-son"><p class="oy-son-ikon" aria-hidden="true">📏</p><h2 id="sd-soru" tabindex="-1">Altı tahmin bitti</h2>
      <p class="oy-son-metin">${n === TUR ? 'Tahminlerinin hepsi yerine çok yakındı.' : n > 2 ? `${n} tahminin yerine çok yakındı.` : 'Bir daha denersen önce ortayı bul. Sonra “az mı, çok mu?” diye düşün.'}</p>
      <div class="oy-iki">${s ? `<button class="btn btn-soft" onclick="App._sdOyna('aralik','${s}')">Şimdi 0–${s}</button>` : `<button class="btn btn-soft" onclick="App.back()">Oyunlara dön</button>`}<button class="btn btn-primary" onclick="App._sdOyna('aralik','${o.k}')">Bir daha</button></div>
      ${cocuk ? '' : `${acilir('💬', 'Büyüğe not', `<p>${x.kesir ? 'Kesrin yeri çizgiler sayılarak değil, aralarındaki eş parçalar sayılarak bulunur. “Yarımdan az mı, çok mu?” diye sorun.' : 'Önce ortayı konuşun: “Ortada kaç var? Bizimki ona yakın mı?” Tam isabet gerekmez.'}</p>
        <button class="btn btn-soft btn-sm" onclick="App._masaKisa('dogru:${o.k}${x.kesir ? ',0/4' : ''}')">🧮 Masada göster</button>`)}
      ${a ? `<h3 class="prog-baslik">Ekransız devam edin</h3><button class="prog-etk" onclick="App._openActivity('${a.id}')">${simge(a.emoji)}<span>${app._esc(a.title)}</span><span>${a.dur} dk</span></button>` : ''}`}</div>`;
  }
  static hamle(app, c, a){
    const o = app._sd; if(!o && c !== 'aralik') return;
    if(c === 'aralik'){ if(!ARALIK[a]) return; app._a11y?.stop?.(); this.#basla(app, a); return this.render(app, '#sd-soru'); }
    const h = o.L[o.i]; if(!h) return;
    if(c === 'yer'){
      if(o.bitti) return;
      o.v = Math.min(h.m, Math.max(0, h.m > 2 ? Math.round(+a) : +a));
      const top = document.getElementById('sd-top'), k = document.getElementById('sd-kaydir');
      top?.setAttribute('cx', X(o.v, h.m)); top?.removeAttribute('opacity'); if(k){ k.value = o.v; k.setAttribute('aria-valuetext', this.#yerSozu(o.v, h.m)); }
      document.getElementById('sd-koy')?.removeAttribute('disabled');
    } else if(c === 'koy' && !o.bitti && o.v !== null){
      o.bitti = true; o.sonuc.push(yakinlik(o.v, h)); this.render(app, '.oy-devam'); app._duyur?.(`${SOZ[o.sonuc.at(-1)]} ${duz(h.neden)}`);
    } else if(c === 'ileri' && o.bitti){ o.i++; o.v = null; o.bitti = false; app._a11y?.stop?.(); this.render(app, '#sd-soru'); }
  }
  static dokun(app, ev){ const o = app._sd, h = o?.L[o.i], r = ev.currentTarget.getBoundingClientRect(); if(h) this.hamle(app, 'yer', ((ev.clientX - r.left) / r.width * 340 - 20) / 300 * h.m); }
}
