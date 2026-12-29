import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { LUXURY_EASE } from '../../utils/formatters';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const STYLES = {
  success: 'bg-[#121212] text-white border-[#00B2E3]/50',
  error: 'bg-[#991B1B] text-white border-[#FECACA]/30',
  info: 'bg-white text-[#0F172A] border-[#CBD5E1]',
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();
  const { dict } = useLanguage();

  return (
    <div className="fixed bottom-5 inset-x-4 sm:inset-x-auto sm:end-5 mx-auto sm:mx-0 z-[70] flex flex-col gap-2.5 max-w-sm w-auto sm:w-[calc(100vw-2.5rem)] pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || CheckCircle2;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-xl ${
                STYLES[toast.type] || STYLES.success
              }`}
            >
              <Icon className="w-5 h-5 shrink-0 text-[#38C6F0]" />
              <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="opacity-70 hover:opacity-100 transition-opacity p-0.5"
                aria-label={dict.toast.closeAria}
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
