/* ABMATO — StrategyView (Hesap yolları)
   Her yol: neden, evde yapılacak adımlar, denenecek işlemler. yas: [en küçük, en büyük]; liste seçili çocuğun yaşına uyanlarla başlar.
   Kaynak satırına yalnız doğrulanmış künye ya da “örnekler ABMATO’nundur” yazılır. */
import { islemBag } from '../core/islem.js';
import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { ICERIK_PROG } from '../data/icerik-curriculum.js';
import { KAYNAK } from '../data/birinci.js';
import { cizimKutu } from '../data/rehber.js';
import { YOL_CIZIM } from '../data/okul-cizim.js';

const STRATEGIES = [
  {
    id: 'finger_count', emoji: '🖐️', title: 'Parmakla Hesapla', sub: 'En yakındaki malzeme', yas: [5, 7],
    why: 'Parmak hep yanınızda. Parmakla hesaplamak yanlış değildir; işe yarayan bir yoldur.',
    evidence: '5–6 yaşındaki çocuklara altı kısa derste parmakla toplama gösterildi; çoğu daha çok doğru buldu (Poletti ve ark., 2025). Bir izleme çalışmasında, parmak kullanıp sonra bırakan çocuklar toplamada daha başarılıydı (Krenger ve Thevenot, 2026).',
    steps: [
      { eylem: 'Bir elini açsın: 5. İki elini açsın: 10.', ipucu: 'Beşi saydırmayın; “tam el” deyin.' },
      { eylem: '“3 göster” deyin. Sonra “2 daha aç” deyin. “Kaç oldu?” diye sorun.', ipucu: 'İkinci sayıyı öbür elinde de açabilir.' },
      { eylem: '7’yi göstersin: tam el ve 2 parmak.', ipucu: 'Beşten büyük sayılar böyle kolay görünür.' },
      { eylem: '4 + 3 için bir elde 4, öbür elde 3 açsın.', ipucu: 'Alışınca 4’ten sürdürsün: 5, 6, 7.' },
    ],
    practice: { items: ['3 + 2 = ?', '4 + 3 = ?', '5 + 4 = ?', '6 + 2 = ?', '3 + 5 = ?'] },
    parentTip: 'Parmağını yasaklamayın. Gerek duymadığında çoğu çocuk kendisi bırakır.',
  },
  {
    id: 'count_on', emoji: '➕', title: 'Büyükten Başla', sub: 'Baştan saymadan toplama', yas: [5, 7],
    why: '3 + 8 için 1’den saymak gerekmez. Çocuk 8’den başlar, üç adım sayar: 9, 10, 11.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki toplama çıktılarına dayanır.',
    steps: [
      { eylem: '3 + 8 yazın. “Hangisi daha büyük?” diye sorun.', ipucu: '“Hangisinden başlamak kolay?” da olur.' },
      { eylem: '“Aklında 8 var” deyin. Üç parmak açsın: 9, 10, 11.', ipucu: 'İlk parmakta 9 der; 8’i yeniden saymaz.' },
      { eylem: '“Neden 3’ten başlamadık?” diye sorun.', ipucu: 'İki yolu da denesin. Hangisi daha kısa?' },
    ],
    practice: { items: ['2 + 9 = ?', '3 + 8 = ?', '1 + 7 = ?', '4 + 6 = ?', '3 + 5 = ?'] },
    parentTip: 'Eklenen sayı küçükse bu yol kolaydır. İkisi de büyükse 10’a tamamlamayı deneyin.',
  },
  {
    id: 'doubles', emoji: '👥', title: 'İki Katı ve Bir Fazlası', sub: 'Eş sayılardan komşusuna geçme', yas: [6, 8],
    why: '6 + 6 = 12’yi bilen çocuk 6 + 7’yi de bulur: bir fazlası, 13.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki zihinden toplama çıktılarına dayanır.',
    steps: [
      { eylem: 'İki elinizle eş sayılar gösterin: 3 ve 3, 4 ve 4, 5 ve 5.', ipucu: 'Her seferinde toplamını söylesin: 4 + 4 = 8.' },
      { eylem: 'İki sıra düğme dizin, her sırada 6 tane. “Kaç oldu?” diye sorun.', ipucu: 'Düğmeleri karşılıklı dizin.' },
      { eylem: 'Bir sıraya 1 düğme ekleyin. “6 + 7 kaç eder?” diye sorun.', ipucu: 'Baştan saymadan bulabilir mi?' },
      { eylem: '5 + 6 ve 7 + 8 için de aynısını yapın.', ipucu: 'Bir oturuşta iki üç örnek yeter.' },
    ],
    practice: { items: ['4 + 4 = ?', '3 + 4 = ?', '5 + 5 = ?', '6 + 7 = ?', '8 + 9 = ?'] },
    parentTip: '“Buna yakın hangi toplamı biliyorsun?” sorusu çoğu zaman yeter.',
  },
  {
    id: 'make10', emoji: '🔟', title: '10’a Tamamla', sub: 'Önce 10, sonra kalanı', yas: [6, 9],
    why: '8 + 5 için çocuk 5’i 2 ve 3’e ayırır. 8 ile 2 on eder, 3 daha 13. Her toplamı ayrı ayrı ezberlemesi gerekmez.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki zihinden toplama çıktılarına dayanır.',
    steps: [
      { eylem: 'Alt alta iki sıra çizin, her sırada 5 kutu olsun: onluk kart.', ipucu: '10 gözlü yumurta kutusu da olur.' },
      { eylem: '8 kutuya birer nohut koyun. Kartın yanına 5 nohut daha bırakın.', ipucu: '“Kaç kutu boş kaldı?” diye sorun.' },
      { eylem: '“10 olması için kaç nohut taşırsın?” diye sorun. 2 nohut taşısın.', ipucu: 'Cevabı söylemeyin; boş kutulara baksın.' },
      { eylem: 'Kart doldu: 10. Dışarıda 3 kaldı: 13.', ipucu: 'Sonra 8 + 5 = 13 yazın.' },
      { eylem: '9 + 4 ve 7 + 6 ile yineleyin.', ipucu: 'Kartı gözünün önüne getirebiliyorsa nohutları kaldırın.' },
    ],
    practice: { items: ['8 + 5 = ?', '7 + 5 = ?', '9 + 4 = ?', '8 + 6 = ?', '7 + 6 = ?'] },
    parentTip: 'Alışması haftalar sürebilir. “Çabuk ol” yerine “Nasıl buldun?” deyin.',
  },
  {
    id: 'chunking', emoji: '✍️', title: 'Adımları Yaz', sub: 'Aklında tutmak yerine kâğıda yazma', yas: [7, 10],
    why: 'Bazı çocuklar ara sonucu aklında tutarken soruyu unutur. Yazınca yalnız düşünmesi kalır.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki toplama ve çıkarma çıktılarına dayanır.',
    steps: [
      { eylem: '47 + 28 için önce onlukları toplasın: 40 + 20 = 60. Yazsın.', ipucu: 'Okulda alt alta yazıyorsa o yolu da kullanabilir.' },
      { eylem: 'Sonra birlikleri toplasın: 7 + 8 = 15. Altına yazsın.', ipucu: 'Her adım ayrı satırda dursun.' },
      { eylem: 'İkisini toplasın: 60 + 15 = 75.', ipucu: '“Hangi adımdan emin değilsin?” diye sorun.' },
    ],
    practice: { items: ['36 + 47 = ?', '58 + 25 = ?', '64 + 19 = ?', '39 + 53 = ?'] },
    parentTip: 'Yazarak çözmek kolaya kaçmak değildir; istediği sürece yazsın.',
  },
  {
    id: 'think_add', emoji: '🔄', title: 'Toplamayı Düşün', sub: 'Çıkarmayı toplamaya çevirme', yas: [6, 8],
    why: '13 − 9 sorusunda geriye doğru dokuz adım saymak zordur. Çocuk “9’a kaç eklersem 13 olur?” diye düşünür ve 4’ü bulur.',
    evidence: 'Örnekler ABMATO’nundur; yol, programdaki toplama-çıkarma ilişkisine dayanır.',
    steps: [
      { eylem: '9 fasulye koyun. “13 olsun istiyoruz, kaç tane gerek?” diye sorun.', ipucu: 'Eklenenleri başka renkte seçin.' },
      { eylem: 'Çocuk 13 olana kadar ekler ve eklediklerini sayar: 4.', ipucu: 'Önce 10’a tamamlayabilir: 1, sonra 3.' },
      { eylem: '9 + 4 = 13 ve 13 − 9 = 4 yazın. “Bu ikisi nasıl benziyor?” diye sorun.', ipucu: 'Aynı üç sayı iki işlemde de var.' },
    ],
    practice: { items: ['12 − 9 = ?', '11 − 8 = ?', '14 − 9 = ?', '13 − 11 = ?'] },
    parentTip: 'Sayılar birbirine yakınsa bu yol kısa sürer. 13 − 2 gibi sorularda geriye saymak daha kolaydır; seçimi çocuğa bırakın.',
  },
  {
    id: 'add_up', emoji: '🪜', title: 'Araya Ekle', sub: 'İki sayı arasındaki yolu bulma', yas: [8, 10],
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
    id: 'shift', emoji: '↔️', title: 'İkisini de Kaydır', sub: 'Farkı bozmadan kolay sayıya geçme', yas: [8, 10],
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
    id: 'double_mul', emoji: '✌️', title: 'Katla', sub: 'İki katından dört katına', yas: [7, 9],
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
    id: 'known_mul', emoji: '🧭', title: 'Bildiğinden Git', sub: 'Bilinen çarpımdan yenisini bulma', yas: [8, 10],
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
    id: 'reverse_mul', emoji: '🪞', title: 'Çarpmayı Ters Oku', sub: 'Bölmeyi çarpmadan bulma', yas: [7, 10],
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
    const c = app._getChild(), y = { preschool:5, grade_1:6, grade_2:7, grade_3:8, grade_4:9 }[c?.ageGroup];
    const S = [...STRATEGIES].sort((a, b) => a.yas[0] - b.yas[0] || a.yas[1] - b.yas[1]), uyar = (s) => !!y && s.yas[0] <= y && y <= s.yas[1];
    const kart = (s) => `<button class="satir" onclick="App._strategyOpen('${s.id}')"><span aria-hidden="true">${s.emoji}</span><span><strong>${s.title}</strong><small>${s.sub} · <span class="isl">${s.yas.join('–')} yaş</span></small></span></button>`;
    const liste = (L) => `<div class="etk-liste">${L.map(kart).join('')}</div>`, bas = (ad) => `<div class="baslik-satir"><h2>${ad}</h2></div>`, U = S.filter(uyar), K = S.filter((s) => !uyar(s));
    el.innerHTML = islemBag(`<p class="giris">Birkaç toplamı iyi bilen çocuk, öbürlerini onlardan bulabilir. Bir yol seçin, bir hafta onunla oynayın.</p>
      ${U.length ? `${bas(`${app._esc(c.name || 'Çocuğunuz')} için`)}${liste(U)}${bas('Öbür yollar')}` : ''}${liste(K)}`);
  }

  /** Tek bir yol */
  static renderDetail(app, id){
    const s = STRATEGIES.find(x => x.id === id);
    const el = document.getElementById('strategies-body');
    if(!s || !el) return;
    const ttsBtn = app._a11y ? app._a11y.ttsButton(s.title + '. ' + s.why, { label:'🔊 Dinle' }) : '';
    el.innerHTML = islemBag(`
      <button class="btn btn-ghost btn-sm" onclick="App._strategyClose()" style="margin-bottom:.6rem">← Geri</button>
      <div class="card">
        <div class="card-body">
          <div style="display:flex;align-items:center;gap:.85rem;margin-bottom:.6rem">
            <span style="font-size:2.5rem">${s.emoji}</span>
            <div style="flex:1"><h2 tabindex="-1" style="margin:0;font-size:var(--t-xl);outline:none">${s.title}</h2><p class="muted" style="font-size:var(--t-sm);margin:.1rem 0 0">${s.sub} · <span class="isl">${s.yas.join('–')} yaş</span></p></div>
            ${ttsBtn}
          </div>
          <p style="font-size:var(--t-md);line-height:1.65;margin-bottom:.8rem">${s.why}</p>
          ${cizimKutu(YOL_CIZIM[s.id]?.())}
          <h3 style="font-size:var(--t-lg);margin-bottom:.6rem">Adım adım</h3>
          <ol style="padding-left:1.2rem;display:flex;flex-direction:column;gap:.6rem;margin-bottom:.9rem">
            ${s.steps.map(st => `
              <li style="line-height:1.55">
                <strong>${st.eylem}</strong>
                ${st.ipucu ? `<p class="muted" style="font-size:var(--t-sm);margin:.2rem 0 0">💡 ${st.ipucu}</p>` : ''}
              </li>
            `).join('')}
          </ol>

          ${s.practice ? `
            <h3 style="font-size:var(--t-lg);margin-bottom:.4rem">Deneyin</h3>
            <p class="muted" style="font-size:var(--t-sm);margin-bottom:.5rem">Bir oturuşta iki üç tanesi yeter.</p>
            <div style="display:flex;flex-wrap:wrap;gap:.45rem;margin-bottom:.85rem">
              ${s.practice.items.map((x) => `<span class="chip" style="font-size:var(--t-md);padding:.5rem .7rem;font-weight:800;font-feature-settings:'tnum'">${x}</span>`).join('')}
            </div>
          ` : ''}
          ${MASADA[s.id] ? `<button class="btn btn-soft btn-block" style="margin-bottom:.85rem" onclick="App._masaKisa('${MASADA[s.id]}')">🧮 Masada göster</button>` : ''}

          <div style="background:var(--amber-a);border-radius:var(--r-md);padding:.7rem .9rem;border:1px solid var(--border)">
            <strong style="color:var(--orange-d);font-size:var(--t-md)">İpucu</strong>
            <p style="font-size:var(--t-sm);line-height:1.55;margin-top:.3rem">${s.parentTip}</p>
          </div>

          ${/nohut|fasulye|düğme/i.test(s.steps.map((x) => x.eylem).join()) ? '<p class="muted" style="font-size:var(--t-sm);line-height:1.55;margin-top:.7rem"><strong>Dikkat:</strong> Küçük parçaları üç yaşından küçük kardeşten uzak tutun.</p>' : ''}
          ${ProgramView.bag(app, ICERIK_PROG['str-' + s.id])}
          <details class="rhb-kanit"><summary>Neye dayanıyor?</summary><p style="font-size:var(--t-sm);line-height:1.6">${KAYNAK.reduce((m, [ad, u]) => m.replace(ad, `<a href="${u}" rel="noopener" target="_blank">${ad}</a>`), s.evidence)}</p></details>
          <button class="btn btn-primary btn-block" style="margin-top:.85rem" onclick="App._strategyComplete('${s.id}')">Bu yolu denedik ✓</button>
        </div>
      </div>
    `);
  }
}
