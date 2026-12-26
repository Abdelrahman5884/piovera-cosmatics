import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Eye, Sparkles, Check, ArrowDownLeft } from 'lucide-react';
import { formatCurrency, LUXURY_EASE } from '../../utils/formatters';

// Dark-luxury studio bottle configurations matched to exact generated 3:4 photography
const HERO_BOTTLES = [
  {
    id: 'prod-serum',
    step: '01',
    shortLabel: 'السيروم',
    enTag: 'N° 04 · HAIR SERUM',
    tagline: 'لمعان حريري فوري وحماية للأطراف بعطر المسك الأبيض',
    heroImage: '/images/hero-dark-serum.jpg',
    // Exact Y% seam where clear cap meets flat white bottle shoulder
    capCutPct: 52.0,
    mistTopPct: 48,
    capLiftPx: -56,
  },
  {
    id: 'prod-shampoo',
    step: '02',
    shortLabel: 'الشامبو',
    enTag: 'N° 01 · HAIR SHAMPOO',
    tagline: 'تنظيف عميق لطيف وتغذية متكاملة خالية من السلفات',
    heroImage: '/images/hero-dark-shampoo.jpg',
    capCutPct: 32.2,
    mistTopPct: 29,
    capLiftPx: -42,
  },
  {
    id: 'prod-conditioner',
    step: '03',
    shortLabel: 'البلسم',
    enTag: 'N° 02 · HAIR CONDITIONER',
    tagline: 'ترطيب عميق وانسيابية حريرية تفك التشابك من أول استخدام',
    heroImage: '/images/hero-dark-conditioner.jpg',
    capCutPct: 32.5,
    mistTopPct: 29,
    capLiftPx: -42,
  },
];

// Choreographed 3D-depth botanical & serum ingredient burst framing the bottle cleanly on mobile & desktop
// Values are offset from resting center (-50%, -50%) so Framer Motion interpolates pure % smoothly at 60fps
const BURST_INGREDIENTS = [
  {
    id: 'jasmine-top-right',
    src: '/images/hero-ing-jasmine.jpg',
    alt: 'زهرة المسك الأبيض',
    x: '42%',
    y: '-108%',
    rotateFrom: -28,
    rotateTo: 14,
    scale: 1.04,
    sizeClass: 'w-28 h-28 sm:w-40 sm:h-40 lg:w-48 lg:h-48',
    delay: 0.12,
    floatY: [-7, 7],
    floatDuration: 3.8,
    layer: 'front',
  },
  {
    id: 'aqua-top-left',
    src: '/images/hero-ing-aqua.jpg',
    alt: 'ترطيب عميق نقي',
    x: '-142%',
    y: '-102%',
    rotateFrom: 25,
    rotateTo: -16,
    scale: 1.06,
    sizeClass: 'w-28 h-28 sm:w-40 sm:h-40 lg:w-48 lg:h-48',
    delay: 0.16,
    floatY: [6, -8],
    floatDuration: 4.1,
    layer: 'back',
  },
  {
    id: 'amber-bottom-left',
    src: '/images/hero-ing-amber.jpg',
    alt: 'قطرات زيت الأرجان والسيروم الحريري',
    x: '-146%',
    y: '18%',
    rotateFrom: -20,
    rotateTo: 10,
    scale: 0.96,
    sizeClass: 'w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40',
    delay: 0.22,
    floatY: [-6, 6],
    floatDuration: 3.4,
    layer: 'front',
  },
  {
    id: 'jasmine-bottom-right',
    src: '/images/hero-ing-jasmine.jpg',
    alt: 'عطر المسك الأبيض الفاخر',
    x: '46%',
    y: '12%',
    rotateFrom: 42,
    rotateTo: -22,
    scale: 0.85,
    sizeClass: 'w-22 h-22 sm:w-32 sm:h-32 lg:w-38 lg:h-38',
    delay: 0.26,
    floatY: [7, -6],
    floatDuration: 4.3,
    layer: 'front',
  },
  {
    id: 'amber-top-right',
    src: '/images/hero-ing-amber.jpg',
    alt: 'قطرة لمعان ذهبية',
    x: '-8%',
    y: '-172%',
    rotateFrom: -14,
    rotateTo: 12,
    scale: 0.78,
    sizeClass: 'w-16 h-16 sm:w-22 sm:h-22 lg:w-26 lg:h-26',
    delay: 0.18,
    floatY: [-8, 5],
    floatDuration: 3.2,
    layer: 'back',
  },
  {
    id: 'aqua-top-center',
    src: '/images/hero-ing-aqua.jpg',
    alt: 'انتعاش ونعومة',
    x: '-92%',
    y: '-166%',
    rotateFrom: -35,
    rotateTo: 24,
    scale: 0.74,
    sizeClass: 'w-18 h-18 sm:w-24 sm:h-24 lg:w-28 lg:h-28',
    delay: 0.24,
    floatY: [5, -7],
    floatDuration: 3.9,
    layer: 'back',
  },
];

