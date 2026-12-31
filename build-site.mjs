#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════
   ABMATO — Site Derleyici (build-site.mjs)
   ---------------------------------------------------------------
   Çıktı: dist/
     dist/            → web/ (yeni kurumsal web sitesi: abmato.com/)
     dist/app/        → mevcut PWA uygulaması (abmato.com/app/)

   Dosyaları kopyalar, uygulamanın js modüllerini birkaç pakette toplar
   (esbuild; zayıf bağlantıda yüzden fazla istek yerine birkaç istek) ve
   yüklenebilir tek bir klasör (dist/) üretir. Kaynakta paketleme yoktur:
   depo kökü bir sunucuyla açıldığında uygulama olduğu gibi çalışır.

   Kullanım:
     node build-site.mjs
   ═══════════════════════════════════════════════════════════════ */

import { rm, cp, mkdir, readdir, stat, writeFile, readFile, rename, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as paketle } from 'esbuild';
import { generateContent } from './generate-content.mjs';
import { programDenetimi } from './scripts/program-denetimi.mjs';
import { oyunDenetimi } from './scripts/oyun-denetimi.mjs';
import { problemDenetimi } from './scripts/problem-denetimi.mjs';
import { duzeyDenetimi } from './scripts/duzey-denetimi.mjs';
import { eskiCss } from './scripts/eski-css.mjs';
import { denetleBasamak } from './scripts/basamak-denetimi.mjs';
import { yazDenetimi } from './scripts/yaz-denetimi.mjs';
import { birinciDenetimi } from './scripts/birinci-denetimi.mjs';
import { diskalkuliDenetimi } from './scripts/diskalkuli-denetimi.mjs';
import { derinDenetimi } from './scripts/derin-denetimi.mjs';
import { anDenetimi } from './scripts/an-denetimi.mjs';
import { islemDenetimi } from './scripts/islem-denetimi.mjs';
import { yanitDenetimi } from './scripts/yanit-denetimi.mjs';
import { renkDenetimi } from './scripts/renk-denetimi.mjs';
import { esitlikDenetimi } from './scripts/esitlik-denetimi.mjs';
import { basamakProgDenetimi, yabanciKodDenetimi } from './scripts/yalniz-maarif-denetimi.mjs';
import { okusayDenetimi } from './scripts/okusay-denetimi.mjs';
import { adresDenetimi, formAdresleri } from './scripts/adres-denetimi.mjs';
import { ACTIVITIES } from './js/data/activities.js';
import { HOME_TRAJ } from './js/data/home-trajectory.js';
import { MALZEME } from './js/data/malzeme.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const WEB = join(ROOT, 'web');

/* Uygulama (PWA) kök dizinden dist/app/ altına kopyalanacak dosya/klasörler */
const APP_ITEMS = [
  'index.html',
  'offline.html',
  'manifest.json',
  'service-worker.js',
  'css',
  'fonts',
  'js',
  'icons',
];

const log = (m) => process.stdout.write(`  ${m}\n`);

async function dirSize(p) {
  let total = 0;
  for (const entry of await readdir(p, { withFileTypes: true })) {
    const full = join(p, entry.name);
    if (entry.isDirectory()) total += await dirSize(full);
    else total += (await stat(full)).size;
  }
  return total;
}

