import { motion } from 'framer-motion';
import pioveraLogoLight from '../../assets/piovera-logo-light.png';
import pioveraLogoDark from '../../assets/piovera-logo-dark.png';

/**
 * PIOVERA OFFICIAL BRAND LOGO
 * Displays the complete new ornate logo with the cyan droplet-P emblem + calligraphic "Piovera" wordmark & swash.
 * Sized prominently so the full logo and brand name remain large, crisp, and unmistakable everywhere.
 */
export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  animated = true,
  className = '',
}) {
  const isLight = variant === 'light';
  const heightClass =
    {
      sm: 'h-12 sm:h-14',
      md: 'h-16 sm:h-[72px]',
      lg: 'h-24 sm:h-28',
      xl: 'h-32 sm:h-40',
    }[size] || 'h-16 sm:h-[72px]';

  return (
    <motion.div
      whileHover={animated ? { scale: 1.04 } : undefined}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className={`inline-flex items-center justify-center select-none shrink-0 ${className}`}
      dir="ltr"
    >
      <img
        src={isLight ? pioveraLogoDark : pioveraLogoLight}
        alt="Piovera"
        draggable={false}
        className={`${heightClass} w-auto max-w-none object-contain drop-shadow-[0_2px_10px_rgba(0,178,227,0.14)]`}
      />
    </motion.div>
  );
}
