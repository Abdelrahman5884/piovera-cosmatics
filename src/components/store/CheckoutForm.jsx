import { useMemo, useState } from 'react';
import { Tag, CheckCircle2, AlertCircle, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import Button from '../common/Button';
import PaymentMethodBox from './PaymentMethodBox';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { formatCurrency, isValidEgyptianPhone } from '../../utils/formatters';

export default function CheckoutForm({ onBackToCart, onOrderSuccess }) {
  const { settings, validateCoupon, createOrder, addToast } = useStore();
  const { items, subtotal, clearCart } = useCart();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    backupPhone: '',
    governorate: settings.shippingZones[0]?.name || 'Ø§Ù„Ù‚Ø§Ù‡Ø±Ø©',
    city: '',
    address: '',
    notes: '',
  });

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMessage, setPromoMessage] = useState({ text: '', isError: false });

  const [paymentMethod, setPaymentMethod] = useState('instapay');
  const [senderIdentifier, setSenderIdentifier] = useState('');
  const [receiptImage, setReceiptImage] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;
    const res = validateCoupon(appliedPromo.code, subtotal);
    return res.valid ? res.discount : 0;
  }, [appliedPromo, subtotal, validateCoupon]);

  const qualifiesFreeShipping =
    settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold;

  const baseShippingFee = useMemo(() => {
    const zone = settings.shippingZones.find((z) => z.name === form.governorate);
    return zone ? zone.fee : 70;
  }, [settings.shippingZones, form.governorate]);

  const shippingFee = qualifiesFreeShipping ? 0 : baseShippingFee;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const handleField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleApplyPromo = () => {
    const res = validateCoupon(promoInput, subtotal);
    if (!res.valid) {
      setAppliedPromo(null);
      setPromoMessage({ text: res.message, isError: true });
      return;
    }
    setAppliedPromo(res.coupon);
    setPromoMessage({ text: res.message, isError: false });
    addToast(res.message);
  };

  const validate = () => {
    const nextErrors = {};
    if (form.fullName.trim().length < 3) {
      nextErrors.fullName = 'ÙŠØ±Ø¬Ù‰ ÙƒØªØ§Ø¨Ø© Ø§Ù„Ø§Ø³Ù… Ø§Ù„Ø«Ù„Ø§Ø«ÙŠ Ø¨Ø´ÙƒÙ„ ØµØ­ÙŠØ­';
    }
    if (!isValidEgyptianPhone(form.phone)) {
      nextErrors.phone = 'Ø£Ø¯Ø®Ù„ÙŠ Ø±Ù‚Ù… Ù…ÙˆØ¨Ø§ÙŠÙ„ Ù…ØµØ±ÙŠ ØµØ­ÙŠØ­ (11 Ø±Ù‚Ù… ÙŠØ¨Ø¯Ø£ Ø¨Ù€ 01)';
    }
    if (form.backupPhone.trim() && !isValidEgyptianPhone(form.backupPhone)) {
      nextErrors.backupPhone = 'Ø±Ù‚Ù… Ø§Ù„Ù‡Ø§ØªÙ Ø§Ù„Ø§Ø­ØªÙŠØ§Ø·ÙŠ ÙŠØ¬Ø¨ Ø£Ù† ÙŠÙƒÙˆÙ† 11 Ø±Ù‚Ù… ÙŠØ¨Ø¯Ø£ Ø¨Ù€ 01';
    }
    if (!form.governorate) {
      nextErrors.governorate = 'ÙŠØ±Ø¬Ù‰ Ø§Ø®ØªÙŠØ§Ø± Ø§Ù„Ù…Ø­Ø§ÙØ¸Ø©';
    }
    if (form.city.trim().length < 2) {
      nextErrors.city = 'ÙŠØ±Ø¬Ù‰ ÙƒØªØ§Ø¨Ø© Ø§Ù„Ù…Ø¯ÙŠÙ†Ø© Ø£Ùˆ Ø§Ù„Ù…Ù†Ø·Ù‚Ø©';
    }
    if (form.address.trim().length < 8) {
      nextErrors.address = 'ÙŠØ±Ø¬Ù‰ ÙƒØªØ§Ø¨Ø© Ø§Ù„Ø¹Ù†ÙˆØ§Ù† Ø§Ù„ØªÙØµÙŠÙ„ÙŠ Ù„ØªØ³Ù‡ÙŠÙ„ Ø§Ù„ØªÙˆØµÙŠÙ„';
    }
    if (senderIdentifier.trim().length < 4) {
      nextErrors.senderIdentifier =
        paymentMethod === 'instapay'
          ? 'ÙŠØ±Ø¬Ù‰ ÙƒØªØ§Ø¨Ø© Ø­Ø³Ø§Ø¨ InstaPay Ø£Ùˆ Ø§Ù„Ø±Ù‚Ù… Ø§Ù„Ù…Ø­ÙˆÙ‘Ù„ Ù…Ù†Ù‡'
          : 'ÙŠØ±Ø¬Ù‰ ÙƒØªØ§Ø¨Ø© Ø±Ù‚Ù… Ù…Ø­ÙØ¸Ø© ÙÙˆØ¯Ø§ÙÙˆÙ† ÙƒØ§Ø´ Ø§Ù„Ù…Ø­ÙˆÙ‘Ù„ Ù…Ù†Ù‡Ø§';
    }
    if (!receiptImage) {
      nextErrors.receiptImage = 'Ø¥Ø±ÙØ§Ù‚ ØµÙˆØ±Ø© Ø¥ÙŠØµØ§Ù„ Ø§Ù„ØªØ­ÙˆÙŠÙ„ Ù…Ø·Ù„ÙˆØ¨ Ù„ØªØ£ÙƒÙŠØ¯ Ø§Ù„Ø·Ù„Ø¨';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!items.length) return;
    if (!validate()) {
      addToast('ÙŠØ±Ø¬Ù‰ Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø­Ù‚ÙˆÙ„ Ø§Ù„Ù…Ø·Ù„ÙˆØ¨Ø© Ù‚Ø¨Ù„ Ø¥Ø±Ø³Ø§Ù„ Ø§Ù„Ø·Ù„Ø¨', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const created = createOrder({
        customer: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          backupPhone: form.backupPhone.trim(),
          governorate: form.governorate,
          city: form.city.trim(),
          address: form.address.trim(),
          notes: form.notes.trim(),
        },
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
          isBundle: Boolean(i.isBundle),
          bundleProductIds: i.bundleProductIds || [],
        })),
        subtotal,
        discount,
        couponCode: appliedPromo?.code || '',
        shippingFee,
        total,
        payment: {
          method: paymentMethod,
          senderIdentifier: senderIdentifier.trim(),
          receiptImage,
          receiptName,
        },
      });
      clearCart();
      addToast(`ØªÙ… Ø§Ø³ØªÙ„Ø§Ù… Ø·Ù„Ø¨Ùƒ Ø¨Ù†Ø¬Ø§Ø­! ÙƒÙˆØ¯ Ø§Ù„Ø·Ù„Ø¨: ${created.orderCode}`);
      onOrderSuccess(created);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-4">
      <button
        type="button"
        onClick={onBackToCart}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#111111]"
      >
        <ArrowRight className="w-4 h-4" />
        <span>Ø§Ù„Ø¹ÙˆØ¯Ø© Ù„Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø³Ù„Ø©</span>
      </button>

      {/* Shipping Information */}
      <div className="space-y-3.5">
        <h4 className="text-sm font-extrabold text-[#111111] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#008BB8]" />
          <span>Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„ØªÙˆØµÙŠÙ„ ÙˆØ§Ù„Ø´Ø­Ù†</span>
        </h4>

        <div>
          <label className="block text-xs font-bold text-[#111111] mb-1">Ø§Ù„Ø§Ø³Ù… Ø§Ù„ÙƒØ§Ù…Ù„ *</label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => handleField('fullName', e.target.value)}
            placeholder="Ù…Ø«Ø§Ù„: Ù†ÙˆØ±Ù‡Ø§Ù† Ø£Ø­Ù…Ø¯ Ù…Ø­Ù…Ø¯"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
              errors.fullName ? 'border-[#C24141]' : 'border-[#C6DFEC]'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-[#A63A3A]">{errors.fullName}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">
              Ø±Ù‚Ù… Ø§Ù„Ù…ÙˆØ¨Ø§ÙŠÙ„ Ø§Ù„Ø£Ø³Ø§Ø³ÙŠ *
            </label>
            <input
              type="tel"
              dir="ltr"
              maxLength={11}
              value={form.phone}
              onChange={(e) => handleField('phone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
                errors.phone ? 'border-[#C24141]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.phone && <p className="mt-1 text-xs text-[#A63A3A]">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">
              Ø±Ù‚Ù… Ø§Ø­ØªÙŠØ§Ø·ÙŠ (Ø§Ø®ØªÙŠØ§Ø±ÙŠ)
            </label>
            <input
              type="tel"
              dir="ltr"
              maxLength={11}
              value={form.backupPhone}
              onChange={(e) => handleField('backupPhone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
                errors.backupPhone ? 'border-[#C24141]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.backupPhone && (
              <p className="mt-1 text-xs text-[#A63A3A]">{errors.backupPhone}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">Ø§Ù„Ù…Ø­Ø§ÙØ¸Ø© *</label>
            <select
              value={form.governorate}
              onChange={(e) => handleField('governorate', e.target.value)}
              className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
            >
              {settings.shippingZones.map((zone) => (
                <option key={zone.id} value={zone.name}>
                  {zone.name} ({qualifiesFreeShipping ? 'Ø´Ø­Ù† Ù…Ø¬Ø§Ù†ÙŠ' : `${zone.fee} Ø¬.Ù…`})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">
              Ø§Ù„Ù…Ø¯ÙŠÙ†Ø© / Ø§Ù„Ù…Ù†Ø·Ù‚Ø© *
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => handleField('city', e.target.value)}
              placeholder="Ù…Ø«Ø§Ù„: Ø§Ù„ØªØ¬Ù…Ø¹ Ø§Ù„Ø®Ø§Ù…Ø³ / Ø³Ù…ÙˆØ­Ø©"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
                errors.city ? 'border-[#C24141]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.city && <p className="mt-1 text-xs text-[#A63A3A]">{errors.city}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#111111] mb-1">Ø§Ù„Ø¹Ù†ÙˆØ§Ù† Ø§Ù„ØªÙØµÙŠÙ„ÙŠ *</label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => handleField('address', e.target.value)}
            placeholder="Ø§Ø³Ù… Ø§Ù„Ø´Ø§Ø±Ø¹ØŒ Ø±Ù‚Ù… Ø§Ù„Ø¹Ù…Ø§Ø±Ø©ØŒ Ø§Ù„Ø¯ÙˆØ±ØŒ Ø§Ù„Ø´Ù‚Ø© Ø£Ùˆ Ø£Ù‚Ø±Ø¨ Ø¹Ù„Ø§Ù…Ø© Ù…Ù…ÙŠØ²Ø©"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
              errors.address ? 'border-[#C24141]' : 'border-[#C6DFEC]'
            }`}
          />
          {errors.address && <p className="mt-1 text-xs text-[#A63A3A]">{errors.address}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#111111] mb-1">
            Ù…Ù„Ø§Ø­Ø¸Ø§Øª Ù„Ù„ØªÙˆØµÙŠÙ„ (Ø§Ø®ØªÙŠØ§Ø±ÙŠ)
          </label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => handleField('notes', e.target.value)}
            placeholder="Ù…Ø«Ø§Ù„: Ø§Ù„ØªÙˆØµÙŠÙ„ Ø¨Ø¹Ø¯ Ø§Ù„Ø³Ø§Ø¹Ø© 4 Ø¹ØµØ±Ø§Ù‹ Ø£Ùˆ ØªØºÙ„ÙŠÙ Ù‡Ø¯ÙŠØ©"
            className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
          />
        </div>
      </div>

      {/* Promo Code */}
      <div className="rounded-2xl bg-[#EEF7FB] border border-[#D4E6F0] p-4">
        <label className="text-xs font-bold text-[#111111] flex items-center gap-1.5 mb-2">
          <Tag className="w-3.5 h-3.5 text-[#008BB8]" />
          <span>Ù‡Ù„ Ù„Ø¯ÙŠÙƒÙ ÙƒÙˆØ¯ Ø®ØµÙ…ØŸ (Ø¬Ø±Ù‘Ø¨ÙŠ PIOVERA10)</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            dir="ltr"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
            placeholder="PIOVERA10"
            className="flex-1 rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2 text-sm uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
          />
          <Button type="button" variant="secondary" size="sm" onClick={handleApplyPromo}>
            ØªØ·Ø¨ÙŠÙ‚
          </Button>
        </div>
        {promoMessage.text && (
          <p
            className={`mt-2 text-xs font-semibold flex items-center gap-1.5 ${
              promoMessage.isError ? 'text-[#A63A3A]' : 'text-[#3B593B]'
            }`}
          >
            {promoMessage.isError ? (
              <AlertCircle className="w-3.5 h-3.5" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>{promoMessage.text}</span>
          </p>
        )}
      </div>

      {/* Manual Payment Box */}
      <div className="pt-2 border-t border-[#D8EAF3]">
        <PaymentMethodBox
          method={paymentMethod}
          onMethodChange={setPaymentMethod}
          senderIdentifier={senderIdentifier}
          onSenderChange={(v) => {
            setSenderIdentifier(v);
            if (errors.senderIdentifier) setErrors((p) => ({ ...p, senderIdentifier: '' }));
          }}
          receiptImage={receiptImage}
          receiptName={receiptName}
          onReceiptChange={(img, name) => {
            setReceiptImage(img);
            setReceiptName(name);
            if (errors.receiptImage) setErrors((p) => ({ ...p, receiptImage: '' }));
          }}
          errors={errors}
        />
      </div>

      {/* Order Summary Breakdown */}
      <div className="rounded-2xl bg-white border border-[#D4E6F0] p-4 space-y-2 text-sm">
        <div className="flex justify-between text-[#475569]">
          <span>Ø§Ù„Ù…Ø¬Ù…ÙˆØ¹ Ø§Ù„ÙØ±Ø¹ÙŠ</span>
          <span className="font-semibold">{formatCurrency(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[#3B593B]">
            <span>Ø®ØµÙ… Ø§Ù„ÙƒÙˆØ¨ÙˆÙ† ({appliedPromo?.code})</span>
            <span className="font-bold">- {formatCurrency(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-[#475569]">
          <span>Ù…ØµØ§Ø±ÙŠÙ Ø§Ù„Ø´Ø­Ù† ({form.governorate})</span>
          <span className={qualifiesFreeShipping ? 'font-bold text-[#3B593B]' : 'font-semibold'}>
            {qualifiesFreeShipping ? 'Ù…Ø¬Ø§Ù†ÙŠ ðŸŽ‰' : formatCurrency(shippingFee)}
          </span>
        </div>
        <div className="pt-2.5 mt-1 border-t border-[#E6F2F8] flex justify-between items-baseline">
          <span className="font-extrabold text-[#111111]">Ø§Ù„Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ù…Ø·Ù„ÙˆØ¨ ØªØ­ÙˆÙŠÙ„Ù‡</span>
          <span className="text-xl font-extrabold text-[#008BB8]">{formatCurrency(total)}</span>
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
        <ShieldCheck className="w-5 h-5 text-[#38C6F0]" />
        <span>{submitting ? 'Ø¬Ø§Ø±ÙŠ ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø·Ù„Ø¨...' : `ØªØ£ÙƒÙŠØ¯ Ø§Ù„Ø·Ù„Ø¨ ÙˆØ¥Ø±Ø³Ø§Ù„ Ø§Ù„Ø¥ÙŠØµØ§Ù„ (${formatCurrency(total)})`}</span>
      </Button>
    </form>
  );
}
