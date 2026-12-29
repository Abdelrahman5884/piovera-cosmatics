import { useMemo } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { calcDiscountPercent, formatCurrency } from '../../utils/formatters';

export default function BundlesSection({ onAddBundle }) {
  const { activeBundles, products, settings } = useStore();
  const { lang, dict, localizeBundle, localizeProduct, localizeItem } = useLanguage();

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  if (!activeBundles.length) return null;

  const getHighlightChecklist = (rawBundle, localizedBundle) => {
    // Keep signature curated 6-point checklist for the default flagship collection
    if ((rawBundle.code || rawBundle.id) === 'bundle-gosmooth-full') {
      return dict.bundles.fullBundleItems;
    }

    const lines = [];
    if (Array.isArray(rawBundle.products) && rawBundle.products.length > 0) {
      rawBundle.products.forEach((bp) => {
        const catalogProd = productMap.get(bp.id);
        const displayName = catalogProd
          ? localizeProduct(catalogProd).name
          : localizeItem(bp.name, bp.id);
        const displaySize = catalogProd ? localizeProduct(catalogProd).size : bp.size;
        const qtyPrefix = bp.quantity > 1 ? `${bp.quantity}× ` : '';
        lines.push(displaySize ? `${qtyPrefix}${displayName} (${displaySize})` : `${qtyPrefix}${displayName}`);
      });
    } else if (Array.isArray(rawBundle.productIds) && rawBundle.productIds.length > 0) {
      const counts = new Map();
      rawBundle.productIds.forEach((pid) => counts.set(pid, (counts.get(pid) || 0) + 1));
      counts.forEach((qty, pid) => {
        const catalogProd = productMap.get(pid);
        if (!catalogProd) return;
        const lp = localizeProduct(catalogProd);
        const qtyPrefix = qty > 1 ? `${qty}× ` : '';
        lines.push(lp.size ? `${qtyPrefix}${lp.name} (${lp.size})` : `${qtyPrefix}${lp.name}`);
      });
    }

    if (
      settings?.freeShippingThreshold > 0 &&
      Number(rawBundle.price) >= Number(settings.freeShippingThreshold)
    ) {
      lines.push(
        lang === 'en' ? 'Free Delivery Across All Governorates' : 'شحن مجاني لجميع المحافظات'
      );
    }

    if (lines.length === 0 && localizedBundle.subtitle) {
      lines.push(localizedBundle.subtitle);
    }

    return lines;
  };

  return (
    <section id="bundles" className="py-8 sm:py-20 bg-white border-y border-[#DCEBF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#111111]">
            {dict.bundles.sectionTitle}
          </h2>
        </ScrollReveal>

        <div className="mt-5 sm:mt-8 grid lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {activeBundles.map((rawBundle, idx) => {
            const bundle = localizeBundle(rawBundle);
            const hasOldPrice = Boolean(bundle.oldPrice && bundle.oldPrice > bundle.price);
            const savings = hasOldPrice ? bundle.oldPrice - bundle.price : 0;
            const discountPct = calcDiscountPercent(bundle.price, bundle.oldPrice);
            const qualifiesFreeShip =
              settings?.freeShippingThreshold > 0 &&
              Number(bundle.price) >= Number(settings.freeShippingThreshold);
            const compactBadge =
              bundle.badge ||
              (savings > 0
                ? lang === 'en'
                  ? `Save ${Math.round(savings)} EGP`
                  : `وفر ${Math.round(savings)} ج.م`
                : '');

            if (bundle.highlight) {
              const checklist = getHighlightChecklist(rawBundle, bundle);
              return (
                <ScrollReveal key={bundle.id} delay={idx * 0.06} className="lg:col-span-12">
                  <div className="overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B1622] text-white border border-[#00B2E3]/35 luxury-shadow">
                    <div className="grid lg:grid-cols-12 items-center">
                      <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:h-full relative overflow-hidden bg-[#F6FAFD]">
                        <img
                          src={bundle.image || '/images/gosmooth-collection.jpg'}
                          alt={bundle.name}
                          className="w-full h-full object-cover"
                        />
                        {(discountPct > 0 || compactBadge) && (
                          <span className="absolute top-3.5 start-3.5 rounded-full bg-[#00B2E3] text-white px-3.5 py-1 text-xs font-extrabold shadow-md">
                            {discountPct > 0
                              ? `${dict.bundles.discountPrefix} ${discountPct}%`
                              : compactBadge}
                          </span>
                        )}
                      </div>

                      <div className="lg:col-span-6 p-4 sm:p-8 lg:p-10 text-start">
                        <span
                          className="inline-block text-[10px] sm:text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#38C6F0] mb-1.5 sm:mb-2"
                          dir="ltr"
                        >
                          {(rawBundle.code || rawBundle.id) === 'bundle-gosmooth-full'
                            ? dict.bundles.completeEyebrow
                            : 'PIOVERA SPECIAL OFFER'}
                        </span>
                        <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                          {bundle.name}
                        </h3>

                        {bundle.subtitle && (rawBundle.code || rawBundle.id) !== 'bundle-gosmooth-full' && (
                          <p className="mt-1.5 text-xs sm:text-sm text-[#9FB4C7] leading-relaxed">
                            {bundle.subtitle}
                          </p>
                        )}

                        {checklist.length > 0 && (
                          <ul className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#D6E8F2]">
                            {checklist.map((item) => (
                              <li key={item} className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-[#38C6F0] shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-6 pt-5 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-2xl sm:text-3xl font-extrabold text-[#38C6F0]">
                                {formatCurrency(bundle.price, lang)}
                              </span>
                              {hasOldPrice && (
                                <span className="text-sm text-[#8CA3B8] line-through">
                                  {formatCurrency(bundle.oldPrice, lang)}
                                </span>
                              )}
                            </div>
                            {(savings > 0 || qualifiesFreeShip) && (
                              <p className="text-xs font-semibold text-[#38C6F0] mt-1">
                                {savings > 0
                                  ? `${dict.bundles.savingsPrefix} ${formatCurrency(savings, lang)}`
                                  : ''}
                                {savings > 0 && qualifiesFreeShip ? ' ' : ''}
                                {qualifiesFreeShip
                                  ? savings > 0
                                    ? dict.bundles.freeShippingPlus
                                    : lang === 'en'
                                      ? 'Free Shipping'
                                      : 'شحن مجاني'
                                  : ''}
                              </p>
                            )}
                          </div>

                          <Button
                            variant="gold"
                            size="lg"
                            onClick={() => onAddBundle(rawBundle)}
                            className="w-full sm:w-auto sm:min-w-[210px]"
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>
                              {(rawBundle.code || rawBundle.id) === 'bundle-gosmooth-full'
                                ? dict.bundles.addFullCollection
                                : dict.products.addToOrder}
                            </span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            }

            return (
              <ScrollReveal key={bundle.id} delay={idx * 0.08} className="lg:col-span-6 flex">
                <div className="flex flex-row w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-[#F6FAFD] border border-[#DCEBF2] hover:border-[#00B2E3]/50 transition-colors">
                  <div className="w-28 sm:w-44 shrink-0 relative bg-white">
                    <img
                      src={bundle.image || '/images/gosmooth-collection.jpg'}
                      alt={bundle.name}
                      className="w-full h-full object-cover"
                    />
                    {compactBadge && (
                      <div className="absolute top-2 start-2 sm:top-3 sm:start-3">
                        <Badge tone="gold">{compactBadge}</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-3 sm:p-5 flex flex-col flex-1 justify-between min-w-0 text-start">
                    <div>
                      <h3 className="text-sm sm:text-lg font-extrabold text-[#111111] leading-snug">
                        {bundle.name}
                      </h3>
                      {bundle.subtitle && (
                        <p className="mt-1 text-[11px] sm:text-xs text-[#475569] leading-relaxed line-clamp-2">
                          {bundle.subtitle}
                        </p>
                      )}
                    </div>
                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3.5 border-t border-[#DCEBF2] flex items-center justify-between gap-2">
                      <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 min-w-0">
                        <span className="text-sm sm:text-lg font-extrabold text-[#111111] leading-tight">
                          {formatCurrency(bundle.price, lang)}
                        </span>
                        {hasOldPrice && (
                          <span className="text-[10.5px] sm:text-xs text-[#94A3B8] line-through leading-tight">
                            {formatCurrency(bundle.oldPrice, lang)}
                          </span>
                        )}
                      </div>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onAddBundle(rawBundle)}
                        className="min-h-[36px] sm:min-h-[40px] px-3 text-xs shrink-0"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-[#38C6F0]" />
                        <span>{dict.bundles.addShort}</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
