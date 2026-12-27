/* Diskalkuli rehberi denetimi — build sırasında çalışır.  node scripts/diskalkuli-denetimi.mjs
   Sınanmamış listeye puan, risk sözü ya da program dışı konu girmesin; her yaşta önce olağan olan yazılsın. */
import * as D from '../js/data/diskalkuli.js';
export function diskalkuliDenetimi(){
  const h = [], cumle = (yer, s) => { for(const c of s.split(/(?<=[.?!…])\s+/)) if(c.split(/\s+/).length > 16) h.push(`${yer}: uzun cümle “${c}”`); if(/ {2}|[“][^”]*$|\d-\d|—|"|kırmızı bayrak|\brisk|kazanım|ondalık|müdahale|uzman/i.test(s)) h.push(`${yer}: ${s}`); };
  if(D.YAS_SIRA.join() !== 'preschool,grade_1,grade_2,grade_3,grade_4') h.push('yaş grupları');
  for(const [g, [ad, giris, o, n]] of Object.entries(D.YAS)){
    if(o.length < 4 || n.length < 4 || n.length > 5) h.push(g + ': madde sayısı');
    if(new Set([...o, ...n]).size !== o.length + n.length) h.push(g + ': yinelenen madde');
    [ad, giris, ...o, ...n].forEach((x) => cumle(g, x)); [...o, ...n].forEach((x) => { if(/[.;]$/.test(x) || x.length > 78) h.push(`${g}: madde biçimi “${x}”`); });
    if(D.dkNot(g, []) !== '' || !/^Evde sık gördüklerimiz: \S.*\. Sınıfta da görüyor musunuz\?$/.test(D.dkNot(g, n.map((_, i) => i)))) h.push(g + ': öğretmene not');
  }
  [D.NEDIR, D.DESTEK, D.UYARI, D.OLCU, D.EVDE_SINIR, D.RAM, ...D.NEDEN.flat(), ...D.ALAN.flatMap((x) => x.slice(1, 4)), ...D.EVDE.flatMap((x) => x.slice(1)), ...D.KIME.flat()].forEach((x) => cumle('metin', x));
  for(const [ad] of D.KAYNAK) if(!D.KANIT.some((k) => k.includes(ad))) h.push('kullanılmayan kaynak ' + ad);
  return h;
}
if(process.argv[1]?.endsWith('diskalkuli-denetimi.mjs')){ const h = diskalkuliDenetimi(); console.log(h.length ? 'HATA:\n- ' + h.join('\n- ') : '✓ Diskalkuli rehberi denetimi temiz'); process.exitCode = h.length ? 1 : 0; }
