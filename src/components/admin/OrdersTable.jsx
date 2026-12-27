import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Eye,
  Phone,
  MapPin,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { orderService } from '../../services/orderService';
import {
  formatCurrency,
  formatShortDate,
  ORDER_STATUS_META,
} from '../../utils/formatters';

const STATUS_PILLS = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'قيد المراجعة' },
  { id: 'approved', label: 'مؤكد' },
  { id: 'shipped', label: 'مشحون' },
  { id: 'delivered', label: 'مستلم' },
  { id: 'rejected', label: 'مرفوض' },
];

export default function OrdersTable({ onReviewOrder }) {
  const { orders, settings, addToast } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [govFilter, setGovFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'all' && o.payment.method !== paymentFilter) return false;
      if (govFilter !== 'all' && o.customer.governorate !== govFilter) return false;
      if (dateFilter) {
        const orderDay = new Date(o.createdAt).toISOString().slice(0, 10);
        if (orderDay !== dateFilter) return false;
      }
      if (q) {
        const hay = `${o.orderCode} ${o.customer.fullName} ${o.customer.phone} ${o.payment.senderIdentifier}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter, paymentFilter, govFilter, dateFilter]);

  const handleExportCSV = async () => {
    try {
      const count = await orderService.exportApprovedCSV(orders);
      if (count === 0) {
        addToast('لا توجد طلبات مؤكدة أو مشحونة للتصدير حالياً', 'info');
      } else {
        addToast(`تم تصدير ${count} طلب بصيغة CSV متوافقة مع Excel`);
      }
    } catch (err) {
      addToast(err?.message || 'تعذر تصدير ملف الطلبات', 'error');
    }
  };

  const hasAdvancedFilters = paymentFilter !== 'all' || govFilter !== 'all' || Boolean(dateFilter);

  return (
    <div className="space-y-4">
      {/* Search + Quick Status Pills + Collapsible Advanced Filters */}
      <div className="rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالكود أو الاسم أو الموبايل..."
              className="w-full rounded-xl border border-[#CEE3EE] bg-[#F6FAFD] pr-10 pl-3.5 py-2.5 text-sm text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={showAdvanced || hasAdvancedFilters ? 'gold' : 'secondary'}
              size="sm"
              onClick={() => setShowAdvanced((v) => !v)}
              className="min-h-[42px] flex-1 sm:flex-initial"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>فلاتر</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleExportCSV}
              className="min-h-[42px] flex-1 sm:flex-initial"
            >
              <Download className="w-4 h-4 text-[#38C6F0]" />
              <span>تصدير Excel</span>
            </Button>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {STATUS_PILLS.map((pill) => {
            const active = statusFilter === pill.id;
            const count =
              pill.id === 'all'
                ? orders.length
                : orders.filter((o) => o.status === pill.id).length;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#0B1622] text-white'
                    : 'bg-[#EEF7FB] text-[#475569] hover:bg-[#DCEBF2]'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`text-[10px] px-1.5 rounded-full ${
                    active ? 'bg-[#00B2E3] text-white' : 'bg-white text-[#64748B]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Advanced Filters (Collapsible on Mobile & Desktop) */}
        {showAdvanced && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E8F3F8]">
            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1">طريقة الدفع</label>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full rounded-xl border border-[#CEE3EE] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0B1622]"
              >
                <option value="all">الكل</option>
                <option value="instapay">InstaPay</option>
                <option value="vodafone_cash">Vodafone Cash</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1">المحافظة</label>
              <select
                value={govFilter}
                onChange={(e) => setGovFilter(e.target.value)}
                className="w-full rounded-xl border border-[#CEE3EE] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0B1622]"
              >
                <option value="all">جميع المحافظات</option>
                {settings.shippingZones.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1">التاريخ</label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full rounded-xl border border-[#CEE3EE] bg-white px-3 py-2 text-xs sm:text-sm text-[#0B1622]"
              />
            </div>
          </div>
        )}
      </div>

      {/* MOBILE VIEW: Luxury Order Cards */}
      <div className="md:hidden space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#DCEBF2] p-8 text-center text-sm font-semibold text-[#64748B]">
            لا توجد طلبات مطابقة
          </div>
        ) : (
          filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
            return (
              <article
                key={order.id}
                className="rounded-2xl bg-white border border-[#DCEBF2] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-base text-[#0B1622]" dir="ltr">
                      {order.orderCode}
                    </span>
                    <Badge tone={meta.tone}>{meta.shortLabel}</Badge>
                  </div>
                  <span className="text-base font-extrabold text-[#008BB8]">
                    {formatCurrency(order.total)}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-[#475569]">
                  <p className="text-sm font-extrabold text-[#0B1622]">{order.customer.fullName}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 font-semibold" dir="ltr">
                      <Phone className="w-3.5 h-3.5 text-[#00B2E3]" />
                      {order.customer.phone}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-[#00B2E3]" />
                      {order.customer.governorate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8F3F8] text-xs">
                  <Badge tone="gold">
                    {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-[#64748B] font-semibold">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatShortDate(order.createdAt)}
                  </span>
                </div>

                <Button
                  variant={order.status === 'pending' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => onReviewOrder(order)}
                  className="w-full min-h-[44px]"
                >
                  <Eye className="w-4 h-4" />
                  <span>{order.status === 'pending' ? 'مراجعة الإيصال والقرار' : 'التفاصيل'}</span>
                </Button>
              </article>
            );
          })
        )}
      </div>

      {/* DESKTOP VIEW: Executive Table */}
      <div className="hidden md:block rounded-3xl bg-white border border-[#DCEBF2] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#F6FAFD] text-xs font-extrabold text-[#64748B] border-b border-[#DCEBF2]">
                <th className="py-3.5 px-4">كود الطلب</th>
                <th className="py-3.5 px-4">العميلة</th>
                <th className="py-3.5 px-4">المحافظة</th>
                <th className="py-3.5 px-4">الدفع</th>
                <th className="py-3.5 px-4">الإجمالي</th>
                <th className="py-3.5 px-4">الحالة</th>
                <th className="py-3.5 px-4">التاريخ</th>
                <th className="py-3.5 px-4 text-center">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F3F8] text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#64748B]">
                    لا توجد طلبات مطابقة
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                  return (
                    <tr key={order.id} className="hover:bg-[#F6FAFD] transition-colors">
                      <td className="py-3.5 px-4 font-extrabold text-[#0B1622]" dir="ltr">
                        {order.orderCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#0B1622]">{order.customer.fullName}</p>
                        <p className="text-xs text-[#64748B]" dir="ltr" style={{ textAlign: 'right' }}>
                          {order.customer.phone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#475569] font-semibold">
                        {order.customer.governorate}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone="gold">
                          {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[#008BB8]">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={meta.tone}>{meta.shortLabel}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#64748B]">
                        {formatShortDate(order.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Button
                          variant={order.status === 'pending' ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => onReviewOrder(order)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{order.status === 'pending' ? 'مراجعة' : 'التفاصيل'}</span>
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
