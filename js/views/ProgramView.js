/* ══════════════════════════════════════════════════════════
   ABMATO — ProgramView
   Maarif Modeli (2026) okul öncesi ve ilkokul matematik programı:
     render()      → program ekranı (yaş / sınıf seç → öğrenme çıktısı → etkinlik)
     weeklyCard()  → ana sayfadaki "Bu hafta" kartı
     activityBox() → etkinlik ayrıntısındaki program kutusu
   Çocuğun seçimleri profilinde durur: child.programYas, child.programUnite
══════════════════════════════════════════════════════════ */
import { BaseView } from './BaseView.js';
import { PROG_YAS, acilir, simge, sinifSec } from '../core/sade.js';
import { OykuView } from './OykuView.js';
import {
  OO_YASLAR, unitsByGrade, getOutcomesByAge, getOutcomesByGrade, getOutcomeByCode,
  activitiesForOutcome, etkinlikHarfleri, bilesenListesi, ooBilesen, programLink, veliDili,
} from '../core/tymm.js';
import { OYUN } from '../data/oyunlar.js';
import { yasaGore } from '../core/yasa-gore.js';
import { anlatKutu } from '../data/rehber.js';
import { islemBag } from '../core/islem.js';
import { DerinView } from './DerinView.js';
import { bagCoz } from '../data/icerik-curriculum.js';

const GRADE = { grade_1:1, grade_2:2, grade_3:3, grade_4:4 };
const yasAd = (y) => y.replace('-', '–') + ' ay';
const KOLAY = { easy:0, medium:1, hard:2 };
/** Okul öncesi programının beş alan becerisi, aile diliyle (resmî adları: core/tymm.js OO_BECERI) */
const ALAN = [['MAB6', '🔢', 'Sayma'], ['MAB1', '⚖️', 'Karşılaştırma ve örüntü'], ['MAB2', '💡', 'Problem çözme'], ['MAB3', '🔷', 'Şekiller ve çizim'], ['MAB4', '📊', 'Bilgi toplama']];

export class ProgramView extends BaseView {

  /* ── Program ekranı ─────────────────────────────────────── */
  static render(app){
    const el = document.getElementById('tymm-body');
    if(!el) return;
    const c = app._getChild();
    const sel = app._progSel || (GRADE[c?.ageGroup] ? String(GRADE[c.ageGroup]) : (c?.programYas || '48-60'));
    app._progSel = sel;
    const oo = OO_YASLAR.includes(sel);
    el.innerHTML = `${sinifSec(sel, 'App._progSec', { L:PROG_YAS, acik:!c })}${oo ? this.#okulOncesi(app, sel) : this.#sinif(app, +sel, c)}`;
  }

