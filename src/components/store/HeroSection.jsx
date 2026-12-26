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
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F6FAFD] to-[#E8F6FC] pt-4 pb-10 sm:pt-12 sm:pb-24">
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
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-12 items-center">
          {/* Concise Salon-Luxury Copy */}
          <div className="lg:col-span-6 text-right order-1">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#BDE7F6] px-3 py-1 text-[11px] sm:text-xs font-extrabold text-[#008BB8] shadow-2xs mb-2.5 sm:mb-4"
            >
              <Droplets className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
              <span>GO SMOOTH · عطر المسك الأبيض · خالٍ من السلفات</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
              className="text-2xl sm:text-5xl font-extrabold text-[#111111] leading-[1.24] tracking-tight"
            >
              عناية فاخرة لشعر{' '}
              <span className="text-[#0099C6]">أكثر نعومة ولمعاناً</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: LUXURY_EASE }}
              className="mt-2.5 sm:mt-4 text-xs sm:text-lg text-[#475569] leading-relaxed max-w-lg"
            >
              مجموعة <strong className="text-[#111111]">Piovera GO SMOOTH</strong> بعطر المسك
              الأبيض — ترطيب عميق، إصلاح مكثف، ولمعان حريري طبيعي لجميع أنواع الشعر.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: LUXURY_EASE }}
              className="mt-4 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3"
            >
              <Button size="md" variant="primary" onClick={onExploreProducts} className="w-full sm:w-auto sm:px-7 sm:py-3.5 sm:text-base">
                <span>تصفّحي المنتجات</span>
                <ArrowDownLeft className="w-4 h-4 text-[#38C6F0] hidden sm:inline" />
              </Button>
              <Button size="md" variant="gold" onClick={onOrderRoutine} className="w-full sm:w-auto sm:px-7 sm:py-3.5 sm:text-base">
                <span className="sm:hidden">المجموعة الكاملة</span>
                <span className="hidden sm:inline">المجموعة الكاملة (وفر 280 ج.م)</span>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.22, ease: LUXURY_EASE }}
              className="mt-3.5 sm:mt-6 flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1.5 text-[11px] sm:text-xs font-bold text-[#334155]"
            >
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00B2E3]" />
                عطر المسك الأبيض
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00B2E3]" />
                شحن لكل المحافظات
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00B2E3]" />
                InstaPay & Vodafone Cash
              </span>
            </motion.div>
          </div>

          {/* Luminous White & Piovera Cyan Editorial Bottle Showcase Card */}
          <div className="lg:col-span-6 order-2">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white text-[#111111] p-3.5 sm:p-6 luxury-shadow border border-[#CBE8F5]"
            >
              {/* Signature Two-Tone Cyan Wave Accent Strip at Top of Card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-1 sm:h-1.5 bg-gradient-to-r from-[#38C6F0] via-[#00B2E3] to-[#008BB8]"
              />

              <div className="flex items-center justify-between mb-3 sm:mb-4 pt-0.5 sm:pt-1">
                <span className="text-[11px] sm:text-xs font-extrabold text-[#008BB8] tracking-widest bg-[#E6F7FC] px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full" dir="ltr">
                  N° 0{activeIndex + 1} / 0{showcaseList.length || 4}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="المنتج السابق"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F6FAFD] hover:bg-[#E6F7FC] text-[#111111] hover:text-[#008BB8] flex items-center justify-center border border-[#D4E6F0] transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="المنتج التالي"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F6FAFD] hover:bg-[#E6F7FC] text-[#111111] hover:text-[#008BB8] flex items-center justify-center border border-[#D4E6F0] transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>

              <div className="min-h-[155px] sm:min-h-[270px] flex items-center">
                <AnimatePresence mode="wait">
                  {activeProduct && (
                    <motion.div
                      key={activeProduct.id}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.14}
                      onDragEnd={handleDragEnd}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.24, ease: LUXURY_EASE }}
                      className="w-full grid grid-cols-12 gap-3.5 sm:gap-5 items-center cursor-grab active:cursor-grabbing"
                    >
                      <div className="col-span-5 flex justify-center w-full">
                        <div className="relative w-full max-w-[126px] sm:max-w-[215px] aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden bg-[#F6FAFD] border border-[#DCEBF2] shadow-md sm:shadow-lg">
                          <img
                            src={activeProduct.image}
                            alt={activeProduct.name}
                            draggable={false}
                            className="w-full h-full object-cover"
                          />
                          {activeDiscount > 0 && (
                            <span className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 rounded-full bg-[#00B2E3] text-white px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold shadow-xs">
                              -{activeDiscount}%
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="col-span-7 w-full text-right space-y-2 sm:space-y-3">
                        <p className="text-[10px] sm:text-xs font-extrabold text-[#008BB8] tracking-wide truncate">
                          {activeProduct.size} • White Musk
                        </p>
                        <h2 className="text-sm sm:text-2xl font-extrabold text-[#111111] leading-snug line-clamp-2">
                          {activeProduct.name}
                        </h2>

                        <div className="flex items-baseline justify-start gap-2 sm:gap-2.5">
                          <span className="text-lg sm:text-3xl font-extrabold text-[#0099C6]">
                            {formatCurrency(activeProduct.price)}
                          </span>
                          {activeProduct.oldPrice && activeProduct.oldPrice > activeProduct.price && (
                            <span className="text-xs sm:text-sm text-[#94A3B8] line-through">
                              {formatCurrency(activeProduct.oldPrice)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-0.5 sm:pt-1">
                          <Button
                            variant="gold"
                            size="sm"
                            onClick={() => onQuickAdd?.(activeProduct)}
                            disabled={activeProduct.stock <= 0}
                            className="flex-1 min-h-[38px] sm:min-h-[44px] text-xs sm:text-sm"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span>أضيفي للطلب</span>
                          </Button>
                          <button
                            type="button"
                            onClick={() => onQuickInspect?.(activeProduct)}
                            aria-label="التفاصيل"
                            className="min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-3.5 rounded-xl bg-[#F6FAFD] hover:bg-[#E6F7FC] text-[#111111] hover:text-[#008BB8] border border-[#D4E6F0] flex items-center justify-center transition-colors shrink-0"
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
                  className="mt-3.5 sm:mt-5 pt-3 sm:pt-4 border-t border-[#E6F2F8] grid gap-1.5 sm:gap-2"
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
                        className={`relative rounded-lg sm:rounded-xl p-0.5 sm:p-1 transition-all ${
                          isSelected
                            ? 'bg-[#E6F7FC] ring-2 ring-[#00B2E3]'
                            : 'bg-[#F6FAFD] opacity-70 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-[4/3] sm:aspect-square rounded-md sm:rounded-lg overflow-hidden bg-white">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="mt-1 h-[2px] sm:h-[2.5px] rounded-full bg-[#D8ECF5] overflow-hidden">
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
          className="w-full h-6 sm:h-12 block"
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
