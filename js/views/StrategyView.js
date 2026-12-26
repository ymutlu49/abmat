/* ══════════════════════════════════════════════════════════
   ABMATO — StrategyView
   Diskalkuli için kanıt-temelli strateji modülleri:
     • make10        — 10’a tamamlama (toplama olgu hatırlama)
     • doubles       — İkilemeler ve neredeyse ikilemeler
     • finger_count  — Yapılandırılmış parmak sayma (5-6 yaş)
     • chunking      — Çalışma belleği için parçalama
     • count_on      — Daha büyük sayıdan başlayarak sayma
   Her modül: kısa açıklama, adım adım uygulama, ebeveyn ipucu,
   "şimdi dene" interaktif mini görev.
══════════════════════════════════════════════════════════ */

import { islemBag } from '../core/islem.js';
import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { ICERIK_PROG } from '../data/icerik-curriculum.js';

const STRATEGIES = [
  {
    id: 'make10',
    emoji: '🔟',
    title: '10’a Tamamlama',
    sub: 'Toplamları ezberlemeden bulma',
    target: 'fact_retrieval',
    age: '6-9 yaş',
    why: 'Çocuk 8+5 sorusunu, 8+2+3 olarak parçalayıp önce 10’a, sonra 13’e ulaşır. Böylece her toplamı ayrı ayrı ezberlemesi gerekmez.',
    evidence: 'Fuson (1992).',
    steps: [
      { eylem: 'Onluk çerçeve (10’luk yumurta kartonu) çıkarın. Üst sıra 5, alt sıra 5.', ipucu: 'Sayıyı önce görsün, sonra yazsın.' },
      { eylem: 'Çocuğa "8 + 5 = ?" sorusunu yazın. 8 boncuğu çerçeveye yerleştirin (üst sıra dolu, alt sırada 3).', ipucu: 'Soruyu görsel olarak temsil edin.' },
      { eylem: '"5’i nasıl bölelim ki 10’a tamamlayalım?" diye sorun. Çocuk 2+3 olduğunu görsün.', ipucu: 'Cevabı söylemeyin — çocuk 5’in 2 ve 3’e bölünebileceğini fark etsin.' },
      { eylem: '2 boncukla alt sırayı tamamlayın; çerçeve doldu: 10. Kalan 3 boncuğu çerçevenin yanına koyun. "10, 3 daha, 13" deyin.', ipucu: 'Sonra 8 + 5 = 13 diye yazın.' },
      { eylem: '6+7, 9+4, 8+6 ile tekrarlayın. Her seferinde önce çerçeve, sonra zihin.', ipucu: '5 örnek sonra çerçeveyi kaldırın — zihinsel görselleştirme yeterli.' },
    ],
    practice: { type: 'make10', items: [[8,5],[7,5],[9,4],[8,6],[7,6]] },
    parentTip: 'Alışması haftalar sürebilir; günde 5 dakika yeter. Hızlanmasını istemek yerine "nasıl yaptın?" sorusunu sorun.',
  },
  {
    id: 'doubles',
    emoji: '👥',
    title: 'İkilemeler ve Yakın İkilemeler',
    sub: 'Aynı sayının kendisiyle toplamı + 1',
    target: 'fact_retrieval',
    age: '6-8 yaş',
    why: '4+4=8, 5+5=10, 6+6=12 gibi ikilemeler kolay öğrenilen toplamlardır. Sonra 4+5 = (4+4)+1 olarak çıkarılır. Çocuk birkaç toplamdan diğerlerini türetir.',
    evidence: 'Baroody (2006); Carpenter & Moser (1984).',
    steps: [
      { eylem: 'Aynı renk iki kart serisi (1+1, 2+2, ..., 10+10) hazırlayın. Her gün 3 tanesini gösterin.', ipucu: 'İki sıraya eşit dizin.' },
      { eylem: 'Çocuk ikilemeleri akıcı söyleyince "yakın ikileme" tanıtın: 4+5 nedir? "4+4 ne?" diye sorun.', ipucu: 'Bağlantıyı kuran soruyu sorun.' },
      { eylem: '"4+4 = 8 ise, 4+5 = 8+1 = 9" diyaloğunu kurun. Zihinsel matematiği sesli düşünün.', ipucu: 'Nasıl düşündüğünüzü yüksek sesle söyleyin.' },
      { eylem: '5 yakın-ikileme örneği yapın: 3+4, 5+6, 6+7, 7+8, 8+9.', ipucu: 'Bir seferde iki üç örnek yeter.' },
    ],
    practice: { type: 'doubles', items: [[4,4],[3,4],[5,5],[6,7],[8,9]] },
    parentTip: 'İkilemeleri bilen çocuk 6+7 gibi toplamları kendisi bulabilir.',
  },
  {
    id: 'finger_count',
    emoji: '🖐️',
    title: 'Parmakla Sayma',
    sub: 'Parmaklar matematiğin ilk somut aracı',
    target: 'number_sense',
    age: '4-7 yaş',
    why: 'Parmaklar her zaman yanımızda olan somut malzemedir. Küçük yaşta parmakla saymak yanlış değil, işe yarayan bir basamaktır.',
    evidence: 'Berteletti & Booth (2024); Reeve & Humberstone (2011).',
    steps: [
      { eylem: 'Çocuğun her iki elini düz tutmasını sağlayın. "Bu beş, bu da beş, toplam on" deyin.', ipucu: 'Beşi bir bütün olarak görsün.' },
      { eylem: '"3 göster" deyin. Sol elden 3 parmak. "Şimdi 2 daha ekle". Toplamı parmaklara bakarak söylesin.', ipucu: 'Parmaktan parmağa geçişi gösterin.' },
      { eylem: 'Sol el = ilk sayı, sağ el = eklenen. Toplam = açık parmak sayısı. Bu kuralı tekrarlayın.', ipucu: 'Hep aynı düzeni kullanın.' },
      { eylem: '"5’ten büyük" sayılarda: 7 = "tam el (5) + 2 parmak".', ipucu: 'Beşi saydırmadan, tam el olarak gösterin.' },
    ],
    practice: { type: 'finger', items: [[3,2],[4,3],[5,4],[6,2],[3,5]] },
    parentTip: 'Parmakla saymak geride kalmak değildir. Çocuk 8 yaşında da parmağını kullanabilir; yasaklamayın.',
  },
  {
    id: 'count_on',
    emoji: '➕',
    title: 'Büyükten Saymaya Başla',
    sub: '3+8, "8’den başlayıp 3 ekle" mantığı',
    target: 'fact_retrieval',
    age: '5-7 yaş',
    why: 'Toplamada büyük sayıdan başlamak sayma adımını azaltır. 8+3 için 1’den 11’e saymak yerine 8 → 9, 10, 11 demek (3 adım).',
    evidence: 'Carpenter & Moser (1984); Geary (2011).',
    steps: [
      { eylem: '3+8 sorusunda "hangi sayı daha büyük?" diye sorun. Çocuk 8’i seçsin.', ipucu: 'Karar vermeyi çocuğa bırakın.' },
      { eylem: '"8’den başlayalım. 8... 9, 10, 11. Demek ki 3+8=11" sürecini sesli yapın.', ipucu: 'Parmak veya boncukla destekleyin.' },
      { eylem: 'Tersini deneyin: 1+9. Çocuk büyüğünden başlasın: 9, 10. Cevap 10.', ipucu: '"Başlamak için en kolay yer neresi?" sorun.' },
    ],
    practice: { type: 'count_on', items: [[2,9],[3,8],[1,7],[4,6],[3,5]] },
    parentTip: '"Önce büyük, sonra say" kuralı günlük hayatta da işe yarar; merdivende, sofrada deneyin.',
  },
  {
    id: 'chunking',
    emoji: '🧩',
    title: 'Adımları Yazarak Çözme',
    sub: 'Adımı yaz, aklında tutma',
    target: 'working_memory',
    age: '7-10 yaş',
    why: 'Bazı çocuklar ara sonuçları akılda tutmakta zorlanır. Her adımı yazmak bu yükü azaltır.',
    evidence: 'Raghubar ve ark. (2010).',
    steps: [
      { eylem: '47+28 işlemini alt alta yazın: birler birlerin, onlar onların altına gelsin.', ipucu: 'Sütunları renklendirebilirsiniz.' },
      { eylem: 'Önce birler: 7+8=15. "5 yaz, 1 elde." 1’i onlar sütununun üstüne koyun.', ipucu: 'Eldeyi farklı renkle yazın.' },
      { eylem: 'Sonra onlar: 4+2+1 (elde) = 7. Cevap: 75.', ipucu: 'Adımları seslendirin.' },
      { eylem: '3-4 örnek tekrarlayın. Kademeli olarak yazma yükünü azaltın (önce sütun, sonra zihinsel).', ipucu: 'Süre tutmayın.' },
    ],
    parentTip: 'Yazarak çözmek kolaya kaçmak değildir; istediği sürece yazsın.',
  },
  {
    id: 'think_add', emoji: '🔄', title: 'Toplamayı Düşün', sub: 'Çıkarmayı toplamaya çevirme', target: 'fact_retrieval', age: '6-8 yaş',
    why: '13 − 9 sorusunda geriye doğru dokuz adım saymak zordur. Çocuk “9’a kaç eklersem 13 olur?” diye düşünür ve 4’ü bulur.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki toplama-çıkarma ilişkisine dayanır.',
    steps: [
      { eylem: 'Masaya 9 fasulye koyun. “13 olsun istiyoruz, kaç tane gerek?” diye sorun.', ipucu: 'Eklenenleri başka renkte seçin.' },
      { eylem: 'Çocuk 13 olana kadar ekler ve eklediklerini sayar: 4.', ipucu: 'Önce 10’a tamamlayabilir: 1, sonra 3.' },
      { eylem: '9 + 4 = 13 ve 13 − 9 = 4 yazın. “Bu ikisi nasıl benziyor?” diye sorun.', ipucu: 'Aynı üç sayı iki işlemde de var.' },
    ],
    practice: { items: ['12 − 9 = ?', '11 − 8 = ?', '14 − 9 = ?', '13 − 11 = ?'] },
    parentTip: 'Sayılar birbirine yakınsa bu yol kısa sürer. 13 − 2 gibi sorularda geriye saymak daha kolaydır; seçimi çocuğa bırakın.',
  },
  {
    id: 'add_up', emoji: '🪜', title: 'Araya Ekle', sub: 'İki sayı arasındaki yolu bulma', target: 'procedural', age: '8-10 yaş',
    why: '62 − 58 için onluk bozmaya gerek yoktur. 58’den 60’a 2, 60’tan 62’ye 2 adım; fark 4’tür.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki zihinden çıkarma çıktısına dayanır.',
    steps: [
      { eylem: 'Bir çizgi çizin, sola 58, sağa 62 yazın.', ipucu: 'Ölçekli olması gerekmez.' },
      { eylem: '“58’den sonraki yuvarlak sayı hangisi?” diye sorun. 60’a atlayın, üstüne +2 yazın.', ipucu: 'Yuvarlak sayı: sonu sıfır olan.' },
      { eylem: '60’tan 62’ye atlayın: +2. Atlamaları toplayın: 2 + 2 = 4.', ipucu: 'Para üstünü de böyle bulabilirsiniz.' },
    ],
    practice: { items: ['71 − 68 = ?', '103 − 97 = ?', '200 − 185 = ?', '1000 − 960 = ?'] },
    parentTip: '“Sayılar birbirine yakın mı?” diye sorun. Uzaksa başka bir yol daha kolay olabilir.',
  },
  {
    id: 'shift', emoji: '↔️', title: 'İkisini de Kaydır', sub: 'Farkı bozmadan kolay sayıya geçme', target: 'procedural', age: '8-10 yaş',
    why: '52 − 19 yerine 53 − 20 yapılır. İki sayıya da 1 eklenince fark değişmez: ikisi de 33’tür.',
    evidence: 'Örnekler ABMATO’nundur.',
    steps: [
      { eylem: 'İki kardeşin yaşını yazın: 12 ve 9. “Fark kaç?” diye sorun: 3.', ipucu: 'Kendi ailenizin yaşlarını kullanın.' },
      { eylem: '“Bir yıl sonra fark ne olur?” diye sorun: 13 − 10 yine 3.', ipucu: 'Fark neden değişmedi? Çocuk anlatsın.' },
      { eylem: '52 − 19’da ikisine de 1 ekleyin: 53 − 20 = 33.', ipucu: 'Amaç, çıkan sayıyı yuvarlak yapmak.' },
    ],
    practice: { items: ['45 − 19 = ?', '63 − 28 = ?', '81 − 39 = ?', '150 − 98 = ?'] },
    parentTip: 'Toplamada böyle olmaz: birine 1 ekleyince ötekinden 1 almak gerekir. Karıştırırsa yaş örneğine dönün.',
  },
  {
    id: 'double_mul', emoji: '✌️', title: 'Katla', sub: 'İki katından dört katına', target: 'fact_retrieval', age: '7-9 yaş',
    why: '4 × 7’yi bilmeyen çocuk 2 × 7 = 14’ü bulur, sonra onu ikiye katlar: 28.',
    evidence: 'Örnekler ABMATO’nundur; çarpma sınırı programdaki gibidir.',
    steps: [
      { eylem: '2 tabağa 7’şer nohut koyun: 14.', ipucu: 'Saymadan “7, 7 daha” diyebilir.' },
      { eylem: 'Yanına aynısını bir kez daha kurun. Şimdi 4 tabak var: 14 + 14 = 28.', ipucu: '“Kaç tabak oldu?” diye sorun.' },
      { eylem: '2 × 7 = 14 ve 4 × 7 = 28 yazın. “Ne iki katına çıktı?” diye sorun.', ipucu: '' },
    ],
    practice: { items: ['4 × 3 = ?', '4 × 6 = ?', '4 × 8 = ?', '4 × 9 = ?'] },
    parentTip: '“İki katını biliyor musun?” sorusu çoğu zaman yeter.',
  },
  {
    id: 'known_mul', emoji: '🧭', title: 'Bildiğinden Git', sub: 'Bilinen çarpımdan yenisini bulma', target: 'fact_retrieval', age: '8-10 yaş',
    why: '6 × 7 zor gelirse 5 × 7 = 35’ten bir 7 daha eklenir: 42. 9 × 7 için 10 × 7 = 70’ten bir 7 çıkarılır: 63.',
    evidence: 'Örnekler ABMATO’nundur; çarpma sınırı programdaki gibidir.',
    steps: [
      { eylem: 'Kareli kâğıda 5 sıra, her sırada 7 kare boyayın: 35.', ipucu: 'Beşerli saymak kolaydır.' },
      { eylem: 'Bir sıra daha boyayın: 35 + 7 = 42. Artık 6 sıra var.', ipucu: '6 × 7 = 42.' },
      { eylem: '9 × 7 için 10 sıra düşünün, bir sırayı silin: 70 − 7 = 63.', ipucu: '“Bir sıra fazla mı, eksik mi?”' },
    ],
    practice: { items: ['6 × 8 = ?', '9 × 6 = ?', '7 × 8 = ?', '9 × 8 = ?'] },
    parentTip: 'Cevabı değil, yolu sorun: “Hangisinden gidersin?”',
  },
  {
    id: 'reverse_mul', emoji: '🪞', title: 'Çarpmayı Ters Oku', sub: 'Bölmeyi çarpmadan bulma', target: 'fact_retrieval', age: '7-10 yaş',
    why: '42 ÷ 6 için çocuk “6 kere kaç 42 eder?” diye düşünür: 7. Bölme için ayrı bir tablo öğrenmesi gerekmez.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki çarpma-bölme ilişkisine dayanır.',
    steps: [
      { eylem: '12 fasulyeyi üçerli sıralara dizin: 4 sıra.', ipucu: '' },
      { eylem: 'Önce çarpmayı söyleyin: 4 × 3 = 12. Sonra sorun: “12’de kaç tane 3 var?”', ipucu: 'Aynı dizilişe bakıyorsunuz.' },
      { eylem: '3 × ? = 12 ve 12 ÷ 3 = ? yazın. “İkisi aynı soru mu?” diye sorun.', ipucu: 'Çocuk kendi cümlesiyle anlatsın.' },
    ],
    practice: { items: ['20 ÷ 5 = ?', '18 ÷ 3 = ?', '42 ÷ 7 = ?', '56 ÷ 8 = ?'] },
    parentTip: 'İkinci sınıfta 20’ye kadar olanlar yeter; öbürleri üçüncü sınıf içindir.',
  },
];

