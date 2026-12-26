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
      addToast('ÙŠØ±Ø¬Ù‰ Ø¥Ø¯Ø®Ø§Ù„ Ø±Ù‚Ù… ÙÙˆØ¯Ø§ÙÙˆÙ† ÙƒØ§Ø´ ÙˆØ­Ø³Ø§Ø¨ Ø¥Ù†Ø³ØªØ§Ø¨Ø§ÙŠ', 'error');
      return;
    }
    updatePaymentSettings(form);
    addToast('ØªÙ… ØªØ­Ø¯ÙŠØ« Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„ØªØ­ÙˆÙŠÙ„ Ø¨Ù†Ø¬Ø§Ø­ â€” ØªØ¸Ù‡Ø± Ø§Ù„Ø¢Ù† Ù…Ø¨Ø§Ø´Ø±Ø© ÙÙŠ ØµÙØ­Ø© Ø§Ù„Ø¯ÙØ¹');
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <div className="rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-7 shadow-xs space-y-5">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EFE8DE]">
          <div>
            <h2 className="text-sm sm:text-lg font-extrabold text-[#121212]">
              Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„ØªØ­ÙˆÙŠÙ„ Ø§Ù„ÙŠØ¯ÙˆÙŠ (Vodafone Cash & InstaPay)
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1 leading-relaxed">
              Ø£ÙŠ ØªØ¹Ø¯ÙŠÙ„ Ù‡Ù†Ø§ ÙŠÙ†Ø¹ÙƒØ³ Ù„Ø­Ø¸ÙŠØ§Ù‹ ÙÙŠ ØµÙ†Ø¯ÙˆÙ‚ Ø§Ù„Ø¯ÙØ¹ Ù„Ù„Ø¹Ù…ÙŠÙ„Ø§Øª ÙˆÙŠÙØ³Ø¬Ù‘Ù„ ØªÙ„Ù‚Ø§Ø¦ÙŠØ§Ù‹ ÙÙŠ Ø³Ø¬Ù„ Ø§Ù„Ù†Ø´Ø§Ø·.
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
            <span>Ø¨ÙŠØ§Ù†Ø§Øª Ù…Ø­ÙØ¸Ø© Vodafone Cash</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                Ø±Ù‚Ù… Ù…Ø­ÙØ¸Ø© Vodafone Cash *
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
                Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªÙ„Ù… / Ø§Ù„Ù…Ø­ÙØ¸Ø©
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
            <span>Ø¨ÙŠØ§Ù†Ø§Øª Ø­Ø³Ø§Ø¨ InstaPay</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                Ù…Ø¹Ø±Ù‘Ù InstaPay (IPA) *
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
                Ø±Ù‚Ù… Ø§Ù„Ù‡Ø§ØªÙ Ø§Ù„Ù…Ø±ØªØ¨Ø· Ø¨Ù€ InstaPay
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
                Ø§Ø³Ù… ØµØ§Ø­Ø¨ Ø§Ù„Ø­Ø³Ø§Ø¨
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
                Ø±Ø§Ø¨Ø· Ø§Ù„ØªØ­ÙˆÙŠÙ„ Ø§Ù„Ø³Ø±ÙŠØ¹ (Ø§Ø®ØªÙŠØ§Ø±ÙŠ)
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
            <span>Ø­ÙØ¸ Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„Ø¯ÙØ¹</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
