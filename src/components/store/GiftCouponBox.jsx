import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Gift,
  Sparkles,
  Copy,
  Check,
  X,
  ShoppingBag,
  Tag,
  ArrowLeft,
} from 'lucide-react';
import Button from '../common/Button';
import ScrollReveal from '../common/ScrollReveal';
import { storage } from '../../services/storage';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { LUXURY_EASE } from '../../utils/formatters';

const GIFT_REWARD_KEY = 'gift_box_reward';

const GIFT_TIERS = [
  {
    code: 'GIFT10',
    percent: 10,
    weight: 25,
    title: 'خصم ترحيبي مميز!',
    subtitle: 'استمتعي بخصم 10% فوري على جميع منتجات وباقات PIOVERA',
  },
  {
    code: 'GIFT15',
    percent: 15,
    weight: 40,
    title: 'هدية رائعة لكِ!',
    subtitle: 'حصلتِ على خصم 15% فوري على كامل سلة مشترياتكِ',
  },
  {
    code: 'GIFT20',
    percent: 20,
    weight: 25,
    title: 'خصم VIP فاخر!',
    subtitle: 'حظكِ رائع! خصم 20% فوري على جميع منتجات GO SMOOTH',
  },
  {
    code: 'GIFT25',
    percent: 25,
    weight: 10,
    title: 'الجائزة الكبرى!',
    subtitle: 'أعلى خصم مفاجئ في المتجر — 25% خصم فوري على طلبكِ',
  },
];

const CONFETTI_PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const distance = 85 + (i % 3) * 32;
  const colors = ['#38C6F0', '#00B2E3', '#FDE68A', '#FFFFFF', '#7DD3FC'];
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 24,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 25),
    size: 6 + (i % 3) * 3,
    color: colors[i % colors.length],
    isCircle: i % 3 === 0,
  };
});

function pickWeightedReward() {
  const totalWeight = GIFT_TIERS.reduce((sum, item) => sum + item.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const tier of GIFT_TIERS) {
    rand -= tier.weight;
    if (rand <= 0) return tier;
  }
  return GIFT_TIERS[1];
}

