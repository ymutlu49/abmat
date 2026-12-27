/* ABMATO — MasaView (Matematik Masası)
   Çocukla birlikte dokunarak kullanılan sekiz araç. Puan ve süre yoktur; “Sayıyı gizle” ile önce çocuk söyler.
   Araç listesi, sorular ve kısa adresler: js/data/masa.js */
import { BaseView } from './BaseView.js';
import { MASA, DOGRU_PAY, masaDurum, saatSoyle } from '../data/masa.js';
import { kesirYazi } from '../data/oyun-gorsel.js';
import { ProgramView } from './ProgramView.js';

const SINIF = { preschool:0, grade_1:1, grade_2:2, grade_3:3, grade_4:4 };
const PAYDA = [1, 2, 3, 4, 5, 6, 8, 10, 12], PARA = [1, 5, 10, 20, 50, 100];
const kop = (x) => JSON.parse(JSON.stringify(x)), top = (L) => L.reduce((t, x) => t + x, 0);
const is = (c, a = '') => `onclick="App._masa('${c}','${a}')" data-k="${c}-${a}"`;
/** − ad + düğme takımı */
const say = (ad, k, v, alt, ust, renk = '') => `<div class="ms-say ${renk}" role="group" aria-label="${ad}"><button ${is('az', k)} aria-label="${ad}: azalt" ${v <= alt ? 'disabled' : ''}>−</button><span>${ad}</span><button ${is('cok', k)} aria-label="${ad}: artır" ${v >= ust ? 'disabled' : ''}>+</button></div>`;
const dug = (c, a, ad, kapali) => `<button class="btn btn-soft btn-sm" ${is(c, a)} ${kapali ? 'disabled' : ''}>${ad}</button>`;

/* Sayı doğrusu: 0–1 ve 0–2 aralığında `at`, 0’dan sonraki eş parça sayısıdır; bir bütün d.p parçadır. */
const kesirli = (d) => d.m < 3, son = (d) => kesirli(d) ? d.m * d.p : d.m;
const kesirAd = (a, p) => !a ? '0' : a % p === 0 ? `${a}/${p} = ${a / p}` : a > p ? `${a}/${p} = 1 tam ${a - p}/${p}` : `${a}/${p}`;
const aralikSec = (d) => `<div class="ms-sec" role="group" aria-label="Sayı aralığı">${[10, 20, 100].map((m) => `<button class="prog-sec" aria-pressed="${m === d.m}" ${is('aralik', m)}>0–${m}</button>`).join('')}</div><div class="ms-sec" role="group" aria-label="Kesir aralığı"><span>Kesirler</span>${[1, 2].map((m) => `<button class="prog-sec" aria-pressed="${m === d.m}" ${is('aralik', m)}>0–${m}</button>`).join('')}</div>`;
const yayCiz = (d, X, taban, ad) => d.iz.map(([a, b]) => { const x = X(a), y = X(b), h = Math.min(taban > 80 ? 56 : 44, 14 + Math.abs(y - x) * .42); return `<path class="yay" d="M${x} ${taban}Q${(x + y) / 2} ${taban - h * 1.5} ${y} ${taban}"/><text class="yay-t" x="${(x + y) / 2}" y="${taban - 6 - h * .75}">${b > a ? '+' : '−'}${ad(Math.abs(b - a))}</text>`; }).join('');
/** 0–1 ve 0–2: üstte eş parçalı şerit, altında sayı doğrusu. Sayı gizliyken yalnız tam sayılar yazılır. */
function kesirCiz(d, gizli){
  const { p, at } = d, N = son(d), X = (i) => 16 + i / N * 328, w = 328 / N, T = 58, C = T + 26, L = [];
  for(let i = 0; i < N; i++) L.push(`<rect class="${i < at ? 'dolu' : 'bos'}" x="${X(i)}" y="${T}" width="${w}" height="20"/>`);
  for(let i = 0; i <= N; i++){
    const b = i % p === 0, su = i === at, yaz = !gizli && (N <= 12 || su || 2 * i % p === 0);
    L.push(`<line x1="${X(i)}" x2="${X(i)}" y1="${C - (b ? 9 : 5)}" y2="${C + (b ? 9 : 5)}"/>`);
    if(b) L.push(`<text class="tam${su ? ' su' : ''}" x="${X(i)}" y="${C + 25}">${i / p}</text>`); else if(yaz) L.push(kesirYazi(X(i), C + 23, i, p, 13, su ? 'kes su' : 'kes', 'kc'));
  }
  const bas = d.iz.length ? d.iz[0][0] : at, fark = at - bas, i = DOGRU_PAY.indexOf(p), z = (v) => `${v}/${p}`, B = p > 2 ? [-2, -1, 1, 2] : [-1, 1];
  return { ic:`<svg class="ms-dogru" viewBox="0 0 360 128" role="img" aria-label="0 ile ${d.m} arası sayı doğrusu; ${d.m > 1 ? 'her bütün' : 'bütün'} ${p} eş parça; işaret 0’dan ${at} parça sonra" onclick="App._masaDokun(event)"><line x1="8" x2="352" y1="${C}" y2="${C}"/>${L.join('')}${yayCiz(d, X, T, z)}<circle cx="${X(at)}" cy="${C}" r="8"/></svg>${aralikSec(d)}`,
    alt:`<div class="ms-dug zip">${B.map((v) => dug('zip', v, (v > 0 ? '+' : '−') + z(Math.abs(v)), at + v < 0 || at + v > N)).join('')}</div><div class="ms-dug">${say(`${p} eş parça`, 'p', i, 0, DOGRU_PAY.length - 1)}${dug('geri', '', 'Geri al', !d.iz.length)}</div><div class="ms-dug">${dug('ikile', '', 'Parçaları ikiye böl', !DOGRU_PAY.includes(p * 2))}${dug('birles', '', 'İkişer birleştir', p % 2 || p < 4 || at % 2)}</div>`,
    oku:d.iz.length ? [bas, ...d.iz.map((x) => x[1])].map((v) => v ? z(v) : '0').join(' → ') : kesirAd(at, p),
    ek:d.iz.length ? (fark ? `${z(bas)} ${fark > 0 ? '+' : '−'} ${z(Math.abs(fark))} = ${kesirAd(at, p)}` : 'Başladığınız yere döndünüz.')
      : !at ? `${d.m > 1 ? 'Her bütün' : 'Bütün'} ${p} eş parça. Bir parça 1/${p}.` : `0’dan ${at} parça uzakta; bir parça 1/${p}.${2 * at === p && p > 2 ? ' Yarımla aynı yer.' : ''}` };
}

