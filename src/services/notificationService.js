import { apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { IS_ADMIN_ONLY } from '../utils/appMode';

const KEY = 'admin_notifications';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function uint8ArraysEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function detectDeviceLabel() {
  if (typeof navigator === 'undefined') return 'جهاز الإدارة';
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone (تطبيق الإدارة)';
  if (/iPad/i.test(ua)) return 'iPad (تطبيق الإدارة)';
  if (/Android/i.test(ua)) return 'هاتف Android (تطبيق الإدارة)';
  if (/Windows/i.test(ua)) return 'كمبيوتر Windows';
  if (/Macintosh/i.test(ua)) return 'Mac';
  return 'متصفح الإدارة';
}

export function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

export function isStandalonePwa() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  );
}

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator
  );
}

export async function registerPushServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none',
    });
    registration.update().catch(() => {});
    await navigator.serviceWorker.ready;
    return registration;
  } catch {
    return null;
  }
}

export async function postMessageToServiceWorker(message) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    const reg =
      (await navigator.serviceWorker.getRegistration('/')) ||
      (await navigator.serviceWorker.ready);
    const worker = navigator.serviceWorker.controller || reg?.active || reg?.waiting;
    if (worker) {
      worker.postMessage(message);
      return true;
    }
  } catch {
    // Ignore SW messaging failures
  }
  return false;
}

export async function stopServiceWorkerAlarm({ id = '', orderCode = '', tag = '', all = false } = {}) {
  return postMessageToServiceWorker({
    type: 'PIOVERA_STOP_ALARM',
    id,
    orderCode,
    tag,
    all,
  });
}

export function updateAppBadge(unreadCount) {
  const safeCount = Math.max(0, Number(unreadCount) || 0);
  try {
    if (typeof navigator !== 'undefined') {
      if (safeCount > 0 && typeof navigator.setAppBadge === 'function') {
        navigator.setAppBadge(safeCount).catch(() => {});
      } else if (safeCount === 0 && typeof navigator.clearAppBadge === 'function') {
        navigator.clearAppBadge().catch(() => {});
      }
    }
  } catch {
    // Ignore unsupported badge API
  }
  postMessageToServiceWorker({ type: 'PIOVERA_SET_BADGE', count: safeCount }).catch(() => {});
}

export async function showSystemNotification({
  id = '',
  title,
  body,
  orderCode = '',
  tag = '',
  type = 'new_order',
  isAlarm = false,
  alarmDurationSec = 60,
}) {
  if (!isPushSupported() || Notification.permission !== 'granted') return false;

  const alarm = Boolean(isAlarm || type === 'new_order' || type === 'test_alarm');
  const resolvedTag = tag || (id ? `piovera-ntf-${id}` : `piovera-${orderCode || Date.now()}`);
  const targetUrl = IS_ADMIN_ONLY
    ? orderCode
      ? `/?order=${encodeURIComponent(orderCode)}`
      : '/'
    : orderCode
      ? `/admin?order=${encodeURIComponent(orderCode)}`
      : '/admin';

  const swOptions = {
    body,
    icon: '/images/piovera-icon-192.png',
    badge: '/images/piovera-icon-192.png',
    tag: resolvedTag,
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: alarm ? [550, 180, 550, 180, 750, 220, 550, 180, 750] : [240, 100, 240],
    dir: 'rtl',
    lang: 'ar',
    timestamp: Date.now(),
    actions: alarm
      ? [
          { action: 'open', title: 'عرض الطلب والرد' },
          { action: 'acknowledge', title: 'إيقاف التنبيه' },
        ]
      : [{ action: 'open', title: 'فتح لوحة التحكم' }],
    data: {
      url: targetUrl,
      orderCode,
      type,
      id,
      tag: resolvedTag,
      isAlarm: alarm,
      alarmDurationSec: alarm ? alarmDurationSec : 0,
    },
  };

  try {
    const reg = await registerPushServiceWorker();
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(title, swOptions);
      return true;
    }
  } catch {
    // Fallback to Window Notification constructor below
  }

  try {
    const ntf = new Notification(title, {
      body: swOptions.body,
      icon: swOptions.icon,
      badge: swOptions.badge,
      tag: swOptions.tag,
      renotify: true,
      requireInteraction: true,
      silent: false,
      dir: 'rtl',
      lang: 'ar',
      data: swOptions.data,
    });
    ntf.onclick = () => {
      try {
        window.focus();
      } catch {
        // Ignore
      }
      if (orderCode) {
        window.dispatchEvent(
          new CustomEvent('piovera:open-order', { detail: { orderCode } })
        );
      }
      ntf.close();
    };
    return true;
  } catch {
    return false;
  }
}

