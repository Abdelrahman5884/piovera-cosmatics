import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  PackageSearch,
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
  LUXURY_EASE,
  ORDER_STATUS_META,
} from '../utils/formatters';

const STEPS = [
  { key: 'pending', label: 'مراجعة الدفع', icon: Clock },
  { key: 'approved', label: 'تأكيد وتجهيز', icon: CheckCircle2 },
  { key: 'shipped', label: 'تم الشحن', icon: Truck },
  { key: 'delivered', label: 'تم الاستلام', icon: PackageCheck },
];

const STATUS_TABS = [
  { id: 'all', label: 'كل الطلبات' },
  { id: 'pending', label: 'قيد المراجعة' },
  { id: 'approved', label: 'تم التأكيد' },
  { id: 'shipped', label: 'تم الشحن' },
  { id: 'delivered', label: 'تم الاستلام' },
  { id: 'rejected', label: 'مرفوض' },
];

function getStepIndex(status) {
  if (status === 'pending') return 0;
  if (status === 'approved') return 1;
  if (status === 'shipped') return 2;
  if (status === 'delivered') return 3;
  return -1;
}

export default function TrackOrderPage() {
  const { orders, confirmOrderDelivery, addToast } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('code') || '');
  const [statusFilter, setStatusFilter] = useState('all');

  // Inline delivery confirmation box state
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [deliveryNote, setDeliveryNote] = useState('');

  const myOrderIds = useMemo(() => new Set(orderService.getMyOrderIds()), [orders]);

  // Show ALL orders right away — search & status tabs filter them live with zero friction!
  const visibleOrders = useMemo(() => {
    const clean = query.trim().toLowerCase();
    const digitsOnly = clean.replace(/\D/g, '');

    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!clean) return true;

      const codeMatch = o.orderCode.toLowerCase().includes(clean);
      const nameMatch = (o.customer.fullName || '').toLowerCase().includes(clean);
      const govMatch = (o.customer.governorate || '').toLowerCase().includes(clean);
      const phoneMatch =
        digitsOnly.length >= 3 &&
        (o.customer.phone.replace(/\D/g, '').includes(digitsOnly) ||
          (o.customer.backupPhone || '').replace(/\D/g, '').includes(digitsOnly));

      return codeMatch || nameMatch || govMatch || phoneMatch;
    });
  }, [orders, query, statusFilter]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ code: val.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleConfirmDelivery = (orderId) => {
    confirmOrderDelivery(orderId, {
      rating: deliveryRating,
      note: deliveryNote,
      actor: 'العميلة (تأكيد استلام)',
    });
    setConfirmingOrderId(null);
    setDeliveryNote('');
    setDeliveryRating(5);
    addToast('شكراً لكِ! تم تأكيد استلام الطلب بنجاح 🎉');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <StoreNavbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-14">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#475569] hover:text-[#121212]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمتجر</span>
        </Link>

        {/* Header + Optional Live Search + Status Filter Tabs */}
        <div className="mt-4 rounded-3xl bg-white border border-[#E2D9CC] p-5 sm:p-8 luxury-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FBF6EC] text-[#9A7432] flex items-center justify-center border border-[#E7D5AE] shrink-0">
                <PackageSearch className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-3xl font-extrabold text-[#121212]">
                  تتبع الطلبات وتأكيد الاستلام
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                  كل طلباتك ظاهرة بالأسفل مباشرة بدون الحاجة لإدخال كود — ويمكنكِ البحث بالاسم أو
                  رقم الموبايل أو تأكيد استلام طلبك بضغطة واحدة.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FAF8F5] border border-[#E2D9CC] px-3.5 py-2 text-xs font-extrabold text-[#121212] self-start sm:self-center shrink-0">
              <span>إجمالي الطلبات:</span>
              <span className="text-[#9A7432] text-sm">{visibleOrders.length}</span>
            </div>
          </div>

          {/* Instant Filter Search Bar (Optional) */}
          <div className="mt-5 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute right-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="ابحثي اختيارياً بكود الطلب (PV-1001) أو رقم الموبايل أو الاسم..."
              className="w-full rounded-2xl border border-[#D8CEC0] bg-[#FAF8F5] pr-11 pl-10 py-3 text-sm font-medium text-[#121212] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#B8924A]/40 focus:bg-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                aria-label="مسح البحث"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#64748B] hover:bg-[#EFE8DE]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Status Filter Pills */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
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
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#121212] text-white shadow-xs'
                      : 'bg-[#F3EFE8] text-[#1E293B] hover:bg-[#E6DDD0]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      active ? 'bg-white/20 text-[#F5D487]' : 'bg-white text-[#475569]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Orders List — Always Visible Immediately */}
        <div className="mt-6 space-y-5">
          {visibleOrders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white border border-[#E2D9CC] p-10 text-center space-y-3"
            >
              <p className="text-base font-extrabold text-[#121212]">
                لا توجد طلبات مطابقة للبحث الحالي
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  handleQueryChange('');
                  setStatusFilter('all');
                }}
              >
                عرض جميع الطلبات
              </Button>
            </motion.div>
          ) : (
            visibleOrders.map((order, orderIdx) => {
              const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
              const currentStep = getStepIndex(order.status);
              const isMyRecentOrder = myOrderIds.has(order.id);
              const canConfirmDelivery =
                order.status === 'shipped' || order.status === 'approved';
              const isConfirmOpen = confirmingOrderId === order.id;

              return (
                <motion.article
                  key={order.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: Math.min(orderIdx * 0.05, 0.25), ease: LUXURY_EASE }}
                  className={`rounded-3xl bg-white border p-4 sm:p-7 luxury-shadow space-y-5 ${
                    isMyRecentOrder ? 'border-[#B8924A]/50 ring-2 ring-[#B8924A]/15' : 'border-[#E2D9CC]'
                  }`}
                >
                  {/* Top Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE8DE] pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-lg sm:text-xl font-extrabold text-[#121212]" dir="ltr">
                          {order.orderCode}
                        </h2>
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                        {isMyRecentOrder && (
                          <Badge tone="sapphire">
                            <Sparkles className="w-3 h-3" />
                            طلبك الأخير
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[#475569]">
                        <strong className="text-[#121212]">{order.customer.fullName}</strong> •{' '}
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between bg-[#FAF8F5] sm:bg-transparent rounded-2xl px-3.5 py-2 sm:p-0 border sm:border-0 border-[#EFE8DE]">
                      <span className="text-xs font-bold text-[#64748B]">الإجمالي</span>
                      <span className="text-lg sm:text-xl font-extrabold text-[#9A7432]">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>

                  {/* 4-Stage Visual Progress Stepper OR Rejection Alert */}
                  {order.status === 'rejected' ? (
                    <div className="rounded-2xl bg-[#FEE2E2] border border-[#FECACA] p-4 flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-[#991B1B] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-extrabold text-[#991B1B]">
                          تعذّر تأكيد الطلب (مرفوض)
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#7F1D1D] leading-relaxed">
                          {order.rejectionReason ||
                            'يرجى التواصل مع خدمة عملاء Piovera Cosmatics لمراجعة إيصال التحويل.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        const completed = idx <= currentStep;
                        const isCurrent = idx === currentStep;
                        return (
                          <div
                            key={step.key}
                            className={`rounded-2xl border p-3 flex items-center gap-2.5 transition-all ${
                              completed
                                ? isCurrent
                                  ? 'bg-[#FBF6EC] border-[#B8924A]/60 shadow-2xs'
                                  : 'bg-[#F8FAFC] border-[#CBD5E1]'
                                : 'bg-[#FAF8F5] border-[#EAE2D6] opacity-55'
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                completed
                                  ? idx === 3
                                    ? 'bg-[#166534] text-white'
                                    : 'bg-[#121212] text-[#DFC07A]'
                                  : 'bg-[#E6DDD0] text-[#64748B]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold text-[#64748B]">مرحلة {idx + 1}</p>
                              <p className="text-xs font-extrabold text-[#121212] leading-snug">
                                {step.label}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Confirm Order Received Box (Available for Shipped / Approved orders) */}
                  {canConfirmDelivery && (
                    <div className="rounded-2xl bg-gradient-to-l from-[#ECFDF5] to-[#F0FDF4] border border-[#86EFAC] p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <PackageCheck className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-extrabold text-[#14532D]">
                              هل وصلكِ الطلب واستلمتيه بالفعل؟
                            </p>
                            <p className="text-xs text-[#166534] mt-0.5">
                              اضغطي على تأكيد الاستلام لإغلاق الطلب بنجاح وتسجيل تقييمك السريع.
                            </p>
                          </div>
                        </div>

                        {!isConfirmOpen && (
                          <Button
                            variant="sage"
                            size="sm"
                            onClick={() => {
                              setConfirmingOrderId(order.id);
                              setDeliveryRating(5);
                              setDeliveryNote('');
                            }}
                            className="w-full sm:w-auto min-h-[42px] shrink-0"
                          >
                            <PackageCheck className="w-4 h-4" />
                            <span>تأكيد استلام الطلب ✓</span>
                          </Button>
                        )}
                      </div>

                      <AnimatePresence>
                        {isConfirmOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden pt-2 border-t border-[#BBF7D0] space-y-3"
                          >
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <span className="text-xs font-bold text-[#14532D]">
                                قيّمي تجربة التوصيل والتغليف:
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
                                          ? 'fill-[#D97706] text-[#D97706]'
                                          : 'text-[#CBD5E1]'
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
                              className="w-full rounded-xl border border-[#86EFAC] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#121212] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/40"
                            />

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <Button
                                variant="sage"
                                size="sm"
                                onClick={() => handleConfirmDelivery(order.id)}
                                className="min-h-[42px]"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>تأكيد الاستلام الآن</span>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmingOrderId(null)}
                                className="min-h-[42px]"
                              >
                                إلغاء
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Delivered Confirmation Banner */}
                  {order.status === 'delivered' && (
                    <div className="rounded-2xl bg-[#ECFDF5] border border-[#86EFAC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-extrabold text-[#14532D]">
                            تم تأكيد استلام هذا الطلب بنجاح 🎉
                          </p>
                          {order.deliveredAt && (
                            <p className="text-xs text-[#166534]">
                              بتاريخ: {formatDateTime(order.deliveredAt)}
                            </p>
                          )}
                          {order.deliveryNote && (
                            <p className="mt-1 text-xs font-semibold text-[#14532D]">
                              ملاحظتك: "{order.deliveryNote}"
                            </p>
                          )}
                        </div>
                      </div>
                      {order.deliveryRating > 0 && (
                        <div className="flex items-center gap-0.5 text-[#D97706] shrink-0">
                          {Array.from({ length: order.deliveryRating }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Ordered Items & Shipping Details */}
                  <div className="grid md:grid-cols-2 gap-4 pt-1">
                    <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE2D6] p-4 space-y-2.5">
                      <h3 className="text-xs font-extrabold text-[#121212]">المنتجات المطلوبة</h3>
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-9 h-9 rounded-lg object-cover bg-white border border-[#E2D9CC] shrink-0"
                            />
                            <span className="text-[#1E293B] font-semibold truncate">
                              {item.name} × <strong>{item.quantity}</strong>
                            </span>
                          </div>
                          <span className="font-extrabold text-[#121212] shrink-0">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE2D6] p-4 space-y-2 text-xs sm:text-sm">
                      <h3 className="text-xs font-extrabold text-[#121212] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#9A7432]" />
                        <span>بيانات التوصيل والدفع</span>
                      </h3>
                      <p className="text-[#121212] font-bold">
                        {order.customer.governorate} — {order.customer.city}
                      </p>
                      <p className="text-[#475569] leading-relaxed">{order.customer.address}</p>
                      <p className="text-[#334155] flex items-center gap-1.5 pt-1">
                        <CreditCard className="w-3.5 h-3.5 text-[#9A7432]" />
                        <span>
                          الدفع عبر:{' '}
                          <strong className="text-[#121212]">
                            {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                          </strong>
                        </span>
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
      </main>

      <StoreFooter />
      <CartDrawer />
    </div>
  );
}
