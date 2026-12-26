import { Star } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import { SEED_REVIEWS } from '../../data/seedData';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="py-12 sm:py-20 bg-white border-y border-[#DCEBF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Ø¢Ø±Ø§Ø¡ Ø§Ù„Ø¹Ù…ÙŠÙ„Ø§Øª
          </h2>
        </ScrollReveal>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SEED_REVIEWS.map((review, idx) => (
            <ScrollReveal key={review.id} delay={idx * 0.06}>
              <article className="h-full flex flex-col justify-between rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-5">
                <div>
                  <div className="flex items-center gap-0.5 text-[#00B2E3]">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3.5 text-sm text-[#1E293B] leading-relaxed">
                    "{review.text}"
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#DCEBF2]">
                  <p className="text-sm font-extrabold text-[#0F172A]">{review.name}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">{review.city}</p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
