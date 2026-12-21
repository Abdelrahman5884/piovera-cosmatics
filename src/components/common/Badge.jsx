const TONES = {
  gold: 'bg-[#FEF3C7] text-[#854D0E] border-[#F5D487]',
  espresso: 'bg-[#0F172A] text-white border-[#0F172A]',
  sapphire: 'bg-[#EFF6FF] text-[#1D4E9E] border-[#BFDBFE]',
  sand: 'bg-[#F3EDE4] text-[#1E293B] border-[#DDD2C2]',
  success: 'bg-[#E9EFE8] text-[#284D28] border-[#C7D8C6]',
  warning: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  danger: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
  info: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
  neutral: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
};

export default function Badge({ children, tone = 'sand', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${
        TONES[tone] || TONES.sand
      } ${className}`}
    >
      {children}
    </span>
  );
}
