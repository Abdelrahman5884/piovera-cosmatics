import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  Eye,
  ChevronRight,
  ChevronLeft,
  ArrowDownLeft,
  Check,
  Droplets,
} from 'lucide-react';
import Button from '../common/Button';
import { calcDiscountPercent, formatCurrency, LUXURY_EASE } from '../../utils/formatters';

export default function HeroSection({
  products = [],
  onExploreProducts,
  onOrderRoutine,
  onQuickAdd,
  onQuickInspect,
}) {
  const showcaseList = products.length ? products.slice(0, 5) : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (showcaseList.length <= 1 || paused) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % showcaseList.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [showcaseList.length, paused]);

  const activeProduct = showcaseList[activeIndex % Math.max(1, showcaseList.length)];
  const activeDiscount = activeProduct
    ? calcDiscountPercent(activeProduct.price, activeProduct.oldPrice)
    : 0;

  const goPrev = () => {
    if (!showcaseList.length) return;
    setActiveIndex((prev) => (prev - 1 + showcaseList.length) % showcaseList.length);
  };

  const goNext = () => {
    if (!showcaseList.length) return;
    setActiveIndex((prev) => (prev + 1) % showcaseList.length);
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x > 45) goPrev();
    else if (info.offset.x < -45) goNext();
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F6FAFD] to-[#E8F6FC] pt-6 pb-16 sm:pt-12 sm:pb-24">
      {/* Subtle Ambient Aqua Glow Echoing Bottle Packaging */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#00B2E3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 right-0 w-80 h-80 rounded-full bg-[#38C6F0]/10 blur-3xl"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Concise Salon-Luxury Copy */}
          <div className="lg:col-span-6 text-right order-2 lg:order-1">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-2 rounded-full bg-white border border-[#BDE7F6] px-3.5 py-1.5 text-xs font-extrabold text-[#008BB8] shadow-2xs mb-4"
            >
              <Droplets className="w-3.5 h-3.5 text-[#00B2E3]" />
              <span>GO SMOOTH · عطر المسك الأبيض · خالٍ من السلفات</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
              className="text-3xl sm:text-5xl font-extrabold text-[#111111] leading-[1.24] tracking-tight"
            >
              عناية فاخرة لشعر{' '}
              <span className="text-[#0099C6]">أكثر نعومة ولمعاناً</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: LUXURY_EASE }}
              className="mt-4 text-sm sm:text-lg text-[#475569] leading-relaxed max-w-lg"
            >
              مجموعة <strong className="text-[#111111]">Piovera GO SMOOTH</strong> بعطر المسك
              الأبيض — ترطيب عميق، إصلاح مكثف، ولمعان حريري طبيعي لجميع أنواع الشعر.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: LUXURY_EASE }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <Button size="lg" variant="primary" onClick={onExploreProducts} className="w-full sm:w-auto">
                <span>تصفّحي المنتجات</span>
                <ArrowDownLeft className="w-4 h-4 text-[#38C6F0]" />
              </Button>
              <Button size="lg" variant="gold" onClick={onOrderRoutine} className="w-full sm:w-auto">
                <span>المجموعة الكاملة (وفر 280 ج.م)</span>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.28, ease: LUXURY_EASE }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-[#334155]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#00B2E3]" />
                عطر المسك الأبيض
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#00B2E3]" />
                شحن لكل محافظات مصر
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#00B2E3]" />
                InstaPay & Vodafone Cash
              </span>
            </motion.div>
          </div>

          {/* Luminous White & Piovera Cyan Editorial Bottle Showcase Card */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: LUXURY_EASE }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="relative overflow-hidden rounded-3xl bg-white text-[#111111] p-4 sm:p-6 luxury-shadow border border-[#CBE8F5]"
            >
              {/* Signature Two-Tone Cyan Wave Accent Strip at Top of Card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#38C6F0] via-[#00B2E3] to-[#008BB8]"
              />

              <div className="flex items-center justify-between mb-4 pt-1">
                <span className="text-xs font-extrabold text-[#008BB8] tracking-widest bg-[#E6F7FC] px-3 py-1 rounded-full" dir="ltr">
                  N° 0{activeIndex + 1} / 0{showcaseList.length || 4}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="المنتج السابق"
                    className="w-8 h-8 rounded-full bg-[#F6FAFD] hover:bg-[#E6F7FC] text-[#111111] hover:text-[#008BB8] flex items-center justify-center border border-[#D4E6F0] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="المنتج التالي"
                    className="w-8 h-8 rounded-full bg-[#F6FAFD] hover:bg-[#E6F7FC] text-[#111111] hover:text-[#008BB8] flex items-center justify-center border border-[#D4E6F0] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="min-h-[340px] sm:min-h-[275px] flex items-center">
                <AnimatePresence mode="wait">
                  {activeProduct && (
                    <motion.div
                      key={activeProduct.id}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.14}
                      onDragEnd={handleDragEnd}
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.98 }}
                      transition={{ duration: 0.5, ease: LUXURY_EASE }}
                      className="w-full flex flex-col sm:grid sm:grid-cols-12 gap-5 items-center cursor-grab active:cursor-grabbing"
                    >
                      <div className="sm:col-span-5 flex justify-center w-full">
                        <motion.div
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="relative w-44 sm:w-full max-w-[215px] aspect-[3/4] rounded-2xl overflow-hidden bg-[#F6FAFD] border border-[#DCEBF2] shadow-lg"
                        >
                          <img
                            src={activeProduct.image}
                            alt={activeProduct.name}
                            draggable={false}
                            className="w-full h-full object-cover"
                          />
                          {activeDiscount > 0 && (
                            <span className="absolute top-2.5 right-2.5 rounded-full bg-[#00B2E3] text-white px-2.5 py-0.5 text-[11px] font-bold shadow-xs">
                              -{activeDiscount}%
                            </span>
                          )}
                        </motion.div>
                      </div>

                      <div className="sm:col-span-7 w-full text-center sm:text-right space-y-3">
                        <p className="text-xs font-extrabold text-[#008BB8] tracking-wide">
                          {activeProduct.size} • White Musk Fragrance
                        </p>
                        <h2 className="text-lg sm:text-2xl font-extrabold text-[#111111] leading-snug">
                          {activeProduct.name}
                        </h2>

                        <div className="flex items-baseline justify-center sm:justify-start gap-2.5">
                          <span className="text-2xl sm:text-3xl font-extrabold text-[#0099C6]">
                            {formatCurrency(activeProduct.price)}
                          </span>
                          {activeProduct.oldPrice && activeProduct.oldPrice > activeProduct.price && (
                            <span className="text-sm text-[#94A3B8] line-through">
                              {formatCurrency(activeProduct.oldPrice)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5 pt-1">
                          <Button
                            variant="gold"
                            onClick={() => onQuickAdd?.(activeProduct)}
                            disabled={activeProduct.stock <= 0}
                            className="flex-1 min-h-[44px]"
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>أضيفي للطلب</span>
                          </Button>
                          <button
                            type="button"
                            onClick={() => onQuickInspect?.(activeProduct)}
                            aria-label="التفاصيل"
                            className="min-h-[44px] px-3.5 rounded-xl bg-[#F6FAFD] hover:bg-[#E6F7FC] text-[#111111] hover:text-[#008BB8] border border-[#D4E6F0] flex items-center justify-center transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {showcaseList.length > 0 && (
                <div
                  className="mt-5 pt-4 border-t border-[#E6F2F8] grid gap-2"
                  style={{ gridTemplateColumns: `repeat(${showcaseList.length}, minmax(0, 1fr))` }}
                >
                  {showcaseList.map((prod, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={prod.name}
                        className={`relative rounded-xl p-1 transition-all ${
                          isSelected
                            ? 'bg-[#E6F7FC] ring-2 ring-[#00B2E3]'
                            : 'bg-[#F6FAFD] opacity-70 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-square rounded-lg overflow-hidden bg-white">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="mt-1 h-[2.5px] rounded-full bg-[#D8ECF5] overflow-hidden">
                          {isSelected && (
                            <motion.div
                              key={`${prod.id}-${paused ? 'p' : 'r'}`}
                              initial={{ width: '0%' }}
                              animate={{ width: '100%' }}
                              transition={{ duration: paused ? 0.2 : 4.5, ease: 'linear' }}
                              className="h-full bg-[#00B2E3]"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Signature Two-Tone Piovera Cyan Bottle-Wave Divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-8 sm:h-12 block"
        >
          <path
            d="M0,38 C320,72 620,6 980,36 C1210,56 1350,42 1440,28 L1440,72 L0,72 Z"
            fill="#38C6F0"
            fillOpacity="0.28"
          />
          <path
            d="M0,48 C360,18 760,72 1140,42 C1290,30 1380,38 1440,44 L1440,72 L0,72 Z"
            fill="#0B1622"
          />
        </svg>
      </div>
    </section>
  );
}
