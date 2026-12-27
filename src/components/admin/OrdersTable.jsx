import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Eye,
  Printer,
  Phone,
  MapPin,
  Calendar,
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

export default function OrdersTable({ onReviewOrder, onOpenInvoice }) {
  const { orders, addToast } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.orderCode} ${o.customer.fullName} ${o.customer.phone} ${o.payment.senderIdentifier}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const handleExportCSV = async () => {
    try {
      const count = await orderService.exportApprovedCSV(orders);
      if (count === 0) {
        addToast('لا توجد طلبات مؤكدة للتصدير حالياً', 'info');
      } else {
        addToast(`تم تصدير ${count} طلب بنجاح`);
      }
    } catch (err) {
      addToast(err?.message || 'تعذر تصدير الطلبات', 'error');
    }
  };

  return (
    <div className="space-y-4">
      {/* Clean Minimal Search + Single Status Selector + Export */}
      <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] p-3.5 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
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

        <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[#CEE3EE] bg-[#F6FAFD] px-3 py-2 text-xs sm:text-sm font-bold text-[#0B1622]"
          >
            <option value="all">الكل ({orders.length})</option>
            <option value="pending">معلّق</option>
            <option value="approved">مؤكد</option>
            <option value="shipped">مشحون</option>
            <option value="delivered">مستلم</option>
            <option value="rejected">مرفوض</option>
          </select>

          <Button
            variant="gold"
            size="sm"
            onClick={handleExportCSV}
            className="min-h-[42px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
          >
            <Download className="w-4 h-4" />
            <span>تصدير Excel</span>
          </Button>
        </div>
      </div>

      {/* MOBILE VIEW: Order Cards */}
      <div className="md:hidden space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#DCEBF2] p-10 text-center text-sm font-semibold text-[#64748B]">
            لا توجد طلبات حالياً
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

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={order.status === 'pending' ? 'gold' : 'secondary'}
                    size="sm"
                    onClick={() => onReviewOrder(order)}
                    className="w-full min-h-[42px]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{order.status === 'pending' ? 'مراجعة الإيصال' : 'التفاصيل'}</span>
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onOpenInvoice?.(order)}
                    className="w-full min-h-[42px]"
                  >
                    <Printer className="w-4 h-4 text-[#00B2E3]" />
                    <span>فاتورة</span>
                  </Button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* DESKTOP VIEW: Orders Table */}
      <div className="hidden md:block rounded-3xl bg-white border border-[#DCEBF2] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#F6FAFD] text-xs font-extrabold text-[#64748B] border-b border-[#DCEBF2]">
                <th className="py-3.5 px-4">الكود</th>
                <th className="py-3.5 px-4">العميلة</th>
                <th className="py-3.5 px-4">المحافظة</th>
                <th className="py-3.5 px-4">الدفع</th>
                <th className="py-3.5 px-4">الإجمالي</th>
                <th className="py-3.5 px-4">الحالة</th>
                <th className="py-3.5 px-4">التاريخ</th>
                <th className="py-3.5 px-4 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F3F8] text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#64748B] font-semibold">
                    لا توجد طلبات حالياً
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
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <Button
                            variant={order.status === 'pending' ? 'gold' : 'secondary'}
                            size="sm"
                            onClick={() => onReviewOrder(order)}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{order.status === 'pending' ? 'مراجعة' : 'التفاصيل'}</span>
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onOpenInvoice?.(order)}
                            title="عرض وطباعة فاتورة العميلة"
                          >
                            <Printer className="w-3.5 h-3.5 text-[#00B2E3]" />
                            <span>فاتورة</span>
                          </Button>
                        </div>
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
