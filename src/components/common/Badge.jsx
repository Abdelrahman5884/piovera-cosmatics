const TONES = {
  gold: 'bg-[#E6F7FC] text-[#007CA3] border-[#B6E6F6]',
  espresso: 'bg-[#111111] text-white border-[#111111]',
  sapphire: 'bg-[#E6F7FC] text-[#007CA3] border-[#B6E6F6]',
  sand: 'bg-[#F0F8FC] text-[#111111] border-[#D5E9F3]',
  success: 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0]',
  warning: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  danger: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
  info: 'bg-[#E6F7FC] text-[#007CA3] border-[#B6E6F6]',
  neutral: 'bg-[#F1F5F9] text-[#475569] border-[#DCE6EE]',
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
