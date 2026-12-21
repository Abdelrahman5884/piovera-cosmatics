import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-[#121212] text-white hover:bg-[#262626] border border-[#121212] shadow-xs',
  gold:
    'bg-[#B8924A] text-white hover:bg-[#9F7B38] border border-[#B8924A] shadow-xs',
  sapphire:
    'bg-[#B8924A] text-white hover:bg-[#9F7B38] border border-[#B8924A] shadow-xs',
  secondary:
    'bg-white text-[#121212] hover:bg-[#F5F1EA] border border-[#DDD4C6]',
  outline:
    'bg-transparent text-[#121212] hover:bg-[#F5F1EA] border border-[#D4C9B8]',
  ghost:
    'bg-transparent text-[#4A4640] hover:bg-[#F5F1EA] border border-transparent',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C]',
  sage:
    'bg-[#166534] text-white hover:bg-[#14532D] border border-[#166534]',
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
      className={`inline-flex items-center justify-center font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B8924A]/50 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
