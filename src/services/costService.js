import { SEED_COSTS } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'financial_costs';

export const COST_CATEGORIES = [
  { id: 'ads', label: 'إعلانات وتسويق', color: '#00B2E3', bg: '#E6F7FC', text: '#007CA3' },
  { id: 'packaging', label: 'تغليف وخامات', color: '#008BB8', bg: '#E0F4FA', text: '#006B8F' },
  { id: 'shipping', label: 'شحن وتوصيل', color: '#38C6F0', bg: '#ECFAFE', text: '#007CA3' },
  { id: 'inventory', label: 'شراء بضاعة وتصنيع', color: '#0F3D5E', bg: '#E8F1F7', text: '#0F3D5E' },
  { id: 'operations', label: 'تشغيل ورواتب', color: '#0B1622', bg: '#EDF2F7', text: '#0B1622' },
  { id: 'other', label: 'مصروفات أخرى', color: '#64748B', bg: '#F1F5F9', text: '#475569' },
];

export const COST_CATEGORY_MAP = Object.fromEntries(
  COST_CATEGORIES.map((c) => [c.id, c])
);

function sortCosts(list) {
  return [...list].sort((a, b) => {
    const dateDiff = String(b.date || '').localeCompare(String(a.date || ''));
    if (dateDiff !== 0) return dateDiff;
    return String(b.createdAt || b.id || '').localeCompare(String(a.createdAt || a.id || ''));
  });
}

export const costService = {
  getAll() {
    return sortCosts(storage.get(KEY, SEED_COSTS));
  },

  async fetchAdmin(filters = {}) {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/costs', { auth: true, query: filters });
      return sortCosts(res.data || []);
    }
    return this.getAll();
  },

  async create(data) {
    const payload = {
      title: String(data.title || '').trim(),
      category: COST_CATEGORY_MAP[data.category] ? data.category : 'other',
      amount: Math.max(0, Number(data.amount) || 0),
      date: data.date || new Date().toISOString().slice(0, 10),
      isRecurring: Boolean(data.isRecurring),
      notes: String(data.notes || '').trim(),
    };

    if (isApiEnabled()) {
      const res = await apiClient.post('/admin/costs', payload, { auth: true });
      return res.data;
    }

    const list = this.getAll();
    const item = {
      id: generateId('cost'),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    const updated = sortCosts([item, ...list]);
    storage.set(KEY, updated);

    activityLogService.log({
      entity: 'finance',
      action: 'إضافة تكلفة',
      summary: `تم تسجيل مصروف "${item.title}" (${COST_CATEGORY_MAP[item.category]?.label || item.category})`,
      newValue: `${item.amount} ج.م`,
    });

    return item;
  },

  async update(id, patch) {
    const normalized = {
      ...(patch.title !== undefined ? { title: String(patch.title).trim() } : {}),
      ...(patch.category !== undefined
        ? { category: COST_CATEGORY_MAP[patch.category] ? patch.category : 'other' }
        : {}),
      ...(patch.amount !== undefined ? { amount: Math.max(0, Number(patch.amount) || 0) } : {}),
      ...(patch.date !== undefined ? { date: patch.date } : {}),
      ...(patch.isRecurring !== undefined ? { isRecurring: Boolean(patch.isRecurring) } : {}),
      ...(patch.notes !== undefined ? { notes: String(patch.notes || '').trim() } : {}),
    };

    if (isApiEnabled()) {
      const res = await apiClient.patch(`/admin/costs/${encodeURIComponent(id)}`, normalized, {
        auth: true,
      });
      return res.data;
    }

    const list = this.getAll();
    const prev = list.find((c) => c.id === id);
    if (!prev) return null;

    const updated = sortCosts(
      list.map((c) => (c.id === id ? { ...c, ...normalized } : c))
    );
    storage.set(KEY, updated);

    const next = updated.find((c) => c.id === id);
    activityLogService.log({
      entity: 'finance',
      action: 'تعديل تكلفة',
      summary: `تم تحديث المصروف "${next.title}"`,
      oldValue: `${prev.amount} ج.م`,
      newValue: `${next.amount} ج.م`,
    });

    return next;
  },

  async delete(id) {
    if (isApiEnabled()) {
      await apiClient.delete(`/admin/costs/${encodeURIComponent(id)}`, { auth: true });
      return true;
    }

    const list = this.getAll();
    const target = list.find((c) => c.id === id);
    const updated = list.filter((c) => c.id !== id);
    storage.set(KEY, updated);

    if (target) {
      activityLogService.log({
        entity: 'finance',
        action: 'حذف تكلفة',
        summary: `تم حذف المصروف "${target.title}"`,
        oldValue: `${target.amount} ج.م`,
      });
    }
    return updated;
  },

  exportFinancialReportCSV({ periodLabel, summary, costs, productBreakdown }) {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = [
      ['تقرير بيوفيرا المالي', periodLabel, `تاريخ التصدير: ${new Date().toLocaleString('ar-EG')}`],
      [],
      ['ملخص قائمة الدخل (ج.م)', 'القيمة'],
      ['إجمالي مبيعات المنتجات (قبل الخصم)', summary.grossProductSales],
      ['إجمالي الخصومات والكوبونات', -summary.totalDiscounts],
      ['رسوم الشحن المحصّلة', summary.collectedShipping],
      ['إجمالي الإيرادات المؤكدة', summary.totalRevenue],
      ['تكلفة البضاعة المباعة (COGS)', -summary.totalCogs],
      ['مجمل الربح (Gross Profit)', summary.grossProfit],
      ['هامش الربح الإجمالي (%)', `${summary.grossMarginPct}%`],
      ['إجمالي المصروفات والتكاليف التشغيلية', -summary.totalOperatingCosts],
      ['صافي الربح النهائي (Net Profit)', summary.netProfit],
      ['هامش صافي الربح (%)', `${summary.netMarginPct}%`],
      ['إجمالي الطلبات المؤكدة', summary.confirmedCount],
      ['متوسط قيمة الطلب (AOV)', summary.avgOrderValue],
      ['قيمة المخزون بسعر التكلفة', summary.inventoryCostValue],
      [],
      ['سجل التكاليف والمصروفات المضافة'],
      ['التاريخ', 'البند', 'التصنيف', 'النوع', 'المبلغ (ج.م)', 'ملاحظات'],
      ...costs.map((c) => [
        c.date,
        c.title,
        COST_CATEGORY_MAP[c.category]?.label || c.category,
        c.isRecurring ? 'متكررة شهرياً' : 'مرة واحدة',
        c.amount,
        c.notes || '-',
      ]),
      [],
      ['ربحية المنتجات'],
      ['المنتج', 'سعر البيع', 'تكلفة القطعة', 'ربح القطعة', 'الهامش %', 'المخزون', 'وحدات مباعة', 'إجمالي الإيراد', 'إجمالي التكلفة', 'صافي الربح'],
      ...productBreakdown.map((p) => [
        p.name,
        p.price,
        p.costPrice,
        p.unitProfit,
        `${p.marginPct}%`,
        p.stock,
        p.unitsSold,
        p.revenue,
        p.cogs,
        p.profit,
      ]),
    ];

    const csvContent =
      '\uFEFF' + rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `piovera-financial-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
};
