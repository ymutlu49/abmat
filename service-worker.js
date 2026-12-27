/* ABMATO — Service Worker
 *
 * Strateji:
 *   - Statik varlıklar (CSS, JS, fontlar): cache-first
 *   - HTML (index): network-first, offline fallback cache
 *
 * Sürüm: build-site.mjs yayımda CACHE_VERSION'ı ve js/css yollarını dosya özetinden kendisi yazar.
 * Yeni bir js/css dosyası CORE_ASSETS'e eklenmezse derleme durur. Yayımda js satırlarının yerine paket adları yazılır.
 */

const CACHE_VERSION = 'v16';
const CACHE_NAME = `abmat-${CACHE_VERSION}`;
const OFFLINE_URL = './offline.html';

// Önceden cache'lenecek çekirdek dosyalar (app shell)
const CORE_ASSETS = [
  './',
  './index.html',
  './offline.html',
  './manifest.json',
  './fonts/fonts.css',
  './fonts/nunito-latin-wght-normal.woff2',
  './fonts/nunito-tr-wght-normal.woff2',
  './fonts/nunito-extra-wght-normal.woff2',
  './fonts/dm-mono-latin-500-normal.woff2',
  './css/tokens.css',
  './css/base.css',
  './css/components.css',
  './css/oyun.css',
  './css/masa.css',
  './css/utilities.css',
  './css/a11y.css',
  './js/main.js',
  './js/App.js',
  './js/core/constants.js',
  './js/core/eski-tarayici.js',
  './js/core/tymm.js',
  './js/core/yasa-gore.js', './js/core/sade.js', './js/core/islem.js', './js/core/islem-anlat.js', './js/core/islem-yanlis.js', './js/core/gun.js', './js/core/cocuk-depo.js', './js/core/odak-koru.js',
  './js/core/etkinlik-suz.js',
  './js/core/ses.js',
  './js/data/activities.js',
  './js/data/tymm-ilkokul-outcomes.js',
  './js/data/tymm-okuloncesi-outcomes.js',
  './js/data/tymm-veli-dili.js',
  './js/data/activity-curriculum.js',
  './js/data/math-talk-extended.js',
  './js/data/aksam-sorulari.js',
  './js/data/rehber.js', './js/data/rehber-konu.js',
  './js/data/yaz.js',
  './js/data/yariyil.js',
  './js/data/birinci.js',
  './js/data/bilgi.js',
  './js/data/okusay.js',
  './js/data/diskalkuli.js',
  './js/data/kitaplar.js',
  './js/data/basamak.js',
  './js/data/home-trajectory.js',
  './js/data/basamak-program.js',
  './js/data/activity-trajectory.js',
  './js/data/derin.js',
  './js/data/anlar.js',
  './js/data/etk-sor.js',
  './js/data/akademi.js',
  './js/views/AnView.js',
  './js/data/tatil.js',
  './js/views/YazView.js',
  './js/views/BirinciView.js',
  './js/views/OykuView.js',
  './js/views/BasamakView.js', './js/views/AraView.js',
  './js/views/DerinView.js',
  './js/data/masa.js',
  './js/views/MasaView.js',
  './js/views/SayiYoluView.js',
  './js/views/ProblemView.js',
  './js/views/SayiDogrusuView.js',
  './js/data/problem.js',
  './js/data/sayi-dogrusu.js',
  './js/views/BugunView.js',
  './js/views/RehberView.js',
  './js/data/etkinlik-duzey.js',
  './js/data/etkinlik-kaynak.js',
  './js/data/oyun-yollari.js',
  './js/data/icerik-curriculum.js',
  './js/data/oyun-gorsel.js', './js/data/okul-cizim.js', './js/data/islem-cizim.js',
  './js/data/oyun-cekirdek.js',
  './js/data/oyunlar-1-2.js',
  './js/data/oyunlar-3-4.js',
  './js/data/oyunlar-oo.js',
  './js/data/oyunlar.js',
  './js/data/oyun-ipucu.js',
  './js/data/yanlis-tur.js',
  './js/services/StorageService.js',
  './js/services/ActivityRepository.js',
  './js/services/RecommendationEngine.js',
  './js/services/BadgeEngine.js',
  './js/services/TeacherMessageService.js',
  './js/services/TakvimService.js',
  './js/services/PlannerService.js',
  './js/services/NotificationService.js',
  './js/services/StreakService.js',
  './js/services/AnxietyTracker.js',
  './js/services/AdaptiveEngine.js',
  './js/services/A11yService.js',
  './js/services/SubtypeService.js',
  './js/services/SpacedRetrievalService.js',
  './js/services/ErrorPatternService.js',
  './js/services/ChildModeService.js',
  './js/services/ExportService.js',
  './js/services/ContentService.js',
  './js/services/AuthService.js',
  './js/views/BaseView.js',
  './js/views/BreathingView.js',
  './js/views/MagnitudeGameView.js',
  './js/views/StructuredSubitizingView.js',
  './js/views/CorsiBlockGameView.js',
  './js/views/FactPracticeView.js',
  './js/views/DiskalkuliView.js',
  './js/views/StrategyView.js',
  './js/views/SubtypeProfileView.js',
  './js/views/EmbodiedNumberLineView.js',
  './js/views/MathTalkExtView.js',
  './js/views/AksamView.js',
  './js/views/ErrorReportView.js',
  './js/views/A11ySettingsView.js',
  './js/views/KidsModeView.js',
  './js/views/AdminPanelView.js',
  './js/views/AboutView.js',
  './js/views/ProgramView.js',
  './js/views/OyunView.js',
  './js/views/YolView.js',
  './js/views/GelisimView.js',
  './js/views/OzetView.js',
  './js/data/konu-adi.js',
  './js/services/YolService.js',
  './js/services/YerService.js', './js/services/AraService.js',
  './js/data/etkinlik-cizim.js',
  './js/data/malzeme.js',
  './js/data/kagit-oyun.js',
  './js/skill-bridge/index.js',
  './js/skill-bridge/data.js',
  './js/skill-bridge/SkillProgressStore.js',
  './js/skill-bridge/SkillRepository.js',
  './js/skill-bridge/SkillProgressService.js',
  './js/skill-bridge/SkillBridgeView.js',
  './js/skill-bridge/SkillBridgeApp.js',
  './icons/icon.svg',
  './icons/acm-mark.svg',
];

