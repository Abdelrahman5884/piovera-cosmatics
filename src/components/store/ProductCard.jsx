import { motion } from 'framer-motion';
import { ShoppingBag, Eye, Star, Sparkles } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { calcDiscountPercent, formatCurrency, LUXURY_EASE } from '../../utils/formatters';

export default function ProductCard({ product, categoryName, onAddToCart, onOpenDetails }) {
  const discount = calcDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: LUXURY_EASE }}
      whileHover={{ y: -6 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white border border-[#EAE0D2] luxury-shadow hover:luxury-shadow-hover transition-shadow duration-300"
    >
      {/* Image Showcase */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F4EFE6]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-107 ${
            isOutOfStock ? 'opacity-65 grayscale-[30%]' : ''
          }`}
        />

        {/* Top badges */}
        <div className="absolute top-3.5 right-3.5 left-3.5 flex items-start justify-between gap-2 pointer-events-none">
          <div className="flex flex-col gap-1.5 items-start">
            {categoryName && <Badge tone="sand">{categoryName}</Badge>}
            {product.badge && !isOutOfStock && (
              <Badge tone="gold">
                <Sparkles className="w-3 h-3" />
                {product.badge}
              </Badge>
            )}
          </div>

          <div className="flex flex-col gap-1.5 items-end">
            {isOutOfStock ? (
              <Badge tone="danger">نفدت الكمية</Badge>
            ) : (
              discount > 0 && <Badge tone="espresso">خصم {discount}%</Badge>
            )}
            {isLowStock && <Badge tone="warning">متبقي {product.stock} فقط</Badge>}
          </div>
        </div>

        {/* Hover quick details overlay */}
        <div className="absolute inset-x-3.5 bottom-3.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden sm:flex justify-center">
          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            className="glass-ivory w-full py-2.5 px-4 rounded-2xl border border-white/70 text-xs font-bold text-[#2A1F1A] flex items-center justify-center gap-2 hover:bg-white transition-colors shadow-md"
          >
            <Eye className="w-4 h-4 text-[#93703D]" />
            <span>معاينة المكونات وطريقة الاستخدام</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#7C6A5F]">
          <span className="font-medium">{product.size}</span>
          {product.rating > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#8A6633]">
              <Star className="w-3.5 h-3.5 fill-[#C6A267] text-[#C6A267]" />
              {product.rating}
              {product.reviewsCount > 0 && (
                <span className="text-[#9E8D7F] font-normal">({product.reviewsCount})</span>
              )}
            </span>
          )}
        </div>

        <h3 className="mt-2 text-base sm:text-lg font-bold text-[#2A1F1A] leading-snug line-clamp-2">
          {product.name}
        </h3>

        <p className="mt-1.5 text-xs sm:text-sm text-[#6E5C52] leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        {/* Price Row */}
        <div className="mt-4 pt-3.5 border-t border-[#F0E8DC] flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg sm:text-xl font-extrabold text-[#2A1F1A]">
              {formatCurrency(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-xs sm:text-sm text-[#9E8D7F] line-through">
                {formatCurrency(product.oldPrice)}
              </span>
            )}
          </div>
          {!isOutOfStock && (
            <span className="text-[11px] font-semibold text-[#4E634E]">متوفر الآن</span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-5 gap-2">
          <Button
            variant="primary"
            size="sm"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product)}
            className="col-span-3 py-2.5"
          >
            <ShoppingBag className="w-4 h-4 text-[#D4B483]" />
            <span>{isOutOfStock ? 'نفدت الكمية' : 'أضيفي للطلب'}</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onOpenDetails(product)}
            className="col-span-2 py-2.5"
          >
            <Eye className="w-4 h-4" />
            <span>التفاصيل</span>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
