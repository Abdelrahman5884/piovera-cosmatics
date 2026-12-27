import { useEffect, useState } from 'react';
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

  useEffect(() => {
    setZones(settings.shippingZones.map((z) => ({ ...z })));
    setFreeThreshold(String(settings.freeShippingThreshold));
  }, [settings.shippingZones, settings.freeShippingThreshold]);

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
      addToast('أدخلي كود الخصم وقيمته', 'error');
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

  return (
    <div className="grid xl:grid-cols-12 gap-5 sm:gap-6">
      {/* Shipping Rates Panel */}
      <form
        onSubmit={handleSaveShipping}
        className="xl:col-span-7 rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-6 shadow-xs space-y-4 sm:space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE8DE]">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#00B2E3] shrink-0" />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[#121212]">
                أسعار الشحن لمحافظات مصر
              </h2>
              <p className="text-xs text-[#64748B]">
                تنعكس الأسعار تلقائياً في نموذج إتمام الطلب
              </p>
            </div>
          </div>
          <Button type="submit" variant="primary" size="sm" className="w-full sm:w-auto min-h-[42px]">
            <Save className="w-4 h-4 text-[#38C6F0]" />
            <span>حفظ التعديلات</span>
          </Button>
        </div>

        <div className="rounded-2xl bg-[#E6F7FC] border border-[#B6E6F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#121212]">الحد الأدنى للشحن المجاني (ج.م)</p>
            <p className="text-xs text-[#334155]">
              أي طلب يساوي أو يتجاوز هذا المبلغ يحصل على شحن مجاني (0 لتعطيل الميزة)
            </p>
          </div>
          <input
            type="number"
            min="0"
            value={freeThreshold}
            onChange={(e) => setFreeThreshold(e.target.value)}
            className="w-full sm:w-36 rounded-xl border border-[#D9C08B] bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#121212]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pl-1">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E1D5] bg-[#F6FAFD] px-3.5 py-2.5"
            >
              <span className="text-sm font-bold text-[#121212]">{zone.name}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="number"
                  min="0"
                  value={zone.fee}
                  onChange={(e) => handleZoneFee(zone.id, e.target.value)}
                  className="w-20 rounded-lg border border-[#D8CEC0] bg-white px-2.5 py-1.5 text-sm font-extrabold text-center text-[#121212]"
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
          className="rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#EFE8DE]">
            <Tag className="w-5 h-5 text-[#00B2E3]" />
            <h2 className="text-sm sm:text-base font-extrabold text-[#121212]">إنشاء كود خصم جديد</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">الكود *</label>
              <input
                type="text"
                dir="ltr"
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                }
                placeholder="PIOVERA15"
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm uppercase font-extrabold text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">نوع الخصم</label>
              <select
                value={couponForm.type}
                onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm text-[#121212]"
              >
                <option value="percent">نسبة مئوية (%)</option>
                <option value="fixed">مبلغ ثابت (ج.م)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">القيمة *</label>
              <input
                type="number"
                min="1"
                value={couponForm.value}
                onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">
                الحد الأدنى للطلب
              </label>
              <input
                type="number"
                min="0"
                value={couponForm.minOrder}
                onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">تاريخ الانتهاء</label>
              <input
                type="date"
                value={couponForm.expiresAt}
                onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-xs text-[#121212]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">ملاحظة</label>
              <input
                type="text"
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                placeholder="عرض نهاية الأسبوع"
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-xs text-[#121212]"
              />
            </div>
          </div>

          <Button type="submit" variant="gold" className="w-full min-h-[44px]">
            <Plus className="w-4 h-4" />
            <span>إضافة كود الخصم</span>
          </Button>
        </form>

        {/* Active Coupons List */}
        <div className="rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#121212]">
            أكواد الخصم الحالية ({coupons.length})
          </h3>
          {coupons.map((cpn) => {
            const expired = cpn.expiresAt && new Date(`${cpn.expiresAt}T23:59:59`) < new Date();
            return (
              <div
                key={cpn.id}
                className="rounded-2xl border border-[#E8E1D5] bg-[#F6FAFD] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-extrabold text-sm tracking-wider text-[#121212]" dir="ltr">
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
                    className="p-2 rounded-xl bg-white border border-[#E8E1D5] text-[#121212] hover:bg-[#EFE8DE]"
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
  );
}
