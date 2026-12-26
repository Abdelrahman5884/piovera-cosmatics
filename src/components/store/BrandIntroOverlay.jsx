import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import pioveraLogoLight from '../../assets/piovera-logo-light.png';
import { LUXURY_EASE } from '../../utils/formatters';

const INTRO_KEY = 'piovera_intro_shown_v5';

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
    const timer = setTimeout(() => setVisible(false), 1250);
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
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-gradient-to-b from-white via-[#F6FAFD] to-[#E6F7FC] cursor-pointer select-none p-6"
        >
          <motion.img
            src={pioveraLogoLight}
            alt="Piovera — GO SMOOTH"
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="w-64 sm:w-80 h-auto object-contain drop-shadow-[0_14px_34px_rgba(0,178,227,0.18)]"
          />
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: LUXURY_EASE }}
            dir="ltr"
            className="mt-4 text-xs sm:text-sm font-bold tracking-[0.32em] uppercase text-[#008BB8]"
          >
            GO SMOOTH · WHITE MUSK
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
