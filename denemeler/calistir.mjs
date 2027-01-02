/* ABMATO denemeleri: önce `npm run build`, sonra `npm test`.
   dist/ klasörünü yerel sunucuda açar, denemeleri aynı anda çalıştırır, her birinin son satırlarını yazar.
   Playwright ve Chromium kurulu olmalı. Ekran görüntüleri /tmp/abmato-ekran altına düşer.
   Tek deneme: npm test -- yol   ·   Canlı site (yalnız destekleyenler): node denemeler/yol.cjs https://abmato.com */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURA = dirname(fileURLToPath(import.meta.url)), DIST = join(BURA, '..', 'dist'), PORT = 8123;
const TUR = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.pdf':'application/pdf', '.woff2':'font/woff2', '.webmanifest':'application/manifest+json', '.txt':'text/plain; charset=utf-8', '.xml':'application/xml' };
const DENEME = {
  sade:['sade.cjs'], okusay:['okusay.cjs'],
  hata:['hata.cjs'], maymun:['maymun.cjs'], yer:['yer.cjs'], genis:['genis.cjs'], diskalkuli:['diskalkuli.cjs'], kisa:['kisa.cjs'], cocuk:['cocuk.cjs'], taze:['taze.cjs'], ara:['ara.cjs'], kayit:['kayit.cjs'], eski:['eski.cjs'], kullanim:['kullanim.cjs'], basamak:['basamak.cjs'], kagit:['kagit.cjs'], benzer:['benzer.cjs'], nasildi:['nasildi.cjs'], gelisim:['gelisim.cjs'], ozet:['ozet.cjs'], okuma:['okuma.cjs'], kurulum:['kurulum.cjs'], yanlis:['yanlis.cjs'], donus:['donus.cjs'], an:['an.cjs'], guven:['guven.cjs'], rehber:['rehber.cjs'], masa:['masa.cjs'], yol:['yol.cjs'], suzgec:['suzgec.cjs'], problem:['problem.cjs'], dogru:['dogru.cjs'], yaz:['yaz.cjs'], yariyil:['yariyil.cjs'], birinci:['birinci.cjs'], derin:['derin.cjs'], gecis:['gecis.cjs'], hatirlat:['hatirlat.cjs'], aksam:['aksam.cjs'], program:['program.cjs'], yeni:['yeni.cjs'], girissiz:['girissiz.cjs'], dar:['dar.cjs'], site:['web.cjs'],
  'oyun-oo':['oyunlar.cjs', '390', '0', '0', '0', 'MAB'], 'oyun-1':['oyunlar.cjs', '320', '1', '1', '0', 'MAT.1'], 'oyun-2':['oyunlar.cjs', '390', '0', '0', '0', 'MAT.2'], 'oyun-3':['oyunlar.cjs', '320', '1', '1', '0', 'MAT.3'], 'oyun-4':['oyunlar.cjs', '390', '0', '0', '0', 'MAT.4'],
};
const sunucu = createServer(async (q, r) => {
  let y = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if(y.endsWith('/')) y += 'index.html';
  for(const a of [y, y + '.html']) try { const v = await readFile(join(DIST, normalize(a))); r.writeHead(200, { 'content-type':TUR[extname(a)] || 'application/octet-stream' }); return r.end(v); } catch { /* sıradaki */ }
  r.writeHead(404); r.end();
});
await mkdir('/tmp/abmato-ekran', { recursive:true });
const benim = await new Promise((ok) => { sunucu.once('error', () => ok(false)); sunucu.listen(PORT, () => ok(true)); });
if(!benim) console.log(`${PORT} zaten açık; oradaki sürüm deneniyor.`);
/* web.cjs: Google doğrulama dosyasında künye bulunmaması beklenir */
const temiz = (c) => c.replace(/sorun 1 \[ '\/google[^\]]*\]/, 'sorun 0');
const kotu = (c) => /HATA|kaldı \[\s*[^\]\s]|hata \[\s*[^\]\s]|kırık \[\s*[^\]\s]|sorun [1-9]|TimeoutError|✗|Error:/.test(temiz(c));
const sec = process.argv.slice(2), L = Object.entries(DENEME).filter(([k]) => !sec.length || sec.includes(k));
const bir = ([ad, [dosya, ...arg]]) => new Promise((ok) => {
  let c = ''; const p = spawn(process.execPath, [join(BURA, dosya), ...arg], { cwd:BURA }), z = setTimeout(() => { c += '\nHATA süre doldu'; p.kill(); }, 150000);
  p.stdout.on('data', (d) => { c += d; }); p.stderr.on('data', (d) => { c += d; });
  p.on('close', (kod) => { clearTimeout(z); const k = kod || kotu(c); console.log(`${k ? '✗' : '✓'} ${ad}: ${temiz(c).trim().split('\n').slice(k ? -12 : -1).join('\n').slice(0, k ? 2500 : 160)}`); ok(!!k); });
});
const kuyruk = [...L], sonuc = [];
await Promise.all(Array.from({ length:6 }, async () => { while(kuyruk.length) sonuc.push(await bir(kuyruk.shift())); }));
sunucu.close();
console.log(`${sonuc.filter((x) => !x).length} / ${L.length} deneme temiz`);
process.exit(sonuc.some(Boolean) ? 1 : 0);
