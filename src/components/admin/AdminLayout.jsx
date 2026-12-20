import { useState } from 'react';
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
  { id: 'overview', label: 'نظرة عامة والإحصائيات', icon: LayoutDashboard },
  { id: 'orders', label: 'الطلبات ومراجعة الدفع', icon: ShoppingBag },
  { id: 'products', label: 'إدارة المنتجات والاعتماد', icon: Package },
  { id: 'categories', label: 'التصنيفات', icon: FolderTree },
  { id: 'shipping', label: 'الشحن وأكواد الخصم', icon: Truck },
  { id: 'payments', label: 'إعدادات الدفع', icon: CreditCard },
  { id: 'activity', label: 'سجل النشاط (Audit Log)', icon: History },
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

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#231915] text-[#FAF7F2]">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <BrandLogo variant="light" size="sm" />
          <p className="mt-2 text-[11px] font-semibold text-[#D4B483]">
            لوحة تحكم Super Admin
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[#D8C7B6] hover:bg-white/10"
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
              className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all ${
                active
                  ? 'bg-[#B9935A] text-[#FAF7F2] shadow-sm'
                  : 'text-[#D6C7B9] hover:bg-white/8 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.id === 'orders' && pendingOrdersCount > 0 && (
                <span
                  className={`min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center ${
                    active ? 'bg-[#231915] text-[#E6C896]' : 'bg-[#B9935A] text-[#FAF7F2]'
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
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#D6C7B9] hover:bg-white/8 hover:text-white transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-[#D4B483]" />
          <span>معاينة المتجر العام</span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#F4B8B8] hover:bg-[#A63A3A]/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F1EA] flex">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen border-l border-[#3A2B24]">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-in Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#231915]/60 backdrop-blur-xs"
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

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 glass-ivory border-b border-[#E5DACB] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-[#2A1F1A] hover:bg-[#EAE0D2]"
              aria-label="فتح قائمة الإدارة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#2A1F1A]">
                {currentTabMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/track"
              className="hidden sm:inline-flex text-xs font-semibold text-[#7C6A5F] hover:text-[#2A1F1A] px-3 py-1.5 rounded-xl hover:bg-[#EAE0D2]/60"
            >
              صفحة التتبع
            </Link>
            <div className="flex items-center gap-2 rounded-full bg-[#2A1F1A] text-[#FAF7F2] px-3 py-1.5 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#68B668]" />
              <span>Super Admin</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
