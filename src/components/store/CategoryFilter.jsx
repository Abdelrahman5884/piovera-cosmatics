import { motion } from 'framer-motion';
import { LUXURY_EASE } from '../../utils/formatters';

export default function CategoryFilter({ categories, activeCategory, onSelect }) {
  const tabs = [{ id: 'all', name: 'كل المنتجات' }, ...categories];

  return (
    <div
      className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 px-1 no-scrollbar"
      role="tablist"
      aria-label="تصنيفات المنتجات"
    >
      {tabs.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(cat.id)}
            className={`relative shrink-0 rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
              isActive
                ? 'text-white'
                : 'text-[#121212] hover:text-[#9A7432] bg-white border border-[#E4DCD0]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="activeCategoryPill"
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="absolute inset-0 rounded-full bg-[#121212] shadow-sm"
              />
            )}
            <span className="relative z-10">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
