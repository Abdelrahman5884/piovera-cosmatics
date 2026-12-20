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

  const stageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const orbParallaxY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const copyParallaxY = useTransform(scrollYProgress, [0, 1], [0, 22]);

  const showcaseList = products.length ? products.slice(0, 5) : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (showcaseList.length <= 1 || paused) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % showcaseList.length);
    }, 3800);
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

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-gradient-to-b from-[#FAF7F2] via-[#F3EEE6] to-[#FAF7F2] pt-6 pb-14 sm:pt-12 sm:pb-22 lg:pt-14 lg:pb-24"
    >
      {/* Animated Ambient Sapphire + Champagne Gold Aura Orbs */}
      <motion.div
        style={{ y: orbParallaxY }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-72 h-72 sm:w-[460px] sm:h-[460px] rounded-full bg-radial from-[#4B83E2]/25 via-[#D4B483]/18 to-transparent blur-3xl"
      />
      <motion.div
        style={{ y: stageParallaxY }}
        animate={{ scale: [1.05, 0.94, 1.05], opacity: [0.28, 0.48, 0.28] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 sm:w-[440px] sm:h-[440px] rounded-full bg-radial from-[#B9935A]/22 via-[#1D4E9E]/12 to-transparent blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Copy Column */}
          <motion.div style={{ y: copyParallaxY }} className="lg:col-span-6 text-right order-2 lg:order-1">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-[#1D4E9E]/25 bg-white/90 px-4 py-1.5 text-xs sm:text-sm font-bold text-[#1D4E9E] shadow-xs"
            >
              <img src={pioveraMark} alt="" className="w-4 h-4 object-contain" />
              <span>مجموعة بيوفيرا الفاخرة من 5 مستحضرات طبيعية</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.78, delay: 0.08, ease: LUXURY_EASE }}
              className="mt-4 sm:mt-5 text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#1A1F2B] leading-[1.2] tracking-tight"
            >
              أعيدي لشعركِ{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#1D4E9E] via-[#4B83E2] to-[#B9935A]">
                بريقه وكثافته
              </span>{' '}
              بطقوس عناية ملكية
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.18, ease: LUXURY_EASE }}
              className="mt-4 text-sm sm:text-lg text-[#564943] leading-relaxed max-w-xl"
            >
              في <strong className="text-[#1A1F2B]">Piovera Cosmatics</strong> نجمع بين نقاء الزيوت
              النباتية والكيراتين الحيوي في روتين متكامل من 5 خطوات، يعالج التساقط، يرمّم التقصف،
              ويمنح شعركِ نعومة الحرير من أول أسبوع.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.28, ease: LUXURY_EASE }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3"
            >
              <Button size="lg" variant="primary" onClick={onExploreProducts} className="w-full sm:w-auto">
                <span>استكشفي المنتجات الخمسة</span>
                <ArrowDownLeft className="w-4 h-4 text-[#D4B483]" />
              </Button>
              <Button size="lg" variant="gold" onClick={onOrderRoutine} className="w-full sm:w-auto">
                <Sparkles className="w-4 h-4" />
                <span>اطلبي الروتين الكامل (خصم 25%)</span>
              </Button>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.36, ease: LUXURY_EASE }}
              className="mt-7 sm:mt-9 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-6 border-t border-[#E5DACB]"
            >
              {TRUST_BADGES.map(({ icon: Icon, text }, idx) => (
                <motion.div
                  key={text}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.42 + idx * 0.08, ease: LUXURY_EASE }}
                  whileHover={{ y: -3 }}
                  className="flex items-center gap-2.5 rounded-2xl bg-white/85 border border-[#EAE0D2] px-3.5 py-2.5 shadow-2xs"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#EEF3FB] to-[#F4EFE6] flex items-center justify-center text-[#1D4E9E] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#3C332F] leading-snug">{text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Cinematic 3D Interactive 5-Product Spotlight Stage */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <motion.div
              style={{ y: stageParallaxY }}
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, ease: LUXURY_EASE }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="relative"
            >
              <div className="relative rounded-[2rem] sm:rounded-[2.4rem] overflow-hidden border border-[#1D4E9E]/18 bg-gradient-to-br from-[#172031] via-[#222B3D] to-[#2A1F1A] p-4 sm:p-6 luxury-shadow">
                {/* Rotating Luxury Orbital Rings */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -left-16 w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-[#6FA3F7]/20 border-t-[#D4B483]/50"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -right-16 w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-dashed border-[#D4B483]/25"
                />

                {/* Stage Top Header */}
                <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-bold text-[#E6C896]">
                    <span className="w-2 h-2 rounded-full bg-[#6FA3F7] animate-pulse" />
                    <span>عرض حيّ للمنتجات ({activeIndex + 1} / {showcaseList.length || 5})</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="المنتج السابق"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] flex items-center justify-center border border-white/15 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="المنتج التالي"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] flex items-center justify-center border border-white/15 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 3D Animated Product Spotlight */}
                <div
                  className="relative z-10 min-h-[290px] sm:min-h-[345px] flex items-center justify-center"
                  style={{ perspective: 1100 }}
                >
                  {/* Soft pulsing halo directly behind the floating product */}
                  <motion.div
                    animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.4, 0.72, 0.4] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                    aria-hidden="true"
                    className="pointer-events-none absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-radial from-[#4B83E2]/45 via-[#B9935A]/22 to-transparent blur-2xl"
                  />

                  <AnimatePresence mode="wait">
                    {activeProduct && (
                      <motion.div
                        key={activeProduct.id}
                        initial={{ opacity: 0, scale: 0.78, rotateY: -22, y: 26, filter: 'blur(8px)' }}
                        animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: 1.07, rotateY: 20, y: -22, filter: 'blur(6px)' }}
                        transition={{ duration: 0.62, ease: LUXURY_EASE }}
                        className="w-full grid grid-cols-12 gap-3 sm:gap-5 items-center"
                      >
                        {/* Floating Product Image Card */}
                        <div className="col-span-6 sm:col-span-6 flex justify-center">
                          <motion.div
                            animate={{ y: [0, -12, 0], rotate: [-1.2, 1.2, -1.2] }}
                            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                            className="relative w-38 h-48 sm:w-52 sm:h-64 rounded-3xl overflow-hidden border-2 border-white/25 shadow-[0_25px_55px_-12px_rgba(0,0,0,0.65)] bg-[#F4EFE6]"
                          >
                            <img
                              src={activeProduct.image}
                              alt={activeProduct.name}
                              className="w-full h-full object-cover"
                            />
                            {/* Diagonal Luxury Light Sheen */}
                            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                              <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep" />
                            </div>
                            {activeDiscount > 0 && (
                              <span className="absolute top-2.5 right-2.5 rounded-full bg-[#1D4E9E] text-white px-2.5 py-0.5 text-[11px] font-extrabold shadow-md">
                                -{activeDiscount}%
                              </span>
                            )}
                          </motion.div>
                        </div>

                        {/* Animated Product Info & Instant CTA */}
                        <div className="col-span-6 sm:col-span-6 text-right text-[#FAF7F2] space-y-2.5 sm:space-y-3">
                          {activeProduct.badge && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#B9935A]/25 border border-[#D4B483]/40 px-2.5 py-0.5 text-[10px] sm:text-xs font-bold text-[#E6C896]">
                              <Sparkles className="w-3 h-3" />
                              {activeProduct.badge}
                            </span>
                          )}

                          <h3 className="text-sm sm:text-xl font-extrabold leading-snug line-clamp-3">
                            {activeProduct.name}
                          </h3>

                          <p className="text-[11px] sm:text-xs text-[#C7D3E6] line-clamp-2 leading-relaxed">
                            {activeProduct.shortDescription}
                          </p>

                          <div className="flex items-baseline gap-2 flex-wrap pt-0.5">
                            <span className="text-lg sm:text-2xl font-extrabold text-[#E6C896]">
                              {formatCurrency(activeProduct.price)}
                            </span>
                            {activeProduct.oldPrice && activeProduct.oldPrice > activeProduct.price && (
                              <span className="text-xs text-[#9BA8BE] line-through">
                                {formatCurrency(activeProduct.oldPrice)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => onQuickAdd?.(activeProduct)}
                              disabled={activeProduct.stock <= 0}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B9935A] to-[#9E7A45] hover:from-[#C9A36A] hover:to-[#A8834B] text-[#FAF7F2] px-3 py-2 text-xs font-bold shadow-lg disabled:opacity-50"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>أضيفي للطلب</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.06 }}
                              whileTap={{ scale: 0.94 }}
                              onClick={() => onQuickInspect?.(activeProduct)}
                              aria-label="عرض تفاصيل المنتج"
                              className="p-2 rounded-xl bg-white/12 hover:bg-white/22 text-white border border-white/15"
                            >
                              <Eye className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 5-Product Interactive Thumbnail Selector Dock */}
                {showcaseList.length > 0 && (
                  <div className="relative z-10 mt-4 pt-3.5 border-t border-white/12">
                    <div className="grid grid-cols-5 gap-2">
                      {showcaseList.map((prod, idx) => {
                        const isSelected = idx === activeIndex;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            className={`group relative rounded-2xl p-1 transition-all ${
                              isSelected
                                ? 'bg-white/18 ring-2 ring-[#6FA3F7] scale-[1.04]'
                                : 'bg-white/6 hover:bg-white/12 opacity-70 hover:opacity-100'
                            }`}
                          >
                            <div className="aspect-square rounded-xl overflow-hidden bg-[#F4EFE6]">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {/* Animated progress bar on active thumbnail */}
                            <div className="mt-1 h-1 rounded-full bg-white/15 overflow-hidden">
                              {isSelected && (
                                <motion.div
                                  key={`${prod.id}-${paused ? 'p' : 'r'}`}
                                  initial={{ width: '0%' }}
                                  animate={{ width: paused ? '100%' : '100%' }}
                                  transition={{ duration: paused ? 0.2 : 3.8, ease: 'linear' }}
                                  className="h-full bg-gradient-to-l from-[#6FA3F7] to-[#E6C896]"
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-[#C5CEDE]">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-[#E6C896] text-[#E6C896]" />
                        تقييم 4.9/5 من +700 عميلة
                      </span>
                      <span className="text-[#9EC2FA] font-semibold">اضغطي على أي منتج لمعاينته</span>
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
