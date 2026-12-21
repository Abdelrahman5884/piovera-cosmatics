import { motion } from 'framer-motion';
import { Eye } from 'lucide-react';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

/**
 * Continuous silk-smooth kinetic product showcase ribbon in strict 3-color Piovera palette
 * (Midnight Navy #0F172A + Pure White + Piovera Sapphire Blue #1D4E9E).
 */
export default function ProductKineticShowcase({ products = [], onSelectProduct }) {
  if (!products.length) return null;

  const track = [...products, ...products];

  return (
    <section
      aria-label="استعراض متحرك للمنتجات"
      className="relative py-7 sm:py-9 bg-[#0F172A] border-y border-[#1E293B] overflow-hidden"
    >
      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-24 z-10 bg-gradient-to-l from-[#0F172A] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-24 z-10 bg-gradient-to-r from-[#0F172A] to-transparent"
      />

      <div dir="ltr" className="overflow-hidden py-2">
        <div className="animate-marquee-slow gap-4 sm:gap-5 px-4">
          {track.map((product, idx) => {
            const discount = calcDiscountPercent(product.price, product.oldPrice);
            const waveY = idx % 2 === 0 ? -6 : 6;

            return (
              <motion.button
                key={`${product.id}-${idx}`}
                type="button"
                dir="rtl"
                onClick={() => onSelectProduct?.(product)}
                animate={{ y: [0, waveY, 0] }}
                transition={{
                  duration: 3.6 + (idx % 3) * 0.55,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.05, y: -6 }}
                whileTap={{ scale: 0.97 }}
                className="group relative shrink-0 w-[245px] sm:w-[275px] rounded-2xl bg-[#1E293B]/95 hover:bg-[#24344D] border border-white/12 hover:border-[#3B82F6]/70 p-3 text-right transition-all flex items-center gap-3.5 shadow-lg"
              >
                <div className="relative w-18 h-20 sm:w-20 sm:h-22 rounded-xl overflow-hidden bg-[#FAF8F5] shrink-0 border border-white/15">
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
                  <p className="text-[11px] font-bold text-[#93C5FD] truncate">
                    {product.size}
                  </p>
                  <h3 className="text-xs sm:text-sm font-extrabold text-white line-clamp-2 leading-snug">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-extrabold text-white">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#93C5FD] group-hover:text-white transition-colors">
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
