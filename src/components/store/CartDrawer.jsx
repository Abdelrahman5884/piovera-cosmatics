import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Truck,
  CheckCircle2,
  ArrowLeft,
  PackageSearch,
} from 'lucide-react';
import Button from '../common/Button';
import BrandLogo from '../common/BrandLogo';
import CheckoutForm from './CheckoutForm';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, LUXURY_EASE } from '../../utils/formatters';

export default function CartDrawer() {
  const {
    items,
    isOpen,
    drawerView,
    setDrawerView,
    lastOrder,
    setLastOrder,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
  } = useCart();
  const { settings } = useStore();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeCart();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, closeCart]);

  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - subtotal);
  const freeShippingProgress =
    settings.freeShippingThreshold > 0
      ? Math.min(100, Math.round((subtotal / settings.freeShippingThreshold) * 100))
      : 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
            className="fixed inset-0 bg-[#111111]/50 backdrop-blur-xs"
          />

          {/* RTL Drawer Panel (slides in cleanly from left edge in RTL layout) */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-lg bg-[#F6FAFD] h-full shadow-2xl border-r border-[#E2E8F0] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E2E8F0] bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#121212] text-[#38C6F0] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    {drawerView === 'cart' && 'Ø³Ù„Ø© Ø§Ù„Ø·Ù„Ø¨Ø§Øª'}
                    {drawerView === 'checkout' && 'Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨ ÙˆØ§Ù„Ø¯ÙØ¹'}
                    {drawerView === 'confirmation' && 'ØªÙ… Ø§Ø³ØªÙ„Ø§Ù… Ø·Ù„Ø¨Ùƒ Ø¨Ù†Ø¬Ø§Ø­'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">Piovera Cosmatics â€” ØªÙˆØµÙŠÙ„ Ù„Ø¬Ù…ÙŠØ¹ Ø§Ù„Ù…Ø­Ø§ÙØ¸Ø§Øª</p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCart}
                aria-label="Ø¥ØºÙ„Ø§Ù‚ Ø§Ù„Ø³Ù„Ø©"
                className="rounded-full p-2 text-[#64748B] hover:bg-[#D8EAF3] hover:text-[#111111] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <AnimatePresence mode="wait">
                {drawerView === 'cart' && (
                  <motion.div
                    key="view-cart"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    {items.length === 0 ? (
                      <div className="py-16 text-center">
                        <div className="w-16 h-16 rounded-3xl bg-[#EEF7FB] border border-[#D4E6F0] text-[#00B2E3] mx-auto flex items-center justify-center">
                          <ShoppingBag className="w-7 h-7" />
                        </div>
                        <h4 className="mt-4 text-lg font-bold text-[#111111]">Ø³Ù„Ø© Ø§Ù„Ø·Ù„Ø¨ ÙØ§Ø±ØºØ© Ø­Ø§Ù„ÙŠØ§Ù‹</h4>
                        <p className="mt-1.5 text-sm text-[#64748B] max-w-xs mx-auto">
                          Ø§Ø³ØªÙƒØ´ÙÙŠ Ù…Ø¬Ù…ÙˆØ¹Ø© Ø¨ÙŠÙˆÙÙŠØ±Ø§ Ø§Ù„Ù…ÙƒÙˆÙ†Ø© Ù…Ù† 5 Ù…Ø³ØªØ­Ø¶Ø±Ø§Øª Ø·Ø¨ÙŠØ¹ÙŠØ© ÙˆØ§Ø¨Ø¯Ø¦ÙŠ Ø±ÙˆØªÙŠÙ† Ø§Ù„Ø¹Ù†Ø§ÙŠØ© Ø¨Ø´Ø¹Ø±ÙƒÙ.
                        </p>
                        <Button variant="primary" className="mt-6" onClick={closeCart}>
                          ØªØµÙÙ‘Ø­ Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª
                        </Button>
                      </div>
                    ) : (
                      <>
                        {/* Free shipping progress */}
                        {settings.freeShippingThreshold > 0 && (
                          <div className="rounded-2xl bg-white border border-[#D8EAF3] p-3.5">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#334155]">
                              <Truck className="w-4 h-4 text-[#008BB8] shrink-0" />
                              {remainingForFreeShipping > 0 ? (
                                <span>
                                  Ø£Ø¶ÙŠÙÙŠ Ù…Ù†ØªØ¬Ø§Øª Ø¨Ù‚ÙŠÙ…Ø©{' '}
                                  <strong className="text-[#008BB8]">
                                    {formatCurrency(remainingForFreeShipping)}
                                  </strong>{' '}
                                  Ù„Ù„Ø­ØµÙˆÙ„ Ø¹Ù„Ù‰ <strong>Ø´Ø­Ù† Ù…Ø¬Ø§Ù†ÙŠ</strong>
                                </span>
                              ) : (
                                <span className="text-[#3B593B]">
                                  ØªÙ‡Ø§Ù†ÙŠÙ†Ø§! Ø·Ù„Ø¨ÙƒÙ Ù…Ø¤Ù‡Ù„ Ù„Ù„Ø­ØµÙˆÙ„ Ø¹Ù„Ù‰ <strong>Ø´Ø­Ù† Ù…Ø¬Ø§Ù†ÙŠ</strong> Ù„Ø¬Ù…ÙŠØ¹ Ø§Ù„Ù…Ø­Ø§ÙØ¸Ø§Øª ðŸŽ‰
                                </span>
                              )}
                            </div>
                            <div className="mt-2.5 h-2 rounded-full bg-[#E2F2F9] overflow-hidden">
                              <motion.div
                                initial={false}
                                animate={{ width: `${freeShippingProgress}%` }}
                                transition={{ duration: 0.4, ease: LUXURY_EASE }}
                                className="h-full rounded-full bg-[#00B2E3]"
                              />
                            </div>
                          </div>
                        )}

                        {/* Cart Items */}
                        <div className="space-y-3">
                          <AnimatePresence initial={false}>
                            {items.map((item) => (
                              <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -30 }}
                                transition={{ duration: 0.24 }}
                                className="flex gap-3.5 rounded-2xl bg-white border border-[#D8EAF3] p-3"
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-20 h-22 rounded-xl object-cover bg-[#EEF7FB] shrink-0"
                                />
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                  <div className="flex items-start justify-between gap-2">
                                    <h4 className="text-sm font-bold text-[#111111] leading-snug line-clamp-2">
                                      {item.name}
                                    </h4>
                                    <button
                                      type="button"
                                      onClick={() => removeItem(item.id)}
                                      className="p-1 text-[#94A3B8] hover:text-[#A63A3A] transition-colors"
                                      aria-label="Ø­Ø°Ù Ø§Ù„Ù…Ù†ØªØ¬"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>

                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <div className="inline-flex items-center rounded-xl border border-[#D4E6F0] bg-[#F6FAFD] px-1 py-0.5 gap-2">
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(item.id, -1)}
                                        className="p-1 rounded-lg hover:bg-[#D8EAF3]"
                                        aria-label="ØªÙ‚Ù„ÙŠÙ„ Ø§Ù„ÙƒÙ…ÙŠØ©"
                                      >
                                        <Minus className="w-3.5 h-3.5" />
                                      </button>
                                      <motion.span
                                        key={item.quantity}
                                        initial={{ scale: 1.25 }}
                                        animate={{ scale: 1 }}
                                        className="min-w-[18px] text-center text-xs font-bold"
                                      >
                                        {item.quantity}
                                      </motion.span>
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(item.id, 1)}
                                        className="p-1 rounded-lg hover:bg-[#D8EAF3]"
                                        aria-label="Ø²ÙŠØ§Ø¯Ø© Ø§Ù„ÙƒÙ…ÙŠØ©"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <motion.span
                                      key={item.price * item.quantity}
                                      initial={{ opacity: 0.6 }}
                                      animate={{ opacity: 1 }}
                                      className="text-sm font-extrabold text-[#111111]"
                                    >
                                      {formatCurrency(item.price * item.quantity)}
                                    </motion.span>
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}

                {drawerView === 'checkout' && (
                  <motion.div
                    key="view-checkout"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                  >
                    <CheckoutForm
                      onBackToCart={() => setDrawerView('cart')}
                      onOrderSuccess={(order) => {
                        setLastOrder(order);
                        setDrawerView('confirmation');
                      }}
                    />
                  </motion.div>
                )}

                {drawerView === 'confirmation' && lastOrder && (
                  <motion.div
                    key="view-confirmation"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="py-6 text-center space-y-5"
                  >
                    <div className="flex justify-center">
                      <BrandLogo size="sm" />
                    </div>

                    <div className="w-16 h-16 rounded-full bg-[#E9EFE8] text-[#3B593B] mx-auto flex items-center justify-center border border-[#C7D8C6]">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>

                    <div>
                      <h4 className="text-xl font-extrabold text-[#111111]">
                        Ø´ÙƒØ±Ø§Ù‹ Ù„Ø«Ù‚ØªÙƒÙ ÙÙŠ Piovera Cosmatics!
                      </h4>
                      <p className="mt-1.5 text-sm text-[#475569]">
                        ØªÙ… ØªØ³Ø¬ÙŠÙ„ Ø·Ù„Ø¨ÙƒÙ Ø¨Ù†Ø¬Ø§Ø­ ÙˆÙ‡Ùˆ Ø§Ù„Ø¢Ù†{' '}
                        <strong className="text-[#9A6816]">Â«Ù‚ÙŠØ¯ Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø¯ÙØ¹Â»</strong> ÙˆØ³ÙŠØªÙ…
                        ØªØ£ÙƒÙŠØ¯Ù‡ Ø®Ù„Ø§Ù„ Ø³Ø§Ø¹Ø§Øª Ù‚Ù„ÙŠÙ„Ø©.
                      </p>
                    </div>

                    <div className="rounded-3xl bg-white border border-[#D4E6F0] p-5 text-right space-y-3 luxury-shadow">
                      <div className="flex items-center justify-between border-b border-[#E6F2F8] pb-3">
                        <span className="text-xs font-semibold text-[#64748B]">ÙƒÙˆØ¯ ØªØªØ¨Ø¹ Ø§Ù„Ø·Ù„Ø¨</span>
                        <span
                          className="text-lg font-extrabold text-[#008BB8] tracking-wider"
                          dir="ltr"
                        >
                          {lastOrder.orderCode}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#64748B]">Ø§Ù„Ø­Ø§Ù„Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©</span>
                        <span className="rounded-full bg-[#FDF3DF] text-[#9A6816] border border-[#F0D7A5] px-2.5 py-0.5 text-xs font-bold">
                          Ù‚ÙŠØ¯ Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø¯ÙØ¹
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#64748B]">Ø§Ù„Ø¥Ø¬Ù…Ø§Ù„ÙŠ</span>
                        <span className="font-extrabold text-[#111111]">
                          {formatCurrency(lastOrder.total)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#64748B]">Ø§Ù„Ù…Ø­Ø§ÙØ¸Ø©</span>
                        <span className="font-semibold text-[#111111]">
                          {lastOrder.customer.governorate} â€” {lastOrder.customer.city}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 pt-2">
                      <Link
                        to={`/track?code=${encodeURIComponent(lastOrder.orderCode)}`}
                        onClick={closeCart}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] text-[#F6FAFD] px-6 py-3.5 text-sm font-bold hover:bg-[#1E293B] transition-colors"
                      >
                        <PackageSearch className="w-4 h-4 text-[#38C6F0]" />
                        <span>ØªØªØ¨Ø¹ Ø­Ø§Ù„Ø© Ø§Ù„Ø·Ù„Ø¨ Ø§Ù„Ø¢Ù†</span>
                      </Link>
                      <Button variant="secondary" onClick={closeCart} className="w-full">
                        Ø§Ù„Ø¹ÙˆØ¯Ø© Ù„Ù„Ù…ØªØ¬Ø±
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer for Cart View */}
            {drawerView === 'cart' && items.length > 0 && (
              <div className="border-t border-[#D8EAF3] bg-white px-5 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#64748B]">Ø§Ù„Ù…Ø¬Ù…ÙˆØ¹ Ø§Ù„ÙØ±Ø¹ÙŠ</span>
                  <motion.span
                    key={subtotal}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    className="text-xl font-extrabold text-[#111111]"
                  >
                    {formatCurrency(subtotal)}
                  </motion.span>
                </div>
                <p className="text-[11px] text-[#64748B]">
                  ÙŠØªÙ… Ø­Ø³Ø§Ø¨ Ù…ØµØ§Ø±ÙŠÙ Ø§Ù„Ø´Ø­Ù† ÙˆÙƒÙˆØ¯ Ø§Ù„Ø®ØµÙ… ÙÙŠ Ø§Ù„Ø®Ø·ÙˆØ© Ø§Ù„ØªØ§Ù„ÙŠØ©.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setDrawerView('checkout')}
                  className="w-full"
                >
                  <span>Ù…ØªØ§Ø¨Ø¹Ø© Ù„Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨ ÙˆØ§Ù„Ø¯ÙØ¹</span>
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
