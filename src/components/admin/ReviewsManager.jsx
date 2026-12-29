import { useMemo, useState } from 'react';
import {
  Star,
  Trash2,
  Search,
  MessageSquareHeart,
  ShoppingBag,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
} from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { useStore } from '../../context/StoreContext';

export default function ReviewsManager({ onOpenOrder }) {
  const { reviews, deleteReview, updateAdminReview, addToast } = useStore();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'orders' | 'hidden'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const stats = useMemo(() => {
    const total = reviews.length;
    const fromOrders = reviews.filter((r) => Boolean(r.orderCode || r.isOrderReview)).length;
    const avg =
      total > 0
        ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / total).toFixed(1)
        : '5.0';
    return { total, fromOrders, avg };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (filter === 'orders' && !(r.orderCode || r.isOrderReview)) return false;
      if (filter === 'hidden' && r.isApproved !== false) return false;
      if (!q) return true;
      return (
        String(r.name || '').toLowerCase().includes(q) ||
        String(r.text || '').toLowerCase().includes(q) ||
        String(r.city || '').toLowerCase().includes(q) ||
        String(r.orderCode || '').toLowerCase().includes(q) ||
        String(r.product || '').toLowerCase().includes(q)
      );
    });
  }, [reviews, search, filter]);

  const handleDelete = async (review) => {
    setBusyId(review.id);
    try {
      await deleteReview(review.id);
      setConfirmDeleteId(null);
      addToast(`تم حذف تعليق "${review.name}" بنجاح`);
    } catch (err) {
      addToast(err?.message || 'تعذر حذف التعليق', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleApproval = async (review) => {
    setBusyId(review.id);
    try {
      const nextApproved = review.isApproved === false;
      await updateAdminReview(review.id, { is_approved: nextApproved });
      addToast(nextApproved ? 'تم إظهار التعليق في المتجر' : 'تم إخفاء التعليق من المتجر', 'info');
    } catch (err) {
      addToast(err?.message || 'تعذر تحديث حالة التعليق', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl bg-white border border-[#DCEBF2] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#64748B]">إجمالي آراء العميلات</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0B1622]">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E6F7FC] text-[#008BB8] flex items-center justify-center shrink-0">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#DCEBF2] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#64748B]">تعليقات من طلبات مدفوعة</p>
            <p className="mt-1 text-2xl font-extrabold text-[#008BB8]">{stats.fromOrders}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#0D9488] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#DCEBF2] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#64748B]">متوسط التقييم</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0B1622] flex items-center gap-1.5">
              <span>{stats.avg}</span>
              <Star className="w-5 h-5 text-[#00B2E3] fill-[#00B2E3]" />
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E6F7FC] text-[#00B2E3] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl bg-white border border-[#DCEBF2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم، كود الطلب، المحافظة أو نص التعليق..."
            className="w-full rounded-xl border border-[#DCEBF2] bg-[#F6FAFD] pr-10 pl-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B1622]"
              aria-label="مسح البحث"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: `الكل (${reviews.length})` },
            { id: 'orders', label: `من الطلبات (${stats.fromOrders})` },
            {
              id: 'hidden',
              label: `مخفية (${reviews.filter((r) => r.isApproved === false).length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                filter === tab.id
                  ? 'bg-[#00B2E3] text-white'
                  : 'bg-[#F4FAFD] text-[#475569] hover:bg-[#E6F7FC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DCEBF2] p-10 text-center space-y-2">
          <MessageSquareHeart className="w-10 h-10 text-[#94A3B8] mx-auto" />
          <p className="text-sm font-extrabold text-[#0B1622]">لا توجد تعليقات مطابقة</p>
          <p className="text-xs text-[#64748B]">
            أي تعليق تكتبه عميلة بعد طلب ودفع الأوردر سيظهر هنا تلقائياً.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((review) => {
            const isHidden = review.isApproved === false;
            const isConfirming = confirmDeleteId === review.id;
            const isBusy = busyId === review.id;

            return (
              <div
                key={review.id}
                className={`rounded-2xl bg-white border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all ${
                  isHidden ? 'border-[#F59E0B]/50 opacity-80' : 'border-[#DCEBF2]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-extrabold text-[#0B1622] truncate">
                          {review.name}
                        </h4>
                        {review.orderCode && (
                          <button
                            type="button"
                            onClick={() => onOpenOrder?.(review.orderCode)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#E6F7FC] hover:bg-[#CBEFFA] border border-[#B6E6F6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#008BB8]"
                            dir="ltr"
                          >
                            {review.orderCode}
                          </button>
                        )}
                        {isHidden && <Badge tone="warning">مخفي</Badge>}
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {[review.city, review.product, review.date].filter(Boolean).join(' • ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-0.5 text-[#00B2E3] shrink-0">
                      {Array.from({ length: Number(review.rating) || 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <p className="rounded-xl bg-[#F6FAFD] border border-[#E8F3F8] p-3 text-xs sm:text-sm text-[#334155] leading-relaxed">
                    "{review.text}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EEF7FB] flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleApproval(review)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4FAFD] hover:bg-[#E6F7FC] border border-[#DCEBF2] px-3 py-1.5 text-xs font-bold text-[#334155] transition-colors disabled:opacity-50"
                  >
                    {isHidden ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[#008BB8]" />
                        <span>إظهار بالمتجر</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[#64748B]" />
                        <span>إخفاء مؤقتاً</span>
                      </>
                    )}
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleDelete(review)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isBusy ? 'جاري الحذف...' : 'تأكيد الحذف'}</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        إلغاء
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(review.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] px-3 py-1.5 text-xs font-bold text-[#BE123C] transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف نهائياً</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
