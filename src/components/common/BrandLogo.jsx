import { motion } from 'framer-motion';
import pioveraMark from '../../assets/piovera-mark.png';

/**
 * PIOVERA COSMATICS — OFFICIAL BRAND LOGO COMPONENT
 * Uses the transparent sapphire crystal droplet-P emblem (`src/assets/piovera-mark.png`)
 * paired with the signature serif wordmark across Navbar, Footer, Intro Curtain,
 * Checkout Confirmation, and Admin Sidebar.
 */
export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  showSubtitle = true,
  animated = true,
  className = '',
}) {
  const isLight = variant === 'light';
  const sizeClasses = {
    sm: { wrap: 'w-9 h-9', img: 'h-7 w-7', title: 'text-lg', sub: 'text-[9px]' },
    md: { wrap: 'w-11 h-11 sm:w-12 sm:h-12', img: 'h-9 w-9 sm:h-10 sm:w-10', title: 'text-xl sm:text-2xl', sub: 'text-[10px]' },
    lg: { wrap: 'w-16 h-16 sm:w-20 sm:h-20', img: 'h-14 w-14 sm:h-16 sm:w-16', title: 'text-3xl sm:text-4xl', sub: 'text-xs' },
  }[size] || { wrap: 'w-11 h-11', img: 'h-9 w-9', title: 'text-xl', sub: 'text-[10px]' };

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`} dir="ltr">
      <motion.div
        whileHover={animated ? { scale: 1.08, rotate: -3 } : undefined}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className={`${sizeClasses.wrap} relative flex items-center justify-center rounded-2xl shrink-0 ${
          isLight
            ? 'bg-white/10 ring-1 ring-[#6FA3F7]/35 shadow-[0_0_24px_rgba(75,131,226,0.28)]'
            : 'bg-gradient-to-br from-white via-[#FAF7F2] to-[#EEF3FB] ring-1 ring-[#1D4E9E]/18 shadow-[0_6px_20px_-6px_rgba(29,78,158,0.25)]'
        }`}
      >
        <img
          src={pioveraMark}
          alt="Piovera Cosmatics Logo"
          className={`${sizeClasses.img} object-contain drop-shadow-[0_3px_6px_rgba(20,52,115,0.25)]`}
        />
      </motion.div>

      <div className="flex flex-col leading-none text-left">
        <span
          className={`${sizeClasses.title} font-semibold tracking-[0.12em] ${
            isLight ? 'text-[#FAF7F2]' : 'text-[#141D2B]'
          }`}
          style={{ fontFamily: 'var(--font-serif-en)' }}
        >
          Piovera
        </span>
        {showSubtitle && (
          <span
            className={`${sizeClasses.sub} mt-1 tracking-[0.28em] uppercase font-semibold ${
              isLight ? 'text-[#9EC2FA]' : 'text-[#2856A8]'
            }`}
          >
            Cosmatics
          </span>
        )}
      </div>
    </div>
  );
}
