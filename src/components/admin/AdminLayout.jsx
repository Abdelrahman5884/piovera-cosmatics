import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Wallet,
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
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { LUXURY_EASE } from '../../utils/formatters';

const SIDEBAR_STORAGE_KEY = 'piovera_admin_sidebar_collapsed';

const NAV_GROUPS = [
  {
    title: 'المالية والعمليات',
    items: [
      {
        id: 'overview',
        label: 'الماليات',
        subtitle: 'الإيرادات، التكاليف، صافي الأرباح والتحكم المالي الكامل',
        icon: Wallet,
      },
      {
        id: 'orders',
        label: 'الطلبات والدفع',
        subtitle: 'مراجعة الإيصالات وتأكيد وشحن الطلبات',
        icon: ShoppingBag,
      },
      {
        id: 'activity',
        label: 'سجل النشاط',
        subtitle: 'متابعة كافة التعديلات والعمليات الحساسة',
        icon: History,
      },
    ],
  },
  {
    title: 'إدارة المتجر',
    items: [
      {
        id: 'products',
        label: 'المنتجات والاعتماد',
        subtitle: 'تعديل الأسعار والتكاليف والمخزون وحالة العرض',
        icon: Package,
      },
      {
        id: 'categories',
        label: 'التصنيفات',
        subtitle: 'تنظيم وترتيب أقسام المتجر',
        icon: FolderTree,
      },
      {
        id: 'shipping',
        label: 'الشحن والكوبونات',
        subtitle: 'أسعار المحافظات وأكواد الخصم',
        icon: Truck,
      },
      {
        id: 'payments',
        label: 'إعدادات الدفع',
        subtitle: 'أرقام InstaPay و Vodafone Cash',
        icon: CreditCard,
      },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const MOBILE_BOTTOM_TABS = [
  { id: 'overview', label: 'الماليات', icon: Wallet },
  { id: 'orders', label: 'الطلبات', icon: ShoppingBag },
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'more', label: 'المزيد', icon: Menu },
];

function getInitials(name = 'Super Admin') {
  const parts = String(name || 'SA').trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
  }
  return String(name || 'SA').slice(0, 2).toUpperCase();
}

function SidebarPanel({
  activeTab,
  onSelectTab,
  pendingOrdersCount,
  onLogout,
  adminUser,
  collapsed = false,
  isMobileDrawer = false,
  onToggleCollapse,
  onCloseMobile,
  onHoverTooltip,
}) {
  const displayName = adminUser?.name || 'Super Admin';
  const displayEmail = adminUser?.email || 'admin@piovera.com';
  const initials = getInitials(displayName);

  const handleTipEnter = (e, label) => {
    if (!collapsed || isMobileDrawer || !onHoverTooltip) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onHoverTooltip({ label, top: rect.top + rect.height / 2 });
  };

  const handleTipLeave = () => {
    if (!collapsed || isMobileDrawer || !onHoverTooltip) return;
    onHoverTooltip(null);
  };

  return (
    <div className="relative flex flex-col h-full bg-gradient-to-b from-white via-[#FBFDFF] to-[#F2F9FD] text-[#0B1622] select-none">
      {/* Sleek Brand Header — Height matches Top Navbar (72px) */}
      <div
        className={`h-[64px] lg:h-[72px] border-b border-[#DCEBF2] flex items-center shrink-0 transition-all duration-300 ${
          collapsed && !isMobileDrawer
            ? 'justify-center px-2'
            : isMobileDrawer
              ? 'justify-between px-4'
              : 'justify-center px-4'
        }`}
      >
        {collapsed && !isMobileDrawer ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            onMouseEnter={(e) => handleTipEnter(e, 'فتح القائمة الجانبية')}
            onMouseLeave={handleTipLeave}
            aria-label="فتح القائمة الجانبية"
            className="w-11 h-11 rounded-2xl bg-[#F4FAFD] hover:bg-[#E6F7FC] border border-[#CBE8F5] p-1.5 flex items-center justify-center transition-all shadow-2xs hover:scale-105"
          >
            <img
              src="/images/piovera-favicon.png"
              alt="Piovera"
              className="w-full h-full object-contain"
            />
          </button>
        ) : (
          <>
            <Link
              to="/"
              onClick={() => isMobileDrawer && onCloseMobile?.()}
              className="flex items-center justify-center focus:outline-none"
            >
              <BrandLogo variant="dark" size="sm" animated={false} />
            </Link>

            {isMobileDrawer && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#475569] bg-[#F4FAFD] hover:bg-[#E6F7FC] hover:text-[#008BB8] border border-[#DCEBF2] transition-colors"
                aria-label="إغلاق القائمة"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Grouped Platform Navigation */}
      <nav
        className={`flex-1 overflow-y-auto no-scrollbar py-4 space-y-5 ${
          collapsed && !isMobileDrawer ? 'px-2.5' : 'px-3.5'
        }`}
      >
        {NAV_GROUPS.map((group, groupIdx) => (
          <div key={group.title} className="space-y-1.5">
            {collapsed && !isMobileDrawer ? (
              groupIdx > 0 && <div className="mx-3 my-2 h-[1px] bg-[#DCEBF2]" />
            ) : (
              <p className="px-3 text-[11px] font-extrabold tracking-wide text-[#64748B]">
                {group.title}
              </p>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const showBadge = item.id === 'orders' && pendingOrdersCount > 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    if (isMobileDrawer) onCloseMobile?.();
                  }}
                  onMouseEnter={(e) => handleTipEnter(e, item.label)}
                  onMouseLeave={handleTipLeave}
                  aria-label={item.label}
                  className={`group relative w-full flex items-center transition-all duration-200 ${
                    collapsed && !isMobileDrawer
                      ? 'justify-center h-11 rounded-2xl'
                      : 'justify-between gap-2.5 rounded-2xl px-3 py-2.5'
                  } ${
                    active
                      ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white shadow-[0_10px_22px_-10px_rgba(0,178,227,0.75)]'
                      : 'text-[#334155] hover:bg-[#EEF7FB] hover:text-[#0B1622]'
                  }`}
                >
                  <span
                    className={`flex items-center min-w-0 ${
                      collapsed && !isMobileDrawer ? 'justify-center' : 'gap-3'
                    }`}
                  >
                    <span
                      className={`relative flex items-center justify-center shrink-0 transition-colors ${
                        collapsed && !isMobileDrawer ? 'w-5 h-5' : 'w-8 h-8 rounded-xl'
                      } ${
                        collapsed && !isMobileDrawer
                          ? ''
                          : active
                            ? 'bg-white/18 text-white'
                            : 'bg-[#F4FAFD] text-[#64748B] group-hover:bg-white group-hover:text-[#00B2E3]'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                      {showBadge && collapsed && !isMobileDrawer && (
                        <span className="absolute -top-2 -left-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0B1622] text-[#38C6F0] border border-white text-[9px] font-extrabold inline-flex items-center justify-center">
                          {pendingOrdersCount}
                        </span>
                      )}
                    </span>

                    {(!collapsed || isMobileDrawer) && (
                      <span className="text-[13.5px] font-bold truncate">{item.label}</span>
                    )}
                  </span>

                  {showBadge && (!collapsed || isMobileDrawer) && (
                    <span
                      className={`min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-white text-[#008BB8]'
                          : 'bg-[#E6F7FC] text-[#007CA3] border border-[#B6E6F6]'
                      }`}
                    >
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Account Card & Quick Store Links */}
      <div
        className={`border-t border-[#DCEBF2] bg-[#F4FAFD]/90 space-y-2 shrink-0 ${
          collapsed && !isMobileDrawer ? 'p-2.5' : 'p-3.5'
        }`}
      >
        {collapsed && !isMobileDrawer ? (
          <div className="flex flex-col items-center gap-2">
            <div
              onMouseEnter={(e) => handleTipEnter(e, `${displayName} (${displayEmail})`)}
              onMouseLeave={handleTipLeave}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00B2E3] to-[#008BB8] text-white font-extrabold text-xs flex items-center justify-center shadow-xs"
            >
              {initials}
            </div>

            <Link
              to="/"
              onMouseEnter={(e) => handleTipEnter(e, 'زيارة المتجر')}
              onMouseLeave={handleTipLeave}
              aria-label="المتجر"
              className="w-10 h-10 rounded-xl bg-white border border-[#DCEBF2] hover:border-[#00B2E3] text-[#008BB8] hover:bg-[#E6F7FC] flex items-center justify-center transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>

            <Link
              to="/track"
              onMouseEnter={(e) => handleTipEnter(e, 'تتبع الطلبات')}
              onMouseLeave={handleTipLeave}
              aria-label="التتبع"
              className="w-10 h-10 rounded-xl bg-white border border-[#DCEBF2] hover:border-[#00B2E3] text-[#008BB8] hover:bg-[#E6F7FC] flex items-center justify-center transition-colors"
            >
              <PackageSearch className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={onLogout}
              onMouseEnter={(e) => handleTipEnter(e, 'تسجيل الخروج')}
              onMouseLeave={handleTipLeave}
              aria-label="تسجيل الخروج"
              className="w-10 h-10 rounded-xl text-[#BE123C] bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] flex items-center justify-center transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-2xl bg-white border border-[#DCEBF2] shadow-2xs">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00B2E3] to-[#008BB8] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#0B1622] truncate">{displayName}</p>
                <p
                  className="text-[10.5px] text-[#64748B] truncate"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                >
                  {displayEmail}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <Link
                to="/"
                onClick={() => isMobileDrawer && onCloseMobile?.()}
                className="flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-[#0B1622] bg-white hover:bg-[#E6F7FC] hover:text-[#007CA3] border border-[#DCEBF2] hover:border-[#9ADDF2] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#00B2E3]" />
                <span>المتجر</span>
              </Link>
              <Link
                to="/track"
                onClick={() => isMobileDrawer && onCloseMobile?.()}
                className="flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-[#0B1622] bg-white hover:bg-[#E6F7FC] hover:text-[#007CA3] border border-[#DCEBF2] hover:border-[#9ADDF2] transition-colors"
              >
                <PackageSearch className="w-3.5 h-3.5 text-[#00B2E3]" />
                <span>التتبع</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#BE123C] bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminLayout({
  activeTab,
  onSelectTab,
  pendingOrdersCount = 0,
  adminUser = null,
  onLogout,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [floatingTip, setFloatingTip] = useState(null);

  const currentTabMeta =
    ALL_NAV_ITEMS.find((i) => i.id === activeTab) || ALL_NAV_ITEMS[0];

  const toggleDesktopCollapse = () => {
    setFloatingTip(null);
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-[#F4FAFD] w-full max-w-[100vw]">
      {/* Top Global Signature Piovera Cyan Accent Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-[3px] z-50 bg-gradient-to-l from-[#00B2E3] via-[#38C6F0] to-[#008BB8]"
      />

      {/* Desktop Viewport-Pinned Fixed Collapsible Sidebar (Always scrolls with viewport!) */}
      <aside
        className={`hidden lg:flex lg:flex-col fixed top-[3px] right-0 bottom-0 z-30 border-l border-[#DCEBF2] bg-white shadow-[0_0_40px_-24px_rgba(0,139,184,0.22)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCollapsed ? 'w-[82px]' : 'w-[266px]'
        }`}
      >
        <SidebarPanel
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          pendingOrdersCount={pendingOrdersCount}
          adminUser={adminUser}
          onLogout={onLogout}
          collapsed={isCollapsed}
          onToggleCollapse={toggleDesktopCollapse}
          onHoverTooltip={setFloatingTip}
        />
      </aside>

      {/* Fixed Floating Tooltip for Collapsed Desktop Rail */}
      {isCollapsed && floatingTip && (
        <div
          style={{ top: floatingTip.top }}
          className="hidden lg:flex fixed right-[94px] -translate-y-1/2 z-50 pointer-events-none items-center rounded-xl bg-[#0B1622] text-white px-3 py-1.5 text-xs font-bold shadow-lg border border-[#00B2E3]/35 whitespace-nowrap"
        >
          {floatingTip.label}
        </div>
      )}

      {/* Mobile Full-Height Slide-In RTL Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-start" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0B1622]/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              className="relative z-10 w-[82vw] max-w-[296px] h-full shadow-2xl border-l border-[#DCEBF2]"
            >
              <SidebarPanel
                activeTab={activeTab}
                onSelectTab={onSelectTab}
                pendingOrdersCount={pendingOrdersCount}
                adminUser={adminUser}
                onLogout={onLogout}
                isMobileDrawer={true}
                onCloseMobile={() => setMobileOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace with Synchronized Right Padding for Fixed Desktop Sidebar */}
      <div
        className={`min-h-screen flex flex-col transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCollapsed ? 'lg:pr-[82px]' : 'lg:pr-[266px]'
        }`}
      >
        {/* Fixed Crisp Platform Top Navbar — Perfectly Aligned with Sidebar Header */}
        <header
          className={`fixed top-[3px] left-0 right-0 z-20 bg-white/95 backdrop-blur-xl border-b border-[#DCEBF2] transition-[right] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCollapsed ? 'lg:right-[82px]' : 'lg:right-[266px]'
          }`}
        >
          <div className="px-3.5 sm:px-6 lg:px-8 h-[64px] lg:h-[72px] flex items-center justify-between gap-2.5 sm:gap-4 max-w-[1600px] mx-auto">
            {/* Right Side: Single Clean Toggle Button + Page Title */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              {/* Mobile Drawer Toggle */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl bg-[#F4FAFD] hover:bg-[#E6F7FC] active:scale-95 border border-[#CBE8F5] text-[#008BB8] flex items-center justify-center shrink-0 transition-all"
                aria-label="فتح القائمة الجانبية"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Desktop Sidebar Open/Close Toggle (Single Clean Control) */}
              <button
                type="button"
                onClick={toggleDesktopCollapse}
                title={isCollapsed ? 'فتح القائمة الجانبية' : 'إغلاق القائمة الجانبية'}
                aria-label={isCollapsed ? 'فتح القائمة الجانبية' : 'إغلاق القائمة الجانبية'}
                className="hidden lg:inline-flex w-10 h-10 rounded-xl bg-[#F4FAFD] hover:bg-[#E6F7FC] border border-[#DCEBF2] hover:border-[#9ADDF2] text-[#008BB8] items-center justify-center shrink-0 transition-all"
              >
                {isCollapsed ? (
                  <PanelRightOpen className="w-[18px] h-[18px]" />
                ) : (
                  <PanelRightClose className="w-[18px] h-[18px]" />
                )}
              </button>

              {/* Mobile Compact Brand Mark + Title */}
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src="/images/piovera-favicon.png"
                  alt="Piovera"
                  className="lg:hidden w-7 h-7 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <h1 className="text-[15px] sm:text-lg lg:text-xl font-extrabold text-[#0B1622] leading-tight truncate">
                    {currentTabMeta.label}
                  </h1>
                  <p className="hidden md:block text-xs text-[#64748B] truncate mt-0.5">
                    {currentTabMeta.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Left Side: Clean Quick Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {pendingOrdersCount > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectTab('orders')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E6F7FC] border border-[#B6E6F6] px-2.5 sm:px-3.5 h-9 sm:h-10 text-xs font-extrabold text-[#007CA3] hover:bg-[#D4F0FA] transition-colors"
                >
                  <Bell className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
                  <span>{pendingOrdersCount}</span>
                  <span className="hidden md:inline">بانتظار المراجعة</span>
                </button>
              )}

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] text-white px-3 sm:px-4 h-9 sm:h-10 text-xs font-bold shadow-[0_8px_18px_-8px_rgba(0,178,227,0.7)] transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>المتجر</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content Area with Exact Top Offset for Fixed Navbar + Safe Mobile Bottom Clearance */}
        <main className="flex-1 min-w-0 pt-[80px] lg:pt-[96px] px-3 sm:px-6 lg:px-8 pb-28 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Platform-Colored Mobile Bottom Navigation Bar */}
      <nav
        aria-label="تنقل لوحة التحكم السريع"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 backdrop-blur-xl border-t border-[#DCEBF2] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgba(0,139,184,0.12)]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isMore = tab.id === 'more';
            const isActive = isMore
              ? mobileOpen || !['overview', 'orders', 'products'].includes(activeTab)
              : activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (isMore) {
                    setMobileOpen(true);
                  } else {
                    onSelectTab(tab.id);
                  }
                }}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 transition-colors ${
                  isActive
                    ? 'text-[#008BB8] bg-[#E6F7FC]'
                    : 'text-[#64748B] hover:text-[#0B1622]'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.id === 'orders' && pendingOrdersCount > 0 && (
                    <span className="absolute -top-1.5 -left-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#00B2E3] text-white text-[10px] font-extrabold flex items-center justify-center">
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
