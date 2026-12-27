/* ═══════════════════════════════════════════════════════════
   ABMATO — Uygulama Giriş Noktası
   ES modül olarak yüklenir; DOM hazır olduğunda uygulamayı başlatır.
═══════════════════════════════════════════════════════════ */

import './core/eski-tarayici.js'; // ilk sırada kalmalı
import { MatEvdeApp } from './App.js';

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

// Tekil uygulama örneği
const App = new MatEvdeApp();

// HTML'deki inline onclick="App.xxx()" ifadelerinin çalışabilmesi için
// global alana aç. Modül kapsamı dışarıdan erişime izin vermediğinden
// bu adım gereklidir.
const once = window.App; // index.html’deki bekletici
window.App = App;

/* AUTO-BOOT: cihazda tamamlanmış profil varsa ana sayfayı, yoksa karşılama ekranını aç. */
function basla() { App.start(); if (once?.bekleyen) { once.birak(); App[once.bekleyen](); } }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla, { once: true });
else basla();

/* ══════════════════════════════════════════════════════════
   PWA — Service Worker kaydı
   Sessiz hata yönetimi: kayıt başarısız olursa app normal çalışır.
══════════════════════════════════════════════════════════ */
/** Açık sayfa yayındaki sürümden eski mi? Sayfa çoğu kez ağdan yeni gelir; o zaman yenilemeye gerek yoktur.
    Adresin sonu her seferinde değişir: servis işçisi elindeki eski kopyayı vermesin. */
async function eskiMi() {
  const s = document.querySelector('script[type=module][src*="main"]')?.getAttribute('src');
  try { const r = await fetch('./index.html?s=' + Date.now(), { cache: 'no-store' }); return r.ok && !!s && !(await r.text()).includes(s); } catch { return false; }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./service-worker.js')
      .then((reg) => {
        // Sayfa açıldığında zaten bekleyen yeni sürüm varsa kullanıcıya hemen söyle
        if (reg.waiting && navigator.serviceWorker.controller) {
          eskiMi().then((e) => e && window.App?._showUpdateReady?.(reg.waiting));
        }
        // Yeni güncelleme bulunduğunda
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              // Yeni SW kuruldu ama eski aktif — kullanıcıya bildir
              eskiMi().then((e) => e && window.App?._showUpdateReady?.(installing));
            }
          });
        });
        // Saatte bir update kontrolü
        setInterval(() => { try { reg.update(); } catch {} }, 60 * 60 * 1000);
      })
      .catch((err) => {
        console.warn('[ABMATO] SW registration failed:', err);
      });

    // Yeni sürüm devreye girince sayfa yalnız gerçekten eskiyse ve kimse bir iş yapmıyorsa kendiliğinden yenilenir.
    // Açık soru, oyun ya da form varsa yalnız “Yeni sürüm hazır” denir: ailenin yaptığı iş kaybolmasın.
    let ilk = !navigator.serviceWorker.controller, dokundu = false;
    addEventListener('pointerdown', () => { dokundu = true; }, { once: true, capture: true });
    addEventListener('keydown', () => { dokundu = true; }, { once: true, capture: true });
    navigator.serviceWorker.addEventListener('controllerchange', async () => {
      if (ilk) { ilk = false; return; }
      if (!(await eskiMi())) return;
      const bos = !dokundu && ['splash', 'dashboard'].includes(App._activeView) && !document.querySelector('.modal-overlay');
      if (bos) location.reload(); else App._showUpdateReady(null);
    });
  });
}

/* ══════════════════════════════════════════════════════════
   PWA — Install prompt (Chrome/Edge)
   `beforeinstallprompt` olayını yakala, kullanıcı uygulamayı
   "Add to Home Screen" yaptığında tetiklenecek butonu hazırla.
══════════════════════════════════════════════════════════ */
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  window.App._pwaInstallReady = true;
  if (typeof window.App._updateInstallButton === 'function') {
    window.App._updateInstallButton();
  }
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  window.App._pwaInstallReady = false;
  if (typeof window.App._updateInstallButton === 'function') {
    window.App._updateInstallButton();
  }
});

// App'ten kullanılabilmesi için
window.App._triggerInstall = async function () {
  if (!deferredInstallPrompt) return false;
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  window.App._pwaInstallReady = false;
  return choice.outcome === 'accepted';
};
