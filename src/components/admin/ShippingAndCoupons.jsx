import { useEffect, useState } from 'react';
import { Truck, Tag, Save, Plus, Trash2, Power, Gift, Clock } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { normalizeGiftBoxSettings } from '../../services/settingsService';
import { formatCurrency } from '../../utils/formatters';

function splitDuration(totalMinutes) {
  const mins = Math.max(1, Number(totalMinutes) || 20);
  if (mins >= 60 && mins % 60 === 0) {
    return { value: String(mins / 60), unit: 'hours' };
  }
  return { value: String(mins), unit: 'minutes' };
}

function toMinutes(value, unit) {
  const num = Math.max(1, Number(value) || 1);
  return unit === 'hours' ? Math.min(10080, Math.round(num * 60)) : Math.min(10080, Math.round(num));
}

function formatDurationAr(totalMinutes) {
  const mins = Math.max(1, Number(totalMinutes) || 1);
  if (mins >= 60 && mins % 60 === 0) {
    const hrs = mins / 60;
    return hrs === 1 ? 'ساعة واحدة' : hrs === 2 ? 'ساعتين' : `${hrs} ساعات`;
  }
  return mins === 1 ? 'دقيقة واحدة' : `${mins} دقيقة`;
}

export default function ShippingAndCoupons() {
  const {
    settings,
    coupons,
    updateShippingSettings,
    updateGiftBoxSettings,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    addToast,
  } = useStore();

  const [zones, setZones] = useState(() => settings.shippingZones.map((z) => ({ ...z })));
  const [freeThreshold, setFreeThreshold] = useState(String(settings.freeShippingThreshold));

  // Gift Box state
  const initGift = normalizeGiftBoxSettings(settings.giftBox);
  const initOffer = splitDuration(initGift.offerDurationMinutes);
  const initValidity = splitDuration(initGift.couponValidityMinutes);

  const [giftEnabled, setGiftEnabled] = useState(initGift.enabled);
  const [giftMode, setGiftMode] = useState(initGift.mode);
  const [giftMinPercent, setGiftMinPercent] = useState(String(initGift.minPercent));
  const [giftMaxPercent, setGiftMaxPercent] = useState(String(initGift.maxPercent));
  const [giftFixedPercent, setGiftFixedPercent] = useState(String(initGift.fixedPercent));
  const [offerVal, setOfferVal] = useState(initOffer.value);
  const [offerUnit, setOfferUnit] = useState(initOffer.unit);
  const [validityVal, setValidityVal] = useState(initValidity.value);
  const [validityUnit, setValidityUnit] = useState(initValidity.unit);
  const [giftMinOrder, setGiftMinOrder] = useState(String(initGift.minOrder));
  const [savingGift, setSavingGift] = useState(false);

  useEffect(() => {
    setZones(settings.shippingZones.map((z) => ({ ...z })));
    setFreeThreshold(String(settings.freeShippingThreshold));
  }, [settings.shippingZones, settings.freeShippingThreshold]);

  useEffect(() => {
    const gb = normalizeGiftBoxSettings(settings.giftBox);
    const o = splitDuration(gb.offerDurationMinutes);
    const v = splitDuration(gb.couponValidityMinutes);
    setGiftEnabled(gb.enabled);
    setGiftMode(gb.mode);
    setGiftMinPercent(String(gb.minPercent));
    setGiftMaxPercent(String(gb.maxPercent));
    setGiftFixedPercent(String(gb.fixedPercent));
    setOfferVal(o.value);
    setOfferUnit(o.unit);
    setValidityVal(v.value);
    setValidityUnit(v.unit);
    setGiftMinOrder(String(gb.minOrder));
  }, [settings.giftBox]);

  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: '10',
    minOrder: '300',
    expiresAt: '2027-12-31',
    description: '',
  });

  const handleSaveGiftBox = async (e) => {
    e.preventDefault();
    const minP = Math.round(Number(giftMinPercent) || 0);
    const maxP = Math.round(Number(giftMaxPercent) || 0);
    const fixedP = Math.round(Number(giftFixedPercent) || 0);

    if (giftMode === 'range') {
      if (minP < 1 || maxP > 90 || maxP < minP) {
        addToast('تأكد أن أقل خصم بين 1% و 90% وأعلى خصم أكبر من أو يساوي أقل خصم', 'error');
        return;
      }
    } else if (fixedP < 1 || fixedP > 90) {
      addToast('نسبة الخصم الثابت يجب أن تكون بين 1% و 90%', 'error');
      return;
    }

    const offerMinutes = toMinutes(offerVal, offerUnit);
    const validityMinutes = toMinutes(validityVal, validityUnit);

    setSavingGift(true);
    try {
      await updateGiftBoxSettings({
        enabled: giftEnabled,
        mode: giftMode,
        minPercent: Math.max(1, Math.min(90, minP || 10)),
        maxPercent: Math.max(Math.max(1, minP || 10), Math.min(90, maxP || 25)),
        fixedPercent: Math.max(1, Math.min(90, fixedP || 15)),
        offerDurationMinutes: offerMinutes,
        couponValidityMinutes: validityMinutes,
        minOrder: Math.max(0, Number(giftMinOrder) || 0),
      });
      addToast('تم حفظ إعدادات صندوق الهدايا وانعكست في المتجر فوراً');
    } catch (err) {
      addToast(err?.message || 'تعذر حفظ إعدادات صندوق الهدايا', 'error');
    } finally {
      setSavingGift(false);
    }
  };

  const handleZoneFee = (id, fee) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, fee } : z)));
  };

  const handleSaveShipping = async (e) => {
    e.preventDefault();
    try {
      await updateShippingSettings(zones, Number(freeThreshold) || 0);
      addToast('تم حفظ أسعار الشحن والحد الأدنى للشحن المجاني');
    } catch (err) {
      addToast(err?.message || 'تعذر حفظ إعدادات الشحن', 'error');
    }
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    if (!couponForm.code.trim() || !Number(couponForm.value)) {
      addToast('أدخل كود الخصم وقيمته', 'error');
      return;
    }
    try {
      await createCoupon({
        ...couponForm,
        value: Number(couponForm.value),
        minOrder: Number(couponForm.minOrder) || 0,
      });
      setCouponForm({
        code: '',
        type: 'percent',
        value: '10',
        minOrder: '300',
        expiresAt: '2027-12-31',
        description: '',
      });
      addToast('تم إنشاء كود الخصم بنجاح');
    } catch (err) {
      addToast(err.message || 'تعذر إنشاء الكود', 'error');
    }
  };

  const previewOfferMin = toMinutes(offerVal, offerUnit);
  const previewValidMin = toMinutes(validityVal, validityUnit);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Gift Box Control Panel */}
      <form
        onSubmit={handleSaveGiftBox}
        className="rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6F4FA]">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E6F7FC] text-[#008BB8] flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622]">
                  صندوق الهدايا
                </h2>
                <Badge tone={giftEnabled ? 'success' : 'neutral'}>
                  {giftEnabled ? 'مفعّل' : 'موقوف'}
                </Badge>
              </div>
              <p className="text-xs text-[#64748B]">
                التحكم في نسبة الخصم ووقت الصندوق في المتجر
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGiftEnabled((v) => !v)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold border transition-colors ${
                giftEnabled
                  ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#166534]'
                  : 'bg-[#F4FAFD] border-[#DCEBF2] text-[#64748B]'
              }`}
            >
              {giftEnabled ? 'إيقاف الصندوق' : 'تفعيل الصندوق'}
            </button>

            <Button
              type="submit"
              variant="gold"
              size="sm"
              disabled={savingGift}
              className="min-h-[40px] flex-1 sm:flex-initial bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
            >
              <Save className="w-4 h-4" />
              <span>{savingGift ? 'جاري الحفظ...' : 'حفظ'}</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Discount Mode & Values */}
          <div className="lg:col-span-6 rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-4 space-y-3.5">
            <span className="block text-xs font-extrabold text-[#0B1622]">نسبة الخصم</span>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGiftMode('range')}
                className={`rounded-xl py-2.5 px-3 text-xs font-extrabold border transition-all ${
                  giftMode === 'range'
                    ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white border-[#00B2E3]'
                    : 'bg-white text-[#475569] border-[#DCEBF2]'
                }`}
              >
                من – إلى (عشوائي)
              </button>
              <button
                type="button"
                onClick={() => setGiftMode('fixed')}
                className={`rounded-xl py-2.5 px-3 text-xs font-extrabold border transition-all ${
                  giftMode === 'fixed'
                    ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white border-[#00B2E3]'
                    : 'bg-white text-[#475569] border-[#DCEBF2]'
                }`}
              >
                نسبة ثابتة
              </button>
            </div>

            {giftMode === 'range' ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                    أقل خصم (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={giftMinPercent}
                    onChange={(e) => setGiftMinPercent(e.target.value)}
                    className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm font-extrabold text-[#0B1622]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                    أعلى خصم (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={giftMaxPercent}
                    onChange={(e) => setGiftMaxPercent(e.target.value)}
                    className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm font-extrabold text-[#0B1622]"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  نسبة الخصم الثابتة (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={giftFixedPercent}
                  onChange={(e) => setGiftFixedPercent(e.target.value)}
                  className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm font-extrabold text-[#0B1622]"
                />
              </div>
            )}
          </div>

          {/* Time & Conditions Control */}
          <div className="lg:col-span-6 rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-4 space-y-3.5">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B1622]">
              <Clock className="w-3.5 h-3.5 text-[#00B2E3]" />
              <span>التحكم في الوقت</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  وقت عدّاد العرض
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min="1"
                    max={offerUnit === 'hours' ? 168 : 10080}
                    value={offerVal}
                    onChange={(e) => setOfferVal(e.target.value)}
                    className="flex-1 min-w-0 rounded-xl border border-[#CBE8F5] bg-white px-3 py-2 text-sm font-extrabold text-[#0B1622]"
                  />
                  <select
                    value={offerUnit}
                    onChange={(e) => setOfferUnit(e.target.value)}
                    className="rounded-xl border border-[#CBE8F5] bg-white px-2.5 py-2 text-xs font-bold text-[#0B1622]"
                  >
                    <option value="minutes">دقيقة</option>
                    <option value="hours">ساعة</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  صلاحية الكود بعد الفتح
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min="1"
                    max={validityUnit === 'hours' ? 168 : 10080}
                    value={validityVal}
                    onChange={(e) => setValidityVal(e.target.value)}
                    className="flex-1 min-w-0 rounded-xl border border-[#CBE8F5] bg-white px-3 py-2 text-sm font-extrabold text-[#0B1622]"
                  />
                  <select
                    value={validityUnit}
                    onChange={(e) => setValidityUnit(e.target.value)}
                    className="rounded-xl border border-[#CBE8F5] bg-white px-2.5 py-2 text-xs font-bold text-[#0B1622]"
                  >
                    <option value="minutes">دقيقة</option>
                    <option value="hours">ساعة</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                الحد الأدنى للطلب (ج.م — 0 بدون حد أدنى)
              </label>
              <input
                type="number"
                min="0"
                value={giftMinOrder}
                onChange={(e) => setGiftMinOrder(e.target.value)}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2 text-sm font-bold text-[#0B1622]"
              />
            </div>
          </div>
        </div>

        {/* Concise Live Preview Strip */}
        <div className="rounded-xl bg-[#E6F7FC] border border-[#B6E6F6] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#007CA3]">
          <span>
            الخصم:{' '}
            <strong>
              {giftMode === 'fixed'
                ? `${giftFixedPercent || 0}% ثابت`
                : `من ${giftMinPercent || 0}% إلى ${giftMaxPercent || 0}%`}
            </strong>
          </span>
          <span>
            عدّاد العرض: <strong>{formatDurationAr(previewOfferMin)}</strong> • الصلاحية:{' '}
            <strong>{formatDurationAr(previewValidMin)}</strong>
          </span>
        </div>
      </form>

      {/* Shipping Rates & Coupons Grid */}
      <div className="grid xl:grid-cols-12 gap-5 sm:gap-6">
        {/* Shipping Rates Panel */}
        <form
          onSubmit={handleSaveShipping}
          className="xl:col-span-7 rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-6 shadow-xs space-y-4 sm:space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6F4FA]">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#00B2E3] shrink-0" />
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622]">
                  أسعار الشحن
                </h2>
                <p className="text-xs text-[#64748B]">
                  أسعار التوصيل للمحافظات
                </p>
              </div>
            </div>
            <Button type="submit" variant="gold" size="sm" className="w-full sm:w-auto min-h-[42px]">
              <Save className="w-4 h-4" />
              <span>حفظ</span>
            </Button>
          </div>

          <div className="rounded-2xl bg-[#E6F7FC] border border-[#B6E6F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-[#0B1622]">الحد الأدنى للشحن المجاني (ج.م)</p>
              <p className="text-xs text-[#334155]">
                أي طلب يساوي أو يتجاوز هذا المبلغ يحصل على شحن مجاني (0 لتعطيل الميزة)
              </p>
            </div>
            <input
              type="number"
              min="0"
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(e.target.value)}
              className="w-full sm:w-36 rounded-xl border border-[#9ADDF2] bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#0B1622]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pl-1">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#DCEBF2] bg-[#F6FAFD] px-3.5 py-2.5"
              >
                <span className="text-sm font-bold text-[#0B1622]">{zone.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    type="number"
                    min="0"
                    value={zone.fee}
                    onChange={(e) => handleZoneFee(zone.id, e.target.value)}
                    className="w-20 rounded-lg border border-[#CBE8F5] bg-white px-2.5 py-1.5 text-sm font-extrabold text-center text-[#0B1622]"
                  />
                  <span className="text-xs font-bold text-[#64748B]">ج.م</span>
                </div>
              </div>
            ))}
          </div>
        </form>

        {/* Promo Codes Panel */}
        <div className="xl:col-span-5 space-y-5">
          <form
            onSubmit={handleAddCoupon}
            className="rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-[#E6F4FA]">
              <Tag className="w-5 h-5 text-[#00B2E3]" />
              <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622]">إضافة كود خصم</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1622] mb-1">الكود *</label>
                <input
                  type="text"
                  dir="ltr"
                  value={couponForm.code}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                  }
                  placeholder="PIOVERA15"
                  className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm uppercase font-extrabold text-[#0B1622]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1622] mb-1">نوع الخصم</label>
                <select
                  value={couponForm.type}
                  onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                  className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
                >
                  <option value="percent">نسبة مئوية (%)</option>
                  <option value="fixed">مبلغ ثابت (ج.م)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1622] mb-1">القيمة *</label>
                <input
                  type="number"
                  min="1"
                  value={couponForm.value}
                  onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                  className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1622] mb-1">
                  الحد الأدنى للطلب
                </label>
                <input
                  type="number"
                  min="0"
                  value={couponForm.minOrder}
                  onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                  className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1622] mb-1">تاريخ الانتهاء</label>
                <input
                  type="date"
                  value={couponForm.expiresAt}
                  onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                  className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-xs text-[#0B1622]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1622] mb-1">ملاحظة</label>
                <input
                  type="text"
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  placeholder="عرض نهاية الأسبوع"
                  className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-xs text-[#0B1622]"
                />
              </div>
            </div>

            <Button type="submit" variant="gold" className="w-full min-h-[44px]">
              <Plus className="w-4 h-4" />
              <span>إضافة كود الخصم</span>
            </Button>
          </form>

          {/* Active Coupons List */}
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-extrabold text-[#0B1622]">
              أكواد الخصم ({coupons.length})
            </h3>
            {coupons.map((cpn) => {
              const expired = cpn.expiresAt && new Date(`${cpn.expiresAt}T23:59:59`) < new Date();
              return (
                <div
                  key={cpn.id}
                  className="rounded-2xl border border-[#DCEBF2] bg-[#F6FAFD] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-extrabold text-sm tracking-wider text-[#0B1622]" dir="ltr">
                        {cpn.code}
                      </span>
                      <Badge tone={expired ? 'danger' : cpn.active ? 'success' : 'neutral'}>
                        {expired ? 'منتهي' : cpn.active ? 'مفعل' : 'متوقف'}
                      </Badge>
                      <Badge tone="gold">
                        {cpn.type === 'percent' ? `${cpn.value}%` : formatCurrency(cpn.value)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#64748B]">
                      الحد الأدنى: {formatCurrency(cpn.minOrder)} • استُخدم {cpn.usageCount || 0} مرة
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await updateCoupon(cpn.id, { active: !cpn.active });
                          addToast(cpn.active ? 'تم إيقاف الكود' : 'تم تفعيل الكود');
                        } catch (err) {
                          addToast(err?.message || 'تعذر تحديث الكود', 'error');
                        }
                      }}
                      className="p-2 rounded-xl bg-white border border-[#DCEBF2] text-[#0B1622] hover:bg-[#E6F4FA]"
                      title={cpn.active ? 'إيقاف' : 'تفعيل'}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteCoupon(cpn.id);
                          addToast('تم حذف كود الخصم');
                        } catch (err) {
                          addToast(err?.message || 'تعذر حذف الكود', 'error');
                        }
                      }}
                      className="p-2 rounded-xl bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
