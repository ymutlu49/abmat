/* ABMATO — ekrandaki metni sesli okunacak metne çevirir (oyunlar, etkinlikler, Bugün). */
/* Emojiler sesli okumada silinir; anlam taşıyorsa adı okunur. */
const EMOJI = { '🔴':'kırmızı', '🔵':'mavi', '🟡':'sarı', '🟢':'yeşil', '🍎':'elma', '🍌':'muz', '🍓':'çilek', '🍐':'armut', '🍇':'üzüm', '🐱':'kedi', '🐶':'köpek', '⭐':'yıldız', '🌙':'ay', '🐰':'tavşan', '🐢':'kaplumbağa', '🦊':'tilki', '🐸':'kurbağa', '🐻':'ayı', '🐥':'civciv', '🟥':'kırmızı kare', '🟦':'mavi kare', '🌸':'çiçek', '🐟':'balık', '🎵':'nota', '⛅':'bulut', '❤️':'kalp' };
const EMOJI_RE = new RegExp(Object.keys(EMOJI).join('|'), 'gu');
/** HTML soruyu sesli okunacak metne çevirir. */
export const sese = (h) => String(h)
  // Sözcüğe bitişik “?” sorudur (“<b>neresinde</b>?”), tek başına duran “?” boş yerdir
  .replace(/([\p{L}\d”’)%]|<\/svg>)((?:<\/\w+>)*)\?/gu, '$1$2\u0001')
  .replace(/(<b class="og-dizim[^>]*>)((?:(?:\d{1,2}|▢) )+(?:\d{1,2}|▢))(?=<\/b>)/g, (_, b, L) => b + L.split(' ').join(', '))
  .replace(/<svg class="og og-serit"[^>]*?aria-label="([^"]*)".*?<\/svg>/gs, ' $1. ')
  .replace(/<svg.*?<\/svg>/gs, ' ').replace(/<table.*?<\/table>/gs, ' ')
  .replace(/<span class="og-nes">[^<]*/g, ' ').replace(/<div class="og-(?:emoji|tabak|dizi)".*?<\/div>/gs, ' ').replace(/<span class="og-satir">.*?<\/span>/gs, ' ')
  .replace(/<span class="og-kesir"><b>(.*?)<\/b><b>(.*?)<\/b><\/span>/g, ' $1 bölü $2 ')
  .replace(/([?!:.,\u0001])((?:<\/\w+>)*)\s*<br>/g, '$1$2 ').replace(/<br>/g, '. ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, ' küçüktür ').replace(/&gt;/g, ' büyüktür ')
  .replace(/(\d)\s(?=\d{3}(?!\d))/g, '$1')
  .replace(/\s*→\s*/g, ', ').replace(/([+×÷−])(?=\d)/g, (_, i) => ` ${{ '+':'artı', '×':'çarpı', '÷':'bölü', '−':'eksi' }[i]} `) // “3 → ×2 → +5”
  .replace(/\s[−-]\s/g, ' eksi ').replace(/\s\+\s/g, ' artı ').replace(/\s×\s/g, ' çarpı ').replace(/\s÷\s/g, ' bölü ').replace(/\s=\s/g, ' eşittir ')
  .replace(/▢|(^|[\s,.])\?/g, '$1 boşluk ').replace(/…/g, ' ')
  // Ardından büyük harfle adı yazılmışsa ("🍎 Elma") emoji okunmaz
  .replace(EMOJI_RE, (e, i, s) => /^\uFE0F?\s*\p{Lu}/u.test(s.slice(i + e.length)) ? '' : ` ${EMOJI[e]} `)
  .replace(/\u0001/g, '?').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
/** Kart ve adım metni: “5 dk · Kolay” → “5 dakika, Kolay” */
export const seseKart = (h) => sese(String(h).replace(/yaklaşık ≈|≈/g, 'yaklaşık').replace(/→/g, ',')).replace(/\s*·\s*/g, ', ').replace(/(\d)\s*dk\b/g, '$1 dakika').replace(/(\d)[–-](\d)/g, '$1 ile $2').replace(/[“”*]/g, '').replace(/−(?=\d)/g, 'eksi ').replace(/(\d) ?[×x] ?(\d)/g, '$1 çarpı $2').replace(/×/g, 'çarpı ').replace(/\(\+, −, çarpı , ÷\)/, '');
