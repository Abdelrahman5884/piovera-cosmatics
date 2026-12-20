import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { MoveHorizontal, Sparkles } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';

const METRICS = [
  { value: '94%', label: 'لاحظن نعومة ولمعاناً فورياً من الأسبوع الأول' },
  { value: '89%', label: 'انخفاض واضح في التساقط خلال 4 أسابيع' },
  { value: '96%', label: 'تراجع الهيشان وسهولة تصفيف الشعر يومياً' },
];

export default function BeforeAfterSlider() {
  const [position, setPosition] = useState(52);
  const containerRef = useRef(null);
  const draggingRef = useRef(false);
  const userInteractedRef = useRef(false);
  const isInView = useInView(containerRef, { once: true, amount: 0.4 });

  // Automatic cinematic demo sweep when scrolled into view so users immediately feel the motion
  useEffect(() => {
    if (!isInView || userInteractedRef.current) return;
    let frameId;
    const start = performance.now();
    const duration = 2200;

    const animateDemo = (now) => {
      if (userInteractedRef.current) return;
      const t = Math.min(1, (now - start) / duration);
      // Smooth sine wave sweep: 52 -> 78 -> 26 -> 52
      const wave = 52 + Math.sin(t * Math.PI * 2) * 26;
      setPosition(wave);
      if (t < 1) {
        frameId = requestAnimationFrame(animateDemo);
      } else {
        setPosition(52);
      }
    };

    frameId = requestAnimationFrame(animateDemo);
    return () => cancelAnimationFrame(frameId);
  }, [isInView]);

  const updateFromClientX = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e) => {
    userInteractedRef.current = true;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section id="results" className="py-16 sm:py-24 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Text & Stats */}
          <ScrollReveal className="lg:col-span-5 text-right">
            <Badge tone="gold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>نتائج ملموسة وموثّقة</span>
            </Badge>
            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#1A1F2B] leading-tight">
              شاهدي الفرق الحقيقي قبل وبعد روتين بيوفيرا
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5C52] leading-relaxed">
              اسحبي المؤشر يميناً ويساراً لمقارنة ملمس الشعر ولمعانه بعد 6 أسابيع من الالتزام بروتين
              Piovera Cosmatics المتكامل.
            </p>

            <div className="mt-7 space-y-3.5">
              {METRICS.map((m, idx) => (
                <motion.div
                  key={m.label}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.55, delay: idx * 0.1 }}
                  whileHover={{ x: -4 }}
                  className="flex items-center gap-4 rounded-2xl bg-white border border-[#E6DACB] p-4 shadow-2xs"
                >
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#1D4E9E] min-w-[68px]">
                    {m.value}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-[#3C332F] leading-snug">
                    {m.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </ScrollReveal>

          {/* Interactive Comparison Slider */}
          <ScrollReveal delay={0.12} className="lg:col-span-7">
            <div
              ref={containerRef}
              dir="ltr"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative aspect-[4/3] w-full rounded-[2rem] overflow-hidden select-none touch-none cursor-ew-resize border border-[#E3D6C5] luxury-shadow bg-[#EAE0D2]"
            >
              {/* After Image (Full background) */}
              <img
                src="/images/hair-after.jpg"
                alt="بعد استخدام روتين بيوفيرا"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Before Image (Clipped) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              >
                <img
                  src="/images/hair-before.jpg"
                  alt="قبل استخدام روتين بيوفيرا"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>

              {/* Labels */}
              <div
                dir="rtl"
                className="pointer-events-none absolute top-4 left-4 rounded-full bg-[#1A1F2B]/82 text-[#FAF7F2] backdrop-blur-md px-3.5 py-1.5 text-xs font-bold border border-white/15"
              >
                قبل الاستخدام
              </div>
              <div
                dir="rtl"
                className="pointer-events-none absolute top-4 right-4 rounded-full bg-[#1D4E9E]/92 text-[#FAF7F2] backdrop-blur-md px-3.5 py-1.5 text-xs font-bold border border-white/25 shadow-sm"
              >
                بعد 6 أسابيع ✨
              </div>

              {/* Divider Line & Handle */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/95 shadow-[0_0_14px_rgba(29,78,158,0.6)]"
                style={{ left: `${position}%` }}
              >
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[#FAF7F2] border-2 border-[#1D4E9E] text-[#1D4E9E] shadow-xl flex items-center justify-center"
                >
                  <MoveHorizontal className="w-5 h-5" />
                </motion.div>
              </div>

              <input
                type="range"
                min={4}
                max={96}
                value={Math.round(position)}
                onChange={(e) => {
                  userInteractedRef.current = true;
                  setPosition(Number(e.target.value));
                }}
                aria-label="مقارنة قبل وبعد استخدام منتجات بيوفيرا"
                className="sr-only"
              />
            </div>
            <p className="mt-3 text-center text-xs text-[#8C7A6E]">
              اسحبي الفاصل أفقياً بإصبعك لمعاينة الفرق قبل وبعد استخدام روتين بيوفيرا
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
