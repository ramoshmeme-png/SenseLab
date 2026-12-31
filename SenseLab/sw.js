/**
 * SenseLab PWA Service Worker (sw.js)
 * Cache-First strategy for all app assets, styles, ES6 modules, and the full 354-experiment dataset.
 * External Gemini API / Worker requests stay Network-Only so offline fallback activates cleanly.
 */

const CACHE_NAME = 'senselab-pwa-v32';
const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/dept_chem.png',
  './icons/dept_phys.svg',
  './icons/dept_bio.png',
  './icons/dept_earth.png',
  './styles/main.css',
  './data/assets.js',
  './data/engineSpecs.js',
  './data/experiments.js',
  './engine/audioEngine.js',
  './engine/hapticPatterns.js',
  './engine/formulas.js',
  './engine/sensory.js',
  './engine/renderer.js',
  './engine/apparatus3d.js',
  './engine/chartRenderer.js',
  './engine/gamepad.js',
  './ui/state.js',
  './ui/i18n.js',
  './ui/bgCanvas.js',
  './ui/SimulationShell.js',
  './ui/challenge.js',
  './ui/chatbot.js',
  './ui/settingsModal.js',
  './ui/lesson.js',
  './ui/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Never cache external AI API calls or local /api/ proxy
  if (url.origin !== self.location.origin || url.hostname.includes('googleapis.com') || url.pathname.startsWith('/api/')) {
    return;
  }

  const isLocalDev = url.hostname === 'localhost' || url.hostname === '127.0.0.1';

  // On localhost: Network-First with Cache Fallback so code updates appear on first refresh while staying 100% offline-ready
  if (isLocalDev) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Production: Cache-First strategy for all local app shell & 354-experiment module assets
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
