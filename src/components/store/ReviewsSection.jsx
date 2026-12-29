import { useState } from 'react';
import { Star, ChevronDown, ChevronUp } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

const MOBILE_INITIAL_COUNT = 2;

export default function ReviewsSection() {
  const { reviews } = useStore();
  const { dict, localizeReview } = useLanguage();
  const [showAllMobile, setShowAllMobile] = useState(false);
  const remainingCount = Math.max(0, reviews.length - MOBILE_INITIAL_COUNT);

  return (
    <section id="reviews" className="py-8 sm:py-20 bg-white border-y border-[#DCEBF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex items-center justify-between gap-3">
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A]">
            {dict.reviews.sectionTitle}
          </h2>
          <span className="text-xs font-bold text-[#008BB8] bg-[#E6F7FC] px-3 py-1 rounded-full">
            {reviews.length} {dict.reviews.verifiedCount}
          </span>
        </ScrollReveal>

        <div className="mt-5 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {reviews.map((rawReview, idx) => {
            const review = localizeReview(rawReview);
            const hiddenOnMobile = !showAllMobile && idx >= MOBILE_INITIAL_COUNT;
            return (
              <ScrollReveal
                key={review.id}
                delay={idx * 0.05}
                className={hiddenOnMobile ? 'hidden sm:block' : 'block'}
              >
                <article className="h-full flex flex-col justify-between rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-4 sm:p-5 text-start">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#00B2E3]">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      {review.date && (
                        <span className="text-[11px] text-[#64748B]">{review.date}</span>
                      )}
                    </div>
                    <p className="mt-3 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                      "{review.text}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#DCEBF2] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
                        {review.name}
                      </p>
                      <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5">
                        {review.city}
                      </p>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {remainingCount > 0 && (
          <div className="mt-4 sm:hidden flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllMobile((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F6FAFD] hover:bg-[#E6F7FC] border border-[#BDE7F6] px-5 py-2.5 text-xs font-extrabold text-[#008BB8] transition-colors active:scale-95"
            >
              {showAllMobile ? (
                <>
                  <span>{dict.reviews.showLess}</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>
                    {dict.reviews.showMore} ({remainingCount})
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
