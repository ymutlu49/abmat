/* ABMATO — Çıktı oyunlarının çizimleri. Hepsi metin döndürür (SVG ya da kısa HTML); dış dosya gerekmez.
   Renkler css/components.css içindeki .og-* sınıflarından gelir (koyu ekranda da okunur). */

const svg = (w, h, ic, ad = '', s = '') => `<svg class="og" viewBox="0 0 ${w} ${h}" style="--ogw:${w * 1.35}px;max-width:${w * 1.35}px${s}" role="img" aria-label="${ad}">${ic}</svg>`;
const daire = (x, y, r, k = 'og-a') => `<circle class="${k}" cx="${x}" cy="${y}" r="${r}"/>`;
const kare = (x, y, w, h, k = 'og-a', rx = 2) => `<rect class="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const yazi = (x, y, t, b = 13, k = 'og-y') => `<text class="${k}" x="${x}" y="${y}" font-size="${b}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
const cizgi = (a, b, c, d, k = 'og-c') => `<line class="${k}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;
/** Çizim içinde alt alta yazılmış kesir; (x, y) kesir çizgisinin ortasıdır. */
export const kesirYazi = (x, y, a, b, boy = 12, k = 'og-y', c = 'og-kc') => { const w = Math.max(String(a).length, String(b).length) * boy * .32 + 2; return `<text class="${k}" x="${x}" y="${y - boy * .22}" font-size="${boy}" text-anchor="middle">${a}</text><line class="${c}" x1="${x - w}" x2="${x + w}" y1="${y}" y2="${y}"/><text class="${k}" x="${x}" y="${y + boy * .95}" font-size="${boy}" text-anchor="middle">${b}</text>`; };
const nokta = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const karistir = (L) => { const a = [...L]; for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const V = {
  /** n dağınık nokta */
  nokta(n, k = 'og-a'){
    const W = n <= 12 ? 5 : n <= 30 ? 8 : 13, H = Math.max(3, Math.ceil(n * 1.45 / W));
    const g = karistir([...Array(W * H).keys()]).slice(0, n);
    return svg(W * 16, H * 16, g.map((i) => daire((i % W) * 16 + 8 + (Math.random() * 4 - 2), Math.floor(i / W) * 16 + 8 + (Math.random() * 4 - 2), 5.4, k)).join(''), 'dağınık noktalar');
  },
  /** iki renkli iki küme */
  ikiKume(a, b){
    const d = (n, x, k) => Array.from({ length:n }, (_, i) => daire(x + (i % 3) * 16, 10 + Math.floor(i / 3) * 16, 6, k)).join('');
    const h = Math.ceil(Math.max(a, b) / 3) * 16 + 6;
    return svg(116, h, d(a, 10, 'og-a') + d(b, 74, 'og-b'), 'iki renkli nokta kümesi');
  },
  /** onluk kart(lar) */
  onluk(n){
    const f = Math.max(1, Math.ceil(n / 10)); let s = '';
    for(let c = 0; c < f; c++) for(let i = 0; i < 10; i++){
      const x = 2 + c * 88 + (i % 5) * 16, y = 2 + Math.floor(i / 5) * 16;
      s += kare(x, y, 16, 16, 'og-bos', 0) + (c * 10 + i < n ? daire(x + 8, y + 8, 5.5) : '');
    }
    return svg(f * 88 - 4, 36, s, 'onluk kart');
  },
  cetele(n){
    let s = '', x = 4;
    for(let i = 1; i <= n; i++){
      if(i % 5) { s += cizgi(x, 3, x, 25, 'og-c'); x += 6; }
      else { s += cizgi(x - 28, 23, x, 5, 'og-c'); x += 8; }
    }
    return svg(Math.max(40, x + 2), 28, s, `çetele, ${n} çizgi`);
  },
  /** yüzlük tabla, onluk çubuk, birlik küp */
  blok(n){ return V.bloklar(Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10); },
  /** y yüzlük, o onluk, b birlik; onluk ve birlik 10’dan çok olabilir (bozulmuş ya da toplanmamış) */
  bloklar(y, o, b){
    let s = '', x = 2;
    for(let i = 0; i < y; i++){ s += kare(x, 2, 44, 44, 'og-a'); for(let j = 1; j < 10; j++) s += cizgi(x + j * 4.4, 2, x + j * 4.4, 46, 'og-i') + cizgi(x, 2 + j * 4.4, x + 44, 2 + j * 4.4, 'og-i'); x += 48; }
    for(let i = 0; i < o; i++){ s += kare(x, 2, 5, 44, 'og-b', 1); for(let j = 1; j < 10; j++) s += cizgi(x, 2 + j * 4.4, x + 5, 2 + j * 4.4, 'og-i'); x += 8; }
    x += 3;
    for(let i = 0; i < b; i++) s += kare(x + Math.floor(i / 5) * 9, 2 + (i % 5) * 9, 7, 7, 'og-m', 1);
    return svg(x + Math.max(1, Math.ceil(b / 5)) * 9 + 2, 48, s, [[y, 'yüzlük'], [o, 'onluk'], [b, 'birlik']].filter(([n]) => n).map((q) => q.join(' ')).join(', '));
  },
  /** basamak tablosu */
  basamak(n){
    const R = String(n).split(''), A = ['yüz binler', 'on binler', 'binler', 'yüzler', 'onlar', 'birler'].slice(-R.length);
    return `<table class="og-tablo"><tr>${A.map((a) => `<th>${a}</th>`).join('')}</tr><tr>${R.map((d) => `<td>${d}</td>`).join('')}</tr></table>`;
  },
  saat(h, m, az = 0){
    let s = daire(50, 50, 46, 'og-bos');
    for(let i = 1; i <= 12; i++){ if(az && i % 3) continue; const [x, y] = nokta(az ? 34 : 37, (i - 3) * Math.PI / 6); s += yazi(50 + x, 50 + y, i, az ? 17 : 10); }
    for(let i = 0; i < 60; i++){ const [x, y] = nokta(i % 5 ? 44 : 42, i * Math.PI / 30), [u, v] = nokta(46, i * Math.PI / 30); s += cizgi(50 + x, 50 + y, 50 + u, 50 + v, 'og-i2'); }
    const [ax, ay] = nokta(20, ((h % 12) + m / 60 - 3) * Math.PI / 6), [yx, yy] = nokta(31, (m - 15) * Math.PI / 30);
    s += `<line class="og-akrep" x1="50" y1="50" x2="${50 + ax}" y2="${50 + ay}"/><line class="og-yelkovan" x1="50" y1="50" x2="${50 + yx}" y2="${50 + yy}"/>` + daire(50, 50, 2.5, 'og-k');
    return svg(100, 100, s, 'saat: kısa kol akrep, uzun kol yelkovan');
  },
  dizi(r, c, e){ return `<div class="og-dizi" style="grid-template-columns:repeat(${c},auto)">${Array(r * c).fill(`<span>${e}</span>`).join('')}</div>`; },
  emoji(e, n){ return `<div class="og-emoji">${Array(n).fill(`<span>${e}</span>`).join('')}</div>`; },
  sira(L){ return `<div class="og-emoji"><small>Baş ▸</small>${L.map((e) => `<span>${e}</span>`).join('')}</div>`; },
  /** kesir dairesi: n eş parçadan k tanesi boyalı; k2: ikinci renkle boyanan ikinci pay */
  kd(n, k, eksik = false, k2 = 0){
    if(n === 1) return svg(64, 64, daire(32, 32, 30, k ? 'og-a og-k1' : 'og-bos'), 'bütün daire');
    let s = '';
    for(let i = 0; i < n; i++){
      const [a, b] = nokta(30, (i / n) * 2 * Math.PI - Math.PI / 2), [c, d] = nokta(30, ((i + 1) / n) * 2 * Math.PI - Math.PI / 2);
      s += `<path class="${i < k ? 'og-a og-k1' : i < k + k2 ? 'og-b og-k1' : eksik ? 'og-kesik' : 'og-bos og-k1'}" d="M32 32 L${32 + a} ${32 + b} A30 30 0 0 1 ${32 + c} ${32 + d} Z"/>`;
    }
    return svg(64, 64, s, `${n} eş parçaya bölünmüş daire${k ? `, ${k} parçası boyalı` : ''}${k2 ? `, ${k2} parçası öbür renkte` : ''}`);
  },
  /** dairenin yalnız bir dilimi: n eş parçanın i.si, bütündeki yerinde ve büyüklüğünde */
  dilim(n, i = 0, k = 'og-a'){
    const [a, b] = nokta(30, (i / n) * 2 * Math.PI - Math.PI / 2), [c, d] = nokta(30, ((i + 1) / n) * 2 * Math.PI - Math.PI / 2);
    return svg(64, 64, `<path class="${k} og-k1" d="M32 32 L${32 + a} ${32 + b} A30 30 0 0 1 ${32 + c} ${32 + d} Z"/>`, n === 2 ? 'yarım daire parçası' : 'çeyrek daire parçası');
  },
  /** eş olmayan parçalara bölünmüş daire */
  kdEsitsiz(n, boya = 0){
    const x = Array.from({ length:n - 1 }, (_, i) => 12 + (i + 1) * (n === 2 ? 10 : 34 / n));
    const ilk = Math.sqrt(900 - (x[0] - 32) ** 2);
    return svg(64, 64, daire(32, 32, 30, 'og-bos og-k1') + (boya ? `<path class="og-a" d="M${x[0]} ${32 - ilk}A30 30 0 0 0 ${x[0]} ${32 + ilk}Z"/>` : '') + x.map((a) => { const h = Math.sqrt(900 - (a - 32) ** 2); return cizgi(a, 32 - h, a, 32 + h, 'og-c'); }).join(''), 'eş olmayan parçalar');
  },
  /** kesir şeridi; k2: ikinci renkle boyanan ikinci pay */
  ks(n, k, g = 120, k2 = 0){ return svg(g, 24, Array.from({ length:n }, (_, i) => kare(1 + i * (g - 2) / n, 1, (g - 2) / n, 22, (i < k ? 'og-a' : i < k + k2 ? 'og-b' : 'og-bos') + ' og-k1', 0)).join(''), `${n} eş parçalı şerit${k ? `, ${k} parçası boyalı` : ''}${k2 ? `, ${k2} parçası öbür renkte` : ''}`); },
  /** şekil: ucgen kare dikdortgen daire besgen altigen dortgen */
  sekil(ad, { don = 0, b = 1, k = 'og-a' } = {}){
    const cok = (n, r = 26, bas = -90) => Array.from({ length:n }, (_, i) => nokta(r, (bas + i * 360 / n) * Math.PI / 180).map((x) => x.toFixed(1)).join(',')).join(' ');
    const p = { ucgen:cok(3, 28), kare:'-21,-21 21,-21 21,21 -21,21', dikdortgen:'-28,-15 28,-15 28,15 -28,15', besgen:cok(5), altigen:cok(6, 26, 0), dortgen:'-26,16 -14,-18 22,-12 27,18', uzunucgen:'-30,14 30,18 -8,-10', ikizkenar:'0,-29 14,25 -14,25', basik:'-28,14 28,14 0,-17.3' };
    const ic = ad === 'daire' ? `<circle class="${k} og-k1" r="25"/>` : `<polygon class="${k} og-k1" points="${p[ad]}"/>`;
    const ADI = { ucgen:'üçgen', uzunucgen:'ince uzun üçgen', ikizkenar:'ikizkenar üçgen', basik:'ikizkenar üçgen', kare:'kare', dikdortgen:'dikdörtgen', daire:'daire', besgen:'beşgen', altigen:'altıgen', dortgen:'dörtgen' };
    return svg(68, 68, `<g transform="translate(34 34) rotate(${don}) scale(${b})">${ic}</g>`, ADI[ad]);
  },
  /** köşegeninden kesilip aralanmış kare */
  kosegen(){ return svg(60, 62, '<path class="og-a og-k1" d="M4 16V58H46Z"/><path class="og-b og-k1" d="M14 8H56V50Z"/>', 'köşeden köşeye kesilmiş kare: iki üçgen'); },
  /** köşegeninden katlanmış dikdörtgen: kat çizgisi simetri doğrusu değildir */
  katli(){ return svg(84, 60, '<path class="og-a og-k1" d="M10 12H74V48H10Z"/>' + cizgi(3, 8, 81, 52, 'og-eksen'), 'köşeden köşeye katlama çizgisi olan dikdörtgen'); },
  /** n kareyle kaplanan bölmesiz dikdörtgen ve yanında, aynı ölçekte tek kare */
  kapla(n){ const b = 36; return svg((n + 1) * b + 30, b + 6, kare(3, 3, n * b, b, 'og-a og-k1', 0) + kare(n * b + 27, 3, b, b, 'og-b og-k1', 0), 'solda dikdörtgen, sağda bir kare'); },
  /** bir dairenin n eş parçası, her biri kendi yerinde, aralanmış */
  parcala(n){
    return svg(84, 84, Array.from({ length:n }, (_, i) => { const A = (t) => nokta(30, (t / n) * 2 * Math.PI - Math.PI / 2), [a, b] = A(i), [c, e] = A(i + 1), [x, y] = nokta(n === 2 ? 7 : 9, ((i + .5) / n) * 2 * Math.PI - Math.PI / 2); return `<path class="og-a og-k1" transform="translate(${42 + x} ${42 + y})" d="M0 0L${a} ${b}A30 30 0 0 1 ${c} ${e}Z"/>`; }).join(''), `aralanmış ${n === 2 ? 'iki' : 'dört'} eş parça`);
  },
  /** önce ve sonra: iki resim, arada ok */
  oncesonra(a, b){ return `<div class="og-once"><div><b>Önce</b>${a}</div><span aria-hidden="true">→</span><div><b>Sonra</b>${b}</div></div>`; },
  cisim(ad, b = 1){
    const c = {
      kup:'<path class="og-a og-k1" d="M10 24h32v32H10z"/><path class="og-m og-k1" d="M10 24l12-12h32L42 24z"/><path class="og-b og-k1" d="M42 24l12-12v32L42 56z"/>',
      prizma:'<path class="og-a og-k1" d="M4 30h42v22H4z"/><path class="og-m og-k1" d="M4 30l14-12h42L46 30z"/><path class="og-b og-k1" d="M46 30l14-12v22L46 52z"/>',
      silindir:'<path class="og-a og-k1" d="M14 16v34a18 7 0 0 0 36 0V16z"/><ellipse class="og-m og-k1" cx="32" cy="16" rx="18" ry="7"/>',
      kure:'<circle class="og-a og-k1" cx="32" cy="34" r="22"/><ellipse class="og-cizgi" cx="32" cy="34" rx="22" ry="7"/>',
      koni:'<path class="og-a og-k1" d="M32 8L14 50a18 7 0 0 0 36 0z"/>',
    };
    return svg(64, 62, c[ad], { kup:'küp', prizma:'dikdörtgen prizma', silindir:'silindir', kure:'küre', koni:'koni' }[ad], b === 1 ? '' : `;transform:scale(${b})`);
  },
  /** üst üste konmuş cisimler (yukarıdan aşağıya) */
  yapi(L){
    const TABAN = { kup:50, prizma:46, silindir:50, koni:50, kure:56 }, UST = { kup:18, prizma:24, silindir:16, koni:8, kure:12 }; // alt ve üst yüzün ortası: parçalar birbirine değer
    let y = 0, ic = ''; [...L].reverse().forEach((a, i, A) => { if(i) y += UST[A[i - 1]] - TABAN[a]; ic += V.cisim(a).replace('<svg ', `<svg x="0" y="${y}" width="64" height="62" `).replace(/ style="[^"]*"| role="img"| aria-label="[^"]*"/g, ''); });
    const ust = y + 6; return `<div class="og-yapi">${svg(64, 62 - ust, `<g transform="translate(0 ${-ust})">${ic}</g>`, 'üst üste konmuş cisimler')}</div>`;
  },
  /** Sayı evi: çatısında sayı, içinde o kadar oyuncak */
  sayiEvi(n, e){ return svg(120, 112, '<polygon class="og-b og-k1" points="60,4 112,48 8,48"/>' + kare(20, 48, 80, 58, 'og-bos og-k1', 0) + kare(47, 20, 26, 24, 'og-plaka', 4) + yazi(60, 32.5, n, 19, 'og-ys') + Array.from({ length:n }, (_, i) => `<text x="${60 + (i - (n - 1) / 2) * 25}" y="79" font-size="20" text-anchor="middle" dominant-baseline="central">${e}</text>`).join(''), `${n} sayısının evi: içinde ${n} oyuncak`); },
  /** Eş uzunlukta çubuklarla (ya da hamur yılanlarla) kurulmuş şekiller; 0 kıvrılıp daire olmuş yılandır */
  cubukla(L, kalin = 3.5, bos = 1.6){
    const e = 26, W = 60; return svg(L.length * W, 58, L.map((n, j) => { const x = j * W + W / 2; if(!n) return `<circle cx="${x}" cy="30" r="17" fill="none" stroke="var(--og-a)" stroke-width="${kalin}"/>`;
      const R = e / 2 / Math.sin(Math.PI / n), bas = Math.PI / 2 + Math.PI / n, K = Array.from({ length:n }, (_, i) => nokta(R, bas + i * 2 * Math.PI / n)), cy = 30 + (n === 3 ? 5 : 0);
      return K.map(([a, b], i) => { const [c, d] = K[(i + 1) % n], t = bos / e; return `<line x1="${(x + a + (c - a) * t).toFixed(1)}" y1="${(cy + b + (d - b) * t).toFixed(1)}" x2="${(x + c - (c - a) * t).toFixed(1)}" y2="${(cy + d - (d - b) * t).toFixed(1)}" stroke="var(--og-${i % 2 ? 'b' : 'a'})" stroke-width="${kalin}" stroke-linecap="round"/>`; }).join(''); }).join(''), `${L.map((n) => n ? `${n} çubuklu şekil` : 'daire').join(', ')}`);
  },
  /** Masaya dizili kaşık (k) ve çatal (c); ? sıradaki */
  sofra(L){
    const c = { k:'<ellipse class="og-m og-k1" cx="15" cy="15" rx="8" ry="11"/><path class="og-c" d="M15 26V62"/>', c:'<path class="og-c" fill="none" d="M8 5V17Q8 24 15 24T22 17V5M15 5V62"/>', '?':yazi(15, 34, '?', 26) };
    return svg(L.length * 40, 66, L.map((a, i) => `<g transform="translate(${i * 40 + 5} 0)">${c[a]}</g>`).join(''), L.map((a) => ({ k:'kaşık', c:'çatal', '?':'sıradaki' })[a]).join(', '));
  },
  ev(){ return svg(120, 110, '<polygon class="og-b og-k1" points="60,6 108,46 12,46"/>' + kare(28, 46, 64, 60, 'og-m og-k1', 0) + kare(66, 68, 16, 38, 'og-a og-k1', 0) + daire(46, 66, 9, 'og-a og-k1'), 'şekillerden yapılmış ev'); },
  /** kareli zemin; dolu: boyalı kare sıraları, eksen: 'd' dikey, 'y' yatay simetri çizgisi, et: kare yazıları */
  izg(w, h, dolu = [], { eksen = '', et = {}, b = 16, ad = 'kareli zemin', iki = [] } = {}){
    const D = new Set(dolu), I = new Set(iki); let s = '';
    for(let i = 0; i < w * h; i++){ const x = (i % w) * b + 2, y = Math.floor(i / w) * b + 2; s += kare(x, y, b, b, D.has(i) ? 'og-a og-i3' : I.has(i) ? 'og-b og-i3' : 'og-bos og-i3', 0) + (et[i] ? yazi(x + b / 2, y + b / 2, et[i], b * .6, D.has(i) ? 'og-yb' : 'og-y') : ''); }
    if(eksen === 'd') s += cizgi(w * b / 2 + 2, 0, w * b / 2 + 2, h * b + 4, 'og-eksen');
    if(eksen === 'y') s += cizgi(0, h * b / 2 + 2, w * b + 4, h * b / 2 + 2, 'og-eksen');
    return svg(w * b + 4, h * b + 4, s, ad);
  },
  /** yalnız dolu kareler görünür (açınım gibi) */
  parca(K, et = {}){
    const b = 16, W = Math.max(...K.map((k) => k[0])) + 1, H = Math.max(...K.map((k) => k[1])) + 1;
    return svg(W * b + 4, H * b + 4, K.map(([x, y], i) => kare(x * b + 2, y * b + 2, b, b, 'og-a og-k1', 0) + (et[i] ? yazi(x * b + 10, y * b + 10, et[i], 10, 'og-yb') : '')).join(''), 'açınım');
  },
  /** dikey kuleler, tabanları aynı hizada */
  kule(L){
    const m = Math.max(...L), b = 13;
    return svg(L.length * 30, m * b + 4, L.map((n, j) => Array.from({ length:n }, (_, i) => kare(8 + j * 30, 2 + (m - 1 - i) * b, b, b, 'og-a og-i3', 0)).join('')).join(''), 'yan yana kuleler');
  },
  /** şekillerden resim: roket (3 üçgen, 1 dikdörtgen, 1 daire) ya da kamyon (2 dikdörtgen, 2 daire) */
  resim(ad){
    return ad === 'roket' ? svg(100, 120, '<polygon class="og-b og-k1" points="50,4 68,36 32,36"/>' + kare(32, 36, 36, 56, 'og-m og-k1', 0) + daire(50, 58, 10, 'og-a og-k1') + '<polygon class="og-a og-k1" points="32,66 32,92 12,92"/><polygon class="og-a og-k1" points="68,66 68,92 88,92"/>', 'şekillerden yapılmış roket')
      : svg(140, 84, kare(6, 14, 82, 46, 'og-m og-k1', 0) + kare(90, 34, 40, 26, 'og-b og-k1', 0) + daire(32, 66, 12, 'og-a og-k1') + daire(108, 66, 12, 'og-a og-k1'), 'şekillerden yapılmış kamyon');
  },
  /** boy karşılaştırma şeritleri (kare birimli); m: ortak ölçek için en uzun boy */
  boy(L, m = 0, k = ''){
    const b = 14, olcek = m > 0; m ||= Math.max(...L);
    const c = svg(m * b + 4, L.length * 24, L.map((n, j) => Array.from({ length:n }, (_, i) => kare(2 + i * b, 4 + j * 24, b, b, (k || (j ? 'og-b' : 'og-a')) + ' og-i3', 0)).join('')).join(''), `${L.join(' ve ')} kare uzunluğunda`);
    return olcek ? c.replace('class="og"', 'class="og og-boy"') : c; // m verilince soru ve seçenekler ekranda aynı ölçekte durur
  },
  /** birimi verilen uzun çubuk (tahmin için, bölmesiz) */
  cubuk(n, birim){
    const b = Math.min(22, 230 / n);
    return svg(Math.max(n * b + 6, b + 105), 44, kare(3, 4, n * b, 11, 'og-a', 3) + kare(3, 24, b, 8, 'og-b', 2) + `<text class="og-y" x="${b + 9}" y="29" font-size="9" dominant-baseline="central">bu kadarı 1 ${birim}</text>`, 'ölçülecek çubuk ve bir birim', ';min-width:200px');
  },
  /** cetvel ve üstünde a’dan b’ye uzanan kalem; bas > 0 ise cetvelin başı kırıktır */
  cetvel(a, b, { bas = 0, son = 10 } = {}){
    const u = 22, x = (v) => 14 + (v - bas) * u, W = (son - bas) * u + 28;
    let s = kare(x(a), 3, (b - a) * u, 11, 'og-a', 3) + `<path class="og-bos og-k1" d="M${W - 3} 20H${bas ? '9l-5 7 5 7-5 7 5 7' : '3V48'}H${W - 3}Z"/>`;
    for(let v = bas; v <= son; v++) s += cizgi(x(v), 20, x(v), 28, 'og-cizgi') + yazi(x(v), 38, v, 11);
    return svg(W, 52, s, `cetvel ${bas} ile ${son} arasını gösteriyor; kalem ${a} ile ${b} arasında`, ';min-width:230px');
  },
  /** üst üste duran çubuklar: [baş, boy] */
  cubuklar(...L){
    return svg(200, L.length * 24 + 4, L.map(([b, n], i) => kare(4 + b * 18, 5 + i * 24, n * 18, 13, i ? 'og-b' : 'og-a', 4)).join(''), 'üstte ve altta birer çubuk');
  },
  /** sıvı kabı: n birimlik dolu kap, yanında 1 birimlik dolu kap (aynı genişlikte; yüksekliği birimi gösterir) */
  kap(n, birim, buyuk = ''){
    const H = 90, u = H / n;
    return svg(150, buyuk ? 116 : 104, `<path class="og-bos og-k1" d="M12 6v90h52V6"/>` + kare(12, 96 - H, 52, H, 'og-su', 0) + kare(84, 96 - u, 52, u, 'og-su', 0) + `<path class="og-cizgi" d="M84 ${96 - u}V96h52V${96 - u}"/>` + yazi(110, 88 - u, `1 ${birim}`, 9) + (buyuk && yazi(38, 107, buyuk, 9)), `dolu büyük kap ve yanında dolu bir küçük kap: 1 ${birim}`);
  },
  aci(d, { don = 0, kol = 40 } = {}){
    const [x, y] = nokta(kol, -d * Math.PI / 180), [a, b] = nokta(13, -d * Math.PI / 180);
    const s = `<g transform="rotate(${-don} 50 50)">${cizgi(50, 50, 50 + kol, 50, 'og-kol')}${cizgi(50, 50, 50 + x, 50 + y, 'og-kol')}${d === 90 ? '<path class="og-cizgi" d="M60 50v-10h-10"/>' : `<path class="og-cizgi" d="M63 50A13 13 0 0 0 ${50 + a} ${50 + b}"/>`}</g>`;
    return svg(100, 100, s, 'açı');
  },
  /** yan yana açılar, boşluksuz: [[derece, kol boyu], …] */
  acilar(L){
    let x = 4; const H = 50, s = L.map(([d, kol = 42]) => {
      const r = -d * Math.PI / 180, [u, v] = nokta(kol, r), [a, b] = nokta(12, r), sol = Math.max(0, -u), k = x + sol; x += sol + kol + 22;
      return cizgi(k, H, k + kol, H, 'og-kol') + cizgi(k, H, k + u, H + v, 'og-kol') + (d === 90 ? `<path class="og-cizgi" d="M${k + 10} ${H}v-10h-10"/>` : `<path class="og-cizgi" d="M${k + 12} ${H}A12 12 0 0 0 ${k + a} ${H + b}"/>`);
    }).join('');
    return svg(x - 14, H + 5, s, 'yan yana açılar');
  },
  /** n dilimle doldurulmuş açı */
  aciDilim(n, d){
    let s = '';
    for(let i = 0; i < n; i++){ const [a, b] = nokta(52, -i * d * Math.PI / 180), [c, e] = nokta(52, -(i + 1) * d * Math.PI / 180); s += `<path class="${i % 2 ? 'og-m' : 'og-a'} og-k1" d="M60 60L${60 + a} ${60 + b}A52 52 0 0 0 ${60 + c} ${60 + e}Z"/>`; }
    return svg(120, 66, s, 'dilimlerle doldurulmuş açı');
  },
  para(L){ return `<div class="og-para">${[].concat(L).map((p) => `<span class="${/kuruş|^1 TL/.test(p) ? 'maden' : ''}">${p}</span>`).join('')}</div>`; },
  /** satırlı grafik: [[ad, n], …]; sayısı olmayan satır küme başlığıdır (iki grafiğin başı aynı hizada kalır) */
  grafik(L, isaret = '●'){ return `<table class="og-grafik">${L.map(([a, n]) => n === undefined ? `<tr><th class="og-grup" colspan="2">${a}</th></tr>` : `<tr><th>${a}</th><td>${isaret.repeat(n)}</td></tr>`).join('')}</table>`; },
  tablo(bas, L){ return `<table class="og-tablo${bas.length < 5 ? ' az' : ''}"><tr>${bas.map((b) => b === '' ? '<td></td>' : `<th>${b}</th>`).join('')}</tr>${L.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`; },
  /** nesneleri ikişer eşle */
  ikili(n){
    const c = Math.ceil(n / 2);
    return svg(c * 20 + 4, 42, Array.from({ length:n }, (_, i) => daire(12 + Math.floor(i / 2) * 20, i % 2 ? 31 : 11, 7)).join(''), 'ikişer dizilmiş noktalar');
  },
  /** sayı doğrusu: işaretler [[değer, yazı], …]; atla: [baş, adım, kaç] yay çizer; yay: [[baş, son, yazı], …] oklu sıçramalar (ilki en yüksek) */
  sd(min, max, L, atla, yay = []){
    const x = (v) => 16 + (v - min) / (max - min) * 268; let s = cizgi(10, 40, 290, 40);
    for(const [v, y] of L) s += cizgi(x(v), 34, x(v), 46) + yazi(x(v), 58, y ?? v, 12);
    if(atla) for(let i = 0; i < atla[2]; i++){ const a = x(atla[0] + i * atla[1]), b = x(atla[0] + (i + 1) * atla[1]); s += `<path class="og-atla" d="M${a} 33Q${(a + b) / 2} 6 ${b} 33"/>`; }
    yay.forEach(([a, b, y], i) => { const p = x(a), q = x(b), k = i ? 8 : -34; s += `<path class="og-atla" d="M${p} 33Q${(p + q) / 2} ${k} ${q} 31"/><path d="M${q - 5} 25h10l-5 8z" fill="var(--og-b)"/>` + yazi((p + q) / 2, (33 + k) / 2 - 9, y, 13); });
    if(yay.length) return svg(300, 92, `<g transform="translate(0 24)">${s}</g>`, `${min} ile ${max} arasında sayı doğrusu: ${yay.map(([a, b, y]) => `${a} sayısından ${b} sayısına ${y}`).join(', ')}`);
    return svg(300, 68, s, `${min} ile ${max} arasında sayı doğrusu`);
  },
  /** Kesirli sayı doğrusu: 0–m arası, her bütün p eş parça. a: 0’dan kaç parça sonra işaret var; yaz: ara kesirleri de yaz; atla: işaretten kaç parça zıplanır (− geri) */
  kdog(m, p, { a = 0, yaz = 0, atla = 0 } = {}){
    const N = m * p, x = (i) => 16 + i / N * 268, u = atla ? 26 : 4; let s = cizgi(8, u + 34, 292, u + 34);
    for(let i = 0; i < N; i++) s += kare(x(i), u, 268 / N, 22, (i < a ? 'og-a' : 'og-bos') + ' og-k1', 0);
    for(let i = 0; i <= N; i++){ const b = i % p === 0; s += cizgi(x(i), u + (b ? 25 : 29), x(i), u + (b ? 43 : 39)) + (b ? yazi(x(i), u + 55, i / p, 15) : yaz ? kesirYazi(x(i), u + 57, i, p, 11) : ''); }
    for(let i = 0; i < Math.abs(atla); i++){ const y = Math.sign(atla), q = x(a + i * y), w = x(a + (i + 1) * y); s += `<path class="og-atla" d="M${q} ${u - 1}Q${(q + w) / 2} ${u - 26} ${w} ${u - 1}"/>`; }
    return svg(300, u + (yaz ? 72 : 64), s + (a ? daire(x(a), u + 34, 7, 'og-b og-k1') : ''), `0 ile ${m} arası sayı doğrusu; ${m > 1 ? 'her bütün' : 'bütün'} ${p} eş parça${a ? `, işaret 0’dan ${a} parça sonra` : ''}${atla ? `, oradan ${Math.abs(atla)} parça ${atla > 0 ? 'ileri' : 'geri'}` : ''}`);
  },
  /** iki renkle dolan onluk kartlar: önce a, sonra b tane */
  onlukIki(a, b){ let i = 0; return V.onluk(a + b).replace(/class="og-a"/g, () => i++ < a ? 'class="og-a"' : 'class="og-b"').replace('onluk kart', `onluk kartta iki renk: ${a} ve ${b}`); },
  /** yan yana küçük tabaklar: her biri [a, b] iki renkten nesne (en çok 6) */
  tabaklar(...L){
    return svg(L.length * 74, 70, L.map(([a, b = 0], j) => { const n = a + b, x = j * 74 + 37, u = n > 3 ? Math.ceil(n / 2) : n; return daire(x, 35, 33, 'og-bos') + Array.from({ length:n }, (_, i) => { const alt = i >= u, m = alt ? n - u : u; return daire(x + ((alt ? i - u : i) - (m - 1) / 2) * 17, n > 3 ? (alt ? 44 : 26) : 35, 7, i < a ? 'og-a' : 'og-b'); }).join(''); }).join(''), L.map(([a, b = 0]) => `${a + b} nesneli tabak${b && a ? `, ${b} tanesi öbür renkte` : ''}`).join('; '));
  },
  /** üstte a, altta b nokta; eşleşenler çizgiyle bağlı */
  esle(a, b){
    const n = Math.max(a, b), L = [...Array(n).keys()];
    return svg(n * 24 + 4, 62, L.slice(0, Math.min(a, b)).map((i) => cizgi(14 + i * 24, 12, 14 + i * 24, 50)).join('') + L.map((i) => (i < a ? daire(14 + i * 24, 12, 8) : '') + (i < b ? daire(14 + i * 24, 50, 8, 'og-b') : '')).join(''), `üstte ${a}, altta ${b} nokta, birer birer eşlenmiş`);
  },
  /** alt alta şeritler, tek ölçekte: her satır [[boy, yazı], …]; yazı “?” ise aranan parça */
  bolmeler(...S){
    const T = Math.max(...S.map((L) => L.reduce((t, [n]) => t + n, 0))), W = 276;
    return svg(280, S.length * 38 - 2, S.map((L, j) => { let x = 2; return L.map(([n, y = n], i) => { const w = n / T * W, c = kare(x, 3 + j * 38, w, 30, (y === '?' ? 'og-ara' : 'og-s' + (i % 2 + 1)) + ' og-k1', 0) + yazi(x + w / 2, 18.5 + j * 38, y, 13, 'og-ys'); x += w; return c; }).join(''); }).join(''), S.map((L) => L.map(([n, y = n]) => y === '?' ? 'aranan' : y || n).join(' ile ')).join('; altında '));
  },
  /** parçalara ayrılmış alan: üstte parçalar, solda öbür çarpan, içeride çarpımlar (ölçekli değildir; yazı sığsın diye) */
  alan(P, yan){
    const bin = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), T = P.reduce((t, n) => t + n, 0), sol = bin(yan).length * 8 + 12, W = 276 - sol, en = P.map((n) => Math.max(bin(n * yan).length * 7.6 + 12, 34)), bos = W - en.reduce((t, n) => t + n, 0); if(bos < 0) return ''; // çok büyük sayılar telefona sığmaz
    let x = sol; return svg(280, 74, yazi(sol / 2, 48, bin(yan), 13, 'og-ys') + P.map((n, i) => { const w = en[i] + Math.max(0, bos) * n / T, c = yazi(x + w / 2, 11, bin(n), 13, 'og-ys') + kare(x, 23, w, 48, `og-s${i % 2 + 1} og-k1`, 0) + yazi(x + w / 2, 47.5, bin(n * yan), 13, 'og-ys'); x += w; return c; }).join(''), P.map((n) => `${n} × ${yan} = ${n * yan}`).join(', '));
  },
  /** kutudan kutuya okla giden adımlar: [sayı, işlem, sayı, işlem, …] */
  akis(L){
    const K = L.filter((_, i) => i % 2 === 0), O = L.filter((_, i) => i % 2), w = Math.max(...K.map((k) => String(k).length)) * 8.5 + 14, u = Math.max(...O.map((o) => String(o).length)) * 6.5 + 12, W = K.length * w + O.length * u;
    return svg(W + 4, 44, K.map((k, i) => { const x = 2 + i * (w + u); return kare(x, 12, w, 28, 'og-bos og-k1', 5) + yazi(x + w / 2, 26.5, k, 14, 'og-ys') + (i < O.length ? cizgi(x + w + 2, 26, x + w + u - 7, 26) + `<path d="M${x + w + u - 9} 21.5v9l7-4.5z" fill="var(--og-cizgi)"/>` + yazi(x + w + u / 2 - 1, 13, O[i], 11) : ''); }).join(''), K.map((k, i) => k + (O[i] ? `, ${O[i]}` : '')).join(', '));
  },
  /** köşeleri verilen şekil, istenirse kenar yazılarıyla: [[x, y], …], ['20 cm', …] (i. yazı i. köşeden sonrakine giden kenarın) */
  cokgen(K, Y = [], ad = 'şekil', eksen = []){
    const X = K.map((k) => k[0]), Z = K.map((k) => k[1]), p = Y.length ? 26 : 6, x0 = Math.min(...X) - p, y0 = Math.min(...Z) - (Y.length ? 16 : 6), W = Math.max(...X) + p - x0, H = Math.max(...Z) + (Y.length ? 16 : 6) - y0, mx = (Math.min(...X) + Math.max(...X)) / 2, my = (Math.min(...Z) + Math.max(...Z)) / 2;
    return svg(W, H, `<g transform="translate(${-x0} ${-y0})"><polygon class="${eksen.length ? 'og-bos' : 'og-a'} og-k1" points="${K.map((k) => k.join(',')).join(' ')}"/>` + eksen.map(([a, b, c, d]) => cizgi(a, b, c, d, 'og-eksen')).join('') + Y.map((y, i) => { const [a, b] = K[i], [c, d] = K[(i + 1) % K.length], q = (a + c) / 2, r = (b + d) / 2; return yazi(q + Math.sign(Math.round(q - mx)) * 15, r + (Math.abs(q - mx) < 2 ? Math.sign(r - my) * 9 : 0), y, 11); }).join('') + '</g>', ad);
  },
  /** Problem şeridi. x: aranan yer (boşsa hepsi yazılır).
      parca {b, p, q} bütün üstte, iki parça altta · kiyas {X:[ad,n], Y:[ad,n], f} · es {n, k, t} eş gruplar · kat {X, Y, c} */
  serit(o){
    const y = (z, v) => o.x === z ? '?' : String(v), k = (z, c) => (o.x === z ? 'og-ara' : c) + ' og-k1', W = 280;
    const kutu = (a, b, w, z, v, c) => kare(a, b, w, 30, k(z, c), 3) + yazi(a + w / 2, b + 15.5, v === undefined ? '' : y(z, v), String(v ?? '').length * 8.5 > w ? 9 : 14, 'og-ys');
    const son = (h, s, ad) => svg(W, h, s, ad).replace('class="og"', 'class="og og-serit"');
    if(o.tur === 'parca'){
      const p = Math.min(.74, Math.max(.26, o.p / o.b)) * (W - 4);
      return son(72, kutu(2, 3, W - 4, 'b', o.b, 'og-s1') + kutu(2, 37, p, 'p', o.p, 'og-s2') + kutu(2 + p, 37, W - 4 - p, 'q', o.q, 'og-s3'), `Üstte hepsi: ${y('b', o.b)}. Altta iki parça: ${y('p', o.p)} ve ${y('q', o.q)}`);
    }
    if(o.tur === 'artan'){
      const n = Math.floor(o.t / o.k), w = (W - 4) * o.k / o.t, a = (W - 4) * (o.t % o.k) / o.t;
      return son(72, kutu(2, 3, W - 4, 't', o.t, 'og-s1') + Array.from({ length:n }, (_, i) => kutu(2 + i * w, 37, w, 'k', o.k, 'og-s2')).join('') + kare(2 + n * w, 37, a, 30, 'og-ara og-k1', 3) + yazi(2 + n * w + a / 2, 52.5, '?', 14, 'og-ys'), `Üstte hepsi: ${o.t}. Altta ${n} tane ${o.k} ve artan parça`);
    }
    if(o.tur === 'es'){
      const bil = o.x !== 'n', n = bil ? o.n : 4, w = (W - 4) / n;
      return son(bil ? 72 : 90, kutu(2, 3, W - 4, 't', o.t, 'og-s1') + Array.from({ length:n }, (_, i) => !bil && i === 2 ? yazi(2 + w * 2.5, 52, '…', 18, 'og-ys') : kutu(2 + i * w, 37, w, 'k', i && o.x === 'k' ? undefined : o.k, 'og-s2')).join('') + (bil ? '' : yazi(W / 2, 80, 'kaç tane?', 12, 'og-y')),
        `Üstte hepsi: ${y('t', o.t)}. Altta ${bil ? n : 'kaç tane olduğu sorulan'} eş parça; birinde ${y('k', o.k)}`);
    }
    const L = 74, G = W - L - 2, [xa, xn] = o.X, [ya, yn] = o.Y, ad = (t, b) => { const q = t.split(' '); return t.length < 9 ? `<text class="og-y" x="0" y="${b}" font-size="12" dominant-baseline="central">${t}</text>` : q.map((z, i) => `<text class="og-y" x="0" y="${b - 6 + i * 13}" font-size="11" dominant-baseline="central">${z}</text>`).join(''); };
    if(o.tur === 'kat'){
      const c = o.x === 'c' ? 3 : o.c, w = G / c;
      return son(o.x === 'c' ? 90 : 72, ad(xa, 18) + ad(ya, 52) + (o.x === 'c' ? kutu(L, 3, G, 'X', xn, 'og-s1') : Array.from({ length:c }, (_, i) => kare(L + i * w, 3, w, 30, (o.x === 'x' ? 'og-ara' : 'og-s1') + ' og-k1', 3)).join('') + kare(L + G / 2 - 24, 7, 48, 22, 'og-plaka', 4) + yazi(L + G / 2, 18.5, y('x', xn), 14, 'og-ys')) + kutu(L, 37, w, 'y', yn, 'og-s2') + (o.x === 'c' ? yazi(L + G / 2, 80, 'kaç katı?', 12, 'og-y') : ''),
        `${xa}: ${o.x === 'c' ? xn : `${o.c} eş parça, ${y('x', xn)}`}. ${ya}: ${o.x === 'c' ? 'bir parça, ' : ''}${y('y', yn)}`);
    }
    const w = Math.min(.74, Math.max(.3, yn / xn)) * G;
    return son(72, ad(xa, 18) + ad(ya, 52) + kutu(L, 3, G, 'x', xn, 'og-s1') + kutu(L, 37, w, 'y', yn, 'og-s2') + kare(L + w, 37, G - w, 30, o.x === 'f' ? 'og-ara og-k1' : 'og-fark', 3) + yazi(L + w + (G - w) / 2, 52.5, y('f', o.f), 14, 'og-ys'), `${xa}: ${y('x', xn)}. ${ya}: ${y('y', yn)}. Aradaki fark: ${y('f', o.f)}`);
  },
  yan(...L){ return `<div class="og-yan">${L.map((x) => `<div>${x}</div>`).join('')}</div>`; },
  tabak(e1, n1, e2 = '', n2 = 0){ return `<div class="og-tabak">${Array(n1).fill(`<span>${e1}</span>`).join('')}${Array(n2).fill(`<span>${e2}</span>`).join('')}</div>`; },
  /** kutuya göre topun yeri */
  konum(y){
    if(y === 'içinde') return svg(110, 106, kare(28, 36, 44, 44, 'og-bos og-k1') + daire(50, 46, 14, 'og-b og-k1') + kare(28, 50, 44, 30, 'og-m og-k1'), 'kutu ve top');
    const p = { üstünde:[50, 22], altında:[50, 92], yanında:[92, 58] }[y];
    return svg(110, 106, (y === 'altında' ? kare(28, 34, 44, 40, 'og-m og-k1') + cizgi(32, 74, 32, 102, 'og-c') + cizgi(68, 74, 68, 102, 'og-c') : kare(28, 36, 44, 44, 'og-m og-k1')) + daire(p[0], p[1], 11, 'og-b og-k1'), 'kutu ve top');
  },
};
