import { useEffect, useState } from 'react';
import { ShoppingBag, CheckCircle2, Sparkles, Droplets, Plus, Minus, Star } from 'lucide-react';
import Modal from '../common/Modal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

export default function ProductDetailsModal({ product, categoryName, onClose, onAddToCart }) {
  const [selectedImage, setSelectedImage] = useState(product?.image || '');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const discount = calcDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;

  return (
    <Modal isOpen={Boolean(product)} onClose={onClose} maxWidth="max-w-4xl" showHeader={false}>
      <div className="grid md:grid-cols-12">
        {/* Gallery Side */}
        <div className="md:col-span-5 bg-[#F4EFE6] p-5 sm:p-6 flex flex-col justify-between">
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[#E5DACB]">
            <img
              src={selectedImage || product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discount > 0 && !isOutOfStock && (
              <div className="absolute top-3 right-3">
                <Badge tone="espresso">خصم {discount}%</Badge>
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="mt-3.5 flex items-center gap-2.5">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === img
                      ? 'border-[#B9935A] ring-2 ring-[#B9935A]/25'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Side */}
        <div className="md:col-span-7 p-5 sm:p-7 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {categoryName && <Badge tone="sand">{categoryName}</Badge>}
              {product.badge && <Badge tone="gold">{product.badge}</Badge>}
              {isOutOfStock && <Badge tone="danger">نفدت الكمية</Badge>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-[#7C6A5F] hover:text-[#2A1F1A] px-2.5 py-1 rounded-lg hover:bg-[#F4EFE6]"
            >
              إغلاق ✕
            </button>
          </div>

          <h2 className="mt-3 text-xl sm:text-2xl font-extrabold text-[#2A1F1A] leading-snug">
            {product.name}
          </h2>
          {product.englishName && (
            <p
              className="text-xs tracking-[0.14em] uppercase text-[#93703D] mt-1 font-medium"
              dir="ltr"
              style={{ textAlign: 'right' }}
            >
              {product.englishName} • {product.size}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-[#EAE0D2]">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-extrabold text-[#2A1F1A]">
                {formatCurrency(product.price)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-sm text-[#9E8D7F] line-through">
                  {formatCurrency(product.oldPrice)}
                </span>
              )}
            </div>
            {product.rating > 0 && (
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A6633] bg-[#FAF4E8] px-3 py-1 rounded-full border border-[#EADBC1]">
                <Star className="w-3.5 h-3.5 fill-[#C6A267] text-[#C6A267]" />
                <span>{product.rating}</span>
                <span className="text-[#7C6A5F]">({product.reviewsCount} تقييم)</span>
              </div>
            )}
          </div>

          <p className="mt-4 text-sm text-[#5A483E] leading-relaxed">
            {product.fullDescription || product.shortDescription}
          </p>

          {/* Hair Type */}
          <div className="mt-4 rounded-2xl bg-[#F4EFE6]/80 border border-[#E6DACB] p-3.5 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#93703D] mt-0.5 shrink-0" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-[#2A1F1A]">مناسب لـ: </span>
              <span className="text-[#5A483E]">{product.hairType}</span>
            </div>
          </div>

          {/* Ingredients */}
          {product.ingredients?.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-bold text-[#2A1F1A] flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-[#93703D]" />
                <span>أبرز المكونات الفعّالة</span>
              </h4>
              <ul className="mt-2 grid sm:grid-cols-2 gap-1.5">
                {product.ingredients.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-sm text-[#5A483E]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#5E6F5E] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Usage */}
          {product.usage?.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-bold text-[#2A1F1A]">طريقة الاستخدام</h4>
              <ol className="mt-2 space-y-1.5">
                {product.usage.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#5A483E]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#2A1F1A] text-[#FAF7F2] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Quantity + Add to cart */}
          <div className="mt-6 pt-4 border-t border-[#EAE0D2] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {!isOutOfStock && (
              <div className="inline-flex items-center justify-between sm:justify-center rounded-xl border border-[#DDD0BC] bg-[#FAF7F2] px-2 py-1.5 gap-3">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-1.5 rounded-lg hover:bg-[#EAE0D2] text-[#2A1F1A]"
                  aria-label="تقليل الكمية"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="min-w-[24px] text-center font-bold text-sm">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 10, q + 1))}
                  className="p-1.5 rounded-lg hover:bg-[#EAE0D2] text-[#2A1F1A]"
                  aria-label="زيادة الكمية"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              disabled={isOutOfStock}
              onClick={() => {
                onAddToCart(product, qty);
                onClose();
              }}
              className="flex-1"
            >
              <ShoppingBag className="w-4 h-4 text-[#D4B483]" />
              <span>
                {isOutOfStock
                  ? 'نفدت الكمية حالياً'
                  : `أضيفي إلى الطلب • ${formatCurrency(product.price * qty)}`}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
