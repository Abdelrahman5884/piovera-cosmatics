import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency, LUXURY_EASE } from '../../utils/formatters';

export default function MobileCartBar({ onOrderRoutine }) {
  const { itemCount, subtotal, openCart, isOpen } = useCart();

  if (isOpen) return null;

  return (
    <div className="sm:hidden fixed bottom-3 inset-x-3 z-30 pointer-events-none">
      <AnimatePresence mode="wait">
        {itemCount > 0 ? (
          <motion.div
            key="mobile-cart-filled"
            initial={{ y: 70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 70, opacity: 0 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            className="pointer-events-auto rounded-2xl bg-[#111111] text-white border border-[#00B2E3]/40 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4 text-[#38C6F0]" />
                <span className="absolute -top-1.5 -left-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00B2E3] text-white text-[10px] font-extrabold flex items-center justify-center">
                  {itemCount}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-[#94A3B8]">Ø§Ù„Ø¥Ø¬Ù…Ø§Ù„ÙŠ</p>
                <p className="text-sm font-extrabold text-[#38C6F0] truncate">
                  {formatCurrency(subtotal)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openCart('checkout')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00B2E3] px-4 py-2.5 text-xs font-extrabold text-white shrink-0 active:scale-95 transition-transform"
            >
              <span>Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="mobile-cart-cta"
            initial={{ y: 70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 70, opacity: 0 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            className="pointer-events-auto rounded-2xl bg-[#111111] text-white border border-[#00B2E3]/40 shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <span className="text-xs font-bold text-white truncate">Ù…Ø¬Ù…ÙˆØ¹Ø© GO SMOOTH Ø§Ù„ÙƒØ§Ù…Ù„Ø©</span>
            <button
              type="button"
              onClick={onOrderRoutine}
              className="rounded-xl bg-[#00B2E3] px-3.5 py-2 text-xs font-extrabold text-white shrink-0 active:scale-95 transition-transform"
            >
              Ø§Ø·Ù„Ø¨ÙŠ Ø§Ù„Ø¢Ù†
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
