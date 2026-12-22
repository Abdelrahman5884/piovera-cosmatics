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
  { label: 'آراء العميلات', href: '/#reviews' },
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
      setScrolled(window.scrollY > 18);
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
        {/* Refined Obsidian Micro-Ribbon */}
        <div className="bg-[#0A0A0A] text-[#E6DFD3] text-[11px] py-2 px-4 text-center border-b border-[#B8924A]/25">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 tracking-wide truncate">
            <span>
              شحن مجاني للطلبات فوق{' '}
              <strong className="text-[#DFC07A] font-bold">
                {settings.freeShippingThreshold.toLocaleString('ar-EG')} ج.م
              </strong>
            </span>
            <span className="text-[#B8924A]/60">•</span>
            <span>
              كود الخصم{' '}
              <strong className="text-[#DFC07A] tracking-widest font-bold">PIOVERA10</strong>
            </span>
          </div>
        </div>

        {/* Haute Couture Balanced Luxury Navbar */}
        <nav
          className={`transition-all duration-300 border-b ${
            scrolled
              ? 'bg-[#FAF8F5]/92 backdrop-blur-xl border-[#E5DDD0] shadow-[0_10px_35px_-22px_rgba(18,18,18,0.22)]'
              : 'bg-[#FAF8F5]/98 border-[#ECE5DA]'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[78px] flex items-center justify-between lg:grid lg:grid-cols-12 gap-3">
            {/* Right Zone (Logo + Mobile Menu Trigger) */}
            <div className="flex items-center gap-2.5 lg:col-span-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#121212] bg-white border border-[#E5DDD0] hover:border-[#B8924A] transition-colors"
                aria-label="فتح القائمة"
                aria-expanded={mobileOpen}
              >
                <Menu className="w-4 h-4" />
              </button>

              <Link to="/" className="shrink-0 focus:outline-none">
                <span className="sm:hidden">
                  <BrandLogo size="sm" animated={false} />
                </span>
                <span className="hidden sm:inline-flex">
                  <BrandLogo size="md" animated={false} />
                </span>
              </Link>
            </div>

            {/* Center Zone (Airy Centered Links on Desktop) */}
            <div className="hidden lg:flex lg:col-span-6 items-center justify-center gap-8">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="relative py-1.5 text-[13.5px] font-bold text-[#1E1C1A] hover:text-[#9A7432] transition-colors after:content-[''] after:absolute after:bottom-0 after:right-0 after:h-[1.5px] after:w-0 after:bg-[#B8924A] hover:after:w-full after:transition-all after:duration-300"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Left Zone (Refined Actions) */}
            <div className="flex items-center justify-end gap-2 sm:gap-2.5 lg:col-span-3 shrink-0">
              <Link
                to="/track"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-[#2A2622] hover:text-[#9A7432] hover:bg-white border border-transparent hover:border-[#E5DDD0] transition-all"
              >
                <PackageSearch className="w-4 h-4 text-[#B8924A]" />
                <span>تتبع الطلب</span>
              </Link>

              <Link
                to="/admin"
                title="لوحة الإدارة"
                aria-label="لوحة الإدارة"
                className="hidden md:inline-flex w-9 h-9 rounded-full items-center justify-center text-[#6E675E] hover:text-[#121212] hover:bg-white border border-transparent hover:border-[#E5DDD0] transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => openCart('cart')}
                className="group relative inline-flex items-center gap-2 rounded-full bg-[#111111] hover:bg-[#1E1E1E] px-3.5 sm:px-4.5 py-2 sm:py-2.5 text-xs font-bold text-[#FAF8F5] border border-[#B8924A]/35 shadow-xs transition-all"
                aria-label="حقيبة الطلب"
              >
                <ShoppingBag className="w-4 h-4 text-[#DFC07A]" />
                <span className="hidden sm:inline">الحقيبة</span>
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
            </div>
          </div>
        </nav>
      </header>

      {/* Luxury Mobile Slide-In RTL Drawer */}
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
              className="relative z-10 w-[82vw] max-w-xs h-full bg-[#FAF8F5] shadow-2xl border-l border-[#E5DDD0] flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E5DDD0] bg-[#0D0D0D]">
                <BrandLogo variant="light" size="sm" animated={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#E6DFD3] bg-white/10 hover:bg-white/18"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-[#121212] hover:bg-white hover:text-[#9A7432] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronLeft className="w-4 h-4 text-[#B8924A]/70" />
                  </a>
                ))}

                <div className="my-5 border-t border-[#E5DDD0]" />

                <Link
                  to="/track"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#121212] bg-white border border-[#E5DDD0]"
                >
                  <PackageSearch className="w-4 h-4 text-[#B8924A]" />
                  <span>تتبع الطلبات وتأكيد الاستلام</span>
                </Link>

                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold text-[#6E675E] hover:text-[#121212]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>لوحة الإدارة</span>
                </Link>
              </div>

              <div className="p-4 border-t border-[#E5DDD0] bg-white">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openCart('cart');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] text-white py-3.5 text-sm font-bold border border-[#B8924A]/35"
                >
                  <ShoppingBag className="w-4 h-4 text-[#DFC07A]" />
                  <span>فتح الحقيبة ({itemCount})</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
