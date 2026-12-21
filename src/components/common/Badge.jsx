const TONES = {
  gold: 'bg-[#EFF6FF] text-[#1D4E9E] border-[#BFDBFE]',
  espresso: 'bg-[#0F172A] text-white border-[#0F172A]',
  sapphire: 'bg-[#EFF6FF] text-[#1D4E9E] border-[#BFDBFE]',
  sand: 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]',
  success: 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0]',
  warning: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  danger: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
  info: 'bg-[#EFF6FF] text-[#1D4E9E] border-[#BFDBFE]',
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
