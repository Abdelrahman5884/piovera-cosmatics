/* Piovera Background Push Notification & 60-Second Order Alarm Service Worker */

const ALARM_REPEAT_INTERVAL_MS = 10000;
const DEFAULT_ALARM_DURATION_SEC = 60;

/** @type {Map<string, { cancelled: boolean, orderCode: string, id: string }>} */
const activeAlarmTokens = new Map();

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resolveNotificationTag(payload) {
  if (payload?.tag) return String(payload.tag);
  if (payload?.id) return `piovera-ntf-${payload.id}`;
  if (payload?.orderCode) return `piovera-order-${payload.orderCode}`;
  return `piovera-alert-${Date.now()}`;
}

function isAlarmPayload(payload) {
  if (!payload) return false;
  return Boolean(
    payload.isAlarm === true ||
      payload.type === 'new_order' ||
      payload.type === 'test_alarm'
  );
}

function cancelActiveAlarms({ tag = '', orderCode = '', id = '', all = false } = {}) {
  for (const [key, token] of activeAlarmTokens.entries()) {
    const matches =
      all ||
      (tag && key === tag) ||
      (orderCode && token.orderCode && token.orderCode === orderCode) ||
      (id && token.id && token.id === id);

    if (matches) {
      token.cancelled = true;
      activeAlarmTokens.delete(key);
    }
  }
}

async function closeMatchingNotifications({ tag = '', orderCode = '', id = '', all = false } = {}) {
  try {
    const list = tag
      ? await self.registration.getNotifications({ tag })
      : await self.registration.getNotifications();

    for (const notification of list) {
      const data = notification.data || {};
      const matches =
        all ||
        (tag && notification.tag === tag) ||
        (orderCode && data.orderCode && data.orderCode === orderCode) ||
        (id && data.id && data.id === id);

      if (matches) {
        notification.close();
      }
    }
  } catch {
    // Ignore notification cleanup errors
  }
}

async function updateAppBadgeFromSw(count) {
  try {
    if (typeof count !== 'number' || Number.isNaN(count)) return;
    if (self.navigator && typeof self.navigator.setAppBadge === 'function') {
      if (count > 0) {
        await self.navigator.setAppBadge(count);
      } else if (typeof self.navigator.clearAppBadge === 'function') {
        await self.navigator.clearAppBadge();
      }
    }
  } catch {
    // Ignore unsupported badge API errors
  }
}

function buildNotificationOptions(payload, { pulseIndex = 0, totalPulses = 1 } = {}) {
  const isAlarm = isAlarmPayload(payload);
  const tag = resolveNotificationTag(payload);
  const baseBody = payload.body || 'لديك تحديث جديد في الطلبات';
  const body =
    isAlarm && pulseIndex > 0
      ? `${baseBody} • في انتظار ردك (${pulseIndex + 1}/${totalPulses})`
      : baseBody;

  const options = {
    body,
    icon: '/images/piovera-icon-192.png',
    badge: '/images/piovera-icon-192.png',
    tag,
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: isAlarm
      ? [550, 180, 550, 180, 750, 220, 550, 180, 750]
      : [240, 110, 240],
    dir: 'rtl',
    lang: 'ar',
    timestamp: Date.now(),
    data: {
      url: payload.url || '/',
      orderCode: payload.orderCode || '',
      type: payload.type || 'new_order',
      id: payload.id || '',
      tag,
      isAlarm,
      alarmDurationSec: Number(payload.alarmDurationSec) || (isAlarm ? DEFAULT_ALARM_DURATION_SEC : 0),
    },
  };

  if (isAlarm) {
    options.actions = [
      { action: 'open', title: 'عرض الطلب والرد' },
      { action: 'acknowledge', title: 'إيقاف التنبيه' },
    ];
  } else {
    options.actions = [{ action: 'open', title: 'فتح لوحة التحكم' }];
  }

  return options;
}

async function runBackgroundAlarmPulses(payload, tag) {
  const durationSec = Math.min(
    60,
    Math.max(15, Number(payload.alarmDurationSec) || DEFAULT_ALARM_DURATION_SEC)
  );
  const totalPulses = Math.max(1, Math.floor(durationSec / (ALARM_REPEAT_INTERVAL_MS / 1000)));
  if (totalPulses <= 1) return;

  // Cancel any previous loop with the same tag before starting fresh
  cancelActiveAlarms({ tag });
  const token = {
    cancelled: false,
    orderCode: payload.orderCode || '',
    id: payload.id || '',
  };
  activeAlarmTokens.set(tag, token);

  try {
    for (let pulseIndex = 1; pulseIndex < totalPulses; pulseIndex += 1) {
      await sleep(ALARM_REPEAT_INTERVAL_MS);
      if (token.cancelled) break;

      // Stop if the user already swiped away / closed the notification
      const existing = await self.registration.getNotifications({ tag }).catch(() => []);
      if (existing.length === 0) {
        token.cancelled = true;
        break;
      }

      // If an admin window is currently visible & focused, the in-app continuous alarm is already ringing
      const clients = await self.clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .catch(() => []);
      const hasVisibleClient = clients.some((c) => c.visibilityState === 'visible');
      if (hasVisibleClient) {
        continue;
      }

      const title = payload.title || '🔔 طلب جديد — Piovera';
      const options = buildNotificationOptions(payload, { pulseIndex, totalPulses });
      await self.registration.showNotification(title, options);
    }
  } catch {
    // Some mobile OSes cap background SW lifetime; initial notification remains active safely
  } finally {
    if (activeAlarmTokens.get(tag) === token) {
      activeAlarmTokens.delete(tag);
    }
  }
}