/* dist içindeki .html dosyalarını topla (verilen klasörleri atla) */
async function walkHtml(dir, skip) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (skip.includes(entry.name)) continue;
      out.push(...await walkHtml(join(dir, entry.name), skip));
    } else if (entry.name.endsWith('.html')) {
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

async function main() {
  const t0 = Date.now();
  process.stdout.write('\n🌳 ABMATO site derleniyor...\n\n');

  // 0) Maarif Modeli ilişkilendirmesi bozuksa derlemeyi durdur
  const { hata } = programDenetimi();
  if (hata.length) throw new Error('Program denetimi:\n- ' + hata.join('\n- '));
  log('program ilişkilendirmesi denetlendi');
  const oyun = oyunDenetimi(20);
  if (oyun.hata.length) throw new Error('Oyun denetimi:\n- ' + oyun.hata.join('\n- '));
  const problem = problemDenetimi(40);
  if (problem.length) throw new Error('Problem denetimi:\n- ' + problem.slice(0, 20).join('\n- '));
  const yaz = yazDenetimi();
  if (yaz.length) throw new Error('Tatil planı denetimi:\n- ' + yaz.join('\n- '));
  const dk = diskalkuliDenetimi();
  if (dk.length) throw new Error('Diskalkuli rehberi denetimi:\n- ' + dk.join('\n- '));
  const birinci = birinciDenetimi();
  const an = anDenetimi();
  if (an.length) throw new Error('Günün anı denetimi:\n- ' + an.join('\n- '));
  const islem = islemDenetimi();
  if (islem.hata.length) throw new Error('İşlem anlatımı denetimi:\n- ' + islem.hata.slice(0, 20).join('\n- '));
  const yanit = yanitDenetimi(120);
  if (yanit.hata.length) throw new Error('Yanlış yanıt denetimi:\n- ' + yanit.hata.slice(0, 20).join('\n- '));
  const renk = renkDenetimi();
  if (renk.length) throw new Error('Renk denetimi:\n- ' + renk.join('\n- '));
  const esit = await esitlikDenetimi(12);
  if (esit.hata.length) throw new Error('Eşitlik denetimi:\n- ' + esit.hata.slice(0, 20).join('\n- '));
  const derin = derinDenetimi();
  if (derin.length) throw new Error('Derine inme denetimi:\n- ' + derin.join('\n- '));
  if (birinci.length) throw new Error('1. sınıfa başlarken denetimi:\n- ' + birinci.join('\n- '));
  const bsm = denetleBasamak();
  if(bsm.length) throw new Error('Evde Destek metinleri:\n' + bsm.join('\n'));
  const bp = basamakProgDenetimi();
  if (bp.hata.length) throw new Error('Basamakların program bağı:\n- ' + bp.hata.join('\n- '));
  log(`${bp.sayi} basamağın öğrenme çıktısı denetlendi`);
  const okusay = okusayDenetimi();
  if (okusay.length) throw new Error('OkuSay konuları:\n- ' + okusay.join('\n- '));
  const duzey = duzeyDenetimi();
  if (duzey.hata.length) throw new Error('Düzey denetimi:\n- ' + duzey.hata.join('\n- '));
  log(`${duzey.soru} akşam sorusu ve kolay/zor hâller denetlendi`);
  log(`${oyun.oyun} oyun, ${oyun.bilesen} süreç bileşeni denetlendi`);
  log('hikâye problemleri denetlendi');

  // 1) Temiz dist/
  if (existsSync(DIST)) await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  log('dist/ temizlendi');

  // 2) web/ → dist/ (tüm web sitesi)
  if (!existsSync(WEB)) throw new Error('web/ klasörü bulunamadı.');
  await cp(WEB, DIST, { recursive: true });
  log('web/ → dist/ kopyalandı');

  // 2·0) İçerik sayfalarını uygulama verisinden üret (etkinlikler, beceri köprüsü, sohbet)
  const contentRoutes = await generateContent(DIST);
  log(contentRoutes.length + ' içerik sayfası üretildi (uygulama verisinden)');

  // PDF'ler. Hata derlemeyi durdurur: eksik PDF'li site yayımlanmasın (yayında eski sürüm kalır)
  const { generatePdfs } = await import('./generate-pdfs.mjs');
  const pdf = await generatePdfs(DIST);
  log(pdf.individual + ' etkinlik PDF’i, malzemeler, atölye ve tatil planları üretildi');

  // Çizim sınıfları (.og-*) tek yerde durur: uygulamanın css/oyun.css dosyasından site.css'e aktarılır
  const og = (await readFile(join(ROOT, 'css/oyun.css'), 'utf8')).split('\n').filter((l) => /^(:root\{--og|\.og[-{ >]|\.etk-cizim|\.rhb)/.test(l));
  await appendFile(join(DIST, 'assets/css/site.css'), '\n/* css/oyun.css içinden */\n.etk-cizim,.rhb-ic,.rhb-oyku{--text:var(--ink);--text2:var(--ink-2);--ff-body:var(--ff);--border:var(--line);--border2:var(--line-2);--amber-a:var(--amber-soft);--t-xs:.8rem;--t-sm:.95rem;--t-xl:1.3rem;--t-md:1rem;--t-lg:1.1rem;--r-md:14px;--teal:var(--green);--teal-d:var(--green-d);--teal-a:var(--green-50)}\n' + og.join('\n') + '\n.acc[open] .rhb-kanit:not([open]) summary::after{content:"+"}\n.acc .rhb-kanit summary{padding-inline:0}\n.rhb-dene .btn{background:var(--surface);border:1px solid var(--line-2)}\n');

  // Eski telefonlar için kısa CSS adları açılır (uygulamanınki 3. adımda)
  const cssAc = async (f) => writeFile(f, eskiCss(await readFile(f, 'utf8')), 'utf8');
  await cssAc(join(DIST, 'assets/css/site.css'));

  // 2a) Varlık sürümleme (cache-busting): site.css / site.js → içerik hash'li ad
  // Böylece her içerik değişiminde URL değişir; dosya eskimez (saklama süresi: web/_headers).
  const assetMap = {};
  for (const rel of ['assets/css/site.css', 'assets/js/site.js', 'assets/js/okuma.js']) {
    const full = join(DIST, rel);
    if (!existsSync(full)) continue;
    const hash = createHash('sha256').update(await readFile(full)).digest('hex').slice(0, 10);
    const hashedRel = rel.replace(/\.(css|js)$/, '.' + hash + '.$1');
    await rename(full, join(DIST, hashedRel));
    assetMap['/' + rel] = '/' + hashedRel;
  }
  log('varlıklar sürümlendi: ' + Object.values(assetMap).map((v) => v.split('/').pop()).join(', '));

  // 2b) Ortak parçaları enjekte et: <!--#head-->, <!--#header-->, <!--#footer-->
  const partialsDir = join(DIST, '_partials');
  const partials = {};
  for (const name of ['head', 'header', 'footer']) {
    partials[name] = (await readFile(join(partialsDir, name + '.html'), 'utf8')).trim();
  }
  // Temiz URL: yalnızca kendi sayfa slug'larımızdaki .html'i kaldır (dış linkler korunur)
  const PAGE_SLUGS = /\/(index|hakkinda|bilim|ozellikler|diskalkuli|ebeveyn|kaynaklar|gizlilik|404)\.html\b/g;
  const cleanUrls = (s) => s.replace(PAGE_SLUGS, (m, slug) => (slug === 'index' ? '/' : '/' + slug));

  const htmlFiles = await walkHtml(DIST, ['app', '_partials', 'assets']);
  for (const file of htmlFiles) {
    let html = await readFile(file, 'utf8');
    html = cleanUrls(html
      .replace(/<!--\s*#head\s*-->/g, partials.head)
      .replace(/<!--\s*#header\s*-->/g, partials.header)
      .replace(/<!--\s*#footer\s*-->/g, partials.footer))
      .replace(/\{\{ETKINLIK\}\}/g, ACTIVITIES.length)
      .replace(/\{\{OYUN\}\}/g, oyun.oyun).replace(/\{\{AKSAM\}\}/g, duzey.soru);
    for (const [from, to] of Object.entries(assetMap)) html = html.split(from).join(to);
    html = html.replace(/ style="[^"]*"|<style>[\s\S]*?<\/style>/g, eskiCss);
    await writeFile(file, html, 'utf8');
  }
  const llms = join(DIST, 'llms.txt');
  await writeFile(llms, (await readFile(llms, 'utf8')).replace(/\{\{ETKINLIK\}\}/g, ACTIVITIES.length).replace(/\{\{MALZEME\}\}/g, Object.keys(MALZEME).length).replace(/\{\{OYUN\}\}/g, oyun.oyun).replace(/\{\{AKSAM\}\}/g, duzey.soru), 'utf8');
  await rm(partialsDir, { recursive: true, force: true });
  log(htmlFiles.length + ' sayfa: ortak parça + temiz URL');

  // 3) Uygulama → dist/app/
  const appOut = join(DIST, 'app');
  await mkdir(appOut, { recursive: true });
  let copied = 0;
  for (const item of APP_ITEMS) {
    const src = join(ROOT, item);
    if (!existsSync(src)) { log(`⚠ atlandı (yok): ${item}`); continue; }
    await cp(src, join(appOut, item), { recursive: true });
    copied++;
  }
  for (const f of await readdir(join(appOut, 'css'))) if (f.endsWith('.css')) await cssAc(join(appOut, 'css', f));
  log(`uygulama → dist/app/ kopyalandı (${copied} öğe)`);

  // Basamak verisinin uygulamaya inen kopyasında yalnız ekranda kullanılan alanlar durur (öbürleri ekibin başka uygulamalarıyla ortak veridir)
  await writeFile(join(appOut, 'js/data/home-trajectory.js'), 'export const HOME_TRAJ = ' + JSON.stringify({ trajectories: Object.fromEntries(Object.entries(HOME_TRAJ.trajectories).map(([k, t]) => [k, { levels: t.levels.map(({ order, gunluk, oyun: o, yaprak }) => ({ order, gunluk, oyun: o, yaprak })) }])) }) + ';\n', 'utf8');

  // 3a) js modülleri paketlenir. import() ile çağrılan ekranlar ayrı parça olur, gerekince iner.
  //     Yeni bir modül service-worker.js listesine yazılmadıysa derleme durur (liste kaynaktan çalışırken de kullanılır).
  const jsKok = join(appOut, 'js'), swKaynak = await readFile(join(appOut, 'service-worker.js'), 'utf8');
  const pak = await paketle({ entryPoints:[join(jsKok, 'main.js')], bundle:true, splitting:true, format:'esm', target:'es2019', charset:'utf8', minifyWhitespace:true, minifySyntax:true, outdir:join(appOut, 'paket'), chunkNames:'p-[name]-[hash]', metafile:true, logLevel:'warning' });
  for (const g of Object.keys(pak.metafile.inputs)) { const y = '.' + join(process.cwd(), g).slice(appOut.length).replaceAll('\\', '/'); if (!swKaynak.includes(`'${y}'`)) throw new Error(`service-worker.js CORE_ASSETS içinde yok: ${y}`); }
  // iOS 16.4 öncesi geriye bakan düzenli ifadeyi okuyamaz; bir tane bile olsa uygulama hiç açılmaz.
  for (const f of await readdir(join(appOut, 'paket'))) if (/\(\?<[=!]/.test(await readFile(join(appOut, 'paket', f), 'utf8'))) throw new Error(`eski iPhone’da açılmaz: ${f} içinde (?<= ya da (?<! var`);
  const cikti = Object.entries(pak.metafile.outputs).map(([k, v]) => ({ ad:k.split('/').pop(), v }));
  const ana = cikti.find((x) => x.ad === 'main.js'), onceden = new Set();
  const izle = (x) => { for (const i of x.v.imports) if (i.kind === 'import-statement') { const ad = i.path.split('/').pop(); if (!onceden.has(ad)) { onceden.add(ad); izle(cikti.find((c) => c.ad === ad)); } } };
  izle(ana);
  // Veri modülleri kalır (denemeler okur); öbürleri paketin içindedir
  for (const e of await readdir(jsKok)) if (!['data', 'core'].includes(e)) await rm(join(jsKok, e), { recursive:true });
  for (const { ad } of cikti) await rename(join(appOut, 'paket', ad), join(jsKok, ad));
  await rm(join(appOut, 'paket'), { recursive:true });
  const swIlk = swKaynak.replace(/^ *'\.\/js\/.*\n/gm, '').replace(/( *'\.\/icons\/icon\.svg',)/, `${cikti.map(({ ad }) => `  './js/${ad}',`).join('\n')}\n$1`);
  await writeFile(join(appOut, 'service-worker.js'), swIlk, 'utf8');
  const ix = join(appOut, 'index.html');
  await writeFile(ix, (await readFile(ix, 'utf8')).replace(/(?=<link rel="stylesheet" href="css\/tokens\.css">)/, ['main.js', ...onceden].map((ad) => `<link rel="modulepreload" href="js/${ad}">\n`).join('')), 'utf8');
  log(`js paketlendi: ${cikti.map(({ ad, v }) => `${ad.replace(/-[A-Z0-9]{8}\.js$/, '')} ${Math.round(v.bytes / 1024)}`).join(' · ')} KB`);

  // 3b) js/ ve css/ içerik özetli klasöre taşınır: yayım sırasında eski ve yeni dosyalar birbirine karışmaz,
  //     service worker sürümü de kendiliğinden değişir (service-worker.js içindeki elle yazılan sürüm yalnız yerelde kullanılır).
  const dosyalar = [];
  const topla = async (d) => { for (const e of (await readdir(d, { withFileTypes: true })).sort((a, b) => (a.name < b.name ? -1 : 1))) { const f = join(d, e.name); if (e.isDirectory()) await topla(f); else dosyalar.push(f); } };
  for (const k of ['css', 'js']) await topla(join(appOut, k));
  const ozet = createHash('sha256');
  for (const f of [...dosyalar, join(appOut, 'index.html'), join(appOut, 'service-worker.js')]) ozet.update(f.slice(appOut.length)).update(await readFile(f));
  const surum = ozet.digest('hex').slice(0, 10), yeni = `s/${surum}`;
  await mkdir(join(appOut, 's', surum), { recursive: true });
  for (const k of ['css', 'js']) await rename(join(appOut, k), join(appOut, 's', surum, k));
  for (const f of ['index.html', 'offline.html']) {
    const p = join(appOut, f);
    await writeFile(p, (await readFile(p, 'utf8')).replace(/(href|src)="(css|js)\//g, `$1="${yeni}/$2/`), 'utf8');
  }
  const sw = join(appOut, 'service-worker.js'), swEski = await readFile(sw, 'utf8');
  const swYeni = swEski.replace(/'\.\/(css|js)\//g, `'./${yeni}/$1/`).replace(/const CACHE_VERSION = '[^']*'/, `const CACHE_VERSION = '${surum}'`);
  if (!swYeni.includes(`CACHE_VERSION = '${surum}'`)) throw new Error('service-worker.js: CACHE_VERSION bulunamadı');
  for (const f of dosyalar) { const g = '.' + f.slice(appOut.length).replaceAll('\\', '/'); if (/\.css$/.test(g) && !swEski.includes(`'${g}'`)) throw new Error(`service-worker.js CORE_ASSETS içinde yok: ${g}`); }
  await writeFile(sw, swYeni, 'utf8');
  log('uygulama dosyaları sürümlendi: ' + yeni);

  // 3c) Yayımlanacak hiçbir dosyada başka bir programın kodu ya da adı kalmasın
  const yk = await yabanciKodDenetimi(DIST);
  if (yk.hata.length) throw new Error(`Yalnız Maarif Modeli (${yk.hata.length}):\n- ` + yk.hata.slice(0, 25).join('\n- '));
  log(`${yk.dosya} dosyada yalnız Maarif Modeli kodları var`);

  // 4) Build damgası
  await writeFile(
    join(DIST, 'build.txt'),
    `ABMATO build\nUTC: ${new Date().toISOString()}\n`,
    'utf8'
  );

  // 5) Sitemap.xml — statik sayfalar + üretilen içerik rotaları (etkinlik detayları dâhil)
  const BASE = ['/', '/hakkinda', '/bilim', '/ozellikler', '/diskalkuli', '/ebeveyn', '/kaynaklar', '/gizlilik', '/app/'];
  const lastmod = new Date().toISOString().slice(0, 10);
  const allRoutes = [...BASE, ...contentRoutes];
  const sm =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    allRoutes.map((r) => `  <url><loc>https://abmato.com${r}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n') +
    '\n</urlset>\n';
  await writeFile(join(DIST, 'sitemap.xml'), sm, 'utf8');
  log(allRoutes.length + ' URL ile sitemap.xml güncellendi');

  // 6) Daha önce yayımlanmış bütün adresler hâlâ bir yere varıyor mu?
  formAdresleri(DIST);
  const adres = adresDenetimi(DIST);
  if (adres.hata.length) throw new Error('Yayımlanmış adresler:\n- ' + adres.hata.slice(0, 25).join('\n- '));
  log(`yayımlanmış ${adres.sayi} adres açılıyor` + (adres.yeni.length ? ` · listeye eklenecek ${adres.yeni.length} yeni adres: node scripts/adres-denetimi.mjs yaz` : ''));

  const size = (await dirSize(DIST)) / (1024 * 1024);
  process.stdout.write(
    `\n✅ Tamam — dist/ hazır (${size.toFixed(1)} MB) · ${Date.now() - t0}ms\n` +
    `   Dağıt:  wrangler pages deploy dist --project-name abmato\n\n`
  );
}

main().catch((e) => { console.error('\n❌ Build hatası:', e.message); process.exit(1); });
