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
import { LUXURY_EASE } from '../../utils/formatters';

const NAV_GROUPS = [
  {
    title: 'Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª ÙˆØ§Ù„Ù…ØªØ§Ø¨Ø¹Ø©',
    items: [
      { id: 'overview', label: 'Ù†Ø¸Ø±Ø© Ø¹Ø§Ù…Ø©', subtitle: 'Ù…Ù„Ø®Øµ Ø§Ù„Ù…Ø¨ÙŠØ¹Ø§Øª ÙˆØ§Ù„Ø¥ÙŠØ±Ø§Ø¯Ø§Øª ÙˆØ§Ù„Ø·Ù„Ø¨Ø§Øª', icon: LayoutDashboard },
      { id: 'orders', label: 'Ø§Ù„Ø·Ù„Ø¨Ø§Øª ÙˆØ§Ù„Ø¯ÙØ¹', subtitle: 'Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø¥ÙŠØµØ§Ù„Ø§Øª ÙˆØªØ£ÙƒÙŠØ¯ ÙˆØ´Ø­Ù† Ø§Ù„Ø·Ù„Ø¨Ø§Øª', icon: ShoppingBag },
      { id: 'activity', label: 'Ø³Ø¬Ù„ Ø§Ù„Ù†Ø´Ø§Ø·', subtitle: 'Ù…ØªØ§Ø¨Ø¹Ø© ÙƒØ§ÙØ© Ø§Ù„ØªØ¹Ø¯ÙŠÙ„Ø§Øª ÙˆØ§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ø­Ø³Ø§Ø³Ø©', icon: History },
    ],
  },
  {
    title: 'Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ù…ØªØ¬Ø±',
    items: [
      { id: 'products', label: 'Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª ÙˆØ§Ù„Ø§Ø¹ØªÙ…Ø§Ø¯', subtitle: 'ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ø£Ø³Ø¹Ø§Ø± ÙˆØ§Ù„Ù…Ø®Ø²ÙˆÙ† ÙˆØ­Ø§Ù„Ø© Ø§Ù„Ø¹Ø±Ø¶', icon: Package },
      { id: 'categories', label: 'Ø§Ù„ØªØµÙ†ÙŠÙØ§Øª', subtitle: 'ØªÙ†Ø¸ÙŠÙ… ÙˆØªØ±ØªÙŠØ¨ Ø£Ù‚Ø³Ø§Ù… Ø§Ù„Ù…ØªØ¬Ø±', icon: FolderTree },
      { id: 'shipping', label: 'Ø§Ù„Ø´Ø­Ù† ÙˆØ§Ù„ÙƒÙˆØ¨ÙˆÙ†Ø§Øª', subtitle: 'Ø£Ø³Ø¹Ø§Ø± Ø§Ù„Ù…Ø­Ø§ÙØ¸Ø§Øª ÙˆØ£ÙƒÙˆØ§Ø¯ Ø§Ù„Ø®ØµÙ…', icon: Truck },
      { id: 'payments', label: 'Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„Ø¯ÙØ¹', subtitle: 'Ø£Ø±Ù‚Ø§Ù… InstaPay Ùˆ Vodafone Cash', icon: CreditCard },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const MOBILE_BOTTOM_TABS = [
  { id: 'overview', label: 'Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©', icon: LayoutDashboard },
  { id: 'orders', label: 'Ø§Ù„Ø·Ù„Ø¨Ø§Øª', icon: ShoppingBag },
  { id: 'products', label: 'Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª', icon: Package },
  { id: 'more', label: 'Ø§Ù„Ù…Ø²ÙŠØ¯', icon: Menu },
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
    <div className="flex flex-col h-full bg-[#0B1622] text-[#F6FAFD]">
      {/* Luxury Logo Header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="space-y-2.5">
          <BrandLogo variant="light" size="md" animated={false} />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00B2E3]/15 border border-[#00B2E3]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#38C6F0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#38C6F0]" />
            <span>Ù„ÙˆØ­Ø© Ø§Ù„Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„ØªÙ†ÙÙŠØ°ÙŠØ©</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-xl p-2 text-[#D5CEC3] bg-white/8 hover:bg-white/15 border border-white/10"
          aria-label="Ø¥ØºÙ„Ø§Ù‚ Ø§Ù„Ù‚Ø§Ø¦Ù…Ø©"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Grouped Luxury Navigation */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1.5">
            <p className="px-3 text-[11px] font-bold tracking-wide text-[#64748B]">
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
                      ? 'bg-[#00B2E3]/16 text-[#38C6F0] border border-[#00B2E3]/35 shadow-xs'
                      : 'text-[#CFC8BD] hover:bg-white/6 hover:text-white border border-transparent'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 top-2.5 bottom-2.5 w-[3px] rounded-l-full bg-[#38C6F0]"
                    />
                  )}
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#38C6F0]' : 'text-[#94A3B8]'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'orders' && pendingOrdersCount > 0 && (
                    <span className="min-w-[22px] h-5 px-1.5 rounded-full bg-[#00B2E3] text-white text-[11px] font-extrabold inline-flex items-center justify-center shrink-0">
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
      <div className="p-3.5 border-t border-white/10 bg-[#101F30] space-y-2">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/5 border border-white/8">
          <div className="w-8 h-8 rounded-lg bg-[#00B2E3]/20 border border-[#00B2E3]/40 text-[#38C6F0] font-extrabold text-xs flex items-center justify-center shrink-0">
            SA
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-white truncate">Super Admin</p>
            <p className="text-[10px] text-[#94A3B8] truncate" dir="ltr" style={{ textAlign: 'right' }}>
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
            <ExternalLink className="w-3.5 h-3.5 text-[#38C6F0]" />
            <span>Ø§Ù„Ù…ØªØ¬Ø±</span>
          </Link>
          <Link
            to="/track"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-[#E6E0D6] bg-white/6 hover:bg-white/12 transition-colors"
          >
            <PackageSearch className="w-3.5 h-3.5 text-[#38C6F0]" />
            <span>Ø§Ù„ØªØªØ¨Ø¹</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-[#FCA5A5] bg-[#B91C1C]/12 hover:bg-[#B91C1C]/25 border border-[#B91C1C]/25 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø®Ø±ÙˆØ¬</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F2F8FC] flex w-full max-w-[100vw] overflow-x-clip">
      {/* Desktop Persistent Obsidian Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-0 h-screen border-l border-[#1A2D42]">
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
        <header className="sticky top-0 z-30 bg-[#F6FAFD]/95 backdrop-blur-md border-b border-[#DCEBF2]">
          <div className="px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
            {/* Right Side: Mobile Emblem + Page Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl overflow-hidden bg-white ring-1 ring-[#00B2E3]/50 shrink-0 shadow-xs p-0.5"
                aria-label="ÙØªØ­ Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø¥Ø¯Ø§Ø±Ø©"
              >
                <img
                  src="/images/piovera-favicon.png"
                  alt="Piovera"
                  className="w-full h-full object-contain"
                />
              </button>

              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-extrabold text-[#121212] truncate">
                  {currentTabMeta.label}
                </h1>
                <p className="hidden sm:block text-xs text-[#64748B] truncate">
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E6F7FC] border border-[#B6E6F6] px-2.5 sm:px-3.5 py-2 text-xs font-extrabold text-[#008BB8] hover:bg-[#D4F0FA] transition-colors"
                >
                  <Bell className="w-3.5 h-3.5 text-[#00B2E3]" />
                  <span>{pendingOrdersCount}</span>
                  <span className="hidden sm:inline">Ø¨Ø§Ù†ØªØ¸Ø§Ø± Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©</span>
                </button>
              )}

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#121212] text-white px-3 sm:px-4 py-2 text-xs font-bold hover:bg-[#262626] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#38C6F0]" />
                <span>Ø§Ù„Ù…ØªØ¬Ø±</span>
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
        aria-label="ØªÙ†Ù‚Ù„ Ù„ÙˆØ­Ø© Ø§Ù„ØªØ­ÙƒÙ… Ø§Ù„Ø³Ø±ÙŠØ¹"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0B1622]/96 backdrop-blur-lg border-t border-[#00B2E3]/30 px-2 py-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.22)]"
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
                  isActive ? 'text-[#38C6F0] bg-white/8' : 'text-[#94A3B8]'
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
