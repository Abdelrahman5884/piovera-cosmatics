import { useRef, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  Upload,
  DollarSign,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, PRODUCT_STATUS_META } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  englishName: '',
  categoryId: '',
  shortDescription: '',
  fullDescription: '',
  ingredients: '',
  usage: '',
  hairType: 'جميع أنواع الشعر',
  size: '200 مل',
  price: '',
  oldPrice: '',
  costPrice: '',
  stock: 15,
  badge: '',
  status: 'approved',
  image: '/images/gosmooth-serum.jpg',
};

export default function ProductsManager() {
  const { products, categories, createProduct, updateProduct, deleteProduct, addToast } = useStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [inlinePriceId, setInlinePriceId] = useState(null);
  const [inlinePrice, setInlinePrice] = useState('');
  const [inlineOldPrice, setInlineOldPrice] = useState('');

  const fileInputRef = useRef(null);

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      englishName: product.englishName || '',
      categoryId: product.categoryId,
      shortDescription: product.shortDescription || '',
      fullDescription: product.fullDescription || '',
      ingredients: (product.ingredients || []).join('\n'),
      usage: (product.usage || []).join('\n'),
      hairType: product.hairType || '',
      size: product.size || '',
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      costPrice: product.costPrice !== undefined && product.costPrice !== null ? String(product.costPrice) : '',
      stock: product.stock,
      badge: product.badge || '',
      status: product.status || 'approved',
      image: product.image || '/images/gosmooth-serum.jpg',
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || prev.image) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      addToast('يرجى إدخال اسم المنتج والسعر', 'error');
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      costPrice: form.costPrice !== '' ? Math.max(0, Number(form.costPrice) || 0) : 0,
      stock: Number(form.stock) || 0,
      ingredients: form.ingredients
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      usage: form.usage
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      gallery: [form.image],
    };

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        addToast('تم تحديث المنتج بنجاح');
      } else {
        await createProduct(payload);
        addToast('تمت إضافة المنتج بنجاح');
      }
      setModalOpen(false);
    } catch (err) {
      addToast(err?.message || 'تعذر حفظ بيانات المنتج', 'error');
    }
  };

  const startInlinePrice = (p) => {
    setInlinePriceId(p.id);
    setInlinePrice(String(p.price));
    setInlineOldPrice(p.oldPrice ? String(p.oldPrice) : '');
  };

  const saveInlinePrice = async (id) => {
    const priceNum = Number(inlinePrice);
    if (!priceNum || priceNum <= 0) {
      addToast('أدخلي سعراً صالحاً أكبر من صفر', 'error');
      return;
    }
    const oldNum = inlineOldPrice ? Number(inlineOldPrice) : null;
    try {
      await updateProduct(id, { price: priceNum, oldPrice: oldNum });
      setInlinePriceId(null);
      addToast('تم تحديث السعر وانعكس فوراً في المتجر');
    } catch (err) {
      addToast(err?.message || 'تعذر تحديث السعر', 'error');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-5 shadow-xs">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622]">
            إدارة المنتجات والاعتماد ({products.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
            المنتجات بحالة «معروض للعملاء» فقط تظهر في المتجر العام. يمكنك تعديل السعر لحظياً.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate} className="w-full sm:w-auto min-h-[44px]">
          <Plus className="w-4 h-4 text-[#38C6F0]" />
          <span>إضافة منتج جديد</span>
        </Button>
      </div>

      {/* MOBILE / TABLET VIEW: Clean Product Cards (lg:hidden) */}
      <div className="lg:hidden space-y-3">
        {products.map((product) => {
          const isEditingPrice = inlinePriceId === product.id;
          const statusMeta = PRODUCT_STATUS_META[product.status] || PRODUCT_STATUS_META.pending;

          return (
            <article
              key={product.id}
              className="rounded-2xl bg-white border border-[#DCEBF2] p-4 shadow-xs space-y-3.5"
            >
              <div className="flex items-start gap-3">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-20 rounded-xl object-cover bg-[#EEF7FB] border border-[#DCEBF2] shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    <Badge tone={product.stock === 0 ? 'danger' : product.stock <= 5 ? 'warning' : 'success'}>
                      {product.stock === 0 ? 'نفد' : `${product.stock} قطعة`}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0B1622] leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#64748B]">
                    {catMap.get(product.categoryId) || 'غير مصنف'} • {product.size}
                  </p>
                </div>
              </div>

              {/* Inline Price Editor on Mobile */}
              <div className="rounded-xl bg-[#F6FAFD] border border-[#EAE2D6] p-3">
                {isEditingPrice ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-[#64748B] mb-1">
                          السعر الحالي
                        </label>
                        <input
                          type="number"
                          value={inlinePrice}
                          onChange={(e) => setInlinePrice(e.target.value)}
                          className="w-full rounded-lg border border-[#00B2E3] bg-white px-2.5 py-2 text-sm font-extrabold text-[#0B1622]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#64748B] mb-1">
                          قبل الخصم
                        </label>
                        <input
                          type="number"
                          value={inlineOldPrice}
                          onChange={(e) => setInlineOldPrice(e.target.value)}
                          className="w-full rounded-lg border border-[#CBE8F5] bg-white px-2.5 py-2 text-sm text-[#0B1622]"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="sage"
                        size="sm"
                        onClick={() => saveInlinePrice(product.id)}
                        className="flex-1 min-h-[38px]"
                      >
                        <Check className="w-4 h-4" />
                        <span>حفظ السعر</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setInlinePriceId(null)}
                        className="min-h-[38px]"
                      >
                        إلغاء
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-extrabold text-[#0B1622]">
                        {formatCurrency(product.price)}
                      </span>
                      {product.oldPrice && product.oldPrice > product.price && (
                        <span className="text-xs text-[#64748B] line-through">
                          {formatCurrency(product.oldPrice)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => startInlinePrice(product)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#CBE8F5] px-2.5 py-1.5 text-xs font-bold text-[#008BB8]"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>تعديل السعر</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Status Selector + Edit / Delete */}
              <div className="flex items-center gap-2">
                <select
                  value={product.status}
                  onChange={async (e) => {
                    try {
                      await updateProduct(product.id, { status: e.target.value });
                      addToast('تم تحديث حالة عرض المنتج');
                    } catch (err) {
                      addToast(err?.message || 'تعذر تحديث حالة المنتج', 'error');
                    }
                  }}
                  className="flex-1 min-h-[42px] rounded-xl border border-[#CBE8F5] bg-white px-3 py-2 text-xs font-bold text-[#0B1622]"
                >
                  <option value="approved">معروض للعملاء</option>
                  <option value="pending">قيد المراجعة</option>
                  <option value="hidden">مخفي</option>
                </select>

                <button
                  type="button"
                  onClick={() => openEdit(product)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#F4FAFD] text-[#0B1622] hover:bg-[#E0F2FA] border border-[#DCEBF2]"
                  title="تعديل المنتج"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`هل أنتِ متأكدة من حذف "${product.name}"؟`)) {
                      try {
                        await deleteProduct(product.id);
                        addToast('تم حذف المنتج');
                      } catch (err) {
                        addToast(err?.message || 'تعذر حذف المنتج', 'error');
                      }
                    }
                  }}
                  className="min-h-[42px] px-3 rounded-xl bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]"
                  title="حذف المنتج"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* DESKTOP VIEW: Structured Table (hidden lg:block) */}
      <div className="hidden lg:block rounded-3xl bg-white border border-[#DCEBF2] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#F6FAFD] text-xs font-extrabold text-[#64748B] border-b border-[#DCEBF2]">
                <th className="py-3.5 px-4">المنتج</th>
                <th className="py-3.5 px-4">التصنيف</th>
                <th className="py-3.5 px-4">السعر (تعديل سريع)</th>
                <th className="py-3.5 px-4">المخزون</th>
                <th className="py-3.5 px-4">حالة العرض والاعتماد</th>
                <th className="py-3.5 px-4 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6F4FA] text-sm">
              {products.map((product) => {
                const isEditingPrice = inlinePriceId === product.id;
                const statusMeta =
                  PRODUCT_STATUS_META[product.status] || PRODUCT_STATUS_META.pending;

                return (
                  <tr key={product.id} className="hover:bg-[#F6FAFD] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-14 rounded-xl object-cover bg-[#EEF7FB] border border-[#DCEBF2] shrink-0"
                        />
                        <div>
                          <p className="font-bold text-[#0B1622]">{product.name}</p>
                          <p className="text-xs text-[#64748B]">{product.size}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs font-bold text-[#334155]">
                      {catMap.get(product.categoryId) || 'غير مصنف'}
                    </td>

                    <td className="py-3.5 px-4">
                      {isEditingPrice ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={inlinePrice}
                            onChange={(e) => setInlinePrice(e.target.value)}
                            placeholder="السعر"
                            className="w-20 rounded-lg border border-[#00B2E3] px-2 py-1 text-xs font-bold bg-white"
                          />
                          <input
                            type="number"
                            value={inlineOldPrice}
                            onChange={(e) => setInlineOldPrice(e.target.value)}
                            placeholder="قبل الخصم"
                            className="w-20 rounded-lg border border-[#CBE8F5] px-2 py-1 text-xs bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => saveInlinePrice(product.id)}
                            className="p-1.5 rounded-lg bg-[#166534] text-white"
                            title="حفظ السعر"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setInlinePriceId(null)}
                            className="p-1.5 rounded-lg bg-[#E0F2FA] text-[#0B1622]"
                            title="إلغاء"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startInlinePrice(product)}
                          className="group inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-[#E6F7FC] border border-transparent hover:border-[#B6E6F6] transition-all text-right"
                          title="اضغطي للتعديل السريع للسعر"
                        >
                          <div>
                            <p className="font-extrabold text-[#0B1622]">
                              {formatCurrency(product.price)}
                            </p>
                            {product.oldPrice && product.oldPrice > product.price && (
                              <p className="text-[11px] text-[#64748B] line-through">
                                {formatCurrency(product.oldPrice)}
                              </p>
                            )}
                          </div>
                          <DollarSign className="w-3.5 h-3.5 text-[#008BB8] opacity-60 group-hover:opacity-100" />
                        </button>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge tone={product.stock === 0 ? 'danger' : product.stock <= 5 ? 'warning' : 'success'}>
                        {product.stock === 0 ? 'نفدت الكمية' : `${product.stock} قطعة`}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={product.status}
                          onChange={async (e) => {
                            try {
                              await updateProduct(product.id, { status: e.target.value });
                              addToast('تم تحديث حالة عرض المنتج');
                            } catch (err) {
                              addToast(err?.message || 'تعذر تحديث حالة المنتج', 'error');
                            }
                          }}
                          className="rounded-xl border border-[#CBE8F5] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B1622]"
                        >
                          <option value="approved">معروض للعملاء (Approved)</option>
                          <option value="pending">قيد المراجعة (Pending)</option>
                          <option value="hidden">مخفي (Hidden)</option>
                        </select>
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="p-2 rounded-xl text-[#0B1622] hover:bg-[#E0F2FA] transition-colors"
                          title="تعديل المنتج"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (window.confirm(`هل أنتِ متأكدة من حذف "${product.name}"؟`)) {
                              try {
                                await deleteProduct(product.id);
                                addToast('تم حذف المنتج');
                              } catch (err) {
                                addToast(err?.message || 'تعذر حذف المنتج', 'error');
                              }
                            }
                          }}
                          className="p-2 rounded-xl text-[#991B1B] hover:bg-[#FEE2E2] transition-colors"
                          title="حذف المنتج"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSaveProduct} className="p-4 sm:p-7 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">اسم المنتج (بالعربية) *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2.5 text-sm text-[#0B1622]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">الاسم بالإنجليزية</label>
              <input
                type="text"
                dir="ltr"
                value={form.englishName}
                onChange={(e) => setForm({ ...form, englishName: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2.5 text-sm text-right text-[#0B1622]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">التصنيف *</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-xl border border-[#DCEBF2] bg-white px-2.5 py-2.5 text-xs sm:text-sm text-[#0B1622]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">السعر (ج.م) *</label>
              <input
                type="number"
                required
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-xl border border-[#DCEBF2] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">التكلفة (ج.م)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="0"
                value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                className="w-full rounded-xl border border-[#DCEBF2] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">قبل الخصم</label>
              <input
                type="number"
                min="0"
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                className="w-full rounded-xl border border-[#DCEBF2] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">المخزون *</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full rounded-xl border border-[#DCEBF2] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">الحجم</label>
              <input
                type="text"
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2.5 text-sm text-[#0B1622]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">شارة مميزة</label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2.5 text-sm text-[#0B1622]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">حالة الاعتماد</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3 py-2.5 text-sm text-[#0B1622]"
              >
                <option value="approved">معروض للعملاء</option>
                <option value="pending">قيد المراجعة</option>
                <option value="hidden">مخفي</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-4 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={form.image}
              alt="معاينة المنتج"
              className="w-20 h-24 rounded-xl object-cover bg-white border border-[#CBE8F5] shrink-0"
            />
            <div className="flex-1 w-full space-y-2">
              <label className="block text-xs font-bold text-[#0B1622]">
                رابط صورة المنتج أو رفع صورة
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="flex-1 min-w-0 rounded-xl border border-[#CBE8F5] bg-white px-3 py-2 text-xs text-[#0B1622]"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>رفع</span>
                </Button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1622] mb-1">وصف مختصر</label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2.5 text-sm text-[#0B1622]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1622] mb-1">الوصف الكامل</label>
            <textarea
              rows={2}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2.5 text-sm text-[#0B1622]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1622] mb-1">نوع الشعر المناسب</label>
            <input
              type="text"
              value={form.hairType}
              onChange={(e) => setForm({ ...form, hairType: e.target.value })}
              className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2.5 text-sm text-[#0B1622]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                المكونات الفعّالة (سطر لكل مكوّن)
              </label>
              <textarea
                rows={3}
                value={form.ingredients}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2 text-xs text-[#0B1622]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B1622] mb-1">
                طريقة الاستخدام (سطر لكل خطوة)
              </label>
              <textarea
                rows={3}
                value={form.usage}
                onChange={(e) => setForm({ ...form, usage: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] bg-white px-3.5 py-2 text-xs text-[#0B1622]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#DCEBF2] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="min-h-[44px]">
              إلغاء
            </Button>
            <Button type="submit" variant="primary" className="min-h-[44px]">
              {editingId ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
