import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import pioveraLogoNew from '../../assets/piovera-logo-new.jpg';
import { LUXURY_EASE } from '../../utils/formatters';

const INTRO_KEY = 'piovera_intro_shown_v4';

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
    const timer = setTimeout(() => setVisible(false), 1200);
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
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#080808] cursor-pointer select-none p-6"
        >
          <motion.img
            src={pioveraLogoNew}
            alt="PIOVERA — Maison de Soin"
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="w-60 h-60 sm:w-72 sm:h-72 object-contain rounded-3xl"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
