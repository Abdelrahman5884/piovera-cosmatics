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
  ArrowRight,
  PackageSearch,
  ScanBarcode,
  Star,
  MessageSquareHeart,
  Pencil,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import Button from '../common/Button';
import BrandLogo from '../common/BrandLogo';
import CheckoutForm from './CheckoutForm';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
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
  const { settings, saveOrderReview, addToast } = useStore();
  const { lang, isRtl, dict, localizeItem, localizeGovernorate } = useLanguage();

  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [editingOrderReview, setEditingOrderReview] = useState(false);
  const [savingReview, setSavingReview] = useState(false);

  useEffect(() => {
    if (drawerView === 'confirmation' && lastOrder) {
      setReviewText(lastOrder.customerReview?.text || '');
      setReviewRating(lastOrder.customerReview?.rating || 5);
      setEditingOrderReview(false);
    }
  }, [drawerView, lastOrder?.id, lastOrder?.customerReview?.id]);

  const handleSaveConfirmationReview = async (e) => {
    e.preventDefault();
    if (!lastOrder) return;
    if (reviewText.trim().length < 2) {
      addToast(dict.reviews.minCommentError, 'error');
      return;
    }
    setSavingReview(true);
    try {
      const saved = await saveOrderReview(lastOrder.orderCode, {
        text: reviewText.trim(),
        rating: reviewRating,
        phone: lastOrder.customer?.phone || '',
        order: lastOrder,
      });
      if (saved) {
        setLastOrder((prev) => (prev ? { ...prev, customerReview: saved } : prev));
        setEditingOrderReview(false);
        addToast(
          lastOrder.customerReview
            ? dict.reviews.updatedToast
            : dict.reviews.publishedToast
        );
      }
    } catch (err) {
      addToast(err?.message || dict.checkout.orderFailedToast, 'error');
    } finally {
      setSavingReview(false);
    }
  };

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

  const ProceedArrow = isRtl ? ArrowLeft : ArrowRight;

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

          {/* Direction-aware Drawer Panel */}
          <motion.aside
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-lg bg-[#F6FAFD] h-full h-[100dvh] shadow-2xl border-s border-[#E2E8F0] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2.5 px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#E2E8F0] bg-white shrink-0">
              <div className="flex items-center gap-2.5 text-start min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#121212] text-[#38C6F0] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[15px] sm:text-base font-extrabold text-[#0F172A] truncate">
                    {drawerView === 'cart' && dict.cart.titleCart}
                    {drawerView === 'checkout' && dict.cart.titleCheckout}
                    {drawerView === 'confirmation' && dict.cart.titleConfirmation}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">{dict.cart.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCart}
                aria-label={dict.cart.closeAria}
                className="rounded-full p-2 text-[#64748B] hover:bg-[#D8EAF3] hover:text-[#111111] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-5 sm:py-5">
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
                        <h4 className="mt-4 text-lg font-bold text-[#111111]">
                          {dict.cart.emptyTitle}
                        </h4>
                        <p className="mt-1.5 text-sm text-[#64748B] max-w-xs mx-auto">
                          {dict.cart.emptyDesc}
                        </p>
                        <Button variant="primary" className="mt-6" onClick={closeCart}>
                          {dict.cart.browseProducts}
                        </Button>
                      </div>
                    ) : (
                      <>
                        {/* Free shipping progress */}
                        {settings.freeShippingThreshold > 0 && (
                          <div className="rounded-2xl bg-white border border-[#D8EAF3] p-3.5 text-start">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#334155]">
                              <Truck className="w-4 h-4 text-[#008BB8] shrink-0" />
                              {remainingForFreeShipping > 0 ? (
                                <span>
                                  {dict.cart.freeShippingRemainingBefore}{' '}
                                  <strong className="text-[#008BB8]">
                                    {formatCurrency(remainingForFreeShipping, lang)}
                                  </strong>{' '}
                                  {dict.cart.freeShippingRemainingAfter}{' '}
                                  <strong>{dict.cart.freeShippingWord}</strong>
                                </span>
                              ) : (
                                <span className="text-[#3B593B]">
                                  {dict.cart.freeShippingUnlockedBefore}{' '}
                                  <strong>{dict.cart.freeShippingWord}</strong>{' '}
                                  {dict.cart.freeShippingUnlockedAfter}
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
                            {items.map((item) => {
                              const displayName = localizeItem(item.name, item.id);
                              return (
                                <motion.div
                                  key={item.id}
                                  layout
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, x: isRtl ? -30 : 30 }}
                                  transition={{ duration: 0.24 }}
                                  className="flex gap-3.5 rounded-2xl bg-white border border-[#D8EAF3] p-3"
                                >
                                  <img
                                    src={item.image}
                                    alt={displayName}
                                    className="w-20 h-22 rounded-xl object-cover bg-[#EEF7FB] shrink-0"
                                  />
                                  <div className="flex-1 min-w-0 flex flex-col justify-between text-start">
                                    <div className="flex items-start justify-between gap-2">
                                      <h4 className="text-sm font-bold text-[#111111] leading-snug line-clamp-2">
                                        {displayName}
                                      </h4>
                                      <button
                                        type="button"
                                        onClick={() => removeItem(item.id)}
                                        className="p-1 text-[#94A3B8] hover:text-[#A63A3A] transition-colors"
                                        aria-label={dict.cart.removeItemAria}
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
                                          aria-label={dict.products.decreaseQty}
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
                                          aria-label={dict.products.increaseQty}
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
                                        {formatCurrency(item.price * item.quantity, lang)}
                                      </motion.span>
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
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
                        {dict.cart.confirmHeading}
                      </h4>
                      <p className="mt-1.5 text-sm text-[#475569]">
                        {dict.cart.confirmSubtitleBefore}{' '}
                        <strong className="text-[#9A6816]">{dict.cart.confirmPendingTag}</strong>{' '}
                        {dict.cart.confirmSubtitleAfter}
                      </p>
                    </div>

                    <div className="rounded-3xl bg-white border border-[#D4E6F0] p-5 text-start space-y-3 luxury-shadow">
                      <div className="flex items-center justify-between border-b border-[#E6F2F8] pb-3">
                        <span className="text-xs font-semibold text-[#64748B]">
                          {dict.cart.orderCodeLabel}
                        </span>
                        <span
                          className="text-lg font-extrabold text-[#008BB8] tracking-wider"
                          dir="ltr"
                        >
                          {lastOrder.orderCode}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#64748B]">{dict.cart.currentStatusLabel}</span>
                        <span className="rounded-full bg-[#FDF3DF] text-[#9A6816] border border-[#F0D7A5] px-2.5 py-0.5 text-xs font-bold">
                          {dict.cart.statusPendingReview}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#64748B]">{dict.cart.totalLabel}</span>
                        <span className="font-extrabold text-[#111111]">
                          {formatCurrency(lastOrder.total, lang)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#64748B]">{dict.cart.governorateLabel}</span>
                        <span className="font-semibold text-[#111111]">
                          {localizeGovernorate(lastOrder.customer.governorate)} —{' '}
                          {lastOrder.customer.city}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#E6F7FC]/80 border border-[#B6E6F6] p-3.5 text-start flex items-start gap-2.5 text-xs text-[#0F3D5E]">
                      <ScanBarcode className="w-4 h-4 text-[#008BB8] shrink-0 mt-0.5" />
                      <p className="leading-relaxed">{dict.cart.barcodeHint}</p>
                    </div>

                    {/* Customer Public Review Card right after paying */}
                    <div className="rounded-3xl bg-white border border-[#D4E6F0] p-4 text-start space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MessageSquareHeart className="w-4 h-4 text-[#008BB8] shrink-0" />
                          <h5 className="text-xs sm:text-sm font-extrabold text-[#111111] truncate">
                            {lastOrder.customerReview
                              ? dict.reviews.orderReviewPublishedTitle
                              : dict.reviews.orderReviewCardTitle}
                          </h5>
                        </div>
                        {lastOrder.customerReview && !editingOrderReview && (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewText(lastOrder.customerReview.text || '');
                              setReviewRating(lastOrder.customerReview.rating || 5);
                              setEditingOrderReview(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[#EEF7FB] hover:bg-[#E6F7FC] border border-[#B6E6F6] px-2.5 py-1 text-[11px] font-bold text-[#008BB8] shrink-0"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>{dict.reviews.editBtn}</span>
                          </button>
                        )}
                      </div>

                      {lastOrder.customerReview && !editingOrderReview ? (
                        <div className="rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-3 space-y-1.5">
                          <div className="flex items-center gap-0.5 text-[#00B2E3]">
                            {Array.from({ length: lastOrder.customerReview.rating || 5 }).map(
                              (_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-current" />
                              )
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                            "{lastOrder.customerReview.text}"
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {dict.reviews.orderReviewHint}
                          </p>
                        </div>
                      ) : (
                        <form onSubmit={handleSaveConfirmationReview} className="space-y-2.5">
                          <p className="text-[11px] text-[#64748B] leading-relaxed">
                            {dict.reviews.orderReviewHint}
                          </p>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#1E293B]">
                              {dict.reviews.ratingLabel}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setReviewRating(star)}
                                  className="p-0.5 active:scale-90 transition-transform"
                                  aria-label={`${star} / 5`}
                                >
                                  <Star
                                    className={`w-4 h-4 ${
                                      star <= reviewRating
                                        ? 'text-[#00B2E3] fill-[#00B2E3]'
                                        : 'text-[#CBD5E1]'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                          <textarea
                            rows={2}
                            maxLength={1000}
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder={dict.reviews.commentPlaceholder}
                            className="w-full rounded-xl border border-[#C6DFEC] bg-[#FBFDFF] px-3 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#00B2E3]/35 resize-none"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              type="submit"
                              variant="gold"
                              size="sm"
                              disabled={savingReview}
                              className="flex-1"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>
                                {savingReview
                                  ? dict.reviews.savingBtn
                                  : lastOrder.customerReview
                                    ? dict.reviews.saveBtn
                                    : dict.reviews.publishBtn}
                              </span>
                            </Button>
                            {editingOrderReview && (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => setEditingOrderReview(false)}
                              >
                                {dict.reviews.cancelBtn}
                              </Button>
                            )}
                          </div>
                        </form>
                      )}
                    </div>

                    <div className="flex flex-col gap-2.5 pt-2">
                      <Link
                        to={`/track?code=${encodeURIComponent(lastOrder.orderCode)}`}
                        onClick={closeCart}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] text-[#F6FAFD] px-6 py-3.5 text-sm font-bold hover:bg-[#1E293B] transition-colors"
                      >
                        <PackageSearch className="w-4 h-4 text-[#38C6F0]" />
                        <span>{dict.cart.trackNowBtn}</span>
                      </Link>
                      <Button variant="secondary" onClick={closeCart} className="w-full">
                        {dict.cart.backToStore}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer for Cart View */}
            {drawerView === 'cart' && items.length > 0 && (
              <div className="border-t border-[#D8EAF3] bg-white px-4 sm:px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4 space-y-3 text-start shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#64748B]">
                    {dict.cart.subtotal}
                  </span>
                  <motion.span
                    key={subtotal}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    className="text-xl font-extrabold text-[#111111]"
                  >
                    {formatCurrency(subtotal, lang)}
                  </motion.span>
                </div>
                <p className="text-[11px] text-[#64748B]">{dict.cart.shippingCalculatedHint}</p>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setDrawerView('checkout')}
                  className="w-full"
                >
                  <span>{dict.cart.proceedToCheckout}</span>
                  <ProceedArrow className="w-4 h-4" />
                </Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
