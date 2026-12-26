/* ═══════════════════════════════════════════════════════════════
   ABMATO — Etkinlik PDF Üreticisi (generate-pdfs.mjs)
   • Her etkinlik için yapılandırılmış, yazdırılabilir A4 PDF
   • Her kategori için "toplu" PDF (kategori/<key>.pdf)
   • Vektör logo (PNG gömülmez → dosya şişmez) + QR kod (sayfaya link)
   pdfkit + Arial (Türkçe). Emoji yok (Arial color-emoji içermez).
   ═══════════════════════════════════════════════════════════════ */

import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ETK_DUZEY, ETK_DIKKAT } from './js/data/etkinlik-duzey.js';
import { ATOLYE, masaEtkinlik } from './ogretmen-icerik.mjs';
import { MALZEME } from './js/data/malzeme.js';
import { MALZEME_SET, SAYFA, sayfaPdf, sayfaSvg } from './malzeme-cizim.mjs';
import { ACTIVITIES } from './js/data/activities.js';

// Font: Windows'ta Arial; Linux/CI (GitHub Actions, Cloudflare build) ve macOS'ta ilk bulunan
// Türkçe kapsamlı sans-serif (Liberation Sans metrik olarak Arial'a eş, DejaVu Sans yedek).
const FONT_CANDIDATES = [
  ['C:/Windows/Fonts/arial.ttf', 'C:/Windows/Fonts/arialbd.ttf'],
  ['/Library/Fonts/Arial.ttf', '/Library/Fonts/Arial Bold.ttf'],
  ['/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'],
  ['/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf', '/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf'],
  ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'],
];
const fontPair = FONT_CANDIDATES.find(([r, b]) => existsSync(r) && existsSync(b));
const [FONT_REG, FONT_BOLD] = fontPair || FONT_CANDIDATES[0];
const SITE = 'https://abmato.com';

const CAT = {
  number_sense: 'Sayı & İşlem', geometry: 'Geometri', measurement: 'Ölçme', patterns: 'Örüntü & Cebir',
  problem_solving: 'Problem Kurma', daily_life: 'Günlük Hayat', spatial_reasoning: 'Uzamsal Düşünme',
  kitchen: 'Mutfak Lab', market: 'Market Matematiği', time: 'Zaman & Planlama', game: 'Aile Oyunları', nature: 'Doğa & Açık Hava',
};
const AGE = { preschool: 'Okul Öncesi', grade_1: '1. Sınıf', grade_2: '2. Sınıf', grade_3: '3. Sınıf', grade_4: '4. Sınıf' };
const DIFF = { easy: 'Kolay', medium: 'Orta', hard: 'Zor' };

const GREEN = '#1B5E20', GREEN2 = '#2E7D32', LEAF = '#E8F5E9', INK = '#182219', INK2 = '#37433C',
  MUT = '#6B6259', AMBER_BG = '#FBF1DD', AMBER_INK = '#7a531a', LINE = '#cfe3d1';

const clean = (s) => String(s == null ? '' : s).replace(/→/g, '->').replace(/[↗➜]/g, '->');

/* QR önbelleği (aynı etkinlik birden çok PDF'te geçebilir) */
const qrCache = new Map();
async function qrFor(url) {
  if (!qrCache.has(url)) {
    qrCache.set(url, await QRCode.toBuffer(url, { margin: 0, width: 220, color: { dark: '#1B5E20', light: '#FFFFFF' } }));
  }
  return qrCache.get(url);
}

/* Vektör logo: yeşil yuvarlatılmış kare + beyaz "A" */
function logoMark(doc, x, y, s) {
  doc.roundedRect(x, y, s, s, s * 0.22).fill(GREEN);
  doc.font('bold').fontSize(s * 0.64).fillColor('#fff').text('A', x, y + s * 0.18, { width: s, align: 'center', lineBreak: false });
}