/* ── Araçlar: ciz(d, gizli) → { ic, alt, oku, ek } ; hamle(d, c, a) durumu değiştirir ── */
const ARAC = {
  onluk:{
    ciz(d){
      const t = d.a + d.b, kart = (b) => `<div class="ms-onluk">${[...Array(10)].map((_, i) => { const n = b + i, r = n < d.a ? 'a' : n < t ? 'b' : ''; return `<button ${is('kutu', n)} class="${r}" aria-label="${n + 1}. kutu: ${r === 'a' ? 'kırmızı' : r ? 'mavi' : 'boş'}"></button>`; }).join('')}</div>`;
      const gec = d.a < 10 && t > 10;
      return { ic:kart(0) + (t > 9 ? kart(10) : ''), alt:say('Kırmızı', 'a', d.a, 0, 20 - d.b, 'a') + say('Mavi', 'b', d.b, 0, 20 - d.a, 'b'),
        oku:d.a && d.b ? `${d.a} + ${d.b} = ${t}` : String(t), ek:gec ? `Mavilerin ${10 - d.a} tanesi 10’u tamamladı: ${d.a} + ${10 - d.a} = 10, sonra ${t - 10} daha.` : t < 10 && t ? `10 için ${10 - t} kutu boş.` : '' };
    },
    hamle(d, c, a){
      if(c === 'kutu'){ const n = +a; n < d.a ? d.a-- : n < d.a + d.b ? d.b-- : d.b++; } else d[a] += c === 'cok' ? 1 : -1;
    },
  },
  dogru:{
    ciz(d, gizli){
      if(kesirli(d)) return kesirCiz(d, gizli);
      const X = (v) => 16 + v / d.m * 328, on = d.m === 100, L = [];
      for(let v = 0; v <= d.m; v += on ? 5 : 1){ const b = !on || v % 10 === 0; L.push(`<line x1="${X(v)}" x2="${X(v)}" y1="${b ? 82 : 86}" y2="${b ? 98 : 94}"/>`); if(b) L.push(`<text x="${X(v)}" y="116" ${v === d.at ? 'class="su"' : ''}>${v}</text>`); }
      const bas = d.iz.length ? d.iz[0][0] : d.at, fark = d.at - bas, B = on ? [-10, -1, 1, 10] : [-5, -1, 1, 5];
      return { ic:`<svg class="ms-dogru" viewBox="0 0 360 124" role="img" aria-label="0 ile ${d.m} arası sayı doğrusu; işaret ${d.at} üzerinde" onclick="App._masaDokun(event)"><line x1="8" x2="352" y1="90" y2="90"/>${L.join('')}${yayCiz(d, X, 90, (v) => v)}<circle cx="${X(d.at)}" cy="90" r="8"/></svg>${aralikSec(d)}`,
      alt:`<div class="ms-dug">${B.map((v) => dug('zip', v, (v > 0 ? '+' : '−') + Math.abs(v), d.at + v < 0 || d.at + v > d.m)).join('')}</div><div class="ms-dug">${dug('onluga', -1, '← Önceki onluk', d.at === 0)}${dug('onluga', 1, 'Sonraki onluk →', d.at === d.m)}</div><div class="ms-dug">${dug('geri', '', 'Geri al', !d.iz.length)}</div>`,
      oku:d.iz.length ? [bas, ...d.iz.map((x) => x[1])].join(' → ') : String(d.at), ek:d.iz.length ? (fark ? `${bas} ${fark > 0 ? '+' : '−'} ${Math.abs(fark)} = ${d.at}` : 'Başladığınız yere döndünüz.') : '' };
    },
    hamle(d, c, a){
      const git = (y) => { if(y === d.at || y < 0 || y > son(d)) return; const s = d.iz.at(-1), bir = Math.abs(y - d.at) === 1; // art arda birer adım tek yay olur
        if(bir && s && s[2] && Math.sign(s[1] - s[0]) === y - d.at) s[1] = y; else d.iz.push([d.at, y, bir]); d.at = y; };
      if(c === 'zip') git(d.at + +a);
      else if(c === 'onluga') git(+a > 0 ? Math.min(d.m, Math.floor(d.at / 10) * 10 + 10) : Math.max(0, Math.ceil(d.at / 10) * 10 - 10));
      else if(c === 'geri') d.at = d.iz.pop()[0];
      else if(c === 'aralik'){ const eski = kesirli(d); d.m = +a; if(kesirli(d)) d.p ||= 4; d.at = eski === kesirli(d) ? Math.min(d.at, son(d)) : 0; d.iz = []; }
      else if(c === 'yer'){ d.at = Math.max(0, Math.min(son(d), Math.round((+a - 16) / 328 * son(d)))); d.iz = []; }
      else { // eş parça sayısı değişir; yer aynı kalabiliyorsa kalır
        const e = d.p, a0 = d.at, q = c === 'ikile' ? e * 2 : c === 'birles' ? e / 2 : DOGRU_PAY[DOGRU_PAY.indexOf(e) + (c === 'cok' ? 1 : -1)], yeni = a0 * q / e;
        d.p = q; d.iz = []; d.at = Number.isInteger(yeni) ? yeni : 0;
        if(a0 && d.at) return `Yer aynı, adı değişti: ${a0}/${e} = ${d.at}/${q}.`;
      }
    },
  },
  bloklar:{
    ciz(d){
      const n = d.y * 100 + d.o * 10 + d.b;
      const sut = (ad, k, v, ic, c) => `<div class="ms-sut"><h3>${ad}</h3><div class="ms-blok ${k}">${[...Array(v)].map((_, i) => c ? `<button ${is(c, i)} aria-label="${ad} bloğunu boz">${ic}</button>` : `<i></i>`).join('')}</div>${say(ad, k, v, 0, k === 'y' ? 9 : 19)}</div>`;
      return { ic:`<div class="ms-bloklar">${sut('Yüzlük', 'y', d.y, '', 'bozy')}${sut('Onluk', 'o', d.o, '', 'bozo')}${sut('Birlik', 'b', d.b, '')}</div>`,
        alt:`<div class="ms-dug">${dug('yapo', '', '10 birlik → 1 onluk', d.b < 10 || d.o > 18)}${dug('yapy', '', '10 onluk → 1 yüzlük', d.o < 10 || d.y > 8)}</div>`,
        oku:String(n), ek:[[d.y, 'yüzlük'], [d.o, 'onluk'], [d.b, 'birlik']].filter((x) => x[0]).map((x) => x.join(' ')).join(', ') };
    },
    hamle(d, c, a){
      if(c === 'bozy'){ if(d.o < 10){ d.y--; d.o += 10; } else return 'Önce 10 onluğu yüzlük yapın.'; }
      else if(c === 'bozo'){ if(d.b < 10){ d.o--; d.b += 10; } else return 'Önce 10 birliği onluk yapın.'; }
      else if(c === 'yapo'){ d.b -= 10; d.o++; } else if(c === 'yapy'){ d.o -= 10; d.y++; }
      else d[a] += c === 'cok' ? 1 : -1;
    },
  },
  terazi:{
    ciz(d){
      const l = top(d.L) + d.torba, r = top(d.R), e = Math.max(-13, Math.min(13, (r - l) * 2.2)), a = e * Math.PI / 180, dy = Math.sin(a) * 120, dx = 120 - Math.cos(a) * 120;
      const kefe = (yan, L) => { const x = yan === 'L' ? 60 + dx : 300 - dx, y = 48 + (yan === 'L' ? -dy : dy);
        return `<g><path class="ip" d="M${x} ${y}l-34 52h68z"/><path class="kefe" d="M${x - 44} ${y + 52}h88q-8 18-44 18t-44-18z"/></g>`; };
      const yazi = (L, t) => [...(t ? ['🎁'] : []), ...L].join(' + ') || '0', gizli = d.torba && !d.acik;
      const dizi = (yan, L) => `<div class="ms-kefe ${d.yan === yan ? 'sec' : ''}"><button class="ms-yan" ${is('yan', yan)} aria-pressed="${d.yan === yan}">${yan === 'L' ? 'Sol' : 'Sağ'} kefe</button><div>${yan === 'L' && d.torba ? `<span class="ms-ag torba" role="img" aria-label="Gizli torba">${d.acik ? d.torba : '🎁'}</span>` : ''}${L.map((v, i) => `<button class="ms-ag" ${is('in' + yan, i)} aria-label="${v} ağırlığını indir">${v}</button>`).join('')}</div></div>`;
      return { ic:`<svg class="ms-terazi" viewBox="0 0 360 132" role="img" aria-label="${l === r ? 'Terazi dengede' : l > r ? 'Sol kefe aşağıda' : 'Sağ kefe aşağıda'}"><path class="ayak" d="M174 48h12l8 78h-28z"/><g transform="rotate(${e} 180 48)"><rect class="kol" x="60" y="44" width="240" height="8" rx="4"/></g><circle class="kol" cx="180" cy="48" r="8"/>${kefe('L')}${kefe('R')}</svg><div class="ms-kefeler">${dizi('L', d.L)}${dizi('R', d.R)}</div>`,
        alt:`<div class="ms-agir" role="group" aria-label="${d.yan === 'L' ? 'Sol' : 'Sağ'} kefeye koy">${[...Array(10)].map((_, i) => `<button class="ms-ag" ${is('koy', i + 1)} aria-label="${i + 1} koy" ${d[d.yan].length > 5 ? 'disabled' : ''}>${i + 1}</button>`).join('')}</div><div class="ms-dug">${gizli ? dug('ac', '', 'Torbayı aç') : dug('torba', '', '🎁 Gizli torba')}${dug('bosalt', '', 'Boşalt')}</div>`,
        oku:`${yazi(d.L, gizli) === '0' && d.acik ? d.torba : d.torba && d.acik ? [d.torba, ...d.L].join(' + ') : yazi(d.L, gizli)} ${l === r ? '=' : l > r ? '>' : '<'} ${yazi(d.R)}`, ek:!l && !r ? '' : l === r ? 'Dengede: iki yan aynı değerde.' : l > r ? 'Sol taraf ağır.' : 'Sağ taraf ağır.' };
    },
    hamle(d, c, a){
      if(c === 'koy') d[d.yan].push(+a); else if(c === 'yan') d.yan = a; else if(c === 'inL') d.L.splice(+a, 1); else if(c === 'inR') d.R.splice(+a, 1);
      else if(c === 'ac') d.acik = true; else if(c === 'bosalt') Object.assign(d, { L:[], R:[], torba:0, acik:false }); else if(c === 'torba') Object.assign(d, { L:[], R:[], torba:2 + Math.floor(Math.random() * 14), acik:false, yan:'R' });
    },
  },
  alan:{
    ciz(d){
      const bol = d.b && d.r > 5;
      return { ic:`<div class="ms-alan" style="--c:${d.c}" role="img" aria-label="${d.r} sıra, her sırada ${d.c} kare">${[...Array(d.r)].map((_, r) => `<div class="${bol && r >= 5 ? 'ek' : ''}${bol && r === 5 ? ' ilk' : ''}">${'<i></i>'.repeat(d.c)}</div>`).join('')}</div>`,
        alt:say('Sıra', 'r', d.r, 1, 10) + say('Her sırada', 'c', d.c, 1, 10) + `<div class="ms-dug">${dug('cevir', '', '↻ Çevir')}${dug('bol', '', d.b ? 'Birleştir' : '5 sıradan böl', !d.b && d.r <= 5)}</div>`,
        oku:`${d.r} × ${d.c} = ${d.r * d.c}`, ek:bol ? `5 × ${d.c} = ${5 * d.c} ve ${d.r - 5} × ${d.c} = ${(d.r - 5) * d.c}; toplam ${d.r * d.c}` : d.r <= 5 && d.r > 1 ? Array(d.r).fill(d.c).join(' + ') + ` = ${d.r * d.c}` : '' };
    },
    hamle(d, c, a){ if(c === 'cevir') [d.r, d.c] = [d.c, d.r]; else if(c === 'bol') d.b = d.b ? 0 : 1; else d[a] += c === 'cok' ? 1 : -1; },
  },
  kesir:{
    ciz(d){
      const S = d.s, k = S.length === 2 ? Math.sign(S[0][1] * S[1][0] - S[1][1] * S[0][0]) : null;
      return { ic:S.map(([p, n, ilk], i) => `<div class="ms-serit s${i}"><div class="ms-parca">${[...Array(p)].map((_, j) => `<button ${is('parca', i + '.' + j)} class="${j < n ? (ilk && j >= ilk ? 'dolu iki' : 'dolu') : ''}" aria-label="${j + 1}. parça, ${p === 1 ? '1' : '1/' + p}: ${j < n ? 'boyalı' : 'boş'}">${p <= 8 ? `<span>${p === 1 ? '1' : '1/' + p}</span>` : ''}</button>`).join('')}</div>${say(`${p} parça`, 's' + i, PAYDA.indexOf(p), 0, PAYDA.length - 1)}</div>`).join(''),
        alt:`<div class="ms-dug">${dug('serit', 1, 'Şerit ekle', S.length > 2)}${dug('serit', -1, 'Şerit çıkar', S.length < 2)}</div>`,
        oku:k === null ? S.map(([p, n, ilk]) => ilk && ilk < n ? `${ilk}/${p} + ${n - ilk}/${p} = ${n}/${p}` : `${n}/${p}`).join(' , ') : `${S[0][1]}/${S[0][0]} ${k > 0 ? '>' : k < 0 ? '<' : '='} ${S[1][1]}/${S[1][0]}`,
        ek:k === 0 && S[0][1] ? 'Boyalı uzunluklar aynı.' : k ? 'Boyalı uzunlukları karşılaştırın.' : '' };
    },
    hamle(d, c, a){
      if(c === 'parca'){ const [i, j] = a.split('.').map(Number); const x = d.s[i]; x[1] = x[1] === j + 1 ? j : j + 1; if(x[1] < x[2]) x.length = 2; }
      else if(c === 'serit') +a > 0 ? d.s.push([4, 0]) : d.s.pop();
      else { const s = d.s[+a[1]]; s[0] = PAYDA[PAYDA.indexOf(s[0]) + (c === 'cok' ? 1 : -1)]; s[1] = 0; s.length = 2; }
    },
  },
  saat:{
    ciz(d){
      const s = Math.floor(d.dk / 60), m = d.dk % 60, k = (g, r) => { const a = g * Math.PI / 180; return [(110 + Math.sin(a) * r).toFixed(1), (110 - Math.cos(a) * r).toFixed(1)]; };
      const kol = (g, r, c) => { const [x, y] = k(g, r); return `<line class="${c}" x1="110" y1="110" x2="${x}" y2="${y}"/>`; };
      return { ic:`<svg class="ms-saat" viewBox="0 0 220 220" role="img" aria-label="Kadranlı saat"><circle class="yuz" cx="110" cy="110" r="102"/>${[...Array(60)].map((_, i) => { const [a, b] = k(i * 6, 98), [x, y] = k(i * 6, i % 5 ? 94 : 88); return `<line class="cz" x1="${a}" y1="${b}" x2="${x}" y2="${y}"/>`; }).join('')}${[...Array(12)].map((_, i) => { const [x, y] = k((i + 1) * 30, 74); return `<text x="${x}" y="${y}">${i + 1}</text>`; }).join('')}${kol(d.dk / 2, 40, 'akrep')}${kol(m * 6, 62, 'yelkovan')}<circle class="orta" cx="110" cy="110" r="6"/></svg><p class="ms-anahtar"><b class="akrep">Kısa: akrep, saati gösterir</b><b class="yelkovan">Uzun: yelkovan, dakikayı gösterir</b></p>`,
        alt:`<div class="ms-dug">${dug('dk', -60, '−1 saat')}${dug('dk', -5, '−5 dk')}${dug('dk', 5, '+5 dk')}${dug('dk', 60, '+1 saat')}</div><div class="ms-dug">${dug('rast', '', 'Başka saat')}</div>`,
        oku:`${String(s).padStart(2, '0')}.${String(m).padStart(2, '0')}`, ek:saatSoyle(d.dk) };
    },
    hamle(d, c, a){ d.dk = c === 'rast' ? 5 * Math.floor(Math.random() * 288) : (d.dk + +a + 1440) % 1440; },
  },
  para:{
    ciz(d){
      const p = (v, c, i) => `<button class="ms-para p${v}" ${is(c, i)} aria-label="${v} lira${c === 'kal' ? ', masadan kaldır' : ' koy'}" ${c === 'ko' && d.L.length > 23 ? 'disabled' : ''}>${v}<small>TL</small></button>`;
      return { ic:`<div class="ms-masa">${d.L.length ? d.L.map((v, i) => p(v, 'kal', i)).join('') : '<p>Masa boş. Aşağıdan para seçin.</p>'}</div>`,
        alt:`<div class="ms-kasa" role="group" aria-label="Masaya koy">${PARA.map((v) => p(v, 'ko', v)).join('')}</div><div class="ms-dug">${dug('sirala', '', 'Büyükten küçüğe diz', d.L.length < 2)}${dug('topla', '', 'Masayı topla', !d.L.length)}</div>`,
        oku:`${top(d.L)} TL`, ek:d.L.length > 1 && d.L.length < 9 ? d.L.join(' + ') + ` = ${top(d.L)}` : '' };
    },
    hamle(d, c, a){ if(c === 'ko') d.L.push(+a); else if(c === 'kal') d.L.splice(+a, 1); else if(c === 'sirala') d.L.sort((x, y) => y - x); else d.L = []; },
  },
};

