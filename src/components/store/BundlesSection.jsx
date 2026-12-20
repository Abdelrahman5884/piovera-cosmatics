import { Check, Sparkles, ShoppingBag, Gift } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { SEED_BUNDLES } from '../../data/seedData';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

export default function BundlesSection({ onAddBundle }) {
  return (
    <section id="bundles" className="py-16 sm:py-24 bg-[#F4EFE6]/70 border-y border-[#EAE0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center max-w-2xl mx-auto">
          <Badge tone="gold">
            <Gift className="w-3.5 h-3.5" />
            <span>باقات التوفير والروتين المتكامل</span>
          </Badge>
          <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#2A1F1A]">
            نتائج مضاعفة بسعر أوفر
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6E5C52]">
            اختاري الباقة المصممة لاحتياج شعركِ واستمتعي بتكامل التركيبات مع خصومات تصل إلى 25% وشحن
            مجاني للروتين الملكي.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid lg:grid-cols-12 gap-6 items-stretch">
          {SEED_BUNDLES.map((bundle, idx) => {
            const savings = bundle.oldPrice - bundle.price;
            const discountPct = calcDiscountPercent(bundle.price, bundle.oldPrice);

            if (bundle.highlight) {
              return (
                <ScrollReveal key={bundle.id} delay={idx * 0.08} className="lg:col-span-12">
                  <div className="relative overflow-hidden rounded-[2rem] bg-[#2A1F1A] text-[#FAF7F2] border border-[#B9935A]/40 luxury-shadow">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#B9935A]/15 blur-3xl"
                    />
                    <div className="grid lg:grid-cols-12 gap-6 items-center">
                      <div className="lg:col-span-5 h-64 sm:h-80 lg:h-full relative overflow-hidden">
                        <img
                          src={bundle.image}
                          alt={bundle.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-l from-[#2A1F1A]/60 via-transparent to-transparent hidden lg:block" />
                        <div className="absolute top-4 right-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B9935A] text-[#FAF7F2] px-3.5 py-1.5 text-xs font-bold shadow-md">
                            <Sparkles className="w-3.5 h-3.5" />
                            {bundle.badge}
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10">
                        <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#D4B483]">
                          THE COMPLETE 5-STEP RITUAL
                        </p>
                        <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold leading-snug">
                          {bundle.name}
                        </h3>
                        <p className="mt-2 text-sm sm:text-base text-[#E3D6C7] leading-relaxed">
                          {bundle.description}
                        </p>

                        <ul className="mt-5 grid sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[#F4EFE6]">
                          {[
                            'شامبو بيوفيرا الخالي من السلفات (300 مل)',
                            'ماسك الكيراتين وزبدة الشيا (250 مل)',
                            'تونيك الأعشاب للتكثيف ومنع التساقط (120 مل)',
                            'إكسير الأرجان والحرير لإصلاح التقصف (100 مل)',
                            'كريم ليف-إن المخملي لفك التشابك (200 مل)',
                            'شحن مجاني فوري لجميع المحافظات',
                          ].map((item) => (
                            <li key={item} className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-[#B9935A]/25 text-[#E6C896] flex items-center justify-center shrink-0">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-7 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                          <div>
                            <div className="flex items-baseline gap-3">
                              <span className="text-3xl sm:text-4xl font-extrabold text-[#E6C896]">
                                {formatCurrency(bundle.price)}
                              </span>
                              <span className="text-base text-[#B6A596] line-through">
                                {formatCurrency(bundle.oldPrice)}
                              </span>
                            </div>
                            <p className="text-xs text-[#D4B483] mt-1">
                              توفّرين {formatCurrency(savings)} ({discountPct}%) + شحن مجاني
                            </p>
                          </div>

                          <Button
                            variant="gold"
                            size="lg"
                            onClick={() => onAddBundle(bundle)}
                            className="sm:min-w-[230px]"
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>أضيفي الروتين الكامل</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            }

            return (
              <ScrollReveal key={bundle.id} delay={idx * 0.1} className="lg:col-span-6 flex">
                <div className="flex flex-col sm:flex-row w-full overflow-hidden rounded-3xl bg-white border border-[#E5DACB] luxury-shadow hover:luxury-shadow-hover transition-shadow">
                  <div className="sm:w-44 h-52 sm:h-auto shrink-0 relative bg-[#F4EFE6]">
                    <img
                      src={bundle.image}
                      alt={bundle.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge tone="espresso">{bundle.badge}</Badge>
                    </div>
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#2A1F1A]">{bundle.name}</h3>
                      <p className="mt-1 text-xs font-semibold text-[#93703D]">{bundle.subtitle}</p>
                      <p className="mt-2.5 text-xs sm:text-sm text-[#6E5C52] leading-relaxed">
                        {bundle.description}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#F0E8DC] flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <span className="text-xl font-extrabold text-[#2A1F1A]">
                          {formatCurrency(bundle.price)}
                        </span>
                        <span className="mr-2 text-xs text-[#9E8D7F] line-through">
                          {formatCurrency(bundle.oldPrice)}
                        </span>
                      </div>
                      <Button variant="primary" size="sm" onClick={() => onAddBundle(bundle)}>
                        <ShoppingBag className="w-3.5 h-3.5 text-[#D4B483]" />
                        <span>أضيفي الباقة</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
