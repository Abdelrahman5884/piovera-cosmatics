import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  PackageSearch,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  ChevronLeft,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { LUXURY_EASE } from '../../utils/formatters';

const NAV_LINKS = [
  { label: 'المنتجات الخمسة', href: '/#products' },
  { label: 'الباقات والعروض', href: '/#bundles' },
  { label: 'نتائج قبل وبعد', href: '/#results' },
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
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      // Safety net: if user somehow scrolls while mobile menu is open, close it immediately
      setMobileOpen((open) => (open ? false : open));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock background scroll & allow Escape key when mobile menu drawer is open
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
        {/* Announcement Bar — crisp high contrast on mobile & desktop */}
        <div className="bg-[#0F172A] text-[#F8FAFC] text-[11px] sm:text-xs py-2 px-3 text-center border-b border-white/10">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 leading-snug">
            <Sparkles className="w-3.5 h-3.5 text-[#F5D487] shrink-0" />
            <span className="truncate sm:whitespace-normal">
              شحن مجاني فوق{' '}
              <strong className="text-[#F5D487]">
                {settings.freeShippingThreshold.toLocaleString('ar-EG')} ج.م
              </strong>{' '}
              • كود الخصم <strong className="text-[#93C5FD] tracking-wider">PIOVERA10</strong>
            </span>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <nav
          className={`transition-all duration-300 border-b ${
            scrolled
              ? 'bg-[#FAF8F5]/95 backdrop-blur-lg border-[#E2D9CC] shadow-sm'
              : 'bg-[#FAF8F5]/95 border-[#EFE8DE]'
          }`}
        >
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
            {/* Brand Logo */}
            <Link to="/" className="shrink-0 focus:outline-none">
              <span className="sm:hidden">
                <BrandLogo size="sm" />
              </span>
              <span className="hidden sm:inline-flex">
                <BrandLogo size="md" />
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-7">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-bold text-[#1E293B] hover:text-[#1D4E9E] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:right-0 after:h-[2px] after:w-0 after:bg-[#1D4E9E] hover:after:w-full after:transition-all"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <Link
                to="/track"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#1E293B] hover:bg-[#EFE8DE] hover:text-[#1D4E9E] transition-colors"
              >
                <PackageSearch className="w-4 h-4 text-[#1D4E9E]" />
                <span>تتبع طلبك</span>
              </Link>

              <Link
                to="/admin"
                title="لوحة التحكم"
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#475569] hover:bg-[#EFE8DE] hover:text-[#0F172A] transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>الإدارة</span>
              </Link>

              <button
                type="button"
                onClick={() => openCart('cart')}
                className="relative inline-flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl bg-[#0F172A] px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#1E293B] transition-colors shadow-sm"
                aria-label="سلة الطلبات"
              >
                <ShoppingBag className="w-4 h-4 text-[#F5D487]" />
                <span className="hidden sm:inline">سلة الطلب</span>
                <AnimatePresence mode="popLayout">
                  {itemCount > 0 && (
                    <motion.span
                      key={itemCount}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#2563EB] text-white text-[11px] font-extrabold"
                    >
                      {itemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Mobile Hamburger Trigger */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-xl p-2 text-[#0F172A] bg-[#F1EBE2] hover:bg-[#E6DDD0] border border-[#E2D9CC] transition-colors"
                aria-label="فتح القائمة"
                aria-expanded={mobileOpen}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Full-Height Slide-In RTL Drawer with Backdrop (Never gets stuck while scrolling) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-start" role="dialog" aria-modal="true">
            {/* Dark Blur Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-xs"
            />

            {/* Slide-In Right-Edge Panel (RTL start) */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.34, ease: LUXURY_EASE }}
              className="relative z-10 w-[82vw] max-w-xs h-full bg-[#FAF8F5] shadow-2xl border-l border-[#E2D9CC] flex flex-col"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E6DDD0] bg-white">
                <BrandLogo size="sm" animated={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="rounded-xl p-2 text-[#334155] bg-[#F1EBE2] hover:bg-[#E2D9CC] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
                <p className="px-3 pb-1 text-[11px] font-bold text-[#64748B]">أقسام المتجر</p>
                {NAV_LINKS.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + idx * 0.04, duration: 0.3, ease: LUXURY_EASE }}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-[#0F172A] hover:bg-white hover:text-[#1D4E9E] border border-transparent hover:border-[#E2D9CC] transition-all"
                  >
                    <span>{item.label}</span>
                    <ChevronLeft className="w-4 h-4 text-[#94A3B8]" />
                  </motion.a>
                ))}

                <div className="my-4 border-t border-[#E6DDD0]" />

                <p className="px-3 pb-1 text-[11px] font-bold text-[#64748B]">الطلبات والإدارة</p>
                <Link
                  to="/track"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-[#0F172A] bg-white border border-[#E6DDD0] hover:border-[#1D4E9E]/40 transition-colors"
                >
                  <PackageSearch className="w-4 h-4 text-[#1D4E9E]" />
                  <span>تتبع حالة طلبك</span>
                </Link>

                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-[#334155] hover:bg-white transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#64748B]" />
                  <span>لوحة تحكم الإدارة</span>
                </Link>
              </div>

              {/* Drawer Footer CTA */}
              <div className="p-4 border-t border-[#E6DDD0] bg-white">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openCart('cart');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F172A] text-white py-3.5 text-sm font-extrabold shadow-md active:scale-[0.98] transition-transform"
                >
                  <ShoppingBag className="w-4 h-4 text-[#F5D487]" />
                  <span>فتح سلة الطلب ({itemCount})</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