async function subscribePushWithVapid(registration, vapidKey) {
  const expectedKey = urlBase64ToUint8Array(vapidKey);
  let subscription = await registration.pushManager.getSubscription();

  // If an existing subscription uses a different/stale VAPID public key, renew it cleanly!
  if (subscription) {
    const existingAppServerKey = subscription.options?.applicationServerKey
      ? new Uint8Array(subscription.options.applicationServerKey)
      : null;
    if (existingAppServerKey && !uint8ArraysEqual(existingAppServerKey, expectedKey)) {
      try {
        await subscription.unsubscribe();
      } catch {
        // Ignore unsubscribe error
      }
      subscription = null;
    }
  }

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: expectedKey,
    });
  }

  const json = subscription.toJSON();
  const saveRes = await apiClient.post(
    '/admin/push/subscribe',
    {
      endpoint: json.endpoint,
      keys: json.keys,
      contentEncoding:
        (typeof PushManager !== 'undefined' &&
          PushManager.supportedContentEncodings &&
          PushManager.supportedContentEncodings[0]) ||
        'aes128gcm',
      deviceLabel: detectDeviceLabel(),
    },
    { auth: true }
  );

  return {
    subscription,
    subscribedDevices: Number(saveRes?.data?.subscribedDevices) || 1,
  };
}

