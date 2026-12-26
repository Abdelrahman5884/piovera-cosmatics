import { useMemo } from 'react';
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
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
      confirmedCount: confirmedOrders.length,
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

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Executive Obsidian Revenue Hero + 4 Clean Metric Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Highlighted Revenue Card */}
        <div className="lg:col-span-5 rounded-3xl bg-[#111111] text-white border border-[#00B2E3]/35 p-5 sm:p-6 luxury-shadow flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#38C6F0]">Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø¥ÙŠØ±Ø§Ø¯Ø§Øª Ø§Ù„Ù…Ø¤ÙƒØ¯Ø©</p>
              <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {formatCurrency(stats.totalRevenue)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#00B2E3]/18 border border-[#00B2E3]/35 text-[#38C6F0] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#C4BCB0]">
              Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø·Ù„Ø¨Ø§Øª Ø§Ù„Ù…Ø¤ÙƒØ¯Ø©: <strong className="text-white">{stats.confirmedCount}</strong>
            </span>
            <button
              type="button"
              onClick={onGoToOrders}
              className="inline-flex items-center gap-1 font-bold text-[#38C6F0] hover:underline"
            >
              <span>Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ø·Ù„Ø¨Ø§Øª</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2x2 Clean Metric Grid */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#64748B]">Ø¨Ø§Ù†ØªØ¸Ø§Ø± Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©</span>
              <span className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121212]">
              {formatNumber(stats.pendingCount)}
            </p>
          </div>

          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#64748B]">Ù…Ø¤ÙƒØ¯ / Ù…Ø´Ø­ÙˆÙ†</span>
              <span className="w-8 h-8 rounded-xl bg-[#E6F7FC] text-[#008BB8] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121212]">
              {formatNumber(stats.approvedCount + stats.shippedCount)}
            </p>
          </div>

          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#64748B]">ØªÙ… Ø§Ù„Ø§Ø³ØªÙ„Ø§Ù…</span>
              <span className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#166534] flex items-center justify-center shrink-0">
                <Package className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121212]">
              {formatNumber(stats.deliveredCount)}
            </p>
          </div>

          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#64748B]">Ø·Ù„Ø¨Ø§Øª Ù…Ø±ÙÙˆØ¶Ø©</span>
              <span className="w-8 h-8 rounded-xl bg-[#FEE2E2] text-[#991B1B] flex items-center justify-center shrink-0">
                <XCircle className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121212]">
              {formatNumber(stats.rejectedCount)}
            </p>
          </div>
        </div>
      </div>

      {/* Pending Queue + Best Sellers */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E8F3F8]">
            <h2 className="text-sm sm:text-base font-extrabold text-[#121212]">
              Ø·Ù„Ø¨Ø§Øª Ø¨Ø§Ù†ØªØ¸Ø§Ø± Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©
            </h2>
            <Button variant="secondary" size="sm" onClick={onGoToOrders}>
              <span>Ø¹Ø±Ø¶ Ø§Ù„ÙƒÙ„</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Button>
          </div>

          {recentPending.length === 0 ? (
            <div className="py-10 text-center text-sm font-semibold text-[#64748B]">
              Ù„Ø§ ØªÙˆØ¬Ø¯ Ø·Ù„Ø¨Ø§Øª Ù…Ø¹Ù„Ù‘Ù‚Ø© Ø­Ø§Ù„ÙŠØ§Ù‹.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {recentPending.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#EAE3D8] bg-[#F6FAFD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm text-[#121212]" dir="ltr">
                        {order.orderCode}
                      </span>
                      <Badge tone={ORDER_STATUS_META[order.status].tone}>
                        {ORDER_STATUS_META[order.status].shortLabel}
                      </Badge>
                      <Badge tone="gold">
                        {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                      </Badge>
                    </div>
                    <p className="text-sm font-bold text-[#121212]">
                      {order.customer.fullName}{' '}
                      <span className="text-[#64748B] font-semibold">â€¢ {order.customer.governorate}</span>
                    </p>
                    <p className="text-xs font-extrabold text-[#008BB8]">
                      {formatCurrency(order.total)}
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onReviewOrder(order)}
                    className="w-full sm:w-auto min-h-[42px]"
                  >
                    Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø¥ÙŠØµØ§Ù„
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-[#E8F3F8]">
              <Award className="w-5 h-5 text-[#00B2E3]" />
              <h2 className="text-sm sm:text-base font-extrabold text-[#121212]">Ø§Ù„Ø£ÙƒØ«Ø± Ù…Ø¨ÙŠØ¹Ø§Ù‹</h2>
            </div>

            {stats.topProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#64748B]">
                Ø³ØªØ¸Ù‡Ø± Ø§Ù„Ø¥Ø­ØµØ§Ø¦ÙŠØ§Øª ÙÙˆØ± ØªØ£ÙƒÙŠØ¯ Ø§Ù„Ø·Ù„Ø¨Ø§Øª.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {stats.topProducts.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl bg-[#F6FAFD] border border-[#EAE3D8] p-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#121212] text-[#38C6F0] text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-xl object-cover bg-white border border-[#E8E1D5] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold text-[#121212] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#64748B]">
                        {item.units} ÙˆØ­Ø¯Ø© Ù…Ø¨Ø§Ø¹Ø©
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-[#008BB8] shrink-0">
                      {formatCurrency(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#E8F3F8] flex items-center justify-between text-xs">
            <span className="font-bold text-[#121212]">Ø­Ø§Ù„Ø© Ø§Ù„Ù…Ø®Ø²ÙˆÙ†</span>
            <span className="font-semibold text-[#64748B]">
              {lowStockProducts.length === 0
                ? 'Ø§Ù„Ù…Ø®Ø²ÙˆÙ† Ø¢Ù…Ù† Ø¨Ø§Ù„ÙƒØ§Ù…Ù„'
                : `${lowStockProducts.length} Ù…Ù†ØªØ¬ Ø¨Ù…Ø®Ø²ÙˆÙ† Ù…Ù†Ø®ÙØ¶`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
