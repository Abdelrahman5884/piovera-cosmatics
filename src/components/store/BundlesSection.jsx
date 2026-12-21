import { Check, ShoppingBag } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { SEED_BUNDLES } from '../../data/seedData';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

export default function BundlesSection({ onAddBundle }) {
  return (
    <section id="bundles" className="py-12 sm:py-20 bg-white border-y border-[#E8E2D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121212]">
            الباقات والعروض
          </h2>
        </ScrollReveal>

        <div className="mt-8 grid lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {SEED_BUNDLES.map((bundle, idx) => {
            const savings = bundle.oldPrice - bundle.price;
            const discountPct = calcDiscountPercent(bundle.price, bundle.oldPrice);

            if (bundle.highlight) {
              return (
                <ScrollReveal key={bundle.id} delay={idx * 0.06} className="lg:col-span-12">
                  <div className="overflow-hidden rounded-2xl sm:rounded-3xl bg-[#111111] text-white border border-[#B8924A]/35 luxury-shadow">
                    <div className="grid lg:grid-cols-12 items-center">
                      <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:h-full relative overflow-hidden">
                        <img
                          src={bundle.image}
                          alt={bundle.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3.5 right-3.5 rounded-full bg-[#B8924A] text-white px-3 py-1 text-xs font-bold">
                          خصم {discountPct}%
                        </span>
                      </div>

                      <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10">
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                          {bundle.name}
                        </h3>

                        <ul className="mt-4 grid sm:grid-cols-2 gap-2 text-xs sm:text-sm text-[#E6E0D6]">
                          {[
                            'شامبو الشعر GO SMOOTH (500 مل)',
                            'بلسم الشعر GO SMOOTH (500 مل)',
                            'حمام كريم وماسك الشعر (500 مل)',
                            'سيروم الشعر GO SMOOTH (100 مل)',
                            'عطر المسك الأبيض الفاخر',
                            'شحن مجاني لجميع المحافظات',
                          ].map((item) => (
                            <li key={item} className="flex items-center gap-2">
                              <Check className="w-4 h-4 text-[#DFC07A] shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6 pt-5 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-2xl sm:text-3xl font-extrabold text-[#DFC07A]">
                                {formatCurrency(bundle.price)}
                              </span>
                              <span className="text-sm text-[#9E9589] line-through">
                                {formatCurrency(bundle.oldPrice)}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#DFC07A] mt-1">
                              توفير {formatCurrency(savings)} + شحن مجاني
                            </p>
                          </div>

                          <Button
                            variant="gold"
                            size="lg"
                            onClick={() => onAddBundle(bundle)}
                            className="w-full sm:w-auto sm:min-w-[210px]"
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>أضيفي المجموعة الكاملة</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            }

            return (
              <ScrollReveal key={bundle.id} delay={idx * 0.08} className="lg:col-span-6 flex">
                <div className="flex flex-col sm:flex-row w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-[#FAF8F5] border border-[#E8E2D8]">
                  <div className="sm:w-40 aspect-[16/10] sm:aspect-auto shrink-0 relative bg-[#F5F1EA]">
                    <img
                      src={bundle.image}
                      alt={bundle.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge tone="gold">{bundle.badge}</Badge>
                    </div>
                  </div>
                  <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#121212] leading-snug">
                        {bundle.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#4A4640] leading-relaxed">
                        {bundle.subtitle}
                      </p>
                    </div>
                    <div className="mt-4 pt-3.5 border-t border-[#E8E2D8] flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-extrabold text-[#121212]">
                          {formatCurrency(bundle.price)}
                        </span>
                        <span className="text-xs text-[#9E9589] line-through">
                          {formatCurrency(bundle.oldPrice)}
                        </span>
                      </div>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onAddBundle(bundle)}
                        className="min-h-[40px]"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-[#DFC07A]" />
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
