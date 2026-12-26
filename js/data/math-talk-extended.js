/* ══════════════════════════════════════════════════════════
   ABMATO — Genişletilmiş Math Talk Sözlüğü
   Levine ve ark. (2010) → ev içi math talk → erken sayı becerisi.
   Günün 6 anı için hazır sorular:
   • mutfak / banyo / yatma / araba-yol / market / oyun
══════════════════════════════════════════════════════════ */

export const MATH_TALK_CONTEXTS = Object.freeze([
  { id: 'kitchen', emoji: '🍳', ad: 'Mutfakta' },
  { id: 'bath',    emoji: '🛁', ad: 'Banyoda',  renk: '#06B6D4' },
  { id: 'bedtime', emoji: '🌙', ad: 'Yatmadan' },
  { id: 'commute', emoji: '🚗', ad: 'Yolda',    renk: '#10B981' },
  { id: 'market',  emoji: '🛒', ad: 'Markette' },
  { id: 'play',    emoji: '🎲', ad: 'Oyunda',   renk: '#0D9488' },
]);

export const MATH_TALK_EXTENDED = Object.freeze([
  // ─── MUTFAK ──────────────────────────────────────
  { ctx: 'kitchen', age: '3-5', kategori: 'sayma', soru: 'Tabağa kaç tane domates koyalım?', neden: 'Birebir eşleme + sayma', prog:'MAB.1@48-60:ç' },
  { ctx: 'kitchen', age: '3-5', kategori: 'karşılaştırma', soru: 'Hangi bardakta daha çok su var?', neden: 'Hacim sezgisi', prog:'MAB.4@48-60:d' },
  { ctx: 'kitchen', age: '3-5', kategori: 'sıralama', soru: 'Önce ne, sonra ne yaptık?', neden: 'Süreç + sıralama', prog:'MAB.8@48-60:a' },
  { ctx: 'kitchen', age: '5-7', kategori: 'kesir', soru: 'Bu elmayı 4 kişiye nasıl bölelim?', neden: 'Eşit paylaşım', prog:'MAB.5@60-72:c 2.1.7:a' },
  { ctx: 'kitchen', age: '7-10', kategori: 'ölçme', soru: 'Bardağın 3\'te 2\'si ne kadar?', neden: 'Kesir uygulaması', prog:'3.1.11:ab' },
  { ctx: 'kitchen', age: '5-7', kategori: 'tahmin', soru: 'Sence kaç kaşık şeker var?', neden: 'Tahmin + doğrulama', prog:'MAB.4@60-72:a 1.1.7:b' },
  { ctx: 'kitchen', age: '7-10', kategori: 'oran', soru: 'Tarif 4 kişilik; 6 kişilik için ne yaparız?', neden: 'Oran orantı', prog:'4.2.7:b' },
  { ctx: 'kitchen', age: '7-10', kategori: 'zaman', soru: 'Saat kaçta yemek hazır olur?', neden: 'Süre hesabı', prog:'3.1.12' },

  // ─── BANYO ──────────────────────────────────────
  { ctx: 'bath', age: '3-5', kategori: 'sayma', soru: 'Diş fırçalarken 10\'a kadar sayalım mı?', neden: 'Sayma akıcılığı', prog:'MAB.1@48-60:a' },
  { ctx: 'bath', age: '3-5', kategori: 'şekil', soru: 'Banyoda kaç kare görüyorsun? (fayanslar)', neden: 'Geometri farkındalığı', prog:'MAB.9@48-60:a' },
  { ctx: 'bath', age: '5-7', kategori: 'ölçme', soru: 'Suyu doldurmak ne kadar sürdü?', neden: 'Süre kavramı', prog:'MAB.4@60-72:a 3.1.14:a' },
  { ctx: 'bath', age: '5-7', kategori: 'kesir', soru: 'Şampuanın yarısı bitti — ne kadar kaldı?', neden: 'Kesir gözlemi', prog:'MAB.2@60-72:b 2.1.7:b' },
  { ctx: 'bath', age: '7-10', kategori: 'hacim', soru: 'Bu küvet kaç litre alır sence?', neden: 'Tahmin + ölçme', prog:'3.3.5:b' },

  // ─── YATMA ──────────────────────────────────────
  { ctx: 'bedtime', age: '3-5', kategori: 'sayma', soru: 'Yastığında kaç yıldız var?', neden: 'Sayma + ilgi', prog:'MAB.1@48-60:ç' },
  { ctx: 'bedtime', age: '3-5', kategori: 'sıralama', soru: 'Hangi hikâyeyi önce okuyalım?', neden: 'Karar + sıralama', prog:'MAB.1@48-60:d' },
  { ctx: 'bedtime', age: '5-7', kategori: 'zaman', soru: 'Yarın saat kaçta kalkacaksın?', neden: 'Saat okuma', prog:'MAB.9@60-72:b 2.1.9' },
  { ctx: 'bedtime', age: '5-7', kategori: 'mantık', soru: 'Bugün ne öğrendin? Yarın ne yapacaksın?', neden: 'Yansıma + planlama', prog:'MAB.8@60-72:a' },
  { ctx: 'bedtime', age: '7-10', kategori: 'olasılık', soru: 'Sence yarın yağmur yağar mı? Bunu nereden anlarız?', neden: 'Olasılık sezgisi', prog:'4.4.1' },

  // ─── YOLDA ──────────────────────────────────────
  { ctx: 'commute', age: '3-5', kategori: 'sayma', soru: 'Kaç kırmızı araba görüyorsun?', neden: 'Görsel sayma', prog:'MAB.1@48-60:ç' },
  { ctx: 'commute', age: '3-5', kategori: 'karşılaştırma', soru: 'Hangi araba daha büyük?', neden: 'Boyut karşılaştırma', prog:'MAB.4@48-60:d' },
  { ctx: 'commute', age: '5-7', kategori: 'mesafe', soru: 'Eve kaç dakika kaldı sence?', neden: 'Süre tahmini', prog:'3.1.14:b' },
  { ctx: 'commute', age: '5-7', kategori: 'okuma', soru: 'O tabelada ne yazıyor? Kaç sayı var?', neden: 'Sayı tanıma', prog:'MAB.9@60-72:c 1.1.1:c' },
  { ctx: 'commute', age: '7-10', kategori: 'hız', soru: 'Saatte 60 km gidersek 30 km ne kadar sürer?', neden: 'Hız orantı', prog:'4.2.7:b' },

  // ─── MARKET ──────────────────────────────────────
  { ctx: 'market', age: '3-5', kategori: 'sayma', soru: 'Sepete kaç tane elma koyalım?', neden: 'Sayma + amaç', prog:'MAB.1@48-60:ç' },
  { ctx: 'market', age: '3-5', kategori: 'sınıflama', soru: 'Bu raftaki en küçük paket hangisi?', neden: 'Karşılaştırma', prog:'MAB.4@48-60:d' },
  { ctx: 'market', age: '5-7', kategori: 'para', soru: '5 lira veriyoruz, 3 lira tutuyor. Üstü kaç?', neden: 'Çıkarma uygulaması', prog:'MAB.5@60-72:b 1.2.1:a' },
  { ctx: 'market', age: '5-7', kategori: 'tahmin', soru: 'Ne dersin, sepetimiz 50 lirayı geçer mi?', neden: 'Toplama tahmini', prog:'2.2.1:d' },
  { ctx: 'market', age: '7-10', kategori: 'oran', soru: 'Kilo 20 lira; yarım kilosu kaç eder?', neden: 'Yarı + çarpma', prog:'4.1.10:b' },
  { ctx: 'market', age: '7-10', kategori: 'para', soru: 'Tanesi 40 lira, üç alana iki öde. Üçüne kaç lira öderiz?', neden: 'Çarpma + karar', prog:'3.2.6:be' },

  // ─── OYUN ──────────────────────────────────────
  { ctx: 'play', age: '3-5', kategori: 'örüntü', soru: 'Renkleri sıralayalım: kırmızı, mavi, kırmızı, mavi… sonra hangisi?', neden: 'Örüntü tanıma', prog:'MAB.4@48-60:b' },
  { ctx: 'play', age: '3-5', kategori: 'sayma', soru: 'Bu yapı kaç bloktan oluşuyor?', neden: 'Geometri + sayma', prog:'MAB.1@48-60:ç' },
  { ctx: 'play', age: '5-7', kategori: 'oyun', soru: 'İki zar atsak toplam en çok kaç gelebilir? Deneyelim mi?', neden: 'Toplama + tahmin', prog:'MAB.4@60-72:e 1.2.2:b' },
  { ctx: 'play', age: '5-7', kategori: 'strateji', soru: 'Bu oyunu kazanmak için en iyi yol nedir?', neden: 'Mantıksal düşünme', prog:'MAB.7@60-72:a' },
  { ctx: 'play', age: '7-10', kategori: 'koordinat', soru: '"3 sağa, 2 yukarı" git — nereye varacaksın?', neden: 'Uzamsal koordinat', prog:'1.3.1:b 2.3.6:c' },
  { ctx: 'play', age: '7-10', kategori: 'olasılık', soru: 'Parayı 10 kez atsak sence kaç kez yazı gelir? Deneyelim mi?', neden: 'Olasılık sezgisi', prog:'4.4.1' },
]);

/* ─── Yardımcı: rastgele bir soru çek ──────────────── */
export function pickRandomTalk({ ctx = null, age = null } = {}){
  let pool = MATH_TALK_EXTENDED;
  if(ctx) pool = pool.filter(t => t.ctx === ctx);
  if(age) pool = pool.filter(t => t.age === age || t.age.startsWith(age.split('-')[0]));
  if(!pool.length) pool = MATH_TALK_EXTENDED;
  return pool[Math.floor(Math.random() * pool.length)];
}

/* ─── Aile rutin tetikleyicileri (gün içi 3 anı) ──── */
export const ROUTINE_TRIGGERS = Object.freeze([
  { time: 'morning',   hour: 8,  ctx: 'kitchen', emoji: '☀️', label: 'Sabah Mutfak Anı', soru: 'Kahvaltıda kaç dilim ekmek var?' },
  { time: 'afternoon', hour: 14, ctx: 'play',    emoji: '🌤️', label: 'Öğleden Sonra Oyun Anı', soru: 'Oynadığın oyunda kaç parça var?' },
  { time: 'evening',   hour: 20, ctx: 'bedtime', emoji: '🌙', label: 'Akşam Yatma Anı', soru: 'Bugün kaç farklı renk gördün?' },
]);
