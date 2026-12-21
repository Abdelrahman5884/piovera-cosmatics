import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { orderService } from '../services/orderService';
import { settingsService } from '../services/settingsService';
import { couponService } from '../services/couponService';
import { activityLogService } from '../services/activityLogService';
import { storage } from '../services/storage';

const StoreContext = createContext(null);

const ADMIN_AUTH_KEY = 'admin_session';

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@piovera.com',
  password: 'Piovera@2026',
};

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => productService.getAll());
  const [categories, setCategories] = useState(() => categoryService.getAll());
  const [orders, setOrders] = useState(() => orderService.getAll());
  const [settings, setSettings] = useState(() => settingsService.get());
  const [coupons, setCoupons] = useState(() => couponService.getAll());
  const [activityLogs, setActivityLogs] = useState(() => activityLogService.getAll());
  const [toasts, setToasts] = useState([]);
  const [isAdmin, setIsAdmin] = useState(() => Boolean(storage.get(ADMIN_AUTH_KEY, false)));

  const refreshLogs = useCallback(() => {
    setActivityLogs(activityLogService.getAll());
  }, []);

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

  // Auth (Mock — ready to swap with JWT / Sanctum API)
  const loginAdmin = useCallback((email, password) => {
    const ok =
      email.trim().toLowerCase() === DEMO_ADMIN_CREDENTIALS.email &&
      password === DEMO_ADMIN_CREDENTIALS.password;
    if (ok) {
      storage.set(ADMIN_AUTH_KEY, true);
      setIsAdmin(true);
      activityLogService.log({
        entity: 'auth',
        action: 'تسجيل دخول',
        summary: 'تم تسجيل دخول مسؤول النظام إلى لوحة التحكم',
      });
      refreshLogs();
    }
    return ok;
  }, [refreshLogs]);

  const logoutAdmin = useCallback(() => {
    storage.set(ADMIN_AUTH_KEY, false);
    setIsAdmin(false);
  }, []);

  // Products
  const createProduct = useCallback((data) => {
    const item = productService.create(data);
    setProducts(productService.getAll());
    refreshLogs();
    return item;
  }, [refreshLogs]);

  const updateProduct = useCallback((id, patch) => {
    const item = productService.update(id, patch);
    setProducts(productService.getAll());
    refreshLogs();
    return item;
  }, [refreshLogs]);

  const deleteProduct = useCallback((id) => {
    productService.delete(id);
    setProducts(productService.getAll());
    refreshLogs();
  }, [refreshLogs]);

  // Categories
  const createCategory = useCallback((data) => {
    const item = categoryService.create(data);
    setCategories(categoryService.getAll());
    refreshLogs();
    return item;
  }, [refreshLogs]);

  const updateCategory = useCallback((id, patch) => {
    const item = categoryService.update(id, patch);
    setCategories(categoryService.getAll());
    refreshLogs();
    return item;
  }, [refreshLogs]);

  const reorderCategories = useCallback((orderedIds) => {
    categoryService.reorder(orderedIds);
    setCategories(categoryService.getAll());
    refreshLogs();
  }, [refreshLogs]);

  const deleteCategory = useCallback((id) => {
    categoryService.delete(id);
    setCategories(categoryService.getAll());
    refreshLogs();
  }, [refreshLogs]);

  // Orders
  const createOrder = useCallback((payload) => {
    const order = orderService.create(payload);
    setOrders(orderService.getAll());
    setCoupons(couponService.getAll());
    return order;
  }, []);

  const approveOrder = useCallback((id) => {
    const updated = orderService.approve(id);
    setOrders(orderService.getAll());
    setProducts(productService.getAll());
    refreshLogs();
    return updated;
  }, [refreshLogs]);

  const markOrderShipped = useCallback((id) => {
    const updated = orderService.markShipped(id);
    setOrders(orderService.getAll());
    setProducts(productService.getAll());
    refreshLogs();
    return updated;
  }, [refreshLogs]);

  const confirmOrderDelivery = useCallback((id, options) => {
    const updated = orderService.confirmDelivery(id, options);
    setOrders(orderService.getAll());
    setProducts(productService.getAll());
    refreshLogs();
    return updated;
  }, [refreshLogs]);

  const rejectOrder = useCallback((id, reason) => {
    const updated = orderService.reject(id, reason);
    setOrders(orderService.getAll());
    refreshLogs();
    return updated;
  }, [refreshLogs]);

  // Settings
  const updatePaymentSettings = useCallback((patch) => {
    const updated = settingsService.updatePayment(patch);
    setSettings(updated);
    refreshLogs();
    return updated;
  }, [refreshLogs]);

  const updateShippingSettings = useCallback((zones, freeThreshold) => {
    const updated = settingsService.updateShipping(zones, freeThreshold);
    setSettings(updated);
    refreshLogs();
    return updated;
  }, [refreshLogs]);

  // Coupons
  const createCoupon = useCallback((data) => {
    const item = couponService.create(data);
    setCoupons(couponService.getAll());
    refreshLogs();
    return item;
  }, [refreshLogs]);

  const updateCoupon = useCallback((id, patch) => {
    const item = couponService.update(id, patch);
    setCoupons(couponService.getAll());
    refreshLogs();
    return item;
  }, [refreshLogs]);

  const deleteCoupon = useCallback((id) => {
    couponService.delete(id);
    setCoupons(couponService.getAll());
    refreshLogs();
  }, [refreshLogs]);

  const validateCoupon = useCallback((code, subtotal) => {
    return couponService.validate(code, subtotal);
  }, []);

  const approvedProducts = useMemo(
    () => products.filter((p) => p.status === 'approved'),
    [products]
  );

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible !== false),
    [categories]
  );

  const value = useMemo(
    () => ({
      products,
      approvedProducts,
      categories,
      visibleCategories,
      orders,
      settings,
      coupons,
      activityLogs,
      toasts,
      isAdmin,
      addToast,
      dismissToast,
      loginAdmin,
      logoutAdmin,
      createProduct,
      updateProduct,
      deleteProduct,
      createCategory,
      updateCategory,
      reorderCategories,
      deleteCategory,
      createOrder,
      approveOrder,
      markOrderShipped,
      confirmOrderDelivery,
      rejectOrder,
      updatePaymentSettings,
      updateShippingSettings,
      createCoupon,
      updateCoupon,
      deleteCoupon,
      validateCoupon,
    }),
    [
      products,
      approvedProducts,
      categories,
      visibleCategories,
      orders,
      settings,
      coupons,
      activityLogs,
      toasts,
      isAdmin,
      addToast,
      dismissToast,
      loginAdmin,
      logoutAdmin,
      createProduct,
      updateProduct,
      deleteProduct,
      createCategory,
      updateCategory,
      reorderCategories,
      deleteCategory,
      createOrder,
      approveOrder,
      markOrderShipped,
      confirmOrderDelivery,
      rejectOrder,
      updatePaymentSettings,
      updateShippingSettings,
      createCoupon,
      updateCoupon,
      deleteCoupon,
      validateCoupon,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
