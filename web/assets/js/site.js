/* ═══════════════════════════════════════════════════════════
   ABMATO web sitesi — hafif etkileşim katmanı
   Bağımsız, framework yok. Progresif geliştirme:
   JS kapalıyken de sayfa tamamen okunur.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* Giriş kapısı kaldırıldı: ABMATO hesap istemez.
   Eski girişten kalan oturum bilgisini cihazdan sil; NuMap'ten gelen tek
   kullanımlık ?sso= biletini adresten temizle (kullanılmaz, paylaşılmasın). */
  try {
    localStorage.removeItem('numap_token');
    localStorage.removeItem('numap_user');
  } catch (e) { /* depolama kapalı */ }
  try {
    var u = new URL(location.href);
    if (u.searchParams.has('sso')) { u.searchParams.delete('sso'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
  } catch (e) { /* eski tarayıcı */ }

  /* Mobil menü */
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.getAttribute('data-open') === 'true';
      nav.setAttribute('data-open', String(!open));
      toggle.setAttribute('aria-expanded', String(!open));
    });
    var kapat = function () { nav.setAttribute('data-open', 'false'); toggle.setAttribute('aria-expanded', 'false'); };
    nav.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', kapat); });
    /* Esc kapatır; odak menüden çıkınca menü arkada açık kalmaz. */
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.getAttribute('data-open') === 'true') { kapat(); toggle.focus(); } });
    nav.addEventListener('focusout', function (e) { if (e.relatedTarget && !nav.contains(e.relatedTarget)) kapat(); });
  }

  /* Aktif menü bağlantısı (aria-current) */
  var path = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (path === '') path = '/';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    var hp = href.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (hp === path || (hp !== '/' && path.indexOf(hp) === 0)) {
      a.setAttribute('aria-current', 'page');
    }
  });

  /* Scroll ile beliren bölümler */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* “← Tüm etkinlikler”: listeden gelindiyse aynı süzgeçle döner. */
  var liste = document.querySelector('[data-liste]');
  if (liste && document.referrer.indexOf(location.origin + '/etkinlikler?') === 0) liste.href = document.referrer;

  /* Yıl */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

/* Bağlantı bir açılır bölümü gösteriyorsa (#MAT.1.1.1) onu aç */
(function () {
  function ac() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView({ block: 'center' }); }
  }
  window.addEventListener('hashchange', ac);
  ac();
})();

/* Hazır mesajı kopyala */
(function () {
  if (!navigator.clipboard) return;
  document.querySelectorAll('[data-kopyala]').forEach(function (b) {
    var ad = b.textContent;
    b.hidden = false;
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.getAttribute('data-kopyala')).then(function () { b.textContent = 'Kopyalandı ✓'; }, function () { b.textContent = 'Kopyalanamadı, metni seçin'; })
        .then(function () { setTimeout(function () { b.textContent = ad; }, 2500); });
    });
  });
})();
