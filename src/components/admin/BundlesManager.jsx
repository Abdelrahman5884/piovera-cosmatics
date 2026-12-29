import { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  Check,
  Sparkles,
  Eye,
  EyeOff,
  Star,
  Layers,
  Minus,
  Package,
  Calculator,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { useStore } from '../../context/StoreContext';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

const PRESET_IMAGES = [
  { label: 'المجموعة الكاملة', url: '/images/gosmooth-collection.jpg' },
  { label: 'الشامبو', url: '/images/gosmooth-shampoo.jpg' },
  { label: 'البلسم', url: '/images/gosmooth-conditioner.jpg' },
  { label: 'حمام الكريم', url: '/images/gosmooth-mask.jpg' },
  { label: 'السيروم', url: '/images/gosmooth-serum.jpg' },
];

const EMPTY_FORM = {
  name: '',
  subtitle: '',
  description: '',
  price: '',
  oldPrice: '',
  badge: '',
  highlight: false,
  isActive: true,
  sortOrder: 1,
  image: '/images/gosmooth-collection.jpg',
  selectedItems: [], // [{ id, quantity }]
};

function extractSelectedItems(bundle) {
  if (Array.isArray(bundle.products) && bundle.products.length > 0) {
    return bundle.products.map((p) => ({
      id: p.id,
      quantity: Math.max(1, Number(p.quantity) || 1),
    }));
  }
  if (Array.isArray(bundle.productIds) && bundle.productIds.length > 0) {
    const counts = new Map();
    bundle.productIds.forEach((pid) => {
      counts.set(pid, (counts.get(pid) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([id, quantity]) => ({ id, quantity }));
  }
  return [];
}

function expandItemsToProductIds(selectedItems) {
  const result = [];
  selectedItems.forEach(({ id, quantity }) => {
    const qty = Math.max(1, Number(quantity) || 1);
    for (let i = 0; i < qty; i += 1) {
      result.push(id);
    }
  });
  return result;
}

export default function BundlesManager() {
  const { products, bundles, settings, createBundle, updateBundle, deleteBundle, addToast } =
    useStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const fileInputRef = useRef(null);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const selectedItemsTotalRetail = useMemo(() => {
    return form.selectedItems.reduce((sum, entry) => {
      const prod = productMap.get(entry.id);
      if (!prod) return sum;
      return sum + (Number(prod.price) || 0) * (Number(entry.quantity) || 1);
    }, 0);
  }, [form.selectedItems, productMap]);

  const previewPrice = Number(form.price) || 0;
  const previewOldPrice = Number(form.oldPrice) || 0;
  const previewSavings = previewOldPrice > previewPrice ? previewOldPrice - previewPrice : 0;
  const previewDiscountPct = calcDiscountPercent(previewPrice, previewOldPrice);

  const openCreate = () => {
    setEditingId(null);
    const defaultProduct = products[0] ? [{ id: products[0].id, quantity: 1 }] : [];
    setForm({
      ...EMPTY_FORM,
      sortOrder: bundles.length + 1,
      selectedItems: defaultProduct,
      oldPrice: products[0] ? String(products[0].price) : '',
    });
    setModalOpen(true);
  };

  const openEdit = (bundle) => {
    setEditingId(bundle.id);
    setForm({
      name: bundle.name || '',
      subtitle: bundle.subtitle || '',
      description: bundle.description || '',
      price: bundle.price !== undefined ? String(bundle.price) : '',
      oldPrice: bundle.oldPrice ? String(bundle.oldPrice) : '',
      badge: bundle.badge || '',
      highlight: Boolean(bundle.highlight),
      isActive: bundle.isActive !== false,
      sortOrder: Number(bundle.order) || 1,
      image: bundle.image || '/images/gosmooth-collection.jpg',
      selectedItems: extractSelectedItems(bundle),
    });
    setModalOpen(true);
  };

  const toggleProductSelection = (productId) => {
    setForm((prev) => {
      const exists = prev.selectedItems.some((item) => item.id === productId);
      const nextItems = exists
        ? prev.selectedItems.filter((item) => item.id !== productId)
        : [...prev.selectedItems, { id: productId, quantity: 1 }];

      const nextRetail = nextItems.reduce((sum, entry) => {
        const prod = productMap.get(entry.id);
        return sum + (Number(prod?.price) || 0) * (Number(entry.quantity) || 1);
      }, 0);

      // Auto-update oldPrice if it was empty or matched the previous retail sum
      const prevRetail = prev.selectedItems.reduce((sum, entry) => {
        const prod = productMap.get(entry.id);
        return sum + (Number(prod?.price) || 0) * (Number(entry.quantity) || 1);
      }, 0);
      const shouldSyncOld =
        !prev.oldPrice || Number(prev.oldPrice) === prevRetail;

      return {
        ...prev,
        selectedItems: nextItems,
        oldPrice: shouldSyncOld && nextRetail > 0 ? String(nextRetail) : prev.oldPrice,
      };
    });
  };

  const changeProductQuantity = (productId, delta) => {
    setForm((prev) => {
      const nextItems = prev.selectedItems
        .map((item) => {
          if (item.id !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(20, nextQty) };
        })
        .filter(Boolean);

      const prevRetail = prev.selectedItems.reduce((sum, entry) => {
        const prod = productMap.get(entry.id);
        return sum + (Number(prod?.price) || 0) * (Number(entry.quantity) || 1);
      }, 0);
      const nextRetail = nextItems.reduce((sum, entry) => {
        const prod = productMap.get(entry.id);
        return sum + (Number(prod?.price) || 0) * (Number(entry.quantity) || 1);
      }, 0);
      const shouldSyncOld = !prev.oldPrice || Number(prev.oldPrice) === prevRetail;

      return {
        ...prev,
        selectedItems: nextItems,
        oldPrice: shouldSyncOld && nextRetail > 0 ? String(nextRetail) : prev.oldPrice,
      };
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) {
      addToast('حجم الصورة يجب ألا يتجاوز 5 ميجابايت', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || prev.image) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('يرجى إدخال اسم الباقة أو العرض', 'error');
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      addToast('يرجى إدخال سعر العرض بشكل صحيح', 'error');
      return;
    }
    if (form.selectedItems.length === 0) {
      addToast('يرجى اختيار منتج واحد على الأقل داخل الباقة', 'error');
      return;
    }

    const priceNum = Number(form.price);
    const oldPriceNum = form.oldPrice ? Number(form.oldPrice) : null;
    const autoSavings =
      oldPriceNum && oldPriceNum > priceNum ? Math.round(oldPriceNum - priceNum) : 0;
    const badgeText =
      form.badge.trim() || (autoSavings > 0 ? `وفر ${autoSavings} ج.م` : '');

    const expandedProductIds = expandItemsToProductIds(form.selectedItems);
    const detailedProducts = form.selectedItems
      .map(({ id, quantity }) => {
        const prod = productMap.get(id);
        if (!prod) return null;
        return {
          id: prod.id,
          name: prod.name,
          price: prod.price,
          size: prod.size,
          image: prod.image,
          quantity,
        };
      })
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      price: priceNum,
      oldPrice: oldPriceNum,
      badge: badgeText,
      highlight: Boolean(form.highlight),
      isActive: Boolean(form.isActive),
      sortOrder: Math.max(0, Number(form.sortOrder) || 1),
      image: form.image || '/images/gosmooth-collection.jpg',
      productIds: expandedProductIds,
      products: detailedProducts,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateBundle(editingId, payload);
        addToast('تم تحديث العرض والباقة بنجاح وانعكس في المتجر');
      } else {
        await createBundle(payload);
        addToast('تمت إضافة الباقة الجديدة بنجاح وعرضها في المتجر');
      }
      setModalOpen(false);
    } catch (err) {
      addToast(err?.message || 'تعذر حفظ الباقة، يرجى المحاولة مرة أخرى', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (bundle) => {
    try {
      const nextActive = bundle.isActive === false;
      await updateBundle(bundle.id, { isActive: nextActive });
      addToast(nextActive ? 'تم تفعيل العرض في المتجر' : 'تم إخفاء العرض من المتجر', 'info');
    } catch (err) {
      addToast(err?.message || 'تعذر تحديث حالة العرض', 'error');
    }
  };

  const handleToggleHighlight = async (bundle) => {
    try {
      const nextHighlight = !bundle.highlight;
      await updateBundle(bundle.id, { highlight: nextHighlight });
      addToast(
        nextHighlight
          ? 'تم تعيين الباقة كـ «عرض رئيسي كبير» في المتجر'
          : 'تم تحويل الباقة إلى «بطاقة عرض عادية»',
        'info'
      );
    } catch (err) {
      addToast(err?.message || 'تعذر تغيير نمط العرض', 'error');
    }
  };

  const handleDelete = async (bundle) => {
    if (!window.confirm(`هل أنتِ متأكدة من حذف "${bundle.name}" نهائياً؟`)) return;
    setDeletingId(bundle.id);
    try {
      await deleteBundle(bundle.id);
      addToast('تم حذف الباقة بنجاح', 'info');
    } catch (err) {
      addToast(err?.message || 'تعذر حذف الباقة', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-5 shadow-xs">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622]">
            الباقات والعروض ({bundles.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            شكّلي باقات وعروض جديدة من منتجات المتجر، وتَحكمي في الأسعار والخصومات ونمط العرض (كبير أو مدمج)
          </p>
        </div>
        <Button variant="gold" onClick={openCreate} className="w-full sm:w-auto min-h-[44px]">
          <Plus className="w-4 h-4" />
          <span>إضافة عرض / باقة جديدة</span>
        </Button>
      </div>

      {/* Bundles List */}
      {bundles.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#DCEBF2] p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#E6F7FC] text-[#00B2E3] mx-auto flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <p className="text-base font-extrabold text-[#0B1622]">لا توجد باقات أو عروض حالياً</p>
          <p className="text-xs text-[#64748B]">
            أنشئي أول باقة أو عرض خاص ليظهر مباشرة في قسم الباقات والعروض بالمتجر.
          </p>
          <Button variant="gold" size="sm" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>إنشاء أول باقة</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {bundles.map((bundle) => {
            const isActive = bundle.isActive !== false;
            const discountPct = calcDiscountPercent(bundle.price, bundle.oldPrice);
            const savings =
              bundle.oldPrice && bundle.oldPrice > bundle.price
                ? bundle.oldPrice - bundle.price
                : 0;
            const bundleItems = extractSelectedItems(bundle);
            const qualifiesFreeShip =
              settings.freeShippingThreshold > 0 &&
              bundle.price >= settings.freeShippingThreshold;

            return (
              <article
                key={bundle.id}
                className={`rounded-3xl bg-white border overflow-hidden shadow-xs transition-all flex flex-col justify-between ${
                  bundle.highlight
                    ? 'border-[#00B2E3]/70 ring-1 ring-[#00B2E3]/20'
                    : 'border-[#DCEBF2]'
                } ${!isActive ? 'opacity-70' : ''}`}
              >
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Top Row: Thumbnail + Meta */}
                  <div className="flex items-start gap-3.5">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#EEF7FB] border border-[#DCEBF2] shrink-0">
                      <img
                        src={bundle.image || '/images/gosmooth-collection.jpg'}
                        alt={bundle.name}
                        className="w-full h-full object-cover"
                      />
                      {discountPct > 0 && (
                        <span className="absolute top-1.5 right-1.5 rounded-full bg-[#00B2E3] text-white px-2 py-0.5 text-[10px] font-extrabold shadow-xs">
                          -{discountPct}%
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge tone={isActive ? 'success' : 'neutral'}>
                          {isActive ? 'معروض بالمتجر' : 'مخفي'}
                        </Badge>
                        {bundle.highlight ? (
                          <Badge tone="gold">
                            <Star className="w-3 h-3 fill-current" />
                            <span>عرض رئيسي كبير</span>
                          </Badge>
                        ) : (
                          <Badge tone="info">بطاقة عرض</Badge>
                        )}
                        {bundle.badge && <Badge tone="sand">{bundle.badge}</Badge>}
                      </div>

                      <h3 className="text-sm sm:text-base font-extrabold text-[#0B1622] leading-snug">
                        {bundle.name}
                      </h3>

                      {bundle.subtitle && (
                        <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                          {bundle.subtitle}
                        </p>
                      )}

                      <div className="flex items-baseline gap-2 flex-wrap pt-1">
                        <span className="text-lg font-extrabold text-[#008BB8]">
                          {formatCurrency(bundle.price, 'ar')}
                        </span>
                        {bundle.oldPrice && bundle.oldPrice > bundle.price && (
                          <span className="text-xs text-[#94A3B8] line-through">
                            {formatCurrency(bundle.oldPrice, 'ar')}
                          </span>
                        )}
                        {savings > 0 && (
                          <span className="text-[11px] font-bold text-[#0F766E]">
                            توفير {formatCurrency(savings, 'ar')}
                          </span>
                        )}
                        {qualifiesFreeShip && (
                          <span className="text-[10.5px] font-bold text-[#007CA3] bg-[#E6F7FC] px-2 py-0.5 rounded-full">
                            شحن مجاني
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Included Products Pills */}
                  <div className="rounded-2xl bg-[#F6FAFD] border border-[#E5F0F6] p-3">
                    <p className="text-[11px] font-extrabold text-[#64748B] mb-2 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#00B2E3]" />
                      <span>مكونات الباقة ({bundleItems.reduce((a, b) => a + b.quantity, 0)} قطعة):</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {bundleItems.length === 0 ? (
                        <span className="text-xs text-[#94A3B8]">لم يتم ربط منتجات</span>
                      ) : (
                        bundleItems.map((entry) => {
                          const prod = productMap.get(entry.id);
                          const fallbackProd = (bundle.products || []).find((p) => p.id === entry.id);
                          const label = prod?.name || fallbackProd?.name || entry.id;
                          return (
                            <span
                              key={entry.id}
                              className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#DCEBF2] px-2.5 py-1 text-[11px] font-bold text-[#0B1622]"
                            >
                              <span>{label}</span>
                              {entry.quantity > 1 && (
                                <span className="rounded-md bg-[#E6F7FC] text-[#007CA3] px-1.5 py-0.2 text-[10px] font-extrabold">
                                  ×{entry.quantity}
                                </span>
                              )}
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-4 py-3 sm:px-5 bg-[#F6FAFD] border-t border-[#E6F4FA] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(bundle)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${
                        isActive
                          ? 'bg-white border-[#DCEBF2] text-[#334155] hover:border-[#00B2E3]'
                          : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#0F766E]'
                      }`}
                    >
                      {isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isActive ? 'إخفاء' : 'تفعيل'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleHighlight(bundle)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${
                        bundle.highlight
                          ? 'bg-[#E6F7FC] border-[#9ADDF2] text-[#007CA3]'
                          : 'bg-white border-[#DCEBF2] text-[#334155] hover:border-[#00B2E3]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{bundle.highlight ? 'تحويل لبطاقة عادية' : 'جعله عرض رئيسي'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(bundle)}>
                      <Edit3 className="w-3.5 h-3.5 text-[#00B2E3]" />
                      <span>تعديل</span>
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={deletingId === bundle.id}
                      onClick={() => handleDelete(bundle)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Bundle Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
        title={editingId ? 'تعديل الباقة / العرض' : 'تشكيل باقة أو عرض جديد'}
        subtitle="اختاري المنتجات وحددي سعر العرض ونمط الظهور — ينعكس فوراً في المتجر"
      >
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-5">
          {/* 1. Interactive Product Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs font-extrabold text-[#0B1622] flex items-center gap-1.5">
                <Package className="w-4 h-4 text-[#00B2E3]" />
                <span>1. اختاري المنتجات المكوّنة للعرض *</span>
              </label>
              {selectedItemsTotalRetail > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      oldPrice: String(selectedItemsTotalRetail),
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7FC] hover:bg-[#D0F0FA] border border-[#9ADDF2] px-3 py-1 text-[11px] font-extrabold text-[#007CA3] transition-colors"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>
                    مجموع المنتجات: {formatCurrency(selectedItemsTotalRetail, 'ar')} (استخدامه كسعر قبل الخصم)
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {products.map((prod) => {
                const picked = form.selectedItems.find((i) => i.id === prod.id);
                const isSelected = Boolean(picked);

                return (
                  <div
                    key={prod.id}
                    className={`rounded-2xl border p-2.5 flex items-center justify-between gap-2.5 transition-all ${
                      isSelected
                        ? 'bg-[#E6F7FC]/75 border-[#00B2E3] ring-1 ring-[#00B2E3]/25'
                        : 'bg-white border-[#DCEBF2] hover:border-[#9ADDF2]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleProductSelection(prod.id)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-right"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#00B2E3] border-[#00B2E3] text-white'
                            : 'bg-white border-[#B6D6E6]'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-10 h-10 rounded-xl object-cover bg-[#F6FAFD] border border-[#DCEBF2] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#0B1622] truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] font-semibold text-[#64748B]">
                          {formatCurrency(prod.price, 'ar')} • {prod.size}
                        </p>
                      </div>
                    </button>

                    {isSelected && (
                      <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#B6E6F6] p-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => changeProductQuantity(prod.id, -1)}
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-[#0B1622] hover:bg-[#E6F7FC]"
                          aria-label="تقليل"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="min-w-[20px] text-center text-xs font-extrabold text-[#007CA3]">
                          {picked.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeProductQuantity(prod.id, 1)}
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-[#0B1622] hover:bg-[#E6F7FC]"
                          aria-label="زيادة"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Offer Title, Subtitle, Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                اسم الباقة / العرض *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="مثال: عرض الصيف الذهبي (شامبو + حمام كريم + سيروم)"
                className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                عنوان فرعي مختصر (يظهر أسفل اسم العرض)
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                placeholder="مثال: ترطيب عميق + إصلاح فوري + شحن مجاني"
                className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                سعر العرض (ج.م) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="990"
                className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                السعر قبل الخصم (ج.م)
              </label>
              <input
                type="number"
                min="0"
                value={form.oldPrice}
                onChange={(e) => setForm((p) => ({ ...p, oldPrice: e.target.value }))}
                placeholder={selectedItemsTotalRetail ? String(selectedItemsTotalRetail) : '1250'}
                className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                شارة العرض (Badge — تُملأ تلقائياً لو تُركت فارغة)
              </label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                placeholder={previewSavings > 0 ? `وفر ${previewSavings} ج.م` : 'عرض حصري'}
                className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">ترتيب العرض</label>
              <input
                type="number"
                min="1"
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                وصف إضافي للباقة (اختياري)
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="تفاصيل إضافية عن مميزات العرض أو نوع الشعر المناسب..."
                className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-sm text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
              />
            </div>
          </div>

          {/* Live Savings Banner */}
          {previewSavings > 0 && (
            <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-[#0F766E]">
              <span>قيمة التوفير للعميلة: {formatCurrency(previewSavings, 'ar')}</span>
              <span>نسبة الخصم: {previewDiscountPct}%</span>
            </div>
          )}

          {/* 3. Layout Mode + Active Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, highlight: !p.highlight }))}
              className={`rounded-2xl border p-3.5 text-right transition-all ${
                form.highlight
                  ? 'bg-[#0B1622] text-white border-[#00B2E3]'
                  : 'bg-white text-[#0B1622] border-[#DCEBF2] hover:border-[#00B2E3]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  <Sparkles className="w-4 h-4 text-[#38C6F0]" />
                  <span>عرض رئيسي كبير (البطاقة الداكنة)</span>
                </span>
                <span
                  className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 ${
                    form.highlight ? 'bg-[#00B2E3] justify-end' : 'bg-[#CBD5E1] justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                </span>
              </div>
              <p
                className={`text-[11px] mt-1 ${
                  form.highlight ? 'text-[#9FB4C7]' : 'text-[#64748B]'
                }`}
              >
                {form.highlight
                  ? 'يظهر بعرض الصفحة الكامل مع قائمة المكونات المميزة'
                  : 'يظهر كبطاقة عرض مدمجة بجانب العروض الأخرى'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
              className={`rounded-2xl border p-3.5 text-right transition-all ${
                form.isActive
                  ? 'bg-[#E6F7FC]/75 border-[#00B2E3] text-[#0B1622]'
                  : 'bg-white border-[#DCEBF2] text-[#64748B]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  {form.isActive ? (
                    <Eye className="w-4 h-4 text-[#008BB8]" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-[#64748B]" />
                  )}
                  <span>{form.isActive ? 'معروض حالياً في المتجر' : 'مخفي عن العملاء'}</span>
                </span>
                <span
                  className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 ${
                    form.isActive ? 'bg-[#00B2E3] justify-end' : 'bg-[#CBD5E1] justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-1">
                يمكنكِ إخفاء العرض مؤقتاً دون حذفه وإعادة تفعيله لاحقاً.
              </p>
            </button>
          </div>

          {/* 4. Image Upload + Quick Presets */}
          <div className="space-y-2.5">
            <label className="block text-xs font-extrabold text-[#0B1622]">صورة العرض / الباقة</label>
            <div className="flex flex-col sm:flex-row items-start gap-3.5 rounded-2xl bg-white border border-[#DCEBF2] p-3.5">
              <img
                src={form.image}
                alt="معاينة"
                className="w-24 h-24 rounded-2xl object-cover bg-[#EEF7FB] border border-[#DCEBF2] shrink-0"
              />
              <div className="flex-1 space-y-2.5 min-w-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-3.5 h-3.5 text-[#00B2E3]" />
                    <span>رفع صورة من جهازك</span>
                  </Button>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-[#64748B] mb-1.5">
                    أو اختاري من صور المنتجات الجاهزة:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_IMAGES.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, image: preset.url }))}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                          form.image === preset.url
                            ? 'bg-[#00B2E3] text-white border-[#00B2E3]'
                            : 'bg-[#F6FAFD] text-[#334155] border-[#DCEBF2] hover:border-[#00B2E3]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Row */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DCEBF2]">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px]"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              variant="gold"
              disabled={saving}
              className="min-h-[44px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إنشاء العرض الآن'}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
