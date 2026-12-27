import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-[#0B1622] dark:bg-[#00B2E3] text-white hover:bg-[#16283B] dark:hover:bg-[#0094BF] border border-[#0B1622] dark:border-[#00B2E3] shadow-xs',
  gold:
    'bg-[#00B2E3] text-white hover:bg-[#0094BF] border border-[#00B2E3] shadow-[0_10px_24px_-10px_rgba(0,178,227,0.65)]',
  sapphire:
    'bg-[#00B2E3] text-white hover:bg-[#0094BF] border border-[#00B2E3] shadow-xs',
  secondary:
    'bg-white dark:bg-[#132538] text-[#0B1622] dark:text-[#E6F4FA] hover:bg-[#EEF7FB] dark:hover:bg-[#1A334B] border border-[#D4E6F0] dark:border-[#22405C]',
  outline:
    'bg-transparent text-[#0B1622] dark:text-[#E6F4FA] hover:bg-[#EEF7FB] dark:hover:bg-[#162B40] border border-[#C6DFEC] dark:border-[#22405C]',
  ghost:
    'bg-transparent text-[#475569] dark:text-[#9BB5CA] hover:bg-[#EEF7FB] dark:hover:bg-[#162B40] border border-transparent',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C]',
  sage:
    'bg-[#0D9488] text-white hover:bg-[#0F766E] border border-[#0D9488]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-sm sm:text-base rounded-2xl gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B2E3]/50 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
