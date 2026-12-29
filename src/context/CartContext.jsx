import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../services/storage';
import { useStore } from './StoreContext';
import { useLanguage } from './LanguageContext';

const CartContext = createContext(null);
const CART_KEY = 'cart_items';
const COUPON_KEY = 'applied_coupon_code';
const CHECKOUT_DRAFT_KEY = 'checkout_draft';
const CHECKOUT_RECEIPT_KEY = 'checkout_receipt_draft';
const CHECKOUT_OPEN_STATE_KEY = 'checkout_open_state';
const CHECKOUT_OPEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_PERSISTED_RECEIPT_CHARS = 2_800_000; // ~2.1MB image data URL

export const EMPTY_CHECKOUT_DRAFT = {
  fullName: '',
  phone: '',
  backupPhone: '',
  governorate: '',
  city: '',
  address: '',
  notes: '',
  promoInput: '',
  paymentMethod: 'instapay',
  senderIdentifier: '',
  reviewComment: '',
  reviewRating: 5,
};

const EMPTY_CHECKOUT_RECEIPT = {
  receiptImage: '',
  receiptName: '',
};

function loadCheckoutDraft() {
  const saved = storage.get(CHECKOUT_DRAFT_KEY, null);
  if (!saved || typeof saved !== 'object') {
    return { ...EMPTY_CHECKOUT_DRAFT };
  }
  return {
    ...EMPTY_CHECKOUT_DRAFT,
    fullName: typeof saved.fullName === 'string' ? saved.fullName : '',
    phone: typeof saved.phone === 'string' ? saved.phone : '',
    backupPhone: typeof saved.backupPhone === 'string' ? saved.backupPhone : '',
    governorate: typeof saved.governorate === 'string' ? saved.governorate : '',
    city: typeof saved.city === 'string' ? saved.city : '',
    address: typeof saved.address === 'string' ? saved.address : '',
    notes: typeof saved.notes === 'string' ? saved.notes : '',
    promoInput: typeof saved.promoInput === 'string' ? saved.promoInput : '',
    paymentMethod: saved.paymentMethod === 'vodafone_cash' ? 'vodafone_cash' : 'instapay',
    senderIdentifier: typeof saved.senderIdentifier === 'string' ? saved.senderIdentifier : '',
    reviewComment: typeof saved.reviewComment === 'string' ? saved.reviewComment : '',
    reviewRating: Number.isFinite(Number(saved.reviewRating))
      ? Math.min(5, Math.max(1, Number(saved.reviewRating)))
      : 5,
  };
}

function loadCheckoutReceipt() {
  const saved = storage.get(CHECKOUT_RECEIPT_KEY, null);
  if (!saved || typeof saved !== 'object') {
    return { ...EMPTY_CHECKOUT_RECEIPT };
  }
  return {
    receiptImage: typeof saved.receiptImage === 'string' ? saved.receiptImage : '',
    receiptName: typeof saved.receiptName === 'string' ? saved.receiptName : '',
  };
}

function shouldRestoreCheckoutOpen(initialItems) {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
    return false;
  }
  if (!Array.isArray(initialItems) || initialItems.length === 0) return false;
  const saved = storage.get(CHECKOUT_OPEN_STATE_KEY, null);
  if (!saved || !saved.open) return false;
  const age = Date.now() - Number(saved.updatedAt || 0);
  if (age >= 0 && age < CHECKOUT_OPEN_TTL_MS) {
    return true;
  }
  storage.remove(CHECKOUT_OPEN_STATE_KEY);
  return false;
}

export function CartProvider({ children }) {
  const { products, addToast } = useStore();
  const { dict, localizeProduct, localizeBundle } = useLanguage();
  const [items, setItems] = useState(() => storage.get(CART_KEY, []));
  const [activeCouponCode, setActiveCouponCode] = useState(() => storage.get(COUPON_KEY, ''));
  const [checkoutDraft, setCheckoutDraft] = useState(() => loadCheckoutDraft());
  const [checkoutReceipt, setCheckoutReceiptState] = useState(() => loadCheckoutReceipt());
  const [isOpen, setIsOpen] = useState(() => shouldRestoreCheckoutOpen(storage.get(CART_KEY, [])));
  const [drawerView, setDrawerView] = useState(() =>
    shouldRestoreCheckoutOpen(storage.get(CART_KEY, [])) ? 'checkout' : 'cart'
  ); // 'cart' | 'checkout' | 'confirmation'
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    storage.set(CART_KEY, items);
  }, [items]);

  useEffect(() => {
    storage.set(COUPON_KEY, activeCouponCode);
  }, [activeCouponCode]);

  useEffect(() => {
    if (isOpen && drawerView === 'checkout' && items.length > 0) {
      storage.set(CHECKOUT_OPEN_STATE_KEY, { open: true, updatedAt: Date.now() });
    } else {
      storage.remove(CHECKOUT_OPEN_STATE_KEY);
    }
  }, [isOpen, drawerView, items.length]);

  const updateCheckoutDraft = useCallback((patch) => {
    setCheckoutDraft((prev) => {
      const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch };
      storage.set(CHECKOUT_DRAFT_KEY, next);
      return next;
    });
  }, []);

  const setCheckoutReceipt = useCallback((receiptImage, receiptName = '') => {
    const next = {
      receiptImage: receiptImage || '',
      receiptName: receiptName || '',
    };
    setCheckoutReceiptState(next);
    if (!next.receiptImage) {
      storage.remove(CHECKOUT_RECEIPT_KEY);
      return;
    }
    if (next.receiptImage.length <= MAX_PERSISTED_RECEIPT_CHARS) {
      try {
        storage.set(CHECKOUT_RECEIPT_KEY, next);
      } catch {
        storage.remove(CHECKOUT_RECEIPT_KEY);
      }
    } else {
      storage.remove(CHECKOUT_RECEIPT_KEY);
    }
  }, []);

  const clearCheckoutDraft = useCallback(() => {
    setCheckoutDraft({ ...EMPTY_CHECKOUT_DRAFT });
    setCheckoutReceiptState({ ...EMPTY_CHECKOUT_RECEIPT });
    storage.remove(CHECKOUT_DRAFT_KEY);
    storage.remove(CHECKOUT_RECEIPT_KEY);
    storage.remove(CHECKOUT_OPEN_STATE_KEY);
  }, []);

  const hasCheckoutDraft = useMemo(() => {
    return Boolean(
      checkoutDraft.fullName.trim() ||
        checkoutDraft.phone.trim() ||
        checkoutDraft.backupPhone.trim() ||
        checkoutDraft.city.trim() ||
        checkoutDraft.address.trim() ||
        checkoutDraft.notes.trim() ||
        checkoutDraft.senderIdentifier.trim() ||
        checkoutDraft.reviewComment.trim() ||
        checkoutReceipt.receiptImage
    );
  }, [checkoutDraft, checkoutReceipt.receiptImage]);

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
      checkoutDraft,
      checkoutReceipt,
      updateCheckoutDraft,
      setCheckoutReceipt,
      clearCheckoutDraft,
      hasCheckoutDraft,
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
      checkoutDraft,
      checkoutReceipt,
      updateCheckoutDraft,
      setCheckoutReceipt,
      clearCheckoutDraft,
      hasCheckoutDraft,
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
