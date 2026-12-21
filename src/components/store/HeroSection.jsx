import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  Eye,
  ChevronRight,
  ChevronLeft,
  ArrowDownLeft,
  Check,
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
    <section className="relative bg-[#FAF8F5] pt-6 pb-12 sm:pt-12 sm:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Concise Editorial Copy */}
          <div className="lg:col-span-6 text-right order-2 lg:order-1">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
              className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] leading-[1.24] tracking-tight"
            >
              عناية فاخرة لشعر{' '}
              <span className="text-[#1D4E9E]">أكثر كثافة ونعومة</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: LUXURY_EASE }}
              className="mt-4 text-sm sm:text-lg text-[#475569] leading-relaxed max-w-lg"
            >
              5 مستحضرات طبيعية خالية من السلفات والبارابين لعلاج التساقط، الترطيب العميق، وإصلاح
              التقصف.
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: LUXURY_EASE }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <Button size="lg" variant="primary" onClick={onExploreProducts} className="w-full sm:w-auto">
                <span>تصفّحي المنتجات</span>
                <ArrowDownLeft className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="sapphire" onClick={onOrderRoutine} className="w-full sm:w-auto">
                <span>الروتين الكامل (خصم 25%)</span>
              </Button>
            </motion.div>

            {/* Minimal Single-Line Trust Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.28, ease: LUXURY_EASE }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-[#475569]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#1D4E9E]" />
                خالٍ من السلفات والبارابين
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#1D4E9E]" />
                شحن لكل محافظات مصر
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#1D4E9E]" />
                InstaPay & Vodafone Cash
              </span>
            </motion.div>
          </div>

          {/* Calm, Ultra-Clean Editorial Product Showcase Card */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: LUXURY_EASE }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="rounded-3xl bg-[#0F172A] text-white p-4 sm:p-6 luxury-shadow border border-[#1E293B]"
            >
              {/* Minimal Top Controls */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-[#93C5FD] tracking-wide" dir="ltr">
                  0{activeIndex + 1} / 0{showcaseList.length || 5}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="المنتج السابق"
                    className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/16 text-white flex items-center justify-center border border-white/12 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="المنتج التالي"
                    className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/16 text-white flex items-center justify-center border border-white/12 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Calm Silk Crossfade + Gentle Breathing Float (No dizzying 3D spin or orbital clutter) */}
              <div className="min-h-[340px] sm:min-h-[270px] flex items-center">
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
                      {/* Clean Framed Bottle with Gentle Calm Float */}
                      <div className="sm:col-span-5 flex justify-center w-full">
                        <motion.div
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="relative w-44 sm:w-full max-w-[210px] aspect-[4/5] rounded-2xl overflow-hidden bg-[#F8FAFC] border border-white/15 shadow-xl"
                        >
                          <img
                            src={activeProduct.image}
                            alt={activeProduct.name}
                            draggable={false}
                            className="w-full h-full object-cover"
                          />
                          {activeDiscount > 0 && (
                            <span className="absolute top-2.5 right-2.5 rounded-full bg-[#1D4E9E] text-white px-2.5 py-0.5 text-[11px] font-bold">
                              -{activeDiscount}%
                            </span>
                          )}
                        </motion.div>
                      </div>

                      {/* Minimal, Crisp Product Info */}
                      <div className="sm:col-span-7 w-full text-center sm:text-right space-y-3">
                        <h2 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                          {activeProduct.name}
                        </h2>

                        <div className="flex items-baseline justify-center sm:justify-start gap-2.5">
                          <span className="text-2xl sm:text-3xl font-extrabold text-white">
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
                            variant="sapphire"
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
                            className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/18 text-white border border-white/15 flex items-center justify-center transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Clean 5-Product Thumbnail Selector */}
              {showcaseList.length > 0 && (
                <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-5 gap-2">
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
                            ? 'bg-white/14 ring-2 ring-[#3B82F6]'
                            : 'bg-white/5 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-square rounded-lg overflow-hidden bg-[#F8FAFC]">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="mt-1 h-[2.5px] rounded-full bg-white/15 overflow-hidden">
                          {isSelected && (
                            <motion.div
                              key={`${prod.id}-${paused ? 'p' : 'r'}`}
                              initial={{ width: '0%' }}
                              animate={{ width: '100%' }}
                              transition={{ duration: paused ? 0.2 : 4.5, ease: 'linear' }}
                              className="h-full bg-[#60A5FA]"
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
    </section>
  );
}
