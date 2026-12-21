import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import { SEED_FAQS } from '../../data/seedData';
import { LUXURY_EASE } from '../../utils/formatters';

export default function FaqSection() {
  const [openId, setOpenId] = useState(SEED_FAQS[0]?.id || null);

  return (
    <section id="faq" className="py-12 sm:py-20 bg-[#FAF8F5]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            الأسئلة الشائعة
          </h2>
        </ScrollReveal>

        <div className="mt-7 space-y-3">
          {SEED_FAQS.map((faq, idx) => {
            const isOpen = openId === faq.id;
            return (
              <ScrollReveal key={faq.id} delay={idx * 0.04}>
                <div
                  className={`rounded-2xl border transition-colors bg-white ${
                    isOpen ? 'border-[#1D4E9E]/45 shadow-xs' : 'border-[#E6E2DC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 text-right"
                  >
                    <span className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                      {faq.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.28, ease: LUXURY_EASE }}
                      className="w-8 h-8 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0 text-[#1D4E9E]"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: LUXURY_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 sm:px-6 sm:pb-6 text-sm text-[#475569] leading-relaxed border-t border-[#F1F5F9] pt-3.5">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
