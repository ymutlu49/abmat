/* ABMATO — YolService: oyun kayıtlarından öğrenme haritası ve sıradaki adımlar.
   Kayıt: child.ciktiOyun[kod ya da kod@yaş] = { n:kaç kez, son:tarih, b:{harf:[soru, ilk denemede]}, s:[[ilk, soru], …son 3 oyun] }
          child.baslangic = { tarih, alan:{ sayi:{ kod, yas }, … } }
   Kurallar ABMATO’nundur; ölçme aracı değildir, yalnız öneri sırası kurar. */
import { oyunKur } from '../data/oyunlar.js';
import { oyunKomsu } from '../data/oyun-yollari.js';
import { getOutcomesByGrade, getOutcomesByAge, activitiesForOutcome, etkinlikHarfleri } from '../core/tymm.js';

const GRADE = { grade_1:1, grade_2:2, grade_3:3, grade_4:4 }, YAS = ['36-48', '48-60', '60-72'];
export const anahtar = (kod, yas) => yas ? `${kod}@${yas}` : kod;
const coz = (k) => { const [kod, yas] = k.split('@'); return { kod, yas }; };

/** Başlangıç oyununun dört alanı; basamaklar 0–2 okul öncesi yaşları, 3–6 sınıflar. */
export const ALAN = {
  sayi:{ ad:'Sayılar', oo:'MAB.1', okul:['1.1.2', '2.1.2', '3.1.2', '4.1.2'] },
  islem:{ ad:'İşlemler', oo:'MAB.6', okul:['1.2.2', '2.2.2', '3.2.1', '4.2.1'] },
  sekil:{ ad:'Şekiller', oo:'MAB.9', okul:['1.3.5', '2.3.3', '3.3.2', '4.3.2'] },
  oruntu:{ ad:'Örüntüler', oo:'MAB.4', okul:['1.1.6', '2.1.5', '3.1.7', '4.1.5'] },
};
export const BAS_SORU = 8;
const SORULUR = ['sec', 'cok', 'sayi', 'esle', 'sira', 'ayir'];
/** Okul öncesi oyunlarında yalnız alanın kendi soruları (aynı oyunda ay, saat, grafik soruları da var). */
const HARF = { sekil:['a', 'a', 'a'], oruntu:['ab', 'bc', 'bc'] };
const basamak = (alan, i) => i < 3 ? { kod:ALAN[alan].oo, yas:YAS[i] } : { kod:'MAT.' + ALAN[alan].okul[i - 3] };
const soru = (alan, i) => { const { kod, yas } = basamak(alan, i), H = i < 3 && HARF[alan]?.[i], L = oyunKur(kod, yas).filter((t) => SORULUR.includes(t.tip) && (!H || H.includes(t.harf))); return L[Math.floor(Math.random() * L.length)]; };
/** Bu alanda sorulabilir en yakın basamak (küçük yaşlarda bazı alanların ekranda sorusu yoktur). */
const yakin = (alan, i) => { for(const j of [i, i + 1, i - 1, i + 2]) if(j >= 0 && j < 7 && soru(alan, j)) return j; };

export class YolService {
  static seviye(c){ return GRADE[c?.ageGroup] ? GRADE[c.ageGroup] + 2 : Math.max(0, YAS.indexOf(c?.programYas || '48-60')); }
  static sinif(c){ return GRADE[c?.ageGroup] ? String(GRADE[c.ageGroup]) : (c?.programYas || '48-60'); }

