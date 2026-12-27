/* ABMATO — Sade ekran parçaları
   Kural: ekranda simge ve kısa ad durur. Açıklama isteyene, dokununca açılır (üstteki “i” düğmesi: js/data/bilgi.js).
   denemeler/sade.cjs her ekrandaki sözcüğü sayar; sınırı aşan ekran denemeden geçmez. */
/** Okul öncesi yaşlarının ailedeki adı; ay aralığı yalnız program ekranlarında yazar. */
export const YAS = { '36-48':'3 yaş', '48-60':'4 yaş', '60-72':'5 yaş' };
export const yasSinif = (k) => YAS[k] ? k.replace('-', '–') + ' ay' : k + '. sınıf';

/** Süs simgesi. ➕ ➖ ✖️ ➗ 🟰 telefonlarda koyu gri çizilir; koyu ekranda açılmaları için işaretlenir (.isaret). */
export const simge = (ikon) => `<span aria-hidden="true"${/^[➕➖✖➗🟰]/u.test(ikon) ? ' class="isaret"' : ''}>${ikon}</span>`;
/** Simge ve ad. ek: yalnız süre ya da durum (“8 dk”, “Yarım kaldı”) */
export const kutu = (ikon, ad, is, ek = '', oz = '') => `<button class="oyun-kutu" onclick="${is}"${oz}>${simge(ikon)}<strong>${ad}</strong>${ek ? `<small>${ek}</small>` : ''}</button>`;
export const izgara = (L, sinif = '') => `<div class="oyun-izgara${sinif ? ' ' + sinif : ''}">${L.join('')}</div>`;

/** Dokununca açılan bölüm */
export const acilir = (ikon, ad, ic, { acik = false, sinif = '', oz = '' } = {}) => `<details class="bolum${sinif ? ' ' + sinif : ''}"${acik ? ' open' : ''}${oz}><summary>${ikon ? simge(ikon) : ''}<span>${ad}</span></summary><div>${ic}</div></details>`;

/** Yaş / sınıf seçimi: çocuğunki seçili durur, öbürleri dokununca açılır. is: “App._oyunSinifSec” gibi; say: düğmedeki küçük sayı;
    L: [[değer, ad], …] verilmezse yedi yaş ve sınıf; on: seçilenin önündeki söz */
const SIRA = [...Object.keys(YAS), '1', '2', '3', '4'];
const HEPSI = SIRA.map((k) => [k, YAS[k] || yasSinif(k)]);
export const PROG_YAS = SIRA.map((k) => [k, yasSinif(k)]); // program ekranı: “36–48 ay”
export const sinifSec = (sel, is, { acik = false, say = () => 0, sinif = '', L = HEPSI, on = '' } = {}) => `<details class="yas-sec"${acik ? ' open' : ''}><summary><span>${on ? `<small>${on}</small> ` : ''}${(L.find(([k]) => k === sel) || L[0])[1]}</span></summary><div class="prog-secim${sinif ? ' ' + sinif : ''}" role="group" aria-label="${on || 'Yaş ya da sınıf seçin'}">${L.map(([k, ad]) => { const n = say(k); return `<button class="prog-sec" aria-pressed="${sel === k}" onclick="${is}('${k}')">${ad}${n ? ` <small class="yol-say" aria-label="${n} konu oynandı">${n}</small>` : ''}</button>`; }).join('')}</div></details>`;

/** Uzun rehberler uygulamada başlık başlık kapalı durur; sitede aynı metin açık yazılır.
    Kap içindeki her h3 ardından gelenlerle, başlıklı her kutu içindekilerle birlikte açılır bölüm olur. Düğme ve kaynak satırı bölümü bitirir. */
export function katla(kap){
  let yer = null;
  [...(kap?.children || [])].forEach((e) => {
    const h = e.matches('h2,h3') ? e : e.matches('.rhb-kutu:not([hidden])') && e.firstElementChild?.matches('h3') ? e.firstElementChild : null;
    if(h){
      e.insertAdjacentHTML('beforebegin', acilir('', h.innerHTML, '')); const d = e.previousElementSibling, ic = d.lastElementChild;
      if(h.id) d.id = h.id;
      if(h === e) yer = ic; else ic.append(...[...e.childNodes].filter((x) => x !== h));
      e.remove();
    } else if(e.matches('button, .rhb-dug, .oy-iki, .rhb-kanit')) yer = null;
    else yer?.append(e);
  });
}