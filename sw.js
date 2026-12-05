const CACHE_NAME = 'fatto-pwa-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

// Gestisce il tocco sulla notifica nella tendina di Android o sul pulsante "✅ Task fatta"
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const action = event.action;
  const taskId = notification.data ? notification.data.taskId : null;

  notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if (action === 'complete' && taskId) {
            client.postMessage({ type: 'COMPLETE_TASK', taskId: taskId });
          }
          return;
        }
      }
      if (self.clients.openWindow) {
        const url = (action === 'complete' && taskId)
          ? `./index.html?completeTask=${encodeURIComponent(taskId)}`
          : './index.html';
        return self.clients.openWindow(url);
      }
    })
  );
});
