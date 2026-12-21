import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import pioveraMark from '../../assets/piovera-mark.png';
import { LUXURY_EASE } from '../../utils/formatters';

const INTRO_KEY = 'piovera_intro_shown_v3';

export default function BrandIntroOverlay() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(INTRO_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    const timer = setTimeout(() => setVisible(false), 1150);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#FAF8F5] text-[#0F172A] cursor-pointer select-none"
        >
          <motion.img
            src={pioveraMark}
            alt="Piovera Cosmatics"
            initial={{ scale: 0.86, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
          />
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: LUXURY_EASE }}
            dir="ltr"
            className="mt-4 text-3xl sm:text-4xl font-semibold tracking-[0.16em] text-[#0F172A]"
            style={{ fontFamily: 'var(--font-serif-en)' }}
          >
            Piovera
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
