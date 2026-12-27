/* ABMATO — Etkinlik süzgeçleri: malzeme düzeyi, süre, arama ve kardeşlerle ortak etkinlikler.
   Uygulama (App.js) ve site (generate-content.mjs) aynı kuralları kullanır. */
const ISTEGE = /opsiyonel|varsa|isterseniz/i;
const YOK = /^(malzeme gerekmez|yalnız eller|sadece eller|hiçbir şey|açık alan|kapı$|merdiven)/i;
const KAGIT = /kâğıttan kesilebilir|^karton veya kâğıt|^telefon \(fotoğraf\) veya defter|^(\d+([–-]\d+)? )?(küçük )?(kâğıt|kalem|defter|boya kalemi|renkli kalem|kareli (ya da noktalı )?kâğıt|beyaz kâğıt|büyük kâğıt|uzun kâğıt)( (şerit|parçaları|kalem|veya|ya da|\(|\+|,).*|ler|$)/i;

/** 0: malzeme gerekmez · 1: kâğıt kalem yeter · 2: evden eşya ister. Tanınmayan malzeme hep 2 sayılır. */
export const malzemeDuzeyi = (a) => a.materials.filter((m) => !ISTEGE.test(m) && !YOK.test(m))
  .reduce((n, m) => Math.max(n, KAGIT.test(m) ? 1 : 2), 0);

/** Arama için sadeleştirme: “kagit” yazan “kâğıt”ı da bulur. */
export const sade = (s) => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, (h) => 'cgiosuaiu'['çğıöşüâîû'.indexOf(h)]);
export const aramaMetni = (a) => sade([a.title, a.desc, ...(a.tags || []), ...(a.materials || [])].join(' '));

/** Yazılan her sözcük etkinlikte geçmeli; sıra önemsiz. */
export const ararBulur = (a, soz) => { const m = aramaMetni(a); return sade(soz).split(/\s+/).every((x) => m.includes(x)); };

/** f: { sure, malzeme, kardes } — kardes ikinci çocuğun yaş grubudur. */
export const suzer = (a, { sure, malzeme, kardes } = {}) =>
  (!sure || a.dur <= sure) && (malzeme == null || malzemeDuzeyi(a) <= malzeme) && (!kardes || a.ageGroups.includes(kardes));
/** Gerekenler tek cümle gibi okunsun: “Karton, makas, kalem” */
export const malzemeYaz = (L) => L.map((m, i) => i && /^[A-ZÇĞİÖŞÜ](?=[a-zçğıöşü])/.test(m) ? m[0].toLocaleLowerCase('tr-TR') + m.slice(1) : m).join(', ');
