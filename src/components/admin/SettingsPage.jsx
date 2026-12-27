import { useState } from 'react';
import {
  CreditCard,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  PackageSearch,
} from 'lucide-react';
import PaymentSettings from './PaymentSettings';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { IS_ADMIN_ONLY, STOREFRONT_URL } from '../../utils/appMode';

function SecuritySettingsSection() {
  const { adminUser, changeAdminPassword, addToast } = useStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const storeHref = IS_ADMIN_ONLY ? STOREFRONT_URL : '/';
  const trackHref = IS_ADMIN_ONLY ? `${STOREFRONT_URL}/track` : '/track';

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
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      addToast('تم تغيير كلمة المرور بنجاح');
    } catch (err) {
      setError(err?.message || 'تعذر تغيير كلمة المرور، يرجى المحاولة مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      {/* Account Summary + Quick Store Links */}
      <div className="rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#00B2E3] to-[#008BB8] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
            SA
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#0B1622] truncate">
              {adminUser?.name || 'Super Admin'}
            </p>
            <p className="text-xs text-[#64748B] truncate" dir="ltr" style={{ textAlign: 'right' }}>
              {adminUser?.email || 'superadmin@piovera.me'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={storeHref}
            target={IS_ADMIN_ONLY ? '_blank' : undefined}
            rel={IS_ADMIN_ONLY ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F6FAFD] hover:bg-[#E6F7FC] border border-[#DCEBF2] px-3 py-2 text-xs font-bold text-[#0B1622] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#00B2E3]" />
            <span>المتجر</span>
          </a>
          <a
            href={trackHref}
            target={IS_ADMIN_ONLY ? '_blank' : undefined}
            rel={IS_ADMIN_ONLY ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F6FAFD] hover:bg-[#E6F7FC] border border-[#DCEBF2] px-3 py-2 text-xs font-bold text-[#0B1622] transition-colors"
          >
            <PackageSearch className="w-3.5 h-3.5 text-[#00B2E3]" />
            <span>تتبع الطلبات</span>
          </a>
        </div>
      </div>

      {/* Change Password Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-7 space-y-5"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E6F4FA]">
          <div>
            <h2 className="text-sm sm:text-lg font-extrabold text-[#0B1622]">
              تغيير كلمة المرور
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              يتم إنهاء الجلسات الأخرى تلقائياً بعد التحديث
            </p>
          </div>
          <KeyRound className="w-5 h-5 text-[#00B2E3] shrink-0 mt-0.5" />
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0B1622] mb-1.5">
              كلمة المرور الحالية
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showCurrent ? 'text' : 'password'}
                dir="ltr"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الحالية"
                className="w-full rounded-xl border border-[#CBE8F5] bg-[#F6FAFD] pr-10 pl-10 py-2.5 text-sm text-right text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 focus:bg-white"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1.5">
                كلمة المرور الجديدة
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNew ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="8 أحرف على الأقل"
                  className="w-full rounded-xl border border-[#CBE8F5] bg-[#F6FAFD] pr-10 pl-10 py-2.5 text-sm text-right text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 focus:bg-white"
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

            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1.5">
                تأكيد كلمة المرور الجديدة
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="أعد كتابة كلمة المرور"
                  className="w-full rounded-xl border border-[#CBE8F5] bg-[#F6FAFD] pr-10 pl-10 py-2.5 text-sm text-right text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 focus:bg-white"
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
          </div>

          <div className="flex items-center gap-2 text-xs text-[#64748B] bg-[#F6FAFD] border border-[#DCEBF2] rounded-xl px-3.5 py-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#00B2E3] shrink-0" />
            <span>استخدم كلمة مرور قوية لا تقل عن 8 أحرف وتجمع بين حروف وأرقام ورموز.</span>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] p-3 text-xs font-bold text-[#991B1B] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="gold"
            size="lg"
            disabled={submitting}
            className="w-full sm:w-auto min-h-[46px]"
          >
            <KeyRound className="w-4 h-4" />
            <span>{submitting ? 'جاري التحديث...' : 'حفظ كلمة المرور'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function SettingsPage() {
  const [section, setSection] = useState('payment'); // 'payment' | 'security'

  return (
    <div className="space-y-5">
      {/* Clean Section Switcher */}
      <div className="inline-flex items-center rounded-2xl bg-white border border-[#DCEBF2] p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => setSection('payment')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold transition-all ${
            section === 'payment'
              ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white shadow-xs'
              : 'text-[#475569] hover:text-[#0B1622] hover:bg-[#F6FAFD]'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>بيانات الدفع</span>
        </button>

        <button
          type="button"
          onClick={() => setSection('security')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold transition-all ${
            section === 'security'
              ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white shadow-xs'
              : 'text-[#475569] hover:text-[#0B1622] hover:bg-[#F6FAFD]'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>الحساب والأمان</span>
        </button>
      </div>

      {section === 'payment' ? <PaymentSettings /> : <SecuritySettingsSection />}
    </div>
  );
}
