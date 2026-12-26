import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { LUXURY_EASE } from '../../utils/formatters';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-2xl',
  showHeader = true,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111111]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            className={`relative z-10 w-full ${maxWidth} max-h-[92vh] flex flex-col overflow-hidden rounded-3xl bg-[#F6FAFD] border border-[#D4E6F0] shadow-2xl`}
          >
            {showHeader && (
              <div className="flex items-start justify-between gap-4 border-b border-[#D8EAF3] px-5 py-4 sm:px-7 sm:py-5 bg-[#EEF7FB]/60">
                <div>
                  {title && (
                    <h3 className="text-lg sm:text-xl font-bold text-[#111111]">{title}</h3>
                  )}
                  {subtitle && (
                    <p className="mt-0.5 text-xs sm:text-sm text-[#64748B]">{subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Ø¥ØºÙ„Ø§Ù‚"
                  className="rounded-full p-2 text-[#64748B] hover:bg-[#D8EAF3] hover:text-[#111111] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="overflow-y-auto flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
