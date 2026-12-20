import { motion } from 'framer-motion';
import { Sparkles, Eye } from 'lucide-react';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

/**
 * Continuous silk-smooth kinetic product ribbon with alternating vertical wave motion.
 * GPU-accelerated (translate3d) for buttery 60fps on mobile phones and desktop.
 */
export default function ProductKineticShowcase({ products = [], onSelectProduct }) {
  if (!products.length) return null;

  // Duplicate list for seamless infinite loop
  const track = [...products, ...products];

  return (
    <section
      aria-label="عرض متحرك لمستحضرات بيوفيرا"
      className="relative py-8 sm:py-11 bg-gradient-to-l from-[#182234] via-[#222B3B] to-[#261D19] border-y border-[#B9935A]/30 overflow-hidden"
    >
      {/* Subtle label */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#E6C896]">
          <Sparkles className="w-4 h-4 text-[#6FA3F7]" />
          <span>استعراض تفاعلي لمجموعة Piovera Cosmatics</span>
        </div>
        <span className="text-[11px] text-[#B8C4D8] hidden sm:inline">
          مرّري أو اضغطي على أي عبوة لاستكشاف المكونات
        </span>
      </div>

      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 z-10 bg-gradient-to-l from-[#182234] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 z-10 bg-gradient-to-r from-[#261D19] to-transparent"
      />

      {/* Kinetic Ribbon */}
      <div dir="ltr" className="overflow-hidden">
        <div className="animate-marquee-slow gap-4 sm:gap-6 px-4">
          {track.map((product, idx) => {
            const discount = calcDiscountPercent(product.price, product.oldPrice);
            const floatOffset = idx % 2 === 0 ? -7 : 7;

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
                whileHover={{ scale: 1.05, y: -6 }}
                whileTap={{ scale: 0.97 }}
                className="group relative shrink-0 w-[235px] sm:w-[270px] rounded-2xl bg-white/8 hover:bg-white/14 backdrop-blur-md border border-white/14 hover:border-[#6FA3F7]/60 p-3 text-right transition-colors flex items-center gap-3.5 shadow-lg"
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

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[10px] font-bold text-[#9EC2FA] truncate">
                    {product.size}
                  </p>
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#FAF7F2] line-clamp-2 leading-snug">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-extrabold text-[#E6C896]">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9EC2FA] group-hover:text-white">
                      <Eye className="w-3 h-3" />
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