// Soft luminous micro-sparks rising from open bottle
const AROMA_SPARKS = [
  { id: 1, left: '46%', size: 4, delay: 0, dx: -18, dy: -120 },
  { id: 2, left: '52%', size: 5, delay: 0.25, dx: 22, dy: -145 },
  { id: 3, left: '49%', size: 3, delay: 0.5, dx: -8, dy: -165 },
  { id: 4, left: '54%', size: 4, delay: 0.75, dx: 30, dy: -115 },
  { id: 5, left: '45%', size: 3.5, delay: 1.0, dx: -28, dy: -135 },
  { id: 6, left: '51%', size: 4.5, delay: 1.25, dx: 12, dy: -155 },
];

export default function HeroSection({
  products = [],
  onExploreProducts,
  onOrderRoutine,
  onQuickAdd,
  onQuickInspect,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isBursting, setIsBursting] = useState(false);
  const [cycleSeed, setCycleSeed] = useState(0);
  const [justAddedId, setJustAddedId] = useState(null);

  const stageItems = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return HERO_BOTTLES.map((cfg, idx) => ({
      ...cfg,
      product: map.get(cfg.id) || products[idx] || null,
    }));
  }, [products]);

  const activeItem = stageItems[activeIdx % stageItems.length];
  const activeProduct = activeItem?.product;

  // Choreographed luxury loop matching the reference commercial:
  // Poised (1.1s) -> Cap Lifts + Ingredients Burst & Float (4.4s) -> Smoothly Returns & Closes (2.3s) -> Repeat
  useEffect(() => {
    let openTimer;
    let closeTimer;
    let loopTimer;

    const runSequence = () => {
      setIsBursting(false);
      openTimer = setTimeout(() => {
        setIsBursting(true);
      }, 1100);

      closeTimer = setTimeout(() => {
        setIsBursting(false);
      }, 5600);

      loopTimer = setTimeout(() => {
        runSequence();
      }, 7900);
    };

    runSequence();

    return () => {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      clearTimeout(loopTimer);
    };
  }, [activeIdx, cycleSeed]);

  const handleSelectBottle = (idx) => {
    if (idx === activeIdx) {
      setIsBursting((prev) => !prev);
      return;
    }
    setActiveIdx(idx);
  };

  const handleToggleBurst = () => {
    if (isBursting) {
      setIsBursting(false);
    } else {
      setIsBursting(true);
    }
  };

  const handleReplayBurst = () => {
    setCycleSeed((s) => s + 1);
  };

  const handleQuickAdd = (product) => {
    if (!product || product.stock <= 0) return;
    onQuickAdd?.(product);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1200);
  };

  return (
    <section className="relative overflow-hidden bg-[#050C14] text-white pt-6 pb-16 sm:pt-10 sm:pb-24 lg:pt-14 lg:pb-28">
      {/* Cinematic Dark Studio Atmospheric Backlighting & Swirling Silk Mist */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Deep Subtle Center Spotlight Behind Bottle */}
        <motion.div
          animate={{
            scale: isBursting ? [1, 1.22, 1.15] : [0.95, 1.04, 0.95],
            opacity: isBursting ? 0.45 : 0.24,
          }}
          transition={{ duration: 1.6, ease: LUXURY_EASE }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[620px] sm:h-[620px] rounded-full bg-radial from-[#38C6F0]/35 via-[#008BB8]/12 to-transparent blur-3xl"
        />

        {/* Warm Champagne Accent Halo Echoing Argan Silk Drops During Burst */}
        <motion.div
          animate={{
            opacity: isBursting ? 0.26 : 0.06,
            scale: isBursting ? 1.18 : 0.85,
          }}
          transition={{ duration: 1.4, ease: LUXURY_EASE }}
          className="absolute top-[42%] left-[48%] -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] sm:w-[460px] sm:h-[460px] rounded-full bg-radial from-[#F5C16C]/35 via-[#D49B42]/10 to-transparent blur-3xl"
        />

        {/* Ethereal Drifting Smoke Ribbons (Left & Right) */}
        <motion.div
          animate={{ x: [-24, 24, -24], opacity: [0.1, 0.22, 0.1] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[22%] -left-24 w-[420px] h-[180px] rounded-full bg-gradient-to-r from-transparent via-[#9CE7FC]/14 to-transparent blur-3xl -rotate-12"
        />
        <motion.div
          animate={{ x: [22, -22, 22], opacity: [0.08, 0.18, 0.08] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[18%] -right-24 w-[440px] h-[190px] rounded-full bg-gradient-to-l from-transparent via-[#E6F4FA]/12 to-transparent blur-3xl rotate-12"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-4 items-center min-h-[540px] lg:min-h-[600px]">
          {/* RIGHT ZONE (Editorial Luxury Headline & Minimalist Bordered CTAs) */}
          <div className="lg:col-span-4 text-right order-2 lg:order-1 z-20">
            <motion.p
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE }}
              dir="ltr"
              className="inline-flex items-center gap-2.5 text-[10px] sm:text-xs font-bold tracking-[0.28em] uppercase text-[#7DE2FF]/90"
            >
              <span className="w-6 h-[1px] bg-[#38C6F0]/70" />
              <span>{activeItem.enTag}</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: LUXURY_EASE }}
              className="mt-3 sm:mt-4 text-[28px] sm:text-4xl lg:text-[42px] xl:text-[46px] font-black text-white leading-[1.2] tracking-tight"
            >
              أكثر من مجرد
              <span className="block text-[#5CD8FA] mt-1">عناية بشعركِ</span>
            </motion.h1>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="mt-3 sm:mt-4 space-y-2"
              >
                <p className="text-xs sm:text-[15px] text-[#B8CCD9] leading-[1.85] max-w-sm">
                  {activeItem.tagline}
                </p>

                {activeProduct && (
                  <div className="flex items-baseline gap-2.5 pt-1">
                    <span className="text-xl sm:text-2xl font-black text-white">
                      {formatCurrency(activeProduct.price)}
                    </span>
                    {activeProduct.oldPrice && activeProduct.oldPrice > activeProduct.price && (
                      <span className="text-xs sm:text-sm text-[#6B8296] line-through">
                        {formatCurrency(activeProduct.oldPrice)}
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-[#7DE2FF]/80">
                      · {activeProduct.size}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Luxury Framed CTAs Inspired by Reference Commercial */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: LUXURY_EASE }}
              className="mt-5 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3"
            >
              {activeProduct && (
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleQuickAdd(activeProduct)}
                  disabled={activeProduct.stock <= 0}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#38C6F0] text-[#050C14] hover:text-[#050C14] px-5 sm:px-7 py-3 text-xs sm:text-sm font-black shadow-[0_14px_34px_-10px_rgba(56,198,240,0.45)] transition-colors disabled:opacity-40"
                >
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
                </motion.button>
              )}

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOrderRoutine}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-full bg-transparent hover:bg-white/10 text-white border border-white/30 hover:border-[#38C6F0] px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold tracking-wide transition-colors"
              >
                <span>المجموعة الكاملة</span>
              </motion.button>
            </motion.div>

            {/* Secondary Minimal Actions: Inspect Product / Explore / Trigger Burst */}
            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-4 text-[11px] sm:text-xs font-bold text-[#8FA7B9]">
              <button
                type="button"
                onClick={handleToggleBurst}
                className="inline-flex items-center gap-1.5 text-[#7DE2FF] hover:text-white transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isBursting ? 'إغلاق العبوة' : 'افتحي المكونات'}</span>
              </button>

              {activeProduct && (
                <>
                  <span className="text-white/20">|</span>
                  <button
                    type="button"
                    onClick={() => onQuickInspect?.(activeProduct)}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>التفاصيل</span>
                  </button>
                </>
              )}

              <span className="text-white/20">|</span>
              <button
                type="button"
                onClick={onExploreProducts}
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>كل المنتجات</span>
                <ArrowDownLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* CENTER CINEMATIC BOTTLE STAGE WITH CAP-LIFT + 3D INGREDIENT BURST */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center justify-center relative">
            <div
              onClick={handleReplayBurst}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleReplayBurst();
              }}
              aria-label="اضغطي لعرض انفجار مكونات العبوة"
              className="relative w-[265px] sm:w-[350px] lg:w-[410px] aspect-[3/4] mx-auto flex items-center justify-center select-none cursor-pointer group"
            >
              {/* LAYER 1: Rising Ethereal Aroma Plume Behind Bottle Neck */}
              <motion.div
                aria-hidden="true"
                style={{ top: `${activeItem.mistTopPct}%` }}
                animate={
                  isBursting
                    ? { opacity: [0, 0.85, 0.65], scaleY: [0.2, 1.25, 1.1], y: [20, -40, -52] }
                    : { opacity: 0, scaleY: 0.2, y: 20 }
                }
                transition={{ duration: 1.1, ease: LUXURY_EASE }}
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-full w-32 sm:w-44 h-44 sm:h-60 z-10"
              >
                <div className="w-full h-full rounded-full bg-gradient-to-t from-[#7DE2FF]/50 via-white/35 to-transparent blur-2xl" />
                <div className="absolute inset-x-6 bottom-0 h-3/4 rounded-full bg-gradient-to-t from-[#F5C16C]/35 via-white/25 to-transparent blur-xl" />
              </motion.div>

              {/* LAYER 2: Luminous Micro-Sparks Floating Upward During Burst */}
              <div
                aria-hidden="true"
                style={{ top: `${activeItem.mistTopPct}%` }}
                className="pointer-events-none absolute inset-x-0 z-20"
              >
                {isBursting &&
                  AROMA_SPARKS.map((spark) => (
                    <motion.span
                      key={`${activeItem.id}-${spark.id}`}
                      initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                      animate={{
                        opacity: [0, 0.9, 0],
                        x: [0, spark.dx * 0.6, spark.dx],
                        y: [0, spark.dy * 0.55, spark.dy],
                        scale: [0, 1.2, 0.3],
                      }}
                      transition={{
                        duration: 2.4,
                        delay: spark.delay,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                      style={{
                        left: spark.left,
                        width: spark.size,
                        height: spark.size,
                      }}
                      className="absolute rounded-full bg-[#B8F0FF] shadow-[0_0_10px_#38C6F0]"
                    />
                  ))}
              </div>

              {/* LAYER 3A: Back-Depth Botanical Ingredients Behind Bottle (z-10) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
              >
                {BURST_INGREDIENTS.filter((i) => i.layer === 'back').map((ing) => (
                  <motion.div
                    key={ing.id}
                    style={{ top: `${activeItem.mistTopPct + 2}%`, left: '50%' }}
                    initial={false}
                    animate={
                      isBursting
                        ? {
                            x: ing.x,
                            y: ing.y,
                            scale: ing.scale,
                            rotate: ing.rotateTo,
                            opacity: 1,
                          }
                        : {
                            x: '-50%',
                            y: '-50%',
                            scale: 0.14,
                            rotate: ing.rotateFrom,
                            opacity: 0,
                          }
                    }
                    transition={{
                      duration: isBursting ? 0.95 : 0.72,
                      delay: isBursting ? ing.delay : 0.04,
                      ease: LUXURY_EASE,
                    }}
                    className={`absolute ${ing.sizeClass}`}
                  >
                    <motion.img
                      src={ing.src}
                      alt={ing.alt}
                      draggable={false}
                      animate={
                        isBursting
                          ? { y: ing.floatY, rotate: [-3, 3, -3] }
                          : { y: 0, rotate: 0 }
                      }
                      transition={{
                        duration: ing.floatDuration,
                        repeat: Infinity,
                        repeatType: 'mirror',
                        ease: 'easeInOut',
                      }}
                      className="w-full h-full object-contain mix-blend-screen select-none"
                    />
                  </motion.div>
                ))}
              </div>

              {/* LAYER 4: The Real Studio Bottle Split into Body + Animated Lifting Cap/Pump */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -12 }}
                  transition={{ duration: 0.55, ease: LUXURY_EASE }}
                  className="relative w-full h-full z-20"
                >
                  {/* Bottle Body + Wet Obsidian Slate Plinth (Side & Bottom Feathering Only — Zero Top Clip) */}
                  <img
                    src={activeItem.heroImage}
                    alt={activeProduct?.name || activeItem.shortLabel}
                    draggable={false}
                    style={{
                      clipPath: `inset(${activeItem.capCutPct - 0.3}% 0% 0% 0%)`,
                      maskImage:
                        'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                    }}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />

                  {/* Soft Bottom Feather So Slate Plinth Melts Into Obsidian Stage */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#050C14] via-[#050C14]/55 to-transparent z-10"
                  />

                  {/* Bottle Cap / Pump (Smoothly Lifts Upward & Returns Unclipped!) */}
                  <motion.img
                    src={activeItem.heroImage}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      clipPath: `inset(0% 0% ${100 - activeItem.capCutPct}% 0%)`,
                      maskImage:
                        'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
                    }}
                    animate={
                      isBursting
                        ? {
                            y: activeItem.capLiftPx,
                            scale: 1.03,
                            rotate: -2,
                          }
                        : {
                            y: 0,
                            scale: 1,
                            rotate: 0,
                          }
                    }
                    transition={{
                      duration: isBursting ? 0.85 : 0.72,
                      ease: LUXURY_EASE,
                    }}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none z-20"
                  />
                </motion.div>
              </AnimatePresence>

              {/* LAYER 5: Front-Depth Botanical Ingredients Framing Bottle Edges (z-30) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30"
              >
                {BURST_INGREDIENTS.filter((i) => i.layer === 'front').map((ing) => (
                  <motion.div
                    key={ing.id}
                    style={{ top: `${activeItem.mistTopPct + 2}%`, left: '50%' }}
                    initial={false}
                    animate={
                      isBursting
                        ? {
                            x: ing.x,
                            y: ing.y,
                            scale: ing.scale,
                            rotate: ing.rotateTo,
                            opacity: 1,
                          }
                        : {
                            x: '-50%',
                            y: '-50%',
                            scale: 0.14,
                            rotate: ing.rotateFrom,
                            opacity: 0,
                          }
                    }
                    transition={{
                      duration: isBursting ? 0.95 : 0.72,
                      delay: isBursting ? ing.delay : 0.04,
                      ease: LUXURY_EASE,
                    }}
                    className={`absolute ${ing.sizeClass}`}
                  >
                    <motion.img
                      src={ing.src}
                      alt={ing.alt}
                      draggable={false}
                      animate={
                        isBursting
                          ? { y: ing.floatY, rotate: [-3, 3, -3] }
                          : { y: 0, rotate: 0 }
                      }
                      transition={{
                        duration: ing.floatDuration,
                        repeat: Infinity,
                        repeatType: 'mirror',
                        ease: 'easeInOut',
                      }}
                      className="w-full h-full object-contain mix-blend-screen select-none"
                    />
                  </motion.div>
                ))}
              </div>

              {/* Subtle Interactive Hint Beneath Obsidian Plinth */}
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-30 text-[10px] font-semibold tracking-wider text-[#7C96AA] opacity-80 group-hover:text-[#7DE2FF] transition-colors whitespace-nowrap">
                {isBursting ? 'عطر المسك الأبيض · زيوت حريرية · ترطيب نقي' : 'اضغطي على العبوة لاكتشاف المكونات'}
              </span>
            </div>

            {/* Mobile Horizontal Numbered Bottle Switcher (Compact & Clean) */}
            <div className="lg:hidden mt-5 flex items-center justify-center gap-2 z-20">
              {stageItems.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectBottle(idx)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-white text-[#050C14] shadow-md'
                        : 'bg-white/8 text-[#A3B9C9] border border-white/12 hover:bg-white/15'
                    }`}
                  >
                    <span dir="ltr" className="text-[10px] font-black opacity-75">
                      {item.step}
                    </span>
                    <span>{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LEFT EDGE VERTICAL NUMBERED RAIL (Desktop — Identical Feel to Reference Video's 01 / 02 / 03 Rail) */}
          <div className="hidden lg:flex lg:col-span-2 order-3 flex-col items-end justify-center gap-5 z-20">
            {stageItems.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectBottle(idx)}
                  className="group flex items-center gap-3 text-left focus:outline-none py-1"
                >
                  <div className="text-left">
                    <span
                      className={`block text-xs font-extrabold transition-colors ${
                        isActive ? 'text-white' : 'text-[#5C7284] group-hover:text-[#A8C2D4]'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </div>

                  <span
                    className={`h-[1.5px] transition-all duration-300 ${
                      isActive
                        ? 'w-8 bg-[#38C6F0]'
                        : 'w-4 bg-white/20 group-hover:w-6 group-hover:bg-white/50'
                    }`}
                  />

                  <span
                    dir="ltr"
                    className={`text-sm font-black tracking-widest transition-colors ${
                      isActive ? 'text-[#5CD8FA]' : 'text-[#4F6475] group-hover:text-white'
                    }`}
                  >
                    {item.step}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Signature Two-Tone Piovera Cyan Bottle-Wave Divider Flowing Into Kinetic Strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 overflow-hidden leading-none z-20"
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-8 sm:h-12 block"
        >
          <path
            d="M0,38 C320,72 620,6 980,36 C1210,56 1350,42 1440,28 L1440,72 L0,72 Z"
            fill="#38C6F0"
            fillOpacity="0.32"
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
