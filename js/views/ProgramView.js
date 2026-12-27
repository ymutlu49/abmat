/* ══════════════════════════════════════════════════════════
   ABMATO — ProgramView
   Maarif Modeli (2026) okul öncesi ve ilkokul matematik programı:
     render()      → program ekranı (yaş / sınıf seç → öğrenme çıktısı → etkinlik)
     weeklyCard()  → ana sayfadaki "Bu hafta" kartı
     activityBox() → etkinlik ayrıntısındaki program kutusu
   Çocuğun seçimleri profilinde durur: child.programYas, child.programUnite
══════════════════════════════════════════════════════════ */
import { BaseView } from './BaseView.js';
import {
  OO_YASLAR, unitsByGrade, getOutcomesByAge, getOutcomesByGrade, getOutcomeByCode,
  activitiesForOutcome, etkinlikHarfleri, bilesenListesi, ooBilesen, programLink, veliDili,
} from '../core/tymm.js';
import { OYUN } from '../data/oyunlar.js';
import { anlatKutu } from '../data/rehber.js';
import { islemBag } from '../core/islem.js';
import { DerinView } from './DerinView.js';
import { bagCoz } from '../data/icerik-curriculum.js';

const GRADE = { grade_1:1, grade_2:2, grade_3:3, grade_4:4 };
const yasAd = (y) => y.replace('-', '–') + ' ay';
const KOLAY = { easy:0, medium:1, hard:2 };
const NOT = 'Etkinliklerin programla bağını ABMATO ekibi kurmuştur; MEB onayı değildir.';

export class ProgramView extends BaseView {

  /* ── Program ekranı ─────────────────────────────────────── */
  static render(app){
    const el = document.getElementById('tymm-body');
    if(!el) return;
    const c = app._getChild();
    const sel = app._progSel || (GRADE[c?.ageGroup] ? String(GRADE[c.ageGroup]) : (c?.programYas || '48-60'));
    app._progSel = sel;
    const oo = OO_YASLAR.includes(sel);
    const btn = (k, ad) => `<button class="prog-sec" aria-pressed="${sel === k}" onclick="App._progSec('${k}')">${ad}</button>`;
    el.innerHTML = `
      <p class="prog-giris">Okulda ne öğreniliyor, evde ne yapabilirsiniz? Yaşı ya da sınıfı seçin; her öğrenme çıktısının altında ona uygun etkinlikler var.</p>
      <p class="prog-grup">Okul öncesi</p>
      <div class="prog-secim">${OO_YASLAR.map((y) => btn(y, yasAd(y))).join('')}</div>
      <p class="prog-grup">İlkokul</p>
      <div class="prog-secim">${[1, 2, 3, 4].map((g) => btn(String(g), g + '. sınıf')).join('')}</div>
      ${oo ? this.#okulOncesi(app, sel) : this.#sinif(app, +sel, c)}
      <details class="prog-kaynak"><summary>Kaynaklar ve açıklama</summary>
        <p>Resmî metinler: MEB, <em>Okul Öncesi Eğitim Programı</em> (2026) ve <em>İlkokul Matematik Dersi Öğretim Programı</em> (2026), Türkiye Yüzyılı Maarif Modeli. Koyu yazılan kısa anlatımlar aileler için ABMATO ekibince yazılmıştır.</p>
        <p>${NOT}</p>
      </details>`;
  }

