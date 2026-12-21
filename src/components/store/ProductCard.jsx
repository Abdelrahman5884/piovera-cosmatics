import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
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

  // Interactive 3D perspective tilt + cursor-tracking sapphire spotlight (desktop pointer)
  const cardRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), {
    stiffness: 200,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), {
    stiffness: 200,
    damping: 22,
  });

  const spotlightBg = useMotionTemplate`radial-gradient(320px circle at ${spotX}% ${spotY}%, rgba(29, 78, 158, 0.14), transparent 72%)`;

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    mx.set(relX - 0.5);
    my.set(relY - 0.5);
    spotX.set(relX * 100);
    spotY.set(relY * 100);
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const handleAddClick = () => {
    if (isOutOfStock) return;
    setJustAdded(true);
    onAddToCart(product);
    setTimeout(() => setJustAdded(false), 1150);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 54, scale: 0.9, rotateX: 10 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.72, delay: (index % 3) * 0.09, ease: LUXURY_EASE }}
      style={{ perspective: 1100 }}
    >
      <motion.article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -8 }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.35, ease: LUXURY_EASE }}
        className="group relative h-full flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-[#E6E2DC] hover:border-[#1D4E9E]/55 luxury-shadow hover:luxury-shadow-hover transition-colors duration-300"
      >
        {/* Interactive Sapphire Spotlight Following Cursor */}
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBg }}
          className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* Diagonal Specular Sheen on Hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 overflow-hidden"
        >
          <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer-sweep" />
        </div>

        {/* Photo Frame with Cinematic Lens Zoom-Settle Entrance + Hover Float */}
        <div className="relative aspect-[4/4] sm:aspect-[4/5] overflow-hidden bg-[#F3F4F6]">
          <motion.img
            src={product.image}
            alt={product.name}
            loading="lazy"
            initial={{ scale: 1.18 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ scale: 1.09, y: -4 }}
            transition={{ duration: 0.85, ease: LUXURY_EASE }}
            className={`w-full h-full object-cover ${
              isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''
            }`}
          />

          {/* Subtle dark vignette on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          {/* Single Clean Discount / Stock Badge */}
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            {isOutOfStock ? (
              <Badge tone="danger">نفدت الكمية</Badge>
            ) : (
              discount > 0 && (
                <motion.div
                  whileHover={{ scale: 1.08 }}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Badge tone="sapphire" className="shadow-xs">
                    -{discount}%
                  </Badge>
                </motion.div>
              )
            )}
          </div>

          {/* Floating Quick Preview Bar Sliding Up on Hover (Desktop) */}
          <div className="absolute inset-x-3.5 bottom-3.5 z-10 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden sm:flex justify-center">
            <button
              type="button"
              onClick={() => onOpenDetails(product)}
              className="bg-white/95 backdrop-blur-md w-full py-2.5 px-4 rounded-xl border border-[#E2E8F0] text-xs font-extrabold text-[#0F172A] flex items-center justify-center gap-2 hover:bg-white shadow-lg"
            >
              <Eye className="w-4 h-4 text-[#1D4E9E]" />
              <span>معاينة سريعة</span>
            </button>
          </div>
        </div>

        {/* Clean Card Body */}
        <div className="relative z-10 flex flex-col flex-1 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
            <span className="font-bold text-[#1D4E9E]">{categoryName || product.size}</span>
            <span className="font-semibold">{product.size}</span>
          </div>

          <h3 className="mt-2 text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug line-clamp-2 group-hover:text-[#1D4E9E] transition-colors">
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

          {/* Action Row with Tactile Pulse Burst on Add */}
          <div className="mt-4 flex items-center gap-2">
            <div className="relative flex-1">
              <AnimatePresence>
                {justAdded && (
                  <motion.span
                    initial={{ scale: 0.85, opacity: 0.7 }}
                    animate={{ scale: 1.18, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#1D4E9E]"
                  />
                )}
              </AnimatePresence>

              <Button
                variant={justAdded ? 'sapphire' : 'primary'}
                size="sm"
                disabled={isOutOfStock}
                onClick={handleAddClick}
                className="w-full min-h-[44px] whitespace-nowrap overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {justAdded ? (
                    <motion.span
                      key="added"
                      initial={{ y: 12, opacity: 0, scale: 0.8 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ y: -12, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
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
                      transition={{ duration: 0.22 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{isOutOfStock ? 'نفدت الكمية' : 'أضيفي للطلب'}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </div>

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
    </motion.div>
  );
}
