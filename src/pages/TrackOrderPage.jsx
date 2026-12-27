import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
  ArrowRight,
  MapPin,
  CreditCard,
  Star,
  Sparkles,
  X,
  ChevronDown,
  Receipt,
} from 'lucide-react';
import StoreNavbar from '../components/store/StoreNavbar';
import StoreFooter from '../components/store/StoreFooter';
import CartDrawer from '../components/store/CartDrawer';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { useStore } from '../context/StoreContext';
import { orderService } from '../services/orderService';
import {
  formatCurrency,
  formatDateTime,
  formatShortDate,
  LUXURY_EASE,
  ORDER_STATUS_META,
} from '../utils/formatters';

const TIMELINE_STEPS = [
  { key: 'pending', label: 'مراجعة الدفع', icon: Clock },
  { key: 'approved', label: 'تأكيد وتجهيز', icon: CheckCircle2 },
  { key: 'shipped', label: 'تم الشحن', icon: Truck },
  { key: 'delivered', label: 'تم الاستلام', icon: PackageCheck },
];

const STATUS_TABS = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'قيد المراجعة' },
  { id: 'approved', label: 'مؤكد' },
  { id: 'shipped', label: 'مشحون' },
  { id: 'delivered', label: 'تم الاستلام' },
  { id: 'rejected', label: 'مرفوض' },
];

const QUICK_REFUSE_REASONS = [
  'الطلب وصل تالفاً أو به مشكلة بالتغليف',
  'منتج مختلف عن المطلوب',
  'تأخر موعد التوصيل',
  'تغيير الرأي عند الاستلام',
];

function getStepIndex(status) {
  if (status === 'pending') return 0;
  if (status === 'approved') return 1;
  if (status === 'shipped') return 2;
  if (status === 'delivered') return 3;
  return -1;
}

