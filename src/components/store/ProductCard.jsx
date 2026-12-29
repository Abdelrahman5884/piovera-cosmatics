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
import { useLanguage } from '../../context/LanguageContext';
import { calcDiscountPercent, formatCurrency, LUXURY_EASE } from '../../utils/formatters';

export default function ProductCard({
  product: rawProduct,
  categoryName,
  index = 0,
  onAddToCart,
  onOpenDetails,
}) {
  const { lang, dict, localizeProduct } = useLanguage();
  const product = localizeProduct(rawProduct);
  const discount = calcDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;
  const [justAdded, setJustAdded] = useState(false);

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

  const spotlightBg = useMotionTemplate`radial-gradient(320px circle at ${spotX}% ${spotY}%, rgba(0, 178, 227, 0.14), transparent 72%)`;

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
    onAddToCart(rawProduct);
    setTimeout(() => setJustAdded(false), 1150);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, y: 16 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay: (index % 2) * 0.06, ease: LUXURY_EASE }}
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
        className="group relative h-full flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] hover:border-[#00B2E3]/65 luxury-shadow hover:luxury-shadow-hover transition-colors duration-300"
      >
        {/* Interactive Piovera Cyan Spotlight Following Cursor */}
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

        {/* Clean Studio Bottle Frame */}
        <div className="relative aspect-square sm:aspect-[4/5] overflow-hidden bg-[#F2F8FB]">
          <motion.img
            src={product.image}
            alt={product.name}
            loading="lazy"
            initial={{ scale: 1.12 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ scale: 1.07, y: -4 }}
            transition={{ duration: 0.85, ease: LUXURY_EASE }}
            className={`w-full h-full object-cover ${
              isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''
            }`}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1622]/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          <div className="absolute top-3 end-3 z-10 pointer-events-none">
            {isOutOfStock ? (
              <Badge tone="danger">{dict.products.outOfStock}</Badge>
            ) : (
              discount > 0 && (
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Badge tone="gold" className="shadow-xs">
                    -{discount}%
                  </Badge>
                </motion.div>
              )
            )}
          </div>

          <div className="absolute inset-x-3.5 bottom-3.5 z-10 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden sm:flex justify-center">
            <button
              type="button"
              onClick={() => onOpenDetails(rawProduct)}
              className="bg-white/95 backdrop-blur-md w-full py-2.5 px-4 rounded-xl border border-[#DCEBF2] text-xs font-extrabold text-[#111111] flex items-center justify-center gap-2 hover:bg-white shadow-lg"
            >
              <Eye className="w-4 h-4 text-[#00B2E3]" />
              <span>{dict.products.quickView}</span>
            </button>
          </div>
        </div>

        {/* Clean Card Body */}
        <div className="relative z-10 flex flex-col flex-1 p-2.5 sm:p-5 text-start">
          <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-xs text-[#64748B]">
            <span className="font-bold text-[#008BB8] truncate">{categoryName || product.size}</span>
            <span className="font-semibold shrink-0">{product.size}</span>
          </div>

          <h3 className="mt-1 sm:mt-2 text-xs sm:text-lg font-extrabold text-[#111111] leading-snug line-clamp-2 group-hover:text-[#008BB8] transition-colors">
            {product.name}
          </h3>

          <p className="hidden sm:block mt-1.5 text-sm text-[#475569] leading-relaxed line-clamp-2 flex-1">
            {product.shortDescription}
          </p>

          <div className="mt-auto pt-2.5 sm:mt-4 sm:pt-3.5 border-t border-[#EBF4F8] flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:gap-2.5">
            <span className="text-sm sm:text-xl font-extrabold text-[#111111]">
              {formatCurrency(product.price, lang)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-[11px] sm:text-sm text-[#94A3B8] line-through">
                {formatCurrency(product.oldPrice, lang)}
              </span>
            )}
          </div>

          <div className="mt-2.5 sm:mt-4 flex items-center gap-1.5 sm:gap-2">
            <div className="relative flex-1 min-w-0">
              <AnimatePresence>
                {justAdded && (
                  <motion.span
                    initial={{ scale: 0.85, opacity: 0.7 }}
                    animate={{ scale: 1.18, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#00B2E3]"
                  />
                )}
              </AnimatePresence>

              <Button
                variant={justAdded ? 'gold' : 'primary'}
                size="sm"
                disabled={isOutOfStock}
                onClick={handleAddClick}
                className="w-full min-h-[36px] sm:min-h-[44px] px-2 sm:px-3.5 text-[11px] sm:text-xs whitespace-nowrap overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {justAdded ? (
                    <motion.span
                      key="added"
                      initial={{ y: 12, opacity: 0, scale: 0.8 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ y: -12, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                      className="inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span>{dict.products.addedShort}</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="inline-flex items-center gap-1 sm:gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#38C6F0] shrink-0" />
                      <span className="sm:hidden">
                        {isOutOfStock ? dict.products.outOfStockShort : dict.products.addShort}
                      </span>
                      <span className="hidden sm:inline">
                        {isOutOfStock ? dict.products.outOfStock : dict.products.addToOrder}
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenDetails(rawProduct)}
              aria-label={dict.products.details}
              className="min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3.5 whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{dict.products.details}</span>
            </Button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