export class MasaView extends BaseView {
  static ac(app, ad, durum){
    const m = app._masaD ||= { arac:null, d:{}, gizli:false, soru:-1 };
    if(!MASA[ad]){ m.arac = null; return; }
    m.arac = ad; m.soru = -1; m.not = '';
    m.d[ad] = durum || m.d[ad] || kop(MASA[ad].bas);
  }
  static #sinif(app){ return SINIF[app._getChild()?.ageGroup] ?? 2; }
  static #sorular(app, ad){ const g = this.#sinif(app), L = MASA[ad].soru, U = L.filter((s) => s[0] <= g); return U.length ? U.slice().sort((a, b) => b[0] - a[0]) : L; }
  static render(app, odak){
    const el = document.getElementById('masa-body'); if(!el) return;
    const m = app._masaD ||= { arac:null, d:{}, gizli:false, soru:-1 }, g = this.#sinif(app);
    document.getElementById('masa-baslik').textContent = m.arac ? MASA[m.arac].ad : 'Matematik Masası';
    if(!m.arac){
      const L = Object.entries(MASA), uy = ([, x]) => g >= x.min && g <= x.max;
      const kart = ([k, x]) => `<button class="arac" onclick="App._masaAc('${k}')"><span aria-hidden="true">${x.ikon}</span><strong>${x.ad}</strong>${this.yalnizBuyuk(app, `<small>${x.ne}</small>`)}</button>`;
      el.innerHTML = `${this.giris(app, 'Dokunarak düşünmek için araçlar. Çocuğunuz anlatırken göstersin; siz sorun ve bekleyin.', 'Bir oyuncak seç. Dokun, dene, ne olduğuna bak.', 'rhb-giris')}<div class="araclar iki">${L.filter(uy).map(kart).join('')}</div>
        ${L.every(uy) ? '' : `<div class="baslik-satir"><h2>Öteki araçlar</h2></div><div class="araclar iki">${L.filter((x) => !uy(x)).map(kart).join('')}</div>`}`;
      return;
    }
    const x = MASA[m.arac], c = ARAC[m.arac].ciz(m.d[m.arac], m.gizli), S = this.#sorular(app, m.arac), s = S[m.soru];
    const tts = s && app._a11y?.ttsButton ? app._a11y.ttsButton(s[1], { label:'🔊' }) : '';
    el.innerHTML = `<div class="ms" data-arac="${m.arac}">
      <div class="ms-soru">${s ? `<p>${s[1]}</p>${tts}` : `<p>${x.ne}</p>`}</div>
      <div class="ms-alan-kutu">${c.ic}</div>
      <div class="ms-oku" aria-live="polite">${s && !m.gizli ? `<p class="ms-yanit"><b>Yanıt:</b> ${s[3]}</p>` : ''}${m.gizli ? `<strong>?</strong><span>${app._kidsMode?.isOn() ? 'Önce sen söyle.' : 'Önce çocuğunuz söylesin.'}</span>` : `<strong>${c.oku}</strong><span>${m.not || c.ek || ''}</span>`}</div>
      <div class="ms-alt">${c.alt}</div>
      <div class="oy-iki"><button class="btn btn-soft" ${is('gizle')} aria-pressed="${m.gizli}">${m.gizli ? (s ? 'Yanıtı göster' : 'Göster') : s ? 'Gizle' : 'Sayıyı gizle'}</button><button class="btn btn-primary" ${is('sor')}>${s ? 'Başka soru' : 'Bir soru ver'}</button></div>
      ${app._kidsMode?.isOn() ? '' : ProgramView.bag(app, x.prog)}
      <button class="baglanti" onclick="App._masaAc()">← Bütün araçlar</button></div>`;
    if(odak) (el.querySelector(`[data-k="${CSS.escape(odak)}"]:not(:disabled)`) || el.querySelector('.ms-soru'))?.focus?.({ preventScroll:true });
  }
  static hamle(app, c, a){
    const m = app._masaD, k = `${c}-${a}`; if(!m?.arac) return;
    m.not = '';
    if(c === 'gizle') m.gizli = !m.gizli;
    else if(c === 'sor'){
      const S = this.#sorular(app, m.arac); m.soru = (m.soru + 1) % S.length; m.gizli = true;
      const d = m.d[m.arac] = kop(S[m.soru][2]); if(d.torba === -1) d.torba = 3 + Math.floor(Math.random() * 12);
    } else { const uyari = ARAC[m.arac].hamle(m.d[m.arac], c, a); if(uyari) m.not = uyari; }
    this.render(app, k);
  }
  static dokun(app, ev){ const s = ev.currentTarget, r = s.getBoundingClientRect(); this.hamle(app, 'yer', String((ev.clientX - r.left) / r.width * 360)); }
  static durum = masaDurum;
  static cizim(ad, d){ return ARAC[ad].ciz(d); }
}
