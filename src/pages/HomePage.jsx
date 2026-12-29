import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import BrandIntroOverlay from '../components/store/BrandIntroOverlay';
import ScrollProgressBar from '../components/store/ScrollProgressBar';
import StoreNavbar from '../components/store/StoreNavbar';
import HeroSection from '../components/store/HeroSection';
import ProductKineticShowcase from '../components/store/ProductKineticShowcase';
import ProductCard from '../components/store/ProductCard';
import ProductDetailsModal from '../components/store/ProductDetailsModal';
import BundlesSection from '../components/store/BundlesSection';
import GiftCouponBox from '../components/store/GiftCouponBox';
import BeforeAfterSlider from '../components/store/BeforeAfterSlider';
import ReviewsSection from '../components/store/ReviewsSection';
import FaqSection from '../components/store/FaqSection';
import StoreFooter from '../components/store/StoreFooter';
import CartDrawer from '../components/store/CartDrawer';
import MobileCartBar from '../components/store/MobileCartBar';
import ScrollReveal from '../components/common/ScrollReveal';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

export default function HomePage() {
  const { approvedProducts, visibleCategories, activeBundles, bundles } = useStore();
  const { addItem, addBundle, itemCount } = useCart();
  const { dict, localizeCategory } = useLanguage();

  const [selectedProduct, setSelectedProduct] = useState(null);

  const categoryNameMap = useMemo(
    () => new Map(visibleCategories.map((c) => [c.id, localizeCategory(c).name])),
    [visibleCategories, localizeCategory]
  );

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOrderRoyalRoutine = () => {
    const royal = activeBundles[0] || bundles[0];
    if (royal) addBundle(royal);
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#F6FAFD] ${itemCount > 0 ? 'pb-20 sm:pb-0' : ''}`}>
      <BrandIntroOverlay />
      <ScrollProgressBar />
      <StoreNavbar />

      <main className="flex-1">
        <HeroSection
          products={approvedProducts}
          onExploreProducts={scrollToProducts}
          onOrderRoutine={handleOrderRoyalRoutine}
          onQuickAdd={(p) => addItem(p, 1, false)}
          onQuickInspect={(p) => setSelectedProduct(p)}
        />

        {/* Kinetic Floating Product Showcase Strip */}
        <ProductKineticShowcase
          products={approvedProducts}
          onSelectProduct={(p) => setSelectedProduct(p)}
        />

        {/* Products Catalog */}
        <section
          id="products"
          className="py-8 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <ScrollReveal>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A]">
              {dict.products.sectionTitle}
            </h2>
          </ScrollReveal>

          {approvedProducts.length === 0 ? (
            <div className="mt-6 sm:mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-8 sm:p-10 text-center">
              <p className="text-sm font-bold text-[#0F172A]">
                {dict.products.empty}
              </p>
            </div>
          ) : (
            <motion.div
              layout
              className="mt-5 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6"
            >
              {approvedProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  categoryName={categoryNameMap.get(product.categoryId)}
                  onAddToCart={(p) => addItem(p, 1, false)}
                  onOpenDetails={(p) => setSelectedProduct(p)}
                />
              ))}
            </motion.div>
          )}
        </section>

        <GiftCouponBox />
        <BundlesSection onAddBundle={addBundle} />
        <BeforeAfterSlider />
        <ReviewsSection />
        <FaqSection />
      </main>

      <StoreFooter />

      <ProductDetailsModal
        product={selectedProduct}
        categoryName={selectedProduct ? categoryNameMap.get(selectedProduct.categoryId) : ''}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, qty) => addItem(p, qty, false)}
      />

      <CartDrawer />
      <MobileCartBar />
    </div>
  );
}