function pill(doc, x, y, text, maxRight) {
  const padX = 8, h = 16;
  const pw = doc.font('bold').fontSize(8.5).widthOfString(text) + padX * 2;
  if (x + pw > maxRight) return null;
  doc.roundedRect(x, y, pw, h, 8).fillAndStroke('#EAF4EB', LINE);
  doc.fillColor(GREEN).font('bold').fontSize(8.5).text(text, x + padX, y + 4.5, { lineBreak: false });
  return pw;
}

function box(doc, x, y, w, text, bg, ink) {
  const padX = 12, padY = 10;
  doc.font('reg').fontSize(10.5);
  const th = doc.heightOfString(text, { width: w - padX * 2 });
  const h = th + padY * 2;
  let yy = y;
  if (yy + h > doc.page.height - 64) { doc.addPage(); yy = doc.y; }
  doc.roundedRect(x, yy, w, h, 9).fill(bg);
  doc.fillColor(ink).font('reg').fontSize(10.5).text(text, x + padX, yy + padY, { width: w - padX * 2 });
  doc.y = yy + h;
}

function heading(doc, t, ML) {
  doc.moveDown(0.8);
  if (doc.y > doc.page.height - 110) doc.addPage();
  doc.font('bold').fontSize(11.5).fillColor(GREEN).text(t, ML, doc.y, { characterSpacing: 0.6 });
  doc.moveDown(0.35);
}

/* Bir etkinliğin içeriğini (header + gövde) verilen doc'a yazar */
async function renderActivity(doc, a, ML, W) {
  const qr = await qrFor(`${SITE}/etkinlikler/${a.id}`);
  const top = 42, s = 28, qs = 50;

  logoMark(doc, ML, top - 2, s);
  doc.font('bold').fontSize(13).fillColor(GREEN).text('ABMATO', ML + s + 9, top, { lineBreak: false });
  doc.font('reg').fontSize(8.5).fillColor(MUT).text('Anne-Baba Matematik Okulu', ML + s + 9, top + 15, { lineBreak: false });
  doc.image(qr, ML + W - qs, top - 6, { width: qs, height: qs });
  // Karekodun solunda, okunur boyda iki satır; çizgiye ve koda değmez
  ['Telefon kamerasıyla okutun,', 'etkinliğin sayfası açılsın.'].forEach((t, i) => doc.font('reg').fontSize(9).fillColor(MUT).text(t, ML + W - qs - 170, top + 8 + i * 12, { width: 162, align: 'right', lineBreak: false }));
  doc.moveTo(ML, top + 50).lineTo(ML + W, top + 50).lineWidth(1).strokeColor(LINE).stroke();

  doc.y = top + 64;
  doc.font('bold').fontSize(9).fillColor(GREEN2).text((CAT[a.category] || a.category).toUpperCase(), ML, doc.y, { characterSpacing: 0.6 });
  doc.moveDown(0.25);
  doc.font('bold').fontSize(22).fillColor(INK).text(clean(a.title), ML, doc.y, { width: W });
  doc.moveDown(0.35);
  doc.font('reg').fontSize(11.5).fillColor(INK2).text(clean(a.desc), { width: W });

  doc.moveDown(0.7);
  const metas = [
    a.ageGroups.map((g) => AGE[g] || g).join(', '),
    `${a.dur} dakika`,
    a.difficulty ? `Zorluk: ${DIFF[a.difficulty] || a.difficulty}` : null,
    a.anxFriendly ? 'Kaygı dostu' : null,
    a.dysc ? 'Diskalkuli dostu' : null,
  ].filter(Boolean);
  let px = ML, py = doc.y;
  for (const m of metas) {
    let pw = pill(doc, px, py, m, ML + W);
    if (pw === null) { px = ML; py += 21; pw = pill(doc, px, py, m, ML + W); }
    px += pw + 6;
  }
  doc.y = py + 16;

  if (a.materials && a.materials.length) {
    heading(doc, 'MALZEMELER', ML);
    doc.font('reg').fontSize(10.5).fillColor(INK2);
    for (const m of a.materials) doc.text('•   ' + clean(m), ML + 4, doc.y, { width: W - 4 });
  }

  if (ETK_DIKKAT[a.id]) { heading(doc, 'DİKKAT', ML); box(doc, ML, doc.y, W, clean(ETK_DIKKAT[a.id]), AMBER_BG, AMBER_INK); }

  heading(doc, 'ADIMLAR', ML);
  doc.fontSize(10.5);
  a.steps.forEach((st, i) => {
    if (doc.y > doc.page.height - 80) doc.addPage();
    doc.font('bold').fillColor(GREEN2).text(`${i + 1}.   `, ML + 2, doc.y, { continued: true, width: W });
    doc.font('reg').fillColor(INK2).text(clean(st));
    doc.moveDown(0.18);
  });

  heading(doc, 'KOÇLUK İPUCU', ML);
  box(doc, ML, doc.y, W, clean(a.tip), AMBER_BG, AMBER_INK);

  const dz = ETK_DUZEY[a.id];
  if (dz) {
    heading(doc, 'ZOR YA DA KOLAY GELDİYSE', ML);
    for (const [ad, m] of [['Zor geldiyse: ', dz[0]], ['Kolay geldiyse: ', dz[1]]]) {
      doc.font('bold').fontSize(10.5).fillColor(GREEN2).text(ad, ML + 2, doc.y, { continued: true, width: W });
      doc.font('reg').fillColor(INK2).text(clean(m));
      doc.moveDown(0.18);
    }
  }

  if (a.sesAlt) {
    heading(doc, 'HER BÜTÇEYE UYGUN', ML);
    box(doc, ML, doc.y, W, clean(a.sesAlt), LEAF, GREEN);
  }
  const kodlar = [...(a.tymm_oo || []), ...(a.tymm_outcomes || [])];
  if (kodlar.length) {
    heading(doc, 'OKULDAKİ KARŞILIĞI (MAARİF MODELİ, 2026)', ML);
    doc.font('reg').fontSize(9.5).fillColor(MUT).text(kodlar.join('    ·    '), ML, doc.y, { width: W });
  }
}

