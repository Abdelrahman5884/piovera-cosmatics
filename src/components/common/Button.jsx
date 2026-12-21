import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-[#0F172A] text-white hover:bg-[#1E293B] border border-[#0F172A] shadow-sm',
  gold:
    'bg-gradient-to-l from-[#C59B57] to-[#A47C3D] text-white hover:from-[#D4AA64] hover:to-[#B58B4A] border border-[#C59B57]/60 shadow-sm',
  secondary:
    'bg-[#F1ECE4] text-[#0F172A] hover:bg-[#E5DDD0] border border-[#D8CEC0]',
  outline:
    'bg-transparent text-[#0F172A] hover:bg-[#F1ECE4] border border-[#0F172A]/25',
  ghost:
    'bg-transparent text-[#334155] hover:bg-[#F1ECE4]/80 border border-transparent',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C]',
  sage:
    'bg-[#166534] text-white hover:bg-[#14532D] border border-[#166534]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 sm:px-7 py-3.5 text-sm sm:text-base rounded-2xl gap-2.5',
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
      whileTap={disabled ? undefined : { scale: 0.975 }}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/60 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
