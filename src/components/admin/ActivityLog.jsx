import { useMemo, useState } from 'react';
import { History, ArrowLeft } from 'lucide-react';
import Badge from '../common/Badge';
import { useStore } from '../../context/StoreContext';
import { formatDateTime } from '../../utils/formatters';

const ENTITY_META = {
  order: { label: 'طلبات', tone: 'gold' },
  product: { label: 'منتجات', tone: 'info' },
  payment: { label: 'دفع', tone: 'warning' },
  shipping: { label: 'شحن', tone: 'sand' },
  coupon: { label: 'كوبونات', tone: 'success' },
  category: { label: 'تصنيفات', tone: 'neutral' },
  auth: { label: 'أمان', tone: 'espresso' },
};

export default function ActivityLog() {
  const { activityLogs } = useStore();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return activityLogs;
    return activityLogs.filter((l) => l.entity === filter);
  }, [activityLogs, filter]);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white border border-[#E5DACB] p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <History className="w-5 h-5 text-[#93703D]" />
          <div>
            <h2 className="text-base font-extrabold text-[#2A1F1A]">
              سجل النشاط والعمليات الحساسة ({filtered.length})
            </h2>
            <p className="text-xs text-[#7C6A5F]">
              يتابع تلقائياً تغييرات الأسعار، اعتماد المنتجات، قبول/رفض الطلبات، وتعديلات أرقام الدفع.
            </p>
          </div>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-[#DDD0BC] bg-[#FAF7F2] px-3.5 py-2 text-xs font-bold text-[#2A1F1A]"
        >
          <option value="all">جميع العمليات</option>
          <option value="order">الطلبات</option>
          <option value="product">المنتجات والأسعار</option>
          <option value="payment">أرقام الدفع</option>
          <option value="shipping">الشحن</option>
          <option value="coupon">أكواد الخصم</option>
          <option value="category">التصنيفات</option>
        </select>
      </div>

      <div className="rounded-3xl bg-white border border-[#E5DACB] shadow-xs divide-y divide-[#F0E8DC] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#7C6A5F]">
            لا توجد سجلات مطابقة لهذا التصنيف.
          </div>
        ) : (
          filtered.map((entry) => {
            const meta = ENTITY_META[entry.entity] || ENTITY_META.order;
            return (
              <div
                key={entry.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF7F2]/60"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    <span className="text-sm font-extrabold text-[#2A1F1A]">{entry.action}</span>
                    <span className="text-[11px] text-[#8C7A6E]">• بواسطة {entry.actor}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A3931]">{entry.summary}</p>
                  {(entry.oldValue || entry.newValue) && (
                    <div className="flex items-center gap-2 flex-wrap text-xs pt-0.5">
                      {entry.oldValue && (
                        <span className="rounded-lg bg-[#FCEAEA] text-[#8E2F2F] px-2 py-0.5 font-semibold">
                          {entry.oldValue}
                        </span>
                      )}
                      {entry.oldValue && entry.newValue && (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#93703D]" />
                      )}
                      {entry.newValue && (
                        <span className="rounded-lg bg-[#E9EFE8] text-[#3B593B] px-2 py-0.5 font-semibold">
                          {entry.newValue}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <span className="text-xs text-[#8C7A6E] shrink-0">
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
