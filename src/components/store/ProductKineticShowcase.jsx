import { motion } from 'framer-motion';
import { Eye } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

/**
 * Continuous silk-smooth kinetic product showcase ribbon in the PIOVERA GO SMOOTH palette
 * (Deep Ocean-Obsidian #0B1622 + Pure White + Signature Piovera Cyan #00B2E3).
 */
export default function ProductKineticShowcase({ products = [], onSelectProduct }) {
  const { lang, dir, dict, localizeProduct } = useLanguage();

  if (!products.length) return null;

  const track = [...products, ...products, ...products];

  return (
    <section
      aria-label={dict.showcase.ariaLabel}
      className="relative py-4 sm:py-9 bg-[#0B1622] border-b border-[#00B2E3]/30 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-24 z-10 bg-gradient-to-l from-[#0B1622] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-24 z-10 bg-gradient-to-r from-[#0B1622] to-transparent"
      />

      <div dir="ltr" className="overflow-hidden py-3">
        <div className="animate-marquee-slow gap-3.5 sm:gap-5 px-4">
          {track.map((rawProduct, idx) => {
            const product = localizeProduct(rawProduct);
            const discount = calcDiscountPercent(product.price, product.oldPrice);
            const waveY = idx % 2 === 0 ? -3 : 3;

            return (
              <motion.button
                key={`${product.id}-${idx}`}
                type="button"
                dir={dir}
                onClick={() => onSelectProduct?.(rawProduct)}
                animate={{ y: [0, waveY, 0] }}
                transition={{
                  duration: 3.6 + (idx % 3) * 0.55,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.97 }}
                className="group relative shrink-0 w-[210px] sm:w-[275px] rounded-xl sm:rounded-2xl bg-[#132234] hover:bg-[#192C42] border border-white/12 hover:border-[#38C6F0]/70 p-2.5 sm:p-3 text-start transition-all flex items-center gap-2.5 sm:gap-3.5 shadow-lg"
              >
                <div className="relative w-14 h-16 sm:w-20 sm:h-22 rounded-lg sm:rounded-xl overflow-hidden bg-white shrink-0 border border-white/15">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <p className="text-[11px] font-bold text-[#38C6F0] truncate">
                      {product.size}
                    </p>
                    {discount > 0 && (
                      <span className="rounded-md bg-[#00B2E3]/20 border border-[#38C6F0]/35 text-[#7DE8FF] px-1.5 py-0.5 text-[9.5px] font-extrabold shrink-0">
                        -{discount}%
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-white line-clamp-2 leading-snug">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-sm font-extrabold text-white">
                      {formatCurrency(product.price, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#38C6F0] group-hover:text-white transition-colors">
                      <Eye className="w-3.5 h-3.5" />
                      {dict.showcase.preview}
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
