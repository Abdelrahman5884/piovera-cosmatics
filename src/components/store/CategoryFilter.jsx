import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';
import { LUXURY_EASE } from '../../utils/formatters';

export default function CategoryFilter({ categories, activeCategory, onSelect }) {
  const { dict, localizeCategory } = useLanguage();
  const tabs = [
    { id: 'all', name: dict.products.allProductsTab },
    ...categories.map(localizeCategory),
  ];

  return (
    <div
      className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 px-1 no-scrollbar"
      role="tablist"
      aria-label={dict.products.categoriesAria}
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
                : 'text-[#111111] hover:text-[#008BB8] bg-white border border-[#D4E6F0]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="activeCategoryPill"
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="absolute inset-0 rounded-full bg-[#00B2E3] shadow-sm"
              />
            )}
            <span className="relative z-10">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
