/* ABMATO — “Bunu sorun”
   Ebeveyn etkinliğin tamamını okumasa da tek soruyla başlayabilsin. Her etkinliğin bir sorusu vardır:
   günün anı etkinliklerinde `sor` alanı; öbürlerinde adımlardaki tırnaklı sorulardan biri.
   Sayı: adımlardaki kaçıncı soru (yazılmamışsa 0). Metin: adımdaki soru tek başına anlaşılmıyorsa. */
const SOR = {
  a04:'20 liramız var. Bunları alırsak kaç lira kalır?', a06:1, a08:1, a11:'Bu iki parçadan hangi şekli yapabilirsin?', a15:'Kaç kez alkışladım? Sen de aynısını yapar mısın?',
  s01:'Benim yapımla seninki aynı mı? Nereden anladın?', s04:'Hangisi sağ elin? Nasıl hatırlıyorsun?', s05:'Bu parçanın kaç kenarı var?',
  k02:'Sence bu kaç dakikada pişer?', k09:1, k10:2, k12:'1/2, 1/3 ve 1/4: Hangisi en büyük? Neden?', k14:'1 litre sudan kaç bardak çıkar?', k15:1, m03:'50 liramızı aştık. Neyi çıkarabiliriz?', t01:1,
  g01:'Kim kaç puan önde?', g02:'Bu kartta kaç nokta var? Rakamı hangisi?', g04:'İki zarın toplamı kaç, farkı kaç?', g05:'Hangi toplam daha sık gelir: 7 mi, 12 mi? Neden?', g10:'Bu dört sayıyla 24’ü nasıl bulurum?',
  f01:'Kaç parmak gördün? Nasıl anladın?', f05:'Bir tek, bir çift sayıyı toplarsak sonuç tek mi olur, çift mi?', n02:'Dünden bugüne ne kadar uzadı?',
  o05:'İki taraf eşit mi? Nereden biliyorsun?', o08:'2, 5, 8, 11… Sıradaki sayı ne? Nasıl buldun?', o10:'Bu kutunun kaç yüzü, kaç köşesi var?', o11:'Bu duvar kaç karış? Senin sayın neden benimkinden farklı?', o12:'Hangi tam saatte iki kol üst üste gelir?', o13:'Açınca iki taraf aynı mı olacak?', o14:2,
  o15:'25 × 16’yı kafadan nasıl yaparız?', o16:'Bu kaplardan hangisi en çok su alır?', o17:'Bu iki ölçü neden eşit?', o18:'Bardağa varmam için kaç adım, hangi yöne?',
  p04:'Saat 9.30 olsa yelkovan nerede durur?', p07:'5 + 2 = 3 + 4. Bu doğru mu? Neden?', p08:1, p09:'Bu sandığın çevresi kaç, alanı kaç?', p12:'Yarın kar yağar mı: kesin mi, belki mi, imkânsız mı?',
  q01:1, q02:'Sırada hangisi var? Nereden bildin?', q03:'Bunlar tıpatıp aynı mı, yoksa benziyor mu?', q04:'Masa kaç karış? Senin sayın neden benimkinden farklı?', q05:'İki tek sayıyı toplarsak sonuç tek mi olur, çift mi?', r04:1, r07:'Burada sayı olan hangisi?', r08:1,
  u02:1, u08:'İki yol da aynı cevaba vardı. Hangisi daha kısa?', u09:'25 kurabiyeyi 5 kişiye paylaştırsak herkese kaç düşer?', u10:1, u12:'40, dörder artan dizimizde olur mu? Nereden bildin?', u14:2, u20:1, u21:1, u23:'Bu köşe kâğıdın köşesinden küçük mü, büyük mü?', u25:1, u28:1, u30:'Araba geçemedi. Şimdi ne değiştirelim?', u32:1,
  v02:'Bu makarnalardan onarlı kaç öbek çıkar?', v03:1, v04:1, v10:'Beşer sayarken 85 gelir mi? 72 gelir mi? Neden?', v14:'Masa sende kaç karış, bende kaç? Neden farklı?', v18:'Bu karolar 20’den çok mu, 50’den az mı?', v21:'Tuttuğun sayıya sırayla ne yaptık?', v22:'Eline gelen şeyin köşesi var mı, yuvarlanır mı?', v24:1, v27:1, v29:2, v30:1, v31:1, v34:'Bu kare kaç yoldan ikiye katlanır?', v36:'Bu kaç çeyrek? Başka nasıl söyleriz?', v37:1, v40:1, v41:'Daha kalın bir dilimle ölçsek aynı sayı çıkar mı?', v46:'Bu yuvarlak mı, köşeli mi?', v49:1, v52:1, v53:1,
  w01:1, w06:1, w07:1, w08:'Hikâyede hiç sayı yok. Ne sorulabilir?',
  s06:'Bu kutu her yandan aynı mı görünüyor?',
  k07:'Üçünü yedik. Şimdi kaç kaldı?',
  p03:'Cevabı 24 olan bir problem kurar mısın?',
  p14:'Kitaplarımız kaç tane?',
  r05:'Bu ne zaman oluyor: sabah mı, öğle mi, akşam mı?',
  k11:0,
  k01:0,
  o04:'45 için kaç onluk bardak, kaç tek fasulye gerekir?',
  p10:0,
  p13:'10 lirayı kaç farklı yoldan oluşturabiliriz?',
  q07:'Kasada 1000 lira verseydik para üstü ne olurdu?',
  q13:'Kalemlerin arasını nasıl daha dar, nasıl daha geniş yaparız?',
  u15:0,
};
/** Etkinliğin tek sorusu; `sinif` verilirse o sınıfın sayılarıyla. */
export function sorulacak(a, sinif){
  if(a.sorSinif?.[sinif]) return a.sorSinif[sinif]; // büyük sınıfa küçük sayı sorulmasın
  if(a.sor) return a.sor;
  const s = SOR[a.id]; if(typeof s === 'string') return s;
  const q = [...a.steps.join('\n').matchAll(/“([^”]*\?)/g)][s || 0]?.[1] || '';
  return q && q[0].toLocaleUpperCase('tr') + q.slice(1);
}
/** Soruyu sorduktan sonra: çocuk ne derse ebeveyn ne desin? [durum, söz, not] */
export const yanitRehberi = (okulOncesi) => okulOncesi ? [
  ['Doğru söylerse:', 'Nereden anladın?', 'Eliyle göstermesi de yeter.'],
  ['Başka bir şey söylerse:', 'Göster bakalım.', 'Düzeltmeyin; bir kez de birlikte deneyin.'],
  ['Susarsa:', 'Ben başlayayım, sen sürdür.', 'Önce üç saniye bekleyin.'],
] : [
  ['Doğru söylerse:', 'Nasıl buldun? Başka yolu var mı?', 'Yanıttan çok yolu konuşun.'],
  ['Yanlış söylerse:', 'Bana gösterir misin?', 'Anlatırken yanlışını kendisi görebilir.'],
  ['“Bilmiyorum” derse:', 'Bildiğin neresi?', 'Oradan başlayın. Önce üç saniye bekleyin.'],
];
export const sorKodlari = Object.keys(SOR);
