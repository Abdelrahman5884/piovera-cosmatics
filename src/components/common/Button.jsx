import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-[#2A1F1A] text-[#FAF7F2] hover:bg-[#3F2F27] border border-[#2A1F1A] shadow-sm',
  gold:
    'bg-gradient-to-l from-[#B9935A] to-[#9E7A45] text-[#FAF7F2] hover:from-[#A8834B] hover:to-[#8C6A39] border border-[#B9935A]/60 shadow-sm',
  secondary:
    'bg-[#F4EFE6] text-[#2A1F1A] hover:bg-[#EAE0D2] border border-[#DDD0BC]',
  outline:
    'bg-transparent text-[#2A1F1A] hover:bg-[#F4EFE6] border border-[#2A1F1A]/25',
  ghost:
    'bg-transparent text-[#4A3931] hover:bg-[#F4EFE6]/80 border border-transparent',
  danger:
    'bg-[#A63A3A] text-white hover:bg-[#8E2F2F] border border-[#A63A3A]',
  sage:
    'bg-[#4E634E] text-[#FAF7F2] hover:bg-[#415341] border border-[#4E634E]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-7 py-3.5 text-base rounded-2xl gap-2.5',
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
      whileTap={disabled ? undefined : { scale: 0.985 }}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B9935A]/60 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
