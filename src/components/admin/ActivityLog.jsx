import { useMemo, useState } from 'react';
import { History, ArrowLeft } from 'lucide-react';
import Badge from '../common/Badge';
import { useStore } from '../../context/StoreContext';
import { formatDateTime } from '../../utils/formatters';

const ENTITY_META = {
  order: { label: 'طلبات', tone: 'gold' },
  product: { label: 'منتجات', tone: 'info' },
  finance: { label: 'ماليات وتكاليف', tone: 'sapphire' },
  payment: { label: 'دفع', tone: 'warning' },
  shipping: { label: 'شحن', tone: 'gold' },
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
    <div className="space-y-4 sm:space-y-5">
      <div className="rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <History className="w-5 h-5 text-[#00B2E3] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622]">
              سجل النشاط والعمليات ({filtered.length})
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
              يتابع تلقائياً تغييرات الأسعار، اعتماد المنتجات، تأكيد/رفض/استلام الطلبات، وتعديلات أرقام الدفع.
            </p>
          </div>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full sm:w-auto rounded-xl border border-[#CBE8F5] bg-[#F6FAFD] px-3.5 py-2.5 text-xs font-bold text-[#0B1622]"
        >
          <option value="all">جميع العمليات</option>
          <option value="finance">الماليات والتكاليف</option>
          <option value="order">الطلبات</option>
          <option value="product">المنتجات والأسعار</option>
          <option value="payment">أرقام الدفع</option>
          <option value="shipping">الشحن</option>
          <option value="coupon">أكواد الخصم</option>
          <option value="category">التصنيفات</option>
        </select>
      </div>

      <div className="rounded-3xl bg-white border border-[#DCEBF2] shadow-xs divide-y divide-[#E6F4FA] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm font-semibold text-[#64748B]">
            لا توجد سجلات مطابقة لهذا التصنيف.
          </div>
        ) : (
          filtered.map((entry) => {
            const meta = ENTITY_META[entry.entity] || ENTITY_META.order;
            return (
              <div
                key={entry.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[#F6FAFD]"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    <span className="text-sm font-extrabold text-[#0B1622]">{entry.action}</span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      • {entry.actor}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#334155] leading-relaxed break-words">
                    {entry.summary}
                  </p>
                  {(entry.oldValue || entry.newValue) && (
                    <div className="flex items-center gap-2 flex-wrap text-xs pt-0.5">
                      {entry.oldValue && (
                        <span className="rounded-lg bg-[#FEE2E2] text-[#991B1B] px-2 py-0.5 font-bold break-all">
                          {entry.oldValue}
                        </span>
                      )}
                      {entry.oldValue && entry.newValue && (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
                      )}
                      {entry.newValue && (
                        <span className="rounded-lg bg-[#ECFDF5] text-[#166534] px-2 py-0.5 font-bold break-all">
                          {entry.newValue}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <span className="text-[11px] font-semibold text-[#64748B] shrink-0">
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
