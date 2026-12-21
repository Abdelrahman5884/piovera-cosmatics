import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  PackageSearch,
  ShieldCheck,
  Menu,
  X,
  ChevronLeft,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { LUXURY_EASE } from '../../utils/formatters';

const NAV_LINKS = [
  { label: 'المنتجات', href: '/#products' },
  { label: 'الباقات', href: '/#bundles' },
  { label: 'النتائج', href: '/#results' },
  { label: 'الآراء', href: '/#reviews' },
  { label: 'الأسئلة', href: '/#faq' },
];

export default function StoreNavbar() {
  const { itemCount, openCart } = useCart();
  const { settings } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      setMobileOpen((open) => (open ? false : open));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <>
      <header className="sticky top-0 z-40">
        <div className="bg-[#0D0D0D] text-[#FAF8F5] text-[11px] sm:text-xs py-2 px-3 text-center border-b border-[#B8924A]/25">
          <div className="max-w-7xl mx-auto truncate">
            شحن مجاني فوق{' '}
            <strong className="text-[#DFC07A]">
              {settings.freeShippingThreshold.toLocaleString('ar-EG')} ج.م
            </strong>{' '}
            • كود الخصم <strong className="text-[#DFC07A] tracking-wider">PIOVERA10</strong>
          </div>
        </div>

        <nav
          className={`transition-all duration-300 border-b ${
            scrolled
              ? 'bg-[#FAF8F5]/95 backdrop-blur-lg border-[#E4DCD0] shadow-xs'
              : 'bg-[#FAF8F5] border-[#EAE3D8]'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2">
            <Link to="/" className="shrink-0 focus:outline-none">
              <span className="sm:hidden">
                <BrandLogo size="sm" animated={false} />
              </span>
              <span className="hidden sm:inline-flex">
                <BrandLogo size="md" animated={false} />
              </span>
            </Link>

            <div className="hidden lg:flex items-center gap-7">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-bold text-[#121212] hover:text-[#9A7432] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/track"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#121212] hover:bg-white hover:text-[#9A7432] transition-colors"
              >
                <PackageSearch className="w-4 h-4 text-[#B8924A]" />
                <span>تتبع طلبك</span>
              </Link>

              <Link
                to="/admin"
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#4A4640] hover:bg-white hover:text-[#121212] transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>الإدارة</span>
              </Link>

              <button
                type="button"
                onClick={() => openCart('cart')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#121212] px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#262626] transition-colors"
                aria-label="سلة الطلبات"
              >
                <ShoppingBag className="w-4 h-4 text-[#DFC07A]" />
                <span className="hidden sm:inline">السلة</span>
                <AnimatePresence mode="popLayout">
                  {itemCount > 0 && (
                    <motion.span
                      key={itemCount}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#B8924A] text-white text-[11px] font-extrabold"
                    >
                      {itemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-xl p-2 text-[#121212] bg-white border border-[#E4DCD0] hover:bg-[#F5F1EA]"
                aria-label="فتح القائمة"
                aria-expanded={mobileOpen}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-start" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.32, ease: LUXURY_EASE }}
              className="relative z-10 w-[80vw] max-w-xs h-full bg-[#FAF8F5] shadow-2xl border-l border-[#E4DCD0] flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E4DCD0] bg-white">
                <BrandLogo size="sm" animated={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="rounded-xl p-2 text-[#121212] bg-[#F5F1EA]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-[#121212] hover:bg-white hover:text-[#9A7432] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronLeft className="w-4 h-4 text-[#9E9589]" />
                  </a>
                ))}

                <div className="my-4 border-t border-[#E4DCD0]" />

                <Link
                  to="/track"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#121212] bg-white border border-[#E4DCD0]"
                >
                  <PackageSearch className="w-4 h-4 text-[#B8924A]" />
                  <span>تتبع الطلبات وتأكيد الاستلام</span>
                </Link>

                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#4A4640] hover:bg-white"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>لوحة الإدارة</span>
                </Link>
              </div>

              <div className="p-4 border-t border-[#E4DCD0] bg-white">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openCart('cart');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#121212] text-white py-3 text-sm font-bold"
                >
                  <ShoppingBag className="w-4 h-4 text-[#DFC07A]" />
                  <span>السلة ({itemCount})</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
