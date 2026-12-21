import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ShoppingBag, Eye, Star, Sparkles, Check } from 'lucide-react';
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
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const [justAdded, setJustAdded] = useState(false);

  // Subtle 3D tilt on desktop pointer hover only (keeps mobile scroll buttery smooth)
  const cardRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), {
    stiffness: 220,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), {
    stiffness: 220,
    damping: 24,
  });

  const handleMouseMove = (e) => {
    if (e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const handleAddClick = () => {
    if (isOutOfStock) return;
    setJustAdded(true);
    onAddToCart(product);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.62, delay: (index % 3) * 0.08, ease: LUXURY_EASE }}
      style={{ perspective: 1000 }}
    >
      <motion.article
        ref={cardRef}
        onPointerMove={handleMouseMove}
        onPointerLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.32, ease: LUXURY_EASE }}
        className="group relative h-full flex flex-col overflow-hidden rounded-3xl bg-white border border-[#E2D9CC] hover:border-[#3B82F6]/45 luxury-shadow hover:luxury-shadow-hover transition-all duration-300"
      >
        {/* Specular Light Sweep on Hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 overflow-hidden"
        >
          <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep" />
        </div>

        {/* Image Showcase — Only 1 clean pill per corner so badges NEVER collide on mobile */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[#F4EFE6]">
          <motion.img
            src={product.image}
            alt={product.name}
            loading="lazy"
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.6, ease: LUXURY_EASE }}
            className={`w-full h-full object-cover ${
              isOutOfStock ? 'opacity-65 grayscale-[30%]' : ''
            }`}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          {/* Top-right: Category pill */}
          {categoryName && (
            <div className="absolute top-3 right-3 z-10 pointer-events-none max-w-[58%]">
              <Badge tone="sand" className="bg-white/95 backdrop-blur-xs shadow-xs truncate max-w-full">
                {categoryName}
              </Badge>
            </div>
          )}

          {/* Top-left: Discount or Out-of-stock pill */}
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            {isOutOfStock ? (
              <Badge tone="danger">نفدت الكمية</Badge>
            ) : (
              discount > 0 && (
                <Badge tone="espresso" className="shadow-xs">
                  خصم {discount}%
                </Badge>
              )
            )}
          </div>

          {/* Desktop hover quick details button */}
          <div className="absolute inset-x-3.5 bottom-3.5 z-10 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden sm:flex justify-center">
            <button
              type="button"
              onClick={() => onOpenDetails(product)}
              className="bg-white/95 backdrop-blur-md w-full py-2.5 px-4 rounded-2xl border border-[#E2D9CC] text-xs font-extrabold text-[#0F172A] flex items-center justify-center gap-2 hover:bg-white transition-colors shadow-lg"
            >
              <Eye className="w-4 h-4 text-[#1D4E9E]" />
              <span>معاينة المكونات وطريقة الاستخدام</span>
            </button>
          </div>
        </div>

        {/* Card Content — Spacious, high contrast, zero text overlap */}
        <div className="flex flex-col flex-1 p-4 sm:p-5">
          {/* Meta Row: Size, Rating & Highlight Tag */}
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#475569]">{product.size}</span>
              {product.badge && !isOutOfStock && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] text-[#1D4E9E] border border-[#BFDBFE] px-2 py-0.5 text-[11px] font-bold">
                  <Sparkles className="w-3 h-3" />
                  {product.badge}
                </span>
              )}
            </div>

            {product.rating > 0 && (
              <span className="inline-flex items-center gap-1 font-bold text-[#92400E]">
                <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                {product.rating}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug line-clamp-2 group-hover:text-[#1D4E9E] transition-colors">
            {product.name}
          </h3>

          <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-2 flex-1">
            {product.shortDescription}
          </p>

          {/* Price & Availability Row */}
          <div className="mt-4 pt-3.5 border-t border-[#EFE8DE] flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                {formatCurrency(product.price)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-xs sm:text-sm text-[#64748B] line-through">
                  {formatCurrency(product.oldPrice)}
                </span>
              )}
            </div>

            {isLowStock ? (
              <Badge tone="warning">متبقي {product.stock}</Badge>
            ) : (
              !isOutOfStock && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#166534]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                  متوفر
                </span>
              )
            )}
          </div>

          {/* Spacious Touch-Friendly Action Buttons */}
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant={justAdded ? 'sage' : 'primary'}
              size="sm"
              disabled={isOutOfStock}
              onClick={handleAddClick}
              className="flex-1 min-h-[44px] whitespace-nowrap overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {justAdded ? (
                  <motion.span
                    key="added"
                    initial={{ y: 12, opacity: 0, scale: 0.85 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>تمت الإضافة</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="add"
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#F5D487]" />
                    <span>{isOutOfStock ? 'نفدت الكمية' : 'أضيفي للطلب'}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenDetails(product)}
              className="min-h-[44px] px-4 whitespace-nowrap shrink-0"
            >
              <Eye className="w-4 h-4" />
              <span>التفاصيل</span>
            </Button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
