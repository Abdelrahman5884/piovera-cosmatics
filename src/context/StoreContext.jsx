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
  notificationService,
  registerPushServiceWorker,
  showSystemNotification,
} from '../services/notificationService';
import { activityLogService } from '../services/activityLogService';
import { playOrderAlertSound, unlockAlertAudio } from '../utils/notificationSound';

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
  const [activityLogs, setActivityLogs] = useState(() => activityLogService.getAll());
  const knownNotificationIdsRef = useRef(new Set());
  const notificationsHydratedRef = useRef(false);
  const [toasts, setToasts] = useState([]);
  const [isAdmin, setIsAdmin] = useState(() => (IS_STOREFRONT_ONLY ? false : authService.hasSession()));
  const [adminUser, setAdminUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(() => isApiEnabled());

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

  const refreshNotifications = useCallback(async ({ ringOnNew = false } = {}) => {
    if (isApiEnabled() && !authService.hasSession()) return;
    try {
      const data = await notificationService.fetchAdmin();
      const incoming = data.items || [];

      if (notificationsHydratedRef.current && ringOnNew) {
        const brandNew = incoming.filter(
          (item) => !item.isRead && !knownNotificationIdsRef.current.has(item.id)
        );
        if (brandNew.length > 0) {
          const latest = brandNew[0];
          playOrderAlertSound(latest.type === 'order_approved' ? 'order_approved' : 'new_order');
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
  }, []);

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

  // Live Super Admin notification polling + Service Worker push listener
  useEffect(() => {
    if (!isAdmin) return undefined;

    registerPushServiceWorker().catch(() => {});

    const onGesture = () => unlockAlertAudio();
    window.addEventListener('pointerdown', onGesture, { once: true, passive: true });

    const onSwMessage = (event) => {
      const msg = event?.data;
      if (!msg) return;
      if (msg.type === 'PIOVERA_PUSH_RECEIVED') {
        const kind = msg.payload?.type === 'order_approved' ? 'order_approved' : 'new_order';
        playOrderAlertSound(kind);
        refreshNotifications({ ringOnNew: false }).catch(() => {});
        if (isApiEnabled()) {
          orderService.fetchAdmin().then(setOrders).catch(() => {});
        }
      } else if (msg.type === 'PIOVERA_OPEN_ORDER' && msg.orderCode) {
        window.dispatchEvent(
          new CustomEvent('piovera:open-order', { detail: { orderCode: msg.orderCode } })
        );
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshNotifications({ ringOnNew: true });
      }
    }, 12000);

    return () => {
      window.removeEventListener('pointerdown', onGesture);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
      window.clearInterval(intervalId);
    };
  }, [isAdmin, refreshNotifications]);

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
    await authService.logout();
    setIsAdmin(false);
    setAdminUser(null);
  }, []);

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
      playOrderAlertSound('new_order');
      showSystemNotification({
        title: localNtf.title,
        body: localNtf.body,
        orderCode: order.orderCode,
        tag: `piovera-order-${order.orderCode}-new`,
        type: 'new_order',
      });
    }
    return order;
  }, []);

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
      playOrderAlertSound('new_order');
    }
    return updated;
  }, []);

  const approveOrder = useCallback(
    async (id) => {
      const updated = await orderService.approve(id);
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
            title: localNtf.title,
            body: localNtf.body,
            orderCode: updated.orderCode,
            tag: `piovera-order-${updated.orderCode}-approved`,
            type: 'order_approved',
          });
        }
      }
      await refreshLogs();
      return updated;
    },
    [refreshLogs, refreshNotifications]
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
  const markNotificationRead = useCallback(async (id) => {
    await notificationService.markRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await notificationService.markAllRead();
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || now })));
  }, []);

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
