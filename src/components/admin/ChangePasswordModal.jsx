import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Lock, Eye, EyeOff, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LUXURY_EASE } from '../../utils/formatters';

export default function ChangePasswordModal({ isOpen, onClose }) {
  const { changeAdminPassword, addToast, adminUser } = useStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setError('');

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, submitting]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!currentPassword.trim()) {
      setError('يرجى إدخال كلمة المرور الحالية');
      return;
    }
    if (newPassword.length < 8) {
      setError('كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('تأكيد كلمة المرور الجديدة غير متطابق');
      return;
    }
    if (newPassword === currentPassword) {
      setError('كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية');
      return;
    }

    setSubmitting(true);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      addToast('تم تغيير كلمة المرور بنجاح');
      onClose?.();
    } catch (err) {
      setError(err?.message || 'تعذر تغيير كلمة المرور، يرجى المحاولة مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-password-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !submitting && onClose?.()}
            className="fixed inset-0 bg-[#0B1622]/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-[#0D1C2D] border border-[#DCEBF2] dark:border-[#1E3A54] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-6 py-4 bg-gradient-to-l from-[#EEF7FB] to-white dark:from-[#12263B] dark:to-[#0D1C2D] border-b border-[#DCEBF2] dark:border-[#1B334B]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00B2E3] to-[#008BB8] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="change-password-title"
                    className="text-base font-extrabold text-[#0B1622] dark:text-[#F2F9FD] truncate"
                  >
                    تغيير كلمة المرور
                  </h2>
                  <p
                    className="text-[11px] text-[#64748B] dark:text-[#86A3BC] truncate"
                    dir="ltr"
                    style={{ textAlign: 'right' }}
                  >
                    {adminUser?.email || 'superadmin@piovera.me'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#64748B] dark:text-[#9BB5CA] bg-white dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1A334B] border border-[#DCEBF2] dark:border-[#1F3952] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Current Password */}
              <div>
                <label className="block text-xs font-bold text-[#0B1622] dark:text-[#DCEAF2] mb-1.5">
                  كلمة المرور الحالية
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] dark:text-[#7E9CB6] absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور الحالية"
                    className="w-full rounded-xl border border-[#D4E6F0] dark:border-[#213E59] bg-[#F8FCFE] dark:bg-[#091420] pr-10 pl-10 py-2.5 text-sm text-right text-[#0B1622] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    aria-label={showCurrent ? 'إخفاء' : 'إظهار'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#00B2E3]"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold text-[#0B1622] dark:text-[#DCEAF2] mb-1.5">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] dark:text-[#7E9CB6] absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="8 أحرف على الأقل"
                    className="w-full rounded-xl border border-[#D4E6F0] dark:border-[#213E59] bg-[#F8FCFE] dark:bg-[#091420] pr-10 pl-10 py-2.5 text-sm text-right text-[#0B1622] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    aria-label={showNew ? 'إخفاء' : 'إظهار'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#00B2E3]"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-bold text-[#0B1622] dark:text-[#DCEAF2] mb-1.5">
                  تأكيد كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] dark:text-[#7E9CB6] absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور الجديدة"
                    className="w-full rounded-xl border border-[#D4E6F0] dark:border-[#213E59] bg-[#F8FCFE] dark:bg-[#091420] pr-10 pl-10 py-2.5 text-sm text-right text-[#0B1622] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={showConfirm ? 'إخفاء' : 'إظهار'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#00B2E3]"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-[#86A3BC] bg-[#F4FAFD] dark:bg-[#102032] border border-[#DCEBF2] dark:border-[#1B334B] rounded-xl px-3 py-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
                <span>سيتم إنهاء أي جلسات أخرى مفتوحة تلقائياً بعد التحديث.</span>
              </div>

              {error && (
                <div className="rounded-xl bg-[#FEE2E2] dark:bg-[#7F1D1D]/35 border border-[#FECACA] dark:border-[#DC2626]/40 p-3 text-xs font-bold text-[#991B1B] dark:text-[#FCA5A5] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#475569] dark:text-[#BDD3E4] bg-[#F1F5F9] dark:bg-[#132538] hover:bg-[#E2E8F0] dark:hover:bg-[#1B354F] transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] disabled:opacity-60 shadow-[0_8px_18px_-8px_rgba(0,178,227,0.75)] transition-all"
                >
                  {submitting ? 'جاري الحفظ...' : 'حفظ كلمة المرور'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
