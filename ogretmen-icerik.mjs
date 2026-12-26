/* ABMATO — Öğretmenler için: haftalık aile mesajları ve aile atölyesi (yalnız site ve PDF).
   Mesajlar öğrenme çıktısı → etkinlik → oyun bağından kendiliğinden kurulur; elle yazılmaz. */
import { ACTIVITIES } from './js/data/activities.js';
import { OYUN } from './js/data/oyunlar.js';
import { AKSAM_SORULARI } from './js/data/aksam-sorulari.js';
import { activitiesForOutcome, veliDili, bagCoz } from './js/core/tymm.js';

const SITE = 'https://abmato.com';
const ACT = new Map(ACTIVITIES.map((a) => [a.id, a]));
const KOLAY = { easy: 0, medium: 1, hard: 2 };

/** Çıktı için özellikle hazırlanmış etkinlikler; sıralamadan önce gelir. */
const TERCIH = { 'MAT.1.3.2': 'u03', 'MAT.2.3.6': 'u11', 'MAT.4.1.6': 'u26', 'MAT.4.1.11': 'q10', 'MAT.4.1.12': 'u27', 'MAT.4.3.4': 'o11', 'MAT.4.3.7': 'u23' };

/** Bir sınıfın (ya da yaşın) çıktıları için mesajlar; aynı etkinlik olabildiğince yinelenmez. */
export function mesajlar(ciktilar, yas) {
  const say = new Map(), oyku = new Map(), n = (m, k) => m.get(k) || 0;
  return ciktilar.map((o) => {
    const a = activitiesForOutcome(o.code, yas).map((x) => ({ ana: x.ana, ...ACT.get(x.id) }))
      .sort((x, y) => ((y.id === TERCIH[o.code]) - (x.id === TERCIH[o.code])) || (n(say, x.id) - n(say, y.id)) || (y.ana - x.ana) || (KOLAY[x.difficulty] - KOLAY[y.difficulty]) || (x.dur - y.dur))[0];
    say.set(a.id, n(say, a.id) + 1);
    const q = AKSAM_SORULARI.filter((s) => s.s.some((x) => bagCoz(x[3]).some((b) => b.kod === o.code && (!yas || b.yas === yas))))
      .sort((x, y) => n(oyku, x.id) - n(oyku, y.id))[0];
    if (q) oyku.set(q.id, n(oyku, q.id) + 1);
    const metin = [
      `*${yas ? 'Bu hafta' : 'Bu hafta okulda'}:* ${veliDili(o.code, yas)}`, '',
      `🏠 *Evde ${a.dur} dakika: ${a.title}*`, a.desc, `${SITE}/etkinlikler/${a.id}`, '',
      `🎮 *Birlikte oyun: ${OYUN[o.code].ad}*`, `${SITE}/app/#oyun=${o.code}${yas ? '@' + yas : ''}`, '',
      ...(q ? [`🌙 *Akşam öyküsü: ${q.ad}*`, `${SITE}/aksam-sorulari#${q.id}`, ''] : []),
      'Bu bir ödev değil; hepsini yapmanız gerekmiyor, biri yeter. Yanlış bulursa düzeltmeden önce “Nasıl buldun?” diye sorun.',
    ].join('\n');
    return { kod: o.code, ad: veliDili(o.code, yas), etkinlik: a.id, metin };
  });
}

/** Hafta ortasında gönderilecek kısa hatırlatmalar */
export const HATIRLATMA = [
  'Bu akşam sofrayı çocuğunuz kursun. “Kaç tabak lazım? Nasıl bildin?” diye sorun. Bir soru yeter.',
  'Haftanın etkinliğine sıra gelmediyse sorun değil. Bu akşam 5 dakika ayırın; yarım kalsa da olur.',
  `Yatmadan önce üç dakikanız var mı? Kısa bir öykü seçin, bir soru sorun: ${SITE}/aksam-sorulari`,
  'Çocuğunuz yanlış mı buldu? Düzeltmeden önce “Nasıl buldun?” deyin, sonra birlikte bakın.',
  'Markette iki ürünü çocuğunuz karşılaştırsın: Hangisi daha ağır, hangisi daha ucuz? Nereden anladı?',
  `Bugün yorgunsanız yalnızca bir oyun oynayın: ${SITE}/app/`,
  'Çocuğunuza sorun: “Bu hafta yaptıklarımızdan hangisini arkadaşına öğretirdin?”',
  'Yolda şekil arayın: Beş dakikada kaç daire, kaç dikdörtgen bulursunuz?',
];

