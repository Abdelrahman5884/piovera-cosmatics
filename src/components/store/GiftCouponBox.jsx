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
  Clock,
  RotateCcw,
} from 'lucide-react';
import Button from '../common/Button';
import ScrollReveal from '../common/ScrollReveal';
import { storage } from '../../services/storage';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { LUXURY_EASE } from '../../utils/formatters';

const GIFT_REWARD_KEY = 'gift_box_reward_v2';
const OFFER_DEADLINE_KEY = 'gift_offer_deadline_v1';
const OFFER_DURATION_MS = 20 * 60 * 1000; // 20 minutes countdown
const COUPON_VALIDITY_MS = 30 * 60 * 1000; // 30 minutes validity after unboxing

const GIFT_TIERS = [
  {
    code: 'GIFT10',
    percent: 10,
    weight: 25,
    title: 'خصم ترحيبي مميز!',
    subtitle: 'خصم 10% فوري على جميع منتجات وباقات PIOVERA',
  },
  {
    code: 'GIFT15',
    percent: 15,
    weight: 40,
    title: 'هدية رائعة لكِ!',
    subtitle: 'خصم 15% فوري على كامل سلة مشترياتكِ',
  },
  {
    code: 'GIFT20',
    percent: 20,
    weight: 25,
    title: 'خصم VIP فاخر!',
    subtitle: 'خصم 20% فوري على جميع منتجات GO SMOOTH',
  },
  {
    code: 'GIFT25',
    percent: 25,
    weight: 10,
    title: 'الجائزة الكبرى!',
    subtitle: 'أعلى خصم مفاجئ في المتجر — 25% خصم فوري',
  },
];

const CONFETTI_PARTICLES = Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2;
  const distance = 82 + (i % 3) * 30;
  const colors = ['#38C6F0', '#00B2E3', '#FDE68A', '#FFFFFF', '#7DD3FC'];
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 20,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 24),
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

function getOrCreateDeadline() {
  const saved = storage.get(OFFER_DEADLINE_KEY, 0);
  const now = Date.now();
  if (typeof saved === 'number' && saved > now + 5000) {
    return saved;
  }
  const next = now + OFFER_DURATION_MS;
  storage.set(OFFER_DEADLINE_KEY, next);
  return next;
}

function splitTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    expired: totalSec === 0,
  };
}

