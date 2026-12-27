import { useMemo, useState } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Download,
  Package,
  Receipt,
  PieChart,
  BarChart3,
  Edit3,
  Trash2,
  Check,
  X,
  Repeat,
  AlertCircle,
  Smartphone,
  Landmark,
  Calculator,
  Megaphone,
  Box,
  Truck,
  Layers,
  Building2,
  MoreHorizontal,
  ArrowLeft,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { useStore } from '../../context/StoreContext';
import { COST_CATEGORIES, COST_CATEGORY_MAP, costService } from '../../services/costService';
import { formatCurrency, formatNumber, formatShortDate } from '../../utils/formatters';

const COST_PRESETS = [
  { title: 'إعلانات ممولة', category: 'ads' },
  { title: 'تغليف وصناديق', category: 'packaging' },
  { title: 'مصاريف شحن', category: 'shipping' },
  { title: 'شراء خامات', category: 'inventory' },
  { title: 'مصاريف تشغيل', category: 'operations' },
];

const CATEGORY_ICONS = {
  ads: Megaphone,
  packaging: Box,
  shipping: Truck,
  inventory: Layers,
  operations: Building2,
  other: MoreHorizontal,
};

const EMPTY_COST_FORM = {
  title: '',
  category: 'ads',
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  isRecurring: false,
  notes: '',
};

