import { useCallback, useEffect, useMemo, useState } from 'react';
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
  ArrowLeft,
  MapPin,
  CreditCard,
  Star,
  Sparkles,
  X,
  ChevronDown,
  Receipt,
  ScanBarcode,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  MessageSquareHeart,
  Pencil,
  Send,
  PlusCircle,
} from 'lucide-react';
import StoreNavbar from '../components/store/StoreNavbar';
import StoreFooter from '../components/store/StoreFooter';
import CartDrawer from '../components/store/CartDrawer';
import BarcodeScannerModal from '../components/store/BarcodeScannerModal';
import AddToOrderModal from '../components/store/AddToOrderModal';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { orderService } from '../services/orderService';
import { parseOrderBarcodePayload } from '../utils/barcodeGenerator';
import {
  formatCurrency,
  formatDateTime,
  formatShortDate,
  getOrderStatusMeta,
  LUXURY_EASE,
} from '../utils/formatters';

function getStepIndex(status) {
  if (status === 'pending') return 0;
  if (status === 'approved') return 1;
  if (status === 'shipped') return 2;
  if (status === 'delivered') return 3;
  return -1;
}

export default function TrackOrderPage() {
  const {
    orders,
    reviews,
    confirmOrderDelivery,
    refuseOrderDelivery,
    refreshTrackOrders,
    saveOrderReview,
    addToast,
  } = useStore();
  const { lang, isRtl, dict, localizeItem, localizeGovernorate } = useLanguage();
  const tr = dict.track;

  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('code') || '');
  const [activeSearchQuery, setActiveSearchQuery] = useState(() =>
    (searchParams.get('code') || '').trim()
  );
  const [statusFilter, setStatusFilter] = useState('all');
  const [searching, setSearching] = useState(false);

  // Barcode scanner modal state
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerTargetOrder, setScannerTargetOrder] = useState(null); // null = top-level scan, order object = scan for this specific order

  // Delivery confirmation & refusal drawer state inside an order
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);
  const [confirmMethod, setConfirmMethod] = useState('manual_code'); // 'manual_code' | 'barcode_scan'
  const [confirmationCodeInput, setConfirmationCodeInput] = useState('');
  const [scannedPayload, setScannedPayload] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [deliveryNote, setDeliveryNote] = useState('');

  const [refusingOrderId, setRefusingOrderId] = useState(null);
  const [refusalReason, setRefusalReason] = useState('');
  const [refusalError, setRefusalError] = useState('');
  const [refusalBusy, setRefusalBusy] = useState(false);

  const [reviewingOrderId, setReviewingOrderId] = useState(null);
  const [orderReviewText, setOrderReviewText] = useState('');
  const [orderReviewRating, setOrderReviewRating] = useState(5);
  const [orderReviewBusy, setOrderReviewBusy] = useState(false);

  const [addToOrderTargetId, setAddToOrderTargetId] = useState(null);
  const addToOrderTarget = useMemo(
    () => orders.find((o) => o.id === addToOrderTargetId) || null,
    [orders, addToOrderTargetId]
  );

  const handleSaveOrderReview = async (order) => {
    if (orderReviewText.trim().length < 2) {
      addToast(dict.reviews.minCommentError, 'error');
      return;
    }
    setOrderReviewBusy(true);
    try {
      await saveOrderReview(order.orderCode, {
        text: orderReviewText.trim(),
        rating: orderReviewRating,
        phone: order.customer?.phone || '',
        order,
      });
      const existing =
        order.customerReview ||
        reviews.find(
          (r) => String(r.orderCode || '').toUpperCase() === String(order.orderCode || '').toUpperCase()
        );
      addToast(existing ? dict.reviews.updatedToast : dict.reviews.publishedToast);
      setReviewingOrderId(null);
    } catch (err) {
      addToast(err?.message || dict.checkout.orderFailedToast, 'error');
    } finally {
      setOrderReviewBusy(false);
    }
  };

  const timelineSteps = useMemo(
    () => [
      { key: 'pending', label: tr.timeline.pending, icon: Clock },
      { key: 'approved', label: tr.timeline.approved, icon: CheckCircle2 },
      { key: 'shipped', label: tr.timeline.shipped, icon: Truck },
      { key: 'delivered', label: tr.timeline.delivered, icon: PackageCheck },
    ],
    [tr]
  );

  const statusTabs = useMemo(
    () => [
      { id: 'all', label: tr.tabs.all },
      { id: 'pending', label: tr.tabs.pending },
      { id: 'approved', label: tr.tabs.approved },
      { id: 'shipped', label: tr.tabs.shipped },
      { id: 'delivered', label: tr.tabs.delivered },
      { id: 'rejected', label: tr.tabs.rejected },
    ],
    [tr]
  );

  const prepareOrderConfirmation = useCallback((order, { code = '', rawScan = '', method = 'manual_code' }) => {
    setRefusingOrderId(null);
    setConfirmingOrderId(order.id);
    setConfirmMethod(method);
    setConfirmationCodeInput(code);
    setScannedPayload(rawScan);
    setConfirmError('');
    setDeliveryRating(5);
    setDeliveryNote('');
  }, []);

  // Load initial orders and handle QR deep-link (?code=PV-1001&verify=482916)
  useEffect(() => {
    let mounted = true;
    const initialCode = (searchParams.get('code') || '').trim();
    const initialVerify = (searchParams.get('verify') || searchParams.get('token') || '').trim();

    setSearching(true);
    refreshTrackOrders(initialCode)
      .then((list) => {
        if (!mounted || !initialVerify || !Array.isArray(list) || list.length === 0) return;
        const match =
          list.find((o) => String(o.orderCode).toUpperCase() === initialCode.toUpperCase()) ||
          list[0];
        if (!match) return;
        setExpandedId(match.id);
        if (match.status === 'approved' || match.status === 'shipped') {
          prepareOrderConfirmation(match, {
            code: initialVerify,
            rawScan: `${match.orderCode}-${initialVerify}`,
            method: 'barcode_scan',
          });
          addToast(tr.scanOrderFoundToast(match.orderCode));
        } else if (match.status === 'delivered') {
          addToast(tr.scanOrderDeliveredToast(match.orderCode), 'info');
        } else if (match.status === 'pending') {
          addToast(tr.scanOrderPendingToast(match.orderCode), 'info');
        }
      })
      .finally(() => {
        if (mounted) setSearching(false);
      });

    return () => {
      mounted = false;
    };
    // Run on mount with initial URL params
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrackOrders]);

  const myOrderIds = useMemo(() => new Set(orderService.getMyOrderIds()), [orders]);

  const visibleOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      return true;
    });
  }, [orders, statusFilter]);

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

  const runSearch = async (rawValue, { autoVerifyCode = '', rawScan = '', method = 'manual_code' } = {}) => {
    const cleanRaw = String(rawValue || '').trim();
    const parsed = parseOrderBarcodePayload(cleanRaw);
    const lookupTerm = parsed.orderCode || cleanRaw;
    const extractedVerify = autoVerifyCode || (parsed.orderCode ? parsed.confirmationCode : '');

    setQuery(lookupTerm);
    setActiveSearchQuery(lookupTerm);

    if (lookupTerm) {
      setSearchParams({ code: lookupTerm }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }

    setSearching(true);
    try {
      const list = await refreshTrackOrders(lookupTerm);
      if (extractedVerify && Array.isArray(list) && list.length > 0) {
        const match =
          list.find((o) => String(o.orderCode).toUpperCase() === lookupTerm.toUpperCase()) ||
          list[0];
        if (match) {
          setStatusFilter('all');
          setExpandedId(match.id);
          if (match.status === 'approved' || match.status === 'shipped') {
            prepareOrderConfirmation(match, {
              code: extractedVerify,
              rawScan: rawScan || cleanRaw,
              method,
            });
            addToast(tr.scanOrderFoundToast(match.orderCode));
          } else if (match.status === 'delivered') {
            addToast(tr.scanOrderDeliveredToast(match.orderCode), 'info');
          } else if (match.status === 'pending') {
            addToast(tr.scanOrderPendingToast(match.orderCode), 'info');
          }
        }
      } else if (rawScan && (!Array.isArray(list) || list.length === 0)) {
        addToast(tr.scanOrderNotFoundToast, 'error');
      }
      return list;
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

  const openGlobalScanner = () => {
    setScannerTargetOrder(null);
    setScannerOpen(true);
  };

  const openOrderScanner = (order) => {
    setScannerTargetOrder(order);
    setScannerOpen(true);
  };

  const handleBarcodeDetected = async (rawValue, sourceMethod) => {
    setScannerOpen(false);
    const parsed = parseOrderBarcodePayload(rawValue);

    // Case 1: Scanning for a specific order card
    if (scannerTargetOrder) {
      const targetOrder = scannerTargetOrder;
      setScannerTargetOrder(null);

      if (
        parsed.orderCode &&
        parsed.orderCode !== String(targetOrder.orderCode || '').toUpperCase()
      ) {
        addToast(tr.scanMismatchToast(parsed.orderCode, targetOrder.orderCode), 'error');
        return;
      }

      const codeToUse = parsed.confirmationCode || rawValue.trim();
      prepareOrderConfirmation(targetOrder, {
        code: codeToUse,
        rawScan: rawValue.trim(),
        method: sourceMethod === 'barcode_scan' ? 'barcode_scan' : 'manual_code',
      });
      setExpandedId(targetOrder.id);
      addToast(tr.scanCodeReadToast);
      return;
    }

    // Case 2: Top-level scanner -> find the order & open confirmation
    if (parsed.orderCode) {
      await runSearch(parsed.orderCode, {
        autoVerifyCode: parsed.confirmationCode,
        rawScan: rawValue.trim(),
        method: sourceMethod === 'barcode_scan' ? 'barcode_scan' : 'manual_code',
      });
      return;
    }

    // Case 3: Scanned/entered a plain 6-digit confirmation code at top level -> apply to currently expanded confirmable order if any
    const activeConfirmable =
      visibleOrders.find(
        (o) => o.id === expandedId && (o.status === 'shipped' || o.status === 'approved')
      ) || visibleOrders.find((o) => o.status === 'shipped' || o.status === 'approved');

    if (activeConfirmable && parsed.confirmationCode) {
      setExpandedId(activeConfirmable.id);
      prepareOrderConfirmation(activeConfirmable, {
        code: parsed.confirmationCode,
        rawScan: rawValue.trim(),
        method: 'manual_code',
      });
      addToast(tr.scanCodeReadToast);
      return;
    }

    await runSearch(rawValue.trim(), { rawScan: rawValue.trim() });
  };

  const handleConfirmDelivery = async (order) => {
    const cleanCode = confirmationCodeInput.trim();
    const cleanScan = scannedPayload.trim();

    if (!cleanCode && !cleanScan) {
      setConfirmError(tr.codeRequiredError);
      return;
    }

    setConfirmError('');
    setConfirmBusy(true);
    try {
      await confirmOrderDelivery(order.id, {
        rating: deliveryRating,
        note: deliveryNote,
        confirmationCode: cleanCode,
        scannedCode: confirmMethod === 'barcode_scan' ? cleanScan || cleanCode : '',
        verificationMethod: confirmMethod,
        actor:
          confirmMethod === 'barcode_scan'
            ? lang === 'en'
              ? 'Customer (Barcode Scan)'
              : 'العميلة (مسح الباركود)'
            : lang === 'en'
              ? 'Customer (Confirmation Code)'
              : 'العميلة (كود التأكيد)',
        isAdmin: false,
      });
      setConfirmingOrderId(null);
      setConfirmationCodeInput('');
      setScannedPayload('');
      setDeliveryNote('');
      setDeliveryRating(5);
      addToast(tr.confirmSuccessToast);
    } catch (err) {
      const msg = err?.message || tr.confirmErrorToast;
      setConfirmError(msg);
      addToast(msg, 'error');
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleRefuseDelivery = async (orderId) => {
    const clean = refusalReason.trim();
    if (clean.length < 5) {
      setRefusalError(tr.refuseMinError);
      return;
    }
    setRefusalError('');
    setRefusalBusy(true);
    try {
      await refuseOrderDelivery(orderId, {
        reason: clean,
        actor: lang === 'en' ? 'Customer (Delivery Refused)' : 'العميلة (رفض عند الاستلام)',
      });
      setRefusingOrderId(null);
      setRefusalReason('');
      addToast(tr.refuseSuccessToast, 'info');
    } catch (err) {
      setRefusalError(err?.message || tr.refuseErrorToast);
    } finally {
      setRefusalBusy(false);
    }
  };

  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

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
              <BackArrow className="w-4 h-4" />
              <span>{tr.backToStore}</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 border border-[#00B2E3]/35 px-3 py-1 text-[11px] font-bold text-[#38C6F0]">
              <span>{visibleOrders.length}</span>
              <span>{tr.ordersCount}</span>
            </span>
          </div>

          <div className="mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="text-start">
              <p
                dir="ltr"
                className={`text-[10px] tracking-[0.32em] uppercase text-[#38C6F0] font-semibold ${
                  isRtl ? 'text-right' : 'text-left'
                }`}
              >
                {tr.kicker}
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {tr.title}
              </h1>
            </div>

            {/* Integrated Exact Lookup Form + Barcode Scan Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 w-full sm:w-[340px] lg:w-[360px]"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#38C6F0] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="track-order-search"
                    name="orderQuery"
                    aria-label={tr.searchPlaceholder}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={tr.searchPlaceholder}
                    className="w-full rounded-full border border-white/15 bg-white/8 ps-11 pe-9 py-2.5 text-sm text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38C6F0] focus:bg-white/12 transition-colors"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label={tr.clearSearchAria}
                      className="absolute end-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#B8B0A4] hover:text-white"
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
                  {searching ? '...' : tr.searchBtn}
                </button>
              </form>

              <button
                type="button"
                onClick={openGlobalScanner}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-[#38C6F0]/55 bg-[#00B2E3]/18 hover:bg-[#00B2E3]/30 text-[#7DE8FF] hover:text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 transition-all active:scale-95"
              >
                <ScanBarcode className="w-4 h-4 shrink-0" />
                <span>{tr.scanBarcodeShort}</span>
              </button>
            </div>
          </div>

          {/* Gliding Status Filter Pills */}
          <div className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {statusTabs.map((tab) => {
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
            <p className="text-sm font-bold text-[#64748B]">{tr.loadingOrders}</p>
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
                ? tr.noMatchingOrders
                : statusFilter !== 'all'
                  ? tr.noStatusOrders
                  : tr.noSavedOrders}
            </p>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
              {activeSearchQuery ? tr.noMatchingHint : tr.noSavedHint}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Button variant="gold" size="sm" onClick={openGlobalScanner}>
                <ScanBarcode className="w-4 h-4" />
                <span>{tr.scanBarcodeBtn}</span>
              </Button>
              {(activeSearchQuery || statusFilter !== 'all') && (
                <Button variant="secondary" size="sm" onClick={handleClearSearch}>
                  {tr.showSavedOrders}
                </Button>
              )}
            </div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((order, idx) => {
              const statusMeta = getOrderStatusMeta(order.status, lang);
              const currentStep = getStepIndex(order.status);
              const isExpanded = expandedId === order.id;
              const isMyRecentOrder =
                myOrderIds.has(order.id) || myOrderIds.has(order.orderCode);
              const canConfirmDelivery =
                order.status === 'shipped' || order.status === 'approved';
              const isConfirmOpen = confirmingOrderId === order.id;
              const isRefuseOpen = refusingOrderId === order.id;
              const isRefusedByCustomer = String(order.rejectionReason || '').startsWith(
                'رفض عند الاستلام:'
              );
              const progressPct =
                currentStep <= 0 ? 0 : Math.min(100, Math.round((currentStep / 3) * 100));

              return (
                <motion.article
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
                    delay: Math.min(idx * 0.04, 0.2),
                    ease: LUXURY_EASE,
                  }}
                  className={`rounded-3xl bg-white border transition-all overflow-hidden ${
                    isExpanded
                      ? 'border-[#00B2E3]/60 shadow-[0_18px_45px_-22px_rgba(18,18,18,0.18)]'
                      : 'border-[#E8E1D5] hover:border-[#D6C7AF]'
                  }`}
                >
                  {/* Clickable Summary Row */}
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                    aria-expanded={isExpanded}
                    className="w-full px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 text-start hover:bg-[#F6FAFD]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden bg-[#EEF7FB] border border-[#E8E1D5] shrink-0">
                        <img
                          src={order.items[0]?.image || '/images/gosmooth-collection.jpg'}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                        {order.items.length > 1 && (
                          <span className="absolute bottom-1 end-1 rounded-md bg-[#111111]/85 text-[#38C6F0] px-1.5 py-0.2 text-[10px] font-extrabold">
                            +{order.items.length - 1}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="text-base sm:text-lg font-extrabold text-[#121212]"
                            dir="ltr"
                          >
                            {order.orderCode}
                          </span>
                          <Badge tone={statusMeta.tone}>{statusMeta.shortLabel}</Badge>
                          {isMyRecentOrder && (
                            <Badge tone="gold">
                              <Sparkles className="w-3 h-3" />
                              {tr.yourOrderBadge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-[#475569] truncate">
                          <strong className="text-[#121212]">{order.customer.fullName}</strong>
                          <span className="mx-1.5 text-[#C4BCB0]">•</span>
                          <span>{localizeGovernorate(order.customer.governorate)}</span>
                          <span className="hidden sm:inline mx-1.5 text-[#C4BCB0]">•</span>
                          <span className="hidden sm:inline text-[#64748B]">
                            {formatShortDate(order.createdAt, lang)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-end">
                        <p className="text-sm sm:text-lg font-extrabold text-[#008BB8]">
                          {formatCurrency(order.total, lang)}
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
                        <div className="p-4 sm:p-7 space-y-6 bg-[#F6FAFD]/45 text-start">
                          {/* Progress Timeline OR Rejection Notice */}
                          {order.status === 'rejected' ? (
                            <div className="rounded-2xl bg-[#FEE2E2] border border-[#FECACA] p-4 sm:p-5 flex items-start gap-3">
                              <XCircle className="w-5 h-5 text-[#991B1B] shrink-0 mt-0.5" />
                              <div>
                                <h3 className="text-sm font-extrabold text-[#991B1B]">
                                  {isRefusedByCustomer
                                    ? tr.refusedByCustomerHeading
                                    : tr.rejectedHeading}
                                </h3>
                                <p className="mt-1 text-xs sm:text-sm text-[#7F1D1D] leading-relaxed">
                                  {order.rejectionReason || tr.rejectedFallback}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-2xl bg-white border border-[#E8E1D5] p-5 sm:p-6">
                              <div className="relative">
                                <div className="hidden sm:block absolute top-5 right-8 left-8 h-[2px] bg-[#ECE5DA]">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progressPct}%` }}
                                    transition={{ duration: 0.7, ease: LUXURY_EASE }}
                                    className={`h-full ${
                                      isRtl
                                        ? 'bg-gradient-to-l from-[#00B2E3] to-[#38C6F0]'
                                        : 'bg-gradient-to-r from-[#00B2E3] to-[#38C6F0]'
                                    }`}
                                  />
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-2 relative z-10">
                                  {timelineSteps.map((step, sIdx) => {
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
                                              {tr.currentStage}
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

                          {/* Delivery Confirmation Action Card — Scan Barcode OR Enter Confirmation Code */}
                          {canConfirmDelivery && (
                            <div className="rounded-2xl bg-[#111111] text-white border border-[#00B2E3]/40 p-4 sm:p-5 space-y-4">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                                <div className="flex items-start gap-3">
                                  <span className="w-10 h-10 rounded-xl bg-[#00B2E3]/20 border border-[#00B2E3]/40 text-[#38C6F0] flex items-center justify-center shrink-0">
                                    <PackageCheck className="w-5 h-5" />
                                  </span>
                                  <div>
                                    <p className="text-sm font-extrabold text-white">
                                      {tr.deliveryPromptTitle}
                                    </p>
                                    <p className="text-xs text-[#C4BCB0] mt-0.5 leading-relaxed">
                                      {tr.deliveryPromptSub}
                                    </p>
                                  </div>
                                </div>

                                {!isConfirmOpen && !isRefuseOpen && (
                                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 shrink-0">
                                    <Button
                                      variant="gold"
                                      size="sm"
                                      onClick={() => openOrderScanner(order)}
                                      className="min-h-[42px]"
                                    >
                                      <ScanBarcode className="w-4 h-4" />
                                      <span>{tr.confirmByScanBtn}</span>
                                    </Button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        prepareOrderConfirmation(order, {
                                          code: '',
                                          rawScan: '',
                                          method: 'manual_code',
                                        })
                                      }
                                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38C6F0]/45 bg-white/8 hover:bg-white/15 text-white px-3.5 min-h-[42px] text-xs font-extrabold transition-colors"
                                    >
                                      <KeyRound className="w-4 h-4 text-[#38C6F0]" />
                                      <span>{tr.confirmByCodeBtn}</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmingOrderId(null);
                                        setRefusingOrderId(order.id);
                                        setRefusalReason('');
                                        setRefusalError('');
                                      }}
                                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FB7185]/45 bg-[#BE123C]/18 hover:bg-[#BE123C]/30 text-[#FDA4AF] px-3.5 min-h-[42px] text-xs font-extrabold transition-colors"
                                    >
                                      <XCircle className="w-4 h-4" />
                                      <span>{tr.refuseBtn}</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Confirmation Drawer (Barcode Verified OR Enter Delivery Code) */}
                              <AnimatePresence>
                                {isConfirmOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden pt-3.5 border-t border-white/12 space-y-3.5"
                                  >
                                    {confirmMethod === 'barcode_scan' &&
                                    (scannedPayload || confirmationCodeInput) ? (
                                      <div className="rounded-xl bg-[#0F766E]/25 border border-[#34D399]/45 px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
                                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#6EE7B7]">
                                          <ShieldCheck className="w-4 h-4 shrink-0" />
                                          <span>{tr.scanVerifiedBadge}</span>
                                          {confirmationCodeInput && (
                                            <span
                                              dir="ltr"
                                              className="rounded-md bg-black/30 px-2 py-0.5 font-mono text-[11px] text-white tracking-widest"
                                            >
                                              {confirmationCodeInput}
                                            </span>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => openOrderScanner(order)}
                                          className="text-[11px] font-bold text-[#7DE8FF] hover:underline"
                                        >
                                          {tr.rescanBtn}
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="space-y-2">
                                        <label className="block text-xs font-bold text-[#7DE8FF]">
                                          {tr.codeInputLabel}
                                        </label>
                                        <div className="flex flex-col sm:flex-row gap-2">
                                          <div className="relative flex-1">
                                            <KeyRound className="w-4 h-4 text-[#38C6F0] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                              type="text"
                                              dir="ltr"
                                              value={confirmationCodeInput}
                                              onChange={(e) => {
                                                setConfirmationCodeInput(e.target.value);
                                                setConfirmError('');
                                              }}
                                              placeholder={tr.codeInputPlaceholder}
                                              className="w-full rounded-xl border border-white/20 bg-white/10 ps-10 pe-3.5 py-2.5 text-sm font-mono font-extrabold tracking-widest text-white placeholder:font-sans placeholder:tracking-normal placeholder:font-normal placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38C6F0]"
                                            />
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => openOrderScanner(order)}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38C6F0]/45 bg-[#00B2E3]/18 hover:bg-[#00B2E3]/30 text-[#7DE8FF] px-3.5 py-2.5 text-xs font-extrabold transition-colors shrink-0"
                                          >
                                            <ScanBarcode className="w-4 h-4" />
                                            <span>{tr.scanBarcodeShort}</span>
                                          </button>
                                        </div>
                                      </div>
                                    )}

                                    {confirmError && (
                                      <p className="rounded-xl bg-[#BE123C]/22 border border-[#FB7185]/45 px-3 py-2 text-xs font-bold text-[#FDA4AF] flex items-center gap-1.5">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        <span>{confirmError}</span>
                                      </p>
                                    )}

                                    <div className="flex items-center justify-between flex-wrap gap-2">
                                      <span className="text-xs font-bold text-[#38C6F0]">
                                        {tr.ratingLabel}
                                      </span>
                                      <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <button
                                            key={star}
                                            type="button"
                                            onClick={() => setDeliveryRating(star)}
                                            aria-label={tr.starsAria(star)}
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
                                      placeholder={tr.notePlaceholder}
                                      className="w-full rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#38C6F0]"
                                    />

                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                      <Button
                                        variant="gold"
                                        size="sm"
                                        disabled={confirmBusy}
                                        onClick={() => handleConfirmDelivery(order)}
                                        className="min-h-[42px]"
                                      >
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>
                                          {confirmBusy ? tr.confirmingBtn : tr.confirmNowBtn}
                                        </span>
                                      </Button>
                                      <button
                                        type="button"
                                        disabled={confirmBusy}
                                        onClick={() => {
                                          setConfirmingOrderId(null);
                                          setConfirmError('');
                                        }}
                                        className="px-4 py-2 text-xs font-bold text-[#C4BCB0] hover:text-white"
                                      >
                                        {dict.meta.cancel}
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              {/* Refusal Drawer */}
                              <AnimatePresence>
                                {isRefuseOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden pt-3 border-t border-[#FB7185]/25 space-y-3"
                                  >
                                    <p className="text-xs font-extrabold text-[#FDA4AF]">
                                      {tr.refuseHeading}
                                    </p>

                                    <div className="flex flex-wrap gap-1.5">
                                      {tr.quickRefuseReasons.map((preset) => {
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
                                      placeholder={tr.refusePlaceholder}
                                      className="w-full rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FB7185]"
                                    />

                                    {refusalError && (
                                      <p className="text-xs font-bold text-[#FDA4AF]">
                                        {refusalError}
                                      </p>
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
                                        <span>
                                          {refusalBusy ? tr.refuseBusyBtn : tr.refuseConfirmBtn}
                                        </span>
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
                                        {dict.meta.cancel}
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          {/* Confirmed Delivery Receipt Banner */}
                          {order.status === 'delivered' && (
                            <div className="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start gap-2.5">
                                <CheckCircle2 className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-sm font-extrabold text-[#14532D]">
                                    {tr.deliveredBannerTitle}
                                  </p>
                                  {order.deliveredAt && (
                                    <p className="text-xs text-[#166534]">
                                      {tr.deliveredDatePrefix}{' '}
                                      {formatDateTime(order.deliveredAt, lang)}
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

                          {/* Add Extra Products to Existing Pending/Approved Order Banner */}
                          {(order.status === 'pending' || order.status === 'approved') && (
                            <div className="rounded-2xl bg-gradient-to-l from-[#EEF7FB] via-white to-[#F0FAFD] border border-[#9ADDF2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-[#00B2E3]/15 text-[#008BB8] flex items-center justify-center shrink-0">
                                  <PlusCircle className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-extrabold text-[#0B1622]">
                                    {tr.addItemsBannerTitle}
                                  </p>
                                  <p className="mt-0.5 text-[11px] sm:text-xs text-[#475569] leading-relaxed">
                                    {tr.addItemsBannerSub}
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                onClick={() => setAddToOrderTargetId(order.id)}
                                className="shrink-0 min-h-[42px]"
                              >
                                <PlusCircle className="w-4 h-4 text-[#38C6F0]" />
                                <span>{tr.addItemsBtn}</span>
                              </Button>
                            </div>
                          )}

                          {/* Customer Public Review Card (Add / Edit anytime for paid orders) */}
                          {order.status !== 'rejected' &&
                            (() => {
                              const linkedReview =
                                order.customerReview ||
                                reviews.find(
                                  (r) =>
                                    String(r.orderCode || '').toUpperCase() ===
                                    String(order.orderCode || '').toUpperCase()
                                ) ||
                                null;
                              const isEditingThisReview = reviewingOrderId === order.id;

                              return (
                                <div className="rounded-2xl bg-[#F0FAFD] border border-[#BDE7F6] p-4 space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <MessageSquareHeart className="w-4 h-4 text-[#008BB8] shrink-0" />
                                      <p className="text-xs sm:text-sm font-extrabold text-[#0B1622]">
                                        {linkedReview
                                          ? dict.reviews.orderReviewPublishedTitle
                                          : dict.reviews.orderReviewCardTitle}
                                      </p>
                                    </div>
                                    {!isEditingThisReview && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setReviewingOrderId(order.id);
                                          setOrderReviewText(linkedReview?.text || '');
                                          setOrderReviewRating(linkedReview?.rating || 5);
                                        }}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#E6F7FC] border border-[#BDE7F6] px-3 py-1.5 text-xs font-bold text-[#008BB8] transition-colors"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                        <span>
                                          {linkedReview
                                            ? dict.reviews.editOrderReviewBtn
                                            : dict.reviews.addOrderReviewBtn}
                                        </span>
                                      </button>
                                    )}
                                  </div>

                                  {linkedReview && !isEditingThisReview && (
                                    <div className="rounded-xl bg-white border border-[#DCEBF2] p-3 space-y-1.5">
                                      <div className="flex items-center gap-0.5 text-[#00B2E3]">
                                        {Array.from({ length: linkedReview.rating || 5 }).map(
                                          (_, i) => (
                                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                                          )
                                        )}
                                      </div>
                                      <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                                        "{linkedReview.text}"
                                      </p>
                                    </div>
                                  )}

                                  {!linkedReview && !isEditingThisReview && (
                                    <p className="text-xs text-[#475569]">
                                      {dict.reviews.orderReviewHint}
                                    </p>
                                  )}

                                  {isEditingThisReview && (
                                    <div className="space-y-3 pt-1">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-[#1E293B]">
                                          {dict.reviews.ratingLabel}
                                        </span>
                                        <div className="flex items-center gap-1">
                                          {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                              key={star}
                                              type="button"
                                              onClick={() => setOrderReviewRating(star)}
                                              aria-label={`${star} / 5`}
                                              className="p-0.5"
                                            >
                                              <Star
                                                className={`w-4 h-4 ${
                                                  star <= orderReviewRating
                                                    ? 'text-[#00B2E3] fill-[#00B2E3]'
                                                    : 'text-[#CBD5E1]'
                                                }`}
                                              />
                                            </button>
                                          ))}
                                        </div>
                                      </div>

                                      <textarea
                                        rows={2}
                                        maxLength={1000}
                                        value={orderReviewText}
                                        onChange={(e) => setOrderReviewText(e.target.value)}
                                        placeholder={dict.reviews.commentPlaceholder}
                                        className="w-full rounded-xl border border-[#8ADBF4] bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 resize-none"
                                      />

                                      <div className="flex items-center gap-2">
                                        <Button
                                          type="button"
                                          variant="primary"
                                          size="sm"
                                          disabled={orderReviewBusy}
                                          onClick={() => handleSaveOrderReview(order)}
                                        >
                                          <Send className="w-3.5 h-3.5 text-[#38C6F0]" />
                                          <span>
                                            {orderReviewBusy
                                              ? dict.reviews.savingBtn
                                              : linkedReview
                                                ? dict.reviews.saveBtn
                                                : dict.reviews.publishBtn}
                                          </span>
                                        </Button>
                                        <Button
                                          type="button"
                                          variant="secondary"
                                          size="sm"
                                          onClick={() => setReviewingOrderId(null)}
                                        >
                                          {dict.reviews.cancelBtn}
                                        </Button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

                          {/* 2-Column Products & Delivery Summary */}
                          <div className="grid md:grid-cols-12 gap-4">
                            <div className="md:col-span-7 rounded-2xl bg-white border border-[#E8E1D5] p-4 sm:p-5 space-y-3">
                              <h3 className="text-xs font-extrabold text-[#008BB8]">
                                {tr.orderedProducts}
                              </h3>
                              <div className="space-y-3">
                                {order.items.map((item) => {
                                  const displayName = localizeItem(item.name, item.id);
                                  return (
                                    <div
                                      key={item.id}
                                      className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                                    >
                                      <div className="flex items-center gap-3 min-w-0">
                                        <img
                                          src={item.image}
                                          alt={displayName}
                                          className="w-11 h-11 rounded-xl object-cover bg-[#F6FAFD] border border-[#E8E1D5] shrink-0"
                                        />
                                        <div className="min-w-0">
                                          <p className="font-bold text-[#121212] truncate">
                                            {displayName}
                                          </p>
                                          <p className="text-[11px] text-[#64748B]">
                                            {tr.quantityLabel} {item.quantity}
                                          </p>
                                        </div>
                                      </div>
                                      <span className="font-extrabold text-[#121212] shrink-0">
                                        {formatCurrency(item.price * item.quantity, lang)}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="pt-3 border-t border-[#E8F3F8] space-y-1 text-xs">
                                {order.discount > 0 && (
                                  <div className="flex justify-between text-[#166534] font-bold">
                                    <span>
                                      {tr.discountLabel} ({order.couponCode || tr.couponFallback})
                                    </span>
                                    <span>- {formatCurrency(order.discount, lang)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between text-[#64748B]">
                                  <span>{tr.shippingLabel}</span>
                                  <span>
                                    {order.shippingFee === 0
                                      ? tr.freeLabel
                                      : formatCurrency(order.shippingFee, lang)}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm font-extrabold text-[#121212] pt-1">
                                  <span>{tr.totalLabel}</span>
                                  <span className="text-[#008BB8]">
                                    {formatCurrency(order.total, lang)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="md:col-span-5 rounded-2xl bg-white border border-[#E8E1D5] p-4 sm:p-5 space-y-3 text-xs sm:text-sm">
                              <h3 className="text-xs font-extrabold text-[#008BB8]">
                                {tr.deliveryAndPayment}
                              </h3>
                              <div className="flex items-start gap-2.5">
                                <MapPin className="w-4 h-4 text-[#00B2E3] shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-bold text-[#121212]">
                                    {localizeGovernorate(order.customer.governorate)} —{' '}
                                    {order.customer.city}
                                  </p>
                                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                                    {order.customer.address}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 pt-1">
                                <CreditCard className="w-4 h-4 text-[#00B2E3] shrink-0" />
                                <span className="text-xs text-[#475569]">
                                  {tr.paymentLabel}{' '}
                                  <strong className="text-[#121212]">
                                    {order.payment.method === 'instapay'
                                      ? 'InstaPay'
                                      : 'Vodafone Cash'}
                                  </strong>
                                </span>
                              </div>

                              {Array.isArray(order.payment?.additionalPayments) &&
                                order.payment.additionalPayments.length > 0 && (
                                  <div className="pt-2 border-t border-[#E8F3F8] space-y-2">
                                    <p className="text-[11px] font-extrabold text-[#008BB8]">
                                      {tr.additionalPaymentsHeading} (
                                      {order.payment.additionalPayments.length})
                                    </p>
                                    {order.payment.additionalPayments.map((addon, addonIdx) => (
                                      <div
                                        key={addon.id || addonIdx}
                                        className="rounded-xl bg-[#F6FAFD] border border-[#DCEBF2] p-2.5 text-[11px] space-y-1"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-bold text-[#0F172A]">
                                            {addon.method === 'vodafone_cash'
                                              ? 'Vodafone Cash'
                                              : 'InstaPay'}
                                          </span>
                                          <span className="font-extrabold text-[#008BB8]">
                                            + {formatCurrency(addon.addedAmount, lang)}
                                          </span>
                                        </div>
                                        {addon.itemsSummary && (
                                          <p className="text-[#475569] leading-snug">
                                            {addon.itemsSummary}
                                          </p>
                                        )}
                                        {addon.addedAt && (
                                          <p className="text-[10px] text-[#64748B]">
                                            {formatDateTime(addon.addedAt, lang)}
                                          </p>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}

                              <div className="pt-2 border-t border-[#E8F3F8] text-[11px] text-[#64748B]">
                                {tr.orderDateLabel} {formatDateTime(order.createdAt, lang)}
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

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => {
          setScannerOpen(false);
          setScannerTargetOrder(null);
        }}
        onDetected={handleBarcodeDetected}
        expectedOrderCode={scannerTargetOrder?.orderCode || ''}
      />

      <AddToOrderModal
        order={addToOrderTarget}
        onClose={() => setAddToOrderTargetId(null)}
      />
    </div>
  );
}
