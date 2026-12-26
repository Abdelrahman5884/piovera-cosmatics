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
  hairType: 'Ø¬Ù…ÙŠØ¹ Ø£Ù†ÙˆØ§Ø¹ Ø§Ù„Ø´Ø¹Ø±',
  size: '200 Ù…Ù„',
  price: '',
  oldPrice: '',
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

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      addToast('ÙŠØ±Ø¬Ù‰ Ø¥Ø¯Ø®Ø§Ù„ Ø§Ø³Ù… Ø§Ù„Ù…Ù†ØªØ¬ ÙˆØ§Ù„Ø³Ø¹Ø±', 'error');
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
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

    if (editingId) {
      updateProduct(editingId, payload);
      addToast('ØªÙ… ØªØ­Ø¯ÙŠØ« Ø§Ù„Ù…Ù†ØªØ¬ Ø¨Ù†Ø¬Ø§Ø­');
    } else {
      createProduct(payload);
      addToast('ØªÙ…Øª Ø¥Ø¶Ø§ÙØ© Ø§Ù„Ù…Ù†ØªØ¬ Ø¨Ù†Ø¬Ø§Ø­');
    }
    setModalOpen(false);
  };

  const startInlinePrice = (p) => {
    setInlinePriceId(p.id);
    setInlinePrice(String(p.price));
    setInlineOldPrice(p.oldPrice ? String(p.oldPrice) : '');
  };

  const saveInlinePrice = (id) => {
    const priceNum = Number(inlinePrice);
    if (!priceNum || priceNum <= 0) {
      addToast('Ø£Ø¯Ø®Ù„ÙŠ Ø³Ø¹Ø±Ø§Ù‹ ØµØ§Ù„Ø­Ø§Ù‹ Ø£ÙƒØ¨Ø± Ù…Ù† ØµÙØ±', 'error');
      return;
    }
    const oldNum = inlineOldPrice ? Number(inlineOldPrice) : null;
    updateProduct(id, { price: priceNum, oldPrice: oldNum });
    setInlinePriceId(null);
    addToast('ØªÙ… ØªØ­Ø¯ÙŠØ« Ø§Ù„Ø³Ø¹Ø± ÙˆØ§Ù†Ø¹ÙƒØ³ ÙÙˆØ±Ø§Ù‹ ÙÙŠ Ø§Ù„Ù…ØªØ¬Ø±');
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-5 shadow-xs">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-[#121212]">
            Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª ÙˆØ§Ù„Ø§Ø¹ØªÙ…Ø§Ø¯ ({products.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
            Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª Ø¨Ø­Ø§Ù„Ø© Â«Ù…Ø¹Ø±ÙˆØ¶ Ù„Ù„Ø¹Ù…Ù„Ø§Ø¡Â» ÙÙ‚Ø· ØªØ¸Ù‡Ø± ÙÙŠ Ø§Ù„Ù…ØªØ¬Ø± Ø§Ù„Ø¹Ø§Ù…. ÙŠÙ…ÙƒÙ†Ùƒ ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ø³Ø¹Ø± Ù„Ø­Ø¸ÙŠØ§Ù‹.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate} className="w-full sm:w-auto min-h-[44px]">
          <Plus className="w-4 h-4 text-[#38C6F0]" />
          <span>Ø¥Ø¶Ø§ÙØ© Ù…Ù†ØªØ¬ Ø¬Ø¯ÙŠØ¯</span>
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
              className="rounded-2xl bg-white border border-[#E8E1D5] p-4 shadow-xs space-y-3.5"
            >
              <div className="flex items-start gap-3">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-20 rounded-xl object-cover bg-[#EEF7FB] border border-[#E8E1D5] shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    <Badge tone={product.stock === 0 ? 'danger' : product.stock <= 5 ? 'warning' : 'success'}>
                      {product.stock === 0 ? 'Ù†ÙØ¯' : `${product.stock} Ù‚Ø·Ø¹Ø©`}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#121212] leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#64748B]">
                    {catMap.get(product.categoryId) || 'ØºÙŠØ± Ù…ØµÙ†Ù'} â€¢ {product.size}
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
                          Ø§Ù„Ø³Ø¹Ø± Ø§Ù„Ø­Ø§Ù„ÙŠ
                        </label>
                        <input
                          type="number"
                          value={inlinePrice}
                          onChange={(e) => setInlinePrice(e.target.value)}
                          className="w-full rounded-lg border border-[#00B2E3] bg-white px-2.5 py-2 text-sm font-extrabold text-[#121212]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#64748B] mb-1">
                          Ù‚Ø¨Ù„ Ø§Ù„Ø®ØµÙ…
                        </label>
                        <input
                          type="number"
                          value={inlineOldPrice}
                          onChange={(e) => setInlineOldPrice(e.target.value)}
                          className="w-full rounded-lg border border-[#D8CEC0] bg-white px-2.5 py-2 text-sm text-[#121212]"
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
                        <span>Ø­ÙØ¸ Ø§Ù„Ø³Ø¹Ø±</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setInlinePriceId(null)}
                        className="min-h-[38px]"
                      >
                        Ø¥Ù„ØºØ§Ø¡
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-extrabold text-[#121212]">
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
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#D8CEC0] px-2.5 py-1.5 text-xs font-bold text-[#008BB8]"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ø³Ø¹Ø±</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Status Selector + Edit / Delete */}
              <div className="flex items-center gap-2">
                <select
                  value={product.status}
                  onChange={(e) => {
                    updateProduct(product.id, { status: e.target.value });
                    addToast('ØªÙ… ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø¹Ø±Ø¶ Ø§Ù„Ù…Ù†ØªØ¬');
                  }}
                  className="flex-1 min-h-[42px] rounded-xl border border-[#D8CEC0] bg-white px-3 py-2 text-xs font-bold text-[#121212]"
                >
                  <option value="approved">Ù…Ø¹Ø±ÙˆØ¶ Ù„Ù„Ø¹Ù…Ù„Ø§Ø¡</option>
                  <option value="pending">Ù‚ÙŠØ¯ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©</option>
                  <option value="hidden">Ù…Ø®ÙÙŠ</option>
                </select>

                <button
                  type="button"
                  onClick={() => openEdit(product)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#F3EFE8] text-[#121212] hover:bg-[#E6DDD0] border border-[#E8E1D5]"
                  title="ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ù…Ù†ØªØ¬"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Ù‡Ù„ Ø£Ù†ØªÙ Ù…ØªØ£ÙƒØ¯Ø© Ù…Ù† Ø­Ø°Ù "${product.name}"ØŸ`)) {
                      deleteProduct(product.id);
                      addToast('ØªÙ… Ø­Ø°Ù Ø§Ù„Ù…Ù†ØªØ¬');
                    }
                  }}
                  className="min-h-[42px] px-3 rounded-xl bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]"
                  title="Ø­Ø°Ù Ø§Ù„Ù…Ù†ØªØ¬"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* DESKTOP VIEW: Structured Table (hidden lg:block) */}
      <div className="hidden lg:block rounded-3xl bg-white border border-[#E8E1D5] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#F6FAFD] text-xs font-extrabold text-[#64748B] border-b border-[#E8E1D5]">
                <th className="py-3.5 px-4">Ø§Ù„Ù…Ù†ØªØ¬</th>
                <th className="py-3.5 px-4">Ø§Ù„ØªØµÙ†ÙŠÙ</th>
                <th className="py-3.5 px-4">Ø§Ù„Ø³Ø¹Ø± (ØªØ¹Ø¯ÙŠÙ„ Ø³Ø±ÙŠØ¹)</th>
                <th className="py-3.5 px-4">Ø§Ù„Ù…Ø®Ø²ÙˆÙ†</th>
                <th className="py-3.5 px-4">Ø­Ø§Ù„Ø© Ø§Ù„Ø¹Ø±Ø¶ ÙˆØ§Ù„Ø§Ø¹ØªÙ…Ø§Ø¯</th>
                <th className="py-3.5 px-4 text-center">Ø¥Ø¬Ø±Ø§Ø¡Ø§Øª</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DE] text-sm">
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
                          className="w-12 h-14 rounded-xl object-cover bg-[#EEF7FB] border border-[#E8E1D5] shrink-0"
                        />
                        <div>
                          <p className="font-bold text-[#121212]">{product.name}</p>
                          <p className="text-xs text-[#64748B]">{product.size}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs font-bold text-[#334155]">
                      {catMap.get(product.categoryId) || 'ØºÙŠØ± Ù…ØµÙ†Ù'}
                    </td>

                    <td className="py-3.5 px-4">
                      {isEditingPrice ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={inlinePrice}
                            onChange={(e) => setInlinePrice(e.target.value)}
                            placeholder="Ø§Ù„Ø³Ø¹Ø±"
                            className="w-20 rounded-lg border border-[#00B2E3] px-2 py-1 text-xs font-bold bg-white"
                          />
                          <input
                            type="number"
                            value={inlineOldPrice}
                            onChange={(e) => setInlineOldPrice(e.target.value)}
                            placeholder="Ù‚Ø¨Ù„ Ø§Ù„Ø®ØµÙ…"
                            className="w-20 rounded-lg border border-[#D8CEC0] px-2 py-1 text-xs bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => saveInlinePrice(product.id)}
                            className="p-1.5 rounded-lg bg-[#166534] text-white"
                            title="Ø­ÙØ¸ Ø§Ù„Ø³Ø¹Ø±"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setInlinePriceId(null)}
                            className="p-1.5 rounded-lg bg-[#E6DDD0] text-[#121212]"
                            title="Ø¥Ù„ØºØ§Ø¡"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startInlinePrice(product)}
                          className="group inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-[#E6F7FC] border border-transparent hover:border-[#B6E6F6] transition-all text-right"
                          title="Ø§Ø¶ØºØ·ÙŠ Ù„Ù„ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ø³Ø±ÙŠØ¹ Ù„Ù„Ø³Ø¹Ø±"
                        >
                          <div>
                            <p className="font-extrabold text-[#121212]">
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
                        {product.stock === 0 ? 'Ù†ÙØ¯Øª Ø§Ù„ÙƒÙ…ÙŠØ©' : `${product.stock} Ù‚Ø·Ø¹Ø©`}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={product.status}
                          onChange={(e) => {
                            updateProduct(product.id, { status: e.target.value });
                            addToast('ØªÙ… ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø¹Ø±Ø¶ Ø§Ù„Ù…Ù†ØªØ¬');
                          }}
                          className="rounded-xl border border-[#D8CEC0] bg-white px-2.5 py-1.5 text-xs font-bold text-[#121212]"
                        >
                          <option value="approved">Ù…Ø¹Ø±ÙˆØ¶ Ù„Ù„Ø¹Ù…Ù„Ø§Ø¡ (Approved)</option>
                          <option value="pending">Ù‚ÙŠØ¯ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø© (Pending)</option>
                          <option value="hidden">Ù…Ø®ÙÙŠ (Hidden)</option>
                        </select>
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="p-2 rounded-xl text-[#121212] hover:bg-[#E6DDD0] transition-colors"
                          title="ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ù…Ù†ØªØ¬"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Ù‡Ù„ Ø£Ù†ØªÙ Ù…ØªØ£ÙƒØ¯Ø© Ù…Ù† Ø­Ø°Ù "${product.name}"ØŸ`)) {
                              deleteProduct(product.id);
                              addToast('ØªÙ… Ø­Ø°Ù Ø§Ù„Ù…Ù†ØªØ¬');
                            }
                          }}
                          className="p-2 rounded-xl text-[#991B1B] hover:bg-[#FEE2E2] transition-colors"
                          title="Ø­Ø°Ù Ø§Ù„Ù…Ù†ØªØ¬"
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
        title={editingId ? 'ØªØ¹Ø¯ÙŠÙ„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ù…Ù†ØªØ¬' : 'Ø¥Ø¶Ø§ÙØ© Ù…Ù†ØªØ¬ Ø¬Ø¯ÙŠØ¯'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSaveProduct} className="p-4 sm:p-7 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø§Ø³Ù… Ø§Ù„Ù…Ù†ØªØ¬ (Ø¨Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©) *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø§Ù„Ø§Ø³Ù… Ø¨Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©</label>
              <input
                type="text"
                dir="ltr"
                value={form.englishName}
                onChange={(e) => setForm({ ...form, englishName: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-right text-[#121212]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø§Ù„ØªØµÙ†ÙŠÙ *</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-2.5 py-2.5 text-xs sm:text-sm text-[#121212]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø§Ù„Ø³Ø¹Ø± (Ø¬.Ù…) *</label>
              <input
                type="number"
                required
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm text-[#121212]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ù‚Ø¨Ù„ Ø§Ù„Ø®ØµÙ…</label>
              <input
                type="number"
                min="0"
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm text-[#121212]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø§Ù„Ù…Ø®Ø²ÙˆÙ† *</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm text-[#121212]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø§Ù„Ø­Ø¬Ù…</label>
              <input
                type="text"
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø´Ø§Ø±Ø© Ù…Ù…ÙŠØ²Ø©</label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">Ø­Ø§Ù„Ø© Ø§Ù„Ø§Ø¹ØªÙ…Ø§Ø¯</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3 py-2.5 text-sm text-[#121212]"
              >
                <option value="approved">Ù…Ø¹Ø±ÙˆØ¶ Ù„Ù„Ø¹Ù…Ù„Ø§Ø¡</option>
                <option value="pending">Ù‚ÙŠØ¯ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©</option>
                <option value="hidden">Ù…Ø®ÙÙŠ</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F6FAFD] border border-[#E8E1D5] p-4 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={form.image}
              alt="Ù…Ø¹Ø§ÙŠÙ†Ø© Ø§Ù„Ù…Ù†ØªØ¬"
              className="w-20 h-24 rounded-xl object-cover bg-white border border-[#D8CEC0] shrink-0"
            />
            <div className="flex-1 w-full space-y-2">
              <label className="block text-xs font-bold text-[#121212]">
                Ø±Ø§Ø¨Ø· ØµÙˆØ±Ø© Ø§Ù„Ù…Ù†ØªØ¬ Ø£Ùˆ Ø±ÙØ¹ ØµÙˆØ±Ø©
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="flex-1 min-w-0 rounded-xl border border-[#D8CEC0] bg-white px-3 py-2 text-xs text-[#121212]"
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
                  <span>Ø±ÙØ¹</span>
                </Button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#121212] mb-1">ÙˆØµÙ Ù…Ø®ØªØµØ±</label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#121212] mb-1">Ø§Ù„ÙˆØµÙ Ø§Ù„ÙƒØ§Ù…Ù„</label>
            <textarea
              rows={2}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#121212] mb-1">Ù†ÙˆØ¹ Ø§Ù„Ø´Ø¹Ø± Ø§Ù„Ù…Ù†Ø§Ø³Ø¨</label>
            <input
              type="text"
              value={form.hairType}
              onChange={(e) => setForm({ ...form, hairType: e.target.value })}
              className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#121212]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">
                Ø§Ù„Ù…ÙƒÙˆÙ†Ø§Øª Ø§Ù„ÙØ¹Ù‘Ø§Ù„Ø© (Ø³Ø·Ø± Ù„ÙƒÙ„ Ù…ÙƒÙˆÙ‘Ù†)
              </label>
              <textarea
                rows={3}
                value={form.ingredients}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2 text-xs text-[#121212]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1">
                Ø·Ø±ÙŠÙ‚Ø© Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù… (Ø³Ø·Ø± Ù„ÙƒÙ„ Ø®Ø·ÙˆØ©)
              </label>
              <textarea
                rows={3}
                value={form.usage}
                onChange={(e) => setForm({ ...form, usage: e.target.value })}
                className="w-full rounded-xl border border-[#D8CEC0] bg-white px-3.5 py-2 text-xs text-[#121212]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8E1D5] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="min-h-[44px]">
              Ø¥Ù„ØºØ§Ø¡
            </Button>
            <Button type="submit" variant="primary" className="min-h-[44px]">
              {editingId ? 'Ø­ÙØ¸ Ø§Ù„ØªØ¹Ø¯ÙŠÙ„Ø§Øª' : 'Ø¥Ø¶Ø§ÙØ© Ø§Ù„Ù…Ù†ØªØ¬'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
