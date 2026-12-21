import { useMemo } from 'react';
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Award,
  ArrowLeft,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatNumber, ORDER_STATUS_META } from '../../utils/formatters';

export default function StatsOverview({ onGoToOrders, onReviewOrder }) {
  const { orders, products } = useStore();

  const stats = useMemo(() => {
    const confirmedOrders = orders.filter(
      (o) => o.status === 'approved' || o.status === 'shipped' || o.status === 'delivered'
    );
    const totalRevenue = confirmedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const approvedCount = orders.filter((o) => o.status === 'approved').length;
    const shippedCount = orders.filter((o) => o.status === 'shipped').length;
    const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
    const rejectedCount = orders.filter((o) => o.status === 'rejected').length;

    const salesMap = new Map();
    confirmedOrders.forEach((order) => {
      order.items.forEach((item) => {
        const current = salesMap.get(item.id) || {
          id: item.id,
          name: item.name,
          image: item.image,
          units: 0,
          revenue: 0,
        };
        current.units += item.quantity;
        current.revenue += item.price * item.quantity;
        salesMap.set(item.id, current);
      });
    });

    const topProducts = [...salesMap.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      totalRevenue,
      pendingCount,
      approvedCount,
      shippedCount,
      deliveredCount,
      rejectedCount,
      topProducts,
    };
  }, [orders]);

  const recentPending = useMemo(
    () => orders.filter((o) => o.status === 'pending').slice(0, 4),
    [orders]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 10),
    [products]
  );

  const KPI_CARDS = [
    {
      label: 'الإيرادات المؤكدة',
      value: formatCurrency(stats.totalRevenue),
      sub: `${stats.approvedCount + stats.shippedCount + stats.deliveredCount} طلب مؤكد`,
      icon: TrendingUp,
      accent: 'bg-[#0F172A] text-[#F5D487]',
    },
    {
      label: 'بانتظار المراجعة',
      value: formatNumber(stats.pendingCount),
      sub: 'إيصالات للمراجعة',
      icon: Clock,
      accent: 'bg-[#FEF3C7] text-[#92400E]',
    },
    {
      label: 'مؤكد / مشحون / مستلم',
      value: formatNumber(stats.approvedCount + stats.shippedCount + stats.deliveredCount),
      sub: `${stats.shippedCount} مشحون • ${stats.deliveredCount} مستلم`,
      icon: CheckCircle2,
      accent: 'bg-[#ECFDF5] text-[#166534]',
    },
    {
      label: 'طلبات مرفوضة',
      value: formatNumber(stats.rejectedCount),
      sub: 'بسبب موضّح للعميلة',
      icon: XCircle,
      accent: 'bg-[#FEE2E2] text-[#991B1B]',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Compact 2x2 KPI Grid on Mobile, 4-Col on Desktop */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2D9CC] p-3.5 sm:p-5 shadow-xs flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] sm:text-xs font-bold text-[#475569] leading-snug">
                  {card.label}
                </p>
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 ${card.accent}`}
                >
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-extrabold text-[#0F172A] break-words">
                  {card.value}
                </p>
                <p className="mt-0.5 text-[10px] sm:text-[11px] font-semibold text-[#64748B]">
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Pending Orders Requiring Action */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E2D9CC] p-4 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EFE8DE]">
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                طلبات بانتظار مراجعة الدفع
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                راجعي الإيصالات لتأكيد الطلبات بسرعة
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={onGoToOrders} className="shrink-0">
              <span>الكل</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Button>
          </div>

          {recentPending.length === 0 ? (
            <div className="py-10 text-center text-sm font-semibold text-[#64748B]">
              ممتاز! لا توجد طلبات معلّقة بانتظار المراجعة حالياً.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {recentPending.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#E2D9CC] bg-[#FAF8F5] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm text-[#0F172A]" dir="ltr">
                        {order.orderCode}
                      </span>
                      <Badge tone={ORDER_STATUS_META[order.status].tone}>
                        {ORDER_STATUS_META[order.status].shortLabel}
                      </Badge>
                      <Badge tone="sapphire">
                        {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                      </Badge>
                    </div>
                    <p className="text-sm font-bold text-[#1E293B]">
                      {order.customer.fullName} • {order.customer.governorate}
                    </p>
                    <p className="text-xs text-[#475569]">
                      الإجمالي:{' '}
                      <strong className="text-[#1D4E9E]">{formatCurrency(order.total)}</strong>
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onReviewOrder(order)}
                    className="w-full sm:w-auto min-h-[42px]"
                  >
                    مراجعة الإيصال والقرار
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Selling Products */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E2D9CC] p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-[#EFE8DE]">
              <Award className="w-5 h-5 text-[#C59B57]" />
              <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">الأكثر مبيعاً</h2>
            </div>

            {stats.topProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#64748B]">
                ستظهر بيانات الأكثر مبيعاً فور تأكيد الطلبات.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {stats.topProducts.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl bg-[#FAF8F5] border border-[#EAE2D6] p-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#0F172A] text-[#F5D487] text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-xl object-cover bg-[#EFE8DE] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#64748B]">
                        {item.units} وحدة مباعة
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-[#1D4E9E] shrink-0">
                      {formatCurrency(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#EFE8DE]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#1E293B] flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#1D4E9E]" />
                <span>حالة المخزون</span>
              </span>
              <span className="font-semibold text-[#475569]">
                {lowStockProducts.length === 0
                  ? 'كل المنتجات متوفرة بكمية آمنة'
                  : `${lowStockProducts.length} منتج بمخزون منخفض`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