self.addEventListener('push', (event) => {
  let payload = {
    title: '🔔 طلب جديد — Piovera',
    body: 'لديك تحديث جديد في الطلبات',
    url: '/',
    tag: '',
    type: 'new_order',
    isAlarm: true,
    alarmDurationSec: DEFAULT_ALARM_DURATION_SEC,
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

  const tag = resolveNotificationTag(payload);
  payload.tag = tag;
  const isAlarm = isAlarmPayload(payload);
  const title = payload.title || (isAlarm ? '🔔 طلب جديد — Piovera' : 'Piovera');
  const options = buildNotificationOptions(payload, { pulseIndex: 0, totalPulses: 6 });

  event.waitUntil(
    (async () => {
      // 1. Show OS system notification immediately (mandatory on iOS & Android)
      await self.registration.showNotification(title, options);

      // 2. Update PWA icon badge count if provided
      if (typeof payload.unreadCount === 'number') {
        await updateAppBadgeFromSw(payload.unreadCount);
      }

      // 3. Wake/notify any open Super Admin windows to start the 60s continuous audio alarm
      const clients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });
      clients.forEach((client) => {
        client.postMessage({
          type: 'PIOVERA_PUSH_RECEIVED',
          payload,
        });
      });

      // 4. For incoming order alarms, keep re-alerting outside the app for up to 60s until answered/dismissed
      if (isAlarm) {
        await runBackgroundAlarmPulses(payload, tag);
      }
    })()
  );
});

self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const data = notification.data || {};
  const tag = notification.tag || data.tag || '';
  const orderCode = data.orderCode || '';
  const id = data.id || '';

  cancelActiveAlarms({ tag, orderCode, id });
  notification.close();

  if (event.action === 'acknowledge') {
    event.waitUntil(
      self.clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .then((clients) => {
          clients.forEach((client) => {
            client.postMessage({
              type: 'PIOVERA_STOP_ALARM',
              orderCode,
              id,
              tag,
              markRead: true,
            });
          });
        })
    );
    return;
  }

  const targetPath = data.url || '/';
  const parsedTarget = new URL(targetPath, self.location.origin);
  if (orderCode) {
    parsedTarget.searchParams.set('order', orderCode);
  }
  parsedTarget.searchParams.set('ack', '1');
  const targetUrl = parsedTarget.href;

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if (client.url.startsWith(self.location.origin)) {
            client.postMessage({
              type: 'PIOVERA_STOP_ALARM',
              orderCode,
              id,
              tag,
              markRead: true,
            });
            if (orderCode) {
              client.postMessage({
                type: 'PIOVERA_OPEN_ORDER',
                orderCode,
                id,
              });
            }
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

self.addEventListener('notificationclose', (event) => {
  const notification = event.notification;
  const data = notification.data || {};
  const tag = notification.tag || data.tag || '';
  const orderCode = data.orderCode || '';
  const id = data.id || '';

  cancelActiveAlarms({ tag, orderCode, id });

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        clients.forEach((client) => {
          client.postMessage({
            type: 'PIOVERA_STOP_ALARM',
            orderCode,
            id,
            tag,
          });
        });
      })
  );
});

self.addEventListener('message', (event) => {
  const msg = event?.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'PIOVERA_STOP_ALARM') {
    cancelActiveAlarms({
      tag: msg.tag || '',
      orderCode: msg.orderCode || '',
      id: msg.id || '',
      all: Boolean(msg.all),
    });
    event.waitUntil(
      closeMatchingNotifications({
        tag: msg.tag || '',
        orderCode: msg.orderCode || '',
        id: msg.id || '',
        all: Boolean(msg.all),
      })
    );
  } else if (msg.type === 'PIOVERA_SET_BADGE') {
    event.waitUntil(updateAppBadgeFromSw(Number(msg.count) || 0));
  } else if (msg.type === 'PIOVERA_SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'PIOVERA_PUSH_SUB_CHANGED' });
        });
      })
  );
});
