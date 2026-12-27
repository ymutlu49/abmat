/* ABMATO — “Yaşa göre” notu: “36–48 ay: … 48–60 ay: …” metnini satırlara ayırır, çocuğun satırını bulur.
   Metinler: js/data/activity-curriculum.js → uyarla */
const ET = /(^|[.!?”)]\s|,\s)((?:\d\d(?:–\d\d)? ay|Okul öncesi(?:nde)?|\d(?:–\d)?\. (?:ve \d\. )?sınıf(?:ın sonu)?|\d ve \d\. sınıf|\d(?:–\d)? yaş)(?: ve (?:\d\. sınıf|üstü))*):\s*/g;
const YAS = { '36-48':[36, '3'], '48-60':[48, '4'], '60-72':[60, '5'] };

/** Etiket bu çocuğa uyuyor mu? sinif: 'preschool' | 'grade_1'… ; yas: '36-48'… */
export function etiketUyar(et, sinif, yas){
  if(sinif !== 'preschool'){
    const g = +String(sinif).slice(-1), L = [...et.matchAll(/(\d)(?:–(\d))?(?=\.| ve \d\. sınıf)/g)];
    return /sınıf/.test(et) && L.some(([, a, b]) => b ? g >= +a && g <= +b : g === +a);
  }
  if(/Okul öncesi/.test(et)) return true;
  if(!YAS[yas]) return false;
  const [ay, y] = YAS[yas], m = /(\d\d)(?:–(\d\d))? ay/.exec(et), n = /(\d)(?:–(\d))? yaş/.exec(et);
  return m ? ay >= +m[1] && ay < (m[2] ? +m[2] : 99) : !!n && y >= n[1] && y <= (n[2] || n[1]);
}
/** [{ et, metin, benim }] — etiket yoksa et boş kalır. */
export function yasaGore(not, sinif, yas){
  const P = [...String(not || '').matchAll(ET)];
  if(!P.length) return not ? [{ et:'', metin:not, benim:false }] : [];
  const bas = (m) => m && m.index + m[1].length;
  const L = P.map((m, i) => ({ et:m[2], metin:not.slice(m.index + m[0].length, bas(P[i + 1])).trim().replace(/,$/, '') }));
  if(bas(P[0]) > 0) L.unshift({ et:'', metin:not.slice(0, bas(P[0])).trim() });
  return L.map((x) => ({ ...x, metin:x.metin.charAt(0).toLocaleUpperCase('tr') + x.metin.slice(1), benim:!!sinif && !!x.et && etiketUyar(x.et, sinif, yas) }));
}
/** Adımlar: “2. sınıf: …” ya da “3. ve 4. sınıfta …” diye başlayan yalnız o çocuğa görünür, etiketi düşer. Çocuk yoksa hepsi olduğu gibi. */
export function adimlar(steps, sinif, yas){
  if(!sinif) return steps;
  const buyut = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  return steps.map((s) => {
    const m = /^((?:\d\. ve )?\d\. sınıf)ta (.+)$/s.exec(s);
    if(m && !m[2].includes('sınıf')) return etiketUyar(m[1], sinif, yas) ? buyut(m[2]) : '';
    const L = yasaGore(s, sinif, yas);
    return L.some((x) => x.et) ? L.filter((x) => !x.et || x.benim).map((x) => x.metin).join(' ') : s;
  }).filter(Boolean);
}