/** Yolun Matematik Masası'ndaki başlangıç durumu (yazımı: js/data/masa.js) */
const MASADA = { make10:'onluk:8,5', doubles:'onluk:6,7', count_on:'dogru:20,9', think_add:'onluk:9,3', add_up:'dogru:100,68', shift:'dogru:100,45', double_mul:'alan:4,6', known_mul:'alan:6,8,1', reverse_mul:'alan:4,5' };

export class StrategyView extends BaseView {
  static all(){ return STRATEGIES; }
  static get(id){ return STRATEGIES.find(s => s.id === id); }

  static render(app){
    const el = document.getElementById('strategies-body');
    if(!el) return;
    el.innerHTML = islemBag(`
      <p class="giris">Birkaç toplamı iyi bilen çocuk, diğerlerini onlardan bulabilir. Bir yol seçin ve bir hafta boyunca onunla oynayın.</p>

      <div style="display:flex;flex-direction:column;gap:.6rem">
        ${STRATEGIES.map(s => `
          <div class="card">
            <div class="card-body">
              <div style="display:flex;align-items:flex-start;gap:.85rem;margin-bottom:.5rem">
                <span style="font-size:2rem">${s.emoji}</span>
                <div style="flex:1">
                  <strong style="font-size:var(--t-lg);display:block">${s.title}</strong>
                  <p class="muted" style="font-size:var(--t-sm);margin-top:.15rem">${s.sub} · ${s.age}</p>
                </div>
                <button class="btn btn-soft btn-sm" onclick="App._strategyOpen('${s.id}')" aria-label="${s.title}: aç">Aç</button>
              </div>
              <p style="font-size:var(--t-sm);color:var(--text2);line-height:1.55">${s.why}</p>
            </div>
          </div>
        `).join('')}
      </div>
    `);
  }