// Install: çekirdek varlıkları cache'le
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Tek dosyanın hatası bütün önbelleği boşa çıkarmasın; tarayıcının sakladığı “bulunamadı” yanıtı da atlanır
      return Promise.all(CORE_ASSETS.map((u) => cache.add(u).catch(() => cache.add(new Request(u, { cache:'reload' }))).catch((err) => {
        console.warn('[SW] Önbelleğe alınamadı:', u, err);
      })));
    }).then(() => self.skipWaiting())
  );
});

// Activate: eski cache'leri temizle
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((k) => k.startsWith('abmat-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: farklı stratejiler
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Sadece GET isteklerini yönet
  if (request.method !== 'GET') return;

  // “Saklama” denen istek (sürüm denetimi) doğrudan ağa gider
  if (request.cache === 'no-store') return;

  // Chrome extensions vb. özel şemaları atla
  if (!url.protocol.startsWith('http')) return;

  // HTML navigation: network-first, cache fallback, offline fallback
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          // Sırayla: istenen URL → index.html → offline.html
          const cached = await caches.match(request);
          if (cached) return cached;
          const shell = await caches.match('./index.html');
          if (shell) return shell;
          const offline = await caches.match(OFFLINE_URL);
          if (offline) return offline;
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        })
    );
    return;
  }

  // Statik varlıklar (JS, CSS, icons): cache-first, network güncelleme
  // (push, notificationclick handler'ları aşağıda)
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        // Arka planda yeniden indir (stale-while-revalidate gibi)
        fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, response));
            }
          })
          .catch(() => {});
        return cached;
      }
      return fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => {
          // Offline fallback — boş yanıt yerine 503 dönelim
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
    })
  );
});

/* ══════════════════════════════════════════════════════════
   PUSH NOTIFICATIONS — Altyapı (push servisi opsiyonel)
   - push: gerçek bir Web Push sunucusundan gelen JSON payload
     ya da local self.postMessage ile tetiklenebilir.
   - notificationclick: bildirim tıklanırsa ilgili sayfayı aç.
   - showLocalNotification mesaj kanalı: client tarafından
     gönderilen { type:'show-notif', ... } mesajını işler — bu
     sayede gerçek push aboneliği olmadan da test edilebilir.
══════════════════════════════════════════════════════════ */
self.addEventListener('push', (event) => {
  let payload = { title: 'ABMATO', body: 'Bir hatırlatıcınız var', url: '/' };
  if(event.data){
    try { payload = { ...payload, ...event.data.json() }; }
    catch { payload.body = event.data.text(); }
  }
  event.waitUntil(self.registration.showNotification(payload.title, {
    body: payload.body,
    icon: payload.icon || './icons/acm-mark.svg',
    badge: payload.badge || './icons/acm-mark.svg',
    tag: payload.tag || 'abmat',
    data: { url: payload.url || './' },
    requireInteraction: false,
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || './';
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for(const c of clientsList){
      if(c.url.includes(url) && 'focus' in c) return c.focus();
    }
    if(self.clients.openWindow) return self.clients.openWindow(url);
  })());
});

// Lokal test: client'tan { type:'show-notif', title, body } mesajı gelirse
self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if(msg.type === 'show-notif'){
    self.registration.showNotification(msg.title || 'ABMATO', {
      body: msg.body || '',
      icon: './icons/acm-mark.svg',
      badge: './icons/acm-mark.svg',
      tag: msg.tag || 'abmat-local',
      data: { url: msg.url || './' },
    });
  }
  if(msg.type === 'skipWaiting') self.skipWaiting();
});
