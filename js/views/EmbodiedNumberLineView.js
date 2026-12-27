/* ABMATO — EmbodiedNumberLineView (Yer Sayı Doğrusu)
   Ekransız etkinlik: çocuk yere çizilen sayı doğrusunda yürür. Adımların eşit olması önemlidir (Dackermann ve ark., 2016). */
import { islemBag } from '../core/islem.js';
import { BaseView } from './BaseView.js';
import { ProgramView } from './ProgramView.js';
import { ICERIK_PROG } from '../data/icerik-curriculum.js';

export const YER_ADIM = [
  ['📏', 'Çizgiyi hazırlayın', [
    'Tebeşir, ip ya da kâğıt bantla uzun bir çizgi çekin.',
    'Birer adım arayla 11 işaret koyun; bütün adımlar eşit olsun.',
    'İlk işarete 0, son işarete 10 yazın.',
    '“5 nereye gelir?” diye sorun. Yerini o bulsun.']],
  ['🚶', 'Yürüyüp söyleyin', [
    '0’da dursun. Her adımda bastığı sayıyı söylesin.',
    '“5’e git” deyin. “Kaç adım attın?” diye sorun.',
    '“6 ile 7 arasında dur” deyin. 6’yı geçer, 7’ye varmaz.',
    'Geri dönerken tersten sayın: 10, 9, 8…']],
  ['🎯', 'Önce tahmin, sonra adım', [
    'Yalnız 0 ile 10 görünsün; aradaki işaretleri silin ya da örtün.',
    '“7 nerede?” diye sorun. Gidip dursun.',
    '“Sayarak bakalım mı?” deyin. Birlikte adımlayın.',
    'Dört beş sayı yeter. Sıkılınca bırakın.']],
  ['➕', 'İleri ve geri', [
    '5’te dursun. “3 ileri git. Neredesin?” diye sorun.',
    'Sonra “2 geri gel” deyin.',
    'Yaptığını kâğıda yazın: 5 + 3 = 8, 8 − 2 = 6.']],
  ['💯', '0’dan 100’e (2. sınıf)', [
    'İşaretlere 0, 10, 20, 30 diye 100’e kadar yazın.',
    '“23 nerede?” diye sorun. 20 ile 30’un arasında durur.',
    '“Neden orada?” diye sorun. Yanındaki sayıları kullanarak anlatsın.']],
];
const KANIT = 'Eşit adımlarla yürüyerek çizgiyi bölen 2. sınıf öğrencileri, bunu yürümeden çalışanlardan daha çok ilerledi. Hesaba etkisi sınırlı kaldı (<a href="https://doi.org/10.1007/s10339-016-0763-8" rel="noopener" target="_blank">Dackermann ve ark., 2016</a>). Sayıları bir dans halısında adım atarak karşılaştıran okul öncesi çocukları, sayı doğrusunda yer bulmada daha çok ilerledi (<a href="https://doi.org/10.3758/s13423-010-0031-3" rel="noopener" target="_blank">Fischer ve ark., 2011</a>). İki çalışmada da özel bir düzenek vardı; evdeki bu oyun ayrıca denenmedi.';

export class EmbodiedNumberLineView extends BaseView {
  static render(app){
    const el = document.getElementById('embodied-body');
    if(!el) return;
    const ses = app._a11y ? app._a11y.ttsButton('Yer sayı doğrusu. Yere bir çizgi çekin, eşit adımlarla 0’dan 10’a kadar işaretleyin. Çocuğunuz üstünde yürüsün.', { label:'🔊 Dinle' }) : '';
    el.innerHTML = islemBag(`<div class="rhb-ic">
      <div class="kutu"><p>Çocuğunuz yere çizilen sayı doğrusunda yürür. Sayıların sırasını ve arasını adımıyla görür.</p>
        <p style="margin-top:.4rem"><strong>5–9 yaş · 10 dakika · Tebeşir, ip ya da bant</strong></p>${ses}</div>
      <p><strong>Dikkat:</strong> Merdivenden ve araç yolundan uzak bir yer seçin. İpi yere bantlayın; oyun bitince kaldırın.</p>
      <p>Hepsini bir günde yapmayın. İlk gün yalnız ilk ikisi yeter.</p>
      ${YER_ADIM.map(([ikon, ad, L], i) => `<div class="rhb-kutu"><h3>${i + 1}. <span aria-hidden="true">${ikon}</span> ${ad}</h3><ul>${L.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}
      <div class="kutu"><h3>Yanlış yere giderse</h3><p>“Yanlış” demeyin. “Sayarak bakalım mı?” deyin; yerini kendisi bulsun.</p></div></div>
      ${ProgramView.bag(app, ICERIK_PROG['yer-dogrusu'])}
      <details class="rhb-kanit"><summary>Neye dayanıyor?</summary><p style="font-size:var(--t-sm);line-height:1.6">${KANIT}</p></details>
      <button class="btn btn-primary btn-block" onclick="App._embodiedComplete()">Bunu yaptık ✓</button>`);
  }
}