export const notificationService = {
  getAllLocal() {
    const list = storage.get(KEY, []);
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  addLocal({ type = 'new_order', title, body, orderCode = '', meta = {} }) {
    const list = this.getAllLocal();
    const item = {
      id: generateId('ntf'),
      type,
      title,
      body,
      orderCode,
      meta,
      isRead: false,
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    const updated = [item, ...list].slice(0, 60);
    storage.set(KEY, updated);
    return item;
  },

  async fetchAdmin() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/notifications', { auth: true });
      const data = res?.data || {};
      return {
        items: Array.isArray(data.items) ? data.items : [],
        unreadCount: Number(data.unreadCount) || 0,
        subscribedDevices: Number(data.subscribedDevices) || 0,
        vapidPublicKey: data.vapidPublicKey || '',
      };
    }

    const items = this.getAllLocal();
    return {
      items,
      unreadCount: items.filter((n) => !n.isRead).length,
      subscribedDevices: 0,
      vapidPublicKey: '',
    };
  },

  async markRead(id) {
    if (isApiEnabled()) {
      const res = await apiClient.patch(
        `/admin/notifications/${encodeURIComponent(id)}/read`,
        {},
        { auth: true }
      );
      return res?.data || null;
    }

    const list = this.getAllLocal();
    const updated = list.map((n) =>
      n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
    );
    storage.set(KEY, updated);
    return updated.find((n) => n.id === id) || null;
  },

  async markAllRead() {
    if (isApiEnabled()) {
      await apiClient.patch('/admin/notifications/read-all', {}, { auth: true });
      return true;
    }

    const now = new Date().toISOString();
    const updated = this.getAllLocal().map((n) => ({
      ...n,
      isRead: true,
      readAt: n.readAt || now,
    }));
    storage.set(KEY, updated);
    return true;
  },

  async remove(id) {
    if (isApiEnabled()) {
      await apiClient.delete(`/admin/notifications/${encodeURIComponent(id)}`, { auth: true });
      return true;
    }

    const updated = this.getAllLocal().filter((n) => n.id !== id);
    storage.set(KEY, updated);
    return true;
  },

  async getDevicePushStatus() {
    if (!isPushSupported()) {
      return { supported: false, permission: 'unsupported', subscribed: false };
    }

    const permission = Notification.permission;
    let subscribed = false;

    try {
      const reg = await navigator.serviceWorker.getRegistration('/');
      if (reg?.pushManager) {
        const sub = await reg.pushManager.getSubscription();
        subscribed = Boolean(sub);
      } else if (!isApiEnabled() && permission === 'granted') {
        subscribed = true;
      }
    } catch {
      subscribed = false;
    }

    return { supported: true, permission, subscribed };
  },

  /**
   * Silently ensure this device is subscribed & synced with the server
   * whenever Notification.permission is already granted (e.g. after PWA restart or VAPID rotation).
   */
  async syncDevicePushIfGranted(knownVapidPublicKey = '') {
    if (!isPushSupported() || Notification.permission !== 'granted') {
      return { synced: false, subscribed: false };
    }

    const registration = await registerPushServiceWorker();
    if (!registration) return { synced: false, subscribed: false };

    if (!isApiEnabled() || !registration.pushManager) {
      return { synced: true, subscribed: true, backgroundPush: false };
    }

    try {
      let vapidKey = knownVapidPublicKey;
      if (!vapidKey) {
        const res = await apiClient.get('/admin/push/vapid-key', { auth: true });
        vapidKey = res?.data?.publicKey || '';
      }
      if (!vapidKey) return { synced: false, subscribed: false };

      const { subscribedDevices } = await subscribePushWithVapid(registration, vapidKey);
      return { synced: true, subscribed: true, backgroundPush: true, subscribedDevices };
    } catch {
      return { synced: false, subscribed: false };
    }
  },

  async enableDevicePush(knownVapidPublicKey = '') {
    if (!isPushSupported()) {
      throw new Error('المتصفح لا يدعم إشعارات الخلفية');
    }

    if (isIosDevice() && !isStandalonePwa()) {
      throw new Error('على iPhone: أضف تطبيق الإدارة للشاشة الرئيسية أولاً ثم فعّل الإشعارات');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error('لم يتم السماح بالإشعارات من إعدادات الجهاز/المتصفح');
    }

    const registration = await registerPushServiceWorker();
    if (!registration) {
      throw new Error('تعذر تشغيل خدمة إشعارات الخلفية');
    }

    if (isApiEnabled() && registration.pushManager) {
      let vapidKey = knownVapidPublicKey;
      if (!vapidKey) {
        const res = await apiClient.get('/admin/push/vapid-key', { auth: true });
        vapidKey = res?.data?.publicKey || '';
      }

      if (!vapidKey) {
        throw new Error('مفتاح إشعارات الخلفية غير متاح على الخادم');
      }

      const { subscribedDevices } = await subscribePushWithVapid(registration, vapidKey);

      return {
        subscribed: true,
        backgroundPush: true,
        subscribedDevices,
      };
    }

    return { subscribed: true, backgroundPush: false, subscribedDevices: 1 };
  },

  async disableDevicePush() {
    if (!isPushSupported()) return { subscribed: false, subscribedDevices: 0 };

    let subscribedDevices = 0;
    try {
      const reg = await navigator.serviceWorker.getRegistration('/');
      const sub = await reg?.pushManager?.getSubscription();
      if (sub) {
        const endpoint = sub.endpoint;
        await sub.unsubscribe();
        if (isApiEnabled()) {
          const res = await apiClient.post('/admin/push/unsubscribe', { endpoint }, { auth: true });
          subscribedDevices = Number(res?.data?.subscribedDevices) || 0;
        }
      }
    } catch {
      // Ignore cleanup errors
    }

    return { subscribed: false, subscribedDevices };
  },

  async sendTestAlert({ mode = 'normal' } = {}) {
    const isAlarm = mode === 'alarm';

    if (isApiEnabled()) {
      const res = await apiClient.post('/admin/push/test', { mode }, { auth: true });
      const data = res?.data || {};
      if ((Number(data.sent) || 0) === 0) {
        await showSystemNotification({
          title: isAlarm ? '🔔 تجربة إنذار طلب جديد — Piovera' : 'Piovera — إشعارات الجهاز',
          body: isAlarm
            ? 'هكذا يعمل إنذار الطلبات الجديدة على جهازك ويستمر لمدة دقيقة حتى ترد'
            : 'إشعار تجريبي — إشعارات الجهاز مفعّلة وتظهر خارج التطبيق بنجاح',
          tag: isAlarm ? `piovera-test-alarm-${Date.now()}` : `piovera-test-local-${Date.now()}`,
          type: isAlarm ? 'test_alarm' : 'test',
          isAlarm,
          alarmDurationSec: isAlarm ? 60 : 0,
        });
      }
      return data;
    }

    await showSystemNotification({
      title: isAlarm ? '🔔 تجربة إنذار طلب جديد — Piovera' : 'Piovera — إشعارات الجهاز',
      body: isAlarm
        ? 'هكذا يعمل إنذار الطلبات الجديدة على جهازك ويستمر لمدة دقيقة حتى ترد'
        : 'إشعار تجريبي — إشعارات الجهاز مفعّلة وتظهر خارج التطبيق بنجاح',
      tag: isAlarm ? `piovera-test-alarm-${Date.now()}` : `piovera-test-local-${Date.now()}`,
      type: isAlarm ? 'test_alarm' : 'test',
      isAlarm,
      alarmDurationSec: isAlarm ? 60 : 0,
    });
    return { sent: 1, failed: 0, total: 1 };
  },
};
