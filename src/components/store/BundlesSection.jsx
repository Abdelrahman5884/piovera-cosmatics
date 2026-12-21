import { Check, Sparkles, ShoppingBag, Gift } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { SEED_BUNDLES } from '../../data/seedData';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

export default function BundlesSection({ onAddBundle }) {
  return (
    <section id="bundles" className="py-14 sm:py-24 bg-[#F3EFE8] border-y border-[#E2D9CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center max-w-2xl mx-auto">
          <Badge tone="gold">
            <Gift className="w-3.5 h-3.5" />
            <span>باقات التوفير والروتين المتكامل</span>
          </Badge>
          <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#0F172A]">
            نتائج مضاعفة بسعر أوفر
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#334155] leading-relaxed">
            اختاري الباقة المصممة لاحتياج شعركِ واستمتعي بتكامل التركيبات مع خصومات تصل إلى 25% وشحن
            مجاني للروتين الملكي.
          </p>
        </ScrollReveal>

        <div className="mt-10 sm:mt-12 grid lg:grid-cols-12 gap-6 items-stretch">
          {SEED_BUNDLES.map((bundle, idx) => {
            const savings = bundle.oldPrice - bundle.price;
            const discountPct = calcDiscountPercent(bundle.price, bundle.oldPrice);

            if (bundle.highlight) {
              return (
                <ScrollReveal key={bundle.id} delay={idx * 0.08} className="lg:col-span-12">
                  <div className="relative overflow-hidden rounded-[1.85rem] sm:rounded-[2rem] bg-gradient-to-br from-[#0F172A] via-[#172542] to-[#1E1B18] text-white border border-[#60A5FA]/30 luxury-shadow">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#3B82F6]/20 blur-3xl"
                    />
                    <div className="grid lg:grid-cols-12 gap-0 lg:gap-6 items-center">
                      <div className="lg:col-span-5 h-56 sm:h-72 lg:h-full relative overflow-hidden">
                        <img
                          src={bundle.image}
                          alt={bundle.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3.5 right-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4E9E] text-white px-3.5 py-1.5 text-xs font-extrabold shadow-md">
                            <Sparkles className="w-3.5 h-3.5 text-[#F5D487]" />
                            {bundle.badge}
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10">
                        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#93C5FD]">
                          THE COMPLETE 5-STEP RITUAL
                        </p>
                        <h3 className="mt-2 text-xl sm:text-3xl font-extrabold text-white leading-snug">
                          {bundle.name}
                        </h3>
                        <p className="mt-2.5 text-sm sm:text-base text-[#E2E8F0] leading-relaxed">
                          {bundle.description}
                        </p>

                        <ul className="mt-5 grid sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[#F8FAFC]">
                          {[
                            'شامبو بيوفيرا الخالي من السلفات (300 مل)',
                            'ماسك الكيراتين وزبدة الشيا (250 مل)',
                            'تونيك الأعشاب للتكثيف ومنع التساقط (120 مل)',
                            'إكسير الأرجان والحرير لإصلاح التقصف (100 مل)',
                            'كريم ليف-إن المخملي لفك التشابك (200 مل)',
                            'شحن مجاني فوري لجميع المحافظات',
                          ].map((item) => (
                            <li key={item} className="flex items-start gap-2 leading-snug">
                              <span className="w-5 h-5 rounded-full bg-[#3B82F6]/25 text-[#93C5FD] flex items-center justify-center shrink-0 mt-0.5">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-baseline gap-3">
                              <span className="text-3xl sm:text-4xl font-extrabold text-[#F5D487]">
                                {formatCurrency(bundle.price)}
                              </span>
                              <span className="text-base text-[#CBD5E1] line-through">
                                {formatCurrency(bundle.oldPrice)}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-[#93C5FD] mt-1">
                              توفّرين {formatCurrency(savings)} ({discountPct}%) + شحن مجاني
                            </p>
                          </div>

                          <Button
                            variant="gold"
                            size="lg"
                            onClick={() => onAddBundle(bundle)}
                            className="w-full sm:w-auto sm:min-w-[230px]"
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
                <div className="flex flex-col sm:flex-row w-full overflow-hidden rounded-3xl bg-white border border-[#E2D9CC] luxury-shadow hover:luxury-shadow-hover transition-shadow">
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
                      <h3 className="text-lg font-extrabold text-[#0F172A] leading-snug">
                        {bundle.name}
                      </h3>
                      <p className="mt-1.5 text-xs font-bold text-[#1D4E9E]">{bundle.subtitle}</p>
                      <p className="mt-2.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
                        {bundle.description}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#EFE8DE] flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-[#0F172A]">
                          {formatCurrency(bundle.price)}
                        </span>
                        <span className="text-xs text-[#64748B] line-through">
                          {formatCurrency(bundle.oldPrice)}
                        </span>
                      </div>
                      <Button variant="primary" size="sm" onClick={() => onAddBundle(bundle)} className="min-h-[42px]">
                        <ShoppingBag className="w-3.5 h-3.5 text-[#F5D487]" />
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
