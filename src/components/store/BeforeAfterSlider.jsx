import { useRef, useState } from 'react';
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

  const updateFromClientX = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e) => {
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
            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#2A1F1A] leading-tight">
              شاهدي الفرق الحقيقي قبل وبعد روتين بيوفيرا
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5C52] leading-relaxed">
              اسحبي المؤشر يميناً ويساراً لمقارنة ملمس الشعر ولمعانه بعد 6 أسابيع من الالتزام بروتين
              Piovera Cosmatics المتكامل.
            </p>

            <div className="mt-7 space-y-3.5">
              {METRICS.map((m) => (
                <div
                  key={m.label}
                  className="flex items-center gap-4 rounded-2xl bg-[#F4EFE6] border border-[#E6DACB] p-4"
                >
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#93703D] min-w-[68px]">
                    {m.value}
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-[#4A3931] leading-snug">
                    {m.label}
                  </p>
                </div>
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
                className="pointer-events-none absolute top-4 left-4 rounded-full bg-[#2A1F1A]/80 text-[#FAF7F2] backdrop-blur-md px-3.5 py-1.5 text-xs font-bold border border-white/15"
              >
                قبل الاستخدام
              </div>
              <div
                dir="rtl"
                className="pointer-events-none absolute top-4 right-4 rounded-full bg-[#B9935A]/92 text-[#FAF7F2] backdrop-blur-md px-3.5 py-1.5 text-xs font-bold border border-white/25 shadow-sm"
              >
                بعد 6 أسابيع ✨
              </div>

              {/* Divider Line & Handle */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/95 shadow-[0_0_12px_rgba(42,31,26,0.45)]"
                style={{ left: `${position}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#FAF7F2] border-2 border-[#B9935A] text-[#2A1F1A] shadow-xl flex items-center justify-center">
                  <MoveHorizontal className="w-5 h-5 text-[#93703D]" />
                </div>
              </div>

              {/* Accessible Range Input Overlay for Keyboard Support */}
              <input
                type="range"
                min={4}
                max={96}
                value={Math.round(position)}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-label="مقارنة قبل وبعد استخدام منتجات بيوفيرا"
                className="sr-only"
              />
            </div>
            <p className="mt-3 text-center text-xs text-[#8C7A6E]">
              اسحبي الفاصل أفقياً لمعاينة الفرق بين الشعر الجاف والهايش والشعر المعالج بروتين بيوفيرا
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
