/* ABMATO — AraService (Konu ara)
   Tek kutudan bütün içerik: anlatım kartları, sık yanlışlar, oyunlar, etkinlikler, okumalar. Arama telefonda yapılır, hiçbir yere gönderilmez.
   Her kayıt: { g: öbek, s: [sınıf…], ikon, ad, alt, is: [iş, …değer] } — işi js/views/AraView.js → ac() yapar. */
import { ACTIVITIES } from '../data/activities.js';
import { AKADEMI } from '../data/akademi.js';
import { BASAMAK } from '../data/basamak.js';
import { KAGIT_OYUN } from '../data/kagit-oyun.js';
import { MASA } from '../data/masa.js';
import { OBEK, obekBilgi } from '../data/problem.js';
import { OYUN } from '../data/oyunlar.js';
import { OYKU } from '../data/okusay.js';
import { BOLUM, OKUL, YANLIS } from '../data/rehber.js';
import { getOutcomesByAge, getOutcomesByGrade, OO_YASLAR, veliDili } from '../core/tymm.js';

export const ARA_OBEK = [['anlat', 'Nasıl anlatayım?'], ['yanlis', 'Sık yapılan yanlışlar'], ['oyna', 'Birlikte oynayın'], ['yap', 'Evde yapın'], ['oku', 'Okuyun, bakın']];
const SINIF = { preschool:'oo', grade_1:'1', grade_2:'2', grade_3:'3', grade_4:'4' };
/* Ailenin sözü → içerikte geçen sözler. Soldaki yazılınca sağdakiler de aranır. */
const ES = {
  kerrat:['çarpım', 'çarpma'], kerat:['çarpım', 'çarpma'], çarpım:['çarpma'], çarpma:['çarpım'], ezber:['çarpım'], çıkartma:['çıkarma'], eksiltme:['çıkarma'], ekleme:['toplama'], elde:['eldeli'], eldeli:['elde'],
  bölü:['bölme'], paylaştırma:['bölme'], paylaşma:['bölme'], kalan:['kalanlı'], kalanlı:['kalan'], küsurat:['kesir'], yarım:['kesir'], çeyrek:['kesir', 'saat'], genişletme:['denk'], sadeleştirme:['denk'], payda:['kesir'],
  metre:['uzunluk', 'cetvel'], santim:['santimetre', 'cetvel'], cetvel:['uzunluk'], kilo:['ağırlık', 'kilogram'], gram:['kilogram', 'ağırlık'], tartı:['ağırlık'], terazi:['ağırlık', 'eşit'], litre:['sıvı'], bardak:['sıvı'], ölçü:['ölçme'],
  lira:['para'], kuruş:['para'], alışveriş:['para', 'market'], dakika:['saat', 'süre'], zaman:['saat', 'takvim', 'süre'], süre:['saat', 'zaman'], takvim:['ay', 'hafta'], akrep:['saat'], yelkovan:['saat'],
  geometri:['şekil'], üçgen:['şekil'], kare:['şekil'], dikdörtgen:['şekil'], daire:['şekil'], çember:['şekil'], prizma:['cisim', 'küp'], silindir:['cisim'], küre:['cisim', 'top'], küp:['cisim'], ayna:['simetri'], açıölçer:['açı'], tangram:['şekil'],
  veri:['grafik', 'çetele', 'tablo'], istatistik:['grafik', 'veri'], anket:['veri', 'soru'], dizi:['örüntü'], ritmik:['sayma', 'atlayarak'], ikişer:['ritmik', 'sayma'], beşer:['ritmik', 'sayma'], onar:['ritmik', 'sayma'], rakam:['sayı'], yuvarlama:['tahmin', 'yuvarlar'], denklem:['eşitlik', 'eşittir'], eşitlik:['eşittir'], eşittir:['eşitlik'],
  hikâye:['problem'], sözel:['problem', 'hikâye'], problem:['hikâye'], abaküs:['onluk'], onluk:['basamak'], birlik:['basamak', 'onluk'], basamak:['onluk'],
  diskalkuli:['zorlanan'], güçlük:['diskalkuli'], dikkat:['diskalkuli'], korkuyor:['sevmiyorum', 'gerilince'], kaygı:['sevmiyorum', 'gerilince', 'çekiniyorsanız'], ağlıyor:['sevmiyorum'], istemiyor:['sevmiyorum'], sıkılıyor:['sevmiyorum'], sevmiyor:['sevmiyorum'], ödev:['takıldı'], öğretmen:['öğretmenle'], bozma:['bozarak', 'bozup'], bozarak:['bozma'], değişim:['örüntü'],
};
const BOS = new Set('nasıl ne neden niye için ile ve bir bu mi mı mu mü çocuğum çocuğuma kızım kızıma oğlum oğluma anlatılır anlatırım anlatayım anlatmak yapılır yapayım öğretilir öğretirim öğretmek işlemi işlemleri işlem konusu konu matematik matematikte evde çözme çözmek çözüm çözemiyor yapamıyor anlamıyor anlamadı bilmiyor zorlanıyor zor kolay'.split(' '));

