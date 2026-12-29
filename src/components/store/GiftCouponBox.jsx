import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Gift,
  Sparkles,
  Copy,
  Check,
  X,
  ShoppingBag,
  Tag,
  ArrowLeft,
  ArrowRight,
  Clock,
  RotateCcw,
  Crown,
} from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import { storage } from '../../services/storage';
import { normalizeGiftBoxSettings } from '../../services/settingsService';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { LUXURY_EASE } from '../../utils/formatters';

const GIFT_REWARD_KEY = 'gift_box_reward_v2';
const OFFER_DEADLINE_KEY = 'gift_offer_deadline_v2';

function buildPreviewTiers(giftBox, instantBadgeLabel) {
  if (giftBox.mode === 'fixed' || giftBox.minPercent === giftBox.maxPercent) {
    const pct = giftBox.mode === 'fixed' ? giftBox.fixedPercent : giftBox.minPercent;
    return [{ code: `GIFT${pct}`, percent: pct, badge: `${pct}% ${instantBadgeLabel}`, vip: true }];
  }

  const min = giftBox.minPercent;
  const max = giftBox.maxPercent;
  const span = max - min;
  const values = [];

  if (span <= 3) {
    for (let v = min; v <= max; v += 1) values.push(v);
  } else if (min % 5 === 0 && max % 5 === 0 && span / 5 <= 4) {
    for (let v = min; v <= max; v += 5) values.push(v);
  } else {
    const mid1 = Math.round(min + span / 3);
    const mid2 = Math.round(min + (span * 2) / 3);
    values.push(...new Set([min, mid1, mid2, max]));
  }

  return values.map((pct) => ({
    code: `GIFT${pct}`,
    percent: pct,
    badge: pct === max ? `${pct}% VIP` : `${pct}%`,
    vip: pct === max,
  }));
}

function getOrCreateDeadline(durationMs, configSig) {
  const saved = storage.get(OFFER_DEADLINE_KEY, null);
  const now = Date.now();
  if (
    saved &&
    typeof saved === 'object' &&
    saved.sig === configSig &&
    typeof saved.deadline === 'number' &&
    saved.deadline > now + 5000
  ) {
    return saved.deadline;
  }
  const next = now + durationMs;
  storage.set(OFFER_DEADLINE_KEY, { deadline: next, sig: configSig });
  return next;
}

function splitTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    hasDays: days > 0,
    hasHours: days > 0 || hours > 0,
    expired: totalSec === 0,
  };
}

