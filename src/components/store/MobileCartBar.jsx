import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, ArrowLeft, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatCurrency, LUXURY_EASE } from '../../utils/formatters';

export default function MobileCartBar() {
  const { itemCount, subtotal, openCart, isOpen } = useCart();
  const { lang, isRtl, dict } = useLanguage();

  if (isOpen || itemCount <= 0) return null;

  const CheckoutArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="sm:hidden fixed bottom-3 inset-x-3 z-30 pointer-events-none">
      <AnimatePresence>
        <motion.div
          key="mobile-cart-filled"
          initial={{ y: 70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 70, opacity: 0 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
          className="pointer-events-auto rounded-2xl bg-[#0B1622]/95 backdrop-blur-md text-white border border-[#00B2E3]/40 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4 text-[#38C6F0]" />
              <span className="absolute -top-1.5 -end-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#00B2E3] text-white text-[10px] font-extrabold flex items-center justify-center">
                {itemCount}
              </span>
            </div>
            <div className="min-w-0 text-start">
              <p className="text-[10px] text-[#94A3B8] leading-none">{dict.cart.mobileTotal}</p>
              <p className="text-sm font-extrabold text-[#38C6F0] truncate mt-0.5">
                {formatCurrency(subtotal, lang)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openCart('checkout')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00B2E3] px-3.5 py-2 text-xs font-extrabold text-white shrink-0 active:scale-95 transition-transform"
          >
            <span>{dict.cart.mobileCheckout}</span>
            <CheckoutArrow className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
