import { getCurrentLang } from '../i18n/langState';

function resolveLang(lang) {
  return lang === 'en' || lang === 'ar' ? lang : getCurrentLang();
}

export function formatCurrency(amount, lang) {
  const num = Number(amount) || 0;
  const activeLang = resolveLang(lang);
  if (activeLang === 'en') {
    return `${num.toLocaleString('en-EG')} EGP`;
  }
  return `${num.toLocaleString('ar-EG')} ج.م`;
}

export function formatNumber(num, lang) {
  const activeLang = resolveLang(lang);
  return (Number(num) || 0).toLocaleString(activeLang === 'en' ? 'en-EG' : 'ar-EG');
}

export function calcDiscountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatDateTime(isoString, lang) {
  const activeLang = resolveLang(lang);
  try {
    return new Date(isoString).toLocaleString(activeLang === 'en' ? 'en-GB' : 'ar-EG', {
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

export function formatShortDate(isoString, lang) {
  const activeLang = resolveLang(lang);
  try {
    return new Date(isoString).toLocaleDateString(activeLang === 'en' ? 'en-GB' : 'ar-EG', {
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
    labelEn: 'Pending Payment Review',
    shortLabelEn: 'Pending',
    tone: 'warning',
  },
  approved: {
    label: 'تم تأكيد الطلب',
    shortLabel: 'تم التأكيد',
    labelEn: 'Order Confirmed',
    shortLabelEn: 'Confirmed',
    tone: 'success',
  },
  shipped: {
    label: 'تم الشحن وفي الطريق',
    shortLabel: 'تم الشحن',
    labelEn: 'Shipped & On the Way',
    shortLabelEn: 'Shipped',
    tone: 'info',
  },
  delivered: {
    label: 'تم الاستلام بنجاح',
    shortLabel: 'تم الاستلام',
    labelEn: 'Delivered Successfully',
    shortLabelEn: 'Delivered',
    tone: 'success',
  },
  rejected: {
    label: 'مرفوض',
    shortLabel: 'مرفوض',
    labelEn: 'Rejected',
    shortLabelEn: 'Rejected',
    tone: 'danger',
  },
};

export function getOrderStatusMeta(status, lang) {
  const activeLang = resolveLang(lang);
  const base = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
  if (activeLang === 'en') {
    return {
      label: base.labelEn,
      shortLabel: base.shortLabelEn,
      tone: base.tone,
    };
  }
  return {
    label: base.label,
    shortLabel: base.shortLabel,
    tone: base.tone,
  };
}

export const PRODUCT_STATUS_META = {
  approved: { label: 'معروض للعملاء', tone: 'success' },
  pending: { label: 'قيد المراجعة', tone: 'warning' },
  hidden: { label: 'مخفي', tone: 'neutral' },
};

export const LUXURY_EASE = [0.22, 1, 0.36, 1];
