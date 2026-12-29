import { AnimatePresence, motion } from 'framer-motion';
import {
  BellOff,
  BellRing,
  Clock,
  CreditCard,
  Eye,
  MapPin,
  ShoppingBag,
  User,
  Volume2,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

function formatCountdown(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function OrderAlarmOverlay({
  alarm,
  onRespondOrder,
  onSilence,
  onUnmuteAudio,
}) {
  const items = Array.isArray(alarm?.items) ? alarm.items : [];
  const primary = items[0] || null;
  const remainingSec = Math.max(0, Number(alarm?.remainingSec) || 0);
  const durationSec = Math.max(1, Number(alarm?.durationSec) || 60);
  const progressPct = Math.min(100, Math.max(0, (remainingSec / durationSec) * 100));
  const isTestAlarm = primary?.type === 'test_alarm';

  return (
    <AnimatePresence>
      {alarm && primary && (
        <div
          dir="rtl"
          role="alertdialog"
          aria-modal="true"
          aria-live="assertive"
          aria-label="إنذار طلب جديد"
          className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-5"
        >
          {/* Animated Urgent Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#07111C]/82 backdrop-blur-md"
          />

          {/* Incoming Order Alarm Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-[#0D1C2B] border-2 border-[#00B2E3] shadow-[0_32px_80px_-16px_rgba(0,178,227,0.45)] overflow-hidden"
          >
            {/* Top 60-Second Countdown Progress Bar */}
            <div className="h-1.5 w-full bg-[#E6F7FC] dark:bg-[#13293D]">
              <div
                className="h-full bg-gradient-to-l from-[#00B2E3] via-[#38C6F0] to-[#F59E0B] transition-[width] duration-300 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Pulsing Radar Bell Header */}
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="relative flex items-center justify-center w-20 h-20">
                  <span className="absolute inset-0 rounded-full bg-[#00B2E3]/25 animate-ping" />
                  <span className="absolute inset-2 rounded-full bg-[#00B2E3]/20 animate-pulse" />
                  <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#00B2E3] to-[#008BB8] text-white flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(0,178,227,0.75)]">
                    <motion.div
                      animate={{ rotate: [-14, 14, -12, 12, -8, 8, 0] }}
                      transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 0.5 }}
                    >
                      <BellRing className="w-8 h-8" />
                    </motion.div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7FC] dark:bg-[#00B2E3]/20 border border-[#9ADDF2] dark:border-[#00B2E3]/40 px-3 py-1 text-[11px] font-extrabold text-[#007CA3] dark:text-[#38C6F0]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {isTestAlarm ? 'تجربة إنذار الطلبات' : 'إنذار طلب جديد — في انتظار ردك'}
                    </span>
                    <span dir="ltr" className="font-mono font-black text-[#0B1622] dark:text-white mr-1">
                      {formatCountdown(remainingSec)}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1622] dark:text-[#F2F9FD] pt-1">
                    {primary.title}
                  </h2>

                  {items.length > 1 && (
                    <p className="text-xs font-bold text-[#008BB8] dark:text-[#38C6F0]">
                      يوجد {items.length} طلبات جديدة في انتظار المراجعة
                    </p>
                  )}
                </div>
              </div>

              {/* Audio Autoplay Unmute Prompt (shown only if browser blocked audio before gesture) */}
              {alarm.audioBlocked && (
                <button
                  type="button"
                  onClick={onUnmuteAudio}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#FEF3C7] dark:bg-[#F59E0B]/20 border border-[#F59E0B]/50 px-4 py-2.5 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D] animate-pulse"
                >
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>اضغط هنا لتشغيل صوت الإنذار</span>
                </button>
              )}

              {/* Primary Order Summary Card */}
              <div className="rounded-2xl bg-[#F4FAFD] dark:bg-[#132538] border border-[#DCEBF2] dark:border-[#1E3852] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  {primary.orderCode ? (
                    <span
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1622] text-[#7DE8FF] px-3 py-1 text-xs font-extrabold tracking-wide"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{primary.orderCode}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1622] text-[#7DE8FF] px-3 py-1 text-xs font-extrabold">
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Piovera Alert</span>
                    </span>
                  )}

                  {Number(primary.total) > 0 && (
                    <span className="text-lg font-extrabold text-[#008BB8] dark:text-[#38C6F0]">
                      {formatCurrency(primary.total)}
                    </span>
                  )}
                </div>

                {(primary.customerName || primary.governorate || primary.paymentMethod) ? (
                  <div className="space-y-1.5 text-xs text-[#334155] dark:text-[#C5D8E8] pt-1">
                    {primary.customerName && (
                      <p className="flex items-center gap-2 font-bold text-sm text-[#0B1622] dark:text-[#F2F9FD]">
                        <User className="w-4 h-4 text-[#00B2E3] shrink-0" />
                        <span>{primary.customerName}</span>
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3">
                      {primary.governorate && (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-[#00B2E3]" />
                          <span>{primary.governorate}</span>
                        </span>
                      )}
                      {primary.paymentMethod && (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <CreditCard className="w-3.5 h-3.5 text-[#00B2E3]" />
                          <span>{primary.paymentMethod}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-[#334155] dark:text-[#C5D8E8] leading-relaxed">
                    {primary.body}
                  </p>
                )}

                {items.length > 1 && (
                  <div className="pt-2.5 mt-2 border-t border-[#DCEBF2] dark:border-[#1E3852] space-y-1.5 max-h-28 overflow-y-auto">
                    {items.slice(1).map((extra) => (
                      <div
                        key={extra.id}
                        className="flex items-center justify-between gap-2 text-xs rounded-xl bg-white dark:bg-[#0D1C2B] px-3 py-2 border border-[#DCEBF2] dark:border-[#1E3852]"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-[#0B1622] dark:text-[#F2F9FD] truncate">
                            {extra.title}
                          </p>
                          <p className="text-[11px] text-[#64748B] dark:text-[#86A3BC] truncate">
                            {extra.body}
                          </p>
                        </div>
                        {extra.orderCode && (
                          <button
                            type="button"
                            onClick={() => onRespondOrder?.(extra)}
                            className="shrink-0 rounded-lg bg-[#E6F7FC] dark:bg-[#00B2E3]/20 px-2.5 py-1 text-[11px] font-extrabold text-[#007CA3] dark:text-[#38C6F0]"
                          >
                            مراجعة
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                {primary.orderCode ? (
                  <button
                    type="button"
                    onClick={() => onRespondOrder?.(primary)}
                    className="w-full min-h-[52px] rounded-2xl bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] active:scale-[0.99] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(0,178,227,0.75)] transition-all"
                  >
                    <Eye className="w-5 h-5" />
                    <span>رد ومراجعة الطلب الآن</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={onSilence}
                  className={`w-full min-h-[48px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
                    primary.orderCode
                      ? 'bg-[#FFF1F2] dark:bg-[#BE123C]/20 hover:bg-[#FFE4E6] dark:hover:bg-[#BE123C]/30 border border-[#FECDD3] dark:border-[#FB7185]/35 text-[#BE123C] dark:text-[#FDA4AF]'
                      : 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] text-white shadow-[0_12px_28px_-8px_rgba(0,178,227,0.75)]'
                  }`}
                >
                  <BellOff className="w-4 h-4" />
                  <span>{isTestAlarm ? 'إيقاف الإنذار التجريبي' : 'إيقاف التنبيه (تم العلم)'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
