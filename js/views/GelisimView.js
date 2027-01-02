/* ABMATO — GelisimView: Gelişim ekranı.
   Üç soruya yanıt verir: şimdi ne yapalım, neyi rahat yapıyor, neyde zorlandı?
   Konunun durumu YolService.durum’dan, etkinliğinki velinin “nasıldı?” yanıtından gelir; geçmiş kapalı bölümlerde durur. */
import { acilir, izgara, kutu, simge } from '../core/sade.js';
import { KONU_ADI } from '../data/konu-adi.js';
import { OYUN } from '../data/oyunlar.js';
import { obekBilgi } from '../data/problem.js';
import { YolService } from '../services/YolService.js';
import { BasamakView } from './BasamakView.js';
import { ProgramView } from './ProgramView.js';
import { HAL } from './YolView.js';

const EN_COK = 2; // öbek başına satır; kalanı haritada
const NASIL = { easy:'😊 Kolay', ok:'👍 Tam yerinde', hard:'😅 Zor' };
const konuAc = (kod, yas) => `App._yolKonu('${kod}'${yas ? `,'${yas}'` : ''})`;
const gunce = (t) => { const g = t ? YolService.gun(t) : -1; return !t ? '' : g <= 0 ? 'bugün' : g === 1 ? 'dün' : g + ' gün önce'; };

