const CACHE_NAME = 'arcalculator-v15-cache-15';
const APP_FILES = [
  './', './index.html', './VERSION.json', './lessons.js', './grade8_curriculum.js', './grade8_questions.js', './teacher_materials.js', './geometry_questions.js', './ui_effects.js', './app.js', './manifest.webmanifest', './teacher_resources/source_catalog.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-32.png',
  './teacher_resources/original_pdfs/bahonar1_mehr_grade8_exam.pdf',
  './teacher_resources/original_pdfs/chapter1_rational_advanced_set3.pdf',
  './teacher_resources/original_pdfs/chapter1_rational_exam_set2.pdf',
  './teacher_resources/original_pdfs/chapter2_primes_core.pdf',
  './teacher_resources/original_pdfs/chapter2_primes_set2.pdf',
  './teacher_resources/original_pdfs/chapter2_primes_tizhooshan_set3.pdf',
  './teacher_resources/original_pdfs/chapter3_polygons_advanced_set2.pdf',
  './teacher_resources/original_pdfs/chapter3_polygons_core.pdf',
  './teacher_resources/original_pdfs/chapter4_algebra_equations_set1.pdf',
  './teacher_resources/original_pdfs/chapter5_vectors_coordinates_set1.pdf',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (new URL(request.url).pathname.includes('/api/')) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
