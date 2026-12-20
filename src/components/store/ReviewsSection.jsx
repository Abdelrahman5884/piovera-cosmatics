import { Star, CheckCircle2, Quote } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';
import { SEED_REVIEWS } from '../../data/seedData';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="py-16 sm:py-24 bg-[#F4EFE6]/60 border-y border-[#EAE0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center max-w-2xl mx-auto">
          <Badge tone="sand">تجارب موثّقة</Badge>
          <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#2A1F1A]">
            ماذا تقول عميلات Piovera؟
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6E5C52]">
            آراء حقيقية من عميلات جرّبن مجموعة بيوفيرا للعناية بالشعر في مختلف محافظات مصر.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SEED_REVIEWS.map((review, idx) => (
            <ScrollReveal key={review.id} delay={idx * 0.08}>
              <article className="h-full flex flex-col justify-between rounded-3xl bg-white border border-[#EAE0D2] p-6 luxury-shadow">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#C6A267]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-[#DDD0BC]" />
                  </div>

                  <p className="mt-4 text-sm text-[#4A3931] leading-relaxed">
                    "{review.text}"
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F0E8DC]">
                  <span className="inline-block rounded-lg bg-[#F4EFE6] px-2.5 py-1 text-[11px] font-semibold text-[#8A6633]">
                    {review.product}
                  </span>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#2A1F1A]">{review.name}</p>
                      <p className="text-[11px] text-[#8C7A6E]">{review.city}</p>
                    </div>
                    {review.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4E634E]">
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
