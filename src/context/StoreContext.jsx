import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  SEED_FAQS,
} from '../data/seedData';
import { isApiEnabled } from '../services/apiClient';
import { authService } from '../services/authService';
import { IS_STOREFRONT_ONLY } from '../utils/appMode';
import { storefrontService } from '../services/storefrontService';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { bundleService } from '../services/bundleService';
import { orderService } from '../services/orderService';
import { settingsService } from '../services/settingsService';
import { couponService } from '../services/couponService';
import { costService } from '../services/costService';
import { reviewService } from '../services/reviewService';
import {
  isPushSupported,
  notificationService,
  registerPushServiceWorker,
  showSystemNotification,
  stopServiceWorkerAlarm,
  updateAppBadge,
} from '../services/notificationService';
import { activityLogService } from '../services/activityLogService';
import {
  DEFAULT_ORDER_ALARM_DURATION_SEC,
  playOrderAlertSound,
  retryOrderAlarmAudio,
  startContinuousOrderAlarm,
  stopContinuousOrderAlarm,
  unlockAlertAudio,
} from '../utils/notificationSound';

function normalizeAlarmItem(raw = {}) {
  const meta = raw?.meta && typeof raw.meta === 'object' ? raw.meta : {};
  const id = String(raw.id || raw.code || `alarm-${Date.now()}`);
  const orderCode = String(raw.orderCode || meta.orderCode || '');
  return {
    id,
    type: String(raw.type || 'new_order'),
    title: String(raw.title || (orderCode ? `طلب جديد ${orderCode}` : 'طلب جديد — Piovera')),
    body: String(raw.body || 'لديك طلب جديد في انتظار المراجعة'),
    orderCode,
    customerName: String(raw.customerName || meta.customerName || ''),
    governorate: String(raw.governorate || meta.governorate || ''),
    total: Number(raw.total ?? meta.total ?? 0) || 0,
    paymentMethod: String(raw.paymentMethod || meta.paymentMethod || ''),
    tag: String(raw.tag || (id ? `piovera-ntf-${id}` : `piovera-order-${orderCode || Date.now()}`)),
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => productService.getAll());
  const [categories, setCategories] = useState(() => categoryService.getAll());
  const [bundles, setBundles] = useState(() => bundleService.getAll());
  const [reviews, setReviews] = useState(() => reviewService.getAllLocal());
  const [reviewTokensVersion, setReviewTokensVersion] = useState(0);
  const [faqs, setFaqs] = useState(() => SEED_FAQS);
  const [orders, setOrders] = useState(() => orderService.getAll());
  const [settings, setSettings] = useState(() => settingsService.get());
  const [coupons, setCoupons] = useState(() => couponService.getAll());
  const [costs, setCosts] = useState(() => costService.getAll());
  const [notifications, setNotifications] = useState(() => notificationService.getAllLocal());
  const [vapidPublicKey, setVapidPublicKey] = useState('');
  const [subscribedPushDevices, setSubscribedPushDevices] = useState(0);
  const [devicePushStatus, setDevicePushStatus] = useState(() => ({
    supported: isPushSupported(),
    permission: typeof Notification !== 'undefined' ? Notification.permission : 'default',
    subscribed: false,
    checking: true,
  }));
  const [activeOrderAlarm, setActiveOrderAlarm] = useState(null);
  const [activityLogs, setActivityLogs] = useState(() => activityLogService.getAll());
  const knownNotificationIdsRef = useRef(new Set());
  const notificationsHydratedRef = useRef(false);
  const recentlyPushedIdsRef = useRef(new Map());
  const alarmAcknowledgedIdsRef = useRef(new Set());
  const activeOrderAlarmRef = useRef(null);
  const alarmChannelRef = useRef(null);
  const vapidPublicKeyRef = useRef('');
  const [toasts, setToasts] = useState([]);
  const [isAdmin, setIsAdmin] = useState(() => (IS_STOREFRONT_ONLY ? false : authService.hasSession()));
  const [adminUser, setAdminUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(() => isApiEnabled());

  useEffect(() => {
    activeOrderAlarmRef.current = activeOrderAlarm;
  }, [activeOrderAlarm]);

  useEffect(() => {
    vapidPublicKeyRef.current = vapidPublicKey;
  }, [vapidPublicKey]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshLogs = useCallback(async () => {
    if (!isApiEnabled()) {
      setActivityLogs(activityLogService.getAll());
      return;
    }
    if (!authService.hasSession()) return;
    try {
      const logs = await activityLogService.fetchAdmin();
      setActivityLogs(logs);
    } catch {
      // Ignore background log refresh errors
    }
  }, []);

  const refreshTrackOrders = useCallback(async (query = '', status = 'all') => {
    try {
      const list = await orderService.track(query, status);
      setOrders(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  const rememberPushedKey = useCallback((key) => {
    if (!key) return;
    const now = Date.now();
    const map = recentlyPushedIdsRef.current;
    map.set(String(key), now);
    // Prune stale entries older than 2 minutes
    for (const [k, ts] of map.entries()) {
      if (now - ts > 120000) map.delete(k);
    }
  }, []);

  const wasRecentlyPushed = useCallback((item) => {
    const map = recentlyPushedIdsRef.current;
    const now = Date.now();
    const candidates = [item?.id, item?.tag].filter(Boolean).map(String);
    return candidates.some((key) => {
      const ts = map.get(key);
      return typeof ts === 'number' && now - ts < 90000;
    });
  }, []);

  const stopOrderAlarm = useCallback(
    ({ markRead = true, orderCode = '', id = '', broadcast = true } = {}) => {
      const current = activeOrderAlarmRef.current;
      const itemsToAck = Array.isArray(current?.items) ? current.items : [];

      itemsToAck.forEach((item) => {
        if (item.id) alarmAcknowledgedIdsRef.current.add(item.id);
      });
      if (id) alarmAcknowledgedIdsRef.current.add(String(id));

      stopContinuousOrderAlarm('acknowledged');
      stopServiceWorkerAlarm({
        id: id || '',
        orderCode: orderCode || '',
        all: !id && !orderCode,
      }).catch(() => {});

      setActiveOrderAlarm(null);
      activeOrderAlarmRef.current = null;

      if (markRead) {
        const realIds = new Set();
        itemsToAck.forEach((item) => {
          if (item.id && !String(item.id).startsWith('test')) {
            realIds.add(item.id);
          }
        });
        if (id && !String(id).startsWith('test')) {
          realIds.add(String(id));
        }
        if (realIds.size > 0) {
          realIds.forEach((ntfId) => {
            notificationService.markRead(ntfId).catch(() => {});
          });
          const nowIso = new Date().toISOString();
          setNotifications((prev) =>
            prev.map((n) => (realIds.has(n.id) ? { ...n, isRead: true, readAt: n.readAt || nowIso } : n))
          );
        }
      }

      if (broadcast && alarmChannelRef.current) {
        try {
          alarmChannelRef.current.postMessage({
            type: 'STOP_ALARM',
            id: id || '',
            orderCode: orderCode || '',
          });
        } catch {
          // Ignore channel errors
        }
      }
    },
    []
  );

  const triggerOrderAlarm = useCallback(
    (rawPayload, { showOsNotification = false, forceAudio = false, durationSec = DEFAULT_ORDER_ALARM_DURATION_SEC } = {}) => {
      const item = normalizeAlarmItem(rawPayload);
      if (alarmAcknowledgedIdsRef.current.has(item.id)) return;

      const resolvedDuration = Math.min(
        120,
        Math.max(10, Number(rawPayload?.alarmDurationSec) || durationSec || DEFAULT_ORDER_ALARM_DURATION_SEC)
      );

      if (showOsNotification) {
        showSystemNotification({
          id: item.id,
          title: item.title.startsWith('🔔') ? item.title : `🔔 ${item.title}`,
          body: item.body,
          orderCode: item.orderCode,
          tag: item.tag,
          type: item.type,
          isAlarm: true,
          alarmDurationSec: resolvedDuration,
        }).catch(() => {});
      }

      setActiveOrderAlarm((prev) => {
        const existingItems = Array.isArray(prev?.items) ? prev.items : [];
        const deduped = [
          item,
          ...existingItems.filter(
            (e) =>
              e.id !== item.id &&
              !(item.type === 'test_alarm' && e.type === 'test_alarm') &&
              (!item.orderCode || e.orderCode !== item.orderCode || e.type !== item.type)
          ),
        ].slice(0, 6);

        const nextState = {
          items: deduped,
          remainingSec: resolvedDuration,
          durationSec: resolvedDuration,
          audioBlocked: false,
          startedAt: Date.now(),
        };
        activeOrderAlarmRef.current = nextState;
        return nextState;
      });

      startContinuousOrderAlarm({
        durationSec: resolvedDuration,
        title: item.title,
        force: forceAudio,
        onTick: (remaining) => {
          setActiveOrderAlarm((prev) => (prev ? { ...prev, remainingSec: remaining } : null));
        },
        onAudioBlocked: (blocked) => {
          setActiveOrderAlarm((prev) => (prev ? { ...prev, audioBlocked: Boolean(blocked) } : null));
        },
        onEnd: (reason) => {
          if (reason === 'timeout') {
            setActiveOrderAlarm(null);
            activeOrderAlarmRef.current = null;
          }
        },
      });
    },
    []
  );

  const unmuteOrderAlarm = useCallback(() => {
    retryOrderAlarmAudio((blocked) => {
      setActiveOrderAlarm((prev) => (prev ? { ...prev, audioBlocked: Boolean(blocked) } : null));
    });
  }, []);

  const refreshDevicePushStatus = useCallback(async () => {
    try {
      const status = await notificationService.getDevicePushStatus();
      setDevicePushStatus({ ...status, checking: false });
      return status;
    } catch {
      const fallback = {
        supported: isPushSupported(),
        permission: typeof Notification !== 'undefined' ? Notification.permission : 'default',
        subscribed: false,
        checking: false,
      };
      setDevicePushStatus(fallback);
      return fallback;
    }
  }, []);

  const enableDevicePushNotifications = useCallback(async () => {
    unlockAlertAudio();
    const res = await notificationService.enableDevicePush(vapidPublicKeyRef.current);
    const status = await notificationService.getDevicePushStatus();
    setDevicePushStatus({ ...status, subscribed: true, checking: false });
    if (typeof res?.subscribedDevices === 'number') {
      setSubscribedPushDevices(res.subscribedDevices);
    }
    return res;
  }, []);

  const disableDevicePushNotifications = useCallback(async () => {
    const res = await notificationService.disableDevicePush();
    const status = await notificationService.getDevicePushStatus();
    setDevicePushStatus({ ...status, subscribed: false, checking: false });
    if (typeof res?.subscribedDevices === 'number') {
      setSubscribedPushDevices(res.subscribedDevices);
    }
    return res;
  }, []);

  const triggerTestOrderAlarm = useCallback(async () => {
    unlockAlertAudio();
    const localTestId = `test-alarm-local-${Date.now()}`;
    const testPayload = {
      id: localTestId,
      type: 'test_alarm',
      title: '🔔 تجربة إنذار طلب جديد — Piovera',
      body: 'هكذا يظهر الإشعار خارج التطبيق ويستمر الإنذار لمدة دقيقة حتى ترد',
      orderCode: '',
      alarmDurationSec: DEFAULT_ORDER_ALARM_DURATION_SEC,
      tag: `piovera-${localTestId}`,
    };
    rememberPushedKey(localTestId);
    const pushResult = await notificationService.sendTestAlert({ mode: 'alarm' });
    triggerOrderAlarm(testPayload, {
      showOsNotification: false,
      forceAudio: true,
      durationSec: DEFAULT_ORDER_ALARM_DURATION_SEC,
    });
    return pushResult;
  }, [rememberPushedKey, triggerOrderAlarm]);

  const refreshNotifications = useCallback(
    async ({ ringOnNew = false } = {}) => {
      if (isApiEnabled() && !authService.hasSession()) return;
      try {
        const data = await notificationService.fetchAdmin();
        const incoming = data.items || [];

        if (notificationsHydratedRef.current && ringOnNew) {
          const brandNew = incoming.filter(
            (item) =>
              !item.isRead &&
              !knownNotificationIdsRef.current.has(item.id) &&
              !alarmAcknowledgedIdsRef.current.has(item.id) &&
              !wasRecentlyPushed(item)
          );

          if (brandNew.length > 0) {
            const newOrderAlerts = brandNew.filter((item) => item.type === 'new_order');
            const otherAlerts = brandNew.filter((item) => item.type !== 'new_order');

            if (newOrderAlerts.length > 0) {
              // Trigger 60-second persistent alarm + OS device notification for every incoming order
              [...newOrderAlerts].reverse().forEach((orderItem) => {
                triggerOrderAlarm(orderItem, { showOsNotification: true });
              });
            } else if (otherAlerts.length > 0) {
              const latest = otherAlerts[0];
              playOrderAlertSound(latest.type === 'order_approved' ? 'order_approved' : 'new_order');
              showSystemNotification({
                id: latest.id,
                title: latest.title,
                body: latest.body,
                orderCode: latest.orderCode || '',
                tag: `piovera-ntf-${latest.id}`,
                type: latest.type,
                isAlarm: false,
              }).catch(() => {});
            }

            if (isApiEnabled()) {
              orderService.fetchAdmin().then(setOrders).catch(() => {});
            }
          }
        }

        knownNotificationIdsRef.current = new Set(incoming.map((item) => item.id));
        notificationsHydratedRef.current = true;

        setNotifications(incoming);
        if (data.vapidPublicKey) setVapidPublicKey(data.vapidPublicKey);
        setSubscribedPushDevices(data.subscribedDevices || 0);
      } catch {
        // Ignore background notification polling errors
      }
    },
    [triggerOrderAlarm, wasRecentlyPushed]
  );

  const refreshAdminData = useCallback(async () => {
    if (!isApiEnabled()) {
      setProducts(productService.getAll());
      setCategories(categoryService.getAll());
      setBundles(bundleService.getAll());
      setReviews(reviewService.getAllLocal());
      setOrders(orderService.getAll());
      setSettings(settingsService.get());
      setCoupons(couponService.getAll());
      setCosts(costService.getAll());
      setActivityLogs(activityLogService.getAll());
      await refreshNotifications({ ringOnNew: false });
      return;
    }

    if (!authService.hasSession()) return;

    const [
      adminProducts,
      adminCategories,
      adminBundles,
      adminOrders,
      adminSettings,
      adminCoupons,
      adminCosts,
      adminLogs,
      adminReviews,
    ] = await Promise.all([
      productService.fetchAdmin(),
      categoryService.fetchAdmin(),
      bundleService.fetchAdmin().catch(() => bundleService.getAll()),
      orderService.fetchAdmin(),
      settingsService.fetchAdmin(),
      couponService.fetchAdmin(),
      costService.fetchAdmin().catch(() => costService.getAll()),
      activityLogService.fetchAdmin(),
      reviewService.fetchAdmin().catch(() => reviewService.getAllLocal()),
    ]);

    setProducts(adminProducts);
    setCategories(adminCategories);
    setBundles(adminBundles);
    setOrders(adminOrders);
    setSettings(adminSettings);
    setCoupons(adminCoupons);
    setCosts(adminCosts);
    setActivityLogs(adminLogs);
    setReviews(adminReviews);
    await refreshNotifications({ ringOnNew: false });
  }, [refreshNotifications]);

  // Live Super Admin notification polling, auto-sync Web Push, cross-tab alarm sync & SW listener
  useEffect(() => {
    if (!isAdmin) return undefined;

    registerPushServiceWorker().catch(() => {});
    refreshDevicePushStatus().catch(() => {});

    // Silently keep Web Push subscription synced whenever Notification permission is already granted
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      notificationService
        .syncDevicePushIfGranted(vapidPublicKeyRef.current)
        .then((res) => {
          if (res?.subscribed) {
            setDevicePushStatus((prev) => ({
              ...prev,
              permission: 'granted',
              subscribed: true,
              checking: false,
            }));
            if (typeof res.subscribedDevices === 'number') {
              setSubscribedPushDevices(res.subscribedDevices);
            }
          }
        })
        .catch(() => {});
    }

    const onGesture = () => unlockAlertAudio();
    window.addEventListener('pointerdown', onGesture, { once: true, passive: true });
    window.addEventListener('keydown', onGesture, { once: true, passive: true });

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('piovera_admin_alarm');
        alarmChannelRef.current = channel;
        channel.onmessage = (event) => {
          if (event?.data?.type === 'STOP_ALARM') {
            stopOrderAlarm({
              markRead: false,
              id: event.data.id || '',
              orderCode: event.data.orderCode || '',
              broadcast: false,
            });
          }
        };
      } catch {
        channel = null;
      }
    }

    const onSwMessage = (event) => {
      const msg = event?.data;
      if (!msg) return;

      if (msg.type === 'PIOVERA_PUSH_RECEIVED') {
        const payload = msg.payload || {};
        rememberPushedKey(payload.id);
        rememberPushedKey(payload.tag);

        const isAlarm = Boolean(
          payload.isAlarm === true ||
            payload.type === 'new_order' ||
            payload.type === 'test_alarm'
        );

        if (isAlarm) {
          triggerOrderAlarm(payload, {
            showOsNotification: false,
            forceAudio: payload.type === 'test_alarm',
            durationSec: Number(payload.alarmDurationSec) || DEFAULT_ORDER_ALARM_DURATION_SEC,
          });
        } else {
          const kind = payload.type === 'order_approved' ? 'order_approved' : 'new_order';
          playOrderAlertSound(kind);
        }

        refreshNotifications({ ringOnNew: false }).catch(() => {});
        if (isApiEnabled()) {
          orderService.fetchAdmin().then(setOrders).catch(() => {});
        }
      } else if (msg.type === 'PIOVERA_STOP_ALARM') {
        stopOrderAlarm({
          markRead: Boolean(msg.markRead),
          orderCode: msg.orderCode || '',
          id: msg.id || '',
          broadcast: true,
        });
      } else if (msg.type === 'PIOVERA_OPEN_ORDER' && msg.orderCode) {
        stopOrderAlarm({
          markRead: true,
          orderCode: msg.orderCode,
          id: msg.id || '',
          broadcast: true,
        });
        window.dispatchEvent(
          new CustomEvent('piovera:open-order', { detail: { orderCode: msg.orderCode } })
        );
      } else if (msg.type === 'PIOVERA_PUSH_SUB_CHANGED') {
        notificationService
          .syncDevicePushIfGranted(vapidPublicKeyRef.current)
          .then(() => refreshDevicePushStatus())
          .catch(() => {});
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshNotifications({ ringOnNew: true }).catch(() => {});
        refreshDevicePushStatus().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);
    window.addEventListener('online', onVisibilityOrFocus);

    let lastPollAt = Date.now();
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const targetInterval = document.visibilityState === 'visible' ? 8000 : 15000;
      if (now - lastPollAt >= targetInterval) {
        lastPollAt = now;
        refreshNotifications({ ringOnNew: true });
      }
    }, 4000);

    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
      window.removeEventListener('online', onVisibilityOrFocus);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
      if (channel) {
        channel.close();
        if (alarmChannelRef.current === channel) {
          alarmChannelRef.current = null;
        }
      }
      window.clearInterval(intervalId);
    };
  }, [
    isAdmin,
    refreshDevicePushStatus,
    refreshNotifications,
    rememberPushedKey,
    stopOrderAlarm,
    triggerOrderAlarm,
  ]);

  // Re-sync push subscription once server VAPID key arrives if permission is already granted
  useEffect(() => {
    if (!isAdmin || !vapidPublicKey) return;
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      notificationService
        .syncDevicePushIfGranted(vapidPublicKey)
        .then((res) => {
          if (res?.subscribed) {
            setDevicePushStatus((prev) => ({
              ...prev,
              permission: 'granted',
              subscribed: true,
              checking: false,
            }));
            if (typeof res.subscribedDevices === 'number') {
              setSubscribedPushDevices(res.subscribedDevices);
            }
          }
        })
        .catch(() => {});
    }
  }, [isAdmin, vapidPublicKey]);

  // Bootstrap public storefront & verify existing Sanctum admin session
  useEffect(() => {
    if (!isApiEnabled()) return;
    let active = true;

    async function hydrate() {
      try {
        const [boot, trackedOrders] = await Promise.all([
          storefrontService.bootstrap(),
          orderService.track(),
        ]);

        if (!active) return;

        if (boot?.categories) setCategories(boot.categories);
        if (boot?.products) setProducts(boot.products);
        if (boot?.bundles) setBundles(boot.bundles);
        if (boot?.reviews) setReviews(boot.reviews);
        if (boot?.faqs) setFaqs(boot.faqs);
        if (boot?.settings) setSettings(boot.settings);
        if (Array.isArray(trackedOrders)) setOrders(trackedOrders);

        if (!IS_STOREFRONT_ONLY && authService.hasSession()) {
          try {
            const me = await authService.me();
            if (!active) return;
            if (me) {
              setAdminUser(me);
              setIsAdmin(true);
              await refreshAdminData();
            } else {
              setIsAdmin(false);
              setAdminUser(null);
            }
          } catch {
            if (!active) return;
            setIsAdmin(false);
            setAdminUser(null);
          }
        }
      } catch (err) {
        console.warn('[Piovera API] Bootstrap failed, using cached fallback:', err?.message);
      } finally {
        if (active) setIsBootstrapping(false);
      }
    }

    hydrate();

    const handleUnauthorized = () => {
      setIsAdmin(false);
      setAdminUser(null);
    };
    window.addEventListener('piovera:unauthorized', handleUnauthorized);

    return () => {
      active = false;
      window.removeEventListener('piovera:unauthorized', handleUnauthorized);
    };
  }, [refreshAdminData]);

  // Auth (Laravel Sanctum Bearer Token)
  const loginAdmin = useCallback(
    async (email, password) => {
      try {
        const data = await authService.login(email, password);
        setAdminUser(data.user || null);
        setIsAdmin(true);
        await refreshAdminData();
        return { ok: true, user: data.user };
      } catch (err) {
        return { ok: false, message: err?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
      }
    },
    [refreshAdminData]
  );

  const logoutAdmin = useCallback(async () => {
    stopOrderAlarm({ markRead: false, broadcast: false });
    updateAppBadge(0);
    await authService.logout();
    setIsAdmin(false);
    setAdminUser(null);
  }, [stopOrderAlarm]);

  const changeAdminPassword = useCallback(
    async (currentPassword, newPassword) => {
      await authService.changePassword(currentPassword, newPassword);
      await refreshLogs();
    },
    [refreshLogs]
  );

  // Products
  const createProduct = useCallback(
    async (data) => {
      const item = await productService.create(data);
      if (isApiEnabled()) {
        setProducts((prev) => [item, ...prev.filter((p) => p.id !== item.id)]);
      } else {
        setProducts(productService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const updateProduct = useCallback(
    async (id, patch) => {
      const item = await productService.update(id, patch);
      if (isApiEnabled() && item) {
        setProducts((prev) => prev.map((p) => (p.id === id || p.id === item.id ? item : p)));
      } else {
        setProducts(productService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const deleteProduct = useCallback(
    async (id) => {
      await productService.delete(id);
      if (isApiEnabled()) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      } else {
        setProducts(productService.getAll());
      }
      await refreshLogs();
    },
    [refreshLogs]
  );

  // Categories
  const createCategory = useCallback(
    async (data) => {
      const item = await categoryService.create(data);
      if (isApiEnabled()) {
        setCategories((prev) => [...prev, item].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      } else {
        setCategories(categoryService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const updateCategory = useCallback(
    async (id, patch) => {
      const item = await categoryService.update(id, patch);
      if (isApiEnabled() && item) {
        setCategories((prev) => prev.map((c) => (c.id === id || c.id === item.id ? item : c)));
      } else {
        setCategories(categoryService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const reorderCategories = useCallback(
    async (orderedIds) => {
      const reordered = await categoryService.reorder(orderedIds);
      setCategories(isApiEnabled() ? reordered : categoryService.getAll());
      await refreshLogs();
    },
    [refreshLogs]
  );

  const deleteCategory = useCallback(
    async (id) => {
      await categoryService.delete(id);
      if (isApiEnabled()) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
      } else {
        setCategories(categoryService.getAll());
      }
      await refreshLogs();
    },
    [refreshLogs]
  );

  // Bundles & Offers
  const createBundle = useCallback(
    async (data) => {
      const item = await bundleService.create(data);
      if (isApiEnabled()) {
        setBundles((prev) =>
          [item, ...prev.filter((b) => b.id !== item.id)].sort((a, b) => {
            const hDiff = Number(Boolean(b.highlight)) - Number(Boolean(a.highlight));
            if (hDiff !== 0) return hDiff;
            return (Number(a.order) || 0) - (Number(b.order) || 0);
          })
        );
      } else {
        setBundles(bundleService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const updateBundle = useCallback(
    async (id, patch) => {
      const item = await bundleService.update(id, patch);
      if (isApiEnabled() && item) {
        setBundles((prev) =>
          prev
            .map((b) => (b.id === id || b.id === item.id ? item : b))
            .sort((a, b) => {
              const hDiff = Number(Boolean(b.highlight)) - Number(Boolean(a.highlight));
              if (hDiff !== 0) return hDiff;
              return (Number(a.order) || 0) - (Number(b.order) || 0);
            })
        );
      } else {
        setBundles(bundleService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const deleteBundle = useCallback(
    async (id) => {
      await bundleService.delete(id);
      if (isApiEnabled()) {
        setBundles((prev) => prev.filter((b) => b.id !== id));
      } else {
        setBundles(bundleService.getAll());
      }
      await refreshLogs();
    },
    [refreshLogs]
  );

  // Orders
  const createOrder = useCallback(async (payload) => {
    const order = await orderService.create(payload);
    if (order?.customerReview) {
      reviewService.rememberReviewToken(order.customerReview);
      setReviewTokensVersion((v) => v + 1);
      setReviews((prev) => [
        order.customerReview,
        ...prev.filter((r) => String(r.id) !== String(order.customerReview.id)),
      ]);
    }
    if (isApiEnabled()) {
      setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
    } else {
      setOrders(orderService.getAll());
      setCoupons(couponService.getAll());
      setReviews(reviewService.getAllLocal());
      const methodLabel = order.payment?.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash';
      const totalLabel = (Number(order.total) || 0).toLocaleString('ar-EG');
      const localNtf = notificationService.addLocal({
        type: 'new_order',
        title: `طلب جديد ${order.orderCode}`,
        body: `${order.customer?.fullName || ''} • ${totalLabel} ج.م • ${methodLabel}`,
        orderCode: order.orderCode,
      });
      setNotifications(notificationService.getAllLocal());
      knownNotificationIdsRef.current.add(localNtf.id);
      if (isAdmin) {
        triggerOrderAlarm(
          {
            ...localNtf,
            customerName: order.customer?.fullName || '',
            governorate: order.customer?.governorate || '',
            total: Number(order.total) || 0,
            paymentMethod: methodLabel,
          },
          { showOsNotification: true }
        );
      } else {
        playOrderAlertSound('new_order');
        showSystemNotification({
          id: localNtf.id,
          title: localNtf.title,
          body: localNtf.body,
          orderCode: order.orderCode,
          tag: `piovera-ntf-${localNtf.id}`,
          type: 'new_order',
          isAlarm: true,
        });
      }
    }
    return order;
  }, [isAdmin, triggerOrderAlarm]);

  const addItemsToOrder = useCallback(async (id, payload) => {
    const updated = await orderService.addItems(id, payload);
    if (isApiEnabled() && updated) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id || o.id === updated.id || o.orderCode === updated.orderCode ? updated : o
        )
      );
    } else if (updated) {
      setOrders(orderService.getAll());
      const addedTotal = (payload?.items || []).reduce(
        (sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1),
        0
      );
      const localNtf = notificationService.addLocal({
        type: 'new_order',
        title: `إضافة على الطلب ${updated.orderCode}`,
        body: `${updated.customer?.fullName || ''} • +${addedTotal.toLocaleString('ar-EG')} ج.م (إيصال جديد)`,
        orderCode: updated.orderCode,
      });
      setNotifications(notificationService.getAllLocal());
      knownNotificationIdsRef.current.add(localNtf.id);
      if (isAdmin) {
        triggerOrderAlarm(
          {
            ...localNtf,
            customerName: updated.customer?.fullName || '',
            governorate: updated.customer?.governorate || '',
            total: Number(updated.total) || 0,
          },
          { showOsNotification: true }
        );
      } else {
        playOrderAlertSound('new_order');
      }
    }
    return updated;
  }, [isAdmin, triggerOrderAlarm]);

  const approveOrder = useCallback(
    async (id) => {
      const updated = await orderService.approve(id);
      if (updated?.orderCode) {
        stopOrderAlarm({ markRead: true, orderCode: updated.orderCode });
      }
      if (isApiEnabled() && updated) {
        setOrders((prev) => prev.map((o) => (o.id === id || o.id === updated.id ? updated : o)));
        const freshProducts = await productService.fetchAdmin();
        setProducts(freshProducts);
        playOrderAlertSound('order_approved');
        await refreshNotifications({ ringOnNew: false });
      } else {
        setOrders(orderService.getAll());
        setProducts(productService.getAll());
        if (updated) {
          const totalLabel = (Number(updated.total) || 0).toLocaleString('ar-EG');
          const localNtf = notificationService.addLocal({
            type: 'order_approved',
            title: `تم تأكيد الطلب ${updated.orderCode}`,
            body: `${updated.customer?.fullName || ''} • ${totalLabel} ج.م — ${updated.customer?.governorate || ''}`,
            orderCode: updated.orderCode,
          });
          setNotifications(notificationService.getAllLocal());
          knownNotificationIdsRef.current.add(localNtf.id);
          playOrderAlertSound('order_approved');
          showSystemNotification({
            id: localNtf.id,
            title: localNtf.title,
            body: localNtf.body,
            orderCode: updated.orderCode,
            tag: `piovera-ntf-${localNtf.id}`,
            type: 'order_approved',
            isAlarm: false,
          });
        }
      }
      await refreshLogs();
      return updated;
    },
    [refreshLogs, refreshNotifications, stopOrderAlarm]
  );

  const markOrderShipped = useCallback(
    async (id) => {
      const updated = await orderService.markShipped(id);
      if (isApiEnabled() && updated) {
        setOrders((prev) => prev.map((o) => (o.id === id || o.id === updated.id ? updated : o)));
        const freshProducts = await productService.fetchAdmin();
        setProducts(freshProducts);
      } else {
        setOrders(orderService.getAll());
        setProducts(productService.getAll());
      }
      await refreshLogs();
      return updated;
    },
    [refreshLogs]
  );

  const confirmOrderDelivery = useCallback(
    async (id, options = {}) => {
      const updated = await orderService.confirmDelivery(id, options);
      if (isApiEnabled() && updated) {
        setOrders((prev) => prev.map((o) => (o.id === id || o.id === updated.id ? updated : o)));
        if (options.isAdmin) {
          const freshProducts = await productService.fetchAdmin();
          setProducts(freshProducts);
        }
      } else {
        setOrders(orderService.getAll());
        setProducts(productService.getAll());
      }
      await refreshLogs();
      return updated;
    },
    [refreshLogs]
  );

  const refuseOrderDelivery = useCallback(
    async (id, options = {}) => {
      const updated = await orderService.refuseDelivery(id, options);
      if (isApiEnabled() && updated) {
        setOrders((prev) => prev.map((o) => (o.id === id || o.id === updated.id ? updated : o)));
      } else {
        setOrders(orderService.getAll());
        setProducts(productService.getAll());
      }
      return updated;
    },
    []
  );

  const rejectOrder = useCallback(
    async (id, reason) => {
      const updated = await orderService.reject(id, reason);
      if (updated?.orderCode) {
        stopOrderAlarm({ markRead: true, orderCode: updated.orderCode });
      }
      if (isApiEnabled() && updated) {
        setOrders((prev) => prev.map((o) => (o.id === id || o.id === updated.id ? updated : o)));
        const freshProducts = await productService.fetchAdmin();
        setProducts(freshProducts);
      } else {
        setOrders(orderService.getAll());
        setProducts(productService.getAll());
      }
      await refreshLogs();
      return updated;
    },
    [refreshLogs, stopOrderAlarm]
  );

  // Settings
  const updatePaymentSettings = useCallback(
    async (patch) => {
      const updated = await settingsService.updatePayment(patch);
      setSettings(updated);
      await refreshLogs();
      return updated;
    },
    [refreshLogs]
  );

  const updateShippingSettings = useCallback(
    async (zones, freeThreshold) => {
      const updated = await settingsService.updateShipping(zones, freeThreshold);
      setSettings(updated);
      await refreshLogs();
      return updated;
    },
    [refreshLogs]
  );

  const updateGiftBoxSettings = useCallback(
    async (giftBoxPatch) => {
      const updated = await settingsService.updateGiftBox(giftBoxPatch);
      setSettings(updated);
      await refreshLogs();
      return updated;
    },
    [refreshLogs]
  );

  // Coupons
  const createCoupon = useCallback(
    async (data) => {
      const item = await couponService.create(data);
      if (isApiEnabled()) {
        setCoupons((prev) => [item, ...prev.filter((c) => c.id !== item.id)]);
      } else {
        setCoupons(couponService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const updateCoupon = useCallback(
    async (id, patch) => {
      const item = await couponService.update(id, patch);
      if (isApiEnabled() && item) {
        setCoupons((prev) => prev.map((c) => (c.id === id || c.id === item.id ? item : c)));
      } else {
        setCoupons(couponService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const deleteCoupon = useCallback(
    async (id) => {
      await couponService.delete(id);
      if (isApiEnabled()) {
        setCoupons((prev) => prev.filter((c) => c.id !== id));
      } else {
        setCoupons(couponService.getAll());
      }
      await refreshLogs();
    },
    [refreshLogs]
  );

  const validateCoupon = useCallback(async (code, subtotal) => {
    return couponService.validate(code, subtotal);
  }, []);

  const unboxGiftCoupon = useCallback(async () => {
    const reward = await couponService.unboxGift(settings?.giftBox);
    if (!isApiEnabled()) {
      setCoupons(couponService.getAll());
    }
    return reward;
  }, [settings?.giftBox]);

  // Financial Costs
  const createCost = useCallback(
    async (data) => {
      const item = await costService.create(data);
      if (isApiEnabled()) {
        setCosts((prev) =>
          [item, ...prev.filter((c) => c.id !== item.id)].sort((a, b) =>
            String(b.date || '').localeCompare(String(a.date || ''))
          )
        );
      } else {
        setCosts(costService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const updateCost = useCallback(
    async (id, patch) => {
      const item = await costService.update(id, patch);
      if (isApiEnabled() && item) {
        setCosts((prev) =>
          prev
            .map((c) => (c.id === id || c.id === item.id ? item : c))
            .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        );
      } else {
        setCosts(costService.getAll());
      }
      await refreshLogs();
      return item;
    },
    [refreshLogs]
  );

  const deleteCost = useCallback(
    async (id) => {
      await costService.delete(id);
      if (isApiEnabled()) {
        setCosts((prev) => prev.filter((c) => c.id !== id));
      } else {
        setCosts(costService.getAll());
      }
      await refreshLogs();
    },
    [refreshLogs]
  );

  // Notifications
  const markNotificationRead = useCallback(
    async (id) => {
      await notificationService.markRead(id);
      alarmAcknowledgedIdsRef.current.add(String(id));
      stopServiceWorkerAlarm({ id: String(id) }).catch(() => {});
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
      );
    },
    []
  );

  const markAllNotificationsRead = useCallback(async () => {
    await notificationService.markAllRead();
    stopOrderAlarm({ markRead: false, broadcast: true });
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || now })));
  }, [stopOrderAlarm]);

  const deleteNotification = useCallback(async (id) => {
    await notificationService.remove(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Customer & Admin Reviews
  const saveOrderReview = useCallback(async (orderIdentifier, payload) => {
    const saved = await reviewService.upsertOrderReview(orderIdentifier, payload);
    if (saved) {
      setReviewTokensVersion((v) => v + 1);
      setReviews((prev) => [
        saved,
        ...prev.filter((r) => String(r.id) !== String(saved.id)),
      ]);
      setOrders((prev) =>
        prev.map((o) =>
          String(o.orderCode || '').toUpperCase() ===
            String(saved.orderCode || orderIdentifier || '').toUpperCase() ||
          String(o.id) === String(orderIdentifier)
            ? { ...o, customerReview: saved }
            : o
        )
      );
    }
    return saved;
  }, []);

  const updateCustomerReview = useCallback(async (reviewId, payload) => {
    const updated = await reviewService.updateCustomerReview(reviewId, payload);
    if (updated) {
      setReviewTokensVersion((v) => v + 1);
      setReviews((prev) =>
        prev.map((r) => (String(r.id) === String(updated.id) ? updated : r))
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.customerReview && String(o.customerReview.id) === String(updated.id)
            ? { ...o, customerReview: updated }
            : o
        )
      );
    }
    return updated;
  }, []);

  const lookupCustomerReview = useCallback(async (orderCode, phone) => {
    const result = await reviewService.lookupOrderReview(orderCode, phone);
    if (result?.review) {
      setReviewTokensVersion((v) => v + 1);
    }
    return result;
  }, []);

  const updateAdminReview = useCallback(
    async (id, patch) => {
      const updated = await reviewService.updateAdmin(id, patch);
      if (isApiEnabled() && updated) {
        setReviews((prev) => prev.map((r) => (String(r.id) === String(id) ? updated : r)));
      } else {
        setReviews(reviewService.getAllLocal());
      }
      await refreshLogs();
      return updated;
    },
    [refreshLogs]
  );

  const deleteReview = useCallback(
    async (id) => {
      await reviewService.deleteAdmin(id);
      setReviewTokensVersion((v) => v + 1);
      setReviews((prev) => prev.filter((r) => String(r.id) !== String(id)));
      setOrders((prev) =>
        prev.map((o) =>
          o.customerReview && String(o.customerReview.id) === String(id)
            ? { ...o, customerReview: null }
            : o
        )
      );
      await refreshLogs();
    },
    [refreshLogs]
  );

  const canEditReview = useCallback(
    (review) => {
      void reviewTokensVersion;
      return reviewService.canEditLocally(review);
    },
    [reviewTokensVersion]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Sync PWA app icon badge with live unread notifications count
  useEffect(() => {
    if (!isAdmin) return;
    updateAppBadge(unreadNotificationsCount);
  }, [isAdmin, unreadNotificationsCount]);

  const approvedProducts = useMemo(
    () => products.filter((p) => p.status === 'approved'),
    [products]
  );

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible !== false),
    [categories]
  );

  const activeBundles = useMemo(
    () => bundles.filter((b) => b.isActive !== false),
    [bundles]
  );

  const value = useMemo(
    () => ({
      products,
      approvedProducts,
      categories,
      visibleCategories,
      bundles,
      activeBundles,
      reviews,
      faqs,
      orders,
      settings,
      coupons,
      costs,
      notifications,
      unreadNotificationsCount,
      vapidPublicKey,
      subscribedPushDevices,
      devicePushStatus,
      activeOrderAlarm,
      activityLogs,
      toasts,
      isAdmin,
      adminUser,
      isBootstrapping,
      addToast,
      dismissToast,
      loginAdmin,
      logoutAdmin,
      changeAdminPassword,
      refreshAdminData,
      refreshNotifications,
      refreshDevicePushStatus,
      enableDevicePushNotifications,
      disableDevicePushNotifications,
      triggerTestOrderAlarm,
      stopOrderAlarm,
      unmuteOrderAlarm,
      refreshTrackOrders,
      createProduct,
      updateProduct,
      deleteProduct,
      createCategory,
      updateCategory,
      reorderCategories,
      deleteCategory,
      createBundle,
      updateBundle,
      deleteBundle,
      createOrder,
      addItemsToOrder,
      approveOrder,
      markOrderShipped,
      confirmOrderDelivery,
      refuseOrderDelivery,
      rejectOrder,
      updatePaymentSettings,
      updateShippingSettings,
      updateGiftBoxSettings,
      createCoupon,
      updateCoupon,
      deleteCoupon,
      validateCoupon,
      unboxGiftCoupon,
      createCost,
      updateCost,
      deleteCost,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      saveOrderReview,
      updateCustomerReview,
      lookupCustomerReview,
      updateAdminReview,
      deleteReview,
      canEditReview,
    }),
    [
      products,
      approvedProducts,
      categories,
      visibleCategories,
      bundles,
      activeBundles,
      reviews,
      faqs,
      orders,
      settings,
      coupons,
      costs,
      notifications,
      unreadNotificationsCount,
      vapidPublicKey,
      subscribedPushDevices,
      devicePushStatus,
      activeOrderAlarm,
      activityLogs,
      toasts,
      isAdmin,
      adminUser,
      isBootstrapping,
      addToast,
      dismissToast,
      loginAdmin,
      logoutAdmin,
      changeAdminPassword,
      refreshAdminData,
      refreshNotifications,
      refreshDevicePushStatus,
      enableDevicePushNotifications,
      disableDevicePushNotifications,
      triggerTestOrderAlarm,
      stopOrderAlarm,
      unmuteOrderAlarm,
      refreshTrackOrders,
      createProduct,
      updateProduct,
      deleteProduct,
      createCategory,
      updateCategory,
      reorderCategories,
      deleteCategory,
      createBundle,
      updateBundle,
      deleteBundle,
      createOrder,
      addItemsToOrder,
      approveOrder,
      markOrderShipped,
      confirmOrderDelivery,
      refuseOrderDelivery,
      rejectOrder,
      updatePaymentSettings,
      updateShippingSettings,
      updateGiftBoxSettings,
      createCoupon,
      updateCoupon,
      deleteCoupon,
      validateCoupon,
      unboxGiftCoupon,
      createCost,
      updateCost,
      deleteCost,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      saveOrderReview,
      updateCustomerReview,
      lookupCustomerReview,
      updateAdminReview,
      deleteReview,
      canEditReview,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
