import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ShoppingBag,
  Check,
  ArrowLeft,
  ArrowRight,
  ArrowDownLeft,
  Eye,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

// Architectural cinema easing curves (calm, weighted, tactile — never bouncy)
const EDITORIAL_EASE = [0.16, 1, 0.3, 1];
const CURTAIN_EASE = [0.76, 0, 0.24, 1];
const AUTO_ADVANCE_MS = 6500;

// Full 4-step PIOVERA GO SMOOTH sunlit editorial collection (matching bottle numbers N° 01 -> N° 04)
const RITUAL_STEPS = [
  {
    id: 'prod-shampoo',
    step: '01',
    shortLabel: 'الشامبو',
    arabicTitle: 'شامبو الشعر GO SMOOTH',
    enName: 'Hair Shampoo',
    ritualRole: 'الخطوة الأولى · تنظيف لطيف',
    tagline: 'تنظيف متوازن لفروة الرأس والشعر بتركيبة خالية من السلفات القاسية وعطر المسك الأبيض.',
    meta: 'خالٍ من السلفات · 500 مل',
    image: '/images/gosmooth-shampoo.jpg',
    fallbackPrice: 360,
    fallbackOldPrice: 440,
    fallbackSize: '500 مل',
  },
  {
    id: 'prod-conditioner',
    step: '02',
    shortLabel: 'البلسم',
    arabicTitle: 'بلسم الشعر GO SMOOTH',
    enName: 'Hair Conditioner',
    ritualRole: 'الخطوة الثانية · ترطيب عميق',
    tagline: 'يفك التشابك فوراً ويعيد النعومة والمرونة للشعر الجاف والمجهد من أول استخدام.',
    meta: 'ترطيب وانسيابية · 500 مل',
    image: '/images/gosmooth-conditioner.jpg',
    fallbackPrice: 380,
    fallbackOldPrice: 460,
    fallbackSize: '500 مل',
  },
  {
    id: 'prod-mask',
    step: '03',
    shortLabel: 'حمام الكريم',
    arabicTitle: 'حمام كريم وماسك الشعر GO SMOOTH',
    enName: 'Hair Treatment Mask',
    ritualRole: 'الخطوة الثالثة · إصلاح مكثف',
    tagline: 'قوام كريمي غني يرمّم الألياف المتضررة ويهدّئ الهيشان ويعيد اللمعان الصحي للشعر التالف.',
    meta: 'تغذية وإصلاح عميق · 500 مل',
    image: '/images/gosmooth-mask.jpg',
    fallbackPrice: 440,
    fallbackOldPrice: 540,
    fallbackSize: '500 مل',
  },
  {
    id: 'prod-serum',
    step: '04',
    shortLabel: 'السيروم',
    arabicTitle: 'سيروم الشعر GO SMOOTH',
    enName: 'Hair Serum',
    ritualRole: 'الخطوة الرابعة · لمعان وحماية',
    tagline: 'تركيبة خفيفة غير دهنية تمنح لمعاناً طبيعياً فورياً وتغلق الأطراف المتقصفة وتحميها من الحرارة.',
    meta: 'لمعان وحماية حرارية · 100 مل',
    image: '/images/gosmooth-serum.jpg',
    fallbackPrice: 390,
    fallbackOldPrice: 480,
    fallbackSize: '100 مل',
  },
];

