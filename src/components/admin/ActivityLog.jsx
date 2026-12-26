import { useMemo, useState } from 'react';
import { History, ArrowLeft } from 'lucide-react';
import Badge from '../common/Badge';
import { useStore } from '../../context/StoreContext';
import { formatDateTime } from '../../utils/formatters';

const ENTITY_META = {
  order: { label: 'Ø·Ù„Ø¨Ø§Øª', tone: 'gold' },
  product: { label: 'Ù…Ù†ØªØ¬Ø§Øª', tone: 'info' },
  payment: { label: 'Ø¯ÙØ¹', tone: 'warning' },
  shipping: { label: 'Ø´Ø­Ù†', tone: 'gold' },
  coupon: { label: 'ÙƒÙˆØ¨ÙˆÙ†Ø§Øª', tone: 'success' },
  category: { label: 'ØªØµÙ†ÙŠÙØ§Øª', tone: 'neutral' },
  auth: { label: 'Ø£Ù…Ø§Ù†', tone: 'espresso' },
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
      <div className="rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <History className="w-5 h-5 text-[#00B2E3] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-[#121212]">
              Ø³Ø¬Ù„ Ø§Ù„Ù†Ø´Ø§Ø· ÙˆØ§Ù„Ø¹Ù…Ù„ÙŠØ§Øª ({filtered.length})
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
              ÙŠØªØ§Ø¨Ø¹ ØªÙ„Ù‚Ø§Ø¦ÙŠØ§Ù‹ ØªØºÙŠÙŠØ±Ø§Øª Ø§Ù„Ø£Ø³Ø¹Ø§Ø±ØŒ Ø§Ø¹ØªÙ…Ø§Ø¯ Ø§Ù„Ù…Ù†ØªØ¬Ø§ØªØŒ ØªØ£ÙƒÙŠØ¯/Ø±ÙØ¶/Ø§Ø³ØªÙ„Ø§Ù… Ø§Ù„Ø·Ù„Ø¨Ø§ØªØŒ ÙˆØªØ¹Ø¯ÙŠÙ„Ø§Øª Ø£Ø±Ù‚Ø§Ù… Ø§Ù„Ø¯ÙØ¹.
            </p>
          </div>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full sm:w-auto rounded-xl border border-[#D8CEC0] bg-[#F6FAFD] px-3.5 py-2.5 text-xs font-bold text-[#121212]"
        >
          <option value="all">Ø¬Ù…ÙŠØ¹ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª</option>
          <option value="order">Ø§Ù„Ø·Ù„Ø¨Ø§Øª</option>
          <option value="product">Ø§Ù„Ù…Ù†ØªØ¬Ø§Øª ÙˆØ§Ù„Ø£Ø³Ø¹Ø§Ø±</option>
          <option value="payment">Ø£Ø±Ù‚Ø§Ù… Ø§Ù„Ø¯ÙØ¹</option>
          <option value="shipping">Ø§Ù„Ø´Ø­Ù†</option>
          <option value="coupon">Ø£ÙƒÙˆØ§Ø¯ Ø§Ù„Ø®ØµÙ…</option>
          <option value="category">Ø§Ù„ØªØµÙ†ÙŠÙØ§Øª</option>
        </select>
      </div>

      <div className="rounded-3xl bg-white border border-[#E8E1D5] shadow-xs divide-y divide-[#EFE8DE] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm font-semibold text-[#64748B]">
            Ù„Ø§ ØªÙˆØ¬Ø¯ Ø³Ø¬Ù„Ø§Øª Ù…Ø·Ø§Ø¨Ù‚Ø© Ù„Ù‡Ø°Ø§ Ø§Ù„ØªØµÙ†ÙŠÙ.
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
                    <span className="text-sm font-extrabold text-[#121212]">{entry.action}</span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      â€¢ {entry.actor}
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