const kucuk = (s) => String(s || '').replace(/<[^>]*>/g, ' ').toLocaleLowerCase('tr-TR').replace(/[âîû]/g, (h) => 'aiu'['âîû'.indexOf(h)]);
const yalin = (s) => s.replace(/[çğıöşü]/g, (h) => 'cgiosu'['çğıöşü'.indexOf(h)]);
const sozcuk = (s) => kucuk(s).split(/[^a-zçğıöşü0-9]+/).filter(Boolean);
const EK = /^(lar|ler|si|sı|su|sü|yi|yı|yu|yü|ni|nı|nu|nü|nin|nın|nun|nün|da|de|ta|te|dan|den|tan|ten|i|ı|u|ü|a|e|ya|ye|la|le|li|lı|lu|lü)+$/;
/** İki sözcük aynı kökten mi? 1 aynı, .8 biri öbürünün ekli hâli, 0 değil */
const uyar = (soz, w) => {
  if(soz === w) return 1;
  if(soz.length < 3) return 0;
  const k = soz.length > 4 && /[kptç]$/.test(soz) ? soz.slice(0, -1) : soz; // basamak – basamağı, kitap – kitabı
  if(w.startsWith(k)) return soz.length > 3 || EK.test(w.slice(k.length)) ? .8 : 0;
  return w.length > 2 && soz.startsWith(w) && EK.test(soz.slice(w.length)) ? .8 : 0;
};
let DIZIN = null, DIZIN_ETK = null, SOZLUK = null;
/** Tek harf yanlışını düzeltir: “kesır”, “toplma” → sözlükteki en yakın sözcük */
const birFark = (a, b) => { if(Math.abs(a.length - b.length) > 1) return false; let i = 0; while(i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); };
const duzelt = (w) => { if(w.length < 5) return w; const y = yalin(w), S = [...SOZLUK]; return S.some((x) => uyar(y, yalin(x))) ? w : S.find((x) => birFark(y, yalin(x))) || w; };
export function araDizin(etk = ACTIVITIES){
  if(DIZIN && DIZIN_ETK === etk.length) return DIZIN;
  const L = [], ekle = (g, s, ikon, ad, alt, is, ek = '') => L.push({ g, s, ikon, ad, alt, is, m:[[6, ad.replace('hangi basamakta?', '')], [3, alt], [1, ek]].map(([a, t]) => [a, sozcuk(t)]) });
  for(const s in OKUL) OKUL[s].forEach((x, i) => ekle('anlat', [s], '🏫', x.ad, x.soru, ['okul', s, i], [veliDili(x.kod, x.yas), ...x.adim, x.deyin].join(' ')));
  const BK = { odev:'ödevini yapmıyor yanıt cevap', problem:'sözel problem çözemiyor', tablo:'çarpma ezber', sevmiyor:'istemiyor ağlıyor sıkılıyor korkuyor kaygı' };
  for(const b of BOLUM) if(!b.sinifli) ekle('anlat', b.id === 'tablo' ? ['2', '3'] : [], b.ikon, b.ad, b.alt, ['rehber', b.id], BK[b.id]);
  const sira = {}; for(const x of YANLIS){ const i = sira[x.s] = (sira[x.s] ?? -1) + 1; ekle('yanlis', [x.s], '🔍', x.gor, x.dus, ['yanlis', x.s, i], [x.yap, veliDili(x.kod, x.yas)].join(' ')); }
  for(const g of [1, 2, 3, 4]) for(const o of getOutcomesByGrade(g)) if(OYUN[o.code]) ekle('oyna', [String(g)], OYUN[o.code].ikon, OYUN[o.code].ad, veliDili(o.code), ['oyun', o.code], o.title);
  const gor = new Set(); for(const y of [...OO_YASLAR].reverse()) for(const o of getOutcomesByAge(y)) if(OYUN[o.code] && !gor.has(o.code)){ gor.add(o.code); ekle('oyna', ['oo'], OYUN[o.code].ikon, OYUN[o.code].ad, veliDili(o.code, y), ['oyun', o.code, y], ''); }
  for(const k in MASA) ekle('oyna', ['oo', '1', '2', '3', '4'].slice(MASA[k].min, MASA[k].max + 1), MASA[k].ikon, `Masada: ${MASA[k].ad}`, MASA[k].ne, ['masa', k], { onluk:'toplama çıkarma on', dogru:'toplama çıkarma', bloklar:'toplama çıkarma basamak elde', terazi:'eşitlik eşittir', alan:'çarpma bölme alan', kesir:'kesir yarım çeyrek denk', saat:'saat dakika', para:'para lira' }[k]);
  for(const k in OBEK) ekle('oyna', k === 'grup' || k === 'kat' ? ['2', '3', '4'] : k === 'adim' ? ['3', '4'] : ['1', '2', '3', '4'], OBEK[k].ikon, `Hikâye Problemleri: ${OBEK[k].ad}`, OBEK[k].ornek, ['ekran', 'problem'], 'problem sözel ' + { cogal:'toplama çıkarma', azal:'çıkarma toplama', parca:'toplama çıkarma', kiyas:'fark fazla eksik', grup:'çarpma bölme kalan', kat:'kat çarpma', adim:'para dört işlem' }[k]);
  ekle('oyna', ['2', '3', '4'], obekBilgi('ikiz').ikon, `Hikâye Problemleri: ${obekBilgi('ikiz').ad}`, obekBilgi('ikiz').ornek, ['ekran', 'problem'], 'problem sözel toplama çıkarma hangi işlem fazla eksik');
  ekle('oyna', ['oo', '1', '2', '3', '4'], '🎲', 'Sayı Yolu', 'Zar atıp birlikte ilerleyin', ['ekran', 'sayiyolu'], 'kutu oyunu sayma sayı doğrusu kardeş');
  for(const k in KAGIT_OYUN) ekle('oyna', [...new Set((KAGIT_OYUN[k].prog || []).map((c) => c.startsWith('MAB') ? 'oo' : c[4]))], '✏️', KAGIT_OYUN[k].ad, `Kâğıtta oyun · ${KAGIT_OYUN[k].dk} dakika`, ['kagit', k], [(KAGIT_OYUN[k].prog || []).map((c) => veliDili(c, '60-72')).join(' ')].join(' '));
  for(const a of etk) ekle('yap', a.ageGroups.map((x) => SINIF[x]), a.emoji, a.title, a.desc, ['etkinlik', a.id], [...(a.tags || []), ...(a.materials || []), ...(a.tymm_ana || []).map((c) => veliDili(c))].join(' '));
  for(const k in BASAMAK) ekle('oku', [], BASAMAK[k][0], `${BASAMAK[k][1]}: hangi basamakta?`, BASAMAK[k][2], ['basamak', k]);
  for(const m of AKADEMI) ekle('oku', [], m.emoji, m.title, m.sub || '', ['okuma', m.id], [m.text, ...(m.madde || []).flat(), m.bolum === 3 ? 'diskalkuli zorlanan' : ''].join(' '));
  for(const x of OYKU) ekle('oku', [x.s], '📖', `Öyküsü: ${x.ad}`, veliDili(x.kod, x.yas), ['oyku', x.kod, x.yas || ''], 'okusay hikâye kitap');
  ekle('oku', [], '📖', 'OkuSay öyküleri', 'Önce okuyun, sonra evde yapın', ['ekran', 'okusay'], 'hikâye kitap okusay');
  ekle('oku', ['oo', '1'], '🎒', '1. sınıfa başlarken', 'Ne bilmesi gerekir, ne gerekmez?', ['ekran', 'birinci'], 'okula hazırlık anaokulu');
  ekle('oku', [], '☀️', 'Yaz planı', 'Sekiz hafta, günde kısa bir iş', ['plan', 'yaz'], 'tatil unutma'); ekle('oku', [], '❄️', 'Yarıyıl planı', 'İki hafta, hafif işler', ['plan', 'yariyil'], 'sömestr tatil');
  ekle('oku', [], '🔠', 'Yazı boyu ve renkler', 'Büyük yazı, koyu görünüm', ['ekran', 'a11y'], 'ayar göz okuyamıyorum büyütme'); ekle('oku', [], '⏰', 'Hatırlatma', 'Günün bir anına bağlayın', ['ekran', 'notifications'], 'bildirim takvim alarm');
  DIZIN = L; DIZIN_ETK = etk.length; SOZLUK = new Set([...L.flatMap((x) => [...x.m[0][1], ...x.m[1][1]]), ...Object.keys(ES)].filter((w) => w.length > 4 && !/\d/.test(w))); return L;
}
/** “3. sınıf bölme” → { sinif:'3', soz:['bölme'] } */
export function araOku(q){
  const ek = [];
  let t = kucuk(q).replace(/(kerr?at|çarp[ıi]m|carpim)\s+(cetvel|tablo)\S*/, () => { ek.push('tablosu'); return 'çarpım'; }), sinif = null;
  t = t.replace(/([1-4])\s*[.\-’']?\s*(?:inci|nci|üncü|ncü|cı|ci)?\s*s[ıi]n[ıi]f\S*/, (_, n) => { sinif = n; return ' '; }).replace(/okul ?öncesi\S*|okul oncesi\S*|ana ?okulu\S*|anas[ıi]n[ıi]f[ıi]\S*|kreş\S*/, () => { sinif = 'oo'; return ' '; });
  const H = sozcuk(t), soz = H.filter((w) => !BOS.has(w) && w.length > 1);
  return { sinif, ek, soz:soz.length ? soz : H.filter((w) => w.length > 1).slice(0, 2) };
}
/** Bir sözün kayıttaki en iyi yeri. Aile Türkçe harf kullandıysa harfler ayrı sayılır (açı ≠ acı). */
function sozPuan(x, w){
  const deg0 = (tr) => { const deg = (soz, kat) => { let p = 0; for(const [a, W] of x.m) for(const y of W){ const u = uyar(soz, tr ? y : yalin(y)); if(u && a * u * kat > p) p = a * u * kat; } return p; };
    const k = tr ? w : yalin(w), es = Object.keys(ES).find((e) => uyar(k, tr ? e : yalin(e)));
    return Math.max(deg(k, 1), ...(es ? ES[es] : []).map((d) => deg(tr ? d : yalin(d), .6))); };
  return /[çğıöşü]/.test(w) && deg0(true) || deg0(false);
}
/** → { sinif, L:[…puanlı kayıt], gevsek } — her söz geçmeli; hiç yoksa sözlerden biri geçenler */
export function araBul(q, { cocuk = null, etk, ek = [] } = {}){
  const D = araDizin(etk), o = araOku(q), hedef = o.sinif || cocuk; if(!o.soz.length && !o.sinif) return { sinif:null, L:[], gevsek:false };
  const soz = o.soz.map(duzelt), EKLER = [...ek, ...o.ek].filter(Boolean), N = ['oo', '1', '2', '3', '4'];
  const kat = (s) => !hedef || !s.length ? 1.5 : [1.5, 1.05, .8, .65, .5][Math.min(...s.map((y) => Math.abs(N.indexOf(y) - N.indexOf(hedef))))];
  const tam = yalin(soz.join(' '));   // adı birebir yazılan konu, adında başka söz de geçenden önce gelir
  const P = D.filter((x) => !o.sinif || !x.s.length || x.s.includes(o.sinif)).map((x) => { const p = soz.map((w) => sozPuan(x, w)); return { ...x, tam:p.every(Boolean), puan:(yalin(kucuk(x.ad)) === tam ? 5 : 0) + (p.reduce((a, b) => a + b, 0) + EKLER.reduce((t, w) => t + sozPuan(x, w), 0)) * kat(x.s) }; });
  const sirala = (L) => L.sort((a, b) => b.puan - a.puan || a.ad.localeCompare(b.ad, 'tr'));
  if(!soz.length) return { sinif:o.sinif, gevsek:false, L:P.filter((x) => x.s.length && x.g !== 'yap') };
  const L = sirala(P.filter((x) => x.tam)), yan = L.length < 6 && soz.length > 1 ? sirala(P.filter((x) => !x.tam && x.puan >= 2)) : [];
  return { sinif:o.sinif, gevsek:!L.length && !!yan.length, L:[...L, ...yan] };
}
/* İlkokul programında hiç geçmeyen konular (MEB, 2026 programında arandı). Aile boşuna aramasın diye söylenir. */
const DISI = [[/ondalık|ondalik|virgüllü|virgullu/, 'Ondalık sayılar'], [/yüzde (?:hesab|kaç|probl)|yuzde (?:hesab|kac|probl)|^y[üu]zde(ler)?$|%/, 'Yüzde hesabı'], [/\basal/, 'Asal sayılar'], [/negatif|eksi sayı|eksi sayi/, 'Eksi sayılar'], [/metrekare|santimetrekare|m²|cm²/, 'Metrekare ve santimetrekare'], [/üslü|uslu say/, 'Üslü sayılar'], [/\bebob|\bekok|\bokek|\bobeb/, 'EBOB ve EKOK'], [/payda eşit|payda esit/, 'Payda eşitleme']];
export const araDisi = (q) => DISI.find(([r]) => r.test(kucuk(q)))?.[1] || '';
