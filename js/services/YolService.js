/* ABMATO — YolService: oyun kayıtlarından öğrenme haritası ve sıradaki adımlar.
   Kayıt: child.ciktiOyun[kod ya da kod@yaş] = { n:kaç kez, son:tarih, b:{harf:[soru, ilk denemede]}, s:[[ilk, soru, gün], …son 5 oyun], t:tekrar basamağı }
          child.baslangic = { tarih, alan:{ sayi:{ kod, yas }, … } }
   Kurallar ABMATO’nundur; ölçme aracı değildir, yalnız öneri sırası kurar. */
import { OYUN, oyunKur } from '../data/oyunlar.js';
import { kar } from '../data/oyun-cekirdek.js';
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
/** Tekrar aralıkları (gün): başarılı her tekrarda bir sonrakine geçilir. */
const ARALIK = [2, 3, 7, 21, 60];
const KARISIK_KONU = 3, KARISIK_SORU = 6;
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

  /* ── Karışık tekrar ─────────────────────────────────────── */
  /** Zamanı gelen üç konudan ikişer soru, karışık sırada. */
  static karisik(konular){
    const L = konular.flatMap(({ kod, yas }) => { const T = kar(oyunKur(kod, yas).filter((t) => SORULUR.includes(t.tip))), gor = new Set();
      return T.filter((t) => !gor.has(t.harf) && gor.add(t.harf)).concat(T).filter((t, i, A) => A.indexOf(t) === i).slice(0, KARISIK_SORU / konular.length).map((t) => ({ ...t, kod, yas })); });
    const S = []; // aynı konu art arda gelmesin
    for(let i = 0; i < 2; i++) S.push(...L.filter((_, j) => j % 2 === i));
    return { karisik:true, L:S, i:0, sonuc:[], kod:S[0].kod, yas:S[0].yas };
  }

  /* ── Durum ────────────────────────────────────────────────
     Bir oyunda 4–8 soru var; tek oyun tesadüfe çok açık. Bu yüzden:
     zor   → son iki oyunda en az 8 puanlı soru, birlikte de sonuncuda da yarıdan azı ilk denemede
     rahat → en az iki ayrı gün, son üç oyunda en az 10 soru, birlikte de sonuncuda da en az %80
     Eşiklerin yönü araştırmaya dayanır, tam sayıları ABMATO’nundur (docs/gelistirme-istemi.md). */
  /** null: oynanmadı · 'rahat' · 'surer' · 'zor' */
  static durum(c, kod, yas){
    const d = c?.ciktiOyun?.[anahtar(kod, yas)];
    if(!d) return null;
    const topla = (L) => L.reduce((t, x) => [t[0] + x[0], t[1] + x[1]], [0, 0]), oran = ([a, b]) => b ? a / b : 0;
    const S = (d.s || []).filter((x) => x[1]);
    if(!S.length){ // eski kayıt: yalnız toplamlar var
      const T = Object.values(d.b || {}).reduce((t, x) => [t[0] + x[1], t[1] + x[0]], [0, 0]);
      return d.n < 2 ? 'surer' : T[1] >= 10 && oran(T) >= .8 ? 'rahat' : T[1] >= 8 && oran(T) < .5 ? 'zor' : 'surer';
    }
    const son = oran(S.at(-1)), iki = topla(S.slice(-2)), uc = topla(S.slice(-3));
    if(S.length > 1 && iki[1] >= 8 && oran(iki) < .5 && son < .5) return 'zor';
    return new Set(S.map((x) => x[2] || d.son)).size > 1 && uc[1] >= 10 && oran(uc) >= .8 && son >= .8 ? 'rahat' : 'surer';
  }

  /* ── Kayıt ve tekrar aralığı ────────────────────────────── */
  /** Bir oyunun sonucunu konunun kaydına işler. sonuc: [{ harf, ilk, atla, tahminli }] */
  static isle(c, kod, yas, sonuc, bugun = new Date().toISOString().slice(0, 10)){
    const K = (c.ciktiOyun ||= {}), k = anahtar(kod, yas), d = K[k] || { n:0, b:{} };
    const y = sonuc.filter((x) => !x.atla), p = y.filter((x) => !x.tahminli); // iki seçenekli sorular duruma katılmaz
    const ara = d.son ? this.gun(d.son, bugun) : null;
    d.n++;
    for(const s of y){ const b = d.b[s.harf] || [0, 0]; d.b[s.harf] = [b[0] + 1, b[1] + (s.ilk ? 1 : 0)]; }
    if(p.length){
      const ilk = p.filter((x) => x.ilk).length, o = ilk / p.length, t = d.t || 0;
      d.s = [...(d.s || []), [ilk, p.length, bugun]].slice(-5);
      // Basamak yalnız aralık dolunca yükselir; aynı gün art arda oynamak saymaz
      if(p.length >= 3) d.t = o < .6 ? Math.max(0, t - 1) : o >= .8 && (ara === null || ara >= Math.ceil(ARALIK[t] * .6)) ? Math.min(ARALIK.length - 1, t + 1) : t;
    }
    d.son = bugun;
    K[k] = d;
  }
  /** Konunun tekrar zamanı geldi mi? Gelmediyse 0, geldiyse kaç kat geciktiği. */
  static gecikme(d){ const g = this.gun(d.son), a = this.takildi(d) ? 1 : ARALIK[d.t || 0]; return g >= a ? g / a : 0; }
  /** Son oyunda soruların yarısından azı ilk denemede mi oldu? Tek oyun “zor” demeye yetmez ama ertesi gün yeniden sorulur. */
  static takildi(d){ const s = d.s?.at(-1); return !!s && s[1] >= 3 && s[0] / s[1] < .5; }
  static gun(tarih, bugun = new Date().toISOString().slice(0, 10)){ return Math.round((Date.parse(bugun) - Date.parse(tarih)) / 864e5); }
  static konular(sel){ return sel.includes('-') ? getOutcomesByAge(sel).map((o) => ({ kod:o.code, yas:sel })) : getOutcomesByGrade(+sel).map((o) => ({ kod:o.code })); }
  /* Kurulumdan önce (ör. öğretmenin gönderdiği bağlantıyla) oynanan oyun: aynı gün kurulum yapılırsa çocuğun kaydına geçer. */
  static misafir(app, { kod, yas, sonuc }){ const gun = new Date().toISOString().slice(0, 10); app._storage.set('misafir', [...(app._storage.get('misafir') || []).filter((x) => x.gun === gun), { gun, kod, yas, sonuc }].slice(-6)); }
  static misafirAl(app){
    const gun = new Date().toISOString().slice(0, 10), L = (app._storage.get('misafir') || []).filter((x) => x.gun === gun && OYUN[x.kod]), c = app._getChild(); app._storage.remove('misafir');
    if(!c || !L.length) return;
    for(const x of L) this.isle(c, x.kod, x.yas, x.sonuc);
    app._storage.set('parent', app._parent); app._bugunIsle('oyun', { tur:'yeni', kod:L.at(-1).kod, yas:L.at(-1).yas });
  }
  /** Hikâye Problemleri ve “Beş soruyla çalış”: [{ tur, kod, n, t }], en yenisi önce */
  static ekOyun(c){
    const P = {}; for(const g in c?.problem || {}) for(const [k, d] of Object.entries(c.problem[g])){ const x = P[k] ||= { tur:'problem', kod:k, n:0, t:'' }; x.n += d.n || 0; if((d.t || '') > x.t) x.t = d.t; }
    return [...Object.values(P), ...Object.entries(c?.calis || {}).map(([kod, d]) => ({ tur:'yanlis', kod, ...d }))].filter((x) => x.n).sort((a, b) => (b.t || '').localeCompare(a.t || ''));
  }
  /** Bitirilen oyun sayısı (konu başına kaç kez oynandıysa toplamı) */
  static oyunSay(c){ return Object.values(c?.ciktiOyun || {}).concat(this.ekOyun(c)).reduce((t, d) => t + (d.n || 0), 0); }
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
    const gec = tum.filter((x) => x.hal !== 'zor' && this.gecikme(x.d)).sort((x, y) => this.gecikme(y.d) - this.gecikme(x.d));
    if(this.seviye(c) >= 4 && gec.length >= KARISIK_KONU){
      tur.tekrar.push({ tur:'karisik', neden:'Birkaç günden beri oynamadığınız konulardan karışık sorular.', konular:gec.slice(0, KARISIK_KONU).map(({ kod, yas }) => ({ kod, yas })) });
      gec.slice(0, KARISIK_KONU).forEach((x) => var_.add(anahtar(x.kod, x.yas)));
    }
    for(const { kod, yas, d, hal } of gec) ekle('tekrar', kod, yas, `${this.gun(d.son) === 1 ? 'Dün' : this.gun(d.son) + ' gün önce'} oynadınız. ${this.takildi(d) ? 'Biraz zorlamıştı; bir tur daha iyi gelir.' : hal === 'rahat' ? 'Kısa bir tekrar unutmayı azaltır.' : 'Bir tur daha iyi gelir.'}`);
    for(const { kod, yas, hal } of tum) if(hal === 'rahat'){
      const s = oyunKomsu(kod, yas).sonra;
      // En çok bir sınıf ilerisi önerilir
      if(s && !K[anahtar(s.kod, s.yas)] && (s.yas || +s.kod[4] + 2 <= this.seviye(c) + 1)) ekle('ileri', s.kod, s.yas, 'Bir önceki konu rahat geliyor. Bir adım ilerisi.');
    }
    const T = Object.values(tur), L = T.map((x) => x.shift()).filter(Boolean);
    return [...L, ...T.flat()].slice(0, n);
  }
}
