import { useState } from 'react';
import { Truck, Tag, Save, Plus, Trash2, Power } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';

export default function ShippingAndCoupons() {
  const {
    settings,
    coupons,
    updateShippingSettings,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    addToast,
  } = useStore();

  const [zones, setZones] = useState(() => settings.shippingZones.map((z) => ({ ...z })));
  const [freeThreshold, setFreeThreshold] = useState(String(settings.freeShippingThreshold));

  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: '10',
    minOrder: '300',
    expiresAt: '2027-12-31',
    description: '',
  });

  const handleZoneFee = (id, fee) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, fee } : z)));
  };

  const handleSaveShipping = (e) => {
    e.preventDefault();
    updateShippingSettings(zones, Number(freeThreshold) || 0);
    addToast('تم حفظ أسعار الشحن والحد الأدنى للشحن المجاني');
  };

  const handleAddCoupon = (e) => {
    e.preventDefault();
    if (!couponForm.code.trim() || !Number(couponForm.value)) {
      addToast('أدخلي كود الخصم وقيمته', 'error');
      return;
    }
    try {
      createCoupon({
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

  return (
    <div className="grid xl:grid-cols-12 gap-6">
      {/* Shipping Rates Panel */}
      <form
        onSubmit={handleSaveShipping}
        className="xl:col-span-7 rounded-3xl bg-white border border-[#E5DACB] p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F0E8DC]">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#93703D]" />
            <div>
              <h2 className="text-base font-extrabold text-[#2A1F1A]">
                أسعار الشحن لمحافظات مصر
              </h2>
              <p className="text-xs text-[#7C6A5F]">
                تنعكس الأسعار تلقائياً في نموذج إتمام الطلب للعميلة
              </p>
            </div>
          </div>
          <Button type="submit" variant="primary" size="sm">
            <Save className="w-4 h-4 text-[#D4B483]" />
            <span>حفظ التعديلات</span>
          </Button>
        </div>

        <div className="rounded-2xl bg-[#FAF4E8] border border-[#EADBC1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#2A1F1A]">الحد الأدنى للشحن المجاني (ج.م)</p>
            <p className="text-xs text-[#7C6A5F]">
              أي طلب يساوي أو يتجاوز هذا المبلغ يحصل على شحن مجاني تلقائياً (0 لتعطيل الميزة)
            </p>
          </div>
          <input
            type="number"
            min="0"
            value={freeThreshold}
            onChange={(e) => setFreeThreshold(e.target.value)}
            className="w-36 rounded-xl border border-[#D4B483] bg-white px-3.5 py-2 text-sm font-extrabold text-[#2A1F1A]"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pl-1">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE0D2] bg-[#FAF7F2] px-3.5 py-2.5"
            >
              <span className="text-sm font-bold text-[#2A1F1A]">{zone.name}</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  value={zone.fee}
                  onChange={(e) => handleZoneFee(zone.id, e.target.value)}
                  className="w-20 rounded-lg border border-[#DDD0BC] bg-white px-2.5 py-1 text-sm font-bold text-center"
                />
                <span className="text-xs text-[#7C6A5F]">ج.م</span>
              </div>
            </div>
          ))}
        </div>
      </form>

      {/* Promo Codes Panel */}
      <div className="xl:col-span-5 space-y-5">
        <form
          onSubmit={handleAddCoupon}
          className="rounded-3xl bg-white border border-[#E5DACB] p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#F0E8DC]">
            <Tag className="w-5 h-5 text-[#93703D]" />
            <h2 className="text-base font-extrabold text-[#2A1F1A]">إنشاء كود خصم جديد</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1">الكود *</label>
              <input
                type="text"
                dir="ltr"
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                }
                placeholder="PIOVERA15"
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-sm uppercase font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1">نوع الخصم</label>
              <select
                value={couponForm.type}
                onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-sm"
              >
                <option value="percent">نسبة مئوية (%)</option>
                <option value="fixed">مبلغ ثابت (ج.م)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1">القيمة *</label>
              <input
                type="number"
                min="1"
                value={couponForm.value}
                onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1">
                الحد الأدنى للطلب
              </label>
              <input
                type="number"
                min="0"
                value={couponForm.minOrder}
                onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1">تاريخ الانتهاء</label>
              <input
                type="date"
                value={couponForm.expiresAt}
                onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2A1F1A] mb-1">ملاحظة</label>
              <input
                type="text"
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                placeholder="عرض نهاية الأسبوع"
                className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <Button type="submit" variant="gold" className="w-full">
            <Plus className="w-4 h-4" />
            <span>إضافة كود الخصم</span>
          </Button>
        </form>

        {/* Active Coupons List */}
        <div className="rounded-3xl bg-white border border-[#E5DACB] p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#2A1F1A]">
            أكواد الخصم الحالية ({coupons.length})
          </h3>
          {coupons.map((cpn) => {
            const expired = cpn.expiresAt && new Date(`${cpn.expiresAt}T23:59:59`) < new Date();
            return (
              <div
                key={cpn.id}
                className="rounded-2xl border border-[#EAE0D2] bg-[#FAF7F2] p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-sm tracking-wider text-[#2A1F1A]" dir="ltr">
                      {cpn.code}
                    </span>
                    <Badge tone={expired ? 'danger' : cpn.active ? 'success' : 'neutral'}>
                      {expired ? 'منتهي' : cpn.active ? 'مفعل' : 'متوقف'}
                    </Badge>
                    <Badge tone="gold">
                      {cpn.type === 'percent' ? `${cpn.value}%` : formatCurrency(cpn.value)}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-[#7C6A5F]">
                    الحد الأدنى: {formatCurrency(cpn.minOrder)} • استُخدم {cpn.usageCount || 0} مرة • ينتهي {cpn.expiresAt || 'غير محدد'}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      updateCoupon(cpn.id, { active: !cpn.active });
                      addToast(cpn.active ? 'تم إيقاف الكود' : 'تم تفعيل الكود');
                    }}
                    className="p-2 rounded-xl text-[#4A3931] hover:bg-[#EAE0D2]"
                    title={cpn.active ? 'إيقاف' : 'تفعيل'}
                  >
                    <Power className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCoupon(cpn.id);
                      addToast('تم حذف كود الخصم');
                    }}
                    className="p-2 rounded-xl text-[#A63A3A] hover:bg-[#FCEAEA]"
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
  );
}
