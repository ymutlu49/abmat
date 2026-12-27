/* ABMATO — içerik yalnız Türkiye Yüzyılı Maarif Modeli matematik programlarına (MEB, 2026) göre düzenlenir.
   1) basamakProgDenetimi: evdeki 223 basamağın her birinde tam bir geçerli öğrenme çıktısı var mı?
   2) yabanciKodDenetimi: derlenen uygulamada ve sitede başka bir programın kodu, adı ya da eski sözü kaldı mı?
   Tek başına: node scripts/yalniz-maarif-denetimi.mjs [klasör]   (klasör yoksa yalnız birinci denetim) */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { HOME_TRAJ } from '../js/data/home-trajectory.js';
import { BASAMAK, BASAMAK_TEMA } from '../js/data/basamak.js';
import { BASAMAK_PROG } from '../js/data/basamak-program.js';
import { OYUN } from '../js/data/oyunlar.js';
import { getOutcomeByCode, bilesenListesi, veliDili } from '../js/core/tymm.js';

const HARF = (x) => bilesenListesi(x.kod, x.yas).map((b) => b.harf);
export function basamakProgDenetimi(){
  const hata = [], K = Object.keys(HOME_TRAJ.trajectories), tema = BASAMAK_TEMA.flatMap(([, L]) => L);
  for(const k of K) if(!BASAMAK[k] || tema.filter((x) => x === k).length !== 1) hata.push(`${k}: adı ya da teması eksik`);
  for(const k of new Set([...tema, ...Object.keys(BASAMAK_PROG)])) if(!K.includes(k)) hata.push(`${k}: böyle bir konu yok`);
  let sayi = 0;
  for(const k of K){
    const n = HOME_TRAJ.trajectories[k].levels.length, L = BASAMAK_PROG[k] || [];
    if(L.length !== n) hata.push(`${k}: ${n} basamağa ${L.length} öğrenme çıktısı yazılmış`);
    L.forEach((x, i) => {
      const o = getOutcomeByCode(x.kod), ad = `${k}, ${i + 1}. basamak: ${x.kod}${x.harf ? '.' + x.harf : ''}`; sayi++;
      if(!o) hata.push(`${ad} programda yok`);
      else if(x.kod.startsWith('MAB.') ? !o.yas[x.yas] : x.yas) hata.push(`${ad} yaş aralığı uymuyor (${x.yas})`);
      else if(HARF(x).length ? !HARF(x).includes(x.harf) : x.harf) hata.push(`${ad} süreç bileşeni programda yok ya da yazılmamış`);
      else if(!OYUN[x.kod] || !veliDili(x.kod, x.yas)) hata.push(`${ad} için oyun ya da aile diliyle anlatım yok`);
    });
  }
  return { hata, sayi };
}

const YABANCI = [
  [/(?<![\p{L}\d.])(?!MAT\.|MAB\.)\p{Lu}{1,5}\.\d{1,2}\.\d{1,2}\.\d{1,2}(?!\d)/u, 'başka bir programın kodu'],
  [/\bY\d\d ?·|\bD\d{1,2} ?[–-] ?D\d{1,2}\b/, 'basamak kodu'],
  [/\bCCSS\b|Common Core|\bK\.CC\b|\bEYFS\b/, 'yabancı program'],
  [/20(05|09|13|15|17|18)[’']?(\p{L}+)? (ilkokul |matematik |dersi |öğretim )*program/iu, 'eski program'],
  [/(önceki|eski) (ilkokul |matematik |dersi |öğretim )*program/i, 'eski program'],
  [/yörünge|sanbil/i, 'öğrenme yörüngesi sözü'],
  [/kazanım/i, '“kazanım” (öğrenme çıktısı denir)'],
];
/* Ekibin öteki uygulamalarının okuduğu veri; alan adları onlarla sözleşmedir, ekranda görünmez. */
const MUAF = ['data/home-by-trajectory.json'];

export async function yabanciKodDenetimi(kok){
  const hata = []; let dosya = 0;
  const gez = async (d) => {
    for(const e of await readdir(d, { withFileTypes:true })){
      const f = join(d, e.name), kisa = f.slice(kok.length + 1).replaceAll('\\', '/');
      if(e.isDirectory()){ await gez(f); continue; }
      if(!/\.(html|js|json|txt|css|webmanifest)$/.test(e.name) || MUAF.includes(kisa)) continue;
      const s = await readFile(f, 'utf8'); dosya++;
      for(const [r, ad] of YABANCI){ const m = r.exec(s); if(m) hata.push(`${kisa}: ${ad}: …${s.slice(Math.max(0, m.index - 40), m.index + m[0].length + 30).replace(/\s+/g, ' ')}…`); }
    }
  };
  await gez(kok);
  return { hata, dosya };
}

if(process.argv[1]?.endsWith('yalniz-maarif-denetimi.mjs')){
  const a = basamakProgDenetimi(), b = process.argv[2] ? await yabanciKodDenetimi(process.argv[2].replace(/\/$/, '')) : { hata:[], dosya:0 }, H = [...a.hata, ...b.hata];
  console.log(H.length ? H.join('\n') : `✅ ${a.sayi} basamak bir öğrenme çıktısına bağlı; ${b.dosya} dosyada başka program kodu yok`);
  process.exit(H.length ? 1 : 0);
}