export class GelisimView {
  static #konular(c){
    return Object.entries(c.ciktiOyun || {}).filter(([k, d]) => OYUN[k.split('@')[0]] && d.son).sort((a, b) => b[1].son.localeCompare(a[1].son))
      .map(([k, d]) => { const [kod, yas] = k.split('@'); return { kod, yas, d, hal:YolService.durum(c, kod, yas) }; });
  }

  /** Velinin zor ya da kolay bulduğu, çocuğun yaşına uyan etkinlikler; en yenisi önce */
  static #etkinlik(app, c, k){
    const uygun = new Set(app._repo.byAgeGroup(c.ageGroup).map((a) => a.id));
    return Object.entries(app._adaptEng.getFeedback()).filter(([id, f]) => f.difficulty === k && uygun.has(id)).sort(([, a], [, b]) => String(b.date).localeCompare(String(a.date))).map(([id]) => app._repo.byId(id));
  }

  static #obek(app, c, konular, hal, etk = [], ek = ''){
    const L = [...konular.filter((x) => x.hal === hal).map((x) => [konuAc(x.kod, x.yas), KONU_ADI[x.kod] || OYUN[x.kod].ad, '']), ...etk.map((a) => [`App._openActivity('${a.id}')`, app._esc(a.title), ek])].slice(0, EN_COK);
    return L.length ? `<section class="gel-obek" data-hal="${hal}"><h3><i class="yol-im ${hal}" aria-hidden="true">${HAL[hal][0]}</i>${HAL[hal][1]}</h3>${L.map(([is, ad, alt]) => `<button onclick="${is}"><span>${ad}${alt ? `<small>${alt}</small>` : ''}</span></button>`).join('')}</section>` : '';
  }

  /** Tek öneri: zorlayan konu varsa önce o. Zor gelen etkinlik aynı gün değil, dinlenince (AdaptiveEngine.yeniden) önerilir. */
  static #simdi(app, zorEtk){
    const c = app._getChild(), L = YolService.oneriler(app, 3), x = L.find((o) => o.tur === 'zor') || (zorEtk ? null : L[0]);
    const a = x ? x.etkinlik && app._repo.byId(x.etkinlik) : zorEtk;
    if(!a && !x){ // yeni aile: önce başlangıç oyunu, sonra denenmemiş bir etkinlik
      if(!c.baslangic && !YolService.oynadi(c)) return this.#kart('🧭', 'Nereden başlayalım?', 'Oyun · 5 dk', 'App._baslangic()');
      const done = new Set(c.completedActivities || []), yeni = app._recEngine.recommend(app._parent, c, 9, app._adaptEng, (a) => ProgramView.yakinlik(c, a), ProgramView.yasindan(c, app._repo.byAgeGroup(c.ageGroup))).find((a) => !done.has(a.id)); return yeni ? this.#kart(yeni.emoji, app._esc(yeni.title), `Evde · ${yeni.dur} dk`, `App._openActivity('${yeni.id}')`) : '';
    }
    const [ikon, ad, alt, is] = a ? [a.emoji, app._esc(a.title), `Evde · ${a.dur} dk`, `App._openActivity('${a.id}')`]
      : x.tur === 'karisik' ? ['🔀', 'Karışık tekrar', 'Oyun', 'App._karisik()'] : [OYUN[x.kod].ikon, OYUN[x.kod].ad, 'Oyun', `App._okulOyunu('${x.kod}'${x.yas ? `,'${x.yas}'` : ''})`];
    return this.#kart(ikon, ad, alt, is);
  }
  static #kart(ikon, ad, alt, is){ return `<section class="gel-simdi"><h3>Şimdi ne yapalım?</h3><button class="satir" onclick="${is}">${simge(ikon)}<span><strong>${ad}</strong><small>${alt}</small></span></button></section>`; }

  static #oyunlar(c, konular){
    const satir = (t, ikon, ad, n, is, tur) => ({ t:t || '', h:kutu(ikon, ad, is, [tur, n > 1 && n + ' kez', gunce(t)].filter(Boolean).join(' · ')) });
    return [...konular.map((x) => satir(x.d.son, OYUN[x.kod].ikon, OYUN[x.kod].ad, x.d.n, konuAc(x.kod, x.yas))),
      ...(c.baslangic ? [satir(c.baslangic.tarih, '🧭', 'Nereden başlayalım?', 1, 'App._yolAc()')] : []),
      ...YolService.ekOyun(c).map((x) => x.tur === 'problem' ? satir(x.t, obekBilgi(x.kod).ikon, 'Hikâye Problemleri', x.n, "App.show('problem')", obekBilgi(x.kod).ad) : satir(x.t, '🔍', 'Beş soruyla çalış', x.n, "App._rehberAc('yanlis')"))]
      .sort((a, b) => b.t.localeCompare(a.t)).slice(0, 6).map((x) => x.h);
  }

  static #dagilim(app, done){
    const say = {}; for(const id of done){ const k = app._repo.byId(id).category; say[k] = (say[k] || 0) + 1; }
    const enCok = Math.max(5, ...Object.values(say)); // tek etkinlik dolu çubuk görünmesin
    return Object.keys(app._CatLabels).filter((k) => say[k]).sort((a, b) => say[b] - say[a]).map((k) => `<div class="konu"><span>${app._CatEmoji[k]} ${app._CatLabels[k]}</span><b>${say[k]}</b><i style="width:${Math.round(say[k] / enCok * 100)}%"></i></div>`).join('');
  }

  static render(app){
    const c = app._getChild(), el = document.getElementById('prog-body'); if(!c || !el) return;
    const done = (c.completedActivities || []).filter((id) => app._repo.byId(id)), konular = this.#konular(c), oyunlar = this.#oyunlar(c, konular), F = app._adaptEng.getFeedback(), anx = app._anxInfo();
    const zor = this.#etkinlik(app, c, 'hard'), var_ = done.length || oyunlar.length;
    const rahat = var_ ? this.#obek(app, c, konular, 'rahat', this.#etkinlik(app, c, 'easy'), 'Kolay dediniz') : '', zorlu = var_ ? this.#obek(app, c, konular, 'zor', zor, 'Zor dediniz') : '', surer = this.#obek(app, c, konular, 'surer');
    const simdi = var_ ? this.#simdi(app, app._repo.byId(app._adaptEng.yeniden().find((id) => zor.some((a) => a.id === id)))) : '';
    el.innerHTML = `
      <div class="baslik-satir"><h2>${var_ ? `${c.name && c.name !== 'Çocuğum' ? `${app._esc(c.name)} ile` : 'Birlikte'}: ${app._yapilan(c)}` : 'İlk etkinliğiniz sizi bekliyor'}</h2>${konular.length ? '<button class="baglanti" onclick="App._yolAc()">Harita →</button>' : ''}</div>
      ${var_ ? `<div class="gel-ozet">${simdi}${rahat}${zorlu}${surer}</div>` : `<button class="btn btn-primary gel-ilk" onclick="App.show('activities')">Etkinlik seç</button>`}
      ${app._renderWeeklyRhythmCard(app._streakSvc.getWeeklyProgress())}
      ${izgara([...(konular.length ? [] : [kutu('🧭', 'Öğrenme haritası', 'App._yolAc()')]), kutu('🪜', 'Hangi basamakta?', 'App._basamakAc()'), kutu(anx.assessed ? anx.emoji : '📝', 'Matematikle aranız', 'App._openAnxAssessment()', anx.assessed ? anx.label : '8 soru · 2 dk')], konular.length ? 'gelisim iki' : 'gelisim')}
      ${BasamakView.gelisim(app)}
      ${oyunlar.length ? acilir('🎲', 'Son oyunlar', izgara(oyunlar), { oz:' data-gecmis="oyun"' }) : ''}
      ${done.length ? acilir('🏡', 'Son etkinlikler', izgara(done.slice().reverse().slice(0, 6).map((id) => { const e = app._repo.byId(id); return kutu(e.emoji, e.title, `App._openActivity('${id}')`, [NASIL[F[id]?.difficulty], app._getNote(id) && '📝 not'].filter(Boolean).join(' · ')); })), { acik:!konular.length, oz:' data-gecmis="etkinlik"' })
        + acilir('📊', 'Konulara göre', this.#dagilim(app, done)) : ''}`;
  }
}
