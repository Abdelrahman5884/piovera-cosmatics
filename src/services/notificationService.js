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

function detectDeviceLabel() {
  if (typeof navigator === 'undefined') return 'جهاز الإدارة';
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'هاتف Android';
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
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    return registration;
  } catch {
    return null;
  }
}

export async function showSystemNotification({ title, body, orderCode = '', tag = '', type = 'new_order' }) {
  if (!isPushSupported() || Notification.permission !== 'granted') return false;

  const options = {
    body,
    icon: '/images/piovera-favicon.png',
    badge: '/images/piovera-favicon.png',
    tag: tag || `piovera-${orderCode || Date.now()}`,
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [240, 100, 240, 100, 360],
    dir: 'rtl',
    lang: 'ar',
    data: {
      url: IS_ADMIN_ONLY
        ? orderCode
          ? `/?order=${encodeURIComponent(orderCode)}`
          : '/'
        : orderCode
          ? `/admin?order=${encodeURIComponent(orderCode)}`
          : '/admin',
      orderCode,
      type,
    },
  };

  try {
    const reg = await registerPushServiceWorker();
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(title, options);
      return true;
    }
  } catch {
    // Fallback to Notification constructor below
  }

  try {
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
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
      const res = await apiClient.patch(`/admin/notifications/${encodeURIComponent(id)}/read`, {}, { auth: true });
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
    const updated = this.getAllLocal().map((n) => ({ ...n, isRead: true, readAt: n.readAt || now }));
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

  async enableDevicePush(knownVapidPublicKey = '') {
    if (!isPushSupported()) {
      throw new Error('المتصفح لا يدعم إشعارات الخلفية');
    }

    if (isIosDevice() && !isStandalonePwa()) {
      throw new Error('على iPhone: أضف الموقع إلى الشاشة الرئيسية أولاً ثم فعّل الإشعارات');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error('لم يتم السماح بالإشعارات من إعدادات المتصفح');
    }

    const registration = await registerPushServiceWorker();
    if (!registration) {
      throw new Error('تعذر تشغيل خدمة إشعارات الخلفية');
    }

    // If backend API is enabled and PushManager is available, register real background Web Push subscription!
    if (isApiEnabled() && registration.pushManager) {
      let vapidKey = knownVapidPublicKey;
      if (!vapidKey) {
        const res = await apiClient.get('/admin/push/vapid-key', { auth: true });
        vapidKey = res?.data?.publicKey || '';
      }

      if (!vapidKey) {
        throw new Error('مفتاح إشعارات الخلفية غير متاح على الخادم');
      }

      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });
      }

      const json = subscription.toJSON();
      const saveRes = await apiClient.post(
        '/admin/push/subscribe',
        {
          endpoint: json.endpoint,
          keys: json.keys,
          contentEncoding: (PushManager.supportedContentEncodings && PushManager.supportedContentEncodings[0]) || 'aes128gcm',
          deviceLabel: detectDeviceLabel(),
        },
        { auth: true }
      );

      return {
        subscribed: true,
        backgroundPush: true,
        subscribedDevices: Number(saveRes?.data?.subscribedDevices) || 1,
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

  async sendTestAlert() {
    if (isApiEnabled()) {
      const res = await apiClient.post('/admin/push/test', {}, { auth: true });
      const data = res?.data || {};
      if ((Number(data.sent) || 0) === 0) {
        await showSystemNotification({
          title: 'Piovera',
          body: 'إشعار تجريبي — تنبيهات الطلبات مفعّلة على هذا الجهاز',
          tag: 'piovera-test-local',
          type: 'test',
        });
      }
      return data;
    }

    await showSystemNotification({
      title: 'Piovera',
      body: 'إشعار تجريبي — تنبيهات الطلبات مفعّلة على هذا الجهاز',
      tag: 'piovera-test-local',
      type: 'test',
    });
    return { sent: 1, failed: 0, total: 1 };
  },
};
