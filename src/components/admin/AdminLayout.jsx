import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FolderTree,
  Truck,
  CreditCard,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
  PackageSearch,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import pioveraGoldEmblem from '../../assets/piovera-gold-emblem.jpg';
import { LUXURY_EASE } from '../../utils/formatters';

const NAV_GROUPS = [
  {
    title: 'العمليات والمتابعة',
    items: [
      { id: 'overview', label: 'نظرة عامة', subtitle: 'ملخص المبيعات والإيرادات والطلبات', icon: LayoutDashboard },
      { id: 'orders', label: 'الطلبات والدفع', subtitle: 'مراجعة الإيصالات وتأكيد وشحن الطلبات', icon: ShoppingBag },
      { id: 'activity', label: 'سجل النشاط', subtitle: 'متابعة كافة التعديلات والعمليات الحساسة', icon: History },
    ],
  },
  {
    title: 'إدارة المتجر',
    items: [
      { id: 'products', label: 'المنتجات والاعتماد', subtitle: 'تعديل الأسعار والمخزون وحالة العرض', icon: Package },
      { id: 'categories', label: 'التصنيفات', subtitle: 'تنظيم وترتيب أقسام المتجر', icon: FolderTree },
      { id: 'shipping', label: 'الشحن والكوبونات', subtitle: 'أسعار المحافظات وأكواد الخصم', icon: Truck },
      { id: 'payments', label: 'إعدادات الدفع', subtitle: 'أرقام InstaPay و Vodafone Cash', icon: CreditCard },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const MOBILE_BOTTOM_TABS = [
  { id: 'overview', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'orders', label: 'الطلبات', icon: ShoppingBag },
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'more', label: 'المزيد', icon: Menu },
];

export default function AdminLayout({
  activeTab,
  onSelectTab,
  pendingOrdersCount = 0,
  onLogout,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentTabMeta =
    ALL_NAV_ITEMS.find((i) => i.id === activeTab) || ALL_NAV_ITEMS[0];

  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sidebarOpen]);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0E0E0E] text-[#FAF8F5]">
      {/* Luxury Logo Header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="space-y-2.5">
          <BrandLogo variant="light" size="md" animated={false} />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#B8924A]/15 border border-[#B8924A]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#DFC07A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#DFC07A]" />
            <span>لوحة الإدارة التنفيذية</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-xl p-2 text-[#D5CEC3] bg-white/8 hover:bg-white/15 border border-white/10"
          aria-label="إغلاق القائمة"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Grouped Luxury Navigation */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1.5">
            <p className="px-3 text-[11px] font-bold tracking-wide text-[#8C8479]">
              {group.title}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`relative w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-sm font-bold transition-all ${
                    active
                      ? 'bg-[#B8924A]/16 text-[#DFC07A] border border-[#B8924A]/35 shadow-xs'
                      : 'text-[#CFC8BD] hover:bg-white/6 hover:text-white border border-transparent'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 top-2.5 bottom-2.5 w-[3px] rounded-l-full bg-[#DFC07A]"
                    />
                  )}
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#DFC07A]' : 'text-[#9A9185]'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'orders' && pendingOrdersCount > 0 && (
                    <span className="min-w-[22px] h-5 px-1.5 rounded-full bg-[#B8924A] text-white text-[11px] font-extrabold inline-flex items-center justify-center shrink-0">
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Executive Account & Quick Links */}
      <div className="p-3.5 border-t border-white/10 bg-[#141414] space-y-2">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/5 border border-white/8">
          <div className="w-8 h-8 rounded-lg bg-[#B8924A]/20 border border-[#B8924A]/40 text-[#DFC07A] font-extrabold text-xs flex items-center justify-center shrink-0">
            SA
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-white truncate">Super Admin</p>
            <p className="text-[10px] text-[#9A9185] truncate" dir="ltr" style={{ textAlign: 'right' }}>
              admin@piovera.com
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-[#E6E0D6] bg-white/6 hover:bg-white/12 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#DFC07A]" />
            <span>المتجر</span>
          </Link>
          <Link
            to="/track"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-[#E6E0D6] bg-white/6 hover:bg-white/12 transition-colors"
          >
            <PackageSearch className="w-3.5 h-3.5 text-[#DFC07A]" />
            <span>التتبع</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-[#FCA5A5] bg-[#B91C1C]/12 hover:bg-[#B91C1C]/25 border border-[#B91C1C]/25 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F4EE] flex w-full max-w-[100vw] overflow-x-clip">
      {/* Desktop Persistent Obsidian Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-0 h-screen border-l border-[#23201B]">
        <SidebarContent />
      </aside>

      {/* Mobile Full-Height Slide-In RTL Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-start" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              className="relative z-10 w-[82vw] max-w-[300px] h-full shadow-2xl"
            >
              <SidebarContent />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Executive Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Refined Executive Top Navbar */}
        <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6DFD3]">
          <div className="px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
            {/* Right Side: Mobile Emblem + Page Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl overflow-hidden bg-[#0D0D0D] ring-1 ring-[#B8924A]/50 shrink-0 shadow-xs"
                aria-label="فتح قائمة الإدارة"
              >
                <img
                  src={pioveraGoldEmblem}
                  alt="PIOVERA"
                  className="w-full h-full object-cover scale-110"
                />
              </button>

              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-extrabold text-[#121212] truncate">
                  {currentTabMeta.label}
                </h1>
                <p className="hidden sm:block text-xs text-[#6E675E] truncate">
                  {currentTabMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Left Side: Quick Executive Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {pendingOrdersCount > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectTab('orders')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBF6EC] border border-[#E7D5AE] px-2.5 sm:px-3.5 py-2 text-xs font-extrabold text-[#9A7432] hover:bg-[#F5EBD6] transition-colors"
                >
                  <Bell className="w-3.5 h-3.5 text-[#B8924A]" />
                  <span>{pendingOrdersCount}</span>
                  <span className="hidden sm:inline">بانتظار المراجعة</span>
                </button>
              )}

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#121212] text-white px-3 sm:px-4 py-2 text-xs font-bold hover:bg-[#262626] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#DFC07A]" />
                <span>المتجر</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content with Generous Mobile Bottom Clearance */}
        <main className="flex-1 px-4 py-5 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Native-Style Mobile Bottom Navigation Bar (lg:hidden) */}
      <nav
        aria-label="تنقل لوحة التحكم السريع"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0E0E0E]/96 backdrop-blur-lg border-t border-[#B8924A]/30 px-2 py-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.22)]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isMore = tab.id === 'more';
            const isActive = isMore
              ? sidebarOpen || !['overview', 'orders', 'products'].includes(activeTab)
              : activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (isMore) {
                    setSidebarOpen(true);
                  } else {
                    onSelectTab(tab.id);
                  }
                }}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 transition-colors ${
                  isActive ? 'text-[#DFC07A] bg-white/8' : 'text-[#A8A095]'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.id === 'orders' && pendingOrdersCount > 0 && (
                    <span className="absolute -top-1.5 -left-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#B8924A] text-white text-[10px] font-extrabold flex items-center justify-center">
                      {pendingOrdersCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
