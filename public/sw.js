/* Piovera Background Push Notification Service Worker */

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'Piovera',
    body: 'لديك تحديث جديد في الطلبات',
    url: '/admin',
    tag: 'piovera-order-alert',
    type: 'new_order',
    orderCode: '',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = {
    body: payload.body,
    icon: '/images/piovera-favicon.png',
    badge: '/images/piovera-favicon.png',
    tag: payload.tag || `piovera-${Date.now()}`,
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [260, 110, 260, 110, 420],
    dir: 'rtl',
    lang: 'ar',
    timestamp: Date.now(),
    data: {
      url: payload.url || '/admin',
      orderCode: payload.orderCode || '',
      type: payload.type || 'new_order',
      id: payload.id || '',
    },
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(payload.title || 'Piovera', options),
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
        clients.forEach((client) => {
          client.postMessage({
            type: 'PIOVERA_PUSH_RECEIVED',
            payload,
          });
        });
      }),
    ])
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const targetPath = data.url || '/admin';
  const targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes('/admin')) {
          client.postMessage({
            type: 'PIOVERA_OPEN_ORDER',
            orderCode: data.orderCode || '',
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
