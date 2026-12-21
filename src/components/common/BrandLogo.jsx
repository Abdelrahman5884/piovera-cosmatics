import { motion } from 'framer-motion';
import pioveraGoldEmblem from '../../assets/piovera-gold-emblem.jpg';

/**
 * PIOVERA — MAISON DE SOIN — OFFICIAL GOLDEN BRAND LOGO
 * Uses the golden liquid droplet-P emblem (`src/assets/piovera-gold-emblem.jpg`)
 * paired with the luxury serif PIOVERA / MAISON DE SOIN wordmark.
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
    sm: { wrap: 'w-9 h-9', title: 'text-lg', sub: 'text-[8.5px]' },
    md: { wrap: 'w-11 h-11 sm:w-12 sm:h-12', title: 'text-xl sm:text-2xl', sub: 'text-[9.5px]' },
    lg: { wrap: 'w-16 h-16 sm:w-20 sm:h-20', title: 'text-3xl sm:text-4xl', sub: 'text-[11px]' },
  }[size] || { wrap: 'w-11 h-11', title: 'text-xl', sub: 'text-[9.5px]' };

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`} dir="ltr">
      <motion.div
        whileHover={animated ? { scale: 1.06 } : undefined}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={`${sizeClasses.wrap} relative overflow-hidden rounded-xl shrink-0 bg-[#0B0B0B] ring-1 ${
          isLight
            ? 'ring-[#DFC07A]/50 shadow-[0_0_20px_rgba(223,192,122,0.22)]'
            : 'ring-[#B8924A]/45 shadow-sm'
        }`}
      >
        <img
          src={pioveraGoldEmblem}
          alt="PIOVERA Logo"
          className="w-full h-full object-cover scale-110"
        />
      </motion.div>

      <div className="flex flex-col leading-none text-left">
        <span
          className={`${sizeClasses.title} font-semibold tracking-[0.2em] uppercase ${
            isLight ? 'text-[#FAF8F5]' : 'text-[#121212]'
          }`}
          style={{ fontFamily: 'var(--font-serif-en)' }}
        >
          PIOVERA
        </span>
        {showSubtitle && (
          <span
            className={`${sizeClasses.sub} mt-1 tracking-[0.28em] uppercase font-semibold ${
              isLight ? 'text-[#DFC07A]' : 'text-[#9A7432]'
            }`}
          >
            MAISON DE SOIN
          </span>
        )}
      </div>
    </div>
  );
}
