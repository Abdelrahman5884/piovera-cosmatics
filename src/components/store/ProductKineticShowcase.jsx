import { motion } from 'framer-motion';
import { Sparkles, Eye } from 'lucide-react';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

/**
 * Continuous silk-smooth kinetic product ribbon with crisp dark-glass cards
 * and alternating vertical floating motion.
 */
export default function ProductKineticShowcase({ products = [], onSelectProduct }) {
  if (!products.length) return null;

  const track = [...products, ...products];

  return (
    <section
      aria-label="عرض متحرك لمستحضرات بيوفيرا"
      className="relative py-8 sm:py-11 bg-[#0F172A] border-y border-[#3B82F6]/25 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-white">
          <Sparkles className="w-4 h-4 text-[#F5D487] shrink-0" />
          <span>مجموعة Piovera Cosmatics في حركة حيّة</span>
        </div>
        <span className="text-xs font-semibold text-[#93C5FD] hidden sm:inline">
          اضغطي على أي منتج لمعاينة التفاصيل والمكونات
        </span>
      </div>

      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-24 z-10 bg-gradient-to-l from-[#0F172A] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-24 z-10 bg-gradient-to-r from-[#0F172A] to-transparent"
      />

      {/* Kinetic Ribbon */}
      <div dir="ltr" className="overflow-hidden py-2">
        <div className="animate-marquee-slow gap-4 sm:gap-6 px-4">
          {track.map((product, idx) => {
            const discount = calcDiscountPercent(product.price, product.oldPrice);
            const floatOffset = idx % 2 === 0 ? -6 : 6;

            return (
              <motion.button
                key={`${product.id}-${idx}`}
                type="button"
                dir="rtl"
                onClick={() => onSelectProduct?.(product)}
                animate={{ y: [0, floatOffset, 0] }}
                transition={{
                  duration: 3.8 + (idx % 3) * 0.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="group relative shrink-0 w-[250px] sm:w-[285px] rounded-2xl bg-[#1E293B] hover:bg-[#243247] border border-white/15 hover:border-[#60A5FA]/70 p-3 text-right transition-colors flex items-center gap-3.5 shadow-lg"
              >
                <div className="relative w-18 h-22 sm:w-20 sm:h-24 rounded-xl overflow-hidden bg-[#F4EFE6] shrink-0 border border-white/20">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {discount > 0 && (
                    <span className="absolute top-1 right-1 rounded-md bg-[#1D4E9E] text-white px-1.5 py-0.5 text-[10px] font-extrabold">
                      -{discount}%
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-[11px] font-bold text-[#93C5FD] truncate">
                    {product.size}
                  </p>
                  <h3 className="text-xs sm:text-sm font-extrabold text-white line-clamp-2 leading-snug">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-sm font-extrabold text-[#F5D487]">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#BFDBFE] group-hover:text-white">
                      <Eye className="w-3.5 h-3.5" />
                      معاينة
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
