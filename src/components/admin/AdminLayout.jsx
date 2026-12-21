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
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { LUXURY_EASE } from '../../utils/formatters';

const NAV_ITEMS = [
  { id: 'overview', label: 'نظرة عامة والإحصائيات', shortLabel: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'orders', label: 'الطلبات ومراجعة الدفع', shortLabel: 'الطلبات', icon: ShoppingBag },
  { id: 'products', label: 'إدارة المنتجات والاعتماد', shortLabel: 'المنتجات', icon: Package },
  { id: 'categories', label: 'التصنيفات', shortLabel: 'التصنيفات', icon: FolderTree },
  { id: 'shipping', label: 'الشحن وأكواد الخصم', shortLabel: 'الشحن والخصم', icon: Truck },
  { id: 'payments', label: 'إعدادات الدفع', shortLabel: 'الدفع', icon: CreditCard },
  { id: 'activity', label: 'سجل النشاط', shortLabel: 'السجل', icon: History },
];

export default function AdminLayout({
  activeTab,
  onSelectTab,
  pendingOrdersCount = 0,
  onLogout,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentTabMeta = NAV_ITEMS.find((i) => i.id === activeTab) || NAV_ITEMS[0];

  // Lock background scroll & support Escape when mobile drawer is open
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
    <div className="flex flex-col h-full bg-[#0F172A] text-white">
      <div className="p-5 border-b border-white/10 flex items-center justify-between gap-2">
        <div>
          <BrandLogo variant="light" size="sm" animated={false} />
          <p className="mt-2 text-[11px] font-bold text-[#93C5FD]">
            لوحة تحكم Super Admin
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-xl p-2 text-[#CBD5E1] bg-white/10 hover:bg-white/20"
          aria-label="إغلاق القائمة"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3.5 space-y-1">
        {NAV_ITEMS.map((item) => {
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
              className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-sm font-bold transition-all ${
                active
                  ? 'bg-[#1D4E9E] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.id === 'orders' && pendingOrdersCount > 0 && (
                <span
                  className={`min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center ${
                    active ? 'bg-white text-[#0F172A]' : 'bg-[#C59B57] text-white'
                  }`}
                >
                  {pendingOrdersCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-white/10 space-y-1.5">
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#E2E8F0] hover:bg-white/10 transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-[#F5D487]" />
          <span>معاينة المتجر العام</span>
        </Link>
        <Link
          to="/track"
          onClick={() => setSidebarOpen(false)}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#CBD5E1] hover:bg-white/10 transition-colors"
        >
          <ShoppingBag className="w-4 h-4 text-[#93C5FD]" />
          <span>صفحة تتبع الطلبات</span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#FCA5A5] hover:bg-[#B91C1C]/25 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex w-full max-w-[100vw] overflow-x-clip">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen border-l border-[#1E293B]">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-in RTL Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-start" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#0F172A]/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              className="relative z-10 w-72 max-w-[82vw] h-full shadow-2xl"
            >
              <SidebarContent />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2D9CC]">
          {/* Top Bar */}
          <div className="px-3.5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-xl p-2 text-[#0F172A] bg-[#F3EFE8] hover:bg-[#E6DDD0] border border-[#E2D9CC] shrink-0"
                aria-label="فتح قائمة الإدارة"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-sm sm:text-lg font-extrabold text-[#0F172A] truncate">
                {currentTabMeta.label}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4E9E] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1.5 rounded-xl hover:bg-[#DBEAFE]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">المتجر</span>
              </Link>
              <div className="hidden sm:flex items-center gap-2 rounded-full bg-[#0F172A] text-white px-3 py-1.5 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                <span>Super Admin</span>
              </div>
            </div>
          </div>

          {/* Mobile One-Tap Horizontal Quick Tab Bar */}
          <div className="lg:hidden border-t border-[#EFE8DE] px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-[#FAF8F5]">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'bg-white text-[#334155] border border-[#E2D9CC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.shortLabel}</span>
                  {item.id === 'orders' && pendingOrdersCount > 0 && (
                    <span className="min-w-[18px] h-4 px-1 rounded-full bg-[#C59B57] text-white text-[10px] font-extrabold inline-flex items-center justify-center">
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
