/* ═══════════════════════════════════════════════════════════════
   ABMATO — Etkinlik PDF Üreticisi (generate-pdfs.mjs)
   • Her etkinlik için yapılandırılmış, yazdırılabilir A4 PDF
   • Vektör logo (PNG gömülmez → dosya şişmez) + QR kod (sayfaya link)
   pdfkit + Nunito (pdf-yazi/). Emoji basılmaz.
   ═══════════════════════════════════════════════════════════════ */

import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { createWriteStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ETK_DUZEY, ETK_DIKKAT } from './js/data/etkinlik-duzey.js';
import { ATOLYE, masaEtkinlik } from './ogretmen-icerik.mjs';
import { MALZEME } from './js/data/malzeme.js';
import { MALZEME_SET, SAYFA, sayfalar, sayfaPdf, sayfaSvg } from './malzeme-cizim.mjs';
import { ACTIVITIES } from './js/data/activities.js';
import { YAZ_SINIF } from './js/data/yaz.js';
import { TATIL } from './js/data/tatil.js';
import * as BIR from './js/data/birinci.js';
import * as DRN from './js/data/derin.js';
import { ANLAR, anListe } from './js/data/anlar.js';
import { sorulacak } from './js/data/etk-sor.js';
import { unitsByGrade } from './js/core/tymm.js';
import { OYUN } from './js/data/oyunlar.js';

// Yazı tipi depodadır (Nunito, OFL): çıktı her makinede aynıdır. Kaynak: Google Fonts Nunito, 420 ve 800 kalınlık; ✓ ✗ ▢ → işaretleri eklendi.
const YAZI = Object.fromEntries([['reg', 'regular'], ['bold', 'bold']].map(([k, d]) => [k, fileURLToPath(new URL(`./pdf-yazi/pdf-nunito-${d}.ttf`, import.meta.url))]));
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

const clean = (s) => String(s == null ? '' : s).replace(/[↗➜]/g, '→').replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, '');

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
  doc.font('bold').fontSize(s * 0.64).fillColor('#fff').text('A', x, y + s * 0.115, { width: s, align: 'center', lineBreak: false });
}

/* Etkinlik sayfasında yazı büyütme katsayısı: içerik tek sayfaya sığdığı ölçüde büyür; öbür PDF’lerde 1 */
let K = 1;

function pill(doc, x, y, text, maxRight) {
  const padX = 8, h = 16 * K;
  const pw = doc.font('bold').fontSize(8.5 * K).widthOfString(text) + padX * 2;
  if (x + pw > maxRight) return null;
  doc.roundedRect(x, y, pw, h, 8).fillAndStroke('#EAF4EB', LINE);
  doc.fillColor(GREEN).font('bold').fontSize(8.5 * K).text(text, x + padX, y + 4.5 * K, { lineBreak: false });
  return pw;
}

function box(doc, x, y, w, text, bg, ink) {
  const padX = 12, padY = 10;
  doc.font('reg').fontSize(10.5 * K);
  const th = doc.heightOfString(text, { width: w - padX * 2 });
  const h = th + padY * 2;
  let yy = y;
  if (yy + h > doc.page.height - 64) { doc.addPage(); yy = doc.y; }
  doc.roundedRect(x, yy, w, h, 9).fill(bg);
  doc.fillColor(ink).font('reg').fontSize(10.5 * K).text(text, x + padX, yy + padY, { width: w - padX * 2 });
  doc.y = yy + h;
}

