/* ABMATO — İşlemler satır ortasında bölünmesin. “5 + 3 = 6 + 2” ya tek parça durur ya da yalnız “=” önünden kırılır.
   Uygulama ekranları ve site sayfaları aynı işlevi kullanır; yalnız etiketler arasındaki yazıya dokunur. */
const ATLA = /(<(script|style|svg|textarea|title|select)\b[\s\S]*?<\/\2>|<[^>]*>)/i;
const ISLEM = /(?<![\d\u00A0/,.])(?:(?:\d[\d\u00A0]*(?:[/,]\d+)?|▢|\?) [+−×÷=] )+(?:\d[\d\u00A0]*(?:[/,]\d+)?|▢|\?)/g;
const parca = (s) => s.length > 18 ? s : `<span class="isl">${s}</span>`;
const bagla = (s) => s.length <= 14 || !s.includes(' = ') ? parca(s) : `<span>${s.split(' = ').map((x, i) => parca((i ? '= ' : '') + x)).join(' ')}</span>`;
export function islemBag(html){
  let d = '', kalan = String(html);
  for(let m; (m = ATLA.exec(kalan)); kalan = kalan.slice(m.index + m[0].length)) d += kalan.slice(0, m.index).replace(ISLEM, bagla) + m[0];
  return d + kalan.replace(ISLEM, bagla);
}