function CountdownTimer({ remainingMs, label, units, align = 'center' }) {
  const { days, hours, minutes, seconds, hasDays, hasHours } = splitTime(remainingMs);
  const blocks = hasDays
    ? [
        { val: days, unit: units.day },
        { val: hours, unit: units.hour },
        { val: minutes, unit: units.minute },
        { val: seconds, unit: units.second },
      ]
    : hasHours
      ? [
          { val: hours, unit: units.hour },
          { val: minutes, unit: units.minute },
          { val: seconds, unit: units.second },
        ]
      : [
          { val: minutes, unit: units.minute },
          { val: seconds, unit: units.second },
        ];

  const alignClass =
    align === 'start'
      ? 'items-center lg:items-start'
      : 'items-center';

  return (
    <div className={`inline-flex flex-col gap-1.5 ${alignClass}`}>
      {label && (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#A5E8FC]">
          <Clock className="w-3.5 h-3.5 text-[#38C6F0]" />
          <span>{label}</span>
        </span>
      )}
      <div dir="ltr" className="inline-flex items-center gap-1.5">
        {blocks.map((b, idx) => (
          <div key={b.unit} className="inline-flex items-center gap-1.5">
            <div className="relative min-w-[50px] sm:min-w-[56px] rounded-xl bg-[#040D16]/90 border border-[#38C6F0]/30 px-2.5 py-1.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <span className="block font-mono text-base sm:text-lg font-black tabular-nums text-white leading-none">
                {b.val}
              </span>
              <span className="block text-[9px] font-bold text-[#7BCBE6] mt-1">
                {b.unit}
              </span>
            </div>
            {idx < blocks.length - 1 && (
              <span className="text-[#5CD8FA] font-black text-base animate-pulse">:</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const CONFETTI_PARTICLES = Array.from({ length: 26 }, (_, i) => {
  const angle = (i / 26) * Math.PI * 2 - Math.PI / 2;
  const distance = 86 + (i % 4) * 28;
  const colors = ['#5CD8FA', '#00B2E3', '#FDE68A', '#FFFFFF', '#F5C451', '#7DD3FC'];
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 28,
    rotate: (i % 2 === 0 ? 1 : -1) * (140 + i * 22),
    size: 6 + (i % 3) * 3,
    color: colors[i % colors.length],
    shape: i % 3,
  };
});

/**
 * Haute-Couture 3D Sculpted PIOVERA Boutique Gift Coffret
 * Isometric 3D obsidian velvet box, metallic ice-cyan & champagne-gold satin ribbons,
 * sculpted multi-loop silk bow with jewel crest, breathing interior light seam,
 * and volumetric unboxing choreography.
 */
function LuxuryGiftBox3D({ phase = 'closed', size = 'lg', ariaLabel, onClick }) {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const isOpening = phase === 'opening';
  const isOpened = phase === 'opened';

  const dimClass =
    size === 'stage'
      ? 'w-44 h-44 sm:w-52 sm:h-52 lg:w-60 lg:h-60'
      : 'w-44 h-44 sm:w-52 sm:h-52';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={!onClick || isOpening}
      aria-label={ariaLabel}
      className={`relative ${dimClass} mx-auto flex items-center justify-center focus:outline-none select-none ${
        onClick ? 'cursor-pointer group' : 'cursor-default'
      }`}
      animate={
        prefersReducedMotion
          ? undefined
          : isOpening
            ? {
                rotate: [0, -7, 7, -9, 9, -4, 4, 0],
                scale: [1, 1.06, 0.96, 1.11, 1.03],
              }
            : phase === 'closed'
              ? { y: [0, -7, 0] }
              : { y: 0 }
      }
      transition={
        isOpening
          ? { duration: 0.65, ease: 'easeInOut' }
          : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
      }
      whileHover={onClick && phase === 'closed' ? { scale: 1.05 } : undefined}
      whileTap={onClick && phase === 'closed' ? { scale: 0.95 } : undefined}
    >
      {/* Rotating Celestial Gold/Cyan Fine Orbit Ring Behind Box */}
      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute inset-2 sm:inset-3 rounded-full border border-dashed border-[#5CD8FA]/25"
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FDE68A] shadow-[0_0_10px_#FDE68A]" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#38C6F0] shadow-[0_0_10px_#38C6F0]" />
      </motion.div>

      {/* Studio Radial Halo Aura */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#00B2E3]/35 via-[#38C6F0]/25 to-[#FDE68A]/25 blur-2xl"
        animate={
          prefersReducedMotion
            ? undefined
            : isOpening
              ? { scale: [1, 1.7, 1.9], opacity: [0.5, 1, 0.35] }
              : { scale: [0.92, 1.12, 0.92], opacity: [0.42, 0.72, 0.42] }
        }
        transition={
          isOpening
            ? { duration: 0.65 }
            : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Multi-Shape Metallic Confetti Burst on Unbox */}
      {(isOpening || isOpened) && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
          {CONFETTI_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0, 1.3, 0.8],
                opacity: [1, 1, 0],
                rotate: p.rotate,
              }}
              transition={{ duration: 1.05, delay: 0.14, ease: LUXURY_EASE }}
              style={{
                width: p.shape === 2 ? p.size * 1.4 : p.size,
                height: p.shape === 2 ? p.size * 0.48 : p.size,
                backgroundColor: p.color,
              }}
              className={`absolute shadow-xs ${
                p.shape === 0
                  ? 'rounded-full'
                  : p.shape === 1
                    ? 'rotate-45 rounded-[2px]'
                    : 'rounded-full'
              }`}
            />
          ))}
        </div>
      )}

      {/* Detailed 3D Isometric Boutique Coffret SVG */}
      <svg
        viewBox="0 0 240 240"
        className="relative z-10 w-full h-full drop-shadow-[0_24px_34px_rgba(0,150,210,0.42)] overflow-visible"
      >
        <defs>
          {/* Left Front Satin Obsidian Wall */}
          <linearGradient id={`wallLeft-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1B3C59" />
            <stop offset="55%" stopColor="#0E253A" />
            <stop offset="100%" stopColor="#071320" />
          </linearGradient>

          {/* Right Depth Obsidian Wall */}
          <linearGradient id={`wallRight-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0D2134" />
            <stop offset="100%" stopColor="#040B14" />
          </linearGradient>

          {/* Top Lid Surface Gloss */}
          <linearGradient id={`lidTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#28557A" />
            <stop offset="50%" stopColor="#14324C" />
            <stop offset="100%" stopColor="#0A1D2F" />
          </linearGradient>

          {/* Satin Ice-Cyan Silk Ribbon */}
          <linearGradient id={`silkCyan-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B8F0FF" />
            <stop offset="35%" stopColor="#38C6F0" />
            <stop offset="75%" stopColor="#009BD0" />
            <stop offset="100%" stopColor="#006A91" />
          </linearGradient>

          {/* Deeper Shadowed Ribbon Side */}
          <linearGradient id={`silkCyanDark-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#27B2E0" />
            <stop offset="100%" stopColor="#005575" />
          </linearGradient>

          {/* Champagne Gold Trim Foil */}
          <linearGradient id={`goldFoil-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF4CC" />
            <stop offset="45%" stopColor="#F5CA6B" />
            <stop offset="100%" stopColor="#B88427" />
          </linearGradient>

          {/* Interior Radiant Light Cone */}
          <linearGradient id={`innerGlow-${uid}`} x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#7DE8FF" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FDE68A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38C6F0" stopOpacity="0" />
          </linearGradient>

          {/* Floor Shadow Gradient */}
          <radialGradient id={`floorGlow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00B2E3" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#00B2E3" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#00B2E3" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pedestal Ambient Glow Reflection */}
        <ellipse cx="120" cy="208" rx="82" ry="15" fill={`url(#floorGlow-${uid})`} />
        <ellipse cx="120" cy="206" rx="56" ry="9" fill="#03080F" opacity="0.72" />

        {/* Radiant Volumetric Light Beams When Opening / Opened */}
        <motion.g
          initial={false}
          animate={
            isOpening || isOpened
              ? { opacity: 1, scaleY: 1 }
              : { opacity: 0.25, scaleY: 0.12 }
          }
          style={{ originX: '120px', originY: '115px' }}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
        >
          <polygon points="56,112 184,112 222,12 18,12" fill={`url(#innerGlow-${uid})`} />
          <polygon points="82,112 158,112 178,24 62,24" fill="#FFF7D6" opacity="0.28" />
        </motion.g>

        {/* === 3D BOX BASE === */}
        <g>
          {/* Interior Velvet Rim (visible when lid lifts) */}
          <polygon
            points="120,82 188,108 120,136 52,108"
            fill="#071828"
            stroke={`url(#goldFoil-${uid})`}
            strokeWidth="1.2"
          />

          {/* Glowing Treasure Core Inside Box */}
          <ellipse cx="120" cy="110" rx="34" ry="12" fill="#5CD8FA" opacity="0.45" />

          {/* Left Front Face */}
          <polygon
            points="52,108 120,136 120,204 52,175"
            fill={`url(#wallLeft-${uid})`}
            stroke="#38C6F0"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          {/* Subtle Gold Filigree Inset Frame on Left Face */}
          <polygon
            points="60,118 112,139 112,193 60,171"
            fill="none"
            stroke={`url(#goldFoil-${uid})`}
            strokeOpacity="0.32"
            strokeWidth="1"
          />

          {/* Right Depth Face */}
          <polygon
            points="120,136 188,108 188,175 120,204"
            fill={`url(#wallRight-${uid})`}
            stroke="#38C6F0"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          {/* Subtle Gold Filigree Inset Frame on Right Face */}
          <polygon
            points="128,139 180,118 180,171 128,193"
            fill="none"
            stroke={`url(#goldFoil-${uid})`}
            strokeOpacity="0.24"
            strokeWidth="1"
          />

          {/* Vertical Satin Silk Ribbon on Left Face */}
          <polygon
            points="78,119 95,126 95,193 78,186"
            fill={`url(#silkCyan-${uid})`}
          />
          <polygon
            points="78,119 82,120.7 82,187.7 78,186"
            fill="#E6FAFF"
            opacity="0.5"
          />

          {/* Vertical Satin Silk Ribbon on Right Face */}
          <polygon
            points="145,126 162,119 162,186 145,193"
            fill={`url(#silkCyanDark-${uid})`}
          />
          <polygon
            points="145,126 148,124.7 148,191.7 145,193"
            fill="#7DE8FF"
            opacity="0.35"
          />

          {/* Crisp Center Corner Highlight Spine */}
          <line
            x1="120"
            y1="136"
            x2="120"
            y2="204"
            stroke="#7DE8FF"
            strokeOpacity="0.55"
            strokeWidth="1.4"
          />

          {/* Embossed Gold Foil PIOVERA Medallion Plaque on Front-Left Face */}
          <g transform="translate(86, 156) skewY(22)">
            <rect
              x="-16"
              y="-10"
              width="32"
              height="20"
              rx="4"
              fill="#071320"
              stroke={`url(#goldFoil-${uid})`}
              strokeWidth="1.4"
            />
            <path
              d="M0 -5 C3 -2, 4 1, 0 5 C-4 1, -3 -2, 0 -5 Z"
              fill={`url(#goldFoil-${uid})`}
            />
          </g>

          {/* Subtle Breathing Seam Glow Underneath Closed Lid */}
          {phase === 'closed' && (
            <motion.polyline
              points="52,108 120,136 188,108"
              fill="none"
              stroke="#8BEAFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              animate={prefersReducedMotion ? undefined : { opacity: [0.3, 0.95, 0.3] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </g>

        {/* === 3D SCULPTED LID & COUTURE SILK BOW (Animates Smoothly Open!) === */}
        <motion.g
          style={{ originX: '120px', originY: '98px' }}
          animate={
            isOpening
              ? { y: -54, x: -18, rotate: -22, opacity: 0.96 }
              : isOpened
                ? { y: -44, x: -24, rotate: -26, opacity: 0.92 }
                : prefersReducedMotion
                  ? { y: 0, rotate: 0, opacity: 1 }
                  : { y: [0, -2.5, 0], rotate: [0, -0.8, 0.8, 0], opacity: 1 }
          }
          transition={
            isOpening || isOpened
              ? { duration: 0.62, ease: LUXURY_EASE }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          {/* Lid Left Front Lip */}
          <polygon
            points="44,92 120,124 120,142 44,110"
            fill={`url(#wallLeft-${uid})`}
            stroke="#5CD8FA"
            strokeOpacity="0.6"
            strokeWidth="1.3"
          />
          {/* Lid Right Depth Lip */}
          <polygon
            points="120,124 196,92 196,110 120,142"
            fill={`url(#wallRight-${uid})`}
            stroke="#38C6F0"
            strokeOpacity="0.45"
            strokeWidth="1.3"
          />
          {/* Lid Top Perspective Face */}
          <polygon
            points="120,62 196,92 120,124 44,92"
            fill={`url(#lidTop-${uid})`}
            stroke="#7DE8FF"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          {/* Champagne Gold Top Bevel Hairline */}
          <polygon
            points="120,68 184,92 120,118 56,92"
            fill="none"
            stroke={`url(#goldFoil-${uid})`}
            strokeOpacity="0.42"
            strokeWidth="1"
          />

          {/* Cross Ribbons Across Lid Top & Lips */}
          {/* Ribbon Strip 1 (Front-Left to Back-Right) */}
          <polygon
            points="72,104 91,112 167,80 148,73"
            fill={`url(#silkCyan-${uid})`}
          />
          <polygon
            points="72,104 91,112 91,130 72,122"
            fill={`url(#silkCyan-${uid})`}
          />

          {/* Ribbon Strip 2 (Front-Right to Back-Left) */}
          <polygon
            points="149,112 168,104 92,73 73,80"
            fill={`url(#silkCyan-${uid})`}
          />
          <polygon
            points="149,112 168,104 168,122 149,130"
            fill={`url(#silkCyanDark-${uid})`}
          />

          {/* Flowing Silk Ribbon Tails */}
          <path
            d="M112 94 C98 106, 86 112, 74 118 C82 117, 94 114, 108 104 Z"
            fill={`url(#silkCyan-${uid})`}
            opacity="0.92"
          />
          <path
            d="M128 94 C142 106, 154 112, 166 118 C158 117, 146 114, 132 104 Z"
            fill={`url(#silkCyanDark-${uid})`}
            opacity="0.92"
          />

          {/* Couture Multi-Loop Satin Bow — Back Loops */}
          <path
            d="M117 86 C95 54, 62 60, 74 82 C82 95, 106 94, 117 88 Z"
            fill={`url(#silkCyanDark-${uid})`}
            stroke="#9EEBFF"
            strokeWidth="1.2"
          />
          <path
            d="M123 86 C145 54, 178 60, 166 82 C158 95, 134 94, 123 88 Z"
            fill={`url(#silkCyanDark-${uid})`}
            stroke="#9EEBFF"
            strokeWidth="1.2"
          />

          {/* Couture Multi-Loop Satin Bow — Luminous Front Sculpted Loops */}
          <path
            d="M118 88 C92 44, 52 62, 68 86 C78 100, 104 96, 118 90 Z"
            fill={`url(#silkCyan-${uid})`}
            stroke="#E4FAFF"
            strokeWidth="1.5"
          />
          <path
            d="M122 88 C148 44, 188 62, 172 86 C162 100, 136 96, 122 90 Z"
            fill={`url(#silkCyan-${uid})`}
            stroke="#E4FAFF"
            strokeWidth="1.5"
          />

          {/* Inner Bow Shadow Folds */}
          <path
            d="M112 87 C97 72, 82 76, 86 85 C90 91, 104 91, 112 88 Z"
            fill="#006A91"
            opacity="0.5"
          />
          <path
            d="M128 87 C143 72, 158 76, 154 85 C150 91, 136 91, 128 88 Z"
            fill="#006A91"
            opacity="0.5"
          />

          {/* Central Gold-Trimmed Jewel Knot */}
          <ellipse
            cx="120"
            cy="88"
            rx="12"
            ry="10"
            fill={`url(#goldFoil-${uid})`}
            stroke="#FFF9E6"
            strokeWidth="1.6"
          />
          <ellipse cx="120" cy="88" rx="6.5" ry="5.5" fill={`url(#silkCyan-${uid})`} />
          <circle cx="118" cy="86" r="2" fill="#FFFFFF" opacity="0.9" />
        </motion.g>

        {/* Floating Luxury 4-Point Diamond Sparkles */}
        <g>
          <motion.path
            d="M34 64 L37 73 L46 76 L37 79 L34 88 L31 79 L22 76 L31 73 Z"
            fill="#FDE68A"
            animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45], scale: [0.85, 1.15, 0.85] }}
            style={{ originX: '34px', originY: '76px' }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M206 54 L208.5 61.5 L216 64 L208.5 66.5 L206 74 L203.5 66.5 L196 64 L203.5 61.5 Z"
            fill="#7DE8FF"
            animate={prefersReducedMotion ? undefined : { opacity: [0.4, 1, 0.4], scale: [0.85, 1.2, 0.85] }}
            style={{ originX: '206px', originY: '64px' }}
            transition={{ duration: 2.8, delay: 0.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M192 152 L193.8 157.2 L199 159 L193.8 160.8 L192 166 L190.2 160.8 L185 159 L190.2 157.2 Z"
            fill="#FDE68A"
            animate={prefersReducedMotion ? undefined : { opacity: [0.3, 0.95, 0.3], scale: [0.8, 1.15, 0.8] }}
            style={{ originX: '192px', originY: '159px' }}
            transition={{ duration: 3, delay: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      </svg>
    </motion.button>
  );
}

export default function GiftCouponBox() {
  const { settings, addToast, unboxGiftCoupon } = useStore();
  const { itemCount, openCart, applyGiftCoupon, isOpen: isCartOpen } = useCart();
  const { lang, isRtl, dict } = useLanguage();
  const g = dict.giftBox;

  const giftBox = useMemo(() => normalizeGiftBoxSettings(settings?.giftBox), [settings?.giftBox]);
  const offerDurationMs = giftBox.offerDurationMinutes * 60 * 1000;
  const couponValidityMs = giftBox.couponValidityMinutes * 60 * 1000;
  const configSig = `${giftBox.offerDurationMinutes}:${giftBox.updatedAt || ''}`;
  const previewTiers = useMemo(
    () => buildPreviewTiers(giftBox, g.instantDiscountBadge),
    [giftBox, g.instantDiscountBadge]
  );

  const [reward, setReward] = useState(() => storage.get(GIFT_REWARD_KEY, null));
  const [offerDeadline, setOfferDeadline] = useState(() =>
    getOrCreateDeadline(offerDurationMs, configSig)
  );
  const [now, setNow] = useState(() => Date.now());
  const [modalOpen, setModalOpen] = useState(false);
  const [phase, setPhase] = useState(() => (storage.get(GIFT_REWARD_KEY, null) ? 'opened' : 'closed'));
  const [copied, setCopied] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [sectionInView, setSectionInView] = useState(false);
  const sectionRef = useRef(null);

  // Sync offer countdown immediately when Super Admin changes duration
  useEffect(() => {
    setOfferDeadline(getOrCreateDeadline(offerDurationMs, configSig));
  }, [offerDurationMs, configSig]);

  // Hide floating gift pill on initial Hero fold so it never overlaps Hero CTA buttons
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Also hide floating gift pill whenever the main Gift Box section itself is visible
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setSectionInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [giftBox.enabled]);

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
      const next = Date.now() + offerDurationMs;
      storage.set(OFFER_DEADLINE_KEY, { deadline: next, sig: configSig });
      setOfferDeadline(next);
    }
  }, [reward, offerDeadline, now, offerDurationMs, configSig]);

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

  if (!giftBox.enabled) {
    return null;
  }

  const activeRemainingMs = reward
    ? Math.max(0, (reward.expiresAt || now + couponValidityMs) - now)
    : Math.max(0, offerDeadline - now);
  const rewardExpired = Boolean(reward && activeRemainingMs === 0);
  const hasActiveReward = Boolean(reward && !rewardExpired);

  const handleOpenModal = () => {
    setPhase(hasActiveReward ? 'opened' : 'closed');
    setModalOpen(true);
  };

  const handleUnbox = async () => {
    if (phase === 'opening') return;
    setPhase('opening');

    let won = null;
    try {
      won = await unboxGiftCoupon();
    } catch (err) {
      setPhase('closed');
      addToast(err?.message || g.unavailableError, 'error');
      return;
    }

    if (!won) {
      const pct = giftBox.mode === 'fixed' ? giftBox.fixedPercent : giftBox.minPercent;
      won = {
        code: `GIFT${pct}`,
        percent: pct,
        badge: `${pct}%`,
        vip: pct >= giftBox.maxPercent,
        title: g.defaultTitle,
        subtitle: g.defaultSubtitle(pct),
        expiresAt: Date.now() + couponValidityMs,
      };
    }

    setTimeout(() => {
      setReward(won);
      storage.set(GIFT_REWARD_KEY, won);
      applyGiftCoupon(won.code);
      setPhase('opened');
      addToast(g.wonToast(won.percent, won.code));
    }, 700);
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
    addToast(g.copiedToast(reward.code));
    setTimeout(() => setCopied(false), 2200);
  };

  const handleApplyAndShop = () => {
    if (!reward) return;
    applyGiftCoupon(reward.code);
    setModalOpen(false);
    if (itemCount > 0) {
      addToast(g.appliedCheckoutToast(reward.percent));
      openCart('checkout');
    } else {
      addToast(g.activatedBrowseToast(reward.code, reward.percent));
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const BrowseArrow = isRtl ? ArrowLeft : ArrowRight;
  const rewardDisplayTitle =
    lang === 'en' ? g.defaultTitle : reward?.title || g.defaultTitle;
  const rewardDisplaySubtitle =
    lang === 'en' && reward?.percent
      ? g.defaultSubtitle(reward.percent)
      : reward?.subtitle || (reward?.percent ? g.defaultSubtitle(reward.percent) : '');

  const {
    days: floatDays,
    hours: floatHr,
    minutes: floatMin,
    seconds: floatSec,
    hasDays: floatHasDays,
    hasHours: floatHasHr,
  } = splitTime(activeRemainingMs);

  return (
    <>
      {/* 1. SHOWSTOPPING LUXURY 3D GIFT COFFRET SHOWCASE SECTION */}
      <section ref={sectionRef} className="py-6 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          {/* Metallic Champagne-Cyan Iridescent Border Wrapper */}
          <div className="p-[1.5px] rounded-[28px] sm:rounded-[36px] bg-gradient-to-br from-[#5CD8FA]/65 via-[#00B2E3]/20 to-[#F5CA6B]/55 shadow-[0_28px_70px_-22px_rgba(0,130,185,0.45)]">
            <div className="relative overflow-hidden rounded-[26.5px] sm:rounded-[34.5px] bg-gradient-to-br from-[#06111D] via-[#0C2136] to-[#050E18] text-white">
              {/* Top Luminous Hairline Accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-10 h-[1.5px] bg-gradient-to-r from-transparent via-[#7DE8FF] to-transparent opacity-80"
              />

              {/* Subtle Architectural Studio Spotlights */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 lg:left-16 lg:translate-x-0 w-80 h-80 rounded-full bg-[#00B2E3]/22 blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 -right-20 w-72 h-72 rounded-full bg-[#F5CA6B]/12 blur-[90px]"
              />

              {/* Faint Luxury Grid Texture */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)',
                  backgroundSize: '26px 26px',
                }}
              />

              {/* Corner Gold-Cyan Architectural Brackets (Desktop & Mobile Subtle Detail) */}
              <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t border-r border-[#F5CA6B]/40 rounded-tr-lg" />
              <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t border-l border-[#5CD8FA]/40 rounded-tl-lg" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b border-r border-[#5CD8FA]/35 rounded-br-lg" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b border-l border-[#F5CA6B]/35 rounded-bl-lg" />

              <div className="relative z-10 grid lg:grid-cols-12 items-center gap-5 sm:gap-8 lg:gap-10 px-5 py-7 sm:p-10 lg:px-12 lg:py-11">
                {/* STUDIO 3D GIFT BOX STAGE (First on Mobile so the Box is the Instant Star!) */}
                <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center justify-center">
                  <div className="relative flex flex-col items-center justify-center">
                    {/* Illuminated Glass Plinth Ring */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-2 w-40 sm:w-48 h-8 rounded-full bg-gradient-to-r from-[#00B2E3]/25 via-[#7DE8FF]/35 to-[#F5CA6B]/25 blur-md"
                    />
                    <LuxuryGiftBox3D
                      phase={hasActiveReward ? 'opened' : 'closed'}
                      size="stage"
                      ariaLabel={g.openAria}
                      onClick={handleOpenModal}
                    />
                    <button
                      type="button"
                      onClick={handleOpenModal}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/8 hover:bg-white/14 border border-[#7DE8FF]/35 px-3.5 py-1 text-[11px] font-bold text-[#9BEAFF] transition-colors"
                    >
                      <Sparkles className="w-3 h-3 text-[#FDE68A]" />
                      <span>
                        {hasActiveReward ? g.clickToView : g.clickToOpen}
                      </span>
                    </button>
                  </div>
                </div>

                {/* EDITORIAL COPY, REWARD TIERS, COUNTDOWN & CTA */}
                <div className="lg:col-span-7 order-2 lg:order-1 text-center lg:text-start flex flex-col items-center lg:items-start">
                  {/* Exclusive Foil Eyebrow */}
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#00B2E3]/20 to-[#F5CA6B]/15 border border-[#5CD8FA]/40 px-3.5 py-1 text-[11px] font-extrabold text-[#8CE6FF]">
                    <Crown className="w-3.5 h-3.5 text-[#FDE68A]" />
                    <span>
                      {hasActiveReward ? g.eyebrowActive : g.eyebrowClosed}
                    </span>
                  </div>

                  {hasActiveReward ? (
                    <>
                      <h3 className="mt-3.5 text-xl sm:text-3xl font-extrabold text-white leading-snug">
                        {g.activeHeadingPrefix}{' '}
                        <span className="bg-gradient-to-l from-[#FDE68A] via-[#7DE8FF] to-[#38C6F0] bg-clip-text text-transparent">
                          {reward.percent}%
                        </span>
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed max-w-lg">
                        {rewardDisplaySubtitle} — {g.activeSubtitleSuffix}
                      </p>

                      {/* Sculpted VIP Metallic Coupon Voucher Right Inside the Section */}
                      <div className="mt-4 w-full max-w-md rounded-2xl border border-dashed border-[#5CD8FA]/60 bg-[#05101C]/80 backdrop-blur-sm px-4 py-3 flex items-center justify-between gap-3">
                        <div className="text-start">
                          <span className="block text-[10px] font-semibold text-[#8FB5CC]">
                            {g.yourCodeLabel}
                          </span>
                          <span
                            dir="ltr"
                            className="block text-lg sm:text-xl font-black font-mono tracking-[0.2em] text-[#7DE8FF]"
                          >
                            {reward.code}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 text-xs font-extrabold text-white transition-colors shrink-0"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#5CD8FA]" />
                              <span>{g.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#5CD8FA]" />
                              <span>{g.copyCode}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="mt-3.5 text-[22px] sm:text-3xl lg:text-[34px] font-extrabold text-white leading-[1.28] tracking-tight">
                        {g.closedHeadingPrefix}{' '}
                        <span className="bg-gradient-to-l from-[#FDE68A] via-[#7DE8FF] to-[#38C6F0] bg-clip-text text-transparent">
                          {g.closedHeadingHighlight}
                        </span>
                      </h3>

                      <p className="mt-2 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed max-w-lg">
                        {g.closedDesc}
                      </p>

                      {/* Dynamic Reward Tiers Preview Pills */}
                      <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                        {previewTiers.map((tier) => (
                          <span
                            key={tier.code}
                            dir="ltr"
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold border ${
                              tier.vip
                                ? 'bg-gradient-to-r from-[#F5CA6B]/25 to-[#FDE68A]/15 border-[#FDE68A]/55 text-[#FDE68A] shadow-[0_0_16px_rgba(245,202,107,0.22)]'
                                : 'bg-white/6 border-white/14 text-[#CDEAF7]'
                            }`}
                          >
                            {tier.vip && <Crown className="w-3 h-3 text-[#FDE68A]" />}
                            <span>{tier.badge}</span>
                          </span>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Countdown + Luminous Action Row */}
                  <div className="mt-5 sm:mt-6 pt-5 border-t border-white/10 w-full flex flex-col sm:flex-row items-center lg:items-end justify-between gap-4 sm:gap-5">
                    <CountdownTimer
                      remainingMs={activeRemainingMs}
                      label={hasActiveReward ? g.validWithin : g.endsIn}
                      units={g.units}
                      align="start"
                    />

                    <div className="w-full sm:w-auto flex items-center gap-2.5">
                      {hasActiveReward ? (
                        <button
                          type="button"
                          onClick={handleApplyAndShop}
                          className="group relative overflow-hidden w-full sm:w-auto min-w-[210px] min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#00B2E3] via-[#2BC4F0] to-[#0094C6] text-[#04111D] font-extrabold text-sm px-6 py-3 shadow-[0_14px_34px_-8px_rgba(0,178,227,0.75)] transition-transform active:scale-[0.98]"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-shimmer-sweep"
                          />
                          <Tag className="w-4 h-4 relative z-10" />
                          <span className="relative z-10">
                            {itemCount > 0 ? g.applyAndCheckout : g.useDiscountNow}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleOpenModal}
                          className="group relative overflow-hidden w-full sm:w-auto min-w-[225px] min-h-[50px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-l from-[#00B2E3] via-[#38C6F0] to-[#0099CA] hover:brightness-110 text-[#04121E] font-extrabold text-sm px-7 py-3 shadow-[0_16px_38px_-8px_rgba(56,198,240,0.72)] transition-all active:scale-[0.98]"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer-sweep"
                          />
                          <Gift className="w-4 h-4 relative z-10" />
                          <span className="relative z-10">{g.openBoxNow}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. Sleek Floating Boutique Gift Pill */}
      <AnimatePresence>
        {!isCartOpen && !modalOpen && pastHero && !sectionInView && (
          <motion.button
            type="button"
            onClick={handleOpenModal}
            initial={{ scale: 0.85, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 16 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`fixed end-3 sm:end-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#071421]/95 backdrop-blur-md text-white border border-[#5CD8FA]/50 p-1.5 pe-3 sm:pe-4 sm:py-2 shadow-[0_12px_30px_-6px_rgba(0,178,227,0.52)] hover:border-[#FDE68A]/70 transition-all ${
              itemCount > 0 ? 'bottom-[78px] sm:bottom-6' : 'bottom-4 sm:bottom-6'
            }`}
            aria-label={g.floatingAria}
          >
            <motion.span
              animate={
                hasActiveReward
                  ? { rotate: 0 }
                  : { rotate: [0, -10, 10, -7, 7, 0] }
              }
              transition={{
                duration: 1.4,
                repeat: Infinity,
                repeatDelay: 2.8,
                ease: 'easeInOut',
              }}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5CD8FA] via-[#00B2E3] to-[#007CA3] text-white flex items-center justify-center shadow-inner relative shrink-0"
            >
              <Gift className="w-4 h-4" />
              {!hasActiveReward && (
                <span className="absolute -top-0.5 -start-0.5 w-2.5 h-2.5 rounded-full bg-[#FDE68A] ring-2 ring-[#071421] animate-pulse" />
              )}
            </motion.span>
            <div className="text-start leading-tight">
              <span className="block text-[11px] font-extrabold text-white">
                {hasActiveReward
                  ? lang === 'en'
                    ? `${reward.percent}% ${g.floatingDiscount}`
                    : `${g.floatingDiscount} ${reward.percent}%`
                  : g.floatingLabel}
              </span>
              <span dir="ltr" className="block text-[10px] font-mono font-bold text-[#5CD8FA] tabular-nums">
                {floatHasDays
                  ? `${Number(floatDays)}d ${floatHr}:${floatMin}`
                  : floatHasHr
                    ? `${floatHr}:${floatMin}:${floatSec}`
                    : `${floatMin}:${floatSec}`}
              </span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* 3. Haute-Couture Interactive Gift Unboxing Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-[#040B13]/82 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.34, ease: LUXURY_EASE }}
              className="relative z-10 w-full max-w-sm sm:max-w-md max-h-[92dvh] overflow-y-auto no-scrollbar p-[1.5px] rounded-[28px] bg-gradient-to-b from-[#7DE8FF]/65 via-[#00B2E3]/30 to-[#F5CA6B]/55 shadow-[0_34px_80px_-14px_rgba(0,0,0,0.85)]"
            >
              <div className="relative overflow-hidden rounded-[26.5px] bg-gradient-to-b from-[#071523] via-[#0D2237] to-[#06111C] text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-[#00B2E3]/24 blur-[70px]"
                />

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label={g.closeAria}
                  className="absolute top-3.5 end-3.5 z-20 rounded-full p-2 bg-white/8 text-[#B8D4E6] hover:bg-white/16 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="relative z-10 px-5 py-6 sm:p-7 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#00B2E3]/20 to-[#F5CA6B]/15 border border-[#5CD8FA]/40 px-3.5 py-1 text-[10.5px] font-extrabold text-[#8CE6FF]">
                    <Crown className="w-3.5 h-3.5 text-[#FDE68A]" />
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
                          {phase === 'opening' ? g.modalOpeningTitle : g.modalClosedTitle}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                          {phase === 'opening' ? (
                            g.modalOpeningDesc
                          ) : giftBox.mode === 'fixed' || giftBox.minPercent === giftBox.maxPercent ? (
                            <>
                              {g.modalFixedPrefix}{' '}
                              <span dir="ltr" className="inline-block font-extrabold text-[#FDE68A]">
                                {giftBox.mode === 'fixed' ? giftBox.fixedPercent : giftBox.minPercent}%
                              </span>
                            </>
                          ) : (
                            <>
                              {g.modalRangePrefix}{' '}
                              <span dir="ltr" className="inline-block font-extrabold text-[#FDE68A]">
                                {giftBox.minPercent}% – {giftBox.maxPercent}%
                              </span>
                            </>
                          )}
                        </p>

                        <div className="my-3 sm:my-4">
                          <LuxuryGiftBox3D phase={phase} ariaLabel={g.openAria} onClick={handleUnbox} />
                        </div>

                        <div className="mb-5 flex justify-center">
                          <CountdownTimer
                            remainingMs={activeRemainingMs}
                            label={g.modalTimeRemaining}
                            units={g.units}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleUnbox}
                          disabled={phase === 'opening'}
                          className="relative overflow-hidden w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#00B2E3] via-[#38C6F0] to-[#0099CA] text-[#04121E] font-extrabold text-sm px-6 py-3 shadow-[0_14px_34px_-8px_rgba(56,198,240,0.7)] transition-transform active:scale-[0.98] disabled:opacity-60"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer-sweep"
                          />
                          <Gift className="w-4 h-4 relative z-10" />
                          <span className="relative z-10">
                            {phase === 'opening' ? g.revealingCoupon : g.openBoxNow}
                          </span>
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="gift-opened"
                        initial={{ opacity: 0, scale: 0.85, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 250, damping: 20 }}
                        className="mt-4"
                      >
                        <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                            className="absolute inset-0 rounded-full border border-dashed border-[#FDE68A]/55"
                          />
                          <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-[#38C6F0]/30 via-[#00B2E3]/15 to-[#F5CA6B]/20 border-2 border-[#7DE8FF]/75 flex flex-col items-center justify-center shadow-[0_0_52px_rgba(56,198,240,0.45)]">
                            <span className="text-[10.5px] font-bold text-[#FDE68A]">
                              {g.instantDiscount}
                            </span>
                            <span
                              dir="ltr"
                              className="text-4xl font-black tracking-tight text-white leading-none mt-0.5"
                            >
                              {reward?.percent}%
                            </span>
                          </div>
                        </div>

                        <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-white">
                          {g.congratsPrefix} {rewardDisplayTitle}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#B8D4E6] leading-relaxed">
                          {rewardDisplaySubtitle}
                        </p>

                        {/* Perforated Luxury Boutique Voucher Ticket */}
                        <div className="relative mt-4 rounded-2xl border-2 border-dashed border-[#5CD8FA]/65 bg-[#05101C]/85 px-4 py-3.5 flex items-center justify-between gap-3">
                          <span
                            aria-hidden="true"
                            className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#0A1D2F] border-r border-[#5CD8FA]/55"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#0A1D2F] border-l border-[#5CD8FA]/55"
                          />
                          <div className="text-start">
                            <span className="block text-[10px] text-[#8FB5CC]">
                              {g.yourCodeLabel}
                            </span>
                            <span
                              dir="ltr"
                              className="block text-xl font-black font-mono tracking-[0.2em] text-[#7DE8FF]"
                            >
                              {reward?.code}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 px-3.5 py-2 text-xs font-extrabold text-white transition-colors shrink-0"
                          >
                            {copied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#5CD8FA]" />
                                <span>{g.copied}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#5CD8FA]" />
                                <span>{g.copyShort}</span>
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
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-4 py-2 text-xs font-bold text-[#7DE8FF] transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{g.expiredReset}</span>
                            </button>
                          ) : (
                            <CountdownTimer
                              remainingMs={activeRemainingMs}
                              label={g.couponValidFor}
                              units={g.units}
                            />
                          )}
                        </div>

                        <div className="mt-5 space-y-2">
                          <button
                            type="button"
                            onClick={handleApplyAndShop}
                            className="relative overflow-hidden w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#00B2E3] via-[#38C6F0] to-[#0099CA] text-[#04121E] font-extrabold text-sm px-6 py-3 shadow-[0_14px_34px_-8px_rgba(56,198,240,0.68)] transition-transform active:scale-[0.98]"
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer-sweep"
                            />
                            {itemCount > 0 ? (
                              <>
                                <ShoppingBag className="w-4 h-4 relative z-10" />
                                <span className="relative z-10">{g.applyAndCheckout}</span>
                              </>
                            ) : (
                              <>
                                <span className="relative z-10">{g.useAndBrowse}</span>
                                <BrowseArrow className="w-4 h-4 relative z-10" />
                              </>
                            )}
                          </button>
                          <p className="text-[11px] text-[#8CA8BC]">{g.autoAppliedHint}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
