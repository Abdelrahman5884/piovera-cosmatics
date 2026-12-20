import { useMemo, useState } from 'react';
import { Sparkles, ShoppingBag } from 'lucide-react';
import StoreNavbar from '../components/store/StoreNavbar';
import HeroSection from '../components/store/HeroSection';
import CategoryFilter from '../components/store/CategoryFilter';
import ProductCard from '../components/store/ProductCard';
import ProductDetailsModal from '../components/store/ProductDetailsModal';
import BundlesSection from '../components/store/BundlesSection';
import BeforeAfterSlider from '../components/store/BeforeAfterSlider';
import ReviewsSection from '../components/store/ReviewsSection';
import FaqSection from '../components/store/FaqSection';
import StoreFooter from '../components/store/StoreFooter';
import CartDrawer from '../components/store/CartDrawer';
import ScrollReveal from '../components/common/ScrollReveal';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { SEED_BUNDLES } from '../data/seedData';

export default function HomePage() {
  const { approvedProducts, visibleCategories } = useStore();
  const { addItem, addBundle, openCart } = useCart();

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
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <StoreNavbar />

      <main className="flex-1">
        <HeroSection
          onExploreProducts={scrollToProducts}
          onOrderRoutine={handleOrderRoyalRoutine}
        />

        {/* Products Catalog Section */}
        <section id="products" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-2xl mx-auto">
            <Badge tone="gold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>مجموعة بيوفيرا للعناية بالشعر</span>
            </Badge>
            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#2A1F1A]">
              اختاري ما يحتاجه شعركِ
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5C52]">
              5 تركيبات فاخرة متخصصة لعلاج التساقط، الترطيب العميق، التكثيف وإصلاح التقصف بفعالية
              سريعة ومكونات آمنة.
            </p>
          </ScrollReveal>

          <div className="mt-8">
            <CategoryFilter
              categories={visibleCategories}
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
            />
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-[#EAE0D2] bg-white p-12 text-center">
              <p className="text-base font-bold text-[#2A1F1A]">
                لا توجد منتجات معروضة ضمن هذا التصنيف حالياً
              </p>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() => setActiveCategory('all')}
              >
                عرض جميع المنتجات
              </Button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={categoryNameMap.get(product.categoryId)}
                  onAddToCart={(p) => addItem(p, 1, true)}
                  onOpenDetails={(p) => setSelectedProduct(p)}
                />
              ))}
            </div>
          )}
        </section>

        <BundlesSection onAddBundle={addBundle} />
        <BeforeAfterSlider />
        <ReviewsSection />
        <FaqSection />

        {/* Final Conversion Banner */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-5xl mx-auto rounded-[2rem] bg-gradient-to-l from-[#2A1F1A] via-[#372821] to-[#2A1F1A] text-[#FAF7F2] p-8 sm:p-12 text-center border border-[#B9935A]/35 luxury-shadow">
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#D4B483]">
              PIOVERA COSMATICS RITUAL
            </p>
            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold leading-tight">
              جاهزة لتجربة شعر أكثر كثافة ونعومة؟
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#DED1C2] max-w-xl mx-auto">
              اطلبي الآن مع تأكيد سريع عبر InstaPay أو Vodafone Cash وتوصيل آمن لباب البيت في
              جميع محافظات مصر.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button variant="gold" size="lg" onClick={handleOrderRoyalRoutine}>
                <ShoppingBag className="w-4 h-4" />
                <span>اطلبي الروتين الكامل الآن</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => openCart('cart')}
                className="border-[#D4B483]/45 text-[#FAF7F2] hover:bg-white/10"
              >
                <span>مراجعة سلة الطلب</span>
              </Button>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <StoreFooter />

      <ProductDetailsModal
        product={selectedProduct}
        categoryName={selectedProduct ? categoryNameMap.get(selectedProduct.categoryId) : ''}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, qty) => addItem(p, qty, true)}
      />

      <CartDrawer />
    </div>
  );
}