function GiftBoxGraphic({ phase, size = 'lg', onClick }) {
  const uid = useId().replace(/:/g, '');
  const isOpening = phase === 'opening';
  const isOpened = phase === 'opened';
  const dim = size === 'sm' ? 'w-16 h-16 sm:w-24 sm:h-24' : 'w-36 h-36 sm:w-44 sm:h-44';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={!onClick || isOpening}
      aria-label="افتحي صندوق الهدية"
      className={`relative ${dim} mx-auto flex items-center justify-center focus:outline-none ${
        onClick ? 'cursor-pointer group' : 'cursor-default'
      }`}
      animate={
        isOpening
          ? {
              rotate: [0, -8, 8, -10, 10, -5, 5, 0],
              scale: [1, 1.06, 0.98, 1.1, 1.04],
            }
          : phase === 'closed'
            ? { y: [0, -6, 0] }
            : { y: 0 }
      }
      transition={
        isOpening
          ? { duration: 0.65, ease: 'easeInOut' }
          : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
      }
      whileHover={onClick && phase === 'closed' ? { scale: 1.06 } : undefined}
      whileTap={onClick && phase === 'closed' ? { scale: 0.96 } : undefined}
    >
      {/* Ambient Cyan Glow */}
      <motion.div
        className="absolute inset-2 rounded-full bg-[#00B2E3]/30 blur-2xl pointer-events-none"
        animate={
          isOpening
            ? { scale: [1, 1.6, 1.8], opacity: [0.4, 0.95, 0.2] }
            : { scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.6, 0.35] }
        }
        transition={
          isOpening
            ? { duration: 0.65 }
            : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Burst Confetti on Open */}
      {(isOpening || isOpened) && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {CONFETTI_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0, 1.2, 0.9],
                opacity: [1, 1, 0],
                rotate: p.rotate,
              }}
              transition={{ duration: 0.95, delay: 0.18, ease: LUXURY_EASE }}
              style={{
                width: p.size,
                height: p.isCircle ? p.size : p.size * 0.55,
                backgroundColor: p.color,
              }}
              className={`absolute ${p.isCircle ? 'rounded-full' : 'rounded-xs'}`}
            />
          ))}
        </div>
      )}

      {/* Luxury Illustrated Gift Box SVG */}
      <svg
        viewBox="0 0 180 180"
        className="relative z-10 w-full h-full drop-shadow-[0_18px_28px_rgba(0,178,227,0.32)] overflow-visible"
      >
        <defs>
          <linearGradient id={`pioveraBoxBody-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#12283C" />
            <stop offset="100%" stopColor="#07121C" />
          </linearGradient>
          <linearGradient id={`pioveraRibbon-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5CD8FA" />
            <stop offset="50%" stopColor="#00B2E3" />
            <stop offset="100%" stopColor="#008BB8" />
          </linearGradient>
          <linearGradient id={`pioveraLid-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A354E" />
            <stop offset="100%" stopColor="#0B1622" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="90" cy="162" rx="54" ry="8" fill="#00B2E3" opacity="0.2" />

        {/* Box Base */}
        <g>
          <rect
            x="34"
            y="78"
            width="112"
            height="78"
            rx="14"
            fill={`url(#pioveraBoxBody-${uid})`}
            stroke="#38C6F0"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          {/* Vertical Silk Ribbon */}
          <rect x="79" y="78" width="22" height="78" fill={`url(#pioveraRibbon-${uid})`} />
          {/* Horizontal Subtle Trim */}
          <rect x="34" y="108" width="112" height="8" fill="#38C6F0" fillOpacity="0.18" />
          {/* Gloss highlight */}
          <rect
            x="42"
            y="86"
            width="10"
            height="62"
            rx="5"
            fill="#FFFFFF"
            fillOpacity="0.08"
          />
        </g>

        {/* Animated Lid + Bow */}
        <motion.g
          style={{ originX: '90px', originY: '72px' }}
          animate={
            isOpening
              ? { y: -38, rotate: -18, opacity: 0.9 }
              : isOpened
                ? { y: -46, x: -16, rotate: -24, opacity: 0 }
                : { y: 0, x: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
        >
          {/* Left Bow Loop */}
          <path
            d="M88 54 C66 24, 38 38, 56 56 C64 64, 80 60, 88 56 Z"
            fill={`url(#pioveraRibbon-${uid})`}
            stroke="#9CE7FC"
            strokeWidth="1.5"
          />
          {/* Right Bow Loop */}
          <path
            d="M92 54 C114 24, 142 38, 124 56 C116 64, 100 60, 92 56 Z"
            fill={`url(#pioveraRibbon-${uid})`}
            stroke="#9CE7FC"
            strokeWidth="1.5"
          />
          {/* Center Knot */}
          <circle cx="90" cy="54" r="9" fill="#5CD8FA" stroke="#FFFFFF" strokeWidth="1.5" />

          {/* Lid Box */}
          <rect
            x="26"
            y="54"
            width="128"
            height="28"
            rx="10"
            fill={`url(#pioveraLid-${uid})`}
            stroke="#38C6F0"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
          {/* Lid Ribbon */}
          <rect x="79" y="54" width="22" height="28" fill={`url(#pioveraRibbon-${uid})`} />
        </motion.g>
      </svg>
    </motion.button>
  );
}

export default function GiftCouponBox() {
  const { addToast } = useStore();
  const { itemCount, openCart, applyGiftCoupon, isOpen: isCartOpen } = useCart();

  const [reward, setReward] = useState(() => storage.get(GIFT_REWARD_KEY, null));
  const [modalOpen, setModalOpen] = useState(false);
  const [phase, setPhase] = useState(() => (storage.get(GIFT_REWARD_KEY, null) ? 'opened' : 'closed'));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [modalOpen]);

  const handleOpenModal = () => {
    setPhase(reward ? 'opened' : 'closed');
    setModalOpen(true);
  };

  const handleUnbox = () => {
    if (phase !== 'closed') return;
    setPhase('opening');
    const won = pickWeightedReward();
    setTimeout(() => {
      setReward(won);
      storage.set(GIFT_REWARD_KEY, won);
      applyGiftCoupon(won.code);
      setPhase('opened');
      addToast(`مبروك! حصلتِ على خصم ${won.percent}% بكود ${won.code}`);
    }, 680);
  };

  const handleCopy = async () => {
    if (!reward) return;
    try {
      await navigator.clipboard.writeText(reward.code);
    } catch {
      // Fallback copy ignored silently
    }
    setCopied(true);
    addToast(`تم نسخ كود الخصم ${reward.code} بنجاح`);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleApplyAndShop = () => {
    if (!reward) return;
    applyGiftCoupon(reward.code);
    setModalOpen(false);
    if (itemCount > 0) {
      addToast(`تم تطبيق خصم ${reward.percent}% تلقائياً في صفحة الدفع!`);
      openCart('checkout');
    } else {
      addToast(`تم تفعيل كود ${reward.code} (خصم ${reward.percent}%) — اختاري منتجاتكِ الآن!`);
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* 1. Inline Luxury Gift Box Section on Homepage */}
      <section className="py-4 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-l from-[#0B1622] via-[#0F2233] to-[#0B1622] border border-[#00B2E3]/35 px-4 py-5 sm:px-8 sm:py-8 text-white luxury-shadow">
            {/* Soft Ambient Glows */}
            <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#00B2E3]/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-[#38C6F0]/15 blur-3xl" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
              <div className="flex flex-row items-center gap-3.5 sm:gap-5 text-right w-full md:w-auto">
                <div className="shrink-0">
                  <GiftBoxGraphic
                    phase="closed"
                    size="sm"
                    onClick={handleOpenModal}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00B2E3]/15 border border-[#38C6F0]/35 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-[#38C6F0]">
                    <Sparkles className="w-3 h-3" />
                    <span>{reward ? 'هديتكِ جاهزة للاستخدام' : 'هدية مفاجئة من PIOVERA'}</span>
                  </span>

                  {reward ? (
                    <>
                      <h3 className="mt-1.5 sm:mt-2.5 text-base sm:text-2xl font-extrabold text-white leading-snug">
                        مبروك! خصم{' '}
                        <span className="text-[#38C6F0]">{reward.percent}%</span> بكود{' '}
                        <span
                          dir="ltr"
                          className="inline-block rounded-lg bg-white/10 px-2 py-0.5 text-xs sm:text-base font-mono tracking-wider text-[#38C6F0]"
                        >
                          {reward.code}
                        </span>
                      </h3>
                      <p className="mt-1 text-[11px] sm:text-sm text-[#B8D4E6] leading-relaxed">
                        {reward.subtitle}
                      </p>
                    </>
                  ) : (
                    <>
                      <h3 className="mt-1.5 sm:mt-2.5 text-base sm:text-2xl font-extrabold text-white leading-snug">
                        افتحي صندوق الهدية واكتشفي خصمكِ!
                      </h3>
                      <p className="mt-1 text-[11px] sm:text-sm text-[#B8D4E6] leading-relaxed">
                        كوبون خصم مفاجئ يصل حتى{' '}
                        <span className="font-extrabold text-[#38C6F0]">25%</span> على طلبكِ الآن.
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 sm:gap-2.5 shrink-0 w-full md:w-auto">
                {reward ? (
                  <>
                    <Button
                      variant="gold"
                      size="md"
                      onClick={handleApplyAndShop}
                      className="flex-1 sm:flex-initial"
                    >
                      <Tag className="w-4 h-4" />
                      <span>{itemCount > 0 ? 'تطبيق الخصم' : 'استخدمي الخصم'}</span>
                    </Button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/8 hover:bg-white/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#38C6F0]" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#38C6F0]" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <Button
                    variant="gold"
                    size="md"
                    onClick={handleOpenModal}
                    className="w-full sm:w-auto shadow-[0_10px_30px_-8px_rgba(0,178,227,0.75)]"
                  >
                    <Gift className="w-4 h-4" />
                    <span>افتحي صندوق الهدية</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. Compact Floating Gift Box Launcher Button */}
      {!isCartOpen && (
        <motion.button
          type="button"
          onClick={handleOpenModal}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`fixed left-3.5 sm:left-6 z-40 inline-flex items-center gap-1.5 sm:gap-2.5 rounded-full bg-[#0B1622]/95 backdrop-blur-md text-white border border-[#38C6F0]/50 p-1.5 sm:pl-4 sm:pr-2.5 sm:py-2 shadow-[0_10px_26px_-6px_rgba(0,178,227,0.5)] hover:border-[#38C6F0] transition-all ${
            itemCount > 0 ? 'bottom-[74px] sm:bottom-6' : 'bottom-4 sm:bottom-6'
          }`}
          aria-label="صندوق هدية الخصم"
        >
          <motion.span
            animate={
              reward
                ? { rotate: 0 }
                : { rotate: [0, -12, 12, -8, 8, 0] }
            }
            transition={{
              duration: 1.4,
              repeat: Infinity,
              repeatDelay: 2.6,
              ease: 'easeInOut',
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#38C6F0] to-[#008BB8] text-white flex items-center justify-center shadow-inner relative shrink-0"
          >
            <Gift className="w-4 h-4" />
            {!reward && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FDE68A] ring-2 ring-[#0B1622] animate-pulse" />
            )}
          </motion.span>
          <span className="text-[11px] sm:text-xs font-extrabold whitespace-nowrap pl-1.5 sm:pl-0">
            {reward ? `${reward.percent}%` : 'هديتكِ'}
          </span>
        </motion.button>
      )}

      {/* 3. Interactive Gift Box Unboxing Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-[#07121C]/75 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.32, ease: LUXURY_EASE }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-b from-[#0B1622] via-[#0F2030] to-[#0A1520] text-white border border-[#38C6F0]/40 shadow-[0_32px_70px_-14px_rgba(0,0,0,0.7)]"
            >
              {/* Decorative top light bar */}
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#38C6F0] to-transparent" />

              {/* Close button */}
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="إغلاق صندوق الهدية"
                className="absolute top-4 left-4 z-20 rounded-full p-2 bg-white/8 text-[#B8D4E6] hover:bg-white/15 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 sm:p-8 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00B2E3]/15 border border-[#38C6F0]/35 px-3.5 py-1 text-[11px] font-extrabold text-[#38C6F0]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>PIOVERA SURPRISE GIFT</span>
                </span>

                <AnimatePresence mode="wait">
                  {phase !== 'opened' ? (
                    <motion.div
                      key="gift-closed"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.25 }}
                      className="mt-4"
                    >
                      <h3 className="text-2xl font-extrabold text-white leading-snug">
                        {phase === 'opening'
                          ? 'جاري فتح هديتكِ...'
                          : 'صندوق خصم مفاجئ لكِ!'}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                        {phase === 'opening'
                          ? 'استعدي لاكتشاف نسبة خصمكِ الحصرية ✨'
                          : 'اضغطي على الصندوق لفتحه ومعرفة نسبة الخصم الفوري على طلبكِ (حتى 25%)'}
                      </p>

                      <div className="my-6">
                        <GiftBoxGraphic phase={phase} onClick={handleUnbox} />
                      </div>

                      <Button
                        variant="gold"
                        size="lg"
                        onClick={handleUnbox}
                        disabled={phase === 'opening'}
                        className="w-full"
                      >
                        <Gift className="w-4 h-4" />
                        <span>
                          {phase === 'opening'
                            ? 'جاري كشف الكوبون...'
                            : 'افتحي صندوق الهدية الآن'}
                        </span>
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="gift-opened"
                      initial={{ opacity: 0, scale: 0.85, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      className="mt-4"
                    >
                      {/* Celebratory Discount Badge */}
                      <div className="relative mx-auto w-32 h-32 rounded-full bg-gradient-to-br from-[#38C6F0]/25 via-[#00B2E3]/15 to-transparent border-2 border-[#38C6F0]/60 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(0,178,227,0.4)]">
                        <span className="text-[11px] font-bold text-[#B8D4E6]">خصم فوري</span>
                        <span
                          dir="ltr"
                          className="text-4xl font-black tracking-tight text-white leading-none mt-0.5"
                        >
                          {reward?.percent}%
                        </span>
                      </div>

                      <h3 className="mt-5 text-2xl font-extrabold text-white">
                        مبروك! {reward?.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                        {reward?.subtitle}
                      </p>

                      {/* Dashed Coupon Ticket */}
                      <div className="mt-5 rounded-2xl border-2 border-dashed border-[#38C6F0]/60 bg-white/6 px-4 py-3.5 flex items-center justify-between gap-3">
                        <div className="text-right">
                          <span className="block text-[11px] text-[#94B8CE]">كود الخصم الخاص بكِ</span>
                          <span
                            dir="ltr"
                            className="block text-xl font-black font-mono tracking-[0.18em] text-[#38C6F0]"
                          >
                            {reward?.code}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/20 px-3.5 py-2 text-xs font-extrabold text-white transition-colors shrink-0"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#38C6F0]" />
                              <span>تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#38C6F0]" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="mt-5 space-y-2.5">
                        <Button
                          variant="gold"
                          size="lg"
                          onClick={handleApplyAndShop}
                          className="w-full"
                        >
                          {itemCount > 0 ? (
                            <>
                              <ShoppingBag className="w-4 h-4" />
                              <span>تطبيق الخصم وإتمام الطلب</span>
                            </>
                          ) : (
                            <>
                              <span>استخدمي الخصم وتصفحي المنتجات</span>
                              <ArrowLeft className="w-4 h-4" />
                            </>
                          )}
                        </Button>
                        <p className="text-[11px] text-[#8CA8BC]">
                          تم حفظ الكوبون تلقائياً وسيُفعّل مباشرة داخل صفحة إتمام الطلب
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
