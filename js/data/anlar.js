/* ABMATO — Günün anları
   Yeni bir vakit açmak yerine zaten yaşanan bir ana tutunmak: sofra, yol, market, sıra, banyo, yatak.
   `dikkat`: notu uygulamada da görünür (güvenlik); öbür notlar yalnız sitede yazar.
   `an`: hatırlatmada geçen işaret (“Sofra kurulunca”). `saat`: hatırlatma için önerilen saat; aile değiştirir. */
export const ANLAR = {
  meal:{ ikon:'🍽️', ad:'Sofrada', an:'Sofra kurulunca', saat:'19:00', gunler:[1, 3], not:'Bardaklar, ekmek, tabaklar yeter.' },
  commute:{ ikon:'🚗', ad:'Yolda', an:'Yola çıkınca', saat:'08:15', gunler:[1, 3], not:'Direksiyondaysanız soruyu başkası sorsun; siz yolu izleyin.', dikkat:1 },
  market:{ ikon:'🛒', ad:'Alışverişte', an:'Alışverişe çıkınca', saat:'11:00', gunler:[5], not:'Rafın önünde bir soru yeter.' },
  waiting:{ ikon:'⏳', ad:'Sıra beklerken', an:'Sıra beklerken', saat:null, not:'Durakta, muayenehanede, kasada.' },
  bath:{ ikon:'🛁', ad:'Banyoda', an:'Banyo hazırlanırken', saat:'19:30', gunler:[2, 6], not:'Çocuğunuz sudayken yanından ayrılmayın.', dikkat:1 },
  bedtime:{ ikon:'🌙', ad:'Yatmadan önce', an:'Yatağa girince', saat:'20:45', gunler:[0, 3], not:'Kısa tutun; uykusu geldiyse yarına kalsın.' },
};
export const AN_SURE = 5;
/** Bir anda, bu yaşta, hemen sorulabilecek kısa işler. */
export const anListe = (L, an, grup) => L.filter((a) => a.sor && a.dur <= AN_SURE && a.context?.includes(an) && a.ageGroups.includes(grup));