function drawFooters(doc, ML, W, leftText) {
  const range = doc.bufferedPageRange();
  const H = doc.page.height;
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(range.start + i);
    doc.page.margins.bottom = 0;
    doc.moveTo(ML, H - 48).lineTo(ML + W, H - 48).lineWidth(0.6).strokeColor(LINE).stroke();
    doc.font('bold').fontSize(8.5).fillColor(GREEN)
      .text('Prof. Dr. Yılmaz Mutlu · Güldane Atmaca', ML, H - 42, { width: W, align: 'center', lineBreak: false });
    doc.font('reg').fontSize(7.5).fillColor(MUT)
      .text(`${leftText}   ·   ABMATO · HÇMÖ   ·   "Herkes Matematik Öğrenebilir"`,
        ML, H - 30, { width: W, align: 'center', lineBreak: false });
  }
}

function newDoc(title) {
  return new PDFDocument({
    size: 'A4', margin: 50, bufferPages: true,
    info: { Title: clean(title), Author: 'ABMATO · HÇMÖ · Prof. Dr. Yılmaz Mutlu, Güldane Atmaca', Subject: 'Evde matematik etkinliği' },
  });
}

function finalize(doc, outPath) {
  return new Promise((resolve, reject) => {
    const out = createWriteStream(outPath);
    doc.pipe(out);
    out.on('finish', resolve);
    out.on('error', reject);
    doc.end();
  });
}

async function activityPdf(a, outPath) {
  const doc = newDoc(`${a.title} — ABMATO`);
  doc.registerFont('reg', FONT_REG); doc.registerFont('bold', FONT_BOLD);
  const ML = doc.page.margins.left, W = doc.page.width - ML - doc.page.margins.right;
  await renderActivity(doc, a, ML, W);
  drawFooters(doc, ML, W, `abmato.com/etkinlikler/${a.id}`);
  await finalize(doc, outPath);
}

