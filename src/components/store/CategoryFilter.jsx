import { motion } from 'framer-motion';
import { LUXURY_EASE } from '../../utils/formatters';

export default function CategoryFilter({ categories, activeCategory, onSelect }) {
  const tabs = [{ id: 'all', name: 'كل المنتجات' }, ...categories];

  return (
    <div
      className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 no-scrollbar"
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
            className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
              isActive
                ? 'text-[#FAF7F2]'
                : 'text-[#5E4D44] hover:text-[#2A1F1A] bg-[#F4EFE6] border border-[#E5DACB]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="activeCategoryPill"
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="absolute inset-0 rounded-full bg-[#2A1F1A] shadow-sm"
              />
            )}
            <span className="relative z-10">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
