/* ABMATO — öğretmen okuma formu. İşaretler yalnız bu cihazda durur (localStorage: abmato_okuma_*); hiçbir yere kendiliğinden gönderilmez. */
(function () {
  'use strict';
  var ANAHTAR = 'abmato_okuma_';
  function oku(slug) { try { return JSON.parse(localStorage.getItem(ANAHTAR + slug)) || {}; } catch (e) { return {}; } }

  /* Bölüm listesi: kaç madde okundu? */
  document.querySelectorAll('[data-okuma-durum]').forEach(function (el) {
    var gecerli = (el.dataset.oz || '').split(' '); // sonradan değişen metnin eski işareti sayılmaz
    var d = oku(el.dataset.okumaDurum), n = Object.keys(d.m || {}).filter(function (k) { return d.m[k].s && gecerli.indexOf(k.split('#').pop()) > -1; }).length, t = +el.dataset.toplam;
    if (n) el.textContent = n >= t ? 'Bitti ✓' : n + ' / ' + t;
  });

  var form = document.querySelector('[data-okuma]');
  if (!form) return;
  var slug = form.dataset.okuma, d = oku(slug), madde = [].slice.call(form.querySelectorAll('.ok-madde'));
  d.m = d.m || {};
  var genel = form.querySelector('[data-genel]'), metin = form.querySelector('.ok-metin'), bildir = form.querySelector('.ok-bildir'), sayi = form.querySelector('[data-ok-sayi]'), git = form.querySelector('[data-ok="git"]');
  function anahtar(f) { return f.dataset.kod + '#' + f.dataset.oz; } // metin değiştiyse eski işaret sayılmaz

  function ciz() {
    var uygun = 0, sorun = [], kod = [];
    madde.forEach(function (f, i) {
      var x = d.m[anahtar(f)];
      f.querySelector('.ok-sorun').hidden = !(x && x.s === 'sorun');
      f.classList.toggle('tamam', !!(x && x.s));
      if (!x || !x.s) return;
      if (x.s === 'uygun') uygun++;
      else { kod.push((i + 1) + '=' + anahtar(f)); sorun.push('- ' + (i + 1) + '. ' + f.querySelector('legend').textContent.replace(/^\s*\d+\s*/, '').replace(/\s+/g, ' ').trim().slice(0, 70) +
        '\n  Sorun: ' + ((x.t || []).join(', ') || 'yazılmadı') + (x.n ? '\n  Öneri: ' + x.n.trim() : '')); }
    });
    var n = uygun + sorun.length;
    sayi.textContent = n + ' / ' + madde.length + ' okundu';
    git.textContent = n < madde.length ? 'Sıradaki' : 'Gönder';
    metin.value = 'ABMATO okuma: ' + form.dataset.baslik + '\nOkunan ' + n + ' / ' + madde.length + ' · Uygun ' + uygun + ' · Sorunlu ' + sorun.length +
      (sorun.length ? '\n\n' + sorun.join('\n') : '') + (d.g ? '\n\nEk: ' + d.g.trim() : '') + '\n\nBizim için: ' + slug + (kod.length ? ' · ' + kod.join(' · ') : '');
  }
  function yaz() {
    try { localStorage.setItem(ANAHTAR + slug, JSON.stringify(d)); } catch (e) { bildir.textContent = 'Bu cihaz işaretleri saklamıyor. Sayfayı kapatmadan gönderin.'; }
    ciz();
  }

  var yer = -1; // en son bakılan madde: “Sıradaki” işaretlenmeyende takılıp kalmaz, sona gelince başa döner
  madde.forEach(function (f) {
    var x = d.m[anahtar(f)];
    if (x) {
      f.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = r.value === x.s; });
      f.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.checked = (x.t || []).indexOf(c.value) > -1; });
      f.querySelector('textarea').value = x.n || '';
    }
    f.addEventListener('input', function () {
      yer = madde.indexOf(f);
      var s = f.querySelector('input[type=radio]:checked');
      d.m[anahtar(f)] = { s: s ? s.value : '', t: [].map.call(f.querySelectorAll('input[type=checkbox]:checked'), function (c) { return c.value; }), n: f.querySelector('textarea').value };
      yaz();
    });
  });
  genel.value = d.g || '';
  genel.addEventListener('input', function () { d.g = genel.value; yaz(); });

  function kay(el) { el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  git.addEventListener('click', function () {
    var kalan = madde.filter(function (f) { return !f.classList.contains('tamam'); }), s = kalan.filter(function (f) { return madde.indexOf(f) > yer; })[0] || kalan[0];
    if (s) yer = madde.indexOf(s);
    kay(s || form.querySelector('.ok-son'));
    if (s) s.querySelector('input').focus({ preventScroll: true });
  });
  form.querySelector('[data-ok="kopyala"]').addEventListener('click', function () {
    function elle() { metin.focus(); metin.select(); bildir.textContent = 'Metin seçildi. Basılı tutup kopyalayın.'; }
    if (!navigator.clipboard) return elle();
    navigator.clipboard.writeText(metin.value).then(function () { bildir.textContent = 'Metin kopyalandı.'; }, elle);
  });
  var pay = form.querySelector('[data-ok="paylas"]');
  if (navigator.share) { pay.hidden = false; pay.addEventListener('click', function () { navigator.share({ text: metin.value }).catch(function () {}); }); }
  form.querySelector('[data-ok="sil"]').addEventListener('click', function () {
    if (!confirm('Bu bölümdeki bütün işaretler ve notlar silinsin mi?')) return;
    try { localStorage.removeItem(ANAHTAR + slug); } catch (e) { /* yok */ }
    d = { m: {} }; form.reset(); ciz(); bildir.textContent = 'İşaretler silindi.'; kay(form);
  });
  ciz();
})();