/* Aile atölyesi: plan · davet ve ev kartları · masa kartları */
async function atolyePdf(outPath) {
  const doc = newDoc('Aile matematik atölyesi — ABMATO');
  doc.registerFont('reg', FONT_REG); doc.registerFont('bold', FONT_BOLD);
  const ML = doc.page.margins.left, W = doc.page.width - ML - doc.page.margins.right;
  const baslik = (t, alt) => {
    logoMark(doc, ML, 50, 30);
    doc.font('bold').fontSize(20).fillColor(INK).text(t, ML + 42, 50, { width: W - 42 });
    doc.font('reg').fontSize(11).fillColor(INK2).text(alt, ML + 42, doc.y + 2, { width: W - 42 });
    doc.y = Math.max(doc.y, 84) + 8;
  };
  const maddeler = (L) => {
    for (const m of L) {
      const y = doc.y;
      doc.font('reg').fontSize(10.5).fillColor(GREEN2).text('•', ML + 2, y, { lineBreak: false });
      doc.fillColor(INK2).text(m, ML + 14, y, { width: W - 14 });
      doc.moveDown(0.25);
    }
  };

  baslik('40 dakikalık aile atölyesi', ATOLYE.amac);
  heading(doc, 'AKIŞ', ML);
  for (const [dk, ad, ne] of ATOLYE.akis) {
    const y = doc.y;
    doc.font('bold').fontSize(10.5).fillColor(GREEN2).text(`${dk} dk`, ML, y, { width: 60 });
    doc.font('bold').fillColor(INK).text(ad, ML + 66, y, { width: W - 66 });
    doc.font('reg').fillColor(INK2).text(ne, ML + 66, doc.y, { width: W - 66 });
    doc.moveDown(0.45);
  }
  heading(doc, 'HAZIRLIK', ML); maddeler(ATOLYE.hazirlik);
  heading(doc, 'DİKKAT EDİN', ML); maddeler(ATOLYE.dikkat);
  heading(doc, 'BİR HAFTA SONRA', ML); doc.font('reg').fontSize(10.5).fillColor(INK2).text(ATOLYE.son, ML, doc.y, { width: W });

  doc.addPage(); baslik('Davet ve ev kartları', 'Daveti düzenleyip gönderin. Ev kartlarını kesip her aileye bir tane verin.');
  box(doc, ML, doc.y, W, ATOLYE.davet, LEAF, INK); doc.y += 14;
  const kh = 148, kw = (W - 14) / 2, y0 = doc.y;
  for (let i = 0; i < 6; i++) {
    const x = ML + (i % 2) * (kw + 14), y = y0 + Math.floor(i / 2) * (kh + 12);
    doc.roundedRect(x, y, kw, kh, 8).dash(4, { space: 3 }).lineWidth(0.8).strokeColor(MUT).stroke().undash();
    doc.font('bold').fontSize(12.5).fillColor(GREEN).text('Evde birlikte 10 dakika', x + 12, y + 12, { width: kw - 24 });
    doc.font('reg').fontSize(9.5).fillColor(INK2).text('Seçtiğimiz etkinlik:', x + 12, y + 36).text('Günümüz ve saatimiz:', x + 12, y + 68);
    for (const c of [60, 92]) doc.moveTo(x + 12, y + c).lineTo(x + kw - 12, y + c).lineWidth(0.6).strokeColor(MUT).stroke();
    doc.font('bold').fontSize(9.5).fillColor(INK).text('Sorun, bekleyin, dinleyin.', x + 12, y + 100, { width: kw - 72 });
    doc.font('reg').fillColor(INK2).text('Yanlış bulursa: “Nasıl buldun?”\nabmato.com', x + 12, y + 113, { width: kw - 72 });
    doc.image(await qrFor(SITE + '/app/'), x + kw - 56, y + kh - 52, { width: 42 });
  }

  for (const [ad, L] of ATOLYE.masalar) {
    doc.addPage(); baslik(`Masa kartları: ${ad}`, 'Kesin, her masaya birini koyun.');
    const h = 160, ust = doc.y;
    for (const [i, id] of L.entries()) {
      const a = masaEtkinlik(id), y = ust + i * (h + 8), w = W - 90;
      doc.roundedRect(ML, y, W, h, 8).dash(4, { space: 3 }).lineWidth(0.8).strokeColor(MUT).stroke().undash();
      doc.font('bold').fontSize(13).fillColor(GREEN).text(clean(a.title), ML + 12, y + 10, { width: w });
      doc.font('reg').fontSize(10).fillColor(MUT).text(clean((a.materials || []).join(' · ')), ML + 12, doc.y + 1, { width: w });
      doc.moveDown(0.3);
      a.steps.forEach((s, k) => { doc.font('reg').fontSize(10.8).fillColor(INK2).text(`${k + 1}. ${clean(s)}`, ML + 12, doc.y, { width: w }); });
      if (doc.y > y + h - 6) throw new Error(`Atölye masa kartı taşıyor: ${id}`);
      doc.image(await qrFor(`${SITE}/etkinlikler/${id}`), ML + W - 66, y + 14, { width: 52 });
    }
  }
  drawFooters(doc, ML, W, 'abmato.com/ogretmenler/aile-atolyesi');
  await finalize(doc, outPath);
}