  /* ── Başlangıç oyunu ────────────────────────────────────── */
  /** Bir önceki yılın sorusuyla başlar; doğruysa bir ileri, değilse bir geri gider. */
  static basla(c){
    const L = Object.keys(ALAN).map((alan) => ({ alan, i:yakin(alan, Math.max(0, this.seviye(c) - 1)) }));
    const o = { basla:true, toplam:BAS_SORU, adim:[], bekleyen:L, L:[], i:0, sonuc:[] };
    this.#ekle(o);
    return o;
  }
  static #ekle(o){
    const a = o.bekleyen.shift();
    o.adim.push(a); o.L.push(soru(a.alan, a.i)); Object.assign(o, { yas:undefined }, basamak(a.alan, a.i));
  }
  /** Sıradaki soruyu ekler; soru bitince alanların başlangıç konularını döndürür. */
  static ilerle(o){
    const a = o.adim.at(-1);
    a.ilk = o.sonuc.at(-1).ilk;
    if(o.adim.length <= 4) o.bekleyen.push({ alan:a.alan, i:yakin(a.alan, Math.min(6, Math.max(0, a.i + (a.ilk ? 1 : -1)))) });
    if(o.bekleyen.length){ this.#ekle(o); return null; }
    return Object.fromEntries(Object.keys(ALAN).map((alan) => {
      const [x, y] = o.adim.filter((z) => z.alan === alan);
      // Takıldığı en kolay basamak; takılmadıysa vardığı en ileri basamak
      const t = [x, y].filter((z) => !z.ilk).sort((p, q) => p.i - q.i)[0] || [x, y].sort((p, q) => q.i - p.i)[0];
      return [alan, basamak(alan, t.i)];
    }));
  }

  /* ── Durum ──────────────────────────────────────────────── */
  /** null: oynanmadı · 'rahat' · 'surer' · 'zor' */
  static durum(c, kod, yas){
    const d = c?.ciktiOyun?.[anahtar(kod, yas)];
    if(!d) return null;
    const S = d.s?.length ? d.s : [Object.values(d.b || {}).reduce((t, x) => [t[0] + x[1], t[1] + x[0]], [0, 0])];
    const L = S.filter((x) => x[1]).map((x) => x[0] / x[1]);
    if(!L.length) return 'surer';
    if(L.at(-1) < .5) return 'zor';
    return d.n > 1 && L.at(-1) >= .8 && (L.length < 2 || L.at(-2) >= .6) ? 'rahat' : 'surer';
  }
  static gun(tarih){ return Math.round((Date.now() - new Date(tarih + 'T12:00').getTime()) / 864e5); }
  static konular(sel){ return sel.includes('-') ? getOutcomesByAge(sel).map((o) => ({ kod:o.code, yas:sel })) : getOutcomesByGrade(+sel).map((o) => ({ kod:o.code })); }
  static oynadi(c){ return Object.keys(c?.ciktiOyun || {}).length > 0; }

  /* ── Sıradaki adımlar ───────────────────────────────────── */
  /** En çok n öneri: { tur, kod, yas, neden, etkinlik? }. Önce her türden birer tane, sonra kalanlar. */
  static oneriler(app, n = 3, gorunen = new Set()){
    const c = app._getChild(), K = c?.ciktiOyun || {}, tum = Object.keys(K).map((k) => ({ ...coz(k), d:K[k], hal:this.durum(c, ...Object.values(coz(k))) })).sort((a, b) => (b.d.son || '').localeCompare(a.d.son || ''));
    const done = new Set(c?.completedActivities || []), var_ = new Set(), tur = { zor:[], bas:[], ileri:[], tekrar:[] };
    const ekle = (t, kod, yas, neden, ek = {}) => { const k = anahtar(kod, yas); if(!var_.has(k)){ var_.add(k); tur[t].push({ tur:t, kod, yas, neden, ...ek }); } };
    for(const { kod, yas, d, hal } of tum) if(hal === 'zor'){
      const zorHarf = Object.keys(d.b || {}).filter((h) => d.b[h][1] < d.b[h][0]);
      const uyan = (id) => etkinlikHarfleri(id, kod, yas).filter((h) => zorHarf.includes(h)).length;
      const a = activitiesForOutcome(kod, yas).filter((x) => app._repo.byId(x.id) && !gorunen.has(x.id)).sort((x, y) => (done.has(x.id) - done.has(y.id)) || (uyan(y.id) - uyan(x.id)) || (y.ana - x.ana))[0];
      ekle('zor', kod, yas, 'Oyunda zorlayan konu. Önce elle, ekransız deneyin.', { etkinlik:a?.id });
    }
    for(const { kod, yas } of Object.values(c?.baslangic?.alan || {})) if(!K[anahtar(kod, yas)]) ekle('bas', kod, yas, 'Başlangıç oyununa göre iyi bir ilk konu.');
    for(const { kod, yas, d, hal } of tum) if(hal === 'rahat'){
      const s = oyunKomsu(kod, yas).sonra, g = this.gun(d.son);
      if(g >= 10) ekle('tekrar', kod, yas, `${g} gündür oynamadınız. Kısa bir tekrar unutmayı azaltır.`);
      // En çok bir sınıf ilerisi önerilir
      if(s && !K[anahtar(s.kod, s.yas)] && (s.yas || +s.kod[4] + 2 <= this.seviye(c) + 1)) ekle('ileri', s.kod, s.yas, 'Bir önceki konu rahat geliyor. Bir adım ilerisi.');
    }
    const T = Object.values(tur), L = T.map((x) => x.shift()).filter(Boolean);
    return [...L, ...T.flat()].slice(0, n);
  }
}
