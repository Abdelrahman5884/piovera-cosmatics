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
      (o) => o.status === 'approved' || o.status === 'shipped'
    );
    const totalRevenue = confirmedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const approvedCount = orders.filter((o) => o.status === 'approved').length;
    const shippedCount = orders.filter((o) => o.status === 'shipped').length;
    const rejectedCount = orders.filter((o) => o.status === 'rejected').length;

    // Top selling products/bundles from confirmed & shipped orders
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
      label: 'إجمالي الإيرادات المؤكدة',
      value: formatCurrency(stats.totalRevenue),
      sub: `${stats.approvedCount + stats.shippedCount} طلب مؤكد ومشحون`,
      icon: TrendingUp,
      accent: 'bg-[#2A1F1A] text-[#E6C896]',
    },
    {
      label: 'طلبات قيد مراجعة الدفع',
      value: formatNumber(stats.pendingCount),
      sub: 'بانتظار مراجعة الإيصال',
      icon: Clock,
      accent: 'bg-[#FDF3DF] text-[#9A6816]',
    },
    {
      label: 'طلبات مؤكدة ومشحونة',
      value: formatNumber(stats.approvedCount + stats.shippedCount),
      sub: `${stats.approvedCount} مؤكد • ${stats.shippedCount} مشحون`,
      icon: CheckCircle2,
      accent: 'bg-[#E9EFE8] text-[#3B593B]',
    },
    {
      label: 'طلبات مرفوضة',
      value: formatNumber(stats.rejectedCount),
      sub: 'مرفوضة مع سبب موضّح للعميلة',
      icon: XCircle,
      accent: 'bg-[#FCEAEA] text-[#A63A3A]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl bg-white border border-[#E5DACB] p-5 shadow-xs flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-semibold text-[#7C6A5F]">{card.label}</p>
                <p className="mt-2 text-2xl font-extrabold text-[#2A1F1A]">{card.value}</p>
                <p className="mt-1 text-[11px] text-[#8C7A6E]">{card.sub}</p>
              </div>
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${card.accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Pending Orders Requiring Action */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E5DACB] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F0E8DC]">
            <div>
              <h2 className="text-base font-extrabold text-[#2A1F1A]">
                طلبات بانتظار مراجعة الدفع
              </h2>
              <p className="text-xs text-[#7C6A5F]">
                راجعي إيصالات InstaPay و Vodafone Cash لتأكيد الطلبات بسرعة
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={onGoToOrders}>
              <span>عرض الكل</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Button>
          </div>

          {recentPending.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#7C6A5F]">
              ممتاز! لا توجد طلبات معلّقة بانتظار المراجعة حالياً.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {recentPending.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#EAE0D2] bg-[#FAF7F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm text-[#2A1F1A]" dir="ltr">
                        {order.orderCode}
                      </span>
                      <Badge tone={ORDER_STATUS_META[order.status].tone}>
                        {ORDER_STATUS_META[order.status].shortLabel}
                      </Badge>
                      <Badge tone="sand">
                        {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#4A3931]">
                      {order.customer.fullName} • {order.customer.governorate}
                    </p>
                    <p className="text-xs text-[#7C6A5F]">
                      الإجمالي: <strong className="text-[#93703D]">{formatCurrency(order.total)}</strong>
                    </p>
                  </div>

                  <Button variant="primary" size="sm" onClick={() => onReviewOrder(order)}>
                    مراجعة الإيصال والقرار
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Selling Products */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E5DACB] p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-[#F0E8DC]">
              <Award className="w-5 h-5 text-[#B9935A]" />
              <h2 className="text-base font-extrabold text-[#2A1F1A]">الأكثر مبيعاً</h2>
            </div>

            {stats.topProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#7C6A5F]">
                ستظهر بيانات الأكثر مبيعاً فور تأكيد الطلبات.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {stats.topProducts.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl bg-[#FAF7F2] border border-[#EAE0D2] p-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#2A1F1A] text-[#E6C896] text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-11 rounded-xl object-cover bg-[#EAE0D2] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#2A1F1A] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#7C6A5F]">
                        {item.units} وحدة مباعة
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-[#93703D] shrink-0">
                      {formatCurrency(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Notice */}
          <div className="mt-5 pt-4 border-t border-[#F0E8DC]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#4A3931] flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#93703D]" />
                <span>حالة المخزون</span>
              </span>
              <span className="text-[#7C6A5F]">
                {lowStockProducts.length === 0
                  ? 'جميع المنتجات متوفرة بكمية آمنة'
                  : `${lowStockProducts.length} منتج بمخزون منخفض`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
