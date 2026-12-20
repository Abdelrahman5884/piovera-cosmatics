import { useState } from 'react';
import { Smartphone, Landmark, Save, ShieldCheck } from 'lucide-react';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';

export default function PaymentSettings() {
  const { settings, updatePaymentSettings, addToast } = useStore();
  const [form, setForm] = useState({ ...settings.payment });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.vodafoneCashNumber.trim() || !form.instaPayHandle.trim()) {
      addToast('يرجى إدخال رقم فودافون كاش وحساب إنستاباي', 'error');
      return;
    }
    updatePaymentSettings(form);
    addToast('تم تحديث بيانات التحويل بنجاح — تظهر الآن مباشرة في صفحة الدفع');
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div className="rounded-3xl bg-white border border-[#E5DACB] p-5 sm:p-7 shadow-xs space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F0E8DC]">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#2A1F1A]">
              إعدادات التحويل اليدوي (Vodafone Cash & InstaPay)
            </h2>
            <p className="text-xs sm:text-sm text-[#7C6A5F] mt-1">
              أي تعديل هنا ينعكس لحظياً في صندوق الدفع للعميلات ويُسجّل تلقائياً في سجل النشاط.
            </p>
          </div>
          <ShieldCheck className="w-6 h-6 text-[#93703D] shrink-0" />
        </div>

        {/* Vodafone Cash */}
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE0D2] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#2A1F1A]">
            <span className="w-8 h-8 rounded-xl bg-[#FCEAEA] text-[#C81E1E] flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </span>
            <span>بيانات محفظة Vodafone Cash</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">
                رقم محفظة Vodafone Cash *
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.vodafoneCashNumber}
                onChange={(e) => setForm({ ...form, vodafoneCashNumber: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm font-bold text-right"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">
                اسم المستلم / المحفظة
              </label>
              <input
                type="text"
                value={form.vodafoneCashName}
                onChange={(e) => setForm({ ...form, vodafoneCashName: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* InstaPay */}
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE0D2] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#2A1F1A]">
            <span className="w-8 h-8 rounded-xl bg-[#F0EBF8] text-[#5E3B8C] flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </span>
            <span>بيانات حساب InstaPay</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">
                معرّف InstaPay (IPA) *
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.instaPayHandle}
                onChange={(e) => setForm({ ...form, instaPayHandle: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm font-bold text-right"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">
                رقم الهاتف المرتبط بـ InstaPay
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.instaPayNumber}
                onChange={(e) => setForm({ ...form, instaPayNumber: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm text-right"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">
                اسم صاحب الحساب
              </label>
              <input
                type="text"
                value={form.instaPayName}
                onChange={(e) => setForm({ ...form, instaPayName: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">
                رابط التحويل السريع (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.instaPayLink}
                onChange={(e) => setForm({ ...form, instaPayLink: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm text-right"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg">
            <Save className="w-4 h-4 text-[#D4B483]" />
            <span>حفظ إعدادات الدفع</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
