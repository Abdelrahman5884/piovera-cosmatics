import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  Sparkles,
  ShieldCheck,
  Truck,
  Leaf,
  ArrowDownLeft,
  Star,
  ShoppingBag,
  Eye,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import Button from '../common/Button';
import { calcDiscountPercent, formatCurrency, LUXURY_EASE } from '../../utils/formatters';
import pioveraMark from '../../assets/piovera-mark.png';

const TRUST_BADGES = [
  { icon: Leaf, text: 'خالٍ من السلفات والبارابين' },
  { icon: Truck, text: 'شحن سريع لجميع محافظات مصر' },
  { icon: ShieldCheck, text: 'دفع موثق InstaPay & Vodafone Cash' },
];

const DROPLET_PARTICLES = [
  { id: 1, left: '12%', top: '20%', size: 8, delay: 0, duration: 5.2 },
  { id: 2, left: '84%', top: '16%', size: 10, delay: 1.1, duration: 6.0 },
  { id: 3, left: '20%', top: '76%', size: 6, delay: 0.6, duration: 4.8 },
  { id: 4, left: '78%', top: '72%', size: 9, delay: 1.8, duration: 5.6 },
];

export default function HeroSection({
  products = [],
  onExploreProducts,
  onOrderRoutine,
  onQuickAdd,
  onQuickInspect,
}) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const stageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const orbParallaxY = useTransform(scrollYProgress, [0, 1], [0, -64]);

  const showcaseList = products.length ? products.slice(0, 5) : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (showcaseList.length <= 1 || paused) return;
    const interval = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % showcaseList.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [showcaseList.length, paused]);

  const activeProduct = showcaseList[activeIndex % Math.max(1, showcaseList.length)];
  const activeDiscount = activeProduct
    ? calcDiscountPercent(activeProduct.price, activeProduct.oldPrice)
    : 0;

  const goPrev = () => {
    if (!showcaseList.length) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + showcaseList.length) % showcaseList.length);
  };

  const goNext = () => {
    if (!showcaseList.length) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % showcaseList.length);
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x > 45) {
      goPrev();
    } else if (info.offset.x < -45) {
      goNext();
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F3EFE9] to-[#FAF8F5] pt-6 pb-12 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24"
    >
      {/* Ambient Sapphire + Gold Glows */}
      <motion.div
        style={{ y: orbParallaxY }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.3, 0.48, 0.3] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-72 h-72 sm:w-[460px] sm:h-[460px] rounded-full bg-radial from-[#3B82F6]/22 via-[#D4B483]/16 to-transparent blur-3xl"
      />
      <motion.div
        style={{ y: stageParallaxY }}
        animate={{ scale: [1.05, 0.94, 1.05], opacity: [0.24, 0.42, 0.24] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-radial from-[#B9935A]/22 via-[#1D4E9E]/12 to-transparent blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-6 text-right order-2 lg:order-1">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-[#1D4E9E]/20 bg-white px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-bold text-[#1D4E9E] shadow-xs"
            >
              <img src={pioveraMark} alt="" className="w-4 h-4 object-contain shrink-0" />
              <span>مجموعة بيوفيرا الفاخرة — 5 مستحضرات طبيعية</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.08, ease: LUXURY_EASE }}
              className="mt-4 sm:mt-5 text-[1.75rem] sm:text-5xl lg:text-[3.3rem] font-extrabold text-[#0F172A] leading-[1.28] tracking-tight"
            >
              أعيدي لشعركِ{' '}
              <span className="text-[#1D4E9E]">بريقه وكثافته</span>{' '}
              بطقوس عناية ملكية
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: LUXURY_EASE }}
              className="mt-3.5 sm:mt-5 text-sm sm:text-lg text-[#334155] leading-relaxed max-w-xl"
            >
              في <strong className="text-[#0F172A]">Piovera Cosmatics</strong> نجمع بين نقاء الزيوت
              النباتية والكيراتين الحيوي في روتين متكامل من 5 خطوات، يعالج التساقط، يرمّم التقصف،
              ويمنح شعركِ نعومة الحرير من أول أسبوع.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: LUXURY_EASE }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3"
            >
              <Button size="lg" variant="primary" onClick={onExploreProducts} className="w-full sm:w-auto">
                <span>استكشفي المنتجات الخمسة</span>
                <ArrowDownLeft className="w-4 h-4 text-[#F5D487]" />
              </Button>
              <Button size="lg" variant="gold" onClick={onOrderRoutine} className="w-full sm:w-auto">
                <Sparkles className="w-4 h-4" />
                <span>الروتين الكامل (خصم 25%)</span>
              </Button>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.32, ease: LUXURY_EASE }}
              className="mt-7 sm:mt-9 grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-6 border-t border-[#E5DDD0]"
            >
              {TRUST_BADGES.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-2.5 rounded-2xl bg-white border border-[#E6DDD0] px-3.5 py-3 shadow-2xs"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] flex items-center justify-center text-[#1D4E9E] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-[#1E293B] leading-snug">{text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Cinematic 3D Swipeable 5-Product Spotlight Stage */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <motion.div
              style={{ y: stageParallaxY }}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: LUXURY_EASE }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="relative"
            >
              <div className="relative rounded-[1.85rem] sm:rounded-[2.4rem] overflow-hidden border border-[#60A5FA]/25 bg-gradient-to-br from-[#0F172A] via-[#172542] to-[#1E1B18] p-4 sm:p-6 luxury-shadow">
                {/* Rotating Luxury Orbital Rings */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-[#60A5FA]/20 border-t-[#F5D487]/55"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -right-16 w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-dashed border-[#F5D487]/25"
                />

                {/* Floating Crystal Water Droplet Particles */}
                {DROPLET_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    aria-hidden="true"
                    style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
                    animate={{ y: [0, -18, 0], opacity: [0.25, 0.75, 0.25], scale: [0.85, 1.15, 0.85] }}
                    transition={{
                      duration: p.duration,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute rounded-full bg-gradient-to-br from-[#93C5FD] to-[#3B82F6]/40 blur-[0.5px]"
                  />
                ))}

                {/* Stage Header Bar */}
                <div className="relative z-10 flex items-center justify-between gap-2 mb-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1.5 text-[11px] font-bold text-[#F5D487]">
                    <span className="w-2 h-2 rounded-full bg-[#60A5FA] animate-pulse" />
                    <span>منتج {activeIndex + 1} من {showcaseList.length || 5}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="المنتج السابق"
                      className="w-8 h-8 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center border border-white/20 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="المنتج التالي"
                      className="w-8 h-8 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center border border-white/20 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Swipeable 3D Spotlight Body — Stacks cleanly on mobile, 2-column on sm+ */}
                <div
                  className="relative z-10 min-h-[370px] sm:min-h-[325px] flex items-center justify-center"
                  style={{ perspective: 1100 }}
                >
                  {/* Soft pulsing sapphire + gold halo behind bottle */}
                  <motion.div
                    animate={{ scale: [0.9, 1.14, 0.9], opacity: [0.38, 0.68, 0.38] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    aria-hidden="true"
                    className="pointer-events-none absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-radial from-[#3B82F6]/45 via-[#F5D487]/18 to-transparent blur-2xl"
                  />

                  <AnimatePresence mode="wait" custom={direction}>
                    {activeProduct && (
                      <motion.div
                        key={activeProduct.id}
                        custom={direction}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.18}
                        onDragEnd={handleDragEnd}
                        initial={{
                          opacity: 0,
                          x: direction > 0 ? -42 : 42,
                          scale: 0.86,
                          rotateY: direction > 0 ? -18 : 18,
                        }}
                        animate={{ opacity: 1, x: 0, scale: 1, rotateY: 0 }}
                        exit={{
                          opacity: 0,
                          x: direction > 0 ? 42 : -42,
                          scale: 0.9,
                          rotateY: direction > 0 ? 18 : -18,
                        }}
                        transition={{ duration: 0.52, ease: LUXURY_EASE }}
                        className="w-full flex flex-col sm:grid sm:grid-cols-12 gap-4 sm:gap-6 items-center cursor-grab active:cursor-grabbing"
                      >
                        {/* Floating Product Bottle Frame */}
                        <div className="sm:col-span-5 flex justify-center w-full">
                          <motion.div
                            animate={{ y: [0, -10, 0], rotate: [-1, 1, -1] }}
                            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
                            className="relative w-44 h-52 sm:w-48 sm:h-60 rounded-3xl overflow-hidden border-2 border-white/25 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.75)] bg-[#F4EFE6]"
                          >
                            <img
                              src={activeProduct.image}
                              alt={activeProduct.name}
                              draggable={false}
                              className="w-full h-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                              <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep" />
                            </div>
                            {activeDiscount > 0 && (
                              <span className="absolute top-2.5 right-2.5 rounded-full bg-[#1D4E9E] text-white px-2.5 py-0.5 text-xs font-extrabold shadow-md">
                                خصم {activeDiscount}%
                              </span>
                            )}
                          </motion.div>
                        </div>

                        {/* Crisp High-Contrast Info & CTA (Full width on mobile — zero squeezing!) */}
                        <div className="sm:col-span-7 w-full text-center sm:text-right text-white space-y-2.5">
                          {activeProduct.badge && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5D487]/18 border border-[#F5D487]/45 px-3 py-1 text-xs font-bold text-[#FDE68A]">
                              <Sparkles className="w-3.5 h-3.5" />
                              {activeProduct.badge}
                            </span>
                          )}

                          <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                            {activeProduct.name}
                          </h3>

                          <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed line-clamp-2">
                            {activeProduct.shortDescription}
                          </p>

                          <div className="flex items-baseline justify-center sm:justify-start gap-2.5 pt-1">
                            <span className="text-2xl sm:text-3xl font-extrabold text-[#F5D487]">
                              {formatCurrency(activeProduct.price)}
                            </span>
                            {activeProduct.oldPrice && activeProduct.oldPrice > activeProduct.price && (
                              <span className="text-sm text-[#CBD5E1] line-through opacity-80">
                                {formatCurrency(activeProduct.oldPrice)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 pt-2">
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => onQuickAdd?.(activeProduct)}
                              disabled={activeProduct.stock <= 0}
                              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#C59B57] to-[#A47C3D] hover:from-[#D4AA64] hover:to-[#B58B4A] text-white px-4 py-2.5 text-sm font-extrabold shadow-lg disabled:opacity-50"
                            >
                              <ShoppingBag className="w-4 h-4" />
                              <span>أضيفي للطلب الآن</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.94 }}
                              onClick={() => onQuickInspect?.(activeProduct)}
                              aria-label="عرض تفاصيل المنتج"
                              className="min-h-[44px] px-3.5 rounded-2xl bg-white/14 hover:bg-white/24 text-white border border-white/20 flex items-center justify-center"
                            >
                              <Eye className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 5-Product Interactive Thumbnail Dock */}
                {showcaseList.length > 0 && (
                  <div className="relative z-10 mt-5 pt-4 border-t border-white/15">
                    <div className="grid grid-cols-5 gap-2">
                      {showcaseList.map((prod, idx) => {
                        const isSelected = idx === activeIndex;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => {
                              setDirection(idx >= activeIndex ? 1 : -1);
                              setActiveIndex(idx);
                            }}
                            aria-label={`عرض ${prod.name}`}
                            className={`relative rounded-xl sm:rounded-2xl p-1 transition-all ${
                              isSelected
                                ? 'bg-white/20 ring-2 ring-[#60A5FA] scale-[1.04]'
                                : 'bg-white/8 hover:bg-white/15 opacity-75 hover:opacity-100'
                            }`}
                          >
                            <div className="aspect-square rounded-lg sm:rounded-xl overflow-hidden bg-[#F4EFE6]">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="mt-1 h-1 rounded-full bg-white/20 overflow-hidden">
                              {isSelected && (
                                <motion.div
                                  key={`${prod.id}-${paused ? 'p' : 'r'}`}
                                  initial={{ width: '0%' }}
                                  animate={{ width: '100%' }}
                                  transition={{ duration: paused ? 0.2 : 4, ease: 'linear' }}
                                  className="h-full bg-gradient-to-l from-[#60A5FA] to-[#F5D487]"
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#E2E8F0]">
                      <span className="inline-flex items-center gap-1 font-bold">
                        <Star className="w-3.5 h-3.5 fill-[#F5D487] text-[#F5D487]" />
                        4.9/5 (+700 عميلة)
                      </span>
                      <span className="text-[#93C5FD] font-semibold">اسحبي أو اضغطي للتبديل</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