export default function TrackOrderPage() {
  const { orders, confirmOrderDelivery, refuseOrderDelivery, refreshTrackOrders, addToast } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('code') || '');
  const [activeSearchQuery, setActiveSearchQuery] = useState(() => (searchParams.get('code') || '').trim());
  const [statusFilter, setStatusFilter] = useState('all');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let mounted = true;
    const initial = (searchParams.get('code') || '').trim();
    setSearching(true);
    refreshTrackOrders(initial)
      .finally(() => {
        if (mounted) setSearching(false);
      });
    return () => {
      mounted = false;
    };
    // Run on mount with initial ?code= query if present
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrackOrders]);

  const myOrderIds = useMemo(() => new Set(orderService.getMyOrderIds()), [orders]);

  const visibleOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      return true;
    });
  }, [orders, statusFilter]);

  // Keep the first matching order cleanly expanded by default; user can expand/collapse any row
  const [expandedId, setExpandedId] = useState(() => visibleOrders[0]?.id || null);

  useEffect(() => {
    if (!visibleOrders.length) {
      setExpandedId(null);
      return;
    }
    if (!visibleOrders.some((o) => o.id === expandedId)) {
      setExpandedId(visibleOrders[0].id);
    }
  }, [visibleOrders, expandedId]);

  // Delivery confirmation & refusal drawer state inside an order
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [deliveryNote, setDeliveryNote] = useState('');
  const [refusingOrderId, setRefusingOrderId] = useState(null);
  const [refusalReason, setRefusalReason] = useState('');
  const [refusalError, setRefusalError] = useState('');
  const [refusalBusy, setRefusalBusy] = useState(false);

  const runSearch = async (rawValue) => {
    const clean = String(rawValue || '').trim();
    setActiveSearchQuery(clean);
    if (clean) {
      setSearchParams({ code: clean }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
    setSearching(true);
    try {
      await refreshTrackOrders(clean);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    await runSearch(query);
  };

  const handleClearSearch = async () => {
    setQuery('');
    setStatusFilter('all');
    await runSearch('');
  };

  const handleConfirmDelivery = async (orderId) => {
    try {
      await confirmOrderDelivery(orderId, {
        rating: deliveryRating,
        note: deliveryNote,
        actor: 'العميلة (تأكيد استلام)',
        isAdmin: false,
      });
      setConfirmingOrderId(null);
      setDeliveryNote('');
      setDeliveryRating(5);
      addToast('شكراً لكِ! تم تأكيد استلام الطلب بنجاح');
    } catch (err) {
      addToast(err?.message || 'تعذر تأكيد استلام الطلب', 'error');
    }
  };

  const handleRefuseDelivery = async (orderId) => {
    const clean = refusalReason.trim();
    if (clean.length < 5) {
      setRefusalError('يرجى اختيار أو كتابة سبب رفض الاستلام (5 أحرف على الأقل)');
      return;
    }
    setRefusalError('');
    setRefusalBusy(true);
    try {
      await refuseOrderDelivery(orderId, {
        reason: clean,
        actor: 'العميلة (رفض عند الاستلام)',
      });
      setRefusingOrderId(null);
      setRefusalReason('');
      addToast('تم تسجيل رفض استلام الطلب وإبلاغ الإدارة', 'info');
    } catch (err) {
      setRefusalError(err?.message || 'تعذر تسجيل رفض الاستلام، يرجى المحاولة مرة أخرى');
    } finally {
      setRefusalBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAFD]">
      <StoreNavbar />

      {/* Obsidian Concierge Hero Header */}
      <section className="relative bg-[#0C0C0C] text-white border-b border-[#00B2E3]/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#38C6F0]/60 to-transparent"
        />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B8B0A4] hover:text-[#38C6F0] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة للمتجر</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 border border-[#00B2E3]/35 px-3 py-1 text-[11px] font-bold text-[#38C6F0]">
              <span>{visibleOrders.length}</span>
              <span>طلبات</span>
            </span>
          </div>

          <div className="mt-5 flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <p
                dir="ltr"
                className="text-[10px] tracking-[0.32em] uppercase text-[#38C6F0] font-semibold text-right"
              >
                PIOVERA ORDER CONCIERGE
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                تتبع طلباتكِ وتأكيد الاستلام
              </h1>
            </div>

            {/* Sleek Integrated Exact Lookup Form (Order Code or Phone) */}
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-[400px]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#38C6F0] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="كود الطلب (PV-1001) أو رقم الموبايل..."
                  className="w-full rounded-full border border-white/15 bg-white/8 pr-11 pl-9 py-2.5 text-sm text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38C6F0] focus:bg-white/12 transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="مسح البحث"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#B8B0A4] hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={searching}
                className="shrink-0 rounded-full bg-[#00B2E3] hover:bg-[#38C6F0] text-[#0B1622] font-extrabold text-xs sm:text-sm px-5 py-2.5 transition-colors disabled:opacity-60"
              >
                {searching ? '...' : 'بحث'}
              </button>
            </form>
          </div>

          {/* Gliding Status Filter Pills */}
          <div className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              const count =
                tab.id === 'all'
                  ? orders.length
                  : orders.filter((o) => o.status === tab.id).length;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    active ? 'text-[#0C0C0C]' : 'text-[#CFC8BD] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="trackStatusPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#38C6F0]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={`relative z-10 text-[10px] px-1.5 py-0.2 rounded-full ${
                      active ? 'bg-[#0C0C0C]/15 text-[#0C0C0C]' : 'bg-white/10 text-[#38C6F0]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Orders Concierge List */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {searching ? (
          <div className="rounded-3xl bg-white border border-[#DCEBF2] p-12 text-center space-y-3 luxury-shadow">
            <div className="w-9 h-9 mx-auto rounded-full border-2 border-[#C6DFEC] border-t-[#00B2E3] animate-spin" />
            <p className="text-sm font-bold text-[#64748B]">جاري تحميل طلباتكِ...</p>
          </div>
        ) : visibleOrders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white border border-[#E8E1D5] p-10 sm:p-12 text-center space-y-3.5 luxury-shadow"
          >
            <div className="w-12 h-12 rounded-full bg-[#E6F7FC] text-[#00B2E3] mx-auto flex items-center justify-center border border-[#B6E6F6]">
              <Receipt className="w-5 h-5" />
            </div>
            <p className="text-base font-extrabold text-[#121212]">
              {activeSearchQuery
                ? 'لم يتم العثور على طلبات مطابقة'
                : statusFilter !== 'all'
                  ? 'لا توجد طلبات بهذه الحالة حالياً'
                  : 'لا توجد طلبات محفوظة على هذا الجهاز بعد'}
            </p>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
              {activeSearchQuery
                ? 'تأكدي من إدخال كود الطلب كامل (مثل PV-1001) أو رقم الموبايل المسجّل في الطلب (11 رقم).'
                : 'أي طلب تسجلينه يُحفظ تلقائياً هنا، ويمكنكِ الرجوع في أي وقت بكود الطلب أو رقم موبايلكِ لمتابعة كل طلباتكِ.'}
            </p>
            {(activeSearchQuery || statusFilter !== 'all') && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleClearSearch}
              >
                عرض طلباتي المحفوظة
              </Button>
            )}
          </motion.div>
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((order, idx) => {
              const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
              const currentStep = getStepIndex(order.status);
              const isExpanded = expandedId === order.id;
              const isMyRecentOrder = myOrderIds.has(order.id) || myOrderIds.has(order.orderCode);
              const canConfirmDelivery =
                order.status === 'shipped' || order.status === 'approved';
              const isConfirmOpen = confirmingOrderId === order.id;
              const isRefuseOpen = refusingOrderId === order.id;
              const isRefusedByCustomer = String(order.rejectionReason || '').startsWith('رفض عند الاستلام:');
              const progressPct =
                currentStep <= 0 ? 0 : Math.min(100, Math.round((currentStep / 3) * 100));

              return (
                <motion.article
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: Math.min(idx * 0.04, 0.2), ease: LUXURY_EASE }}
                  className={`rounded-3xl bg-white border transition-all overflow-hidden ${
                    isExpanded
                      ? 'border-[#00B2E3]/60 shadow-[0_18px_45px_-22px_rgba(18,18,18,0.18)]'
                      : 'border-[#E8E1D5] hover:border-[#D6C7AF]'
                  }`}
                >
                  {/* Clean Clickable Luxury Summary Row */}
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                    aria-expanded={isExpanded}
                    className="w-full px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 text-right hover:bg-[#F6FAFD]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Stacked Product Thumbnail Preview */}
                      <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden bg-[#EEF7FB] border border-[#E8E1D5] shrink-0">
                        <img
                          src={order.items[0]?.image || '/images/gosmooth-collection.jpg'}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                        {order.items.length > 1 && (
                          <span className="absolute bottom-1 left-1 rounded-md bg-[#111111]/85 text-[#38C6F0] px-1.5 py-0.2 text-[10px] font-extrabold">
                            +{order.items.length - 1}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-base sm:text-lg font-extrabold text-[#121212]" dir="ltr">
                            {order.orderCode}
                          </span>
                          <Badge tone={statusMeta.tone}>{statusMeta.shortLabel}</Badge>
                          {isMyRecentOrder && (
                            <Badge tone="gold">
                              <Sparkles className="w-3 h-3" />
                              طلبكِ
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-[#475569] truncate">
                          <strong className="text-[#121212]">{order.customer.fullName}</strong>
                          <span className="mx-1.5 text-[#C4BCB0]">•</span>
                          <span>{order.customer.governorate}</span>
                          <span className="hidden sm:inline mx-1.5 text-[#C4BCB0]">•</span>
                          <span className="hidden sm:inline text-[#64748B]">
                            {formatShortDate(order.createdAt)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-left">
                        <p className="text-sm sm:text-lg font-extrabold text-[#008BB8]">
                          {formatCurrency(order.total)}
                        </p>
                        <p className="text-[10px] font-semibold text-[#64748B] hidden sm:block">
                          {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                        </p>
                      </div>
                      <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.28, ease: LUXURY_EASE }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                          isExpanded
                            ? 'bg-[#111111] text-[#38C6F0] border-[#111111]'
                            : 'bg-[#F6FAFD] text-[#64748B] border-[#E8E1D5]'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </motion.span>
                    </div>
                  </button>

                  {/* Smooth Expandable Concierge Folio */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: LUXURY_EASE }}
                        className="overflow-hidden border-t border-[#E8F3F8]"
                      >
                        <div className="p-4 sm:p-7 space-y-6 bg-[#F6FAFD]/45">
                          {/* Connected Golden Progress Timeline OR Rejection Notice */}
                          {order.status === 'rejected' ? (
                            <div className="rounded-2xl bg-[#FEE2E2] border border-[#FECACA] p-4 sm:p-5 flex items-start gap-3">
                              <XCircle className="w-5 h-5 text-[#991B1B] shrink-0 mt-0.5" />
                              <div>
                                <h3 className="text-sm font-extrabold text-[#991B1B]">
                                  {isRefusedByCustomer
                                    ? 'تم رفض استلام الطلب'
                                    : 'تم رفض الطلب — يرجى المراجعة'}
                                </h3>
                                <p className="mt-1 text-xs sm:text-sm text-[#7F1D1D] leading-relaxed">
                                  {order.rejectionReason ||
                                    'يرجى التواصل مع خدمة عميلات PIOVERA لمراجعة إيصال التحويل.'}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-2xl bg-white border border-[#E8E1D5] p-5 sm:p-6">
                              <div className="relative">
                                {/* Connecting Track Line (RTL: flows from right to left) */}
                                <div className="hidden sm:block absolute top-5 right-8 left-8 h-[2px] bg-[#ECE5DA]">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progressPct}%` }}
                                    transition={{ duration: 0.7, ease: LUXURY_EASE }}
                                    className="h-full bg-gradient-to-l from-[#00B2E3] to-[#38C6F0]"
                                  />
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-2 relative z-10">
                                  {TIMELINE_STEPS.map((step, sIdx) => {
                                    const Icon = step.icon;
                                    const completed = sIdx <= currentStep;
                                    const isCurrent = sIdx === currentStep;

                                    return (
                                      <div
                                        key={step.key}
                                        className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2.5"
                                      >
                                        <div
                                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all shrink-0 ${
                                            completed
                                              ? sIdx === 3
                                                ? 'bg-[#166534] border-[#166534] text-white shadow-sm'
                                                : isCurrent
                                                ? 'bg-[#111111] border-[#00B2E3] text-[#38C6F0] shadow-md ring-4 ring-[#E6F7FC]'
                                                : 'bg-[#111111] border-[#111111] text-[#38C6F0]'
                                              : 'bg-[#F6FAFD] border-[#D4E6F0] text-[#94A3B8]'
                                          }`}
                                        >
                                          <Icon className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                          <p
                                            className={`text-xs font-extrabold ${
                                              completed ? 'text-[#121212]' : 'text-[#64748B]'
                                            }`}
                                          >
                                            {step.label}
                                          </p>
                                          {isCurrent && (
                                            <p className="text-[10px] font-bold text-[#008BB8] mt-0.5">
                                              المرحلة الحالية
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Luxury Obsidian & Gold Delivery Confirmation Action Card */}
                          {canConfirmDelivery && (
                            <div className="rounded-2xl bg-[#111111] text-white border border-[#00B2E3]/40 p-4 sm:p-5 space-y-4">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-start gap-3">
                                  <span className="w-10 h-10 rounded-xl bg-[#00B2E3]/20 border border-[#00B2E3]/40 text-[#38C6F0] flex items-center justify-center shrink-0">
                                    <PackageCheck className="w-5 h-5" />
                                  </span>
                                  <div>
                                    <p className="text-sm font-extrabold text-white">
                                      هل وصلكِ الطلب واستلمتيه بالفعل؟
                                    </p>
                                    <p className="text-xs text-[#C4BCB0] mt-0.5">
                                      أكّدي الاستلام بضغطة واحدة وشاركينا تقييمكِ لتجربة التوصيل.
                                    </p>
                                  </div>
                                </div>

                                {!isConfirmOpen && !isRefuseOpen && (
                                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                                    <Button
                                      variant="gold"
                                      size="sm"
                                      onClick={() => {
                                        setRefusingOrderId(null);
                                        setConfirmingOrderId(order.id);
                                        setDeliveryRating(5);
                                        setDeliveryNote('');
                                      }}
                                      className="w-full sm:w-auto min-h-[42px]"
                                    >
                                      <PackageCheck className="w-4 h-4" />
                                      <span>تأكيد الاستلام ✓</span>
                                    </Button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmingOrderId(null);
                                        setRefusingOrderId(order.id);
                                        setRefusalReason('');
                                        setRefusalError('');
                                      }}
                                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#FB7185]/45 bg-[#BE123C]/18 hover:bg-[#BE123C]/30 text-[#FDA4AF] px-4 min-h-[42px] text-xs font-extrabold transition-colors"
                                    >
                                      <XCircle className="w-4 h-4" />
                                      <span>رفض الاستلام</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              <AnimatePresence>
                                {isConfirmOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden pt-3 border-t border-white/12 space-y-3"
                                  >
                                    <div className="flex items-center justify-between flex-wrap gap-2">
                                      <span className="text-xs font-bold text-[#38C6F0]">
                                        تقييمكِ للتوصيل والتغليف:
                                      </span>
                                      <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <button
                                            key={star}
                                            type="button"
                                            onClick={() => setDeliveryRating(star)}
                                            aria-label={`${star} نجوم`}
                                            className="p-1"
                                          >
                                            <Star
                                              className={`w-5 h-5 transition-colors ${
                                                star <= deliveryRating
                                                  ? 'fill-[#38C6F0] text-[#38C6F0]'
                                                  : 'text-white/25'
                                              }`}
                                            />
                                          </button>
                                        ))}
                                      </div>
                                    </div>

                                    <input
                                      type="text"
                                      value={deliveryNote}
                                      onChange={(e) => setDeliveryNote(e.target.value)}
                                      placeholder="ملاحظة اختيارية عن الطلب أو التغليف..."
                                      className="w-full rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38C6F0]"
                                    />

                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                      <Button
                                        variant="gold"
                                        size="sm"
                                        onClick={() => handleConfirmDelivery(order.id)}
                                        className="min-h-[42px]"
                                      >
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>تأكيد الاستلام الآن</span>
                                      </Button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingOrderId(null)}
                                        className="px-4 py-2 text-xs font-bold text-[#C4BCB0] hover:text-white"
                                      >
                                        إلغاء
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              <AnimatePresence>
                                {isRefuseOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden pt-3 border-t border-[#FB7185]/25 space-y-3"
                                  >
                                    <p className="text-xs font-extrabold text-[#FDA4AF]">
                                      يرجى تحديد سبب رفض استلام الطلب:
                                    </p>

                                    <div className="flex flex-wrap gap-1.5">
                                      {QUICK_REFUSE_REASONS.map((preset) => {
                                        const selected = refusalReason === preset;
                                        return (
                                          <button
                                            key={preset}
                                            type="button"
                                            onClick={() => {
                                              setRefusalReason(preset);
                                              setRefusalError('');
                                            }}
                                            className={`rounded-full px-3 py-1.5 text-[11px] font-bold border transition-colors ${
                                              selected
                                                ? 'bg-[#BE123C] text-white border-[#FB7185]'
                                                : 'bg-white/7 text-[#E2E8F0] border-white/15 hover:border-[#FB7185]/60'
                                            }`}
                                          >
                                            {preset}
                                          </button>
                                        );
                                      })}
                                    </div>

                                    <textarea
                                      rows={2}
                                      value={refusalReason}
                                      onChange={(e) => {
                                        setRefusalReason(e.target.value);
                                        setRefusalError('');
                                      }}
                                      placeholder="اكتبي سبب رفض الاستلام بالتفصيل..."
                                      className="w-full rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FB7185]"
                                    />

                                    {refusalError && (
                                      <p className="text-xs font-bold text-[#FDA4AF]">{refusalError}</p>
                                    )}

                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                      <Button
                                        variant="danger"
                                        size="sm"
                                        disabled={refusalBusy}
                                        onClick={() => handleRefuseDelivery(order.id)}
                                        className="min-h-[42px]"
                                      >
                                        <XCircle className="w-4 h-4" />
                                        <span>{refusalBusy ? 'جاري التسجيل...' : 'تأكيد رفض الاستلام'}</span>
                                      </Button>
                                      <button
                                        type="button"
                                        disabled={refusalBusy}
                                        onClick={() => {
                                          setRefusingOrderId(null);
                                          setRefusalError('');
                                        }}
                                        className="px-4 py-2 text-xs font-bold text-[#C4BCB0] hover:text-white"
                                      >
                                        إلغاء
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          {/* Confirmed Delivery Receipt Banner */}
                          {order.status === 'delivered' && (
                            <div className="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <div className="flex items-start gap-2.5">
                                <CheckCircle2 className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-sm font-extrabold text-[#14532D]">
                                    تم استلام الطلب بنجاح
                                  </p>
                                  {order.deliveredAt && (
                                    <p className="text-xs text-[#166534]">
                                      بتاريخ {formatDateTime(order.deliveredAt)}
                                    </p>
                                  )}
                                  {order.deliveryNote && (
                                    <p className="mt-1 text-xs font-semibold text-[#14532D]">
                                      "{order.deliveryNote}"
                                    </p>
                                  )}
                                </div>
                              </div>
                              {order.deliveryRating > 0 && (
                                <div className="flex items-center gap-0.5 text-[#00B2E3] shrink-0">
                                  {Array.from({ length: order.deliveryRating }).map((_, i) => (
                                    <Star key={i} className="w-4 h-4 fill-current" />
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Clean 2-Column Products & Delivery Summary */}
                          <div className="grid md:grid-cols-12 gap-4">
                            <div className="md:col-span-7 rounded-2xl bg-white border border-[#E8E1D5] p-4 sm:p-5 space-y-3">
                              <h3 className="text-xs font-extrabold text-[#008BB8]">
                                المنتجات المطلوبة
                              </h3>
                              <div className="space-y-3">
                                {order.items.map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-11 h-11 rounded-xl object-cover bg-[#F6FAFD] border border-[#E8E1D5] shrink-0"
                                      />
                                      <div className="min-w-0">
                                        <p className="font-bold text-[#121212] truncate">
                                          {item.name}
                                        </p>
                                        <p className="text-[11px] text-[#64748B]">
                                          الكمية: {item.quantity}
                                        </p>
                                      </div>
                                    </div>
                                    <span className="font-extrabold text-[#121212] shrink-0">
                                      {formatCurrency(item.price * item.quantity)}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div className="pt-3 border-t border-[#E8F3F8] space-y-1 text-xs">
                                {order.discount > 0 && (
                                  <div className="flex justify-between text-[#166534] font-bold">
                                    <span>خصم ({order.couponCode || 'كوبون'})</span>
                                    <span>- {formatCurrency(order.discount)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between text-[#64748B]">
                                  <span>الشحن</span>
                                  <span>
                                    {order.shippingFee === 0
                                      ? 'مجاني'
                                      : formatCurrency(order.shippingFee)}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm font-extrabold text-[#121212] pt-1">
                                  <span>الإجمالي</span>
                                  <span className="text-[#008BB8]">
                                    {formatCurrency(order.total)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="md:col-span-5 rounded-2xl bg-white border border-[#E8E1D5] p-4 sm:p-5 space-y-3 text-xs sm:text-sm">
                              <h3 className="text-xs font-extrabold text-[#008BB8]">
                                بيانات التوصيل والدفع
                              </h3>
                              <div className="flex items-start gap-2.5">
                                <MapPin className="w-4 h-4 text-[#00B2E3] shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-bold text-[#121212]">
                                    {order.customer.governorate} — {order.customer.city}
                                  </p>
                                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                                    {order.customer.address}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 pt-1">
                                <CreditCard className="w-4 h-4 text-[#00B2E3] shrink-0" />
                                <span className="text-xs text-[#475569]">
                                  الدفع:{' '}
                                  <strong className="text-[#121212]">
                                    {order.payment.method === 'instapay'
                                      ? 'InstaPay'
                                      : 'Vodafone Cash'}
                                  </strong>
                                </span>
                              </div>

                              <div className="pt-2 border-t border-[#E8F3F8] text-[11px] text-[#64748B]">
                                تاريخ الطلب: {formatDateTime(order.createdAt)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })}
          </div>
        )}
      </main>

      <StoreFooter />
      <CartDrawer />
    </div>
  );
}
