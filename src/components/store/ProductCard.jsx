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

  // Interactive 3D perspective tilt on desktop pointer hover
  const cardRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), {
    stiffness: 220,
    damping: 22,
  });

  const handleMouseMove = (e) => {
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
      initial={{ opacity: 0, y: 46, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, delay: (index % 3) * 0.1, ease: LUXURY_EASE }}
      style={{ perspective: 1000 }}
    >
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -8 }}
        transition={{ duration: 0.35, ease: LUXURY_EASE }}
        className="group relative h-full flex flex-col overflow-hidden rounded-3xl bg-white border border-[#E5DACB] hover:border-[#4B83E2]/45 luxury-shadow hover:luxury-shadow-hover transition-all duration-300"
      >
        {/* Specular Light Beam Sheen on Hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 overflow-hidden"
        >
          <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer-sweep" />
        </div>

        {/* Image Showcase */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[#F4EFE6]">
          <motion.img
            src={product.image}
            alt={product.name}
            loading="lazy"
            whileHover={{ scale: 1.09, y: -4 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className={`w-full h-full object-cover ${
              isOutOfStock ? 'opacity-65 grayscale-[30%]' : ''
            }`}
          />

          {/* Subtle luxury sapphire/gold vignette on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A2233]/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          {/* Top badges */}
          <div className="absolute top-3.5 right-3.5 left-3.5 flex items-start justify-between gap-2 pointer-events-none z-10">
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
                discount > 0 && (
                  <motion.div
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Badge tone="espresso">خصم {discount}%</Badge>
                  </motion.div>
                )
              )}
              {isLowStock && <Badge tone="warning">متبقي {product.stock} فقط</Badge>}
            </div>
          </div>

          {/* Hover quick details overlay */}
          <div className="absolute inset-x-3.5 bottom-3.5 z-10 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden sm:flex justify-center">
            <button
              type="button"
              onClick={() => onOpenDetails(product)}
              className="glass-ivory w-full py-2.5 px-4 rounded-2xl border border-white/80 text-xs font-bold text-[#1A1F2B] flex items-center justify-center gap-2 hover:bg-white transition-colors shadow-lg"
            >
              <Eye className="w-4 h-4 text-[#1D4E9E]" />
              <span>معاينة المكونات وطريقة الاستخدام</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#7C6A5F]">
            <span className="font-semibold">{product.size}</span>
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

          <h3 className="mt-2 text-base sm:text-lg font-extrabold text-[#1A1F2B] leading-snug line-clamp-2 group-hover:text-[#1D4E9E] transition-colors">
            {product.name}
          </h3>

          <p className="mt-1.5 text-xs sm:text-sm text-[#6E5C52] leading-relaxed line-clamp-2 flex-1">
            {product.shortDescription}
          </p>

          {/* Price Row */}
          <div className="mt-4 pt-3.5 border-t border-[#F0E8DC] flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-extrabold text-[#1A1F2B]">
                {formatCurrency(product.price)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-xs sm:text-sm text-[#9E8D7F] line-through">
                  {formatCurrency(product.oldPrice)}
                </span>
              )}
            </div>
            {!isOutOfStock && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3B593B]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4E8A4E] animate-pulse" />
                متوفر الآن
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="mt-4 grid grid-cols-5 gap-2">
            <Button
              variant={justAdded ? 'sage' : 'primary'}
              size="sm"
              disabled={isOutOfStock}
              onClick={handleAddClick}
              className="col-span-3 py-2.5 overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {justAdded ? (
                  <motion.span
                    key="added"
                    initial={{ y: 12, opacity: 0, scale: 0.8 }}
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
                    <ShoppingBag className="w-4 h-4 text-[#D4B483]" />
                    <span>{isOutOfStock ? 'نفدت الكمية' : 'أضيفي للطلب'}</span>
                  </motion.span>
                )}
              </AnimatePresence>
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
    </motion.div>
  );
}
