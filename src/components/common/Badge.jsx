const TONES = {
  gold: 'bg-[#FBF6EC] text-[#9A7432] border-[#E7D5AE]',
  espresso: 'bg-[#121212] text-white border-[#121212]',
  sapphire: 'bg-[#FBF6EC] text-[#9A7432] border-[#E7D5AE]',
  sand: 'bg-[#F8F5F0] text-[#121212] border-[#E6DFD3]',
  success: 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0]',
  warning: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  danger: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
  info: 'bg-[#FBF6EC] text-[#9A7432] border-[#E7D5AE]',
  neutral: 'bg-[#F3F1ED] text-[#4A4640] border-[#DFD8CE]',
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