  static #okulOncesi(app, yas){
    const L = getOutcomesByAge(yas);
    return ALAN.map(([k, ikon, ad]) => [ikon, ad, L.filter((o) => o.skill === k)]).filter((x) => x[2].length)
      .map(([ikon, ad, S]) => acilir(ikon, ad, `<div class="prog-liste">${S.map((o) => this.#cikti(app, o, yas)).join('')}</div>`, { sinif:'prog-unite' })).join('');
  }

  static #sinif(app, g, c){
    const benim = GRADE[c?.ageGroup] === g;
    return unitsByGrade(g).map((u) => {
      const secili = benim && c.programUnite === u.id;
      return acilir('', `${u.ad}${secili ? ' <b class="oy-ok" aria-label="Okulda bunu işliyoruz">✓</b>' : ''}`, `${benim ? `<button class="btn btn-sm ${secili ? 'btn-primary' : 'btn-ghost'}" aria-pressed="${secili}" onclick="App._progUnite('${u.id}')">${secili ? '✓ Okulda bunu işliyoruz' : 'Okulda bunu işliyoruz'}</button>` : ''}
        <div class="prog-liste">${u.outcomes.map((o) => this.#cikti(app, o)).join('')}</div>`, { sinif:'prog-unite' + (secili ? ' secili' : ''), acik:secili, oz:` data-unite="${u.id}"` });
    }).join('');
  }

  static #cikti(app, o, yas){
    const done = new Set(app._getChild()?.completedActivities || []);
    const acts = activitiesForOutcome(o.code, yas).map((x) => ({ ...x, a:app._repo.byId(x.id) })).filter((x) => x.a);
    const B = bilesenListesi(o.code, yas), harf = new Map(acts.map(({ a }) => [a.id, etkinlikHarfleri(a.id, o.code, yas)]));
    return `<details class="prog-cikti">
      <summary><strong>${app._esc(veliDili(o.code, yas))}</strong></summary>
      <div class="prog-ic">
        ${this.oyunDugmesi(app, o.code, yas)}
        ${islemBag(anlatKutu(o.code))}
        ${acts.map(({ a, ana }) => `<button class="prog-etk" onclick="App._openActivity('${a.id}')">
          ${simge(a.emoji)}<span>${app._esc(a.title)}${ana ? '' : ' <small>destekler</small>'}${harf.get(a.id).length && B.length ? ` <small>${harf.get(a.id).join(', ')}</small>` : ''}</span><span>${done.has(a.id) ? '✓' : a.dur + ' dk'}</span></button>`).join('')}
        ${OykuView.satir(o.code, yas)}${yas ? '' : DerinView.dugme(o.code)}
        <details class="prog-bag-ac"><summary>Programdaki sözleriyle</summary><p class="prog-resmi"><b>${o.code}</b> ${app._esc(o.title)}</p>${B.length ? `<ul>${B.map((b) => `<li>${b.harf}) ${app._esc(b.metin)}</li>`).join('')}</ul>` : ''}</details>
      </div></details>`;
  }

  static oyunDugmesi(app, kod, yas){
    const arg = `'${kod}'${yas ? `,'${yas}'` : ''}`;
    return `<button class="prog-etk oyun" onclick="App._okulOyunu(${arg})">${simge(OYUN[kod].ikon)}<span>${OYUN[kod].ad}</span><span>Oyna ▸</span></button>`;
  }

  /* ── Yakınlık: listeler çocuğun sınıfına göre sıralansın ── */
  /** 0 okulda işlenen tema · 1 sınıfının ana konusu · 2 destekler · 3 ötekiler */
  /** Okul öncesinde yaşına göre yazılmış etkinlikler; daha büyük yaşın etkinliği önerilmez. Okul çağında liste olduğu gibi kalır. */
  static yasindan(c, L){
    if(c?.ageGroup !== 'preschool' || !c.programYas) return L;
    const U = L.filter((a) => this.yakinlik(c, a) === 1); return U.length ? U : L;
  }
  static yakinlik(c, a){
    const l = c && programLink(a.id), g = GRADE[c?.ageGroup];
    if(!l) return 3;
    if(!g) return c.programYas && (l.oo[c.programYas]?.length || yasaGore(l.uyarla, c.ageGroup, c.programYas).some((x) => x.benim)) ? 1 : Object.keys(l.oo).length ? 2 : 3;
    const benim = (L) => L.some((k) => k.startsWith(`MAT.${g}.`));
    const u = c.programUnite && unitsByGrade(g).find((x) => x.id === c.programUnite);
    if(u && u.outcomes.some((o) => l.ana.includes(o.code))) return 0;
    return benim(l.ana) ? 1 : benim(l.destek) ? 2 : 3;
  }
  /** Sorunun konusu çocuğun sınıfında ya da bir önceki sınıfta mı? */
  static uygun(c, prog){
    const g = GRADE[c?.ageGroup];
    return !g || !prog || bagCoz(prog).some((x) => x.yas ? g === 1 : +x.kod[4] === g || +x.kod[4] === g - 1);
  }

  /* ── Etkinlik dışındaki içerikler (soru, kitap, strateji, oyun) ── */
  /** Çocuğun sınıfına / yaşına uyan bağlar; uyan yoksa ya da hepsi istenirse tümü. */
  static bagListe(app, prog, { hepsi = false } = {}){
    const c = app._getChild(), g = GRADE[c?.ageGroup], L = bagCoz(prog);
    const uyan = hepsi || !c ? L : L.filter((x) => g ? x.kod.startsWith(`MAT.${g}.`) : x.yas && (!c.programYas || x.yas === c.programYas));
    return `<ul class="prog-bag">${(uyan.length ? uyan : L).map(({ kod, yas, harf }) => `<li><strong>${app._esc(veliDili(kod, yas))}</strong> <small>${yas ? yasAd(yas) : kod[4] + '. sınıf'} · ${kod}</small>
      ${harf.length ? `<ul>${bilesenListesi(kod, yas).filter((b) => harf.includes(b.harf)).map((b) => `<li>${b.harf}) ${app._esc(b.metin)}</li>`).join('')}</ul>` : ''}${this.oyunDugmesi(app, kod, yas)}</li>`).join('')}</ul>`;
  }
  static bag(app, prog, o){
    return prog ? `<details class="prog-bag-ac"><summary>Okuldaki karşılığı</summary>${this.bagListe(app, prog, o)}</details>` : '';
  }

  /* ── Ana sayfa: bu hafta ────────────────────────────────── */
  static weeklyCard(app, kullanilan = new Set()){
    const c = app._getChild();
    if(!c) return '';
    const g = GRADE[c.ageGroup];
    const kutu = (baslik, ic) => `<section class="prog-hafta" aria-label="Bu hafta programda">
      <div class="prog-hafta-ust"><h3>${baslik}</h3><button onclick="App._progAc()">Tümü →</button></div>${ic}</section>`;
    if(!g && !c.programYas) return kutu('Okul öncesi', `
      <p class="prog-not">${app._esc(c.name)} kaç aylık?</p>
      <div class="prog-secim">${OO_YASLAR.map((y) => `<button class="prog-sec" onclick="App._progYas('${y}')">${yasAd(y)}</button>`).join('')}</div>`);

    const unite = g && unitsByGrade(g).find((u) => u.id === c.programUnite);
    const havuz = g ? (unite ? unite.outcomes : getOutcomesByGrade(g)) : getOutcomesByAge(c.programYas);
    const hafta = Math.floor(Date.now() / 6048e5), n = Math.min(3, havuz.length);
    const done = new Set(c.completedActivities || []);
    const satir = Array.from({ length:n }, (_, i) => havuz[(hafta * 3 + i) % havuz.length]).map((o) => {
      const a = activitiesForOutcome(o.code, g ? undefined : c.programYas)
        .map((x) => ({ ana:x.ana, a:app._repo.byId(x.id) })).filter((x) => x.a)
        .sort((x, y) => (kullanilan.has(x.a.id) - kullanilan.has(y.a.id)) || (done.has(x.a.id) - done.has(y.a.id)) || (y.ana - x.ana)
          || ((KOLAY[x.a.difficulty] ?? 1) - (KOLAY[y.a.difficulty] ?? 1)) || (x.a.dur - y.a.dur))[0]?.a;
      if(a) kullanilan.add(a.id);
      return `<div class="prog-hafta-satir"><p>${app._esc(veliDili(o.code, g ? undefined : c.programYas))}</p>
        ${a ? `<button class="prog-etk" onclick="App._openActivity('${a.id}')">${simge(a.emoji)}<span>${app._esc(a.title)}</span><span>${done.has(a.id) ? '✓' : a.dur + ' dk'}</span></button>` : ''}${this.oyunDugmesi(app, o.code, g ? undefined : c.programYas)}</div>`;
    }).join('');
    return kutu(g ? (unite ? unite.ad : `${g}. sınıf`) : yasAd(c.programYas),
      satir + (g && !unite ? '<button class="baglanti" onclick="App._progAc()">Okulda işlenen temayı seçin →</button>' : ''));
  }

  /* ── Etkinlik ayrıntısı ─────────────────────────────────── */
  static activityBox(app, a){
    const l = programLink(a.id);
    if(!l) return '';
    const c = app._getChild(), g = GRADE[c?.ageGroup];
    const satir = (code, ek = '', yas) => {
      const o = getOutcomeByCode(code);
      const H = yas ? [] : l.bil[code] || [], B = bilesenListesi(code, yas).filter((b) => H.includes(b.harf));
      return `<li><strong>${app._esc(veliDili(code, yas))}</strong>${ek}<p class="prog-resmi"><b>${code}</b> ${app._esc(o.title)}</p>${B.length ? `<ul>${B.map((b) => `<li>${b.harf}) ${app._esc(b.metin)}</li>`).join('')}</ul>` : ''}${this.oyunDugmesi(app, code, yas)}</li>`;
    };
    const bolum = [];
    for(const [y, L] of Object.entries(l.oo)){
      const kod = [...new Set(L.map((x) => x.code))];
      bolum.push({ ad:yasAd(y), benim:!g && (!c?.programYas || c.programYas === y), html:kod.map((k) => satir(k, '', y)
        .replace('<button', `<ul>${L.filter((x) => x.code === k).map((x) => `<li>${x.harf}) ${app._esc(ooBilesen(k, y, x.harf))}</li>`).join('')}</ul><button`)).join('') });
    }
    for(const s of [1, 2, 3, 4]){
      const f = (L) => L.filter((k) => k.startsWith(`MAT.${s}.`));
      const html = f(l.ana).map((k) => satir(k)).join('') + f(l.destek).map((k) => satir(k, ' <small>(destekler)</small>')).join('')
        + l.kopru.filter((k) => k.sinif === s).map(({ code }) => {
          const hedef = getOutcomeByCode(code).grade;
          return satir(code, ` <small>(${hedef > s ? `${hedef}. sınıf konusuna hazırlık` : `${hedef}. sınıf konusunun tekrarı`})</small>`);
        }).join('');
      if(html) bolum.push({ ad:s + '. sınıf', benim:g === s, html });
    }
    if(!bolum.some((b) => b.benim)) bolum[0].benim = true;
    return `<section class="prog-kutu"><h3>Okuldaki karşılığı</h3>
      ${bolum.map((b) => `<details${b.benim ? ' open' : ''}><summary>${b.ad}</summary><ul>${b.html}</ul></details>`).join('')}
      </section>`;
  }
}
