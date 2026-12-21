export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('ar-EG')} ج.م`;
}

export function formatNumber(num) {
  return (Number(num) || 0).toLocaleString('ar-EG');
}

export function calcDiscountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatDateTime(isoString) {
  try {
    return new Date(isoString).toLocaleString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export function formatShortDate(isoString) {
  try {
    return new Date(isoString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoString;
  }
}

export function isValidEgyptianPhone(phone) {
  const cleaned = String(phone || '').replace(/\s|-/g, '');
  return /^01[0125]\d{8}$/.test(cleaned);
}

export const ORDER_STATUS_META = {
  pending: {
    label: 'قيد مراجعة الدفع',
    shortLabel: 'قيد المراجعة',
    tone: 'warning',
  },
  approved: {
    label: 'تم تأكيد الطلب',
    shortLabel: 'تم التأكيد',
    tone: 'success',
  },
  shipped: {
    label: 'تم الشحن وفي الطريق',
    shortLabel: 'تم الشحن',
    tone: 'info',
  },
  delivered: {
    label: 'تم الاستلام بنجاح',
    shortLabel: 'تم الاستلام',
    tone: 'success',
  },
  rejected: {
    label: 'مرفوض',
    shortLabel: 'مرفوض',
    tone: 'danger',
  },
};

export const PRODUCT_STATUS_META = {
  approved: { label: 'معروض للعملاء', tone: 'success' },
  pending: { label: 'قيد المراجعة', tone: 'warning' },
  hidden: { label: 'مخفي', tone: 'neutral' },
};

export const LUXURY_EASE = [0.22, 1, 0.36, 1];