  static #okulOncesi(app, yas){
    const L = getOutcomesByAge(yas);
    return `<h2 class="prog-baslik">${yasAd(yas)} · ${L.length} öğrenme çıktısı</h2>
      <p class="prog-not">Her çocuk kendi hızında ilerler. Bunlar bir sınav listesi değildir.</p>
      <div class="prog-liste">${L.map((o) => this.#cikti(app, o, yas)).join('')}</div>`;
  }

  static #sinif(app, g, c){
    const benim = GRADE[c?.ageGroup] === g;
    return `<h2 class="prog-baslik">${g}. sınıf · ${getOutcomesByGrade(g).length} öğrenme çıktısı</h2>
      <p class="prog-not">Temalar programdaki işleniş sırasındadır; öğretmeniniz farklı bir sıra izleyebilir.${benim ? ' Okulda işlenen temayı seçerseniz ana sayfadaki haftalık öneriler ona göre gelir.' : ''}</p>
      ${unitsByGrade(g).map((u) => {
        const secili = benim && c.programUnite === u.id;
        return `<section class="prog-unite${secili ? ' secili' : ''}">
          <div class="prog-unite-ust"><h3>${u.no}. ${u.ad}</h3><span>${u.saat} ders saati</span></div>
          ${benim ? `<button class="btn btn-sm ${secili ? 'btn-primary' : 'btn-ghost'}" aria-pressed="${secili}" onclick="App._progUnite('${u.id}')">${secili ? '✓ Okulda bunu işliyoruz' : 'Okulda bunu işliyoruz'}</button>` : ''}
          <div class="prog-liste">${u.outcomes.map((o) => this.#cikti(app, o)).join('')}</div>
        </section>`;
      }).join('')}`;
  }

  static #cikti(app, o, yas){
    const done = new Set(app._getChild()?.completedActivities || []);
    const acts = activitiesForOutcome(o.code, yas).map((x) => ({ ...x, a:app._repo.byId(x.id) })).filter((x) => x.a);
    const B = bilesenListesi(o.code, yas), harf = new Map(acts.map(({ a }) => [a.id, etkinlikHarfleri(a.id, o.code, yas)]));
    return `<details class="prog-cikti">
      <summary><strong>${app._esc(veliDili(o.code, yas))}</strong><span>${acts.length} etkinlik · oyun</span></summary>
      <div class="prog-ic">
        ${this.oyunDugmesi(app, o.code, yas)}
        ${islemBag(anlatKutu(o.code))}
        ${acts.map(({ a, ana }) => `<button class="prog-etk" onclick="App._openActivity('${a.id}')">
          <span aria-hidden="true">${a.emoji}</span><span>${app._esc(a.title)}${ana ? '' : ' <small>destekler</small>'}${harf.get(a.id).length && B.length ? ` <small>${harf.get(a.id).join(', ')}</small>` : ''}</span><span>${done.has(a.id) ? '✓' : a.dur + ' dk'}</span></button>`).join('')}
        ${yas ? '' : DerinView.dugme(o.code)}
        <p class="prog-resmi"><b>${o.code}</b> ${app._esc(o.title)}</p>
        ${B.length ? `<ul>${B.map((b) => `<li>${b.harf}) ${app._esc(b.metin)}</li>`).join('')}</ul><p class="prog-not">Etkinliğin yanındaki harfler, çalıştığı süreç bileşenleridir. Oyunda hepsinden soru vardır.</p>` : ''}
      </div></details>`;
  }

  static oyunDugmesi(app, kod, yas){
    const arg = `'${kod}'${yas ? `,'${yas}'` : ''}`;
    return `<button class="prog-etk oyun" onclick="App._okulOyunu(${arg})"><span aria-hidden="true">${OYUN[kod].ikon}</span><span>${OYUN[kod].ad}</span><span>Oyna ▸</span></button>`;
  }

  /* ── Yakınlık: listeler çocuğun sınıfına göre sıralansın ── */
  /** 0 okulda işlenen tema · 1 sınıfının ana konusu · 2 destekler · 3 ötekiler */
  static yakinlik(c, a){
    const l = c && programLink(a.id), g = GRADE[c?.ageGroup];
    if(!l) return 3;
    if(!g) return c.programYas && l.oo[c.programYas]?.length ? 1 : Object.keys(l.oo).length ? 2 : 3;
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
      <div class="prog-hafta-ust"><h2>${baslik}</h2><button onclick="App._progAc()">Tümü →</button></div>${ic}</section>`;
    if(!g && !c.programYas) return kutu('Okul öncesi programı', `
      <p class="prog-not">Öneriler yaşa göre değişir. ${app._esc(c.name)} kaç aylık?</p>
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
        ${a ? `<button class="prog-etk" onclick="App._openActivity('${a.id}')"><span aria-hidden="true">${a.emoji}</span><span>${app._esc(a.title)}</span><span>${done.has(a.id) ? '✓' : a.dur + ' dk'}</span></button>` : ''}${this.oyunDugmesi(app, o.code, g ? undefined : c.programYas)}</div>`;
    }).join('');
    return kutu(g ? (unite ? `Okulda: ${unite.ad}` : `Bu hafta okulda · ${g}. sınıf`) : `Bu hafta · ${yasAd(c.programYas)}`,
      satir + (g && !unite ? `<p class="prog-not">Okulda işlenen temayı <button class="prog-baglanti" onclick="App._progAc()">buradan seçin</button>, öneriler ona uysun.</p>` : ''));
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
    return `<section class="prog-kutu"><h3>🎓 Okuldaki karşılığı</h3>
      ${bolum.map((b) => `<details${b.benim ? ' open' : ''}><summary>${b.ad}</summary><ul>${b.html}</ul></details>`).join('')}
      <p class="prog-not">Maarif Modeli programları (MEB, 2026). ${NOT}</p></section>`;
  }
}
