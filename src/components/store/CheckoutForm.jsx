import { useEffect, useMemo, useState } from 'react';
import {
  Tag,
  CheckCircle2,
  AlertCircle,
  Truck,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import Button from '../common/Button';
import PaymentMethodBox from './PaymentMethodBox';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatCurrency, isValidEgyptianPhone } from '../../utils/formatters';

export default function CheckoutForm({ onBackToCart, onOrderSuccess }) {
  const { settings, validateCoupon, createOrder, addToast } = useStore();
  const { items, subtotal, clearCart, activeCouponCode, applyGiftCoupon } = useCart();
  const { lang, isRtl, dict, localizeGovernorate } = useLanguage();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    backupPhone: '',
    governorate: settings.shippingZones[0]?.name || 'القاهرة',
    city: '',
    address: '',
    notes: '',
  });

  const [promoInput, setPromoInput] = useState(() => activeCouponCode || '');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [promoMessage, setPromoMessage] = useState({ text: '', isError: false });

  useEffect(() => {
    const codeToCheck = appliedPromo?.code || activeCouponCode;
    if (!codeToCheck || subtotal <= 0) {
      setDiscount(0);
      return;
    }

    let cancelled = false;
    if (activeCouponCode && !appliedPromo) {
      setPromoInput(activeCouponCode);
    }

    Promise.resolve(validateCoupon(codeToCheck, subtotal)).then((res) => {
      if (cancelled) return;
      if (res?.valid) {
        setAppliedPromo(res.coupon);
        setDiscount(Number(res.discount) || 0);
        setPromoMessage({ text: res.message, isError: false });
      } else {
        setDiscount(0);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeCouponCode, appliedPromo?.code, subtotal, validateCoupon]);

  const [paymentMethod, setPaymentMethod] = useState('instapay');
  const [senderIdentifier, setSenderIdentifier] = useState('');
  const [receiptImage, setReceiptImage] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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

  const handleApplyPromo = async () => {
    const res = await validateCoupon(promoInput, subtotal);
    if (!res?.valid) {
      setAppliedPromo(null);
      setDiscount(0);
      setPromoMessage({ text: res?.message || dict.checkout.invalidCoupon, isError: true });
      return;
    }
    setAppliedPromo(res.coupon);
    setDiscount(Number(res.discount) || 0);
    applyGiftCoupon(res.coupon.code);
    setPromoMessage({ text: res.message, isError: false });
    addToast(res.message);
  };

  const validate = () => {
    const nextErrors = {};
    if (form.fullName.trim().length < 3) {
      nextErrors.fullName = dict.checkout.errors.fullName;
    }
    if (!isValidEgyptianPhone(form.phone)) {
      nextErrors.phone = dict.checkout.errors.phone;
    }
    if (form.backupPhone.trim() && !isValidEgyptianPhone(form.backupPhone)) {
      nextErrors.backupPhone = dict.checkout.errors.backupPhone;
    }
    if (!form.governorate) {
      nextErrors.governorate = dict.checkout.errors.governorate;
    }
    if (form.city.trim().length < 2) {
      nextErrors.city = dict.checkout.errors.city;
    }
    if (form.address.trim().length < 8) {
      nextErrors.address = dict.checkout.errors.address;
    }
    if (senderIdentifier.trim().length < 4) {
      nextErrors.senderIdentifier =
        paymentMethod === 'instapay'
          ? dict.checkout.errors.senderInstapay
          : dict.checkout.errors.senderVodafone;
    }
    if (!receiptImage) {
      nextErrors.receiptImage = dict.checkout.errors.receiptImage;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!items.length) return;
    if (!validate()) {
      addToast(dict.checkout.reviewFieldsToast, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder({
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
      addToast(dict.checkout.orderSuccessToast(created.orderCode));
      onOrderSuccess(created);
    } catch (err) {
      addToast(err?.message || dict.checkout.orderFailedToast, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const phoneAlignClass = isRtl ? 'text-right' : 'text-left';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-4 text-start">
      <button
        type="button"
        onClick={onBackToCart}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#111111]"
      >
        <BackArrow className="w-4 h-4" />
        <span>{dict.checkout.backToCart}</span>
      </button>

      {/* Shipping Information */}
      <div className="space-y-3.5">
        <h4 className="text-sm font-extrabold text-[#111111] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#008BB8]" />
          <span>{dict.checkout.shippingHeading}</span>
        </h4>

        <div>
          <label className="block text-xs font-bold text-[#111111] mb-1">
            {dict.checkout.fullNameLabel}
          </label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => handleField('fullName', e.target.value)}
            placeholder={dict.checkout.fullNamePlaceholder}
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
              {dict.checkout.phoneLabel}
            </label>
            <input
              type="tel"
              dir="ltr"
              maxLength={11}
              value={form.phone}
              onChange={(e) => handleField('phone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm ${phoneAlignClass} focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
                errors.phone ? 'border-[#C24141]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.phone && <p className="mt-1 text-xs text-[#A63A3A]">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">
              {dict.checkout.backupPhoneLabel}
            </label>
            <input
              type="tel"
              dir="ltr"
              maxLength={11}
              value={form.backupPhone}
              onChange={(e) => handleField('backupPhone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm ${phoneAlignClass} focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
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
            <label className="block text-xs font-bold text-[#111111] mb-1">
              {dict.checkout.governorateLabel}
            </label>
            <select
              value={form.governorate}
              onChange={(e) => handleField('governorate', e.target.value)}
              className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
            >
              {settings.shippingZones.map((zone) => (
                <option key={zone.id} value={zone.name}>
                  {localizeGovernorate(zone.name)} (
                  {qualifiesFreeShipping
                    ? dict.checkout.freeShippingOption
                    : formatCurrency(zone.fee, lang)}
                  )
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">
              {dict.checkout.cityLabel}
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => handleField('city', e.target.value)}
              placeholder={dict.checkout.cityPlaceholder}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
                errors.city ? 'border-[#C24141]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.city && <p className="mt-1 text-xs text-[#A63A3A]">{errors.city}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#111111] mb-1">
            {dict.checkout.addressLabel}
          </label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => handleField('address', e.target.value)}
            placeholder={dict.checkout.addressPlaceholder}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
              errors.address ? 'border-[#C24141]' : 'border-[#C6DFEC]'
            }`}
          />
          {errors.address && <p className="mt-1 text-xs text-[#A63A3A]">{errors.address}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#111111] mb-1">
            {dict.checkout.notesLabel}
          </label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => handleField('notes', e.target.value)}
            placeholder={dict.checkout.notesPlaceholder}
            className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
          />
        </div>
      </div>

      {/* Promo Code */}
      <div className="rounded-2xl bg-[#EEF7FB] border border-[#D4E6F0] p-4">
        <label className="text-xs font-bold text-[#111111] flex items-center gap-1.5 mb-2">
          <Tag className="w-3.5 h-3.5 text-[#008BB8]" />
          <span>{dict.checkout.promoLabel}</span>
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
            {dict.checkout.applyBtn}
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
          <span>{dict.checkout.subtotal}</span>
          <span className="font-semibold">{formatCurrency(subtotal, lang)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[#3B593B]">
            <span>
              {dict.checkout.couponDiscount} ({appliedPromo?.code})
            </span>
            <span className="font-bold">- {formatCurrency(discount, lang)}</span>
          </div>
        )}
        <div className="flex justify-between text-[#475569]">
          <span>
            {dict.checkout.shippingFees} ({localizeGovernorate(form.governorate)})
          </span>
          <span className={qualifiesFreeShipping ? 'font-bold text-[#3B593B]' : 'font-semibold'}>
            {qualifiesFreeShipping ? dict.checkout.freeEmoji : formatCurrency(shippingFee, lang)}
          </span>
        </div>
        <div className="pt-2.5 mt-1 border-t border-[#E6F2F8] flex justify-between items-baseline">
          <span className="font-extrabold text-[#111111]">{dict.checkout.totalToTransfer}</span>
          <span className="text-xl font-extrabold text-[#008BB8]">
            {formatCurrency(total, lang)}
          </span>
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
        <ShieldCheck className="w-5 h-5 text-[#38C6F0]" />
        <span>
          {submitting
            ? dict.checkout.submitting
            : `${dict.checkout.submitOrder} (${formatCurrency(total, lang)})`}
        </span>
      </Button>
    </form>
  );
}
