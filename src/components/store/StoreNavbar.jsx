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
        {/* Whisper-Quiet Luxury Announcement Ribbon */}
        <div className="bg-[#090909] text-[#EAE3D7] text-[11px] py-2 px-4 text-center border-b border-[#B8924A]/25">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 truncate">
            <span>
              شحن مجاني فوق{' '}
              <strong className="text-[#DFC07A] font-bold">
                {settings.freeShippingThreshold.toLocaleString('ar-EG')} ج.م
              </strong>
            </span>
            <span className="text-[#B8924A] text-[10px]">✦</span>
            <span>
              كود الخصم{' '}
              <strong className="text-[#DFC07A] tracking-[0.18em] font-bold">PIOVERA10</strong>
            </span>
          </div>
        </div>

        {/* Sculpted Floating Haute-Couture Navbar Wrapper */}
        <div
          className={`transition-all duration-500 ease-out ${
            scrolled ? 'sm:px-4 lg:px-8 sm:pt-2.5' : 'px-0 pt-0'
          }`}
        >
          <nav
            className={`relative max-w-7xl mx-auto transition-all duration-500 ease-out ${
              scrolled
                ? 'bg-[#FAF8F5]/92 backdrop-blur-2xl sm:rounded-2xl border-b sm:border border-[#DFC07A]/45 shadow-[0_18px_45px_-18px_rgba(12,12,12,0.22)]'
                : 'bg-[#FAF8F5]/95 backdrop-blur-xl border-b border-[#E6DFD3]'
            }`}
          >
            {/* Subtle Gold Shimmer Hairline Along Top/Bottom */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#B8924A]/50 to-transparent"
            />

            <div className="px-4 sm:px-6 lg:px-7 h-16 sm:h-[76px] grid grid-cols-3 lg:grid-cols-12 items-center gap-2">
              {/* RIGHT ZONE: Mobile Menu Button (Mobile) | Official Logo (Desktop) */}
              <div className="flex items-center justify-start lg:col-span-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#121212] bg-white/90 border border-[#E4DCD0] hover:border-[#B8924A] shadow-2xs transition-all active:scale-95"
                  aria-label="فتح القائمة"
                  aria-expanded={mobileOpen}
                >
                  <Menu className="w-4 h-4" />
                </button>

                <Link to="/" className="hidden lg:inline-flex shrink-0 focus:outline-none">
                  <BrandLogo size="md" animated={true} />
                </Link>
              </div>

              {/* CENTER ZONE: Centered Logo (Mobile) | Gliding Boutique Pill Links (Desktop) */}
              <div className="flex items-center justify-center lg:col-span-6">
                {/* Mobile Centered Couture Logo */}
                <Link to="/" className="lg:hidden shrink-0 focus:outline-none">
                  <BrandLogo size="sm" animated={false} />
                </Link>

                {/* Desktop Airy Pill Navigation Track with Framer Motion Gliding Highlight */}
                <div
                  onMouseLeave={() => setHoveredHref(null)}
                  className="hidden lg:inline-flex items-center gap-1 rounded-full bg-white/75 border border-[#E7DFD3] px-2 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
                >
                  {NAV_LINKS.map((item) => {
                    const isHovered = hoveredHref === item.href;
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        onMouseEnter={() => setHoveredHref(item.href)}
                        className={`relative px-4 py-1.5 rounded-full text-[13px] font-bold transition-colors duration-200 ${
                          isHovered ? 'text-[#121212]' : 'text-[#4A4640]'
                        }`}
                      >
                        {isHovered && (
                          <motion.span
                            layoutId="navbarLuxuryPill"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-[#FBF6EC] border border-[#DFC07A]/60 shadow-2xs"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* LEFT ZONE: Refined Luxury Utilities & Obsidian-Gold Bag Capsule */}
              <div className="flex items-center justify-end gap-2 sm:gap-2.5 lg:col-span-3">
                <Link
                  to="/track"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-[#2B2723] hover:text-[#9A7432] transition-colors"
                >
                  <PackageSearch className="w-4 h-4 text-[#B8924A]" />
                  <span>تتبع الطلب</span>
                </Link>

                <span
                  aria-hidden="true"
                  className="hidden md:block w-[1px] h-4 bg-[#DDD4C6]"
                />

                <Link
                  to="/admin"
                  title="لوحة الإدارة"
                  aria-label="لوحة الإدارة"
                  className="hidden md:inline-flex w-9 h-9 rounded-full items-center justify-center text-[#6E675E] hover:text-[#121212] hover:bg-white border border-transparent hover:border-[#E4DCD0] transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                </Link>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => openCart('cart')}
                  className="relative inline-flex items-center gap-2 rounded-full bg-[#0E0E0E] hover:bg-[#1C1A17] px-3 sm:px-4.5 py-2 sm:py-2.5 text-xs font-bold text-[#FAF8F5] ring-1 ring-[#DFC07A]/45 hover:ring-[#DFC07A]/80 shadow-[0_8px_20px_-8px_rgba(14,14,14,0.55)] transition-all"
                  aria-label="حقيبة التسوق"
                >
                  <ShoppingBag className="w-4 h-4 text-[#DFC07A]" />
                  <span className="hidden sm:inline tracking-wide">الحقيبة</span>
                  <AnimatePresence mode="popLayout">
                    {itemCount > 0 && (
                      <motion.span
                        key={itemCount}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-gradient-to-l from-[#C8A252] to-[#A68036] text-white text-[11px] font-extrabold shadow-xs"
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

      {/* Haute-Couture Mobile Slide-In Boutique Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-start" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.34, ease: LUXURY_EASE }}
              className="relative z-10 w-[84vw] max-w-xs h-full bg-[#0C0C0C] text-[#FAF8F5] shadow-2xl border-l border-[#B8924A]/35 flex flex-col"
            >
              {/* Obsidian Brand Header */}
              <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-white/10">
                <BrandLogo variant="light" size="sm" animated={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#DFC07A] bg-white/8 hover:bg-white/15 border border-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Editorial Numbered Boutique Links */}
              <div className="flex-1 overflow-y-auto px-5 py-6 space-y-1">
                {NAV_LINKS.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 + idx * 0.04, duration: 0.3, ease: LUXURY_EASE }}
                    onClick={() => setMobileOpen(false)}
                    className="group flex items-center justify-between py-3.5 border-b border-white/8 text-[#FAF8F5] hover:text-[#DFC07A] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        dir="ltr"
                        className="text-[11px] font-semibold tracking-widest text-[#B8924A]"
                      >
                        {item.num}
                      </span>
                      <span className="text-base font-bold">{item.label}</span>
                    </div>
                    <ArrowUpLeft className="w-4 h-4 text-[#B8924A]/70 group-hover:text-[#DFC07A] transition-colors" />
                  </motion.a>
                ))}

                <div className="pt-5 space-y-2.5">
                  <Link
                    to="/track"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#FAF8F5] bg-white/7 border border-[#B8924A]/30 hover:bg-white/12 transition-colors"
                  >
                    <PackageSearch className="w-4 h-4 text-[#DFC07A]" />
                    <span>تتبع الطلبات وتأكيد الاستلام</span>
                  </Link>

                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-[#A8A095] hover:text-[#DFC07A] transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>لوحة الإدارة</span>
                  </Link>
                </div>
              </div>

              {/* Golden Boutique CTA Footer */}
              <div className="p-5 border-t border-white/10 bg-[#121212]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openCart('cart');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#C8A252] to-[#A68036] text-white py-3.5 text-sm font-extrabold shadow-lg active:scale-[0.98] transition-transform"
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
