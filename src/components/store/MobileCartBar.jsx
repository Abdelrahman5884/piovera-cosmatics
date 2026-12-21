import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Sparkles, ArrowLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency, LUXURY_EASE } from '../../utils/formatters';

/**
 * Mobile-first sticky bottom conversion bar (phones only: sm:hidden).
 * High-contrast dark navy glass with crisp gold CTA.
 */
export default function MobileCartBar({ onOrderRoutine }) {
  const { itemCount, subtotal, openCart, isOpen } = useCart();

  if (isOpen) return null;

  return (
    <div className="sm:hidden fixed bottom-3 inset-x-3 z-30 pointer-events-none">
      <AnimatePresence mode="wait">
        {itemCount > 0 ? (
          <motion.div
            key="mobile-cart-filled"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            className="pointer-events-auto rounded-2xl bg-[#0F172A]/95 backdrop-blur-lg text-white border border-[#60A5FA]/40 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5 text-[#F5D487]" />
                <span className="absolute -top-1.5 -left-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#2563EB] text-white text-[11px] font-extrabold flex items-center justify-center">
                  {itemCount}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#CBD5E1]">إجمالي السلة</p>
                <p className="text-sm font-extrabold text-[#F5D487] truncate">
                  {formatCurrency(subtotal)}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => openCart('checkout')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#C59B57] to-[#A47C3D] px-4 py-2.5 text-xs font-extrabold text-white shadow-md shrink-0"
            >
              <span>إتمام الطلب</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="mobile-cart-cta"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            className="pointer-events-auto rounded-2xl bg-[#0F172A]/95 backdrop-blur-lg text-white border border-[#F5D487]/35 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#F5D487] shrink-0" />
              <span className="text-xs font-bold text-white truncate">الروتين الكامل — خصم 25%</span>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={onOrderRoutine}
              className="rounded-xl bg-[#C59B57] px-3.5 py-2 text-xs font-extrabold text-white shrink-0"
            >
              اطلبي الآن
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
