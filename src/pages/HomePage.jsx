import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BrandIntroOverlay from '../components/store/BrandIntroOverlay';
import ScrollProgressBar from '../components/store/ScrollProgressBar';
import StoreNavbar from '../components/store/StoreNavbar';
import HeroSection from '../components/store/HeroSection';
import ProductKineticShowcase from '../components/store/ProductKineticShowcase';
import CategoryFilter from '../components/store/CategoryFilter';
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
import Button from '../components/common/Button';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { SEED_BUNDLES } from '../data/seedData';

export default function HomePage() {
  const { approvedProducts, visibleCategories } = useStore();
  const { addItem, addBundle, itemCount } = useCart();

  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const categoryNameMap = useMemo(
    () => new Map(visibleCategories.map((c) => [c.id, c.name])),
    [visibleCategories]
  );

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return approvedProducts;
    return approvedProducts.filter((p) => p.categoryId === activeCategory);
  }, [approvedProducts, activeCategory]);

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOrderRoyalRoutine = () => {
    const royal = SEED_BUNDLES[0];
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
          onQuickAdd={(p) => addItem(p, 1, true)}
          onQuickInspect={(p) => setSelectedProduct(p)}
        />

        {/* Restored Kinetic Floating Product Showcase Strip (Strict 3-Color Palette) */}
        <ProductKineticShowcase
          products={approvedProducts}
          onSelectProduct={(p) => setSelectedProduct(p)}
        />

        {/* Products Catalog with Bold 3D Reveal & Layout Morph Filtering */}
        <section
          id="products"
          className="py-8 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A]">
              المنتجات
            </h2>
            <CategoryFilter
              categories={visibleCategories}
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
            />
          </ScrollReveal>

          {filteredProducts.length === 0 ? (
            <div className="mt-6 sm:mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-8 sm:p-10 text-center">
              <p className="text-sm font-bold text-[#0F172A]">
                لا توجد منتجات ضمن هذا التصنيف حالياً
              </p>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() => setActiveCategory('all')}
              >
                عرض الكل
              </Button>
            </div>
          ) : (
            <motion.div
              layout
              className="mt-5 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    categoryName={categoryNameMap.get(product.categoryId)}
                    onAddToCart={(p) => addItem(p, 1, true)}
                    onOpenDetails={(p) => setSelectedProduct(p)}
                  />
                ))}
              </AnimatePresence>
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
        onAddToCart={(p, qty) => addItem(p, qty, true)}
      />

      <CartDrawer />
      <MobileCartBar />
    </div>
  );
}