function heading(doc, t, ML) {
  doc.moveDown(0.8);
  if (doc.y > doc.page.height - 110) doc.addPage();
  doc.font('bold').fontSize(11.5 * K).fillColor(GREEN).text(t, ML, doc.y, { characterSpacing: 0.6 });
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
  doc.font('bold').fontSize(9 * K).fillColor(GREEN2).text((CAT[a.category] || a.category).toUpperCase(), ML, doc.y, { characterSpacing: 0.6 });
  doc.moveDown(0.25);
  doc.font('bold').fontSize(22 * Math.min(K, 1.2)).fillColor(INK).text(clean(a.title), ML, doc.y, { width: W });
  doc.moveDown(0.35);
  doc.font('reg').fontSize(11.5 * K).fillColor(INK2).text(clean(a.desc), { width: W });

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
    if (pw === null) { px = ML; py += 21 * K; pw = pill(doc, px, py, m, ML + W); }
    px += pw + 6;
  }
  doc.y = py + 16 * K;

  if (a.materials && a.materials.length) {
    heading(doc, 'MALZEMELER', ML);
    doc.font('reg').fontSize(10.5 * K).fillColor(INK2);
    for (const m of a.materials) doc.text('•   ' + clean(m), ML + 4, doc.y, { width: W - 4 });
  }

  if (ETK_DIKKAT[a.id]) { heading(doc, 'DİKKAT', ML); box(doc, ML, doc.y, W, clean(ETK_DIKKAT[a.id]), AMBER_BG, AMBER_INK); }

  heading(doc, 'ADIMLAR', ML);
  doc.fontSize(10.5 * K);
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
      doc.font('bold').fontSize(10.5 * K).fillColor(GREEN2).text(ad, ML + 2, doc.y, { continued: true, width: W });
      doc.font('reg').fillColor(INK2).text(clean(m));
      doc.moveDown(0.18);
    }
  }

  if (a.sesAlt) {
    heading(doc, 'ŞÖYLE DE OLUR', ML);
    box(doc, ML, doc.y, W, clean(a.sesAlt), LEAF, GREEN);
  }
  const kodlar = [...(a.tymm_oo || []), ...(a.tymm_outcomes || [])];
  if (kodlar.length) {
    heading(doc, 'OKULDAKİ KARŞILIĞI (MAARİF MODELİ, 2026)', ML);
    doc.font('reg').fontSize(9.5 * K).fillColor(MUT).text(kodlar.join('    ·    '), ML, doc.y, { width: W });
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
      .text(`${leftText}   ·   ABMATO · HÇMÖ   ·   “Herkes Matematik Öğrenebilir”`,
        ML, H - 30, { width: W, align: 'center', lineBreak: false });
  }
}

