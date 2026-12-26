import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownLeft, Plus, ShoppingBag, Eye, Check } from 'lucide-react';
import { formatCurrency, LUXURY_EASE } from '../../utils/formatters';

const HEADLINE_WORDS = [
  'أكثر نعومة',
  'أكثر لمعاناً',
  'بلمسة حريرية',
  'خالي من الهيشان',
];

const SLIDE_DURATION_MS = 4200;

export default function HeroSection({
  products = [],
  onExploreProducts,
  onOrderRoutine,
  onQuickAdd,
  onQuickInspect,
}) {
  const productItems = products.slice(0, 4);

  // Slide 0 = Full 4-piece collection photo; Slides 1..4 = Each individual bottle uncropped
  const slides = [
    {
      id: 'collection',
      isCollection: true,
      shortName: 'المجموعة',
      name: 'مجموعة GO SMOOTH الكاملة',
      image: '/images/gosmooth-collection.jpg',
      price: 1290,
      oldPrice: 1570,
      size: '4 منتجات',
    },
    ...productItems.map((p) => ({
      ...p,
      isCollection: false,
      shortName: p.name.replace(' GO SMOOTH', '').replace('الشعر ', '').trim(),
    })),
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);

  // Smooth cycling highlight word in headline
  useEffect(() => {
    const id = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % HEADLINE_WORDS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  // Smooth auto-cycle across Collection + 4 individual products
  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(id);
  }, [slides.length, paused]);

  const activeSlide = slides[activeIdx % slides.length];

  const handleDragEnd = (_, info) => {
    if (info.offset.x > 40) {
      setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
    } else if (info.offset.x < -40) {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }
  };

  const handleAdd = (slide) => {
    if (slide.isCollection) {
      onOrderRoutine?.();
    } else {
      if (slide.stock <= 0) return;
      onQuickAdd?.(slide);
    }
    setJustAddedId(slide.id);
    setTimeout(() => setJustAddedId(null), 1200);
  };

  return (
    <section className="relative bg-white pt-4 pb-14 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 text-right order-2 lg:order-1">
            <motion.p
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: LUXURY_EASE }}
              dir="ltr"
              className="inline-block text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-[#008BB8]"
            >
              PIOVERA · GO SMOOTH
            </motion.p>

            {/* Headline with Smooth Animated Cycling Phrase */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease: LUXURY_EASE }}
              className="mt-2 sm:mt-3 text-[25px] sm:text-4xl lg:text-[44px] font-extrabold text-[#111111] leading-[1.28] tracking-tight"
            >
              <span>عناية يومية لشعر</span>
              <span className="block relative h-[1.35em] overflow-hidden mt-0.5">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={HEADLINE_WORDS[wordIdx]}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.48, ease: LUXURY_EASE }}
                    className="block text-[#008BB8]"
                  >
                    {HEADLINE_WORDS[wordIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: LUXURY_EASE }}
              className="mt-2.5 sm:mt-4 text-[13px] sm:text-base text-[#475569] leading-[1.8] max-w-md"
            >
              مجموعة <span className="font-bold text-[#111111]">GO SMOOTH</span> المتكاملة بعطر
              المسك الأبيض — تنظيف لطيف، ترطيب عميق، وحماية للأطراف دون إثقال.
            </motion.p>

            {/* Clean Solid Editorial Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: LUXURY_EASE }}
              className="mt-5 sm:mt-7 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOrderRoutine}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] hover:bg-[#1E293B] text-white px-4 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-bold shadow-[0_12px_26px_-12px_rgba(17,17,17,0.5)] transition-colors"
              >
                <span>اطلبي المجموعة الكاملة</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onExploreProducts}
                className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-white hover:bg-[#F5FAFC] text-[#111111] border border-[#CBD5E1] hover:border-[#008BB8] px-4 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-bold transition-colors"
              >
                <span>تصفّحي المنتجات</span>
                <ArrowDownLeft className="w-4 h-4 text-[#008BB8] hidden sm:inline transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5" />
              </motion.button>
            </motion.div>

            {/* Minimal Editorial Footnote */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.28 }}
              className="mt-5 sm:mt-8 pt-4 sm:pt-5 border-t border-[#EDF2F7] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs font-semibold text-[#64748B]"
            >
              <span>4 منتجات متكاملة</span>
              <span className="text-[#CBD5E1]">•</span>
              <span>شحن لجميع المحافظات</span>
              <span className="text-[#CBD5E1]">•</span>
              <span>InstaPay & Vodafone Cash</span>
            </motion.div>
          </div>

          {/* Interactive Animated Product Stage */}
          <div
            className="lg:col-span-7 order-1 lg:order-2"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="space-y-3">
              {/* Warm Stone Studio Stage — Matches Studio Photo Tone Seamlessly */}
              <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.14}
                onDragEnd={handleDragEnd}
                className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#ECE7DF] border border-[#E3DDD3] shadow-[0_20px_50px_-28px_rgba(15,23,42,0.28)] aspect-[16/10] sm:aspect-[16/9.6] cursor-grab active:cursor-grabbing select-none"
              >
                <AnimatePresence mode="wait">
                  {activeSlide.isCollection ? (
                    /* Full 4-Product Uncropped Editorial Collection Slide with Slow Ken Burns Motion */
                    <motion.div
                      key="slide-collection"
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.55, ease: LUXURY_EASE }}
                      className="relative w-full h-full"
                    >
                      <motion.img
                        src={activeSlide.image}
                        alt={activeSlide.name}
                        draggable={false}
                        initial={{ scale: 1 }}
                        animate={{ scale: 1.045 }}
                        transition={{ duration: 4.5, ease: 'linear' }}
                        className="w-full h-full object-cover object-center"
                      />

                      {/* Clean Minimal Floating Offer Label at Bottom-Right */}
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.12, ease: LUXURY_EASE }}
                        className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 rounded-xl sm:rounded-2xl bg-white/92 backdrop-blur-md border border-white/80 px-3 py-1.5 sm:px-4 sm:py-2.5 shadow-md flex items-center gap-3"
                      >
                        <div>
                          <p className="text-[10px] sm:text-xs font-bold text-[#64748B] leading-none">
                            المجموعة الكاملة (4 منتجات)
                          </p>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="text-sm sm:text-lg font-extrabold text-[#111111]">
                              {formatCurrency(activeSlide.price)}
                            </span>
                            <span className="text-[10px] sm:text-xs text-[#94A3B8] line-through">
                              {formatCurrency(activeSlide.oldPrice)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdd(activeSlide)}
                          className="rounded-full bg-[#111111] hover:bg-[#008BB8] text-white px-3 py-1.5 text-[11px] sm:text-xs font-bold transition-colors active:scale-95"
                        >
                          اطلبي الآن
                        </button>
                      </motion.div>
                    </motion.div>
                  ) : (
                    /* Individual Bottle Spotlight Slide — 100% Uncropped Portrait + Visible Levitation */
                    <motion.div
                      key={activeSlide.id}
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.45, ease: LUXURY_EASE }}
                      className="w-full h-full grid grid-cols-12 items-center px-3.5 py-3 sm:px-7 sm:py-5 gap-3 sm:gap-6 bg-gradient-to-l from-[#ECE7DF] via-[#F2EEE7] to-[#E9E4DB]"
                    >
                      {/* Uncropped Floating Bottle Photo */}
                      <div className="col-span-5 sm:col-span-6 h-full flex items-center justify-center relative">
                        <motion.div
                          animate={{ y: [0, -8, 0] }}
                          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                          className="relative h-full max-h-[190px] sm:max-h-[300px] aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_22px_36px_-14px_rgba(15,23,42,0.28)] border border-white/70 bg-[#ECE7DF]"
                        >
                          <img
                            src={activeSlide.image}
                            alt={activeSlide.name}
                            draggable={false}
                            className="w-full h-full object-cover"
                          />
                        </motion.div>
                      </div>

                      {/* Crisp Product Info + Quick Actions */}
                      <div className="col-span-7 sm:col-span-6 text-right space-y-2 sm:space-y-3">
                        <motion.span
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.06 }}
                          className="inline-block text-[10px] sm:text-xs font-bold text-[#008BB8] tracking-wide"
                        >
                          {activeSlide.size} · White Musk
                        </motion.span>

                        <motion.h2
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                          className="text-sm sm:text-2xl font-extrabold text-[#111111] leading-snug"
                        >
                          {activeSlide.name}
                        </motion.h2>

                        <motion.p
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.14 }}
                          className="hidden sm:block text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-2"
                        >
                          {activeSlide.shortDescription}
                        </motion.p>

                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.16 }}
                          className="flex items-baseline gap-2"
                        >
                          <span className="text-base sm:text-2xl font-black text-[#111111]">
                            {formatCurrency(activeSlide.price)}
                          </span>
                          {activeSlide.oldPrice && activeSlide.oldPrice > activeSlide.price && (
                            <span className="text-xs sm:text-sm text-[#94A3B8] line-through">
                              {formatCurrency(activeSlide.oldPrice)}
                            </span>
                          )}
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                          className="flex items-center gap-2 pt-0.5 sm:pt-1"
                        >
                          <button
                            type="button"
                            onClick={() => handleAdd(activeSlide)}
                            disabled={activeSlide.stock <= 0}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111111] hover:bg-[#008BB8] text-white px-3.5 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold transition-colors active:scale-95 disabled:opacity-40"
                          >
                            {justAddedId === activeSlide.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>تمت الإضافة</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>أضيفي للطلب</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onQuickInspect?.(activeSlide)}
                            aria-label="التفاصيل"
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-[#111111] text-[#111111] hover:text-white border border-[#DCD6CC] flex items-center justify-center transition-colors shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>
                        </motion.div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Animated Interactive Switcher Strip (Collection + 4 Products) */}
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {slides.map((slide, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <motion.div
                      key={slide.id}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="relative"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="heroSlideActiveRing"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="pointer-events-none absolute -inset-[1.5px] rounded-xl sm:rounded-2xl border-2 border-[#008BB8] z-10"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className={`relative w-full rounded-xl sm:rounded-2xl p-1.5 sm:p-2 text-center transition-colors flex flex-col items-center gap-1.5 ${
                          isActive
                            ? 'bg-white shadow-sm'
                            : 'bg-[#F8FAFC] hover:bg-white border border-[#E6EFF5]'
                        }`}
                      >
                        <div className="w-full aspect-[4/3] sm:aspect-[5/4] rounded-lg overflow-hidden bg-[#ECE7DF]">
                          <img
                            src={slide.image}
                            alt={slide.shortName}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <span
                          className={`text-[10px] sm:text-[11px] font-bold truncate w-full leading-tight ${
                            isActive ? 'text-[#008BB8]' : 'text-[#334155]'
                          }`}
                        >
                          {slide.shortName}
                        </span>

                        {/* Live Progress Bar Under Active Tab */}
                        <div className="w-full h-[2.5px] rounded-full bg-[#E2ECF2] overflow-hidden">
                          {isActive && (
                            <motion.div
                              key={`${slide.id}-${paused ? 'p' : 'r'}`}
                              initial={{ width: '0%' }}
                              animate={{ width: '100%' }}
                              transition={{
                                duration: paused ? 0.2 : SLIDE_DURATION_MS / 1000,
                                ease: 'linear',
                              }}
                              className="h-full bg-[#008BB8]"
                            />
                          )}
                        </div>
                      </button>

                      {/* Quick + Add button on individual products (Desktop hover) */}
                      {!slide.isCollection && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAdd(slide);
                          }}
                          disabled={slide.stock <= 0}
                          aria-label={`إضافة ${slide.name} للسلة`}
                          className="hidden sm:flex absolute top-1.5 left-1.5 z-20 w-6 h-6 rounded-full bg-white/95 hover:bg-[#111111] text-[#111111] hover:text-white border border-[#DCE6EE] items-center justify-center shadow-xs transition-colors active:scale-90"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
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
