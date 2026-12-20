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
    governorate: settings.shippingZones[0]?.name || 'القاهرة',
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
      nextErrors.fullName = 'يرجى كتابة الاسم الثلاثي بشكل صحيح';
    }
    if (!isValidEgyptianPhone(form.phone)) {
      nextErrors.phone = 'أدخلي رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01)';
    }
    if (form.backupPhone.trim() && !isValidEgyptianPhone(form.backupPhone)) {
      nextErrors.backupPhone = 'رقم الهاتف الاحتياطي يجب أن يكون 11 رقم يبدأ بـ 01';
    }
    if (!form.governorate) {
      nextErrors.governorate = 'يرجى اختيار المحافظة';
    }
    if (form.city.trim().length < 2) {
      nextErrors.city = 'يرجى كتابة المدينة أو المنطقة';
    }
    if (form.address.trim().length < 8) {
      nextErrors.address = 'يرجى كتابة العنوان التفصيلي لتسهيل التوصيل';
    }
    if (senderIdentifier.trim().length < 4) {
      nextErrors.senderIdentifier =
        paymentMethod === 'instapay'
          ? 'يرجى كتابة حساب InstaPay أو الرقم المحوّل منه'
          : 'يرجى كتابة رقم محفظة فودافون كاش المحوّل منها';
    }
    if (!receiptImage) {
      nextErrors.receiptImage = 'إرفاق صورة إيصال التحويل مطلوب لتأكيد الطلب';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!items.length) return;
    if (!validate()) {
      addToast('يرجى مراجعة الحقول المطلوبة قبل إرسال الطلب', 'error');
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
      addToast(`تم استلام طلبك بنجاح! كود الطلب: ${created.orderCode}`);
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
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C6A5F] hover:text-[#2A1F1A]"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة لمراجعة السلة</span>
      </button>

      {/* Shipping Information */}
      <div className="space-y-3.5">
        <h4 className="text-sm font-extrabold text-[#2A1F1A] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#93703D]" />
          <span>بيانات التوصيل والشحن</span>
        </h4>

        <div>
          <label className="block text-xs font-bold text-[#2A1F1A] mb-1">الاسم الكامل *</label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => handleField('fullName', e.target.value)}
            placeholder="مثال: نورهان أحمد محمد"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40 ${
              errors.fullName ? 'border-[#C24141]' : 'border-[#DDD0BC]'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-[#A63A3A]">{errors.fullName}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#2A1F1A] mb-1">
              رقم الموبايل الأساسي *
            </label>
            <input
              type="tel"
              dir="ltr"
              maxLength={11}
              value={form.phone}
              onChange={(e) => handleField('phone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40 ${
                errors.phone ? 'border-[#C24141]' : 'border-[#DDD0BC]'
              }`}
            />
            {errors.phone && <p className="mt-1 text-xs text-[#A63A3A]">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2A1F1A] mb-1">
              رقم احتياطي (اختياري)
            </label>
            <input
              type="tel"
              dir="ltr"
              maxLength={11}
              value={form.backupPhone}
              onChange={(e) => handleField('backupPhone', e.target.value.replace(/[^\d]/g, ''))}
              placeholder="01xxxxxxxxx"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40 ${
                errors.backupPhone ? 'border-[#C24141]' : 'border-[#DDD0BC]'
              }`}
            />
            {errors.backupPhone && (
              <p className="mt-1 text-xs text-[#A63A3A]">{errors.backupPhone}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#2A1F1A] mb-1">المحافظة *</label>
            <select
              value={form.governorate}
              onChange={(e) => handleField('governorate', e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40"
            >
              {settings.shippingZones.map((zone) => (
                <option key={zone.id} value={zone.name}>
                  {zone.name} ({qualifiesFreeShipping ? 'شحن مجاني' : `${zone.fee} ج.م`})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2A1F1A] mb-1">
              المدينة / المنطقة *
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => handleField('city', e.target.value)}
              placeholder="مثال: التجمع الخامس / سموحة"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40 ${
                errors.city ? 'border-[#C24141]' : 'border-[#DDD0BC]'
              }`}
            />
            {errors.city && <p className="mt-1 text-xs text-[#A63A3A]">{errors.city}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#2A1F1A] mb-1">العنوان التفصيلي *</label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => handleField('address', e.target.value)}
            placeholder="اسم الشارع، رقم العمارة، الدور، الشقة أو أقرب علامة مميزة"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40 ${
              errors.address ? 'border-[#C24141]' : 'border-[#DDD0BC]'
            }`}
          />
          {errors.address && <p className="mt-1 text-xs text-[#A63A3A]">{errors.address}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#2A1F1A] mb-1">
            ملاحظات للتوصيل (اختياري)
          </label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => handleField('notes', e.target.value)}
            placeholder="مثال: التوصيل بعد الساعة 4 عصراً أو تغليف هدية"
            className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40"
          />
        </div>
      </div>

      {/* Promo Code */}
      <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DACB] p-4">
        <label className="text-xs font-bold text-[#2A1F1A] flex items-center gap-1.5 mb-2">
          <Tag className="w-3.5 h-3.5 text-[#93703D]" />
          <span>هل لديكِ كود خصم؟ (جرّبي PIOVERA10)</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            dir="ltr"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
            placeholder="PIOVERA10"
            className="flex-1 rounded-xl border border-[#DDD0BC] bg-white px-3.5 py-2 text-sm uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40"
          />
          <Button type="button" variant="secondary" size="sm" onClick={handleApplyPromo}>
            تطبيق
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
      <div className="pt-2 border-t border-[#EAE0D2]">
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
      <div className="rounded-2xl bg-white border border-[#E5DACB] p-4 space-y-2 text-sm">
        <div className="flex justify-between text-[#5E4D44]">
          <span>المجموع الفرعي</span>
          <span className="font-semibold">{formatCurrency(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[#3B593B]">
            <span>خصم الكوبون ({appliedPromo?.code})</span>
            <span className="font-bold">- {formatCurrency(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-[#5E4D44]">
          <span>مصاريف الشحن ({form.governorate})</span>
          <span className={qualifiesFreeShipping ? 'font-bold text-[#3B593B]' : 'font-semibold'}>
            {qualifiesFreeShipping ? 'مجاني 🎉' : formatCurrency(shippingFee)}
          </span>
        </div>
        <div className="pt-2.5 mt-1 border-t border-[#F0E8DC] flex justify-between items-baseline">
          <span className="font-extrabold text-[#2A1F1A]">الإجمالي المطلوب تحويله</span>
          <span className="text-xl font-extrabold text-[#93703D]">{formatCurrency(total)}</span>
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
        <ShieldCheck className="w-5 h-5 text-[#D4B483]" />
        <span>{submitting ? 'جاري تسجيل الطلب...' : `تأكيد الطلب وإرسال الإيصال (${formatCurrency(total)})`}</span>
      </Button>
    </form>
  );
}
