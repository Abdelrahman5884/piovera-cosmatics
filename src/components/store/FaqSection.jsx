import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';
import { SEED_FAQS } from '../../data/seedData';
import { LUXURY_EASE } from '../../utils/formatters';

export default function FaqSection() {
  const [openId, setOpenId] = useState(SEED_FAQS[0]?.id || null);

  return (
    <section id="faq" className="py-14 sm:py-24 bg-[#FAF8F5]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center">
          <Badge tone="sapphire">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>الأسئلة الشائعة</span>
          </Badge>
          <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#0F172A]">
            كل ما تودّين معرفته قبل الطلب
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#334155]">
            إجابات واضحة حول ملاءمة المنتجات، مدة التوصيل، وطريقة تأكيد الدفع.
          </p>
        </ScrollReveal>

        <div className="mt-9 sm:mt-10 space-y-3">
          {SEED_FAQS.map((faq, idx) => {
            const isOpen = openId === faq.id;
            return (
              <ScrollReveal key={faq.id} delay={idx * 0.05}>
                <div
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'bg-white border-[#3B82F6]/45 shadow-sm'
                      : 'bg-white/80 border-[#E2D9CC] hover:bg-white'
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
                      className="w-8 h-8 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 text-[#1D4E9E]"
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
                        transition={{ duration: 0.32, ease: LUXURY_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 sm:px-6 sm:pb-6 text-sm text-[#334155] leading-relaxed border-t border-[#EFE8DE] pt-3.5">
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