function newDoc(title, size = 'A4') {
  const doc = new PDFDocument({
    size, margin: 50, bufferPages: true,
    info: { Title: clean(title), Author: 'ABMATO · HÇMÖ · Prof. Dr. Yılmaz Mutlu, Güldane Atmaca', Subject: 'Evde matematik etkinliği' },
  });
  const im = {};
  for (const [k, yol] of Object.entries(YAZI)) { doc.registerFont(k, yol); doc.font(k); im[k] = new Set(doc._font.font.characterSet); }
  // Yazı tipinde olmayan işaret boş kutu basılır; derleme bunu yakalar
  const yaz = doc.text;
  doc.text = function (t, ...o) {
    const yok = [...String(t ?? '')].filter((h) => h > ' ' && !im.reg.has(h.codePointAt(0)));
    if (yok.length) throw new Error(`PDF yazı tipinde olmayan işaret: ${yok.join(' ')} (${title}: ${String(t).slice(0, 60)})`);
    return yaz.call(this, t, ...o);
  };
  return doc;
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

let olcu; // yalnız ölçmek için: uzun bir sayfa, hiç yazılmaz
async function activityPdf(a, outPath) {
  const doc = newDoc(`${a.title} — ABMATO`);
  const ML = doc.page.margins.left, W = doc.page.width - ML - doc.page.margins.right, son = doc.page.height - 80; // başlık, altına en az bir satır sığmıyorsa yeni sayfa açar
  olcu ||= newDoc('ölçü', [doc.page.width, 6000]);
  for (K = 1.4; K > 1; K = Math.round((K - .05) * 100) / 100) { olcu.x = ML; olcu.y = 50; await renderActivity(olcu, a, ML, W); if (olcu.y <= son) break; }
  await renderActivity(doc, a, ML, W);
  K = 1;
  if (doc.bufferedPageRange().count > 1) throw new Error(`Etkinlik PDF’i tek sayfaya sığmıyor: ${a.id}`);
  drawFooters(doc, ML, W, `abmato.com/etkinlikler/${a.id}`);
  await finalize(doc, outPath);
}

/* Aile atölyesi: plan · davet ve ev kartları · masa kartları */
async function atolyePdf(outPath) {
  const doc = newDoc('Aile matematik atölyesi — ABMATO');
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
async function malzemePdf(L, ad, adres, outPath, yas) {
  const doc = newDoc(`${ad} — ABMATO`);
  const sol = 40, W = doc.page.width - 80;
  let ilk = true;
  for (const key of L) for (const s of sayfalar(key, yas)) {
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
/* Tatil planı. Yaz: 1. sayfa buzdolabı çizelgesi, 2. sayfa “Yazın içinde” işleri, ardından “Elle” etkinlikleri.
   Yarıyıl: tek yaprak; önde çizelge ve iki iş, arkada iki etkinlik. */
async function tatilPdf(p, s, outPath) {
  const P = TATIL[p], L = P.L[s.k], yaz = p === 'yaz', yer = `${P.adres}${yaz ? '/' : '#'}${s.slug}`;
  const doc = newDoc(`${P.ad}: ${s.ad} — ABMATO`), adres = 'abmato.com' + (yaz ? yer : P.adres);
  const ML = 40, W = doc.page.width - 80, ALT = doc.page.height - 56;
  const baslik = (t, alt) => {
    doc.page.margins.bottom = 0;
    logoMark(doc, ML, 36, 30);
    doc.font('bold').fontSize(18).fillColor(INK).text(t, ML + 40, 35, { width: W - 100, lineBreak: false });
    doc.font('reg').fontSize(10.5).fillColor(INK2).text(alt, ML + 40, 58, { width: W - 100, lineBreak: false });
  };
  // 1. sayfa
  baslik(!yaz ? `${P.ad}: ${s.ad}` : s.k === 'oo' ? '1. sınıfa başlayacaklar için yaz planı' : `${s.ad}ı bitirenler için yaz planı`, 'Haftada üç gün, günde yaklaşık 10 dakika. Yaptığınızı işaretleyin.');
  doc.image(await qrFor(SITE + yer), ML + W - 52, 30, { width: 52 });
  const G = [118, 132, 132, W - 382], X = G.map((_, i) => ML + G.slice(0, i).reduce((t, g) => t + g, 0));
  let y = 96;
  doc.rect(ML, y, W, 24).fill(GREEN);
  ['Hafta', 'Elle', 'Oyunla', P.gun3].forEach((t, i) => doc.font('bold').fontSize(10.5).fillColor('#fff').text(t, X[i] + 8, y + 6, { lineBreak: false }));
  y += 24; const h = 70;
  L.forEach((x, i) => {
    const a = ACTIVITIES.find((b) => b.id === x.e);
    if (i % 2) doc.rect(ML, y, W, h).fill('#F6FAF6');
    doc.font('bold').fontSize(9).fillColor(GREEN2).text(`${i + 1}. hafta`, X[0] + 8, y + 12, { lineBreak: false });
    doc.font('bold').fontSize(11).fillColor(INK).text(x.ad, X[0] + 8, y + 25, { width: G[0] - 14 });
    [[a.title, `${a.dur} dk`], [OYUN[x.o].ad, '3–5 dk'], [x.d, yaz ? '2. sayfada' : 'Aşağıda']].forEach(([t, alt], j) => {
      const x0 = X[j + 1] + 8, w = G[j + 1] - 36;
      doc.roundedRect(x0, y + 13, 15, 15, 3).lineWidth(1.2).strokeColor(GREEN2).stroke();
      doc.font('bold').fontSize(10).fillColor(INK).text(clean(t), x0 + 21, y + 13, { width: w });
      doc.font('reg').fontSize(8.5).fillColor(MUT).text(alt, x0 + 21, doc.y + 1, { width: w });
      if (doc.y > y + h) throw new Error(`Plan çizelgesi taşıyor: ${p} ${s.k}/${i + 1} ${t}`);
    });
    y += h;
  });
  doc.rect(ML, 96, W, 24 + h * L.length).lineWidth(0.8).strokeColor(LINE).stroke();
  y += 14;
  doc.font('bold').fontSize(10.5).fillColor(GREEN).text('Sorun, bekleyin, dinleyin.', ML, y, { lineBreak: false });
  doc.font('reg').fontSize(10).fillColor(INK2).text('Yanlış bulursa önce “Nasıl buldun?” deyin. Günlerin sırası sizin. Kaçırdığınız günü telafi etmeyin, kaldığınız yerden sürdürün. ' + (yaz ? 'Etkinliklerin adımları 3. sayfada başlıyor.' : P.son + (s.k === 'oo' ? '' : ' İşlenmemiş bir konu çıkarsa atlayın.') + ' Etkinliklerin adımları arkada.') + ' Oyunlar telefonda: karekodu okutun.', ML, y + 15, { width: W });
  // Küçük işler: yazın 2. sayfada, yarıyılda çizelgenin altında
  let ust = 86;
  if (yaz) { doc.addPage(); baslik('Yazın içinde: sekiz küçük iş', 'Yolda, sofrada, parkta. Tatile gitmek gerekmez.'); }
  else { ust = doc.y + 22; doc.font('bold').fontSize(14).fillColor(INK).text('Tatilin içinde: iki küçük iş', ML, ust, { lineBreak: false }); ust += 26; }
  const kw = (W - 14) / 2, tam = yaz ? (ALT + 2 - 86 - 3 * 8) / 4 : ALT - ust;
  const ic = { width: kw - 24 };
  const parcalar = (x, i, o) => [['bold', 8.5, GREEN2, `${i + 1}. hafta · ${x.ad}`, 0], ['bold', 12.5 * o, INK, x.d, 1], ['reg', 10 * o, INK2, x.yap, 4], ['bold', 10 * o, GREEN, `“${x.sor}”`, 5], ['reg', 9.5 * o, INK2, x.y, 5],
    ...(x.dk ? [['reg', 9 * o, '#6D4A17', 'Dikkat: ' + x.dk, 5]] : [])].map(([f, b, r, m, u]) => [f, b, r, clean(m), u]);
  const boyu = (P) => P.reduce((t, [f, b, , m, u]) => t + u + doc.font(f).fontSize(b).heightOfString(m, ic), 18);
  const olcek = [...(yaz ? [] : [1.4, 1.3, 1.2]), 1.12, 1.08, 1.04, 1].find((o) => L.every((x, i) => boyu(parcalar(x, i, o)) <= tam)); // bütün kutulara sığan en büyük yazı
  if (!olcek) throw new Error(`Tatil işi kutusu taşıyor: ${p} ${s.k}`);
  const kh = yaz ? tam : Math.max(...L.map((x, i) => boyu(parcalar(x, i, olcek)))) + 6;
  L.forEach((x, i) => {
    const kx = ML + (i % 2) * (kw + 14), ky = ust + Math.floor(i / 2) * (kh + 8);
    doc.roundedRect(kx, ky, kw, kh, 8).lineWidth(0.9).strokeColor(LINE).stroke();
    let py = ky + 9;
    for (const [f, b, r, m, u] of parcalar(x, i, olcek)) { doc.font(f).fontSize(b).fillColor(r).text(m, kx + 12, py + u, ic); py = doc.y; }
  });
  // Etkinlikler
  const etk = () => { doc.addPage(); baslik(`Elle: ${yaz ? 'sekiz' : 'iki'} etkinlik`, 'Evdeki eşyalarla. Kolay ve zor hâlleri sitede.'); return 92; };
  let ey = etk();
  L.forEach((x, i) => {
    const a = ACTIVITIES.find((b) => b.id === x.e), ic = { width: W - 24 }, dk = ETK_DIKKAT[a.id], o = yaz ? 1 : 1.3;
    const parca = [['bold', 8.5 * o, GREEN2, `${i + 1}. hafta · ${a.dur} dk`, 0], ['bold', 12.5 * o, INK, clean(a.title), 1], ['reg', 9.5 * o, MUT, clean((a.materials || []).join(' · ')), 1],
      ...a.steps.map((t, n) => ['reg', 10 * o, INK2, `${n + 1}. ${clean(t)}`, 3 * o]), ...(dk ? [['reg', 9 * o, '#6D4A17', 'Dikkat: ' + clean(dk), 4 * o]] : [])].filter((p) => p[3]);
    const boy = 20 + parca.reduce((t, [f, b, , m, u]) => t + u + doc.font(f).fontSize(b).heightOfString(m, ic), 0);
    if (ey + boy > ALT) ey = etk();
    doc.roundedRect(ML, ey, W, boy, 8).lineWidth(0.9).strokeColor(LINE).stroke();
    let py = ey + 10;
    for (const [f, b, r, m, u] of parca) { doc.font(f).fontSize(b).fillColor(r).text(m, ML + 12, py + u, ic); py = doc.y; }
    ey += boy + 10;
  });
  drawFooters(doc, ML, W, adres);
  await finalize(doc, outPath);
}

/* 1. sınıfa başlarken: tek yaprak. Önde sekiz oyun ve işaret kutuları, arkada yılın sırası ve hazır cümleler. */
async function birinciPdf(outPath) {
  const doc = newDoc('1. sınıfa başlarken — ABMATO'), ML = 40, W = doc.page.width - 80, ALT = doc.page.height - 58;
  const baslik = (t, alt) => {
    doc.page.margins.bottom = 0;
    logoMark(doc, ML, 36, 30);
    doc.font('bold').fontSize(18).fillColor(INK).text(t, ML + 40, 35, { width: W - 100, lineBreak: false });
    doc.font('reg').fontSize(10.5).fillColor(INK2).text(alt, ML + 40, 58, { width: W - 100 });
  };
  /** Parçalar: [yazı, boy, renk, metin, üst boşluk, kalın giriş]. ciz=false yalnız ölçer; alttaki y'yi döndürür */
  const dok = (P, x, y, w, o, ciz) => {
    for (const [f, b, r, m, u, on] of P) {
      const t = clean(m), g = on ? clean(on) + ' ' : '', sec = { width: w };
      y += u * o;
      if (ciz) {
        if (g) doc.font('bold').fontSize(b * o).fillColor(GREEN2).text(g, x, y, { ...sec, continued: true }).font(f).fillColor(r).text(t);
        else doc.font(f).fontSize(b * o).fillColor(r).text(t, x, y, sec);
        y = doc.y;
      } else y += doc.font(g ? 'bold' : f).fontSize(b * o).heightOfString(g + t, sec); // kalın ölçü: az da olsa geniş, taşma olmaz
    }
    return y;
  };
  const sigan = (L, h) => { const o = L.find(h); if (!o) throw new Error('1. sınıfa başlarken: sayfa taşıyor'); return o; };
  // Ön yüz
  baslik('1. sınıfa başlarken: sekiz küçük oyun', 'Çocuğunuzun toplama bilmesi gerekmez. Okul bunu öğretecek. Günde bir iki oyun yeter.');
  doc.image(await qrFor(SITE + '/birinci-sinifa-baslarken'), ML + W - 52, 30, { width: 52 });
  const kw = (W - 14) / 2, ust = 96, kh = (ALT - ust - 3 * 8) / 4, tik = 24;
  const oyun = (x, i) => [['bold', 12.5, INK, `${i + 1}. ${x.ad}`, 0], ['reg', 9.8, INK2, x.yap, 3], ['reg', 9.8, INK2, x.bak, 4, 'Bakın:'], ['reg', 9.8, INK2, x.k, 4, 'Kolaysa:'], ['reg', 9.8, INK2, x.h, 4, 'Henüz değilse:']];
  const o1 = sigan([1.2, 1.15, 1.1, 1.05, 1, 0.96], (o) => BIR.BAK.every((x, i) => dok(oyun(x, i), 0, 0, kw - 24, o) <= kh - 18 - tik));
  BIR.BAK.forEach((x, i) => {
    const kx = ML + (i % 2) * (kw + 14), ky = ust + Math.floor(i / 2) * (kh + 8);
    doc.roundedRect(kx, ky, kw, kh, 8).lineWidth(0.9).strokeColor(LINE).stroke();
    dok(oyun(x, i), kx + 12, ky + 9, kw - 24, o1, true);
    let tx = kx + 12; const ty = ky + kh - tik;
    for (const [, ad] of BIR.SECIM) {
      doc.roundedRect(tx, ty, 13, 13, 3).lineWidth(1.1).strokeColor(GREEN2).stroke();
      doc.font('reg').fontSize(9).fillColor(INK2).text(ad, tx + 17, ty + 1, { lineBreak: false });
      tx += 17 + doc.widthOfString(ad) + 11;
    }
    if (tx - 11 > kx + kw - 8) throw new Error('1. sınıfa başlarken: işaret kutuları taşıyor');
  });
  // Arka yüz: yılın sırası
  doc.addPage();
  baslik('1. sınıfta yıl nasıl ilerliyor?', BIR.YIL_NOT);
  const G = [128, 62, 0, 158]; G[2] = W - G[0] - G[1] - G[3];
  const X = G.map((_, i) => ML + G.slice(0, i).reduce((t, g) => t + g, 0)), rh = 35; let y = 96;
  doc.rect(ML, y, W, 22).fill(GREEN);
  ['Konu', 'Yaklaşık', 'Okulda', 'Evde'].forEach((t, i) => doc.font('bold').fontSize(10).fillColor('#fff').text(t, X[i] + 8, y + 5, { lineBreak: false }));
  y += 22;
  BIR.YIL.forEach((x, i) => {
    if (i % 2) doc.rect(ML, y, W, rh).fill('#F6FAF6');
    [['bold', 10.5, `${i + 1}. ${x.ad}`], ['reg', 10, `${x.hafta} hafta`], ['reg', 10, x.ne], ['reg', 10, x.evde]].forEach(([f, b, m], j) => {
      const h = doc.font(f).fontSize(b).heightOfString(m, { width: G[j] - 14 });
      if (h > rh - 6) throw new Error(`1. sınıfa başlarken: çizelge taşıyor (${m})`);
      doc.fillColor(j ? INK2 : INK).text(m, X[j] + 8, y + (rh - h) / 2, { width: G[j] - 14 });
    });
    y += rh;
  });
  doc.rect(ML, 96, W, y - 96).lineWidth(0.8).strokeColor(LINE).stroke();
  // Arka yüz: iki sütun
  const bas = (t, u) => ['bold', 13, GREEN, t, u], sat = (m, on, u = 4) => ['reg', 10, INK2, m, u, on];
  const sol = [bas('Bunları beklemeyin', 0), ...BIR.BEKLEME.map(([a, b]) => sat(b, a + '.')), bas('Durumunuz farklıysa', 13), ...BIR.DURUM.map(([a, b]) => sat(b, a + ':'))];
  const sag = [bas('Yerine ne deseniz?', 0), ...BIR.ILK.soz.flatMap(([a, b]) => [['reg', 9.6, MUT, `“${a}”`, 5, '✗'], ['bold', 10, INK, `“${b}”`, 1, '✓']]),
    bas('Okuldan gelince sorun', 13), ...BIR.ILK.sor.map((m) => sat(`“${m}”`, '·', 3)), bas('Öğretmenine sorun', 13), ...BIR.ILK.ogretmen.map((m) => sat(`“${m}”`, '·', 3))];
  const y0 = y + 18, son = 34, o2 = sigan([1.2, 1.15, 1.1, 1.05, 1], (o) => [sol, sag].every((P) => dok(P, 0, y0, kw, o) <= ALT - son));
  dok(sol, ML, y0, kw, o2, true); dok(sag, ML + kw + 14, y0, kw, o2, true);
  doc.font('reg').fontSize(9.5).fillColor(INK2).text(BIR.ILK.uyum + ' Sıra ve saatler Maarif Modeli programından; oyunlar ve cümleler ABMATO’nundur, MEB onayı değildir.', ML, ALT - son + 10, { width: W });
  drawFooters(doc, ML, W, 'abmato.com/birinci-sinifa-baslarken');
  await finalize(doc, outPath);
}

/* Derine inme: kesilebilir soru kartları. Kartı büyük okur; ipucu ve “ne duymalı” kartın altındadır. */
/** Buzdolabı kartı: altı an, her birinde en çok üç kısa iş; tek sayfa. */
async function anPdf(g, d, ad, outPath) {
  const doc = newDoc(`Günün anında matematik: ${ad} — ABMATO`), adres = '/gunun-ani', qr = await qrFor(SITE + adres);
  const ML = 40, W = doc.page.width - 80, ust = 96, ara = 10, kw = (W - 12) / 2, kh = (doc.page.height - 56 - ust - 2 * ara) / 3, w = kw - 26;
  doc.page.margins.bottom = 0;
  logoMark(doc, ML, 34, 30);
  doc.font('bold').fontSize(18).fillColor(INK).text(`Günün anında matematik: ${ad}`, ML + 40, 32, { width: W - 100, lineBreak: false });
  doc.font('reg').fontSize(10.5).fillColor(INK2).text('Bir an seçin, tek soru sorun, üç saniye bekleyin. Hazırlık gerekmez.', ML + 40, 55, { width: W - 100, lineBreak: false });
  doc.image(qr, ML + W - 50, 28, { width: 50 });
  const ciz = (L, x, y, o, bas) => {
    for (const a of L) for (const [f, b, r, m, u] of [['bold', 10.5, INK, a.title, 7], ['reg', 9.3, INK2, a.desc, 1], ['bold', 9.8, GREEN2, `“${sorulacak(a, g)}”`, 2]]) {
      const t = clean(m); y += u * o; doc.font(f).fontSize(b * o);
      if (bas) { doc.fillColor(r).text(t, x, y, { width: w }); y = doc.y; } else y += doc.heightOfString(t, { width: w });
    }
    return y;
  };
  // Aynı iş iki kutuda yinelenmesin: az seçeneği olan an önce seçer
  const al = new Set(), H = {}, sig = (L, z) => ciz(L, 0, 0, z) <= kh - 40, o = 1.2;
  for (const k of Object.keys(ANLAR).sort((a, b) => anListe(ACTIVITIES, a, g).length - anListe(ACTIVITIES, b, g).length)) {
    const T = anListe(ACTIVITIES, k, g), L = [...T.filter((a) => !al.has(a.id)), ...T.filter((a) => al.has(a.id))].slice(0, 3);
    while (L.length > 2 && (!sig(L, o) || al.has(L.at(-1).id))) L.pop();
    if (L.length < 2 || !sig(L, o)) throw new Error(`Günün anı kartı taşıyor ya da boş: ${ad} ${k}`);
    L.forEach((a) => al.add(a.id)); H[k] = L;
  }
  Object.entries(ANLAR).forEach(([k, { ad: bas }], i) => {
    const L = H[k];
    const x = ML + (i % 2) * (kw + 12), y = ust + Math.floor(i / 2) * (kh + ara);
    doc.roundedRect(x, y, kw, kh, 9).lineWidth(0.9).strokeColor(LINE).stroke();
    doc.font('bold').fontSize(13.5).fillColor(GREEN2).text(bas, x + 13, y + 10, { width: w, lineBreak: false });
    ciz(L, x + 13, y + 27, o, 1);
  });
  drawFooters(doc, ML, W, `abmato.com${adres}`);
  await finalize(doc, outPath);
}

async function derinPdf(g, ad, outPath) {
  const doc = newDoc(`Derine inme: ${ad} soru kartları — ABMATO`), adres = `/derine-inme/${g}-sinif`, qr = await qrFor(SITE + adres);
  const ML = 40, W = doc.page.width - 80, ALT = doc.page.height - 52, ust = 92, SIRA = 5, ara = 8, kw = (W - 12) / 2, kh = (ALT - ust - (SIRA - 1) * ara) / SIRA, w = kw - 24;
  const K = unitsByGrade(+g).flatMap((u) => u.outcomes.flatMap((o) => DRN.DERIN[o.code].map((_, i) => DRN.derinSoru(`${o.code}:${i}`))));
  // Üstte soru, kesikli çizginin altında büyüğe not: kart çizgiden arkaya katlanınca çocuk yalnız soruyu görür
  const KAT = 12, kart = (s) => [['bold', 8.5, GREEN2, `${DRN.TUR[s.tur][1]} · ${OYUN[s.kod].ad}`, 0], ['bold', 11.2, INK, s.soru, 2]];
  const not = (s) => [['reg', 9, INK2, s.ipucu, 0, 'İpucu:'], ['reg', 9, INK2, s.duy, 3, 'Ne duymalısınız?']];
  const cep = [['bold', 8.5, GREEN2, 'Her konuda işe yarar', 0], ...DRN.CEP.map((m) => ['bold', 11.2, INK, `“${m}”`, 3])];
  const dok = (P, x, y, o, ciz) => {
    for (const [f, b, r, m, u, on] of P) {
      const t = clean(m).replace(/(\d) ([+−×÷=]) (?=\d)/g, '$1\u00a0$2\u00a0'), sec = { width: w }; y += u; // işlem satır sonunda bölünmez
      if (!ciz) { y += doc.font(on ? 'bold' : f).fontSize(b * o).heightOfString((on ? on + ' ' : '') + t, sec); continue; }
      if (on) doc.font('bold').fontSize(b * o).fillColor(GREEN2).text(on + ' ', x, y, { ...sec, continued: true }).font(f).fillColor(r).text(t);
      else doc.font(f).fontSize(b * o).fillColor(r).text(t, x, y, sec);
      y = doc.y;
    }
    return y;
  };
  const olcek = [1.25, 1.2, 1.15, 1.1, 1.05, 1, 0.97].find((o) => K.every((s) => dok(kart(s), 0, 0, o) + dok(not(s), 0, 0, o) + KAT <= kh - 18));
  if (!olcek) throw new Error(`Derine inme kartı taşıyor: ${K.filter((s) => dok(kart(s), 0, 0, 0.97) + dok(not(s), 0, 0, 0.97) + KAT > kh - 18).map((s) => s.k).join(', ')}`);
  const L = K.length % 2 || K.length % (SIRA * 2) ? [...K, null] : K;
  L.forEach((s, i) => {
    const n = i % (SIRA * 2);
    if (!n) {
      if (i) doc.addPage();
      doc.page.margins.bottom = 0;
      logoMark(doc, ML, 34, 30);
      doc.font('bold').fontSize(18).fillColor(INK).text(`Derine inme: ${ad}`, ML + 40, 32, { width: W - 100, lineBreak: false });
      doc.font('reg').fontSize(10.5).fillColor(INK2).text('Kesikli çizgiden arkaya katlayın. Bekleyin, sonra “Nereden biliyorsun?” deyin.', ML + 40, 55, { width: W - 100, lineBreak: false });
      doc.image(qr, ML + W - 50, 28, { width: 50 });
    }
    const x = ML + (n % 2) * (kw + 12), y = ust + Math.floor(n / 2) * (kh + ara);
    doc.roundedRect(x, y, kw, kh, 8).lineWidth(0.9).strokeColor(LINE).stroke();
    dok(s ? kart(s) : cep, x + 12, y + 9, olcek, true);
    if (!s) return;
    const N = not(s), ny = y + kh - 9 - dok(N, 0, 0, olcek);
    doc.moveTo(x + 8, ny - KAT / 2).lineTo(x + kw - 8, ny - KAT / 2).dash(4, { space: 3 }).lineWidth(0.7).strokeColor(GREEN2).stroke().undash();
    dok(N, x + 12, ny, olcek, true);
  });
  drawFooters(doc, ML, W, 'abmato.com' + adres);
  await finalize(doc, outPath);
  return olcek;
}

export async function generatePdfs(DIST) {
  // Yalnızca bireysel (tek etkinlik) PDF'ler — toplu/kategori indirme bilinçli olarak yok.
  const dir = join(DIST, 'etkinlikler');
  await mkdir(dir, { recursive: true });
  let n = 0;
  for (const a of ACTIVITIES) { await activityPdf(a, join(dir, `${a.id}.pdf`)); n++; }
  await mkdir(join(DIST, 'ogretmenler'), { recursive: true });
  await atolyePdf(join(DIST, 'ogretmenler', 'aile-atolyesi.pdf'));
  for (const x of YAZ_SINIF) for (const p in TATIL) { const d = join(DIST, TATIL[p].adres.slice(1)); await mkdir(d, { recursive: true }); await tatilPdf(p, x, join(d, x.slug + '.pdf')); }
  await birinciPdf(join(DIST, 'birinci-sinifa-baslarken.pdf'));
  await mkdir(join(DIST, 'gunun-ani'), { recursive: true });
  for (const [g, d, ad] of [['preschool', 'okul-oncesi', 'okul öncesi'], ['grade_1', '1-sinif', '1. sınıf'], ['grade_2', '2-sinif', '2. sınıf'], ['grade_3', '3-sinif', '3. sınıf'], ['grade_4', '4-sinif', '4. sınıf']]) await anPdf(g, d, ad, join(DIST, 'gunun-ani', `${d}.pdf`));
  await mkdir(join(DIST, 'derine-inme'), { recursive: true });
  for (const [g, ad] of DRN.DERIN_SINIF) await derinPdf(g, ad, join(DIST, 'derine-inme', `${g}-sinif.pdf`));
  const mdir = join(DIST, 'malzemeler');
  await mkdir(mdir, { recursive: true });
  for (const key of Object.keys(MALZEME)) {
    await malzemePdf([key], MALZEME[key].ad, 'abmato.com/malzemeler', join(mdir, key + '.pdf'));
    await writeFile(join(mdir, key + '.svg'), sayfaSvg(SAYFA[key]()[0], MALZEME[key].ad));
  }
  for (const m of MALZEME_SET) await malzemePdf(m.L, m.ad, 'abmato.com/malzemeler', join(mdir, m.slug + '.pdf'), m.yas);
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
