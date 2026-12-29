import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Tag,
  CheckCircle2,
  AlertCircle,
  Truck,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  RotateCcw,
  ReceiptText,
  Star,
  MessageSquareHeart,
} from 'lucide-react';
import Button from '../common/Button';
import PaymentMethodBox from './PaymentMethodBox';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatCurrency, isValidEgyptianPhone } from '../../utils/formatters';

const ERROR_FIELD_ORDER = [
  'fullName',
  'phone',
  'backupPhone',
  'governorate',
  'city',
  'address',
  'senderIdentifier',
  'receiptImage',
];

export default function CheckoutForm({ onBackToCart, onOrderSuccess }) {
  const { settings, validateCoupon, createOrder, addToast } = useStore();
  const {
    items,
    itemCount,
    subtotal,
    clearCart,
    activeCouponCode,
    applyGiftCoupon,
    checkoutDraft,
    checkoutReceipt,
    updateCheckoutDraft,
    setCheckoutReceipt,
    clearCheckoutDraft,
    hasCheckoutDraft,
  } = useCart();
  const { lang, isRtl, dict, localizeGovernorate } = useLanguage();

  const fieldRefs = useRef({});
  const defaultGovernorate = settings.shippingZones[0]?.name || 'القاهرة';
  const selectedGovernorate = checkoutDraft.governorate || defaultGovernorate;

  const promoInput = checkoutDraft.promoInput;
  const paymentMethod = checkoutDraft.paymentMethod || 'instapay';
  const senderIdentifier = checkoutDraft.senderIdentifier || '';
  const receiptImage = checkoutReceipt.receiptImage || '';
  const receiptName = checkoutReceipt.receiptName || '';
  const reviewComment = checkoutDraft.reviewComment || '';
  const reviewRating = checkoutDraft.reviewRating || 5;

  const [appliedPromo, setAppliedPromo] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [promoMessage, setPromoMessage] = useState({ text: '', isError: false });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const codeToCheck = appliedPromo?.code || activeCouponCode;
    if (!codeToCheck || subtotal <= 0) {
      setDiscount(0);
      return;
    }

    let cancelled = false;
    if (activeCouponCode && !appliedPromo) {
      updateCheckoutDraft((prev) =>
        prev.promoInput ? prev : { ...prev, promoInput: activeCouponCode }
      );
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
  }, [activeCouponCode, appliedPromo?.code, subtotal, updateCheckoutDraft, validateCoupon]);

  const qualifiesFreeShipping =
    settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold;

  const baseShippingFee = useMemo(() => {
    const zone = settings.shippingZones.find((z) => z.name === selectedGovernorate);
    return zone ? zone.fee : 70;
  }, [settings.shippingZones, selectedGovernorate]);

  const shippingFee = qualifiesFreeShipping ? 0 : baseShippingFee;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const handleField = (field, value) => {
    updateCheckoutDraft({ [field]: value });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleClearDraft = () => {
    clearCheckoutDraft();
    setErrors({});
    setAppliedPromo(null);
    setDiscount(0);
    setPromoMessage({ text: '', isError: false });
    addToast(dict.checkout.draftClearedToast);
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
    updateCheckoutDraft({ promoInput: res.coupon.code });
    setPromoMessage({ text: res.message, isError: false });
    addToast(res.message);
  };

  const validate = () => {
    const nextErrors = {};
    if (checkoutDraft.fullName.trim().length < 3) {
      nextErrors.fullName = dict.checkout.errors.fullName;
    }
    if (!isValidEgyptianPhone(checkoutDraft.phone)) {
      nextErrors.phone = dict.checkout.errors.phone;
    }
    if (checkoutDraft.backupPhone.trim() && !isValidEgyptianPhone(checkoutDraft.backupPhone)) {
      nextErrors.backupPhone = dict.checkout.errors.backupPhone;
    }
    if (!selectedGovernorate) {
      nextErrors.governorate = dict.checkout.errors.governorate;
    }
    if (checkoutDraft.city.trim().length < 2) {
      nextErrors.city = dict.checkout.errors.city;
    }
    if (checkoutDraft.address.trim().length < 8) {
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

    const firstInvalid = ERROR_FIELD_ORDER.find((key) => nextErrors[key]);
    if (firstInvalid) {
      const targetEl = fieldRefs.current[firstInvalid];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof targetEl.focus === 'function') {
          setTimeout(() => targetEl.focus({ preventScroll: true }), 260);
        }
      }
    }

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
          fullName: checkoutDraft.fullName.trim(),
          phone: checkoutDraft.phone.trim(),
          backupPhone: checkoutDraft.backupPhone.trim(),
          governorate: selectedGovernorate,
          city: checkoutDraft.city.trim(),
          address: checkoutDraft.address.trim(),
          notes: checkoutDraft.notes.trim(),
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
        ...(reviewComment.trim().length >= 2
          ? {
              review: {
                text: reviewComment.trim(),
                rating: reviewRating,
              },
            }
          : {}),
      });
      clearCheckoutDraft();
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

  const inputBaseClass =
    'w-full min-h-[46px] sm:min-h-[42px] rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3]';

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-4 text-start"
      noValidate
    >
      {/* Top Action Strip: Back to Cart + Auto-Save Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToCart}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DCEBF2] hover:border-[#00B2E3]/60 px-3 py-2 text-xs font-bold text-[#475569] hover:text-[#111111] active:scale-95 transition-all"
        >
          <BackArrow className="w-3.5 h-3.5 shrink-0" />
          <span>{dict.checkout.backToCart}</span>
        </button>

        {hasCheckoutDraft && (
          <div className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7FC] border border-[#B6E6F6] px-2.5 py-1 text-[11px] font-bold text-[#007CA3]">
              <CheckCircle2 className="w-3 h-3 shrink-0 text-[#008BB8]" />
              <span>{dict.checkout.draftSavedBadge}</span>
            </span>
            <button
              type="button"
              onClick={handleClearDraft}
              aria-label={dict.checkout.clearDraftAria}
              className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DCEBF2] hover:border-[#C24141]/50 hover:text-[#A63A3A] px-2.5 py-1 text-[11px] font-bold text-[#64748B] active:scale-95 transition-all"
            >
              <RotateCcw className="w-3 h-3 shrink-0" />
              <span>{dict.checkout.clearDraftBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* Step 1: Shipping Information Card */}
      <div className="rounded-2xl bg-white border border-[#DCEBF2] p-3.5 sm:p-4.5 shadow-[0_2px_12px_-8px_rgba(11,22,34,0.12)] space-y-3.5">
        <div className="flex items-center gap-2 pb-2.5 border-b border-[#EEF7FB]">
          <span className="w-6 h-6 rounded-lg bg-[#E6F7FC] text-[#008BB8] text-xs font-extrabold flex items-center justify-center shrink-0">
            1
          </span>
          <Truck className="w-4 h-4 text-[#008BB8] shrink-0" />
          <h4 className="text-sm font-extrabold text-[#111111]">
            {dict.checkout.shippingHeading}
          </h4>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
            {dict.checkout.fullNameLabel}
          </label>
          <input
            ref={(el) => {
              fieldRefs.current.fullName = el;
            }}
            type="text"
            autoComplete="name"
            value={checkoutDraft.fullName}
            onChange={(e) => handleField('fullName', e.target.value)}
            placeholder={dict.checkout.fullNamePlaceholder}
            className={`${inputBaseClass} ${
              errors.fullName ? 'border-[#C24141] bg-[#FFF9F9]' : 'border-[#C6DFEC]'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3">
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
              {dict.checkout.phoneLabel}
            </label>
            <input
              ref={(el) => {
                fieldRefs.current.phone = el;
              }}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              dir="ltr"
              maxLength={11}
              value={checkoutDraft.phone}
              onChange={(e) => handleField('phone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`${inputBaseClass} ${phoneAlignClass} ${
                errors.phone ? 'border-[#C24141] bg-[#FFF9F9]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.phone && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.phone}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
              {dict.checkout.backupPhoneLabel}
            </label>
            <input
              ref={(el) => {
                fieldRefs.current.backupPhone = el;
              }}
              type="tel"
              inputMode="tel"
              dir="ltr"
              maxLength={11}
              value={checkoutDraft.backupPhone}
              onChange={(e) => handleField('backupPhone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`${inputBaseClass} ${phoneAlignClass} ${
                errors.backupPhone ? 'border-[#C24141] bg-[#FFF9F9]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.backupPhone && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.backupPhone}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3">
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
              {dict.checkout.governorateLabel}
            </label>
            <div className="relative">
              <select
                ref={(el) => {
                  fieldRefs.current.governorate = el;
                }}
                value={selectedGovernorate}
                onChange={(e) => handleField('governorate', e.target.value)}
                className={`${inputBaseClass} appearance-none pe-9 border-[#C6DFEC]`}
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
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 end-3 w-4 h-4 text-[#64748B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
              {dict.checkout.cityLabel}
            </label>
            <input
              ref={(el) => {
                fieldRefs.current.city = el;
              }}
              type="text"
              autoComplete="address-level2"
              value={checkoutDraft.city}
              onChange={(e) => handleField('city', e.target.value)}
              placeholder={dict.checkout.cityPlaceholder}
              className={`${inputBaseClass} ${
                errors.city ? 'border-[#C24141] bg-[#FFF9F9]' : 'border-[#C6DFEC]'
              }`}
            />
            {errors.city && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.city}</span>
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
            {dict.checkout.addressLabel}
          </label>
          <textarea
            ref={(el) => {
              fieldRefs.current.address = el;
            }}
            rows={2}
            autoComplete="street-address"
            value={checkoutDraft.address}
            onChange={(e) => handleField('address', e.target.value)}
            placeholder={dict.checkout.addressPlaceholder}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3] resize-none ${
              errors.address ? 'border-[#C24141] bg-[#FFF9F9]' : 'border-[#C6DFEC]'
            }`}
          />
          {errors.address && (
            <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.address}</span>
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
            {dict.checkout.notesLabel}
          </label>
          <input
            type="text"
            value={checkoutDraft.notes}
            onChange={(e) => handleField('notes', e.target.value)}
            placeholder={dict.checkout.notesPlaceholder}
            className={`${inputBaseClass} border-[#C6DFEC]`}
          />
        </div>
      </div>

      {/* Promo Code Card */}
      <div className="rounded-2xl bg-[#EEF7FB] border border-[#D4E6F0] p-3.5 sm:p-4">
        <label className="text-xs font-bold text-[#111111] flex items-center gap-1.5 mb-2">
          <Tag className="w-3.5 h-3.5 text-[#008BB8] shrink-0" />
          <span>{dict.checkout.promoLabel}</span>
        </label>
        <div className="flex items-stretch gap-2">
          <input
            type="text"
            dir="ltr"
            value={promoInput}
            onChange={(e) => handleField('promoInput', e.target.value.toUpperCase())}
            placeholder="PIOVERA10"
            className="min-w-0 flex-1 min-h-[44px] sm:min-h-[40px] rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2 text-base sm:text-sm uppercase tracking-wider text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3]"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleApplyPromo}
            className="shrink-0 px-4"
          >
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
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{promoMessage.text}</span>
          </p>
        )}
      </div>

      {/* Step 2: Manual Payment Card */}
      <div className="rounded-2xl bg-white border border-[#DCEBF2] p-3.5 sm:p-4.5 shadow-[0_2px_12px_-8px_rgba(11,22,34,0.12)]">
        <PaymentMethodBox
          stepNumber={2}
          method={paymentMethod}
          onMethodChange={(nextMethod) => {
            updateCheckoutDraft({ paymentMethod: nextMethod });
            if (errors.senderIdentifier) {
              setErrors((p) => ({ ...p, senderIdentifier: '' }));
            }
          }}
          senderIdentifier={senderIdentifier}
          onSenderChange={(v) => {
            updateCheckoutDraft({ senderIdentifier: v });
            if (errors.senderIdentifier) setErrors((p) => ({ ...p, senderIdentifier: '' }));
          }}
          receiptImage={receiptImage}
          receiptName={receiptName}
          onReceiptChange={(img, name) => {
            setCheckoutReceipt(img, name);
            if (errors.receiptImage) setErrors((p) => ({ ...p, receiptImage: '' }));
          }}
          senderInputRef={(el) => {
            fieldRefs.current.senderIdentifier = el;
          }}
          receiptSectionRef={(el) => {
            fieldRefs.current.receiptImage = el;
          }}
          errors={errors}
        />
      </div>

      {/* Optional Customer Review Card (Published to Customer Reviews after payment) */}
      <div className="rounded-2xl bg-white border border-[#DCEBF2] p-3.5 sm:p-4.5 shadow-[0_2px_12px_-8px_rgba(11,22,34,0.12)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EEF7FB]">
          <div className="flex items-center gap-2">
            <MessageSquareHeart className="w-4 h-4 text-[#008BB8] shrink-0" />
            <h4 className="text-sm font-extrabold text-[#111111]">
              {dict.checkout.reviewHeading}
            </h4>
          </div>
          <div className="flex items-center gap-0.5" role="group" aria-label={dict.reviews.ratingLabel}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => handleField('reviewRating', star)}
                aria-label={`${star} / 5`}
                className="p-0.5 transition-transform active:scale-90"
              >
                <Star
                  className={`w-4 h-4 ${
                    star <= reviewRating
                      ? 'text-[#00B2E3] fill-[#00B2E3]'
                      : 'text-[#CBD5E1]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11.5px] text-[#64748B] leading-relaxed">
          {dict.checkout.reviewHint}
        </p>

        <textarea
          rows={2}
          maxLength={1000}
          value={reviewComment}
          onChange={(e) => handleField('reviewComment', e.target.value)}
          placeholder={dict.checkout.reviewPlaceholder}
          className="w-full rounded-xl border border-[#C6DFEC] bg-[#FBFDFF] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3] resize-none"
        />
      </div>

      {/* Step 3: Order Summary Breakdown */}
      <div className="rounded-2xl bg-white border border-[#DCEBF2] p-3.5 sm:p-4.5 shadow-[0_2px_12px_-8px_rgba(11,22,34,0.12)] space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EEF7FB]">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#E6F7FC] text-[#008BB8] text-xs font-extrabold flex items-center justify-center shrink-0">
              3
            </span>
            <ReceiptText className="w-4 h-4 text-[#008BB8] shrink-0" />
            <h4 className="text-sm font-extrabold text-[#111111]">
              {dict.checkout.orderSummaryHeading}
            </h4>
          </div>
          <span className="rounded-full bg-[#F6FAFD] border border-[#DCEBF2] px-2.5 py-0.5 text-[11px] font-bold text-[#475569]">
            {dict.checkout.itemsCountLabel(itemCount)}
          </span>
        </div>

        <div className="flex justify-between gap-2 text-xs sm:text-sm text-[#475569]">
          <span>{dict.checkout.subtotal}</span>
          <span className="font-semibold text-[#0F172A] shrink-0">
            {formatCurrency(subtotal, lang)}
          </span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between gap-2 text-xs sm:text-sm text-[#3B593B]">
            <span className="truncate">
              {dict.checkout.couponDiscount} ({appliedPromo?.code})
            </span>
            <span className="font-bold shrink-0">- {formatCurrency(discount, lang)}</span>
          </div>
        )}
        <div className="flex justify-between gap-2 text-xs sm:text-sm text-[#475569]">
          <span className="truncate">
            {dict.checkout.shippingFees} ({localizeGovernorate(selectedGovernorate)})
          </span>
          <span
            className={`shrink-0 ${
              qualifiesFreeShipping ? 'font-bold text-[#3B593B]' : 'font-semibold text-[#0F172A]'
            }`}
          >
            {qualifiesFreeShipping ? dict.checkout.freeEmoji : formatCurrency(shippingFee, lang)}
          </span>
        </div>
        <div className="mt-1 rounded-xl bg-[#EEF7FB] border border-[#CBE8F5] px-3 py-2.5 flex justify-between items-center gap-2">
          <span className="text-xs sm:text-sm font-extrabold text-[#111111]">
            {dict.checkout.totalToTransfer}
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-[#008BB8] shrink-0">
            {formatCurrency(total, lang)}
          </span>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={submitting}
        className="w-full min-h-[52px] text-sm sm:text-base shadow-lg"
      >
        <ShieldCheck className="w-5 h-5 text-[#38C6F0] shrink-0" />
        <span className="truncate">
          {submitting
            ? dict.checkout.submitting
            : `${dict.checkout.submitOrder} (${formatCurrency(total, lang)})`}
        </span>
      </Button>
    </form>
  );
}
