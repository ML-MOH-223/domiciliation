// Gestio Push Notifications Service Worker

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Handle server-sent Web Push payloads (ready for VAPID / Firebase / backend integration)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Gestio — Notification',
    body: 'Nouvelle activité dans votre espace Cabinet Moreau.',
    targetPage: 'dashboard',
    targetClientId: null,
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/gestio-icon.svg',
      badge: '/gestio-icon.svg',
      tag: payload.tag || `gestio-push-${Date.now()}`,
      renotify: true,
      data: {
        targetPage: payload.targetPage || 'dashboard',
        targetClientId: payload.targetClientId || null,
      },
    })
  );
});

// Focus app window and navigate when user clicks a desktop notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: 'GESTIO_NOTIFICATION_CLICK',
            targetPage: data.targetPage || 'dashboard',
            targetClientId: data.targetClientId || null,
          });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
      return undefined;
    })
  );
});