/* ── Aile atölyesi (40 dakika) ── */
export const ATOLYE = {
  amac: 'Aileler dört kısa etkinliği çocuklarıyla dener ve birini evde ne zaman yapacaklarına karar vererek çıkar.',
  hazirlik: [
    'Dört masa kurun. Her masaya bir masa kartı ve kartta yazan malzemeyi koyun.',
    'Masa kartlarını ve ev kartlarını yazdırın. Her aileye bir ev kartı düşsün.',
    'Kardeşler için bir köşe ayırın: kâğıt, boya kalemi, bloklar.',
    'Daveti bir hafta önce, hatırlatmayı bir gün önce gönderin. Çalışan aileler için akşam saatini düşünün.',
  ],
  akis: [
    ['0–5', 'Karşılama', '“Bugün matematik anlatmayacağız, çocuklarla oynayacağız” deyin. Kimseye matematiği sevip sevmediğini sormayın.'],
    ['5–10', 'Gösterim', 'Bir çocukla masalardan birini oynayın. Aileler üç şeye baksın: soruyorum, bekliyorum, dinliyorum. Çocuk yanlış bulursa “Nasıl buldun?” deyin.'],
    ['10–30', 'Dört masa', 'Aileler masalarda beşer dakika kalır. Siz dolaşın; ailenin yerine geçmeyin, gördüğünüz güzel bir soruyu yüksek sesle söyleyin.'],
    ['30–35', 'Gün seçme', 'Her aile bir etkinlik ve bir gün seçer, ev kartına yazar. İsteyen telefonuna hatırlatma ekler: uygulamada “Bu haftanız” → “Telefonunuz hatırlatsın”.'],
    ['35–40', 'Kapanış', 'İki aile seçtiği günü söylesin; istemeyen söylemez. Haftalık mesajların hangi gün geleceğini duyurun.'],
  ],
  dikkat: [
    'Hiçbir aileyi tahtaya kaldırmayın, soruyla sınamayın.',
    'Okuma yazması sınırlı olan ya da Türkçesi yeni gelişen aileye kartı okutmayın; etkinliği göstererek anlatın.',
    'Gelemeyen aileye ev kartını ve masa kartlarını çocukla gönderin.',
    'Çocukların düzeyini ailelerin önünde karşılaştırmayın.',
  ],
  davet: 'Değerli aileler,\n[gün ve saat] sınıfımızda çocuklarınızla birlikte 40 dakika matematik oyunu oynayacağız. Ders anlatmayacağız; hazırlık gerekmiyor, matematiği iyi bilmeniz de gerekmiyor. Kardeşler gelebilir. Evde kolayca yapabileceğiniz birkaç etkinlikle ayrılacaksınız.\nGelebilecekseniz bu mesaja “geliyoruz” yazmanız yeter.\n[Öğretmenin adı]',
  masalar: [
    ['Okul öncesi', ['k04', 'r04', 'r02', 'o09']],
    ['1–2. sınıf', ['g04', 'r08', 'o09', 's05']],
    ['3–4. sınıf', ['g10', 'o14', 'm02', 'q08']],
  ],
  son: 'Bir hafta sonra tek soru sorun: “Seçtiğiniz etkinliği yapabildiniz mi, yapamadıysanız ne engel oldu?” Engeller, sonraki mesajın konusudur.',
};
export const masaEtkinlik = (id) => ACT.get(id);
