import { Star, CheckCircle2, Quote } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';
import { SEED_REVIEWS } from '../../data/seedData';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="py-14 sm:py-24 bg-[#F3EFE8] border-y border-[#E2D9CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center max-w-2xl mx-auto">
          <Badge tone="sapphire">تجارب موثّقة</Badge>
          <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#0F172A]">
            ماذا تقول عميلات Piovera؟
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#334155]">
            آراء حقيقية من عميلات جرّبن مجموعة بيوفيرا للعناية بالشعر في مختلف محافظات مصر.
          </p>
        </ScrollReveal>

        <div className="mt-10 sm:mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SEED_REVIEWS.map((review, idx) => (
            <ScrollReveal key={review.id} delay={idx * 0.08}>
              <article className="h-full flex flex-col justify-between rounded-3xl bg-white border border-[#E2D9CC] p-5 sm:p-6 luxury-shadow">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#D97706]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-[#CBD5E1]" />
                  </div>

                  <p className="mt-4 text-sm text-[#1E293B] leading-relaxed">
                    "{review.text}"
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EFE8DE]">
                  <span className="inline-block rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-1 text-[11px] font-bold text-[#1D4E9E]">
                    {review.product}
                  </span>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold text-[#0F172A]">{review.name}</p>
                      <p className="text-xs text-[#64748B]">{review.city}</p>
                    </div>
                    {review.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#166534] shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>مشتري موثق</span>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
