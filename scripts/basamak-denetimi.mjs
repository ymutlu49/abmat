/* “Evde Destek” basamak metinlerinin denetimi: 223 basamak × 3 iş. Yapı, noktalama, tırnak ve aile diline uymayan sözcükler. */
import { HOME_TRAJ } from '../js/data/home-trajectory.js';
import { CIKARMA } from '../js/data/basamak.js';
const YASAK = /kavramsal|sezgisel|çıpa|optimal|strateji|modelley|kategori|ölçüt|özdeş|hiyerarş|kesiştir|birim-üstü|\b3B\b|sticker|[Ll]ego|başarı|kutlayın|takdir|aferin|övün|şampiyon|düello|galib|kazanım|kürdan|misket|çöp şiş|kibrit|deterjan|vücudun yolu|yer imi/;
export function denetleBasamak(){
  const hata = [];
  if(CIKARMA.length !== HOME_TRAJ.trajectories.add.levels.length) hata.push(`çıkarma örnekleri: ${CIKARMA.length} tane, toplama basamağı ${HOME_TRAJ.trajectories.add.levels.length} tane`);
  for(const x of CIKARMA) if(x.length > 130 || /["']| -\d/.test(x) || !/[.?”]$/.test(x)) hata.push(`çıkarma örneği: ${x}`);
  for(const [K, T] of Object.entries(HOME_TRAJ.trajectories)) for(const L of T.levels) for(const k of ['gunluk', 'oyun', 'yaprak']){
    const x = L[k], ad = `${K} ${L.order} ${k}`;
    if(!x?.t || !Array.isArray(x.adim) || !x.soyle || !x.isaret){ hata.push(`${ad}: eksik alan`); continue; }
    if(x.adim.length < 2 || x.adim.length > 6) hata.push(`${ad}: ${x.adim.length} adım`);
    for(const c of [...x.adim, x.isaret]){
      if(!/^[“‘(]?[0-9A-ZÇĞİÖŞÜ“×=+]/.test(c)) hata.push(`${ad}: küçük harfle başlıyor: ${c.slice(0, 60)}`);
      if(!/[.?!”…)_]$/.test(c)) hata.push(`${ad}: sonunda noktalama yok: ${c.slice(-50)}`);
      if(c.length > 190) hata.push(`${ad}: ${c.length} harf: ${c.slice(0, 50)}…`);
    }
    if(!/^“[^“”]+”$/.test(x.soyle)) hata.push(`${ad}: “Söyleyin” tırnağı: ${x.soyle.slice(0, 80)}`);
    const hepsi = [x.t, ...x.adim, x.soyle, x.isaret].join(' ');
    if((hepsi.match(/“/g) || []).length !== (hepsi.match(/”/g) || []).length) hata.push(`${ad}: açık kalan tırnak`);
    if(/["']|  |[^=] [.,;:?!]|(\S+ ya da ){3}/.test(hepsi)) hata.push(`${ad}: yazım: ${hepsi.match(/.{0,20}(["']|  |[^=] [.,;:?!]|(\S+ ya da ){3}).{0,20}/)?.[0]}`);
    const y = hepsi.match(YASAK); if(y) hata.push(`${ad}: “${y[0]}” aile diline uymuyor`);
  }
  return hata;
}
if(import.meta.url === `file://${process.argv[1]}`){ const h = denetleBasamak(); console.log(h.length ? h.join('\n') : '✅ basamak metinleri temiz'); process.exit(h.length ? 1 : 0); }
