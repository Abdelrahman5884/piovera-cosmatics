import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { LUXURY_EASE } from '../../utils/formatters';

export default function FaqSection() {
  const { faqs } = useStore();
  const { dict, localizeFaq } = useLanguage();
  const [openId, setOpenId] = useState(faqs[0]?.id || null);

  return (
    <section id="faq" className="py-8 sm:py-20 bg-[#F6FAFD]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A]">
            {dict.faq.sectionTitle}
          </h2>
        </ScrollReveal>

        <div className="mt-5 sm:mt-7 space-y-2.5 sm:space-y-3">
          {faqs.map((rawFaq, idx) => {
            const faq = localizeFaq(rawFaq);
            const isOpen = openId === faq.id;
            return (
              <ScrollReveal key={faq.id} delay={idx * 0.04}>
                <div
                  className={`rounded-2xl border transition-colors bg-white ${
                    isOpen ? 'border-[#00B2E3]/60 shadow-xs' : 'border-[#DCEBF2]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 text-start"
                  >
                    <span className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                      {faq.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.28, ease: LUXURY_EASE }}
                      className="w-8 h-8 rounded-full bg-[#E6F7FC] flex items-center justify-center shrink-0 text-[#008BB8]"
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
                        <div className="px-4 pb-5 sm:px-6 sm:pb-6 text-sm text-[#475569] leading-relaxed border-t border-[#F1F5F9] pt-3.5 text-start">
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
