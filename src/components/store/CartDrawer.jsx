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
            className="fixed inset-0 bg-[#2A1F1A]/50 backdrop-blur-xs"
          />

          {/* RTL Drawer Panel (slides in cleanly from left edge in RTL layout) */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-lg bg-[#FAF7F2] h-full shadow-2xl border-r border-[#E5DACB] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#EAE0D2] bg-[#F4EFE6]/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#2A1F1A] text-[#D4B483] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#2A1F1A]">
                    {drawerView === 'cart' && 'سلة الطلبات'}
                    {drawerView === 'checkout' && 'إتمام الطلب والدفع'}
                    {drawerView === 'confirmation' && 'تم استلام طلبك بنجاح'}
                  </h3>
                  <p className="text-[11px] text-[#7C6A5F]">Piovera Cosmatics — توصيل لجميع المحافظات</p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCart}
                aria-label="إغلاق السلة"
                className="rounded-full p-2 text-[#6E5C52] hover:bg-[#EAE0D2] hover:text-[#2A1F1A] transition-colors"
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
                        <div className="w-16 h-16 rounded-3xl bg-[#F4EFE6] border border-[#E5DACB] text-[#B9935A] mx-auto flex items-center justify-center">
                          <ShoppingBag className="w-7 h-7" />
                        </div>
                        <h4 className="mt-4 text-lg font-bold text-[#2A1F1A]">سلة الطلب فارغة حالياً</h4>
                        <p className="mt-1.5 text-sm text-[#7C6A5F] max-w-xs mx-auto">
                          استكشفي مجموعة بيوفيرا المكونة من 5 مستحضرات طبيعية وابدئي روتين العناية بشعركِ.
                        </p>
                        <Button variant="primary" className="mt-6" onClick={closeCart}>
                          تصفّح المنتجات
                        </Button>
                      </div>
                    ) : (
                      <>
                        {/* Free shipping progress */}
                        {settings.freeShippingThreshold > 0 && (
                          <div className="rounded-2xl bg-white border border-[#EAE0D2] p-3.5">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#4A3931]">
                              <Truck className="w-4 h-4 text-[#93703D] shrink-0" />
                              {remainingForFreeShipping > 0 ? (
                                <span>
                                  أضيفي منتجات بقيمة{' '}
                                  <strong className="text-[#93703D]">
                                    {formatCurrency(remainingForFreeShipping)}
                                  </strong>{' '}
                                  للحصول على <strong>شحن مجاني</strong>
                                </span>
                              ) : (
                                <span className="text-[#3B593B]">
                                  تهانينا! طلبكِ مؤهل للحصول على <strong>شحن مجاني</strong> لجميع المحافظات 🎉
                                </span>
                              )}
                            </div>
                            <div className="mt-2.5 h-2 rounded-full bg-[#EFE7DB] overflow-hidden">
                              <motion.div
                                initial={false}
                                animate={{ width: `${freeShippingProgress}%` }}
                                transition={{ duration: 0.4, ease: LUXURY_EASE }}
                                className="h-full rounded-full bg-gradient-to-l from-[#B9935A] to-[#5E6F5E]"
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
                                className="flex gap-3.5 rounded-2xl bg-white border border-[#EAE0D2] p-3"
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-20 h-22 rounded-xl object-cover bg-[#F4EFE6] shrink-0"
                                />
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                  <div className="flex items-start justify-between gap-2">
                                    <h4 className="text-sm font-bold text-[#2A1F1A] leading-snug line-clamp-2">
                                      {item.name}
                                    </h4>
                                    <button
                                      type="button"
                                      onClick={() => removeItem(item.id)}
                                      className="p-1 text-[#9E8D7F] hover:text-[#A63A3A] transition-colors"
                                      aria-label="حذف المنتج"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>

                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <div className="inline-flex items-center rounded-xl border border-[#E5DACB] bg-[#FAF7F2] px-1 py-0.5 gap-2">
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(item.id, -1)}
                                        className="p-1 rounded-lg hover:bg-[#EAE0D2]"
                                        aria-label="تقليل الكمية"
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
                                        className="p-1 rounded-lg hover:bg-[#EAE0D2]"
                                        aria-label="زيادة الكمية"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <motion.span
                                      key={item.price * item.quantity}
                                      initial={{ opacity: 0.6 }}
                                      animate={{ opacity: 1 }}
                                      className="text-sm font-extrabold text-[#2A1F1A]"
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
                      <h4 className="text-xl font-extrabold text-[#2A1F1A]">
                        شكراً لثقتكِ في Piovera Cosmatics!
                      </h4>
                      <p className="mt-1.5 text-sm text-[#5E4D44]">
                        تم تسجيل طلبكِ بنجاح وهو الآن{' '}
                        <strong className="text-[#9A6816]">«قيد مراجعة الدفع»</strong> وسيتم
                        تأكيده خلال ساعات قليلة.
                      </p>
                    </div>

                    <div className="rounded-3xl bg-white border border-[#E5DACB] p-5 text-right space-y-3 luxury-shadow">
                      <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                        <span className="text-xs font-semibold text-[#7C6A5F]">كود تتبع الطلب</span>
                        <span
                          className="text-lg font-extrabold text-[#93703D] tracking-wider"
                          dir="ltr"
                        >
                          {lastOrder.orderCode}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#7C6A5F]">الحالة الحالية</span>
                        <span className="rounded-full bg-[#FDF3DF] text-[#9A6816] border border-[#F0D7A5] px-2.5 py-0.5 text-xs font-bold">
                          قيد مراجعة الدفع
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#7C6A5F]">الإجمالي</span>
                        <span className="font-extrabold text-[#2A1F1A]">
                          {formatCurrency(lastOrder.total)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#7C6A5F]">المحافظة</span>
                        <span className="font-semibold text-[#2A1F1A]">
                          {lastOrder.customer.governorate} — {lastOrder.customer.city}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 pt-2">
                      <Link
                        to={`/track?code=${encodeURIComponent(lastOrder.orderCode)}`}
                        onClick={closeCart}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2A1F1A] text-[#FAF7F2] px-6 py-3.5 text-sm font-bold hover:bg-[#3F2F27] transition-colors"
                      >
                        <PackageSearch className="w-4 h-4 text-[#D4B483]" />
                        <span>تتبع حالة الطلب الآن</span>
                      </Link>
                      <Button variant="secondary" onClick={closeCart} className="w-full">
                        العودة للمتجر
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer for Cart View */}
            {drawerView === 'cart' && items.length > 0 && (
              <div className="border-t border-[#EAE0D2] bg-white px-5 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#6E5C52]">المجموع الفرعي</span>
                  <motion.span
                    key={subtotal}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    className="text-xl font-extrabold text-[#2A1F1A]"
                  >
                    {formatCurrency(subtotal)}
                  </motion.span>
                </div>
                <p className="text-[11px] text-[#8C7A6E]">
                  يتم حساب مصاريف الشحن وكود الخصم في الخطوة التالية.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setDrawerView('checkout')}
                  className="w-full"
                >
                  <span>متابعة لإتمام الطلب والدفع</span>
                  <ArrowLeft className="w-4 h-4 text-[#D4B483]" />
                </Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
