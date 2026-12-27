const TONES = {
  gold: 'bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#007CA3] dark:text-[#38C6F0] border-[#B6E6F6] dark:border-[#00B2E3]/35',
  espresso: 'bg-[#0B1622] dark:bg-[#1A334B] text-white border-[#0B1622] dark:border-[#2A4D6E]',
  sapphire: 'bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#007CA3] dark:text-[#38C6F0] border-[#B6E6F6] dark:border-[#00B2E3]/35',
  sand: 'bg-[#F0F8FC] dark:bg-[#132538] text-[#0B1622] dark:text-[#E2EEF6] border-[#D5E9F3] dark:border-[#213D58]',
  success: 'bg-[#ECFDF5] dark:bg-[#10B981]/18 text-[#166534] dark:text-[#6EE7B7] border-[#BBF7D0] dark:border-[#10B981]/35',
  warning: 'bg-[#FEF3C7] dark:bg-[#F59E0B]/18 text-[#92400E] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/35',
  danger: 'bg-[#FEE2E2] dark:bg-[#F43F5E]/18 text-[#991B1B] dark:text-[#FDA4AF] border-[#FECACA] dark:border-[#F43F5E]/35',
  info: 'bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#007CA3] dark:text-[#38C6F0] border-[#B6E6F6] dark:border-[#00B2E3]/35',
  neutral: 'bg-[#F1F5F9] dark:bg-[#162B40] text-[#475569] dark:text-[#9BB5CA] border-[#DCE6EE] dark:border-[#23415D]',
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
