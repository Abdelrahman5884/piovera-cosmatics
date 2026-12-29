import { useEffect, useState } from 'react';
import { ShoppingBag, CheckCircle2, Sparkles, Droplets, Plus, Minus, Star } from 'lucide-react';
import Modal from '../common/Modal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useLanguage } from '../../context/LanguageContext';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

export default function ProductDetailsModal({
  product: rawProduct,
  categoryName,
  onClose,
  onAddToCart,
}) {
  const { lang, isRtl, dict, localizeProduct } = useLanguage();
  const product = rawProduct ? localizeProduct(rawProduct) : null;
  const [selectedImage, setSelectedImage] = useState(rawProduct?.image || '');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (rawProduct) {
      setSelectedImage(rawProduct.image);
      setQty(1);
    }
  }, [rawProduct]);

  if (!product) return null;

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const discount = calcDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;

  return (
    <Modal isOpen={Boolean(rawProduct)} onClose={onClose} maxWidth="max-w-4xl" showHeader={false}>
      <div className="grid md:grid-cols-12">
        {/* Gallery Side */}
        <div className="md:col-span-5 bg-[#EEF7FB] p-5 sm:p-6 flex flex-col justify-between">
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[#D4E6F0]">
            <img
              src={selectedImage || product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discount > 0 && !isOutOfStock && (
              <div className="absolute top-3 start-3">
                <Badge tone="espresso">
                  {dict.products.discountPrefix} {discount}%
                </Badge>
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
                      ? 'border-[#00B2E3] ring-2 ring-[#00B2E3]/25'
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
        <div className="md:col-span-7 p-5 sm:p-7 flex flex-col text-start">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {categoryName && <Badge tone="sand">{categoryName}</Badge>}
              {product.badge && <Badge tone="gold">{product.badge}</Badge>}
              {isOutOfStock && <Badge tone="danger">{dict.products.outOfStock}</Badge>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-[#64748B] hover:text-[#111111] px-2.5 py-1 rounded-lg hover:bg-[#EEF7FB] shrink-0"
            >
              {dict.products.closeBtn}
            </button>
          </div>

          <h2 className="mt-3 text-xl sm:text-2xl font-extrabold text-[#111111] leading-snug">
            {product.name}
          </h2>
          {product.englishName && (
            <p
              className="text-xs tracking-[0.14em] uppercase text-[#008BB8] mt-1 font-medium"
              dir="ltr"
              style={{ textAlign: isRtl ? 'right' : 'left' }}
            >
              {product.englishName} • {product.size}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-[#D8EAF3]">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-extrabold text-[#111111]">
                {formatCurrency(product.price, lang)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-sm text-[#94A3B8] line-through">
                  {formatCurrency(product.oldPrice, lang)}
                </span>
              )}
            </div>
            {product.rating > 0 && (
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#007CA3] bg-[#E6F7FC] px-3 py-1 rounded-full border border-[#B6E6F6]">
                <Star className="w-3.5 h-3.5 fill-[#00B2E3] text-[#00B2E3]" />
                <span>{product.rating}</span>
                <span className="text-[#64748B]">
                  ({product.reviewsCount} {dict.products.reviewsLabel})
                </span>
              </div>
            )}
          </div>

          <p className="mt-4 text-sm text-[#475569] leading-relaxed">
            {product.fullDescription || product.shortDescription}
          </p>

          {/* Hair Type */}
          <div className="mt-4 rounded-2xl bg-[#EEF7FB]/80 border border-[#D4E6F0] p-3.5 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#008BB8] mt-0.5 shrink-0" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-[#111111]">{dict.products.suitableFor} </span>
              <span className="text-[#475569]">{product.hairType}</span>
            </div>
          </div>

          {/* Ingredients */}
          {product.ingredients?.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-bold text-[#111111] flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-[#008BB8]" />
                <span>{dict.products.keyIngredients}</span>
              </h4>
              <ul className="mt-2 grid sm:grid-cols-2 gap-1.5">
                {product.ingredients.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-sm text-[#475569]"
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
              <h4 className="text-sm font-bold text-[#111111]">{dict.products.howToUse}</h4>
              <ol className="mt-2 space-y-1.5">
                {product.usage.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#475569]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#111111] text-[#F6FAFD] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Quantity + Add to cart */}
          <div className="mt-6 pt-4 border-t border-[#D8EAF3] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {!isOutOfStock && (
              <div className="inline-flex items-center justify-between sm:justify-center rounded-xl border border-[#C6DFEC] bg-[#F6FAFD] px-2 py-1.5 gap-3">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-1.5 rounded-lg hover:bg-[#D8EAF3] text-[#111111]"
                  aria-label={dict.products.decreaseQty}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="min-w-[24px] text-center font-bold text-sm">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 10, q + 1))}
                  className="p-1.5 rounded-lg hover:bg-[#D8EAF3] text-[#111111]"
                  aria-label={dict.products.increaseQty}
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
                onAddToCart(rawProduct, qty);
                onClose();
              }}
              className="flex-1"
            >
              <ShoppingBag className="w-4 h-4 text-[#38C6F0]" />
              <span>
                {isOutOfStock
                  ? dict.products.outOfStockNow
                  : `${dict.products.addToOrderWithPrice} ${formatCurrency(product.price * qty, lang)}`}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
