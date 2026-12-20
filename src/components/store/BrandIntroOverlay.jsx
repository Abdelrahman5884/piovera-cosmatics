import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import pioveraMark from '../../assets/piovera-mark.png';
import { LUXURY_EASE } from '../../utils/formatters';

const INTRO_KEY = 'piovera_intro_shown_v2';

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
    const timer = setTimeout(() => setVisible(false), 1550);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.96 }}
          transition={{ duration: 0.75, ease: LUXURY_EASE }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-gradient-to-b from-[#161D2B] via-[#1F2736] to-[#231915] text-[#FAF7F2] overflow-hidden cursor-pointer select-none"
        >
          {/* Ambient radial glow */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.25, opacity: 0.45 }}
            transition={{ duration: 1.2, ease: LUXURY_EASE }}
            className="pointer-events-none absolute w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full bg-radial from-[#4B83E2]/45 via-[#B9935A]/20 to-transparent blur-3xl"
          />

          {/* Orbiting Luxury Rings + Real Crystal Droplet Logo */}
          <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-[#6FA3F7]/40 border-t-[#D4B483]"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-3 rounded-full border border-dashed border-[#D4B483]/35"
            />
            <motion.img
              src={pioveraMark}
              alt="Piovera Cosmatics"
              initial={{ scale: 0.45, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.78, ease: LUXURY_EASE }}
              className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-[0_14px_30px_rgba(75,131,226,0.55)]"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18, letterSpacing: '0.35em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.18em' }}
            transition={{ duration: 0.75, delay: 0.25, ease: LUXURY_EASE }}
            className="mt-6 text-center"
            dir="ltr"
          >
            <p
              className="text-4xl sm:text-5xl font-semibold text-[#FAF7F2]"
              style={{ fontFamily: 'var(--font-serif-en)' }}
            >
              Piovera
            </p>
            <p className="mt-1.5 text-xs tracking-[0.38em] uppercase text-[#9EC2FA] font-semibold">
              Cosmatics
            </p>
          </motion.div>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.15, delay: 0.2, ease: LUXURY_EASE }}
            className="mt-7 h-[2px] w-44 origin-left rounded-full bg-gradient-to-r from-[#4B83E2] via-[#D4B483] to-[#4B83E2]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
