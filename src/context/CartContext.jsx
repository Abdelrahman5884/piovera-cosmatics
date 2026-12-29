import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../services/storage';
import { useStore } from './StoreContext';
import { useLanguage } from './LanguageContext';

const CartContext = createContext(null);
const CART_KEY = 'cart_items';
const COUPON_KEY = 'applied_coupon_code';

export function CartProvider({ children }) {
  const { products, addToast } = useStore();
  const { dict, localizeProduct, localizeBundle } = useLanguage();
  const [items, setItems] = useState(() => storage.get(CART_KEY, []));
  const [activeCouponCode, setActiveCouponCode] = useState(() => storage.get(COUPON_KEY, ''));
  const [isOpen, setIsOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('cart'); // 'cart' | 'checkout' | 'confirmation'
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    storage.set(CART_KEY, items);
  }, [items]);

  useEffect(() => {
    storage.set(COUPON_KEY, activeCouponCode);
  }, [activeCouponCode]);

  // Keep non-bundle cart item prices synchronized with live Admin product edits
  const syncedItems = useMemo(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    return items.map((item) => {
      if (item.isBundle) return item;
      const live = productMap.get(item.id);
      if (!live) return item;
      return {
        ...item,
        name: live.name,
        price: live.price,
        image: live.image,
        maxStock: live.stock,
      };
    });
  }, [items, products]);

  const openCart = useCallback((view = 'cart') => {
    setDrawerView(view);
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
  }, []);

  const addItem = useCallback(
    (product, qty = 1, openDrawerAfter = false) => {
      if (product.stock !== undefined && product.stock <= 0) {
        addToast(dict.cart.outOfStockToast, 'error');
        return;
      }

      setItems((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          const maxStock = product.stock ?? 99;
          const nextQty = Math.min(maxStock, existing.quantity + qty);
          return prev.map((i) => (i.id === product.id ? { ...i, quantity: nextQty } : i));
        }
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: qty,
            maxStock: product.stock ?? 99,
            isBundle: false,
          },
        ];
      });

      const displayProduct = localizeProduct(product);
      addToast(dict.cart.addedProductToast(displayProduct.name));
      if (openDrawerAfter) {
        setDrawerView('cart');
        setIsOpen(true);
      }
    },
    [addToast, dict, localizeProduct]
  );

  const addBundle = useCallback(
    (bundle, openDrawerAfter = false) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.id === bundle.id);
        if (existing) {
          return prev.map((i) =>
            i.id === bundle.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [
          ...prev,
          {
            id: bundle.id,
            name: bundle.name,
            price: bundle.price,
            image: bundle.image,
            quantity: 1,
            maxStock: 10,
            isBundle: true,
            bundleProductIds: bundle.productIds,
          },
        ];
      });
      const displayBundle = localizeBundle(bundle);
      addToast(dict.cart.addedBundleToast(displayBundle.name));
      if (openDrawerAfter) {
        setDrawerView('cart');
        setIsOpen(true);
      }
    },
    [addToast, dict, localizeBundle]
  );

  const updateQuantity = useCallback((id, delta) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          const cap = item.maxStock ?? 99;
          return { ...item, quantity: Math.min(cap, next) };
        })
        .filter(Boolean)
    );
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const applyGiftCoupon = useCallback((code) => {
    const normalized = String(code || '').trim().toUpperCase();
    setActiveCouponCode(normalized);
  }, []);

  const itemCount = useMemo(
    () => syncedItems.reduce((sum, i) => sum + i.quantity, 0),
    [syncedItems]
  );

  const subtotal = useMemo(
    () => syncedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [syncedItems]
  );

  const value = useMemo(
    () => ({
      items: syncedItems,
      activeCouponCode,
      applyGiftCoupon,
      isOpen,
      drawerView,
      setDrawerView,
      lastOrder,
      setLastOrder,
      openCart,
      closeCart,
      addItem,
      addBundle,
      updateQuantity,
      removeItem,
      clearCart,
      itemCount,
      subtotal,
    }),
    [
      syncedItems,
      activeCouponCode,
      applyGiftCoupon,
      isOpen,
      drawerView,
      lastOrder,
      openCart,
      closeCart,
      addItem,
      addBundle,
      updateQuantity,
      removeItem,
      clearCart,
      itemCount,
      subtotal,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
