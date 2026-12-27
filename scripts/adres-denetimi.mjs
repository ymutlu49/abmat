/* Yayımlanmış bir adres bir daha kaybolmasın: basılan karekod, öğretmenin gönderdiği bağlantı ve kaydedilen sayfa hep açılmalı.
   docs/adresler.txt yayımlanmış sayfaların ve dosyaların listesidir. Listedeki bir adres dist/ içinde yoksa ve _redirects onu
   başka bir sayfaya götürmüyorsa derleme durur. Öğrenme çıktılarının bölümleri (/maarif-modeli/2-sinif#MAT.2.1.4) de listededir:
   OkuSay öyküleri ve öğretmen iletileri oraya bağlanır. Yeni adresleri listeye eklemek için derlemeden sonra: node scripts/adres-denetimi.mjs yaz */
import { appendFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..'), LISTE = join(KOK, 'docs/adresler.txt'), OKUMA = '/ogretmenler/okuma';
const satir = (f) => readFileSync(f, 'utf8').split('\n').map((x) => x.trim()).filter((x) => x && x[0] !== '#');

/** dist/ içindeki sayfa ve dosyaların sitedeki adresleri (uygulamanın iç dosyaları ve sürümlü varlıklar dışında). */
export function adresler(D, alt = ''){
  return readdirSync(join(D, alt), { withFileTypes:true }).flatMap((d) => {
    const y = `${alt}/${d.name}`;
    if(d.isDirectory()) return y === '/assets' ? [] : y === '/app' ? ['/app/'] : adresler(D, y);
    if(!/\.html$/.test(y)) return /\.(pdf|json|txt|xml)$/.test(y) ? [y] : [];
    const s = y.replace(/\.html$/, '').replace(/\/index$/, '/');
    return [s, ...(alt === '/maarif-modeli' ? [...readFileSync(join(D, y), 'utf8').matchAll(/ id="(MA[TB]\.[^"]+)"/g)].map((m) => `${s}#${m[1]}`) : [])];
  }).sort();
}

/** Okuma formları içerik uzayınca bölünür, kısalınca birleşir. Eski form adresi yerine geçen forma, o da yoksa listeye gider. */
export function formAdresleri(D){
  const V = new Set(adresler(D)), Y = satir(LISTE).filter((a) => a.startsWith(OKUMA + '/') && !V.has(a)).map((a) => {
    const kok = a.replace(/-\d+$/, ''), yeni = [`${a}-1`, kok, `${kok}-1`].find((x) => V.has(x)) || OKUMA;
    return `${a}   ${yeni}   302`; // geçici: form yeniden birleşebilir
  });
  if(Y.length) appendFileSync(join(D, '_redirects'), `\n# Bölünen ya da birleşen okuma formları (scripts/adres-denetimi.mjs)\n${Y.join('\n')}\n`);
  return Y.length;
}

export function adresDenetimi(D){
  const H = [], V = new Set(adresler(D)), R = satir(join(D, '_redirects')).map((s) => s.split(/\s+/));
  const kural = (a) => R.find(([k]) => k.endsWith('*') ? a.startsWith(k.slice(0, -1)) : k === a);
  for(const [k, h] of R){
    if(!V.has(h.split('#')[0])) H.push(`_redirects: ${k} olmayan bir sayfaya gidiyor (${h})`);
    if(V.has(k)) H.push(`_redirects: ${k} hâlâ var, yönlendirme onu gizler`);
  }
  const L = satir(LISTE);
  for(const a of L) if(!V.has(a) && !kural(a)) H.push(`${a} yayımlanmıştı, artık yok; web/_redirects içine karşılığını yazın`);
  return { hata:H, sayi:L.length, yeni:[...V].filter((a) => !L.includes(a)) };
}

if(process.argv[1] === fileURLToPath(import.meta.url)){
  const D = process.argv[3] || join(KOK, 'dist');
  if(process.argv[2] === 'yaz'){
    let L = []; try { L = satir(LISTE); } catch { /* ilk yazış */ }
    const T = [...new Set([...L, ...adresler(D)])].sort();
    writeFileSync(LISTE, '# Yayımlanmış adresler. Elle silinmez; bak: scripts/adres-denetimi.mjs\n' + T.join('\n') + '\n'); console.log(`${T.length} adres (${T.length - L.length} yeni)`);
  } else { const s = adresDenetimi(D); console.log(s.hata.length ? s.hata.join('\n') : `${s.sayi} adres açılıyor`, s.yeni.length ? `· listede olmayan ${s.yeni.length}` : ''); process.exit(s.hata.length ? 1 : 0); }
}
