import { useMemo, useState } from 'react';
import { Search, Download, Eye, Filter, Phone, MapPin, Calendar } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { orderService } from '../../services/orderService';
import {
  formatCurrency,
  formatShortDate,
  ORDER_STATUS_META,
} from '../../utils/formatters';

export default function OrdersTable({ onReviewOrder }) {
  const { orders, settings, addToast } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [govFilter, setGovFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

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

  const handleExportCSV = () => {
    const count = orderService.exportApprovedCSV(orders);
    if (count === 0) {
      addToast('لا توجد طلبات مؤكدة أو مشحونة للتصدير حالياً', 'info');
    } else {
      addToast(`تم تصدير ${count} طلب بصيغة CSV متوافقة مع Excel`);
    }
  };

  const hasFilters =
    statusFilter !== 'all' || paymentFilter !== 'all' || govFilter !== 'all' || dateFilter || search;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Controls & Filters Card */}
      <div className="rounded-3xl bg-white border border-[#E2D9CC] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بكود الطلب، الاسم، أو الموبايل..."
              className="w-full rounded-xl border border-[#D8CEC0] bg-[#FAF8F5] pr-10 pl-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/35 focus:bg-white"
            />
          </div>

          <Button
            variant="gold"
            size="sm"
            onClick={handleExportCSV}
            className="w-full sm:w-auto min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            <span>تصدير الطلبات المؤكدة (Excel)</span>
          </Button>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-3 border-t border-[#EFE8DE]">
          <div>
            <label className="block text-[11px] font-bold text-[#475569] mb-1">الحالة</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-[#D8CEC0] bg-white px-2.5 py-2 text-xs sm:text-sm font-semibold text-[#0F172A]"
            >
              <option value="all">كل الحالات</option>
              <option value="pending">قيد مراجعة الدفع</option>
              <option value="approved">تم التأكيد</option>
              <option value="shipped">تم الشحن</option>
              <option value="delivered">تم الاستلام</option>
              <option value="rejected">مرفوض</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#475569] mb-1">طريقة الدفع</label>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full rounded-xl border border-[#D8CEC0] bg-white px-2.5 py-2 text-xs sm:text-sm font-semibold text-[#0F172A]"
            >
              <option value="all">الكل</option>
              <option value="instapay">InstaPay</option>
              <option value="vodafone_cash">Vodafone Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#475569] mb-1">المحافظة</label>
            <select
              value={govFilter}
              onChange={(e) => setGovFilter(e.target.value)}
              className="w-full rounded-xl border border-[#D8CEC0] bg-white px-2.5 py-2 text-xs sm:text-sm font-semibold text-[#0F172A]"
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
            <label className="block text-[11px] font-bold text-[#475569] mb-1">التاريخ</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-xl border border-[#D8CEC0] bg-white px-2.5 py-2 text-xs sm:text-sm text-[#0F172A]"
            />
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between px-1 text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0F172A]">
          <Filter className="w-3.5 h-3.5 text-[#1D4E9E]" />
          <span>النتائج: {filteredOrders.length} طلب</span>
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
              setPaymentFilter('all');
              setGovFilter('all');
              setDateFilter('');
            }}
            className="font-bold text-[#1D4E9E] hover:underline"
          >
            إعادة تعيين الفلاتر
          </button>
        )}
      </div>

      {/* MOBILE VIEW: Clean Stacked Order Cards (Zero horizontal table scrolling!) */}
      <div className="md:hidden space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E2D9CC] p-8 text-center text-sm font-semibold text-[#64748B]">
            لا توجد طلبات مطابقة لخيارات البحث الحالية
          </div>
        ) : (
          filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
            return (
              <article
                key={order.id}
                className="rounded-2xl bg-white border border-[#E2D9CC] p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-base text-[#0F172A]" dir="ltr">
                      {order.orderCode}
                    </span>
                    <Badge tone={meta.tone}>{meta.shortLabel}</Badge>
                  </div>
                  <span className="text-base font-extrabold text-[#1D4E9E]">
                    {formatCurrency(order.total)}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-[#334155]">
                  <p className="text-sm font-extrabold text-[#0F172A]">{order.customer.fullName}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 font-semibold" dir="ltr">
                      <Phone className="w-3.5 h-3.5 text-[#1D4E9E]" />
                      {order.customer.phone}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-[#1D4E9E]" />
                      {order.customer.governorate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE8DE] text-xs">
                  <Badge tone="sapphire">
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
                  <span>
                    {order.status === 'pending' ? 'مراجعة الإيصال واتخاذ قرار' : 'عرض تفاصيل الطلب'}
                  </span>
                </Button>
              </article>
            );
          })
        )}
      </div>

      {/* DESKTOP VIEW: Structured Table */}
      <div className="hidden md:block rounded-3xl bg-white border border-[#E2D9CC] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] text-xs font-extrabold text-[#475569] border-b border-[#E2D9CC]">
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
            <tbody className="divide-y divide-[#EFE8DE] text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#64748B]">
                    لا توجد طلبات مطابقة لخيارات البحث الحالية
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                  return (
                    <tr key={order.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="py-3.5 px-4 font-extrabold text-[#0F172A]" dir="ltr">
                        {order.orderCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#0F172A]">{order.customer.fullName}</p>
                        <p className="text-xs text-[#64748B]" dir="ltr" style={{ textAlign: 'right' }}>
                          {order.customer.phone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#334155] font-semibold">
                        {order.customer.governorate}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone="sapphire">
                          {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[#1D4E9E]">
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