export default function HeroSection({
  products = [],
  onExploreProducts,
  onOrderRoutine,
  onQuickAdd,
  onQuickInspect,
}) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [previousIdx, setPreviousIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [transitionId, setTransitionId] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);

  // Subtle physical scroll-linked parallax on desktop only (prevents mobile overlap/jitter)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const mainFrameParallax = useTransform(scrollYProgress, [0, 1], [0, -18]);

  const items = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return RITUAL_STEPS.map((step, idx) => ({
      ...step,
      product: byId.get(step.id) || products[idx] || null,
    }));
  }, [products]);

  const activeItem = items[activeIdx % items.length];
  const previousItem = items[previousIdx % items.length];
  const nextIdx = (activeIdx + 1) % items.length;
  const nextItem = items[nextIdx];
  const activeProduct = activeItem?.product;

  // Preload all 4 editorial photographs so curtain transitions are instantaneous
  useEffect(() => {
    RITUAL_STEPS.forEach((step) => {
      const img = new Image();
      img.src = step.image;
    });
  }, []);

  const selectStep = useCallback(
    (targetIdx, explicitDir = null) => {
      const total = items.length;
      const normalized = ((targetIdx % total) + total) % total;
      if (normalized === activeIdx) return;

      const computedDir =
        explicitDir !== null ? explicitDir : normalized > activeIdx ? 1 : -1;

      setPreviousIdx(activeIdx);
      setDirection(computedDir);
      setActiveIdx(normalized);
      setTransitionId((n) => n + 1);
    },
    [activeIdx, items.length]
  );

  const handleStepDelta = useCallback(
    (delta) => {
      selectStep(activeIdx + delta, delta);
    },
    [activeIdx, selectStep]
  );

  // Calm magazine-paced auto-advance (pauses whenever user hovers or interacts)
  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = setTimeout(() => {
      handleStepDelta(1);
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [activeIdx, isPaused, prefersReducedMotion, handleStepDelta]);

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -36 || info.velocity.x < -260) {
      handleStepDelta(1);
    } else if (info.offset.x > 36 || info.velocity.x > 260) {
      handleStepDelta(-1);
    }
  };

  const handleQuickAdd = (product) => {
    if (!product || product.stock <= 0) return;
    onQuickAdd?.(product);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1350);
  };

  const priceValue = activeProduct?.price ?? activeItem.fallbackPrice;
  const oldPriceValue = activeProduct?.oldPrice ?? activeItem.fallbackOldPrice;
  const sizeValue = activeProduct?.size ?? activeItem.fallbackSize;

  // Direction-aware full-frame curtain wipe (sweeps cleanly edge-to-edge)
  const curtainInitialClip =
    direction >= 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative bg-[#F4F1EB] text-[#141619] border-b border-[#E4DED4] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-5 sm:pt-7 sm:pb-12 lg:pt-9 lg:pb-14">
        {/* TOP EDITORIAL MASTHEAD HAIRLINE (Desktop) */}
        <div className="hidden lg:flex items-center justify-between pb-4 mb-6 border-b border-[#DFD9CE] text-[11px] font-semibold text-[#646A71]">
          <div className="flex items-center gap-3">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#008BB8]" />
            <span>مجموعة العناية المتكاملة بالشعر — ٤ خطوات بعطر المسك الأبيض</span>
          </div>
          <div
            dir="ltr"
            style={{ fontFamily: 'var(--font-serif-en)' }}
            className="text-sm italic tracking-wider text-[#3C4249]"
          >
            Piovera · Go Smooth Edition — 0{activeIdx + 1} / 0{items.length}
          </div>
        </div>

        {/* MOBILE COMPACT EDITORIAL HEADLINE ABOVE THE PHOTO — FITS ENTIRE FIRST SCREEN IN ONE VIEW */}
        <div className="lg:hidden mb-2.5 text-right">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#008BB8]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#008BB8]" />
              <span>مجموعة GO SMOOTH · المسك الأبيض</span>
            </span>
            <span
              dir="ltr"
              className="text-[10.5px] font-extrabold tracking-widest text-[#5C636B]"
            >
              0{activeIdx + 1} / 0{items.length}
            </span>
          </div>

          <h1 className="text-[20px] sm:text-2xl font-extrabold text-[#141619] leading-[1.22] tracking-tight">
            روتين الحرير،{' '}
            <span className="text-[#4A535C] font-bold">بلمسة المسك الأبيض.</span>
          </h1>
        </div>

        {/* MAIN ASYMMETRIC EDITORIAL GRID */}
        <div className="grid lg:grid-cols-12 gap-3.5 sm:gap-6 lg:gap-10 items-center">
          {/* VISUAL GALLERY STAGE — PURE, 100% CLEAN UNOBSTRUCTED PHOTOGRAPHY (ZERO TEXT ON IMAGES) */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative flex items-end gap-2.5 sm:gap-4 lg:gap-5">
              {/* PRIMARY FULL-BLEED EDITORIAL PHOTOGRAPH — ZERO OVERLAYS, ZERO TEXT, ZERO SCRIM */}
              <motion.div
                style={{
                  y: prefersReducedMotion ? 0 : undefined,
                }}
                className="relative flex-1 min-w-0 lg:will-change-transform"
              >
                <motion.div
                  style={{ y: prefersReducedMotion ? 0 : mainFrameParallax }}
                  className="hidden lg:block"
                >
                  <motion.div
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.14}
                    onDragStart={() => setIsPaused(true)}
                    onDragEnd={(e, info) => {
                      handleDragEnd(e, info);
                      setTimeout(() => setIsPaused(false), 2000);
                    }}
                    className="relative aspect-[4/4.65] w-full overflow-hidden rounded-2xl bg-[#E9E4DB] select-none cursor-grab active:cursor-grabbing shadow-[0_24px_60px_-34px_rgba(20,22,25,0.28)]"
                  >
                    {/* Base Layer: Outgoing Photograph Receding Smoothly */}
                    <motion.img
                      key={`desk-prev-${previousItem.id}-${transitionId}`}
                      src={previousItem.image}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      initial={{ scale: 1, opacity: 1 }}
                      animate={{
                        scale: transitionId > 0 && !prefersReducedMotion ? 0.96 : 1,
                        opacity: transitionId > 0 ? 0.85 : 1,
                      }}
                      transition={{ duration: 0.85, ease: CURTAIN_EASE }}
                      className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                    />

                    {/* Foreground Layer: Incoming Photograph Curtain Wipe */}
                    <motion.div
                      key={`desk-curr-${activeItem.id}-${transitionId}`}
                      initial={
                        transitionId === 0 || prefersReducedMotion
                          ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                          : { clipPath: curtainInitialClip, opacity: 1 }
                      }
                      animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
                      transition={{ duration: 0.88, ease: CURTAIN_EASE }}
                      className="absolute inset-0 overflow-hidden"
                    >
                      <motion.img
                        src={activeItem.image}
                        alt={activeProduct?.name || activeItem.arabicTitle}
                        draggable={false}
                        initial={
                          prefersReducedMotion
                            ? { scale: 1 }
                            : {
                                scale: transitionId === 0 ? 1.06 : 1.12,
                                x: transitionId === 0 ? 0 : direction >= 0 ? -16 : 16,
                              }
                        }
                        animate={{ scale: 1, x: 0 }}
                        transition={{ duration: 1.1, ease: EDITORIAL_EASE }}
                        className="w-full h-full object-cover object-center pointer-events-none"
                      />
                    </motion.div>
                  </motion.div>
                </motion.div>

                {/* MOBILE & TABLET CLEAN PHOTO FRAME (Sized proportionally so entire Hero fits Screen 1) */}
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.14}
                  onDragStart={() => setIsPaused(true)}
                  onDragEnd={(e, info) => {
                    handleDragEnd(e, info);
                    setTimeout(() => setIsPaused(false), 2000);
                  }}
                  className="lg:hidden relative aspect-[4/4.15] max-h-[268px] sm:max-h-[420px] w-full overflow-hidden rounded-2xl bg-[#E9E4DB] select-none cursor-grab active:cursor-grabbing shadow-[0_18px_40px_-24px_rgba(20,22,25,0.28)]"
                >
                  {/* Base Layer */}
                  <motion.img
                    key={`mob-prev-${previousItem.id}-${transitionId}`}
                    src={previousItem.image}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    initial={{ scale: 1, opacity: 1 }}
                    animate={{
                      scale: transitionId > 0 && !prefersReducedMotion ? 0.96 : 1,
                      opacity: transitionId > 0 ? 0.85 : 1,
                    }}
                    transition={{ duration: 0.8, ease: CURTAIN_EASE }}
                    className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                  />

                  {/* Incoming Layer */}
                  <motion.div
                    key={`mob-curr-${activeItem.id}-${transitionId}`}
                    initial={
                      transitionId === 0 || prefersReducedMotion
                        ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                        : { clipPath: curtainInitialClip, opacity: 1 }
                    }
                    animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
                    transition={{ duration: 0.82, ease: CURTAIN_EASE }}
                    className="absolute inset-0 overflow-hidden"
                  >
                    <motion.img
                      src={activeItem.image}
                      alt={activeProduct?.name || activeItem.arabicTitle}
                      draggable={false}
                      initial={
                        prefersReducedMotion
                          ? { scale: 1 }
                          : {
                              scale: transitionId === 0 ? 1.05 : 1.1,
                              x: transitionId === 0 ? 0 : direction >= 0 ? -12 : 12,
                            }
                      }
                      animate={{ scale: 1, x: 0 }}
                      transition={{ duration: 1, ease: EDITORIAL_EASE }}
                      className="w-full h-full object-cover object-center pointer-events-none"
                    />
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* SECONDARY PEEKING NEXT-PRODUCT PHOTO (Now Visible on Mobile TOO for Editorial Lookbook Proportions! Zero Text On Image) */}
              <motion.button
                type="button"
                onClick={() => handleStepDelta(1)}
                whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                aria-label={`الانتقال إلى ${nextItem.shortLabel}`}
                className="flex flex-col text-right w-[92px] sm:w-[136px] lg:w-[164px] shrink-0 group focus:outline-none"
              >
                <div className="relative w-full aspect-[3/4] overflow-hidden rounded-xl bg-[#E7E1D7] border border-[#DDD7CB] shadow-[0_14px_30px_-20px_rgba(20,22,25,0.24)]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={`peek-${nextItem.id}`}
                      src={nextItem.image}
                      alt={nextItem.shortLabel}
                      draggable={false}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </AnimatePresence>
                </div>

                <div className="mt-1.5 sm:mt-2.5 flex items-center justify-between gap-1 px-0.5">
                  <div className="min-w-0">
                    <span className="block text-[9.5px] sm:text-[10px] font-semibold text-[#787F87]">
                      التالي
                    </span>
                    <span className="block text-[11px] sm:text-xs font-extrabold text-[#141619] group-hover:text-[#008BB8] transition-colors truncate">
                      {nextItem.shortLabel}
                    </span>
                  </div>
                  <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#787F87] group-hover:text-[#008BB8] group-hover:-translate-x-0.5 transition-all shrink-0" />
                </div>
              </motion.button>
            </div>

            {/* DESKTOP CLEAN CONTROL BAR BELOW THE PHOTOS (Keeps Photos 100% Text-Free!) */}
            <div className="hidden lg:flex items-center justify-between gap-4 mt-4 pt-3.5 border-t border-[#DFD9CE]">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  dir="ltr"
                  className="text-xs font-extrabold tracking-widest text-[#008BB8]"
                >
                  N° {activeItem.step}
                </span>
                <span className="text-[#C8C1B6]">·</span>
                <span
                  dir="ltr"
                  style={{ fontFamily: 'var(--font-serif-en)' }}
                  className="text-base italic text-[#2B3036]"
                >
                  {activeItem.enName}
                </span>
                <span className="text-[#C8C1B6]">·</span>
                <span className="text-xs font-semibold text-[#646A71] truncate">
                  {activeItem.meta}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStepDelta(-1)}
                  aria-label="المنتج السابق"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#141619] text-[#141619] hover:text-[#F4F1EB] border border-[#DDD7CB] flex items-center justify-center transition-colors active:scale-95"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepDelta(1)}
                  aria-label="المنتج التالي"
                  className="w-9 h-9 rounded-full bg-[#141619] hover:bg-[#0084B0] text-[#F4F1EB] flex items-center justify-center transition-colors active:scale-95"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* MOBILE CLEAN ARCHITECTURAL 4-STEP SWITCHER (All 4 Products Including حمام الكريم on 1 Crisp Row) */}
            <div className="lg:hidden mt-2.5">
              <div className="grid grid-cols-4 border-b border-[#DCD6CA]">
                {items.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectStep(idx)}
                      className={`relative pb-2 pt-0.5 px-0.5 text-center transition-colors focus:outline-none ${
                        isActive ? 'text-[#141619]' : 'text-[#7A8087] hover:text-[#141619]'
                      }`}
                    >
                      <span
                        dir="ltr"
                        className={`block text-[9.5px] font-bold tracking-widest ${
                          isActive ? 'text-[#008BB8]' : 'text-[#9A9FA6]'
                        }`}
                      >
                        {item.step}
                      </span>
                      <span className="block mt-0.5 text-[11px] sm:text-xs font-extrabold whitespace-nowrap leading-tight">
                        {item.shortLabel}
                      </span>

                      {isActive && (
                        <motion.span
                          layoutId="mobileEditorialRule"
                          transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                          className="absolute bottom-[-1px] inset-x-1 h-[2px] bg-[#141619]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Quiet Progress Hairline Beneath Mobile Bar */}
              <div className="h-[1.5px] w-full bg-transparent overflow-hidden">
                {!isPaused && !prefersReducedMotion && (
                  <motion.div
                    key={`mob-progress-${activeIdx}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'right' }}
                    className="h-full w-full bg-[#008BB8]/60"
                  />
                )}
              </div>
            </div>
          </div>

          {/* EDITORIAL COPY, 4-STEP CHAPTER INDEX & ACTIONS — RIGHT SIDE ON DESKTOP */}
          <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col justify-between text-right">
            {/* Desktop Editorial Headline with Masked Reveal (Hidden on Mobile because Mobile Headline sits cleanly at Top!) */}
            <div className="hidden lg:block">
              <div className="overflow-hidden">
                <motion.p
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                  className="text-xs font-bold tracking-wide text-[#008BB8] mb-3"
                >
                  {activeItem.ritualRole}
                </motion.p>
              </div>

              <h1 className="text-[42px] xl:text-[46px] font-extrabold text-[#141619] leading-[1.2] tracking-tight">
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
                    className="block"
                  >
                    روتين الحرير،
                  </motion.span>
                </span>
                <span className="block overflow-hidden mt-0.5">
                  <motion.span
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.75, delay: 0.08, ease: EDITORIAL_EASE }}
                    className="block text-[#4A535C] font-bold"
                  >
                    بلمسة المسك الأبيض.
                  </motion.span>
                </span>
              </h1>
            </div>

            {/* Active Product Details (Mobile & Desktop Smooth Cross-Fade) */}
            <div className="mt-0.5 sm:mt-2 lg:mt-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`info-${activeItem.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-[15px] sm:text-lg lg:text-xl font-extrabold text-[#141619] leading-snug truncate">
                        {activeProduct?.name || activeItem.arabicTitle}
                      </h2>
                      <span className="lg:hidden inline-block text-[10.5px] font-bold text-[#008BB8] mt-0.5">
                        {sizeValue} · {activeItem.ritualRole}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1.5 sm:gap-2 shrink-0">
                      <span className="text-base sm:text-xl font-extrabold text-[#141619]">
                        {formatCurrency(priceValue)}
                      </span>
                      {oldPriceValue && oldPriceValue > priceValue && (
                        <span className="text-[11px] sm:text-sm text-[#8F959C] line-through">
                          {formatCurrency(oldPriceValue)}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-1 sm:mt-1.5 text-[11.5px] sm:text-sm text-[#575E66] leading-[1.7] line-clamp-2 lg:line-clamp-none">
                    {activeItem.tagline}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* DESKTOP INTERACTIVE 4-STEP EDITORIAL CHAPTER INDEX */}
            <div className="hidden lg:block mt-6 border-t border-[#DCD6CA]">
              {items.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectStep(idx)}
                    className="group relative w-full text-right py-3 border-b border-[#DCD6CA] focus:outline-none transition-colors"
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-[-1px] inset-x-0 h-[1.5px] bg-[#141619]/15 overflow-hidden"
                      >
                        {!isPaused && !prefersReducedMotion ? (
                          <motion.span
                            key={`desk-rule-${activeIdx}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }}
                            style={{ transformOrigin: 'right' }}
                            className="block h-full w-full bg-[#141619]"
                          />
                        ) : (
                          <span className="block h-full w-full bg-[#141619]" />
                        )}
                      </span>
                    )}

                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          dir="ltr"
                          className={`text-xs font-extrabold tracking-widest transition-colors ${
                            isActive
                              ? 'text-[#008BB8]'
                              : 'text-[#969BA2] group-hover:text-[#141619]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <span
                          className={`text-sm font-extrabold transition-colors ${
                            isActive
                              ? 'text-[#141619]'
                              : 'text-[#61676E] group-hover:text-[#141619]'
                          }`}
                        >
                          {item.shortLabel}
                        </span>
                        <span
                          dir="ltr"
                          style={{ fontFamily: 'var(--font-serif-en)' }}
                          className={`text-sm italic transition-colors ${
                            isActive ? 'text-[#5A6169]' : 'text-[#A3A8AE]'
                          }`}
                        >
                          {item.enName}
                        </span>
                      </div>

                      <span className="text-[11px] font-semibold text-[#7A8087] shrink-0">
                        {item.product?.size || item.fallbackSize}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* CLEAN ARCHITECTURAL CTAs */}
            <div className="mt-3 sm:mt-5 lg:mt-6 flex items-center gap-2 sm:gap-3">
              {activeProduct && (
                <button
                  type="button"
                  onClick={() => handleQuickAdd(activeProduct)}
                  disabled={activeProduct.stock <= 0}
                  className="group relative flex-1 sm:flex-initial overflow-hidden min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#141619] text-[#F4F1EB] px-4 sm:px-7 py-2.5 sm:py-3 text-xs sm:text-sm font-bold transition-transform active:scale-[0.98] disabled:opacity-40"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 translate-y-full group-hover:translate-y-0 bg-[#0084B0] transition-transform duration-400 ease-out"
                  />
                  <span className="relative z-10 inline-flex items-center gap-1.5 sm:gap-2">
                    {justAddedId === activeProduct.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>تمت الإضافة</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>أضيفي للطلب</span>
                      </>
                    )}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onOrderRoutine}
                className="flex-1 sm:flex-initial min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full bg-transparent hover:bg-[#141619]/5 text-[#141619] border border-[#141619]/25 hover:border-[#141619] px-3.5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-bold transition-colors active:scale-[0.98]"
              >
                <span>المجموعة الكاملة</span>
              </button>
            </div>

            {/* Minimal Editorial Secondary Links */}
            <div className="mt-2.5 sm:mt-4 flex items-center justify-between lg:justify-start gap-3 sm:gap-4 text-[11px] sm:text-xs font-bold text-[#61676E]">
              {activeProduct && (
                <button
                  type="button"
                  onClick={() => onQuickInspect?.(activeProduct)}
                  className="inline-flex items-center gap-1.5 hover:text-[#141619] transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>التفاصيل والمكونات</span>
                </button>
              )}
              <span className="hidden lg:inline text-[#CFC9BE]">|</span>
              <button
                type="button"
                onClick={onExploreProducts}
                className="inline-flex items-center gap-1 hover:text-[#141619] transition-colors"
              >
                <span>كل المنتجات</span>
                <ArrowDownLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
