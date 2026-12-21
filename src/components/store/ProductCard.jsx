import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Eye, Check } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { calcDiscountPercent, formatCurrency, LUXURY_EASE } from '../../utils/formatters';

export default function ProductCard({
  product,
  categoryName,
  index = 0,
  onAddToCart,
  onOpenDetails,
}) {
  const discount = calcDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;
  const [justAdded, setJustAdded] = useState(false);

  const handleAddClick = () => {
    if (isOutOfStock) return;
    setJustAdded(true);
    onAddToCart(product);
    setTimeout(() => setJustAdded(false), 1000);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.07, ease: LUXURY_EASE }}
      whileHover={{ y: -4 }}
      className="group flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-[#E6E2DC] hover:border-[#1D4E9E]/35 luxury-shadow hover:luxury-shadow-hover transition-all duration-300"
    >
      {/* Balanced Photo Frame (square-ish on mobile, 4/5 on desktop) */}
      <div className="relative aspect-[4/4] sm:aspect-[4/5] overflow-hidden bg-[#F3F4F6]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''
          }`}
        />

        {/* Single Clean Discount / Stock Badge */}
        <div className="absolute top-3 left-3 pointer-events-none">
          {isOutOfStock ? (
            <Badge tone="danger">نفدت الكمية</Badge>
          ) : (
            discount > 0 && <Badge tone="sapphire">-{discount}%</Badge>
          )}
        </div>
      </div>

      {/* Minimal, Crisp Content */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="font-bold text-[#1D4E9E]">{categoryName || product.size}</span>
          <span className="font-semibold">{product.size}</span>
        </div>

        <h3 className="mt-2 text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug line-clamp-2">
          {product.name}
        </h3>

        <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        {/* Price */}
        <div className="mt-4 pt-3.5 border-t border-[#F1F5F9] flex items-baseline gap-2.5">
          <span className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
            {formatCurrency(product.price)}
          </span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-xs sm:text-sm text-[#94A3B8] line-through">
              {formatCurrency(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Clean Action Row */}
        <div className="mt-4 flex items-center gap-2">
          <Button
            variant={justAdded ? 'sapphire' : 'primary'}
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddClick}
            className="flex-1 min-h-[44px] whitespace-nowrap"
          >
            <AnimatePresence mode="wait" initial={false}>
              {justAdded ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>تمت الإضافة</span>
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'نفدت الكمية' : 'أضيفي للطلب'}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => onOpenDetails(product)}
            className="min-h-[44px] px-3.5 whitespace-nowrap shrink-0"
          >
            <Eye className="w-4 h-4" />
            <span>التفاصيل</span>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
