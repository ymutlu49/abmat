/* ABMATO — OzetView: öğretmene kısa özet.
   Veli satırları seçer, gidecek yazıyı görür, kendisi gönderir. Uygulama hiçbir şeyi kendiliğinden göndermez;
   yazı bir adrese eklenmez, yalnız telefonun paylaşma penceresine ya da panoya verilir. */
import { acilir } from '../core/sade.js';
import { KONU_ADI } from '../data/konu-adi.js';
import { YolService } from '../services/YolService.js';

const EN_COK = 3;
const NASIL = { easy:'kolay geldi', ok:'tam yerindeydi', hard:'zor geldi' };
const SORU = 'Evde ne yapmamızı önerirsiniz?';

export class OzetView {
  /** [{ ad: öbek başlığı, satir:[yazı], sec: baştan seçili mi }] */
  static #obekler(app, c, notlu){
    const K = Object.entries(c.ciktiOyun || {}).filter(([k, d]) => KONU_ADI[k.split('@')[0]] && d.son).sort(([, a], [, b]) => b.son.localeCompare(a.son));
    const konu = (hal) => [...new Set(K.filter(([k]) => YolService.durum(c, ...k.split('@')) === hal).map(([k]) => KONU_ADI[k.split('@')[0]]))].slice(0, EN_COK);
    const F = app._adaptEng.getFeedback(), etk = [...new Set(c.completedActivities || [])].map((id) => app._repo.byId(id)).filter(Boolean).slice(-EN_COK).reverse();
    return [
      { ad:'Rahat yaptıkları', satir:konu('rahat'), sec:true },
      { ad:'Biraz zorlandıkları', satir:konu('zor'), sec:true },
      { ad:'Üzerinde çalıştıklarımız', satir:konu('surer'), sec:true },
      { ad:'Evde denediklerimiz', satir:etk.map((a) => a.title + (NASIL[F[a.id]?.difficulty] ? ` (${NASIL[F[a.id].difficulty]})` : '')).concat(c.baslangic && !K.length ? ['Başlangıç oyunu'] : []), sec:true },
      { ad:'Notlarım', satir:app._teacherSvc.getMyNotes().slice(notlu ? -5 : -EN_COK).reverse().map((n) => n.text), sec:notlu },
    ].filter((o) => o.satir.length);
  }

  static ac(app, notlu = false){
    const c = app._getChild(); if(!c) return;
    const O = this.#obekler(app, c, notlu);
    if(!O.length){ app._toast('Önce birlikte bir oyun ya da etkinlik yapın'); return; }
    const ad = c.name && c.name !== 'Çocuğum' ? c.name : '';
    app._ozet = { O, ad };
    const isaret = (deger, yazi, sec) => `<label class="ozet-satir"><input type="checkbox" data-ozet="${deger}"${sec ? ' checked' : ''} onchange="App._ozetYaz()"><span>${app._esc(yazi)}</span></label>`;
    app._openModal(`<div class="ozet"><h2>Öğretmene kısa özet</h2>
      <p class="ozet-uyari">Yalnız öğretmenine gönderin, sınıf grubuna değil.</p>
      ${ad ? isaret('ad', `Adı yazsın: ${ad}`, true) : ''}
      ${O.map((o, i) => `<fieldset><legend>${o.ad}</legend>${o.satir.map((x, j) => isaret(`${i}-${j}`, x, o.sec)).join('')}</fieldset>`).join('')}
      <fieldset><legend>Sorum</legend>${isaret('soru', SORU, true)}</fieldset>
      ${acilir('👀', 'Gidecek yazı', '<p class="ozet-yazi" id="ozet-yazi"></p>')}</div>`,
    `<div class="modal-footer-row"><button class="btn btn-soft" data-ozet-is onclick="App._ozetKopyala()">Kopyala</button>${navigator.share ? '<button class="btn btn-primary" data-ozet-is onclick="App._ozetGonder()">Gönder</button>' : ''}</div>`);
    this.yaz(app);
  }

  static #yazi(app){
    const { O, ad } = app._ozet, S = new Set([...document.querySelectorAll('.ozet [data-ozet]:checked')].map((x) => x.dataset.ozet));
    const B = O.map((o, i) => [o.ad, o.satir.filter((_, j) => S.has(`${i}-${j}`))]).filter(([, L]) => L.length);
    if(!B.length && !S.has('soru')) return '';
    return [`Merhaba öğretmenim, ${S.has('ad') ? `${ad} ile` : 'çocuğumla'} evde matematik çalışıyoruz.`,
      ...B.map(([b, L]) => `${b}:\n${L.map((x) => '• ' + x).join('\n')}`), S.has('soru') && SORU,
      B.length && 'Bunlar evdeki oyun ve etkinliklerden; bir ölçme sonucu değildir.'].filter(Boolean).join('\n\n');
  }
  /** Seçim değişince gidecek yazıyı yeniler; hiçbir satır seçili değilse düğmeler kapanır. */
  static yaz(app){
    const y = this.#yazi(app), el = document.getElementById('ozet-yazi'); if(el) el.textContent = y || 'Bir satır seçin.';
    document.querySelectorAll('[data-ozet-is]').forEach((d) => { d.disabled = !y; });
  }
  static async gonder(app){
    try { await navigator.share({ text:this.#yazi(app) }); app._closeModal(); }
    catch(e){ if(e?.name !== 'AbortError') app._toast('Açılamadı, “Kopyala”yı deneyin', 'err'); }
  }
  static async kopyala(app){
    try { await navigator.clipboard.writeText(this.#yazi(app)); app._toast('Kopyalandı ✓', 'ok'); }
    catch { const d = document.querySelector('.ozet details'); if(d) d.open = true; app._toast('Kopyalanamadı; yazıyı seçip alın', 'err'); }
  }
}
