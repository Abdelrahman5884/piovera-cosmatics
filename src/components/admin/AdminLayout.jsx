import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Wallet,
  ShoppingBag,
  Bell,
  BellRing,
  Package,
  Layers,
  FolderTree,
  Truck,
  MessageSquareHeart,
  Settings,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
  PanelRightClose,
  PanelRightOpen,
  Sun,
  Moon,
  Smartphone,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import NotificationsMenu from './NotificationsMenu';
import { useStore } from '../../context/StoreContext';
import { isIosDevice, isStandalonePwa } from '../../services/notificationService';
import { playOrderAlertSound, unlockAlertAudio } from '../../utils/notificationSound';
import { IS_ADMIN_ONLY, STOREFRONT_URL } from '../../utils/appMode';
import { LUXURY_EASE } from '../../utils/formatters';

const SIDEBAR_STORAGE_KEY = 'piovera_admin_sidebar_collapsed';
const THEME_STORAGE_KEY = 'piovera_admin_theme';

const NAV_GROUPS = [
  {
    title: 'العمليات',
    items: [
      { id: 'overview', label: 'الماليات', subtitle: 'الأرباح والتكاليف', icon: Wallet },
      { id: 'orders', label: 'الطلبات', subtitle: 'مراجعة ومتابعة الطلبات', icon: ShoppingBag },
      { id: 'notifications', label: 'الإشعارات', subtitle: 'تنبيهات الطلبات والهاتف', icon: Bell },
      { id: 'activity', label: 'النشاط', subtitle: 'آخر العمليات', icon: History },
    ],
  },
  {
    title: 'المتجر',
    items: [
      { id: 'products', label: 'المنتجات', subtitle: 'الأسعار والمخزون', icon: Package },
      { id: 'bundles', label: 'الباقات والعروض', subtitle: 'تشكيل وإدارة العروض الخاصة', icon: Layers },
      { id: 'categories', label: 'التصنيفات', subtitle: 'أقسام المتجر', icon: FolderTree },
      { id: 'reviews', label: 'آراء العميلات', subtitle: 'إدارة وحذف التعليقات', icon: MessageSquareHeart },
      { id: 'shipping', label: 'الشحن والخصم', subtitle: 'المحافظات والكوبونات', icon: Truck },
      { id: 'settings', label: 'الإعدادات', subtitle: 'الدفع والحساب والأمان', icon: Settings },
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
  unreadNotificationsCount = 0,
  onLogout,
  adminUser,
  isDark = false,
  collapsed = false,
  isMobileDrawer = false,
  onToggleCollapse,
  onCloseMobile,
  onHoverTooltip,
}) {
  const displayName = adminUser?.name || 'Super Admin';
  const displayEmail = adminUser?.email || 'superadmin@piovera.me';
  const initials = getInitials(displayName);
  const storeHref = STOREFRONT_URL;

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
    <div className="relative flex flex-col h-full bg-gradient-to-b from-white via-[#FBFDFF] to-[#F2F9FD] dark:from-[#0B1622] dark:via-[#0C1A29] dark:to-[#08131F] text-[#0B1622] dark:text-[#EAF5FC] select-none transition-colors duration-200">
      {/* Sleek Brand Header — Height matches Top Navbar (72px) */}
      <div
        className={`h-[64px] lg:h-[72px] border-b border-[#DCEBF2] dark:border-[#1B334B] flex items-center shrink-0 transition-all duration-300 ${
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
            onMouseEnter={(e) => handleTipEnter(e, 'فتح القائمة')}
            onMouseLeave={handleTipLeave}
            aria-label="فتح القائمة الجانبية"
            className="flex items-center justify-center w-full px-1.5 py-1 focus:outline-none transition-transform hover:scale-105"
          >
            <BrandLogo variant={isDark ? 'light' : 'dark'} size="xs" animated={false} />
          </button>
        ) : (
          <>
            {IS_ADMIN_ONLY ? (
              <a
                href={storeHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => isMobileDrawer && onCloseMobile?.()}
                className="flex items-center justify-center focus:outline-none"
              >
                <BrandLogo variant={isDark ? 'light' : 'dark'} size="sm" animated={false} />
              </a>
            ) : (
              <Link
                to="/"
                onClick={() => isMobileDrawer && onCloseMobile?.()}
                className="flex items-center justify-center focus:outline-none"
              >
                <BrandLogo variant={isDark ? 'light' : 'dark'} size="sm" animated={false} />
              </Link>
            )}

            {isMobileDrawer && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#475569] dark:text-[#9BB5CA] bg-[#F4FAFD] dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1A334B] hover:text-[#008BB8] dark:hover:text-[#38C6F0] border border-[#DCEBF2] dark:border-[#1F3952] transition-colors"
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
              groupIdx > 0 && <div className="mx-3 my-2 h-[1px] bg-[#DCEBF2] dark:bg-[#1B334B]" />
            ) : (
              <p className="px-3 text-[11px] font-extrabold tracking-wide text-[#64748B] dark:text-[#6F8CA6]">
                {group.title}
              </p>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const badgeCount =
                item.id === 'orders'
                  ? pendingOrdersCount
                  : item.id === 'notifications'
                    ? unreadNotificationsCount
                    : 0;
              const showBadge = badgeCount > 0;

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
                      : 'text-[#334155] dark:text-[#BDD3E4] hover:bg-[#EEF7FB] dark:hover:bg-[#13263A] hover:text-[#0B1622] dark:hover:text-white'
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
                            : 'bg-[#F4FAFD] dark:bg-[#13263A] text-[#64748B] dark:text-[#86A3BC] group-hover:bg-white dark:group-hover:bg-[#1A334B] group-hover:text-[#00B2E3] dark:group-hover:text-[#38C6F0]'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                      {showBadge && collapsed && !isMobileDrawer && (
                        <span className="absolute -top-2 -left-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0B1622] dark:bg-[#00B2E3] text-[#38C6F0] dark:text-white border border-white dark:border-[#0B1622] text-[9px] font-extrabold inline-flex items-center justify-center">
                          {badgeCount > 9 ? '9+' : badgeCount}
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
                          : 'bg-[#E6F7FC] dark:bg-[#00B2E3]/20 text-[#007CA3] dark:text-[#38C6F0] border border-[#B6E6F6] dark:border-[#00B2E3]/35'
                      }`}
                    >
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Clean Minimal Account Card & Logout */}
      <div
        className={`border-t border-[#DCEBF2] dark:border-[#1B334B] bg-[#F4FAFD]/90 dark:bg-[#091420] space-y-2 shrink-0 ${
          collapsed && !isMobileDrawer ? 'p-2.5' : 'p-3.5'
        }`}
      >
        {collapsed && !isMobileDrawer ? (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              onMouseEnter={(e) => handleTipEnter(e, `${displayName} — الإعدادات`)}
              onMouseLeave={handleTipLeave}
              aria-label="الإعدادات"
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00B2E3] to-[#008BB8] text-white font-extrabold text-xs flex items-center justify-center shadow-xs hover:opacity-95 transition-opacity"
            >
              {initials}
            </button>

            <button
              type="button"
              onClick={onLogout}
              onMouseEnter={(e) => handleTipEnter(e, 'تسجيل الخروج')}
              onMouseLeave={handleTipLeave}
              aria-label="تسجيل الخروج"
              className="w-10 h-10 rounded-xl text-[#BE123C] dark:text-[#FDA4AF] bg-[#FFF1F2] dark:bg-[#BE123C]/18 hover:bg-[#FFE4E6] dark:hover:bg-[#BE123C]/28 border border-[#FECDD3] dark:border-[#FB7185]/30 flex items-center justify-center transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                onSelectTab('settings');
                if (isMobileDrawer) onCloseMobile?.();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-2xl bg-white dark:bg-[#102032] hover:bg-[#EEF7FB] dark:hover:bg-[#152B40] border border-[#DCEBF2] dark:border-[#1D354D] shadow-2xs text-right transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00B2E3] to-[#008BB8] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] truncate">
                  {displayName}
                </p>
                <p
                  className="text-[10.5px] text-[#64748B] dark:text-[#86A3BC] truncate"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                >
                  {displayEmail}
                </p>
              </div>
              <Settings className="w-3.5 h-3.5 text-[#64748B] dark:text-[#86A3BC] shrink-0" />
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#BE123C] dark:text-[#FDA4AF] bg-[#FFF1F2] dark:bg-[#BE123C]/18 hover:bg-[#FFE4E6] dark:hover:bg-[#BE123C]/28 border border-[#FECDD3] dark:border-[#FB7185]/30 transition-colors"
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
  unreadNotificationsCount = 0,
  adminUser = null,
  onOpenOrder,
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
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [floatingTip, setFloatingTip] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [enablingPushBanner, setEnablingPushBanner] = useState(false);
  const {
    devicePushStatus,
    enableDevicePushNotifications,
    addToast,
  } = useStore();

  const needsIosInstall = isIosDevice() && !isStandalonePwa();
  const showPushSetupBanner =
    !bannerDismissed &&
    devicePushStatus?.supported &&
    !devicePushStatus?.checking &&
    (!devicePushStatus?.subscribed || devicePushStatus?.permission !== 'granted');

  const handleEnablePushFromBanner = async () => {
    unlockAlertAudio();
    setEnablingPushBanner(true);
    try {
      await enableDevicePushNotifications();
      playOrderAlertSound('order_approved', { force: true });
      addToast('تم تفعيل إشعارات الجهاز وإنذار الطلبات (60 ثانية) بنجاح');
    } catch (err) {
      addToast(err?.message || 'تعذر تفعيل إشعارات الجهاز', 'error');
    } finally {
      setEnablingPushBanner(false);
    }
  };

  const currentTabMeta =
    ALL_NAV_ITEMS.find((i) => i.id === activeTab) || ALL_NAV_ITEMS[0];

  // Sync Super Admin Dark Mode class on <html> while inside /admin, clean up on unmount
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('admin-dark');
    } else {
      root.classList.remove('admin-dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
    return () => {
      root.classList.remove('admin-dark');
    };
  }, [isDark]);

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
    <div dir="rtl" className="min-h-screen bg-[#F4FAFD] dark:bg-[#07111C] w-full max-w-[100vw] transition-colors duration-200">
      {/* Top Global Signature Piovera Cyan Accent Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-[3px] z-50 bg-gradient-to-l from-[#00B2E3] via-[#38C6F0] to-[#008BB8]"
      />

      {/* Desktop Viewport-Pinned Fixed Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col fixed top-[3px] right-0 bottom-0 z-30 border-l border-[#DCEBF2] dark:border-[#1B334B] bg-white dark:bg-[#0B1622] shadow-[0_0_40px_-24px_rgba(0,139,184,0.22)] transition-[width,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCollapsed ? 'w-[82px]' : 'w-[266px]'
        }`}
      >
        <SidebarPanel
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          pendingOrdersCount={pendingOrdersCount}
          unreadNotificationsCount={unreadNotificationsCount}
          adminUser={adminUser}
          onLogout={onLogout}
          isDark={isDark}
          collapsed={isCollapsed}
          onToggleCollapse={toggleDesktopCollapse}
          onHoverTooltip={setFloatingTip}
        />
      </aside>

      {/* Fixed Floating Tooltip for Collapsed Desktop Rail */}
      {isCollapsed && floatingTip && (
        <div
          style={{ top: floatingTip.top }}
          className="hidden lg:flex fixed right-[94px] -translate-y-1/2 z-50 pointer-events-none items-center rounded-xl bg-[#0B1622] dark:bg-[#14293F] text-white px-3 py-1.5 text-xs font-bold shadow-lg border border-[#00B2E3]/40 whitespace-nowrap"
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
              className="fixed inset-0 bg-[#0B1622]/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              className="relative z-10 w-[82vw] max-w-[296px] h-full shadow-2xl border-l border-[#DCEBF2] dark:border-[#1B334B]"
            >
              <SidebarPanel
                activeTab={activeTab}
                onSelectTab={onSelectTab}
                pendingOrdersCount={pendingOrdersCount}
                unreadNotificationsCount={unreadNotificationsCount}
                adminUser={adminUser}
                onLogout={onLogout}
                isDark={isDark}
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
        {/* Fixed Crisp Platform Top Navbar */}
        <header
          className={`fixed top-[3px] left-0 right-0 z-20 bg-white/95 dark:bg-[#0B1622]/95 backdrop-blur-xl border-b border-[#DCEBF2] dark:border-[#1B334B] transition-[right,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCollapsed ? 'lg:right-[82px]' : 'lg:right-[266px]'
          }`}
        >
          <div className="px-3.5 sm:px-6 lg:px-8 h-[64px] lg:h-[72px] flex items-center justify-between gap-2.5 sm:gap-4 max-w-[1600px] mx-auto">
            {/* Right Side: Single Clean Toggle Button + Short Page Title */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl bg-[#F4FAFD] dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1B354F] active:scale-95 border border-[#CBE8F5] dark:border-[#213E59] text-[#008BB8] dark:text-[#38C6F0] flex items-center justify-center shrink-0 transition-all"
                aria-label="فتح القائمة الجانبية"
              >
                <Menu className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={toggleDesktopCollapse}
                title={isCollapsed ? 'فتح القائمة' : 'طي القائمة'}
                aria-label={isCollapsed ? 'فتح القائمة الجانبية' : 'طي القائمة الجانبية'}
                className="hidden lg:inline-flex w-10 h-10 rounded-xl bg-[#F4FAFD] dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1B354F] border border-[#DCEBF2] dark:border-[#213E59] text-[#008BB8] dark:text-[#38C6F0] items-center justify-center shrink-0 transition-all"
              >
                {isCollapsed ? (
                  <PanelRightOpen className="w-[18px] h-[18px]" />
                ) : (
                  <PanelRightClose className="w-[18px] h-[18px]" />
                )}
              </button>

              <div className="flex items-center gap-2 min-w-0">
                <img
                  src="/images/piovera-favicon.png"
                  alt="Piovera"
                  className="lg:hidden w-7 h-7 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <h1 className="text-[15px] sm:text-lg lg:text-xl font-extrabold text-[#0B1622] dark:text-[#F2F9FD] leading-tight truncate">
                    {currentTabMeta.label}
                  </h1>
                  <p className="hidden md:block text-xs text-[#64748B] dark:text-[#86A3BC] truncate mt-0.5">
                    {currentTabMeta.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Left Side: Notifications Center + Dark Mode Toggle + Store Link */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <NotificationsMenu
                onOpenOrder={onOpenOrder}
                onOpenAllNotifications={() => onSelectTab('notifications')}
              />

              {/* Sleek Dark / Light Mode Toggle */}
              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                title={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
                aria-label={isDark ? 'تبديل للوضع النهاري' : 'تبديل للوضع الليلي'}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F4FAFD] dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1B354F] border border-[#DCEBF2] dark:border-[#213E59] text-[#008BB8] dark:text-[#38C6F0] flex items-center justify-center transition-all active:scale-95"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {IS_ADMIN_ONLY ? (
                <a
                  href={STOREFRONT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] text-white px-3 sm:px-4 h-9 sm:h-10 text-xs font-bold shadow-[0_8px_18px_-8px_rgba(0,178,227,0.7)] transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>المتجر</span>
                </a>
              ) : (
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] text-white px-3 sm:px-4 h-9 sm:h-10 text-xs font-bold shadow-[0_8px_18px_-8px_rgba(0,178,227,0.7)] transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>المتجر</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="admin-surface flex-1 min-w-0 pt-[80px] lg:pt-[96px] px-3 sm:px-6 lg:px-8 pb-28 lg:pb-10 max-w-7xl w-full mx-auto">
          {showPushSetupBanner && (
            <div className="mb-4 rounded-2xl bg-gradient-to-l from-[#E6F7FC] via-[#F2FBFE] to-white dark:from-[#0E273B] dark:via-[#102436] dark:to-[#0D1C2B] border border-[#9ADDF2] dark:border-[#1E4566] px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#00B2E3] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <BellRing className="w-5 h-5" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs sm:text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                    فعّل إشعارات الجهاز وإنذار الطلبات (لمدة دقيقة)
                  </p>
                  {devicePushStatus.permission === 'denied' ? (
                    <p className="text-[11px] sm:text-xs font-semibold text-[#BE123C] dark:text-[#FDA4AF]">
                      الإشعارات محظورة على هذا الجهاز — اسمح بإشعارات التطبيق من إعدادات الجهاز أو المتصفح ثم أعد المحاولة.
                    </p>
                  ) : needsIosInstall ? (
                    <p className="text-[11px] sm:text-xs text-[#475569] dark:text-[#B5CBE0] flex items-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
                      <span>على iPhone: افتح التطبيق من الشاشة الرئيسية (Add to Home Screen) ثم اضغط تفعيل.</span>
                    </p>
                  ) : (
                    <p className="text-[11px] sm:text-xs text-[#475569] dark:text-[#B5CBE0]">
                      لتظهر التنبيهات خارج التطبيق مع إشعارات جهازك، ويرن إنذار مستمر لمدة دقيقة فور وصول أي طلب حتى ترد.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {devicePushStatus.permission !== 'denied' && (
                  <button
                    type="button"
                    disabled={enablingPushBanner}
                    onClick={handleEnablePushFromBanner}
                    className="rounded-xl bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] text-white px-4 py-2 text-xs font-extrabold shadow-xs transition-all disabled:opacity-60"
                  >
                    {enablingPushBanner ? 'جاري التفعيل...' : 'تفعيل الآن'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setBannerDismissed(true)}
                  aria-label="إخفاء التنبيه"
                  className="w-8 h-8 rounded-lg text-[#64748B] dark:text-[#86A3BC] hover:bg-white/70 dark:hover:bg-[#173049] flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Platform-Colored Mobile Bottom Navigation Bar */}
      <nav
        aria-label="تنقل لوحة التحكم السريع"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 dark:bg-[#0B1622]/96 backdrop-blur-xl border-t border-[#DCEBF2] dark:border-[#1B334B] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgba(0,139,184,0.12)]"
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
                    ? 'text-[#008BB8] dark:text-[#38C6F0] bg-[#E6F7FC] dark:bg-[#00B2E3]/18'
                    : 'text-[#64748B] dark:text-[#86A3BC] hover:text-[#0B1622] dark:hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.id === 'orders' && pendingOrdersCount > 0 && (
                    <span className="absolute -top-1.5 -left-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#00B2E3] text-white text-[10px] font-extrabold flex items-center justify-center">
                      {pendingOrdersCount > 99 ? '99+' : pendingOrdersCount}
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