function toDayKey(input) {
  if (!input) return '';
  const str = String(input);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function formatAxisLabel(dayKey) {
  try {
    const [y, m, d] = dayKey.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return dt.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  } catch {
    return dayKey;
  }
}

export default function StatsOverview({ onGoToOrders }) {
  const {
    orders,
    products,
    costs,
    createCost,
    updateCost,
    deleteCost,
    updateProduct,
    addToast,
  } = useStore();

  // Control Hub tab: 'costs' | 'products' | 'statement'
  const [controlTab, setControlTab] = useState('costs');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Add / Edit Cost Modal
  const [costModalOpen, setCostModalOpen] = useState(false);
  const [editingCostId, setEditingCostId] = useState(null);
  const [costForm, setCostForm] = useState(EMPTY_COST_FORM);
  const [savingCost, setSavingCost] = useState(false);

  // Inline product unit cost editing
  const [editingUnitCostId, setEditingUnitCostId] = useState(null);
  const [editingUnitCostVal, setEditingUnitCostVal] = useState('');
  const [savingUnitCost, setSavingUnitCost] = useState(false);

  // Timeline active day (tap on mobile / hover on desktop)
  const [selectedDayKey, setSelectedDayKey] = useState(null);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const finance = useMemo(() => {
    let grossProductSales = 0;
    let totalDiscounts = 0;
    let collectedShipping = 0;
    let totalRevenue = 0;
    let totalCogs = 0;
    let confirmedCount = 0;
    let pendingCount = 0;
    let pendingValue = 0;
    let rejectedCount = 0;
    let rejectedValue = 0;

    const paymentChannels = {
      instapay: { label: 'InstaPay', amount: 0, count: 0 },
      vodafone_cash: { label: 'Vodafone Cash', amount: 0, count: 0 },
    };

    const productSalesMap = new Map();
    const dailyMap = new Map();

    const ensureDay = (dayKey) => {
      if (!dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, { day: dayKey, revenue: 0, cogs: 0, expenses: 0 });
      }
      return dailyMap.get(dayKey);
    };

    orders.forEach((order) => {
      const orderTotal = Number(order.total) || 0;

      if (order.status === 'pending') {
        pendingCount += 1;
        pendingValue += orderTotal;
        return;
      }

      if (order.status === 'rejected') {
        rejectedCount += 1;
        rejectedValue += orderTotal;
        return;
      }

      confirmedCount += 1;
      grossProductSales += Number(order.subtotal) || 0;
      totalDiscounts += Number(order.discount) || 0;
      collectedShipping += Number(order.shippingFee) || 0;
      totalRevenue += orderTotal;

      const methodKey = order.payment?.method === 'instapay' ? 'instapay' : 'vodafone_cash';
      paymentChannels[methodKey].amount += orderTotal;
      paymentChannels[methodKey].count += 1;

      const dayKey = toDayKey(order.createdAt);
      const dayBucket = dayKey ? ensureDay(dayKey) : null;
      if (dayBucket) dayBucket.revenue += orderTotal;

      let orderCogs = 0;
      (order.items || []).forEach((item) => {
        const qty = Math.max(1, Number(item.quantity) || 1);
        const itemRevenue = (Number(item.price) || 0) * qty;

        if (item.isBundle && Array.isArray(item.bundleProductIds) && item.bundleProductIds.length > 0) {
          let bundleUnitCost = 0;
          const componentProducts = item.bundleProductIds
            .map((pid) => productMap.get(pid))
            .filter(Boolean);
          const componentRetailSum = componentProducts.reduce(
            (s, p) => s + (Number(p.price) || 0),
            0
          );

          item.bundleProductIds.forEach((pid) => {
            const prod = productMap.get(pid);
            const uCost = Number(prod?.costPrice) || 0;
            bundleUnitCost += uCost;

            if (prod) {
              const share =
                componentRetailSum > 0
                  ? (Number(prod.price) || 0) / componentRetailSum
                  : 1 / item.bundleProductIds.length;
              const entry = productSalesMap.get(pid) || { unitsSold: 0, revenue: 0, cogs: 0 };
              entry.unitsSold += qty;
              entry.revenue += itemRevenue * share;
              entry.cogs += uCost * qty;
              productSalesMap.set(pid, entry);
            }
          });

          orderCogs += bundleUnitCost * qty;
        } else {
          const prod = productMap.get(item.id);
          const uCost = Number(prod?.costPrice) || 0;
          orderCogs += uCost * qty;

          const entry = productSalesMap.get(item.id) || { unitsSold: 0, revenue: 0, cogs: 0 };
          entry.unitsSold += qty;
          entry.revenue += itemRevenue;
          entry.cogs += uCost * qty;
          productSalesMap.set(item.id, entry);
        }
      });

      totalCogs += orderCogs;
      if (dayBucket) dayBucket.cogs += orderCogs;
    });

    let totalOperatingCosts = 0;
    let recurringMonthlyCosts = 0;
    const categoryTotals = {};
    COST_CATEGORIES.forEach((c) => {
      categoryTotals[c.id] = 0;
    });

    costs.forEach((cost) => {
      const amt = Number(cost.amount) || 0;
      totalOperatingCosts += amt;
      if (cost.isRecurring) recurringMonthlyCosts += amt;
      const catKey = COST_CATEGORY_MAP[cost.category] ? cost.category : 'other';
      categoryTotals[catKey] += amt;

      const dayKey = toDayKey(cost.date);
      if (dayKey) {
        ensureDay(dayKey).expenses += amt;
      }
    });

    const totalAllCosts = totalCogs + totalOperatingCosts;
    const grossProfit = totalRevenue - totalCogs;
    const netProfit = totalRevenue - totalAllCosts;
    const grossMarginPct =
      totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 1000) / 10 : 0;
    const netMarginPct =
      totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 1000) / 10 : 0;
    const roiPct =
      totalAllCosts > 0 ? Math.round((netProfit / totalAllCosts) * 1000) / 10 : 0;
    const avgOrderValue = confirmedCount > 0 ? Math.round(totalRevenue / confirmedCount) : 0;
    const avgOrderProfit = confirmedCount > 0 ? Math.round(netProfit / confirmedCount) : 0;

    let inventoryCostValue = 0;
    let inventoryRetailValue = 0;
    let zeroCostProductsCount = 0;

    const productBreakdown = products
      .map((p) => {
        const price = Number(p.price) || 0;
        const costPrice = Number(p.costPrice) || 0;
        const stock = Number(p.stock) || 0;
        const unitProfit = price - costPrice;
        const marginPct = price > 0 ? Math.round((unitProfit / price) * 1000) / 10 : 0;

        inventoryCostValue += costPrice * stock;
        inventoryRetailValue += price * stock;
        if (costPrice <= 0) zeroCostProductsCount += 1;

        const sales = productSalesMap.get(p.id) || { unitsSold: 0, revenue: 0, cogs: 0 };
        const revenue = Math.round(sales.revenue);
        const cogs = Math.round(sales.cogs);

        return {
          id: p.id,
          name: p.name,
          image: p.image,
          size: p.size,
          stock,
          price,
          costPrice,
          unitProfit,
          marginPct,
          unitsSold: sales.unitsSold,
          revenue,
          cogs,
          profit: revenue - cogs,
        };
      })
      .sort((a, b) => b.profit - a.profit || b.revenue - a.revenue);

    const costSegments = [
      ...(totalCogs > 0
        ? [
            {
              id: 'cogs',
              label: 'تكلفة البضاعة',
              amount: Math.round(totalCogs),
              color: '#007CA3',
            },
          ]
        : []),
      ...COST_CATEGORIES.map((cat) => ({
        id: cat.id,
        label: cat.label,
        amount: Math.round(categoryTotals[cat.id] || 0),
        color: cat.color,
      })).filter((seg) => seg.amount > 0),
    ].sort((a, b) => b.amount - a.amount);

    const timeline = [...dailyMap.values()]
      .sort((a, b) => a.day.localeCompare(b.day))
      .slice(-10)
      .map((d) => {
        const totalCost = Math.round(d.cogs + d.expenses);
        const rev = Math.round(d.revenue);
        return {
          day: d.day,
          label: formatAxisLabel(d.day),
          revenue: rev,
          totalCost,
          cogs: Math.round(d.cogs),
          expenses: Math.round(d.expenses),
          net: rev - totalCost,
        };
      });

    return {
      grossProductSales: Math.round(grossProductSales),
      totalDiscounts: Math.round(totalDiscounts),
      collectedShipping: Math.round(collectedShipping),
      totalRevenue: Math.round(totalRevenue),
      totalCogs: Math.round(totalCogs),
      totalOperatingCosts: Math.round(totalOperatingCosts),
      recurringMonthlyCosts: Math.round(recurringMonthlyCosts),
      totalAllCosts: Math.round(totalAllCosts),
      grossProfit: Math.round(grossProfit),
      netProfit: Math.round(netProfit),
      grossMarginPct,
      netMarginPct,
      roiPct,
      confirmedCount,
      pendingCount,
      pendingValue: Math.round(pendingValue),
      rejectedCount,
      rejectedValue: Math.round(rejectedValue),
      avgOrderValue,
      avgOrderProfit,
      inventoryCostValue: Math.round(inventoryCostValue),
      inventoryRetailValue: Math.round(inventoryRetailValue),
      zeroCostProductsCount,
      paymentChannels,
      categoryTotals,
      costSegments,
      productBreakdown,
      timeline,
    };
  }, [orders, costs, products, productMap]);

  const activeDay = useMemo(() => {
    if (finance.timeline.length === 0) return null;
    if (selectedDayKey) {
      const found = finance.timeline.find((t) => t.day === selectedDayKey);
      if (found) return found;
    }
    return finance.timeline[finance.timeline.length - 1];
  }, [finance.timeline, selectedDayKey]);

  const openAddCost = (preset = null) => {
    setEditingCostId(null);
    setCostForm({
      ...EMPTY_COST_FORM,
      date: new Date().toISOString().slice(0, 10),
      ...(preset ? { title: preset.title, category: preset.category } : {}),
    });
    setCostModalOpen(true);
  };

  const openEditCost = (cost) => {
    setEditingCostId(cost.id);
    setCostForm({
      title: cost.title || '',
      category: cost.category || 'other',
      amount: String(cost.amount ?? ''),
      date: toDayKey(cost.date) || new Date().toISOString().slice(0, 10),
      isRecurring: Boolean(cost.isRecurring),
      notes: cost.notes || '',
    });
    setCostModalOpen(true);
  };

  const handleSaveCost = async (e) => {
    e.preventDefault();
    const amountNum = Number(costForm.amount);
    if (!costForm.title.trim() || !amountNum || amountNum <= 0) {
      addToast('أدخل اسم التكلفة ومبلغاً أكبر من صفر', 'error');
      return;
    }

    setSavingCost(true);
    try {
      const payload = {
        title: costForm.title.trim(),
        category: costForm.category,
        amount: amountNum,
        date: costForm.date || new Date().toISOString().slice(0, 10),
        isRecurring: Boolean(costForm.isRecurring),
        notes: costForm.notes.trim(),
      };

      if (editingCostId) {
        await updateCost(editingCostId, payload);
        addToast('تم تحديث التكلفة');
      } else {
        await createCost(payload);
        addToast('تمت إضافة التكلفة');
      }
      setCostModalOpen(false);
    } catch (err) {
      addToast(err?.message || 'تعذر حفظ التكلفة', 'error');
    } finally {
      setSavingCost(false);
    }
  };

  const handleDeleteCost = async (id) => {
    try {
      await deleteCost(id);
      setConfirmDeleteId(null);
      addToast('تم حذف التكلفة');
    } catch (err) {
      addToast(err?.message || 'تعذر حذف التكلفة', 'error');
    }
  };

  const startEditUnitCost = (prod) => {
    setEditingUnitCostId(prod.id);
    setEditingUnitCostVal(String(prod.costPrice ?? 0));
  };

  const saveUnitCost = async (id) => {
    const val = Math.max(0, Number(editingUnitCostVal) || 0);
    setSavingUnitCost(true);
    try {
      await updateProduct(id, { costPrice: val });
      setEditingUnitCostId(null);
      addToast('تم تحديث تكلفة المنتج');
    } catch (err) {
      addToast(err?.message || 'تعذر تحديث التكلفة', 'error');
    } finally {
      setSavingUnitCost(false);
    }
  };

  const handleExportReport = () => {
    costService.exportFinancialReportCSV({
      periodLabel: 'التقرير المالي',
      summary: finance,
      costs,
      productBreakdown: finance.productBreakdown,
    });
    addToast('تم تصدير التقرير المالي');
  };

  const modalPreviewNetProfit = useMemo(() => {
    const entered = Math.max(0, Number(costForm.amount) || 0);
    if (!editingCostId) return finance.netProfit - entered;
    const prev = costs.find((c) => c.id === editingCostId);
    const prevAmt = Number(prev?.amount) || 0;
    return finance.netProfit + prevAmt - entered;
  }, [costForm.amount, editingCostId, costs, finance.netProfit]);

  const donutData = useMemo(() => {
    const total = finance.costSegments.reduce((s, item) => s + item.amount, 0);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const slices = finance.costSegments.map((seg) => {
      const ratio = total > 0 ? seg.amount / total : 0;
      const dash = ratio * circumference;
      const slice = {
        ...seg,
        pct: Math.round(ratio * 1000) / 10,
        dashArray: `${dash} ${circumference - dash}`,
        dashOffset: -offset,
      };
      offset += dash;
      return slice;
    });

    return { total, radius, circumference, slices };
  }, [finance.costSegments]);

  const maxTimelineVal = useMemo(() => {
    const vals = finance.timeline.flatMap((t) => [t.revenue, t.totalCost]);
    return Math.max(100, ...vals);
  }, [finance.timeline]);

  const isProfitPositive = finance.netProfit >= 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Clean Action Bar (No Cluttered Period Filters) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
            ملخص الماليات
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#87A3BC]">
            الأرباح والتكاليف من البيانات الحقيقية
          </p>
        </div>

        <div className="grid grid-cols-[1fr_auto] sm:flex items-center gap-2 shrink-0">
          <Button
            variant="gold"
            size="sm"
            onClick={() => openAddCost()}
            className="min-h-[42px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8] hover:from-[#009FC9] hover:to-[#007CA3] whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>إضافة تكلفة</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportReport}
            className="min-h-[42px] whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#00B2E3] dark:text-[#38C6F0] shrink-0" />
            <span>تصدير CSV</span>
          </Button>
        </div>
      </div>

      {/* Zero-Cost Product Quick Reminder */}
      {finance.zeroCostProductsCount > 0 && (
        <div className="rounded-2xl bg-[#E6F7FC] dark:bg-[#00B2E3]/14 border border-[#9ADDF2] dark:border-[#00B2E3]/35 px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B1622] dark:text-[#EAF5FC] min-w-0">
            <AlertCircle className="w-4 h-4 text-[#008BB8] dark:text-[#38C6F0] shrink-0" />
            <span className="truncate">
              {finance.zeroCostProductsCount} منتجات بدون تكلفة قطعة
            </span>
          </div>
          <button
            type="button"
            onClick={() => setControlTab('products')}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#007CA3] dark:text-[#38C6F0] hover:underline shrink-0"
          >
            <span>تحديد التكلفة</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Row 1: Net Profit Hero + 2x2 KPI Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4">
        {/* Net Profit Hero Card */}
        <div className="relative overflow-hidden lg:col-span-5 rounded-2xl sm:rounded-3xl bg-gradient-to-bl from-[#0B1622] via-[#0F2A42] to-[#006B8F] text-white border border-[#00B2E3]/35 p-4 sm:p-6 shadow-[0_22px_50px_-24px_rgba(0,115,153,0.55)] flex flex-col justify-between gap-4 sm:gap-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -left-16 w-48 h-48 rounded-full bg-[#38C6F0]/20 blur-3xl"
          />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-xs font-bold text-[#7DDDF9]">صافي الربح</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] sm:text-[11px] font-extrabold ${
                    isProfitPositive
                      ? 'bg-[#00B2E3]/25 text-[#7DDDF9] border border-[#38C6F0]/40'
                      : 'bg-[#BE123C]/30 text-[#FECDD3] border border-[#FDA4AF]/40'
                  }`}
                >
                  {isProfitPositive ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span>{finance.netMarginPct}%</span>
                </span>
              </div>

              <p className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                {formatCurrency(finance.netProfit)}
              </p>

              <p className="mt-1 text-[11.5px] sm:text-xs text-[#B6E6F6]">
                مجمل الربح:{' '}
                <strong className="text-white">{formatCurrency(finance.grossProfit)}</strong>
              </p>
            </div>

            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#00B2E3]/20 border border-[#38C6F0]/40 text-[#38C6F0] flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-1 sm:gap-2 rounded-2xl bg-white/8 border border-white/12 p-2.5 sm:p-3 text-center">
            <div className="min-w-0 px-0.5">
              <span className="block text-[9.5px] sm:text-[10.5px] font-bold text-[#9BDDF5] truncate">
                الإيرادات
              </span>
              <span className="mt-0.5 block text-[11px] sm:text-sm font-extrabold text-white whitespace-nowrap">
                {formatCurrency(finance.totalRevenue)}
              </span>
            </div>
            <div className="min-w-0 border-x border-white/12 px-1">
              <span className="block text-[9.5px] sm:text-[10.5px] font-bold text-[#9BDDF5] truncate">
                البضاعة
              </span>
              <span className="mt-0.5 block text-[11px] sm:text-sm font-extrabold text-[#7DDDF9] whitespace-nowrap">
                − {formatCurrency(finance.totalCogs)}
              </span>
            </div>
            <div className="min-w-0 px-0.5">
              <span className="block text-[9.5px] sm:text-[10.5px] font-bold text-[#9BDDF5] truncate">
                المصروفات
              </span>
              <span className="mt-0.5 block text-[11px] sm:text-sm font-extrabold text-[#7DDDF9] whitespace-nowrap">
                − {formatCurrency(finance.totalOperatingCosts)}
              </span>
            </div>
          </div>

          <div className="relative z-10 pt-2.5 sm:pt-3 border-t border-white/12 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#B6E6F6]">
              العائد (ROI): <strong className="text-white">{finance.roiPct}%</strong>
            </span>
            <button
              type="button"
              onClick={() => openAddCost()}
              className="inline-flex items-center gap-1 rounded-xl bg-[#00B2E3] hover:bg-[#38C6F0] text-white px-3 py-1.5 text-xs font-extrabold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة كوست</span>
            </button>
          </div>
        </div>

        {/* 2x2 Compact KPI Cards */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {/* Card 1: Revenue */}
          <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] p-3.5 sm:p-5 shadow-[0_10px_28px_-22px_rgba(0,139,184,0.22)] flex flex-col justify-between gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[11px] sm:text-xs font-bold text-[#64748B] dark:text-[#87A3BC]">
                  الإيرادات
                </span>
                <p className="mt-1 text-lg sm:text-[26px] font-extrabold text-[#0B1622] dark:text-[#F2F9FD] leading-tight">
                  {formatCurrency(finance.totalRevenue)}
                </p>
              </div>
              <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#E6F7FC] dark:bg-[#00B2E3]/15 text-[#008BB8] dark:text-[#38C6F0] border border-[#CBE8F5] dark:border-[#00B2E3]/30 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
            </div>
            <div className="pt-2 border-t border-[#EEF7FB] dark:border-[#1A3147] flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 text-[10.5px] sm:text-[11.5px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
              <span>
                <strong className="text-[#0B1622] dark:text-[#F2F9FD]">
                  {formatNumber(finance.confirmedCount)}
                </strong>{' '}
                طلب مؤكد
              </span>
              <span>
                متوسط: <strong className="text-[#008BB8] dark:text-[#38C6F0]">{formatCurrency(finance.avgOrderValue)}</strong>
              </span>
            </div>
          </div>

          {/* Card 2: Product COGS */}
          <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] p-3.5 sm:p-5 shadow-[0_10px_28px_-22px_rgba(0,139,184,0.22)] flex flex-col justify-between gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[11px] sm:text-xs font-bold text-[#64748B] dark:text-[#87A3BC]">
                  تكلفة البضاعة
                </span>
                <p className="mt-1 text-lg sm:text-[26px] font-extrabold text-[#0B1622] dark:text-[#F2F9FD] leading-tight">
                  {formatCurrency(finance.totalCogs)}
                </p>
              </div>
              <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#EEF7FB] dark:bg-[#132538] text-[#0F3D5E] dark:text-[#7DDDF9] border border-[#DCEBF2] dark:border-[#213D58] flex items-center justify-center shrink-0">
                <Package className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
            </div>
            <div className="pt-2 border-t border-[#EEF7FB] dark:border-[#1A3147] flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 text-[10.5px] sm:text-[11.5px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
              <span>
                خصومات: <strong className="text-[#0B1622] dark:text-[#F2F9FD]">{formatCurrency(finance.totalDiscounts)}</strong>
              </span>
              <button
                type="button"
                onClick={() => setControlTab('products')}
                className="font-extrabold text-[#008BB8] dark:text-[#38C6F0] hover:underline text-right"
              >
                تعديل ←
              </button>
            </div>
          </div>

          {/* Card 3: Expenses */}
          <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] p-3.5 sm:p-5 shadow-[0_10px_28px_-22px_rgba(0,139,184,0.22)] flex flex-col justify-between gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[11px] sm:text-xs font-bold text-[#64748B] dark:text-[#87A3BC]">
                  المصروفات
                </span>
                <p className="mt-1 text-lg sm:text-[26px] font-extrabold text-[#0B1622] dark:text-[#F2F9FD] leading-tight">
                  {formatCurrency(finance.totalOperatingCosts)}
                </p>
              </div>
              <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#E6F7FC] dark:bg-[#00B2E3]/15 text-[#00B2E3] dark:text-[#38C6F0] border border-[#CBE8F5] dark:border-[#00B2E3]/30 flex items-center justify-center shrink-0">
                <Receipt className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
            </div>
            <div className="pt-2 border-t border-[#EEF7FB] dark:border-[#1A3147] flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 text-[10.5px] sm:text-[11.5px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
              <span>
                <strong className="text-[#0B1622] dark:text-[#F2F9FD]">{formatNumber(costs.length)}</strong> بنود
              </span>
              <span>
                ثابت شهرياً:{' '}
                <strong className="text-[#008BB8] dark:text-[#38C6F0]">
                  {formatCurrency(finance.recurringMonthlyCosts)}
                </strong>
              </span>
            </div>
          </div>

          {/* Card 4: Inventory */}
          <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] p-3.5 sm:p-5 shadow-[0_10px_28px_-22px_rgba(0,139,184,0.22)] flex flex-col justify-between gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[11px] sm:text-xs font-bold text-[#64748B] dark:text-[#87A3BC]">
                  المخزون
                </span>
                <p className="mt-1 text-lg sm:text-[26px] font-extrabold text-[#0B1622] dark:text-[#F2F9FD] leading-tight">
                  {formatCurrency(finance.inventoryCostValue)}
                </p>
              </div>
              <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#EEF7FB] dark:bg-[#132538] text-[#007CA3] dark:text-[#38C6F0] border border-[#DCEBF2] dark:border-[#213D58] flex items-center justify-center shrink-0">
                <Calculator className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
            </div>
            <div className="pt-2 border-t border-[#EEF7FB] dark:border-[#1A3147] flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 text-[10.5px] sm:text-[11.5px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
              <span>
                بالبيع: <strong className="text-[#0B1622] dark:text-[#F2F9FD]">{formatCurrency(finance.inventoryRetailValue)}</strong>
              </span>
              {finance.pendingValue > 0 ? (
                <button
                  type="button"
                  onClick={onGoToOrders}
                  className="font-bold text-[#008BB8] dark:text-[#38C6F0] hover:underline text-right"
                >
                  معلّق: {formatCurrency(finance.pendingValue)}
                </button>
              ) : (
                <span className="text-[#008BB8] dark:text-[#38C6F0] font-bold">معلّق: 0 ج.م</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Cash Flow Chart */}
        <div className="lg:col-span-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] p-4 sm:p-6 shadow-[0_12px_30px_-24px_rgba(0,139,184,0.2)] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-[#EEF7FB] dark:border-[#1A3147]">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#E6F7FC] dark:bg-[#00B2E3]/15 text-[#008BB8] dark:text-[#38C6F0] flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                التدفق المالي
              </h2>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-bold text-[#475569] dark:text-[#9BB5CA]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00B2E3]" />
                الإيرادات
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0F3D5E] dark:bg-[#7DDDF9]" />
                التكاليف
              </span>
            </div>
          </div>

          {finance.timeline.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-bold text-[#64748B] dark:text-[#87A3BC]">
                لا توجد بيانات مالية بعد
              </p>
              <p className="text-xs text-[#94A3B8] dark:text-[#66829B]">
                سيظهر الرسم البياني فور تأكيد الطلبات أو إضافة تكاليف
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {activeDay && (
                <div className="rounded-2xl bg-[#F4FAFD] dark:bg-[#132538] border border-[#DCEBF2] dark:border-[#1E3852] px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                    {activeDay.label}
                  </span>
                  <div className="grid grid-cols-3 sm:flex items-center gap-2 sm:gap-4 text-[11px] sm:text-xs">
                    <span className="font-bold text-[#008BB8] dark:text-[#38C6F0] whitespace-nowrap">
                      إيراد: {formatCurrency(activeDay.revenue)}
                    </span>
                    <span className="font-bold text-[#0F3D5E] dark:text-[#9FDDF5] whitespace-nowrap">
                      تكلفة: {formatCurrency(activeDay.totalCost)}
                    </span>
                    <span
                      className={`font-extrabold whitespace-nowrap ${
                        activeDay.net >= 0
                          ? 'text-[#0D9488] dark:text-[#34D399]'
                          : 'text-[#BE123C] dark:text-[#FDA4AF]'
                      }`}
                    >
                      صافي: {formatCurrency(activeDay.net)}
                    </span>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
                <div className="h-[190px] sm:h-[215px] min-w-full w-max flex items-end justify-around gap-2 sm:gap-3 pt-3 border-b border-[#DCEBF2] dark:border-[#1E3852]">
                  {finance.timeline.map((item) => {
                    const revH = Math.max(
                      item.revenue > 0 ? 10 : 3,
                      Math.round((item.revenue / maxTimelineVal) * 100)
                    );
                    const costH = Math.max(
                      item.totalCost > 0 ? 10 : 3,
                      Math.round((item.totalCost / maxTimelineVal) * 100)
                    );
                    const isFocused = activeDay?.day === item.day;

                    return (
                      <button
                        key={item.day}
                        type="button"
                        onClick={() => setSelectedDayKey(item.day)}
                        onMouseEnter={() => setSelectedDayKey(item.day)}
                        className={`min-w-[54px] flex-1 max-w-[78px] h-full flex flex-col justify-end items-center gap-1.5 rounded-t-2xl px-1.5 pt-2 transition-colors focus:outline-none ${
                          isFocused
                            ? 'bg-[#E6F7FC]/85 dark:bg-[#00B2E3]/15'
                            : 'hover:bg-[#F4FAFD] dark:hover:bg-[#132538]'
                        }`}
                      >
                        <div className="w-full flex-1 flex items-end justify-center gap-1 sm:gap-1.5">
                          <div
                            style={{ height: `${revH}%` }}
                            className="w-3.5 sm:w-5 rounded-t-lg bg-gradient-to-t from-[#008BB8] to-[#38C6F0] transition-all duration-500"
                          />
                          <div
                            style={{ height: `${costH}%` }}
                            className="w-3.5 sm:w-5 rounded-t-lg bg-gradient-to-t from-[#0B1622] to-[#1E4E6E] dark:from-[#2C5B7D] dark:to-[#7DDDF9] transition-all duration-500"
                          />
                        </div>
                        <span
                          className={`text-[10px] sm:text-[11px] font-bold pb-1.5 whitespace-nowrap ${
                            isFocused
                              ? 'text-[#007CA3] dark:text-[#38C6F0]'
                              : 'text-[#475569] dark:text-[#9BB5CA]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cost Distribution Donut + Payment Channels */}
        <div className="lg:col-span-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] p-4 sm:p-6 shadow-[0_12px_30px_-24px_rgba(0,139,184,0.2)] flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#EEF7FB] dark:border-[#1A3147]">
              <span className="w-9 h-9 rounded-xl bg-[#E6F7FC] dark:bg-[#00B2E3]/15 text-[#008BB8] dark:text-[#38C6F0] flex items-center justify-center shrink-0">
                <PieChart className="w-4 h-4" />
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                توزيع التكاليف
              </h2>
            </div>

            {donutData.total === 0 ? (
              <div className="py-8 text-center text-xs font-semibold text-[#64748B] dark:text-[#87A3BC]">
                لا توجد تكاليف مسجلة بعد
              </div>
            ) : (
              <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
                <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                    <circle
                      cx="70"
                      cy="70"
                      r={donutData.radius}
                      fill="none"
                      className="stroke-[#EEF7FB] dark:stroke-[#183047]"
                      strokeWidth="16"
                    />
                    {donutData.slices.map((slice) => (
                      <circle
                        key={slice.id}
                        cx="70"
                        cy="70"
                        r={donutData.radius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth="16"
                        strokeDasharray={slice.dashArray}
                        strokeDashoffset={slice.dashOffset}
                        strokeLinecap="butt"
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                    <span className="text-[10px] font-bold text-[#64748B] dark:text-[#87A3BC]">
                      الإجمالي
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                      {formatCurrency(donutData.total)}
                    </span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2">
                  {donutData.slices.slice(0, 5).map((slice) => (
                    <div
                      key={slice.id}
                      className="flex items-center justify-between gap-2 text-[11.5px] sm:text-xs"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="font-bold text-[#334155] dark:text-[#C5D8E8] truncate">
                          {slice.label}
                        </span>
                      </span>
                      <span className="shrink-0 font-extrabold text-[#0B1622] dark:text-[#F2F9FD] whitespace-nowrap">
                        {formatCurrency(slice.amount)}{' '}
                        <span className="text-[10.5px] font-bold text-[#64748B] dark:text-[#87A3BC]">
                          ({slice.pct}%)
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#EEF7FB] dark:border-[#1A3147] space-y-3">
            <h3 className="text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">وسائل الدفع</h3>
            {(['instapay', 'vodafone_cash']).map((key) => {
              const ch = finance.paymentChannels[key];
              const pct =
                finance.totalRevenue > 0
                  ? Math.round((ch.amount / finance.totalRevenue) * 100)
                  : 0;
              const Icon = key === 'instapay' ? Landmark : Smartphone;

              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#0B1622] dark:text-[#EAF5FC] min-w-0">
                      <Icon className="w-3.5 h-3.5 text-[#00B2E3] dark:text-[#38C6F0] shrink-0" />
                      <span className="truncate">{ch.label}</span>
                      <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#87A3BC] shrink-0">
                        ({ch.count})
                      </span>
                    </span>
                    <span className="font-extrabold text-[#008BB8] dark:text-[#38C6F0] shrink-0 whitespace-nowrap">
                      {formatCurrency(ch.amount)}{' '}
                      <span className="text-[#64748B] dark:text-[#87A3BC] font-bold">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EEF7FB] dark:bg-[#172C42] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        key === 'instapay'
                          ? 'bg-gradient-to-l from-[#00B2E3] to-[#38C6F0]'
                          : 'bg-gradient-to-l from-[#0B1622] to-[#007CA3] dark:from-[#1D4F72] dark:to-[#38C6F0]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Financial Control Hub (Clean, Zero Excessive Filtering) */}
      <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] shadow-[0_14px_34px_-24px_rgba(0,139,184,0.22)] overflow-hidden">
        <div className="p-3 sm:px-6 sm:pt-4 sm:pb-3.5 border-b border-[#DCEBF2] dark:border-[#1E3852] bg-[#F8FCFE] dark:bg-[#122436] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setControlTab('costs')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl px-2 sm:px-4 py-2.5 text-[11.5px] sm:text-sm font-extrabold transition-all ${
                controlTab === 'costs'
                  ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white shadow-xs'
                  : 'bg-white dark:bg-[#0F1E2E] text-[#475569] dark:text-[#BDD3E4] hover:text-[#0B1622] dark:hover:text-white border border-[#DCEBF2] dark:border-[#1E3852]'
              }`}
            >
              <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">التكاليف</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] sm:text-[11px] shrink-0 ${
                  controlTab === 'costs'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#007CA3] dark:text-[#38C6F0]'
                }`}
              >
                {costs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setControlTab('products')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl px-2 sm:px-4 py-2.5 text-[11.5px] sm:text-sm font-extrabold transition-all ${
                controlTab === 'products'
                  ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white shadow-xs'
                  : 'bg-white dark:bg-[#0F1E2E] text-[#475569] dark:text-[#BDD3E4] hover:text-[#0B1622] dark:hover:text-white border border-[#DCEBF2] dark:border-[#1E3852]'
              }`}
            >
              <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">المنتجات</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] sm:text-[11px] shrink-0 ${
                  controlTab === 'products'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#007CA3] dark:text-[#38C6F0]'
                }`}
              >
                {products.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setControlTab('statement')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl px-2 sm:px-4 py-2.5 text-[11.5px] sm:text-sm font-extrabold transition-all ${
                controlTab === 'statement'
                  ? 'bg-gradient-to-l from-[#00B2E3] to-[#008BB8] text-white shadow-xs'
                  : 'bg-white dark:bg-[#0F1E2E] text-[#475569] dark:text-[#BDD3E4] hover:text-[#0B1622] dark:hover:text-white border border-[#DCEBF2] dark:border-[#1E3852]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">قائمة الدخل</span>
            </button>
          </div>

          {controlTab === 'costs' && (
            <Button
              variant="gold"
              size="sm"
              onClick={() => openAddCost()}
              className="w-full sm:w-auto min-h-[42px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة تكلفة</span>
            </Button>
          )}
        </div>

        {/* TAB 1: Costs Ledger (Direct & Clean — No Cluttered Filter Pills) */}
        {controlTab === 'costs' && (
          <div className="p-3.5 sm:p-6 space-y-4">
            {costs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#CBE8F5] dark:border-[#213E59] bg-[#F6FAFD] dark:bg-[#132538] py-12 px-4 text-center space-y-3">
                <p className="text-sm font-bold text-[#475569] dark:text-[#BDD3E4]">
                  لا توجد تكاليف مسجلة حتى الآن
                </p>
                <Button variant="gold" size="sm" onClick={() => openAddCost()}>
                  <Plus className="w-4 h-4" />
                  <span>إضافة أول تكلفة</span>
                </Button>
              </div>
            ) : (
              <>
                {/* Mobile Cost Cards */}
                <div className="md:hidden space-y-2.5">
                  {costs.map((cost) => {
                    const cat = COST_CATEGORY_MAP[cost.category] || COST_CATEGORY_MAP.other;
                    const CatIcon = CATEGORY_ICONS[cost.category] || MoreHorizontal;
                    const confirming = confirmDeleteId === cost.id;

                    return (
                      <div
                        key={cost.id}
                        className="rounded-2xl border border-[#DCEBF2] dark:border-[#1E3852] bg-[#F8FCFE] dark:bg-[#132538] p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap mb-1">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#007CA3] dark:text-[#38C6F0] px-2.5 py-0.5 text-[10.5px] font-bold">
                                <CatIcon className="w-3 h-3" />
                                <span>{cat.label}</span>
                              </span>
                              {cost.isRecurring && (
                                <Badge tone="info" className="!text-[10.5px]">
                                  <Repeat className="w-3 h-3" />
                                  شهري
                                </Badge>
                              )}
                            </div>
                            <p className="text-[13.5px] font-extrabold text-[#0B1622] dark:text-[#F2F9FD] leading-snug">
                              {cost.title}
                            </p>
                            {cost.notes && (
                              <p className="text-xs text-[#64748B] dark:text-[#87A3BC] mt-0.5 leading-relaxed">
                                {cost.notes}
                              </p>
                            )}
                          </div>
                          <span className="text-[15px] font-extrabold text-[#008BB8] dark:text-[#38C6F0] shrink-0 whitespace-nowrap">
                            {formatCurrency(cost.amount)}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-[#DCEBF2] dark:border-[#1E3852] flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
                            {formatShortDate(cost.date)}
                          </span>

                          {confirming ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteCost(cost.id)}
                                className="rounded-xl bg-[#BE123C] text-white px-3 py-1.5 text-xs font-bold"
                              >
                                حذف
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] text-[#475569] dark:text-[#BDD3E4] px-3 py-1.5 text-xs font-bold"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditCost(cost)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] text-xs font-bold text-[#008BB8] dark:text-[#38C6F0]"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>تعديل</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(cost.id)}
                                className="p-2 rounded-xl bg-[#FFF1F2] dark:bg-[#BE123C]/18 border border-[#FECDD3] dark:border-[#FB7185]/35 text-[#BE123C] dark:text-[#FDA4AF]"
                                aria-label="حذف"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Cost Table */}
                <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#DCEBF2] dark:border-[#1E3852]">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="bg-[#F4FAFD] dark:bg-[#132538] text-xs font-extrabold text-[#64748B] dark:text-[#87A3BC] border-b border-[#DCEBF2] dark:border-[#1E3852]">
                        <th className="py-3 px-4">البند</th>
                        <th className="py-3 px-4">التصنيف</th>
                        <th className="py-3 px-4">النوع</th>
                        <th className="py-3 px-4">التاريخ</th>
                        <th className="py-3 px-4">القيمة</th>
                        <th className="py-3 px-4 text-center">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF7FB] dark:divide-[#1A3147] text-sm">
                      {costs.map((cost) => {
                        const cat = COST_CATEGORY_MAP[cost.category] || COST_CATEGORY_MAP.other;
                        const CatIcon = CATEGORY_ICONS[cost.category] || MoreHorizontal;
                        const confirming = confirmDeleteId === cost.id;

                        return (
                          <tr
                            key={cost.id}
                            className="hover:bg-[#F8FCFE] dark:hover:bg-[#14283D] transition-colors"
                          >
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#0B1622] dark:text-[#F2F9FD]">
                                {cost.title}
                              </p>
                              {cost.notes && (
                                <p className="text-xs text-[#64748B] dark:text-[#87A3BC] mt-0.5 line-clamp-1">
                                  {cost.notes}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#007CA3] dark:text-[#38C6F0] px-3 py-1 text-xs font-bold whitespace-nowrap">
                                <CatIcon className="w-3.5 h-3.5" />
                                <span>{cat.label}</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              {cost.isRecurring ? (
                                <Badge tone="info">
                                  <Repeat className="w-3 h-3" />
                                  شهري
                                </Badge>
                              ) : (
                                <Badge tone="neutral">مرة واحدة</Badge>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-xs font-semibold text-[#64748B] dark:text-[#87A3BC] whitespace-nowrap">
                              {formatShortDate(cost.date)}
                            </td>
                            <td className="py-3.5 px-4 font-extrabold text-[#008BB8] dark:text-[#38C6F0] whitespace-nowrap">
                              {formatCurrency(cost.amount)}
                            </td>
                            <td className="py-3.5 px-4">
                              {confirming ? (
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCost(cost.id)}
                                    className="rounded-lg bg-[#BE123C] hover:bg-[#9F1239] text-white px-2.5 py-1 text-xs font-bold"
                                  >
                                    حذف
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="rounded-lg bg-[#F1F5F9] dark:bg-[#1A3147] text-[#475569] dark:text-[#BDD3E4] px-2.5 py-1 text-xs font-bold"
                                  >
                                    إلغاء
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openEditCost(cost)}
                                    className="p-2 rounded-xl text-[#008BB8] dark:text-[#38C6F0] hover:bg-[#E6F7FC] dark:hover:bg-[#00B2E3]/18 transition-colors"
                                    title="تعديل"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(cost.id)}
                                    className="p-2 rounded-xl text-[#BE123C] dark:text-[#FDA4AF] hover:bg-[#FFF1F2] dark:hover:bg-[#BE123C]/18 transition-colors"
                                    title="حذف"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Ledger Total Footer */}
                <div className="rounded-2xl bg-[#F4FAFD] dark:bg-[#132538] border border-[#DCEBF2] dark:border-[#1E3852] px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-bold text-[#475569] dark:text-[#BDD3E4]">
                    إجمالي المصروفات ({costs.length})
                  </span>
                  <span className="font-extrabold text-[#0B1622] dark:text-[#F2F9FD] text-base whitespace-nowrap">
                    {formatCurrency(finance.totalOperatingCosts)}
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: Product Unit Cost & Margin Control */}
        {controlTab === 'products' && (
          <div className="p-3.5 sm:p-6 space-y-4">
            <div className="rounded-2xl bg-[#F4FAFD] dark:bg-[#132538] border border-[#DCEBF2] dark:border-[#1E3852] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                  تكلفة المنتجات
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#87A3BC] mt-0.5">
                  اضغط على التكلفة لتعديلها مباشرة
                </p>
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-3 sm:gap-4 shrink-0 text-xs pt-2 sm:pt-0 border-t sm:border-0 border-[#DCEBF2] dark:border-[#1E3852]">
                <div>
                  <span className="block text-[#64748B] dark:text-[#87A3BC] font-semibold">
                    المخزون بالتكلفة
                  </span>
                  <strong className="text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                    {formatCurrency(finance.inventoryCostValue)}
                  </strong>
                </div>
                <div className="hidden sm:block h-7 w-[1px] bg-[#CBE8F5] dark:bg-[#1E3852]" />
                <div>
                  <span className="block text-[#64748B] dark:text-[#87A3BC] font-semibold">
                    الربح المتوقع
                  </span>
                  <strong className="text-sm font-extrabold text-[#008BB8] dark:text-[#38C6F0]">
                    {formatCurrency(finance.inventoryRetailValue - finance.inventoryCostValue)}
                  </strong>
                </div>
              </div>
            </div>

            {/* Mobile Product Cards */}
            <div className="md:hidden space-y-3">
              {finance.productBreakdown.map((prod) => {
                const isEditing = editingUnitCostId === prod.id;
                return (
                  <div
                    key={prod.id}
                    className="rounded-2xl border border-[#DCEBF2] dark:border-[#1E3852] bg-[#F8FCFE] dark:bg-[#132538] p-3.5 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-12 h-14 rounded-xl object-cover bg-white border border-[#DCEBF2] dark:border-[#1E3852] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD] leading-snug">
                          {prod.name}
                        </p>
                        <p className="text-[11px] font-semibold text-[#64748B] dark:text-[#87A3BC] mt-0.5">
                          المخزون: {prod.stock} • {prod.size}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-white dark:bg-[#0F1E2E] border border-[#DCEBF2] dark:border-[#1E3852] p-2.5 text-center">
                      <div>
                        <span className="block text-[10px] font-bold text-[#64748B] dark:text-[#87A3BC]">
                          البيع
                        </span>
                        <span className="mt-0.5 block text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                          {formatCurrency(prod.price)}
                        </span>
                      </div>
                      <div className="border-x border-[#EEF7FB] dark:border-[#1A3147] px-1">
                        <span className="block text-[10px] font-bold text-[#64748B] dark:text-[#87A3BC]">
                          التكلفة
                        </span>
                        <span className="mt-0.5 block text-xs font-extrabold text-[#0F3D5E] dark:text-[#7DDDF9]">
                          {formatCurrency(prod.costPrice)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-[#64748B] dark:text-[#87A3BC]">
                          الربح
                        </span>
                        <span
                          className={`mt-0.5 block text-xs font-extrabold ${
                            prod.unitProfit >= 0
                              ? 'text-[#008BB8] dark:text-[#38C6F0]'
                              : 'text-[#BE123C] dark:text-[#FDA4AF]'
                          }`}
                        >
                          {formatCurrency(prod.unitProfit)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-[#64748B] dark:text-[#87A3BC]">الهامش</span>
                        <span className="text-[#008BB8] dark:text-[#38C6F0]">{prod.marginPct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#E6F4FA] dark:bg-[#19324A] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(0, Math.min(100, prod.marginPct))}%` }}
                          className={`h-full rounded-full ${
                            prod.marginPct >= 40
                              ? 'bg-[#00B2E3]'
                              : prod.marginPct >= 20
                                ? 'bg-[#008BB8]'
                                : 'bg-[#BE123C]'
                          }`}
                        />
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="rounded-xl bg-white dark:bg-[#0F1E2E] border border-[#00B2E3] p-2.5 space-y-2">
                        <label className="block text-[11px] font-bold text-[#007CA3] dark:text-[#38C6F0]">
                          تكلفة القطعة (ج.م)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={editingUnitCostVal}
                            onChange={(e) => setEditingUnitCostVal(e.target.value)}
                            className="flex-1 min-w-0 rounded-xl border border-[#CBE8F5] dark:border-[#213E59] bg-[#F6FAFD] dark:bg-[#0A1521] px-3 py-2 text-base font-extrabold text-[#0B1622] dark:text-[#F2F9FD] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
                            autoFocus
                          />
                          <button
                            type="button"
                            disabled={savingUnitCost}
                            onClick={() => saveUnitCost(prod.id)}
                            className="min-h-[42px] px-3.5 rounded-xl bg-[#00B2E3] text-white text-xs font-extrabold inline-flex items-center gap-1"
                          >
                            <Check className="w-4 h-4" />
                            <span>حفظ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUnitCostId(null)}
                            className="min-h-[42px] px-2.5 rounded-xl bg-[#EEF7FB] dark:bg-[#1A3147] text-[#475569] dark:text-[#BDD3E4]"
                            aria-label="إلغاء"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-[#DCEBF2] dark:border-[#1E3852] flex items-center justify-between gap-2 text-xs">
                        <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
                          مباع: <strong className="text-[#0B1622] dark:text-[#F2F9FD]">{prod.unitsSold}</strong> • صافي:{' '}
                          <strong className="text-[#008BB8] dark:text-[#38C6F0]">
                            {formatCurrency(prod.profit)}
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => startEditUnitCost(prod)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0F1E2E] border border-[#CBE8F5] dark:border-[#213E59] hover:border-[#00B2E3] px-3 py-1.5 text-xs font-extrabold text-[#008BB8] dark:text-[#38C6F0]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>تعديل</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Product Table */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#DCEBF2] dark:border-[#1E3852]">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-[#F4FAFD] dark:bg-[#132538] text-xs font-extrabold text-[#64748B] dark:text-[#87A3BC] border-b border-[#DCEBF2] dark:border-[#1E3852]">
                    <th className="py-3 px-4">المنتج</th>
                    <th className="py-3 px-4">البيع</th>
                    <th className="py-3 px-4">التكلفة</th>
                    <th className="py-3 px-4">ربح القطعة</th>
                    <th className="py-3 px-4">المباع</th>
                    <th className="py-3 px-4">صافي الربح</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF7FB] dark:divide-[#1A3147] text-sm">
                  {finance.productBreakdown.map((prod) => {
                    const isEditing = editingUnitCostId === prod.id;
                    return (
                      <tr
                        key={prod.id}
                        className="hover:bg-[#F8FCFE] dark:hover:bg-[#14283D] transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-11 h-12 rounded-xl object-cover bg-[#F4FAFD] border border-[#DCEBF2] dark:border-[#1E3852] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-[#0B1622] dark:text-[#F2F9FD] truncate max-w-[220px]">
                                {prod.name}
                              </p>
                              <p className="text-[11px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
                                المخزون: {prod.stock} • {prod.size}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-extrabold text-[#0B1622] dark:text-[#F2F9FD] whitespace-nowrap">
                          {formatCurrency(prod.price)}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={editingUnitCostVal}
                                onChange={(e) => setEditingUnitCostVal(e.target.value)}
                                className="w-24 rounded-xl border border-[#00B2E3] bg-white dark:bg-[#0A1521] px-2.5 py-1.5 text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
                                autoFocus
                              />
                              <button
                                type="button"
                                disabled={savingUnitCost}
                                onClick={() => saveUnitCost(prod.id)}
                                className="p-1.5 rounded-xl bg-[#00B2E3] hover:bg-[#008BB8] text-white"
                                title="حفظ"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingUnitCostId(null)}
                                className="p-1.5 rounded-xl bg-[#EEF7FB] dark:bg-[#1A3147] text-[#475569] dark:text-[#BDD3E4]"
                                title="إلغاء"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditUnitCost(prod)}
                              className="inline-flex items-center gap-2 rounded-xl bg-[#F4FAFD] dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1A334B] border border-[#DCEBF2] dark:border-[#213E59] hover:border-[#00B2E3] px-3 py-1.5 text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] transition-all"
                              title="تعديل التكلفة"
                            >
                              <span>{formatCurrency(prod.costPrice)}</span>
                              <Edit3 className="w-3.5 h-3.5 text-[#00B2E3] dark:text-[#38C6F0]" />
                            </button>
                          )}
                        </td>

                        <td className="py-3.5 px-4 min-w-[150px]">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span
                              className={`font-extrabold ${
                                prod.unitProfit >= 0
                                  ? 'text-[#008BB8] dark:text-[#38C6F0]'
                                  : 'text-[#BE123C] dark:text-[#FDA4AF]'
                              }`}
                            >
                              {formatCurrency(prod.unitProfit)}
                            </span>
                            <span className="font-bold text-[#64748B] dark:text-[#87A3BC]">
                              {prod.marginPct}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#EEF7FB] dark:bg-[#183047] overflow-hidden">
                            <div
                              style={{ width: `${Math.max(0, Math.min(100, prod.marginPct))}%` }}
                              className={`h-full rounded-full ${
                                prod.marginPct >= 40
                                  ? 'bg-[#00B2E3]'
                                  : prod.marginPct >= 20
                                    ? 'bg-[#008BB8]'
                                    : 'bg-[#BE123C]'
                              }`}
                            />
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span className="font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                            {formatNumber(prod.unitsSold)} وحدة
                          </span>
                          <span className="block text-[11px] font-semibold text-[#64748B] dark:text-[#87A3BC]">
                            {formatCurrency(prod.revenue)}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`font-extrabold ${
                              prod.profit >= 0
                                ? 'text-[#008BB8] dark:text-[#38C6F0]'
                                : 'text-[#BE123C] dark:text-[#FDA4AF]'
                            }`}
                          >
                            {formatCurrency(prod.profit)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: P&L Income Statement */}
        {controlTab === 'statement' && (
          <div className="p-3.5 sm:p-6 grid lg:grid-cols-12 gap-4 sm:gap-5">
            <div className="lg:col-span-8 rounded-2xl border border-[#DCEBF2] dark:border-[#1E3852] overflow-hidden">
              <div className="bg-[#F4FAFD] dark:bg-[#132538] px-3.5 sm:px-5 py-3.5 border-b border-[#DCEBF2] dark:border-[#1E3852] flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                  قائمة الدخل
                </h3>
                <Badge tone="gold">P&L</Badge>
              </div>

              <div className="divide-y divide-[#EEF7FB] dark:divide-[#1A3147] text-xs sm:text-sm">
                <div className="px-3.5 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#334155] dark:text-[#BDD3E4]">مبيعات المنتجات</span>
                  <span className="font-bold text-[#0B1622] dark:text-[#F2F9FD] shrink-0 whitespace-nowrap">
                    {formatCurrency(finance.grossProductSales)}
                  </span>
                </div>
                <div className="px-3.5 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#64748B] dark:text-[#87A3BC]">(−) الخصومات</span>
                  <span className="font-bold text-[#64748B] dark:text-[#87A3BC] shrink-0 whitespace-nowrap">
                    − {formatCurrency(finance.totalDiscounts)}
                  </span>
                </div>
                <div className="px-3.5 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#334155] dark:text-[#BDD3E4]">(+) الشحن المحصّل</span>
                  <span className="font-bold text-[#0B1622] dark:text-[#F2F9FD] shrink-0 whitespace-nowrap">
                    {formatCurrency(finance.collectedShipping)}
                  </span>
                </div>
                <div className="px-3.5 sm:px-5 py-3.5 bg-[#F4FAFD] dark:bg-[#132538] flex items-center justify-between gap-3">
                  <span className="font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">(=) صافي الإيرادات</span>
                  <span className="font-extrabold text-[#008BB8] dark:text-[#38C6F0] text-sm sm:text-base shrink-0 whitespace-nowrap">
                    {formatCurrency(finance.totalRevenue)}
                  </span>
                </div>
                <div className="px-3.5 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#334155] dark:text-[#BDD3E4]">(−) تكلفة البضاعة</span>
                  <span className="font-bold text-[#0F3D5E] dark:text-[#7DDDF9] shrink-0 whitespace-nowrap">
                    − {formatCurrency(finance.totalCogs)}
                  </span>
                </div>
                <div className="px-3.5 sm:px-5 py-3.5 bg-[#F8FCFE] dark:bg-[#112236] flex items-center justify-between gap-3">
                  <span className="font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                    (=) مجمل الربح ({finance.grossMarginPct}%)
                  </span>
                  <span className="font-extrabold text-[#0B1622] dark:text-[#F2F9FD] shrink-0 whitespace-nowrap">
                    {formatCurrency(finance.grossProfit)}
                  </span>
                </div>

                {COST_CATEGORIES.map((cat) => {
                  const val = Math.round(finance.categoryTotals[cat.id] || 0);
                  if (val <= 0) return null;
                  return (
                    <div
                      key={cat.id}
                      className="px-3.5 sm:px-5 py-2.5 pr-6 sm:pr-9 flex items-center justify-between gap-3 text-[11.5px] sm:text-xs"
                    >
                      <span className="font-semibold text-[#64748B] dark:text-[#87A3BC]">• {cat.label}</span>
                      <span className="font-bold text-[#475569] dark:text-[#BDD3E4] shrink-0 whitespace-nowrap">
                        − {formatCurrency(val)}
                      </span>
                    </div>
                  );
                })}

                <div className="px-3.5 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#334155] dark:text-[#BDD3E4]">(−) إجمالي المصروفات</span>
                  <span className="font-bold text-[#0F3D5E] dark:text-[#7DDDF9] shrink-0 whitespace-nowrap">
                    − {formatCurrency(finance.totalOperatingCosts)}
                  </span>
                </div>

                <div
                  className={`px-3.5 sm:px-5 py-4 flex items-center justify-between gap-3 ${
                    isProfitPositive
                      ? 'bg-[#E6F7FC] dark:bg-[#00B2E3]/15'
                      : 'bg-[#FFF1F2] dark:bg-[#BE123C]/18'
                  }`}
                >
                  <div>
                    <span className="block font-extrabold text-[#0B1622] dark:text-[#F2F9FD] text-sm sm:text-base">
                      (=) صافي الربح
                    </span>
                    <span className="text-[11px] sm:text-xs font-bold text-[#64748B] dark:text-[#87A3BC]">
                      الهامش: {finance.netMarginPct}%
                    </span>
                  </div>
                  <span
                    className={`text-lg sm:text-xl font-extrabold shrink-0 whitespace-nowrap ${
                      isProfitPositive
                        ? 'text-[#007CA3] dark:text-[#38C6F0]'
                        : 'text-[#BE123C] dark:text-[#FDA4AF]'
                    }`}
                  >
                    {formatCurrency(finance.netProfit)}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-3.5">
              <div className="rounded-2xl bg-[#F4FAFD] dark:bg-[#132538] border border-[#DCEBF2] dark:border-[#1E3852] p-4 sm:p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                  مؤشرات الأداء
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 py-2 border-b border-[#DCEBF2] dark:border-[#1E3852]">
                    <span className="font-semibold text-[#64748B] dark:text-[#87A3BC]">متوسط الطلب</span>
                    <strong className="text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD] whitespace-nowrap">
                      {formatCurrency(finance.avgOrderValue)}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2 border-b border-[#DCEBF2] dark:border-[#1E3852]">
                    <span className="font-semibold text-[#64748B] dark:text-[#87A3BC]">ربح الطلب</span>
                    <strong className="text-sm font-extrabold text-[#008BB8] dark:text-[#38C6F0] whitespace-nowrap">
                      {formatCurrency(finance.avgOrderProfit)}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2 border-b border-[#DCEBF2] dark:border-[#1E3852]">
                    <span className="font-semibold text-[#64748B] dark:text-[#87A3BC]">العائد (ROI)</span>
                    <strong className="text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD] whitespace-nowrap">
                      {finance.roiPct}%
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2 border-b border-[#DCEBF2] dark:border-[#1E3852]">
                    <span className="font-semibold text-[#64748B] dark:text-[#87A3BC]">معلّق</span>
                    <strong className="font-bold text-[#008BB8] dark:text-[#38C6F0] whitespace-nowrap">
                      {finance.pendingCount} ({formatCurrency(finance.pendingValue)})
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2">
                    <span className="font-semibold text-[#64748B] dark:text-[#87A3BC]">مرفوض</span>
                    <strong className="font-bold text-[#64748B] dark:text-[#87A3BC] whitespace-nowrap">
                      {finance.rejectedCount} ({formatCurrency(finance.rejectedValue)})
                    </strong>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-bl from-[#0B1622] to-[#006B8F] text-white p-4 sm:p-5 space-y-2.5">
                <span className="text-xs font-bold text-[#7DDDF9]">تصدير Excel</span>
                <p className="text-xs text-[#CBE8F5] leading-relaxed">
                  قائمة الدخل + سجل التكاليف + ربحية المنتجات في ملف واحد.
                </p>
                <button
                  type="button"
                  onClick={handleExportReport}
                  className="w-full mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B2E3] hover:bg-[#38C6F0] text-white py-2.5 text-xs font-extrabold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل التقرير</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Cost Modal */}
      <Modal
        isOpen={costModalOpen}
        onClose={() => setCostModalOpen(false)}
        title={editingCostId ? 'تعديل تكلفة' : 'إضافة تكلفة'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveCost} className="p-4 sm:p-6 space-y-4">
          {!editingCostId && (
            <div className="flex flex-wrap gap-1.5">
              {COST_PRESETS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() =>
                    setCostForm((prev) => ({
                      ...prev,
                      title: preset.title,
                      category: preset.category,
                    }))
                  }
                  className="rounded-full bg-white dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1B354F] border border-[#CBE8F5] dark:border-[#213E59] px-3 py-1 text-[11px] font-bold text-[#007CA3] dark:text-[#38C6F0] transition-colors"
                >
                  + {preset.title}
                </button>
              ))}
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] mb-1.5">
              اسم البند *
            </label>
            <input
              type="text"
              required
              value={costForm.title}
              onChange={(e) => setCostForm({ ...costForm, title: e.target.value })}
              placeholder="مثال: إعلانات إنستجرام"
              className="w-full rounded-xl border border-[#CBE8F5] dark:border-[#213E59] bg-white dark:bg-[#0A1521] px-3.5 py-2.5 text-base sm:text-sm font-semibold text-[#0B1622] dark:text-[#F2F9FD] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] mb-1.5">
              التصنيف *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {COST_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id] || MoreHorizontal;
                const active = costForm.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCostForm({ ...costForm, category: cat.id })}
                    className={`flex items-center justify-center sm:justify-start gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-bold border transition-all ${
                      active
                        ? 'bg-[#E6F7FC] dark:bg-[#00B2E3]/20 border-[#00B2E3] text-[#007CA3] dark:text-[#38C6F0]'
                        : 'bg-white dark:bg-[#132538] border-[#DCEBF2] dark:border-[#213E59] text-[#475569] dark:text-[#BDD3E4]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#00B2E3] dark:text-[#38C6F0]' : 'text-[#64748B] dark:text-[#87A3BC]'
                      }`}
                    />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] mb-1.5">
                المبلغ (ج.م) *
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.5"
                value={costForm.amount}
                onChange={(e) => setCostForm({ ...costForm, amount: e.target.value })}
                placeholder="0"
                className="w-full rounded-xl border border-[#CBE8F5] dark:border-[#213E59] bg-white dark:bg-[#0A1521] px-3 py-2.5 text-base font-extrabold text-[#0B1622] dark:text-[#F2F9FD] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] mb-1.5">
                التاريخ *
              </label>
              <input
                type="date"
                required
                value={costForm.date}
                onChange={(e) => setCostForm({ ...costForm, date: e.target.value })}
                className="w-full rounded-xl border border-[#CBE8F5] dark:border-[#213E59] bg-white dark:bg-[#0A1521] px-2.5 sm:px-3.5 py-2.5 text-sm font-bold text-[#0B1622] dark:text-[#F2F9FD] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
              />
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#132538] border border-[#DCEBF2] dark:border-[#1E3852] px-3.5 py-3 cursor-pointer">
            <div className="flex items-center gap-2 min-w-0">
              <Repeat className="w-4 h-4 text-[#00B2E3] dark:text-[#38C6F0] shrink-0" />
              <span className="text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                تكلفة شهرية متكررة
              </span>
            </div>
            <input
              type="checkbox"
              checked={costForm.isRecurring}
              onChange={(e) => setCostForm({ ...costForm, isRecurring: e.target.checked })}
              className="w-4 h-4 accent-[#00B2E3] rounded shrink-0"
            />
          </label>

          <div>
            <label className="block text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] mb-1.5">
              ملاحظات (اختياري)
            </label>
            <textarea
              rows={2}
              value={costForm.notes}
              onChange={(e) => setCostForm({ ...costForm, notes: e.target.value })}
              placeholder="تفاصيل إضافية..."
              className="w-full rounded-xl border border-[#CBE8F5] dark:border-[#213E59] bg-white dark:bg-[#0A1521] px-3.5 py-2 text-base sm:text-xs font-semibold text-[#0B1622] dark:text-[#F2F9FD] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
            />
          </div>

          {Number(costForm.amount) > 0 && (
            <div className="rounded-2xl bg-[#E6F7FC] dark:bg-[#00B2E3]/15 border border-[#9ADDF2] dark:border-[#00B2E3]/35 px-3.5 py-3 flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#007CA3] dark:text-[#38C6F0]">صافي الربح بعد الحفظ:</span>
              <strong
                className={`text-sm font-extrabold whitespace-nowrap ${
                  modalPreviewNetProfit >= 0
                    ? 'text-[#0B1622] dark:text-[#F2F9FD]'
                    : 'text-[#BE123C] dark:text-[#FDA4AF]'
                }`}
              >
                {formatCurrency(modalPreviewNetProfit)}
              </strong>
            </div>
          )}

          <div className="pt-3 border-t border-[#DCEBF2] dark:border-[#1E3852] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCostModalOpen(false)}
              className="min-h-[44px]"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              variant="gold"
              disabled={savingCost}
              className="min-h-[44px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
            >
              {savingCost ? 'جاري الحفظ...' : editingCostId ? 'حفظ' : 'إضافة'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
