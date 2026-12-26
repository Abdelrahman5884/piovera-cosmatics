import { Star } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import { SEED_REVIEWS } from '../../data/seedData';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="py-8 sm:py-20 bg-white border-y border-[#DCEBF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A]">
            آراء العميلات
          </h2>
        </ScrollReveal>

        <div className="mt-5 sm:mt-8 flex sm:grid overflow-x-auto sm:overflow-visible snap-x snap-mandatory gap-3 sm:gap-5 pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid-cols-2 lg:grid-cols-4 no-scrollbar">
          {SEED_REVIEWS.map((review, idx) => (
            <ScrollReveal
              key={review.id}
              delay={idx * 0.06}
              className="w-[78vw] max-w-[290px] shrink-0 snap-center sm:w-auto sm:max-w-none"
            >
              <article className="h-full flex flex-col justify-between rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-4 sm:p-5">
                <div>
                  <div className="flex items-center gap-0.5 text-[#00B2E3]">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-2.5 sm:mt-3.5 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                    "{review.text}"
                  </p>
                </div>

                <div className="mt-4 sm:mt-5 pt-3 sm:pt-3.5 border-t border-[#DCEBF2]">
                  <p className="text-xs sm:text-sm font-extrabold text-[#0F172A]">{review.name}</p>
                  <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5">{review.city}</p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
