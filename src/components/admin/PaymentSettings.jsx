import { useEffect, useState } from 'react';
import { Smartphone, Landmark, Save, ShieldCheck } from 'lucide-react';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';

export default function PaymentSettings() {
  const { settings, updatePaymentSettings, addToast } = useStore();
  const [form, setForm] = useState({ ...settings.payment });

  useEffect(() => {
    setForm({ ...settings.payment });
  }, [settings.payment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.vodafoneCashNumber.trim() || !form.instaPayHandle.trim()) {
      addToast('يرجى إدخال رقم فودافون كاش وحساب إنستاباي', 'error');
      return;
    }
    try {
      await updatePaymentSettings(form);
      addToast('تم تحديث بيانات التحويل بنجاح — تظهر الآن مباشرة في صفحة الدفع');
    } catch (err) {
      addToast(err?.message || 'تعذر حفظ بيانات الدفع', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <div className="rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-7 shadow-xs space-y-5">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EFE8DE]">
          <div>
            <h2 className="text-sm sm:text-lg font-extrabold text-[#121212]">
              إعدادات التحويل اليدوي (Vodafone Cash & InstaPay)
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1 leading-relaxed">
              أي تعديل هنا ينعكس لحظياً في صندوق الدفع للعميلات ويُسجّل تلقائياً في سجل النشاط.
            </p>
          </div>
          <ShieldCheck className="w-6 h-6 text-[#00B2E3] shrink-0" />
        </div>

        {/* Vodafone Cash */}
        <div className="rounded-2xl bg-[#F6FAFD] border border-[#E8E1D5] p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#121212]">
            <span className="w-8 h-8 rounded-xl bg-[#FEE2E2] text-[#C81E1E] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </span>
            <span>بيانات محفظة Vodafone Cash</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                رقم محفظة Vodafone Cash *
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.vodafoneCashNumber}
                onChange={(e) => setForm({ ...form, vodafoneCashNumber: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm font-bold text-right text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                اسم المستلم / المحفظة
              </label>
              <input
                type="text"
                value={form.vodafoneCashName}
                onChange={(e) => setForm({ ...form, vodafoneCashName: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
              />
            </div>
          </div>
        </div>

        {/* InstaPay */}
        <div className="rounded-2xl bg-[#F6FAFD] border border-[#E8E1D5] p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#121212]">
            <span className="w-8 h-8 rounded-xl bg-[#F0EBF8] text-[#5E3B8C] flex items-center justify-center shrink-0">
              <Landmark className="w-4 h-4" />
            </span>
            <span>بيانات حساب InstaPay</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                معرّف InstaPay (IPA) *
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.instaPayHandle}
                onChange={(e) => setForm({ ...form, instaPayHandle: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm font-bold text-right text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                رقم الهاتف المرتبط بـ InstaPay
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.instaPayNumber}
                onChange={(e) => setForm({ ...form, instaPayNumber: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-right text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                اسم صاحب الحساب
              </label>
              <input
                type="text"
                value={form.instaPayName}
                onChange={(e) => setForm({ ...form, instaPayName: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                رابط التحويل السريع (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.instaPayLink}
                onChange={(e) => setForm({ ...form, instaPayLink: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-right text-[#121212]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto min-h-[46px]">
            <Save className="w-4 h-4 text-[#38C6F0]" />
            <span>حفظ إعدادات الدفع</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
