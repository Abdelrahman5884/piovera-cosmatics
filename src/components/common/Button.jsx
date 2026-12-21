import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-[#0F172A] text-white hover:bg-[#1E293B] border border-[#0F172A] shadow-xs',
  gold:
    'bg-[#1D4E9E] text-white hover:bg-[#163F82] border border-[#1D4E9E] shadow-xs',
  sapphire:
    'bg-[#1D4E9E] text-white hover:bg-[#163F82] border border-[#1D4E9E] shadow-xs',
  secondary:
    'bg-white text-[#0F172A] hover:bg-[#F1F5F9] border border-[#CBD5E1]',
  outline:
    'bg-transparent text-[#0F172A] hover:bg-[#F1F5F9] border border-[#CBD5E1]',
  ghost:
    'bg-transparent text-[#334155] hover:bg-[#F1F5F9] border border-transparent',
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
      className={`inline-flex items-center justify-center font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4E9E]/45 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
