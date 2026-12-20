import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, ShieldCheck, Truck, Leaf, ArrowDownLeft, Star } from 'lucide-react';
import Button from '../common/Button';
import { LUXURY_EASE } from '../../utils/formatters';

const TRUST_BADGES = [
  { icon: Leaf, text: 'خالٍ من السلفات والبارابين' },
  { icon: Truck, text: 'شحن سريع لجميع محافظات مصر' },
  { icon: ShieldCheck, text: 'دفع موثق InstaPay & Vodafone Cash' },
];

export default function HeroSection({ onExploreProducts, onOrderRoutine }) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const orbParallaxY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-gradient-to-b from-[#FAF7F2] via-[#F6F0E7] to-[#FAF7F2] pt-8 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      {/* Subtle luxury background orbs with parallax */}
      <motion.div
        style={{ y: orbParallaxY }}
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full bg-radial from-[#D4B483]/22 via-[#EAE0D2]/20 to-transparent blur-3xl"
      />
      <motion.div
        style={{ y: imageParallaxY }}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-radial from-[#5E6F5E]/12 via-[#D4B483]/10 to-transparent blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-6 text-right">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-[#D4B483]/50 bg-[#FAF7F2]/90 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#8A6633] shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-[#B9935A]" />
              <span>مجموعة العناية الفاخرة من 5 مستحضرات طبيعية</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.1, ease: LUXURY_EASE }}
              className="mt-5 text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#2A1F1A] leading-[1.22] tracking-tight"
            >
              أعيدي لشعركِ{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#93703D] via-[#B9935A] to-[#7A5B2E]">
                بريقه وكثافته
              </span>{' '}
              بطقوس عناية ملكية
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: LUXURY_EASE }}
              className="mt-5 text-base sm:text-lg text-[#5E4D44] leading-relaxed max-w-xl"
            >
              في <strong className="text-[#2A1F1A]">Piovera Cosmatics</strong> نجمع بين نقاء الزيوت
              النباتية والكيراتين الحيوي في روتين متكامل من 5 خطوات، يعالج التساقط، يرمّم التقصف،
              ويمنح شعركِ نعومة الحرير من أول أسبوع.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: LUXURY_EASE }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Button size="lg" variant="primary" onClick={onExploreProducts}>
                <span>استكشفي المنتجات</span>
                <ArrowDownLeft className="w-4 h-4 text-[#D4B483]" />
              </Button>
              <Button size="lg" variant="gold" onClick={onOrderRoutine}>
                <span>اطلبي الروتين الكامل (خصم 25%)</span>
              </Button>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease: LUXURY_EASE }}
              className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-7 border-t border-[#E5DACB]"
            >
              {TRUST_BADGES.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-2.5 rounded-2xl bg-[#FAF7F2]/80 border border-[#EAE0D2] px-3.5 py-2.5"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#F4EFE6] flex items-center justify-center text-[#93703D] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#4A3931] leading-snug">{text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Visual Showcase Column */}
          <div className="lg:col-span-6 relative">
            <motion.div
              style={{ y: imageParallaxY }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.15, ease: LUXURY_EASE }}
              className="relative"
            >
              {/* Soft floating luxury showcase card */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative rounded-[2rem] overflow-hidden border border-[#E4D7C5] bg-[#F2EAE0] luxury-shadow aspect-[4/3] sm:aspect-[16/11]"
              >
                <img
                  src="/images/hero-collection.jpg"
                  alt="مجموعة بيوفيرا كوزماتيكس للعناية الفاخرة بالشعر"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A1F1A]/45 via-transparent to-transparent" />

                {/* Floating bottom editorial caption */}
                <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-3">
                  <div className="glass-ivory rounded-2xl px-4 py-3 border border-white/60 shadow-lg max-w-xs">
                    <p className="text-[11px] font-bold text-[#93703D] tracking-wide">
                      PIOVERA SIGNATURE LINE
                    </p>
                    <p className="text-sm font-bold text-[#2A1F1A] mt-0.5">
                      5 تركيبات متكاملة لشعر صحي وكثيف
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 rounded-2xl bg-[#2A1F1A]/90 text-[#FAF7F2] px-4 py-2.5 backdrop-blur-md border border-[#D4B483]/30">
                    <div className="flex items-center text-[#E6C896]">
                      <Star className="w-4 h-4 fill-current" />
                    </div>
                    <div className="text-right leading-tight">
                      <p className="text-sm font-bold">4.9 / 5</p>
                      <p className="text-[10px] text-[#D8C7B6]">+700 عميلة راضية</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
