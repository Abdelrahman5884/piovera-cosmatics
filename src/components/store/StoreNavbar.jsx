import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, PackageSearch, ShieldCheck, Menu, X, Sparkles } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { LUXURY_EASE } from '../../utils/formatters';

const NAV_LINKS = [
  { label: 'المجموعة', href: '/#products' },
  { label: 'الباقات والعروض', href: '/#bundles' },
  { label: 'نتائج حقيقية', href: '/#results' },
  { label: 'آراء العميلات', href: '/#reviews' },
  { label: 'الأسئلة الشائعة', href: '/#faq' },
];

export default function StoreNavbar() {
  const { itemCount, openCart } = useCart();
  const { settings } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header className="sticky top-0 z-40">
      {/* Luxury announcement bar */}
      <div className="bg-[#2A1F1A] text-[#FAF7F2] text-[11px] sm:text-xs py-2 px-4 text-center">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <Sparkles className="w-3.5 h-3.5 text-[#D4B483] shrink-0" />
          <span>
            شحن مجاني للطلبات فوق{' '}
            <strong className="text-[#E6C896]">
              {settings.freeShippingThreshold.toLocaleString('ar-EG')} ج.م
            </strong>{' '}
            • استخدمي كود <strong className="text-[#E6C896] tracking-wider">PIOVERA10</strong> لخصم 10% فوري
          </span>
        </div>
      </div>

      {/* Main Nav */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'glass-ivory border-[#E4D8C7]/90 shadow-sm'
            : 'bg-[#FAF7F2]/90 border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="shrink-0 focus:outline-none">
            <BrandLogo size="md" />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#4A3931] hover:text-[#93703D] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:right-0 after:h-[1.5px] after:w-0 after:bg-[#B9935A] hover:after:w-full after:transition-all"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/track"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-[#4A3931] hover:bg-[#F4EFE6] hover:text-[#2A1F1A] transition-colors"
            >
              <PackageSearch className="w-4 h-4 text-[#93703D]" />
              <span>تتبع طلبك</span>
            </Link>

            <Link
              to="/admin"
              title="لوحة التحكم"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#7C6A5F] hover:bg-[#F4EFE6] hover:text-[#2A1F1A] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>الإدارة</span>
            </Link>

            <button
              type="button"
              onClick={() => openCart('cart')}
              className="relative inline-flex items-center gap-2 rounded-2xl bg-[#2A1F1A] px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#3F2F27] transition-colors shadow-sm"
              aria-label="سلة الطلبات"
            >
              <ShoppingBag className="w-4 h-4 text-[#D4B483]" />
              <span className="hidden xs:inline">سلة الطلب</span>
              <AnimatePresence mode="popLayout">
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#B9935A] text-[#FAF7F2] text-[11px] font-bold"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-xl p-2.5 text-[#2A1F1A] hover:bg-[#F4EFE6] transition-colors"
              aria-label="القائمة"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: LUXURY_EASE }}
              className="lg:hidden overflow-hidden border-t border-[#EAE0D2] bg-[#FAF7F2]"
            >
              <div className="px-5 py-4 flex flex-col gap-2">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#2A1F1A] hover:bg-[#F4EFE6] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="my-1.5 border-t border-[#EAE0D2]" />
                <Link
                  to="/track"
                  className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#4A3931] hover:bg-[#F4EFE6]"
                >
                  <PackageSearch className="w-4 h-4 text-[#93703D]" />
                  <span>تتبع حالة طلبك</span>
                </Link>
                <Link
                  to="/admin"
                  className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#7C6A5F] hover:bg-[#F4EFE6]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>لوحة تحكم الإدارة</span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
