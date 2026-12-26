import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { MoveHorizontal } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';

const METRICS = [
  { value: '94%', label: 'نعومة ولمعان من الأسبوع الأول' },
  { value: '89%', label: 'انخفاض التساقط خلال 4 أسابيع' },
  { value: '96%', label: 'تقليل الهيشان وسهولة التصفيف' },
];

export default function BeforeAfterSlider() {
  const [position, setPosition] = useState(50);
  const containerRef = useRef(null);
  const draggingRef = useRef(false);
  const userInteractedRef = useRef(false);
  const isInView = useInView(containerRef, { once: true, amount: 0.4 });

  // Calm one-time demonstration glide on scroll into view
  useEffect(() => {
    if (!isInView || userInteractedRef.current) return;
    let frameId;
    const start = performance.now();
    const duration = 2000;

    const animateDemo = (now) => {
      if (userInteractedRef.current) return;
      const t = Math.min(1, (now - start) / duration);
      const wave = 50 + Math.sin(t * Math.PI * 2) * 20;
      setPosition(wave);
      if (t < 1) {
        frameId = requestAnimationFrame(animateDemo);
      } else {
        setPosition(50);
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
    setPosition(Math.max(5, Math.min(95, pct)));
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
    <section id="results" className="py-8 sm:py-20 bg-[#F6FAFD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-12 items-center">
          <ScrollReveal className="lg:col-span-5 text-right">
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A]">
              النتائج قبل وبعد
            </h2>

            <div className="mt-4 sm:mt-6 grid grid-cols-3 lg:grid-cols-1 gap-2 sm:gap-3">
              {METRICS.map((m) => (
                <div
                  key={m.label}
                  className="flex flex-col lg:flex-row items-center lg:items-center gap-1 lg:gap-4 rounded-xl sm:rounded-2xl bg-white border border-[#DCEBF2] p-2.5 sm:p-4 text-center lg:text-right"
                >
                  <span className="text-lg sm:text-2xl font-extrabold text-[#008BB8] lg:min-w-[60px]">
                    {m.value}
                  </span>
                  <p className="text-[10px] sm:text-sm font-bold text-[#121212] leading-snug">{m.label}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-7">
            <div
              ref={containerRef}
              dir="ltr"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative aspect-[4/3] w-full rounded-2xl sm:rounded-3xl overflow-hidden select-none touch-none cursor-ew-resize border border-[#E2E8F0] luxury-shadow bg-[#F1F5F9]"
            >
              <img
                src="/images/hair-after.jpg"
                alt="بعد الاستخدام"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              >
                <img
                  src="/images/hair-before.jpg"
                  alt="قبل الاستخدام"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>

              <div
                dir="rtl"
                className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#121212]/80 text-white px-3 py-1 text-xs font-bold"
              >
                قبل
              </div>
              <div
                dir="rtl"
                className="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-[#00B2E3] text-white px-3 py-1 text-xs font-bold"
              >
                بعد 6 أسابيع
              </div>

              <div
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-md"
                style={{ left: `${position}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white border-2 border-[#00B2E3] text-[#008BB8] shadow-lg flex items-center justify-center">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>

              <input
                type="range"
                min={5}
                max={95}
                value={Math.round(position)}
                onChange={(e) => {
                  userInteractedRef.current = true;
                  setPosition(Number(e.target.value));
                }}
                aria-label="مقارنة قبل وبعد"
                className="sr-only"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
