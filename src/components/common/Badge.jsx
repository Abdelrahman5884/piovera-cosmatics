const TONES = {
  gold: 'bg-[#B9935A]/14 text-[#8A6633] border-[#B9935A]/30',
  espresso: 'bg-[#2A1F1A] text-[#FAF7F2] border-[#2A1F1A]',
  sand: 'bg-[#EAE0D2]/85 text-[#4A3931] border-[#DDD0BC]',
  success: 'bg-[#E9EFE8] text-[#3B593B] border-[#C7D8C6]',
  warning: 'bg-[#FDF3DF] text-[#9A6816] border-[#F0D7A5]',
  danger: 'bg-[#FCEAEA] text-[#A63A3A] border-[#F2C4C4]',
  info: 'bg-[#EAF1F8] text-[#2A5A8A] border-[#C4DAEE]',
  neutral: 'bg-[#EFECE7] text-[#6B5D54] border-[#DDD5CC]',
};

export default function Badge({ children, tone = 'sand', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        TONES[tone] || TONES.sand
      } ${className}`}
    >
      {children}
    </span>
  );
}