  /** Tek bir stratejiyi modal/inline detay olarak aç */
  static renderDetail(app, id){
    const s = STRATEGIES.find(x => x.id === id);
    const el = document.getElementById('strategies-body');
    if(!s || !el) return;
    const ttsBtn = app._a11y ? app._a11y.ttsButton(s.title + '. ' + s.why) : '';
    el.innerHTML = islemBag(`
      <button class="btn btn-ghost btn-sm" onclick="App._strategyClose()" style="margin-bottom:.6rem">← Geri</button>
      <div class="card">
        <div class="card-body">
          <div style="display:flex;align-items:center;gap:.85rem;margin-bottom:.6rem">
            <span style="font-size:2.5rem">${s.emoji}</span>
            <div style="flex:1"><h3 style="margin:0">${s.title}</h3><p class="muted" style="font-size:var(--t-sm);margin:.1rem 0 0">${s.sub}</p></div>
            ${ttsBtn}
          </div>
          <p style="font-size:var(--t-md);line-height:1.65;margin-bottom:.8rem">${s.why}</p>
          <p class="muted" style="font-size:var(--t-xs);margin-bottom:.8rem"><strong>Kaynak:</strong> ${s.evidence}</p>

          <div class="sec-header"><span class="sec-title">Adım adım</span></div>
          <ol style="padding-left:1.2rem;display:flex;flex-direction:column;gap:.6rem;margin-bottom:.9rem">
            ${s.steps.map(st => `
              <li style="line-height:1.55">
                <strong>${st.eylem}</strong>
                ${st.ipucu ? `<p class="muted" style="font-size:var(--t-sm);margin:.2rem 0 0">💡 ${st.ipucu}</p>` : ''}
              </li>
            `).join('')}
          </ol>

          ${s.practice ? `
            <div class="sec-header"><span class="sec-title">Deneyin</span></div>
            <p class="muted" style="font-size:var(--t-sm);margin-bottom:.5rem">Bu stratejiyle çocuğunuzla aşağıdaki örnekleri çözün.</p>
            <div style="display:flex;flex-wrap:wrap;gap:.45rem;margin-bottom:.85rem">
              ${s.practice.items.map((x) => `<span class="chip" style="font-size:var(--t-md);padding:.5rem .7rem;font-weight:800;font-feature-settings:'tnum'">${typeof x === 'string' ? x : `${x[0]} + ${x[1]} = ?`}</span>`).join('')}
            </div>
          ` : ''}
          ${MASADA[s.id] ? `<button class="btn btn-soft btn-block" style="margin-bottom:.85rem" onclick="App._masaKisa('${MASADA[s.id]}')">🧮 Masada göster</button>` : ''}

          <div style="background:var(--amber-a);border-radius:var(--r-md);padding:.7rem .9rem;border:1px solid var(--border)">
            <strong style="color:var(--orange-d);font-size:var(--t-md)">İpucu</strong>
            <p style="font-size:var(--t-sm);line-height:1.55;margin-top:.3rem">${s.parentTip}</p>
          </div>

          ${ProgramView.bag(app, ICERIK_PROG['str-' + s.id])}
          <button class="btn btn-primary btn-block" style="margin-top:.85rem" onclick="App._strategyComplete('${s.id}')">Bu yolu denedik ✓</button>
        </div>
      </div>
    `);
  }
}
