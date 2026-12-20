import { useMemo, useState } from 'react';
import { Search, Download, Eye, Filter } from 'lucide-react';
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
      addToast(`تم تصدير ${count} طلب مؤكد/مشحون بصيغة CSV متوافقة مع Excel`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="rounded-3xl bg-white border border-[#E5DACB] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#9E8D7F] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بكود الطلب، اسم العميلة، أو رقم الموبايل..."
              className="w-full rounded-xl border border-[#DDD0BC] bg-[#FAF7F2] pr-10 pl-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40 focus:bg-white"
            />
          </div>

          <Button variant="gold" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4" />
            <span>تصدير الطلبات المؤكدة (Excel / CSV)</span>
          </Button>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#F0E8DC]">
          <div>
            <label className="block text-[11px] font-bold text-[#7C6A5F] mb-1">الحالة</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="all">كل الحالات</option>
              <option value="pending">قيد مراجعة الدفع</option>
              <option value="approved">تم التأكيد</option>
              <option value="shipped">تم الشحن</option>
              <option value="rejected">مرفوض</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#7C6A5F] mb-1">طريقة الدفع</label>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="all">الكل</option>
              <option value="instapay">InstaPay</option>
              <option value="vodafone_cash">Vodafone Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#7C6A5F] mb-1">المحافظة</label>
            <select
              value={govFilter}
              onChange={(e) => setGovFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-xs sm:text-sm"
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
            <label className="block text-[11px] font-bold text-[#7C6A5F] mb-1">التاريخ</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-xs sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-white border border-[#E5DACB] shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#F0E8DC] flex items-center justify-between text-xs text-[#7C6A5F]">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Filter className="w-3.5 h-3.5 text-[#93703D]" />
            <span>النتائج: {filteredOrders.length} طلب</span>
          </span>
          {(statusFilter !== 'all' || paymentFilter !== 'all' || govFilter !== 'all' || dateFilter || search) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setPaymentFilter('all');
                setGovFilter('all');
                setDateFilter('');
              }}
              className="font-bold text-[#93703D] hover:underline"
            >
              إعادة تعيين الفلاتر
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-[#FAF7F2] text-xs font-bold text-[#7C6A5F] border-b border-[#EAE0D2]">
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
            <tbody className="divide-y divide-[#F0E8DC] text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#7C6A5F]">
                    لا توجد طلبات مطابقة لخيارات البحث الحالية
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FAF7F2]/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-extrabold text-[#2A1F1A]" dir="ltr">
                        {order.orderCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#2A1F1A]">{order.customer.fullName}</p>
                        <p className="text-xs text-[#7C6A5F]" dir="ltr" style={{ textAlign: 'right' }}>
                          {order.customer.phone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#4A3931]">{order.customer.governorate}</td>
                      <td className="py-3.5 px-4">
                        <Badge tone="sand">
                          {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[#93703D]">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={meta.tone}>{meta.shortLabel}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#7C6A5F]">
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