function CountdownTimer({ remainingMs, label, compact = false }) {
  const { hours, minutes, seconds } = splitTime(remainingMs);
  const blocks =
    hours !== '00'
      ? [
          { val: hours, unit: 'ساعة' },
          { val: minutes, unit: 'دقيقة' },
          { val: seconds, unit: 'ثانية' },
        ]
      : [
          { val: minutes, unit: 'دقيقة' },
          { val: seconds, unit: 'ثانية' },
        ];

  return (
    <div
      className={`inline-flex items-center gap-2 ${
        compact ? 'flex-wrap justify-center sm:justify-start' : 'flex-col'
      }`}
    >
      {label && (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9CE7FC]">
          <Clock className="w-3.5 h-3.5 text-[#38C6F0]" />
          <span>{label}</span>
        </span>
      )}
      <div dir="ltr" className="inline-flex items-center gap-1.5">
        {blocks.map((b, idx) => (
          <div key={b.unit} className="inline-flex items-center gap-1.5">
            <div
              className={`rounded-xl bg-[#07121C]/90 border border-[#38C6F0]/35 text-center shadow-inner ${
                compact ? 'min-w-[44px] px-2 py-1' : 'min-w-[54px] px-2.5 py-1.5'
              }`}
            >
              <span
                className={`block font-mono font-black tabular-nums text-white leading-none ${
                  compact ? 'text-sm' : 'text-lg'
                }`}
              >
                {b.val}
              </span>
              <span className="block text-[9px] font-bold text-[#7EC8E3] mt-0.5">{b.unit}</span>
            </div>
            {idx < blocks.length - 1 && (
              <span className="text-[#38C6F0] font-black text-sm animate-pulse">:</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function GiftBoxGraphic({ phase, size = 'lg', onClick }) {
  const uid = useId().replace(/:/g, '');
  const isOpening = phase === 'opening';
  const isOpened = phase === 'opened';
  const dim =
    size === 'sm'
      ? 'w-20 h-20 sm:w-28 sm:h-28'
      : 'w-36 h-36 sm:w-44 sm:h-44';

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
              rotate: [0, -9, 9, -11, 11, -6, 6, 0],
              scale: [1, 1.07, 0.97, 1.12, 1.05],
            }
          : phase === 'closed'
            ? { y: [0, -6, 0] }
            : { y: 0 }
      }
      transition={
        isOpening
          ? { duration: 0.65, ease: 'easeInOut' }
          : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
      }
      whileHover={onClick && phase === 'closed' ? { scale: 1.06 } : undefined}
      whileTap={onClick && phase === 'closed' ? { scale: 0.95 } : undefined}
    >
      {/* Ambient Halo Ring */}
      <motion.div
        className="absolute inset-1 rounded-full bg-[#00B2E3]/30 blur-2xl pointer-events-none"
        animate={
          isOpening
            ? { scale: [1, 1.65, 1.9], opacity: [0.45, 0.95, 0.2] }
            : { scale: [0.9, 1.1, 0.9], opacity: [0.35, 0.65, 0.35] }
        }
        transition={
          isOpening
            ? { duration: 0.65 }
            : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Confetti Burst on Unbox */}
      {(isOpening || isOpened) && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {CONFETTI_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0, 1.25, 0.85],
                opacity: [1, 1, 0],
                rotate: p.rotate,
              }}
              transition={{ duration: 0.95, delay: 0.16, ease: LUXURY_EASE }}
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

      {/* Luxury Boutique Gift Box SVG */}
      <svg
        viewBox="0 0 180 180"
        className="relative z-10 w-full h-full drop-shadow-[0_18px_30px_rgba(0,178,227,0.38)] overflow-visible"
      >
        <defs>
          <linearGradient id={`boxBody-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#16334B" />
            <stop offset="55%" stopColor="#0D2031" />
            <stop offset="100%" stopColor="#061019" />
          </linearGradient>
          <linearGradient id={`boxRibbon-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7DE2FF" />
            <stop offset="45%" stopColor="#00B2E3" />
            <stop offset="100%" stopColor="#007CA3" />
          </linearGradient>
          <linearGradient id={`boxLid-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1F4260" />
            <stop offset="100%" stopColor="#0B1926" />
          </linearGradient>
        </defs>

        {/* Ground Glow Shadow */}
        <ellipse cx="90" cy="162" rx="56" ry="8" fill="#00B2E3" opacity="0.24" />

        {/* Sparkle Stars */}
        <g fill="#7DE2FF" opacity="0.85">
          <path d="M24 38 L26 44 L32 46 L26 48 L24 54 L22 48 L16 46 L22 44 Z" />
          <path d="M156 32 L157.5 36.5 L162 38 L157.5 39.5 L156 44 L154.5 39.5 L150 38 L154.5 36.5 Z" />
        </g>

        {/* Box Body */}
        <g>
          <rect
            x="34"
            y="78"
            width="112"
            height="78"
            rx="15"
            fill={`url(#boxBody-${uid})`}
            stroke="#38C6F0"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          <rect x="79" y="78" width="22" height="78" fill={`url(#boxRibbon-${uid})`} />
          <rect x="34" y="109" width="112" height="7" fill="#38C6F0" fillOpacity="0.18" />
          <rect
            x="43"
            y="87"
            width="9"
            height="60"
            rx="4.5"
            fill="#FFFFFF"
            fillOpacity="0.09"
          />
        </g>

        {/* Animated Lid & Silk Bow */}
        <motion.g
          style={{ originX: '90px', originY: '72px' }}
          animate={
            isOpening
              ? { y: -40, rotate: -20, opacity: 0.9 }
              : isOpened
                ? { y: -48, x: -18, rotate: -26, opacity: 0 }
                : { y: 0, x: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
        >
          <path
            d="M88 53 C64 20, 35 36, 55 56 C63 64, 80 60, 88 55 Z"
            fill={`url(#boxRibbon-${uid})`}
            stroke="#B4EEFF"
            strokeWidth="1.5"
          />
          <path
            d="M92 53 C116 20, 145 36, 125 56 C117 64, 100 60, 92 55 Z"
            fill={`url(#boxRibbon-${uid})`}
            stroke="#B4EEFF"
            strokeWidth="1.5"
          />
          <circle cx="90" cy="53" r="9.5" fill="#7DE2FF" stroke="#FFFFFF" strokeWidth="1.6" />

          <rect
            x="25"
            y="53"
            width="130"
            height="29"
            rx="11"
            fill={`url(#boxLid-${uid})`}
            stroke="#38C6F0"
            strokeOpacity="0.72"
            strokeWidth="2"
          />
          <rect x="79" y="53" width="22" height="29" fill={`url(#boxRibbon-${uid})`} />
        </motion.g>
      </svg>
    </motion.button>
  );
}

export default function GiftCouponBox() {
  const { addToast } = useStore();
  const { itemCount, openCart, applyGiftCoupon, isOpen: isCartOpen } = useCart();

  const [reward, setReward] = useState(() => storage.get(GIFT_REWARD_KEY, null));
  const [offerDeadline, setOfferDeadline] = useState(() => getOrCreateDeadline());
  const [now, setNow] = useState(() => Date.now());
  const [modalOpen, setModalOpen] = useState(false);
  const [phase, setPhase] = useState(() => (storage.get(GIFT_REWARD_KEY, null) ? 'opened' : 'closed'));
  const [copied, setCopied] = useState(false);

  // Live 1-second tick for countdown timer
  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Auto-refresh offer countdown window if closed box offer hits 0
  useEffect(() => {
    if (!reward && offerDeadline <= now) {
      const next = Date.now() + OFFER_DURATION_MS;
      storage.set(OFFER_DEADLINE_KEY, next);
      setOfferDeadline(next);
    }
  }, [reward, offerDeadline, now]);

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

  const activeRemainingMs = reward
    ? Math.max(0, (reward.expiresAt || now + COUPON_VALIDITY_MS) - now)
    : Math.max(0, offerDeadline - now);
  const rewardExpired = Boolean(reward && activeRemainingMs === 0);

  const handleOpenModal = () => {
    setPhase(reward && !rewardExpired ? 'opened' : 'closed');
    setModalOpen(true);
  };

  const handleUnbox = () => {
    if (phase === 'opening') return;
    setPhase('opening');
    const picked = pickWeightedReward();
    const won = {
      ...picked,
      expiresAt: Date.now() + COUPON_VALIDITY_MS,
    };
    setTimeout(() => {
      setReward(won);
      storage.set(GIFT_REWARD_KEY, won);
      applyGiftCoupon(won.code);
      setPhase('opened');
      addToast(`مبروك! حصلتِ على خصم ${won.percent}% بكود ${won.code}`);
    }, 680);
  };

  const handleResetExpired = () => {
    setReward(null);
    storage.remove(GIFT_REWARD_KEY);
    setPhase('closed');
  };

  const handleCopy = async () => {
    if (!reward) return;
    try {
      await navigator.clipboard.writeText(reward.code);
    } catch {
      // Ignore clipboard fallback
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

  const { minutes: floatMin, seconds: floatSec } = splitTime(activeRemainingMs);

  return (
    <>
      {/* 1. Upgraded Luxury Gift Box Section with Live Countdown */}
      <section className="py-5 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#07131E] via-[#0D2134] to-[#081624] border border-[#38C6F0]/35 p-5 sm:p-8 text-white shadow-[0_24px_55px_-18px_rgba(0,145,194,0.38)]">
            {/* Top Glowing Accent Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#38C6F0] to-transparent"
            />
            {/* Ambient Orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#00B2E3]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-[#38C6F0]/14 blur-3xl"
            />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-5 lg:gap-8">
              {/* Gift Box Illustration + Copy */}
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-right w-full lg:w-auto">
                <div className="shrink-0 rounded-2xl bg-white/5 border border-white/10 p-2.5 sm:p-3">
                  <GiftBoxGraphic phase="closed" size="sm" onClick={handleOpenModal} />
                </div>

                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00B2E3]/15 border border-[#38C6F0]/35 px-3 py-1 text-[11px] font-extrabold text-[#5CD8FA]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {reward && !rewardExpired
                        ? 'كوبون هديتكِ مفعّل الآن'
                        : 'صندوق هدايا PIOVERA — عرض لفترة محدودة'}
                    </span>
                  </div>

                  {reward && !rewardExpired ? (
                    <>
                      <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                        مبروك! حصلتِ على خصم{' '}
                        <span className="text-[#38C6F0]">{reward.percent}%</span> بكود{' '}
                        <span
                          dir="ltr"
                          className="inline-block rounded-lg bg-[#00B2E3]/20 border border-[#38C6F0]/40 px-2.5 py-0.5 text-sm sm:text-base font-mono tracking-widest text-[#7DE2FF]"
                        >
                          {reward.code}
                        </span>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                        {reward.subtitle} — يُطبّق تلقائياً عند إتمام الطلب.
                      </p>
                    </>
                  ) : (
                    <>
                      <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                        افتحي صندوق الهدية واكتشفي خصمكِ المفاجئ!
                      </h3>
                      <p className="text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                        اضغطي على الصندوق لتحصلي على كوبون خصم فوري يصل حتى{' '}
                        <span className="font-extrabold text-[#38C6F0]">25%</span> قبل انتهاء العدّاد.
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Countdown + Action Buttons */}
              <div className="flex flex-col items-center lg:items-end gap-3.5 w-full lg:w-auto shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10">
                <CountdownTimer
                  remainingMs={activeRemainingMs}
                  label={
                    reward && !rewardExpired
                      ? 'صالح للاستخدام خلال:'
                      : 'ينتهي العرض خلال:'
                  }
                  compact
                />

                <div className="flex items-center justify-center gap-2 w-full sm:w-auto">
                  {reward && !rewardExpired ? (
                    <>
                      <Button
                        variant="gold"
                        size="md"
                        onClick={handleApplyAndShop}
                        className="flex-1 sm:flex-initial min-w-[165px]"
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
                      className="w-full sm:w-auto min-w-[200px] shadow-[0_10px_30px_-8px_rgba(0,178,227,0.75)]"
                    >
                      <Gift className="w-4 h-4" />
                      <span>افتحي صندوق الهدية</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. Sleek Compact Floating Gift Pill with Mini Countdown */}
      {!isCartOpen && (
        <motion.button
          type="button"
          onClick={handleOpenModal}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`fixed left-3.5 sm:left-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#07131E]/95 backdrop-blur-md text-white border border-[#38C6F0]/50 p-1.5 pl-3 sm:pl-4 sm:py-2 shadow-[0_12px_28px_-6px_rgba(0,178,227,0.5)] hover:border-[#38C6F0] transition-all ${
            itemCount > 0 ? 'bottom-[74px] sm:bottom-6' : 'bottom-4 sm:bottom-6'
          }`}
          aria-label="صندوق هدية الخصم"
        >
          <motion.span
            animate={
              reward && !rewardExpired
                ? { rotate: 0 }
                : { rotate: [0, -12, 12, -8, 8, 0] }
            }
            transition={{
              duration: 1.4,
              repeat: Infinity,
              repeatDelay: 2.6,
              ease: 'easeInOut',
            }}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5CD8FA] to-[#008BB8] text-white flex items-center justify-center shadow-inner relative shrink-0"
          >
            <Gift className="w-4 h-4" />
            {(!reward || rewardExpired) && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FDE68A] ring-2 ring-[#07131E] animate-pulse" />
            )}
          </motion.span>
          <div className="text-right leading-tight">
            <span className="block text-[11px] font-extrabold text-white">
              {reward && !rewardExpired ? `خصم ${reward.percent}%` : 'هديتكِ'}
            </span>
            <span dir="ltr" className="block text-[10px] font-mono font-bold text-[#38C6F0] tabular-nums">
              {floatMin}:{floatSec}
            </span>
          </div>
        </motion.button>
      )}

      {/* 3. Luxury Interactive Gift Unboxing Modal with Countdown */}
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
              className="fixed inset-0 bg-[#050E16]/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.32, ease: LUXURY_EASE }}
              className="relative z-10 w-full max-w-sm sm:max-w-md overflow-hidden rounded-3xl bg-gradient-to-b from-[#081522] via-[#0E2235] to-[#07121C] text-white border border-[#38C6F0]/45 shadow-[0_32px_70px_-14px_rgba(0,0,0,0.75)]"
            >
              {/* Top Cyan Accent Bar */}
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#38C6F0] to-transparent" />

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="إغلاق صندوق الهدية"
                className="absolute top-3.5 left-3.5 z-20 rounded-full p-2 bg-white/8 text-[#B8D4E6] hover:bg-white/15 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-5 sm:p-7 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00B2E3]/15 border border-[#38C6F0]/35 px-3 py-1 text-[10px] sm:text-[11px] font-extrabold text-[#5CD8FA]">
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
                      className="mt-3.5"
                    >
                      <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                        {phase === 'opening'
                          ? 'جاري فتح هديتكِ...'
                          : 'صندوق خصم مفاجئ لكِ!'}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                        {phase === 'opening'
                          ? 'استعدي لاكتشاف نسبة خصمكِ الحصرية ✨'
                          : 'اضغطي على الصندوق لمعرفة نسبة الخصم الفوري على طلبكِ (حتى 25%)'}
                      </p>

                      <div className="my-5">
                        <GiftBoxGraphic phase={phase} onClick={handleUnbox} />
                      </div>

                      <div className="mb-5 flex justify-center">
                        <CountdownTimer
                          remainingMs={activeRemainingMs}
                          label="الوقت المتبقي للعرض:"
                        />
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
                      {/* Glowing Discount Ring */}
                      <div className="relative mx-auto w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-[#38C6F0]/25 via-[#00B2E3]/15 to-transparent border-2 border-[#38C6F0]/65 flex flex-col items-center justify-center shadow-[0_0_48px_rgba(0,178,227,0.42)]">
                        <span className="text-[11px] font-bold text-[#B8D4E6]">خصم فوري</span>
                        <span
                          dir="ltr"
                          className="text-4xl font-black tracking-tight text-white leading-none mt-0.5"
                        >
                          {reward?.percent}%
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-white">
                        مبروك! {reward?.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                        {reward?.subtitle}
                      </p>

                      {/* Perforated Luxury Coupon Ticket */}
                      <div className="relative mt-4 rounded-2xl border-2 border-dashed border-[#38C6F0]/60 bg-white/6 px-4 py-3.5 flex items-center justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#0C1D2E] border-r border-[#38C6F0]/50"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#0C1D2E] border-l border-[#38C6F0]/50"
                        />
                        <div className="text-right">
                          <span className="block text-[10px] text-[#94B8CE]">كود الخصم الخاص بكِ</span>
                          <span
                            dir="ltr"
                            className="block text-xl font-black font-mono tracking-[0.18em] text-[#5CD8FA]"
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

                      {/* Coupon Validity Countdown */}
                      <div className="mt-4 flex justify-center">
                        {rewardExpired ? (
                          <button
                            type="button"
                            onClick={handleResetExpired}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-4 py-2 text-xs font-bold text-[#7DE2FF] transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>انتهى الوقت — افتحي صندوق جديد</span>
                          </button>
                        ) : (
                          <CountdownTimer
                            remainingMs={activeRemainingMs}
                            label="الكوبون صالح لمدة:"
                          />
                        )}
                      </div>

                      <div className="mt-5 space-y-2">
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
                          يُطبّق الكود تلقائياً داخل صفحة إتمام الطلب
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
