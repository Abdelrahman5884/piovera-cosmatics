import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  PackageSearch,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  ArrowRight,
  MapPin,
  CreditCard,
} from 'lucide-react';
import StoreNavbar from '../components/store/StoreNavbar';
import StoreFooter from '../components/store/StoreFooter';
import CartDrawer from '../components/store/CartDrawer';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { orderService } from '../services/orderService';
import {
  formatCurrency,
  formatDateTime,
  LUXURY_EASE,
  ORDER_STATUS_META,
} from '../utils/formatters';

const STEPS = [
  { key: 'pending', label: 'استلام الطلب ومراجعة الدفع', icon: Clock },
  { key: 'approved', label: 'تم تأكيد الدفع والتجهيز', icon: CheckCircle2 },
  { key: 'shipped', label: 'تم الشحن وفي الطريق إليكِ', icon: Truck },
];

function getStepIndex(status) {
  if (status === 'pending') return 0;
  if (status === 'approved') return 1;
  if (status === 'shipped') return 2;
  return -1;
}

export default function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('code') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const performSearch = (q) => {
    const clean = q.trim();
    if (!clean) return;
    const found = orderService.findByCodeOrPhone(clean);
    setResults(found);
    setSearched(true);
  };

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ code: query.trim() });
    performSearch(query);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <StoreNavbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#7C6A5F] hover:text-[#2A1F1A]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمتجر</span>
        </Link>

        <div className="mt-6 rounded-[2rem] bg-white border border-[#E5DACB] p-6 sm:p-10 luxury-shadow">
          <div className="text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#F4EFE6] text-[#93703D] mx-auto flex items-center justify-center border border-[#E5DACB]">
              <PackageSearch className="w-7 h-7" />
            </div>
            <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#2A1F1A]">
              تتبع حالة طلبكِ
            </h1>
            <p className="mt-2 text-sm text-[#6E5C52]">
              أدخلي كود الطلب (مثال: <span dir="ltr" className="font-bold">PV-1002</span>) أو رقم
              الموبايل المسجّل في الطلب لمعرفة الحالة الفورية.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#9E8D7F] absolute right-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="كود الطلب PV-1002 أو رقم الموبايل..."
                className="w-full rounded-2xl border border-[#DDD0BC] bg-[#FAF7F2] pr-11 pl-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#B9935A]/45 focus:bg-white"
              />
            </div>
            <Button type="submit" variant="primary" size="lg">
              بحث عن الطلب
            </Button>
          </form>

          {/* Quick Demo Shortcuts */}
          <div className="mt-4 flex items-center justify-center gap-2 flex-wrap text-xs text-[#8C7A6E]">
            <span>أكواد تجريبية سريعة:</span>
            {['PV-1001', 'PV-1002', 'PV-1004', 'PV-1005'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  setSearchParams({ code: sample });
                  performSearch(sample);
                }}
                className="rounded-lg bg-[#F4EFE6] hover:bg-[#EAE0D2] px-2.5 py-1 font-bold text-[#4A3931] transition-colors"
                dir="ltr"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Search Results */}
        {searched && (
          <div className="mt-8 space-y-6">
            {results.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-white border border-[#EAE0D2] p-10 text-center"
              >
                <p className="text-base font-bold text-[#2A1F1A]">
                  لم يتم العثور على طلب مطابق لـ «{query}»
                </p>
                <p className="mt-1.5 text-sm text-[#7C6A5F]">
                  تأكدي من كتابة كود الطلب بشكل صحيح (مثل PV-1001) أو رقم الموبايل المكوّن من 11 رقم.
                </p>
              </motion.div>
            ) : (
              results.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                const currentStep = getStepIndex(order.status);

                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: LUXURY_EASE }}
                    className="rounded-3xl bg-white border border-[#E5DACB] p-6 sm:p-8 luxury-shadow space-y-6"
                  >
                    {/* Top Row */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0E8DC] pb-5">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl font-extrabold text-[#2A1F1A]" dir="ltr">
                            {order.orderCode}
                          </h2>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-[#7C6A5F]">
                          تاريخ الطلب: {formatDateTime(order.createdAt)} • باسم {order.customer.fullName}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-xs text-[#7C6A5F]">الإجمالي</p>
                        <p className="text-xl font-extrabold text-[#93703D]">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>

                    {/* Progress Stepper or Rejection Banner */}
                    {order.status === 'rejected' ? (
                      <div className="rounded-2xl bg-[#FCEAEA] border border-[#F2C4C4] p-5 flex items-start gap-3.5">
                        <XCircle className="w-6 h-6 text-[#A63A3A] shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-sm font-extrabold text-[#8E2F2F]">
                            تعذّر تأكيد الطلب (مرفوض)
                          </h3>
                          <p className="mt-1 text-sm text-[#7A2A2A] leading-relaxed">
                            {order.rejectionReason ||
                              'يرجى التواصل مع خدمة عملاء Piovera Cosmatics لمراجعة إيصال التحويل.'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-3 gap-3">
                        {STEPS.map((step, idx) => {
                          const Icon = step.icon;
                          const completed = idx <= currentStep;
                          return (
                            <div
                              key={step.key}
                              className={`rounded-2xl border p-4 flex items-center gap-3 transition-colors ${
                                completed
                                  ? 'bg-[#FAF4E8] border-[#D4B483]'
                                  : 'bg-[#FAF7F2] border-[#EAE0D2] opacity-60'
                              }`}
                            >
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                  completed
                                    ? 'bg-[#2A1F1A] text-[#E6C896]'
                                    : 'bg-[#EAE0D2] text-[#7C6A5F]'
                                }`}
                              >
                                <Icon className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-[11px] font-bold text-[#93703D]">
                                  المرحلة {idx + 1}
                                </p>
                                <p className="text-xs sm:text-sm font-bold text-[#2A1F1A]">
                                  {step.label}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Items & Shipping Info */}
                    <div className="grid md:grid-cols-2 gap-5 pt-2">
                      <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE0D2] p-4 space-y-2.5">
                        <h3 className="text-xs font-extrabold text-[#2A1F1A]">المنتجات المطلوبة</h3>
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                          >
                            <span className="text-[#4A3931]">
                              {item.name} × <strong>{item.quantity}</strong>
                            </span>
                            <span className="font-bold text-[#2A1F1A] shrink-0">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE0D2] p-4 space-y-2 text-xs sm:text-sm">
                        <h3 className="text-xs font-extrabold text-[#2A1F1A] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#93703D]" />
                          <span>بيانات التوصيل والدفع</span>
                        </h3>
                        <p className="text-[#4A3931]">
                          {order.customer.governorate} — {order.customer.city}
                        </p>
                        <p className="text-[#6E5C52]">{order.customer.address}</p>
                        <p className="text-[#6E5C52] flex items-center gap-1.5 pt-1">
                          <CreditCard className="w-3.5 h-3.5 text-[#93703D]" />
                          <span>
                            الدفع عبر:{' '}
                            <strong>
                              {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                            </strong>
                          </span>
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        )}
      </main>

      <StoreFooter />
      <CartDrawer />
    </div>
  );
}
