import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  PackageSearch,
  ShieldCheck,
  Menu,
  X,
  ArrowUpLeft,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { LUXURY_EASE } from '../../utils/formatters';

const NAV_LINKS = [
  { num: '01', label: 'المنتجات', href: '/#products' },
  { num: '02', label: 'الباقات', href: '/#bundles' },
  { num: '03', label: 'النتائج', href: '/#results' },
  { num: '04', label: 'الآراء', href: '/#reviews' },
  { num: '05', label: 'الأسئلة', href: '/#faq' },
];

export default function StoreNavbar() {
  const { itemCount, openCart } = useCart();
  const { settings } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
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
        {/* Crisp Piovera Cyan-Wave Announcement Ribbon */}
        <div className="bg-[#0B1622] text-[#E6F4FA] text-[10px] sm:text-[11px] py-1.5 sm:py-2 px-3 sm:px-4 text-center border-b border-[#00B2E3]/30">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 sm:gap-2.5 truncate">
            <span>
              شحن مجاني فوق{' '}
              <strong className="text-[#38C6F0] font-bold">
                {settings.freeShippingThreshold.toLocaleString('ar-EG')} ج.م
              </strong>
            </span>
            <span className="text-[#00B2E3] text-[10px]">✦</span>
            <span>
              كود الخصم{' '}
              <strong className="text-[#38C6F0] tracking-[0.18em] font-bold">PIOVERA10</strong>
            </span>
          </div>
        </div>

        {/* Pure White Glass Navbar Matching the Bottle Identity */}
        <div
          className={`transition-all duration-500 ease-out ${
            scrolled
              ? 'sm:px-4 lg:px-8 sm:pt-2.5 bg-transparent'
              : 'px-0 pt-0 bg-white/95 backdrop-blur-xl border-b border-[#DCEBF2]'
          }`}
        >
          <nav
            className={`relative max-w-7xl mx-auto transition-all duration-500 ease-out ${
              scrolled
                ? 'bg-white/95 backdrop-blur-2xl sm:rounded-2xl border-b sm:border border-[#00B2E3]/35 shadow-[0_18px_45px_-18px_rgba(0,145,194,0.20)]'
                : 'bg-transparent'
            }`}
          >
            {/* Signature Cyan Shimmer Hairline Along Bottom */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#00B2E3]/55 to-transparent"
            />

            <div className="px-3 sm:px-6 lg:px-7 h-[56px] sm:h-[82px] grid grid-cols-[44px_1fr_auto] lg:grid-cols-12 items-center gap-2">
              {/* RIGHT ZONE: Mobile Menu Button (Mobile) | Large Prominent Official Logo (Desktop) */}
              <div className="flex items-center justify-start lg:col-span-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#111111] bg-white border border-[#D4E6F0] hover:border-[#00B2E3] shadow-2xs transition-all active:scale-95"
                  aria-label="فتح القائمة"
                  aria-expanded={mobileOpen}
                >
                  <Menu className="w-4 h-4" />
                </button>

                <Link to="/" className="hidden lg:inline-flex shrink-0 focus:outline-none py-1">
                  <BrandLogo size="md" animated={true} />
                </Link>
              </div>

              {/* CENTER ZONE: Large Centered Logo (Mobile) | Clean Aqua Pill Links (Desktop) */}
              <div className="flex items-center justify-center lg:col-span-6">
                <Link to="/" className="lg:hidden shrink-0 focus:outline-none py-1">
                  <BrandLogo size="sm" animated={false} />
                </Link>

                <div
                  onMouseLeave={() => setHoveredHref(null)}
                  className="hidden lg:inline-flex items-center gap-1 rounded-full bg-[#F6FAFD] border border-[#DCEBF2] px-2 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                >
                  {NAV_LINKS.map((item) => {
                    const isHovered = hoveredHref === item.href;
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        onMouseEnter={() => setHoveredHref(item.href)}
                        className={`relative px-4 py-1.5 rounded-full text-[13px] font-bold transition-colors duration-200 ${
                          isHovered ? 'text-[#007CA3]' : 'text-[#334155]'
                        }`}
                      >
                        {isHovered && (
                          <motion.span
                            layoutId="navbarLuxuryPill"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-white border border-[#00B2E3]/45 shadow-2xs"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* LEFT ZONE: Utilities & Crisp Obsidian-Cyan Bag Capsule */}
              <div className="flex items-center justify-end gap-2 sm:gap-2.5 lg:col-span-3">
                <Link
                  to="/track"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-[#1E293B] hover:text-[#008BB8] transition-colors"
                >
                  <PackageSearch className="w-4 h-4 text-[#00B2E3]" />
                  <span>تتبع الطلب</span>
                </Link>

                <span aria-hidden="true" className="hidden md:block w-[1px] h-4 bg-[#D4E6F0]" />

                <Link
                  to="/admin"
                  title="لوحة الإدارة"
                  aria-label="لوحة الإدارة"
                  className="hidden md:inline-flex w-9 h-9 rounded-full items-center justify-center text-[#64748B] hover:text-[#111111] hover:bg-[#F0F8FC] border border-transparent hover:border-[#D4E6F0] transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                </Link>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => openCart('cart')}
                  className="relative inline-flex items-center gap-2 rounded-full bg-[#111111] hover:bg-[#0B1622] px-3 sm:px-4.5 py-2 sm:py-2.5 text-xs font-bold text-white ring-1 ring-[#00B2E3]/50 hover:ring-[#00B2E3] shadow-[0_8px_20px_-8px_rgba(11,22,34,0.45)] transition-all"
                  aria-label="حقيبة التسوق"
                >
                  <ShoppingBag className="w-4 h-4 text-[#38C6F0]" />
                  <span className="hidden sm:inline tracking-wide">الحقيبة</span>
                  <AnimatePresence mode="popLayout">
                    {itemCount > 0 && (
                      <motion.span
                        key={itemCount}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#00B2E3] text-white text-[11px] font-extrabold shadow-xs"
                      >
                        {itemCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Slide-In Boutique Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-start" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0B1622]/60 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.34, ease: LUXURY_EASE }}
              className="relative z-10 w-[84vw] max-w-xs h-full bg-[#0B1622] text-white shadow-2xl border-l border-[#00B2E3]/35 flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-white/10">
                <BrandLogo variant="light" size="md" animated={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#38C6F0] bg-white/8 hover:bg-white/15 border border-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6 space-y-1">
                {NAV_LINKS.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 + idx * 0.04, duration: 0.3, ease: LUXURY_EASE }}
                    onClick={() => setMobileOpen(false)}
                    className="group flex items-center justify-between py-3.5 border-b border-white/8 text-white hover:text-[#38C6F0] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span dir="ltr" className="text-[11px] font-semibold tracking-widest text-[#00B2E3]">
                        {item.num}
                      </span>
                      <span className="text-base font-bold">{item.label}</span>
                    </div>
                    <ArrowUpLeft className="w-4 h-4 text-[#00B2E3]/70 group-hover:text-[#38C6F0] transition-colors" />
                  </motion.a>
                ))}

                <div className="pt-5 space-y-2.5">
                  <Link
                    to="/track"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-white bg-white/7 border border-[#00B2E3]/30 hover:bg-white/12 transition-colors"
                  >
                    <PackageSearch className="w-4 h-4 text-[#38C6F0]" />
                    <span>تتبع الطلبات وتأكيد الاستلام</span>
                  </Link>

                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-[#94A3B8] hover:text-[#38C6F0] transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>لوحة الإدارة</span>
                  </Link>
                </div>
              </div>

              <div className="p-5 border-t border-white/10 bg-[#081019]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openCart('cart');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white py-3.5 text-sm font-extrabold shadow-lg active:scale-[0.98] transition-transform"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>فتح حقيبة الطلب ({itemCount})</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