/* Yazdır, kes, oyna: her malzeme ayrı PDF; yaş grupları için toplu set */
async function malzemePdf(L, ad, adres, outPath) {
  const doc = newDoc(`${ad} — ABMATO`);
  doc.registerFont('reg', FONT_REG); doc.registerFont('bold', FONT_BOLD);
  const sol = 40, W = doc.page.width - 80;
  let ilk = true;
  for (const key of L) for (const s of SAYFA[key]()) {
    if (!ilk) doc.addPage();
    ilk = false;
    doc.page.margins.bottom = 0;
    logoMark(doc, sol, 36, 28);
    doc.font('bold').fontSize(16).fillColor(INK).text(MALZEME[key].ad, sol + 38, 37, { lineBreak: false });
    doc.font('reg').fontSize(10).fillColor(INK2).text(s.not, sol + 38, 57, { lineBreak: false });
    sayfaPdf(doc, s);
  }
  drawFooters(doc, sol, W, adres);
  await finalize(doc, outPath);
}
export async function generatePdfs(DIST) {
  if (!existsSync(FONT_REG)) {
    console.warn('  ⚠ PDF atlandı: Arial fontu bulunamadı (' + FONT_REG + ')');
    return { individual: 0 };
  }
  // Yalnızca bireysel (tek etkinlik) PDF'ler — toplu/kategori indirme bilinçli olarak yok.
  const dir = join(DIST, 'etkinlikler');
  await mkdir(dir, { recursive: true });
  let n = 0;
  for (const a of ACTIVITIES) { await activityPdf(a, join(dir, `${a.id}.pdf`)); n++; }
  await mkdir(join(DIST, 'ogretmenler'), { recursive: true });
  await atolyePdf(join(DIST, 'ogretmenler', 'aile-atolyesi.pdf'));
  const mdir = join(DIST, 'malzemeler');
  await mkdir(mdir, { recursive: true });
  for (const key of Object.keys(MALZEME)) {
    await malzemePdf([key], MALZEME[key].ad, 'abmato.com/malzemeler', join(mdir, key + '.pdf'));
    await writeFile(join(mdir, key + '.svg'), sayfaSvg(SAYFA[key]()[0], MALZEME[key].ad));
  }
  for (const m of MALZEME_SET) await malzemePdf(m.L, m.ad, 'abmato.com/malzemeler', join(mdir, m.slug + '.pdf'));
  return { individual: n };
}

/* Doğrudan çalıştırılırsa test üret */
if (process.argv[1] && process.argv[1].endsWith('generate-pdfs.mjs')) {
  const testDir = join(process.cwd(), 'dist', 'etkinlikler');
  await mkdir(testDir, { recursive: true });
  for (const id of ['a01', 'a05']) {
    const a = ACTIVITIES.find((x) => x.id === id);
    if (a) { await activityPdf(a, join(testDir, `${a.id}.pdf`)); console.log('birey:', a.id); }
  }
}
