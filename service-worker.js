const CACHE_NAME = 'arcalculator-v16-0-1-cache';
const APP_FILES = [
  "./",
  "./index.html",
  "./VERSION.json",
  "./lessons.js",
  "./grade8_curriculum.js",
  "./grade8_questions.js",
  "./teacher_materials.js",
  "./geometry_questions.js",
  "./app.js",
  "./manifest.webmanifest",
  "./teacher_resources/source_catalog.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/favicon-32.png",
  "./teacher_resources/original_pdfs/bahonar1_mehr_grade8_exam.pdf",
  "./teacher_resources/original_pdfs/chapter1_rational_advanced_set3.pdf",
  "./teacher_resources/original_pdfs/chapter1_rational_exam_set2.pdf",
  "./teacher_resources/original_pdfs/chapter2_primes_core.pdf",
  "./teacher_resources/original_pdfs/chapter2_primes_set2.pdf",
  "./teacher_resources/original_pdfs/chapter2_primes_tizhooshan_set3.pdf",
  "./teacher_resources/original_pdfs/chapter3_polygons_advanced_set2.pdf",
  "./teacher_resources/original_pdfs/chapter3_polygons_core.pdf",
  "./teacher_resources/original_pdfs/chapter4_algebra_equations_set1.pdf",
  "./teacher_resources/original_pdfs/chapter5_vectors_coordinates_set1.pdf"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const results = await Promise.allSettled(APP_FILES.map(path => cache.add(path)));
    const failed = results.map((r, i) => r.status === 'rejected' ? APP_FILES[i] : null).filter(Boolean);
    if (failed.includes('./index.html') || failed.includes('./app.js')) throw new Error('Core application files could not be cached: ' + failed.join(', '));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('arcalculator-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const fallback = await caches.match('./index.html');
        if (fallback) return fallback;
      }
      return new Response('این بخش هنوز در حافظهٔ آفلاین موجود نیست. اتصال اینترنت را بررسی کن.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
    }
  })());
});
