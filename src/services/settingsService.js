import { DEFAULT_GIFT_BOX_SETTINGS, SEED_SETTINGS } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'settings';
const LEGACY_INSTAPAY_HANDLE = 'piovera.cosmatics@instapay';
const LEGACY_INSTAPAY_LINK = 'https://ipn.eg/S/piovera.cosmatics/instapay';
const LEGACY_INSTAPAY_NUMBER = '01028491560';

export function normalizePaymentSettings(rawPayment = {}) {
  const merged = {
    ...SEED_SETTINGS.payment,
    ...rawPayment,
  };
  const isLegacyHandle = !merged.instaPayHandle || merged.instaPayHandle === LEGACY_INSTAPAY_HANDLE;
  if (isLegacyHandle) {
    merged.instaPayHandle = SEED_SETTINGS.payment.instaPayHandle;
    if (merged.instaPayNumber === LEGACY_INSTAPAY_NUMBER) {
      merged.instaPayNumber = SEED_SETTINGS.payment.instaPayNumber;
    }
  }
  if (
    merged.instaPayLink === LEGACY_INSTAPAY_LINK ||
    (isLegacyHandle && !merged.instaPayLink)
  ) {
    merged.instaPayLink = SEED_SETTINGS.payment.instaPayLink;
  }
  return merged;
}

export function normalizeGiftBoxSettings(raw = {}) {
  const minPercent = Math.max(1, Math.min(90, Math.round(Number(raw.minPercent ?? DEFAULT_GIFT_BOX_SETTINGS.minPercent) || 10)));
  const maxPercent = Math.max(minPercent, Math.min(90, Math.round(Number(raw.maxPercent ?? DEFAULT_GIFT_BOX_SETTINGS.maxPercent) || 25)));
  const fixedPercent = Math.max(1, Math.min(90, Math.round(Number(raw.fixedPercent ?? DEFAULT_GIFT_BOX_SETTINGS.fixedPercent) || 15)));
  return {
    enabled: raw.enabled !== false,
    mode: raw.mode === 'fixed' ? 'fixed' : 'range',
    minPercent,
    maxPercent,
    fixedPercent,
    offerDurationMinutes: Math.max(1, Math.min(10080, Math.round(Number(raw.offerDurationMinutes ?? DEFAULT_GIFT_BOX_SETTINGS.offerDurationMinutes) || 20))),
    couponValidityMinutes: Math.max(1, Math.min(10080, Math.round(Number(raw.couponValidityMinutes ?? DEFAULT_GIFT_BOX_SETTINGS.couponValidityMinutes) || 30))),
    minOrder: Math.max(0, Number(raw.minOrder ?? 0) || 0),
    updatedAt: raw.updatedAt || '',
  };
}

export const settingsService = {
  get() {
    const raw = storage.get(KEY, SEED_SETTINGS);
    return {
      ...SEED_SETTINGS,
      ...raw,
      payment: normalizePaymentSettings(raw?.payment),
      giftBox: normalizeGiftBoxSettings(raw?.giftBox),
    };
  },

  async fetchPublic() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/store/settings');
      const data = res.data;
      return data ? { ...data, payment: normalizePaymentSettings(data.payment) } : data;
    }
    return this.get();
  },

  async fetchAdmin() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/settings', { auth: true });
      const data = res.data;
      return data ? { ...data, payment: normalizePaymentSettings(data.payment) } : data;
    }
    return this.get();
  },

  async updatePayment(paymentPatch) {
    if (isApiEnabled()) {
      const res = await apiClient.put('/admin/settings/payment', paymentPatch, { auth: true });
      return res.data;
    }

    const current = this.get();
    const updated = {
      ...current,
      payment: {
        ...current.payment,
        ...paymentPatch,
      },
    };
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'payment',
      action: 'تحديث بيانات الدفع',
      summary: 'تم تعديل أرقام أو بيانات التحويل (Vodafone Cash / InstaPay)',
      oldValue: `VF: ${current.payment.vodafoneCashNumber} | IP: ${current.payment.instaPayHandle}`,
      newValue: `VF: ${updated.payment.vodafoneCashNumber} | IP: ${updated.payment.instaPayHandle}`,
    });
    return updated;
  },

  async updateShipping(shippingZones, freeShippingThreshold) {
    if (isApiEnabled()) {
      const res = await apiClient.put(
        '/admin/settings/shipping',
        {
          shippingZones: shippingZones.map((z) => ({
            id: z.id,
            code: z.code || z.id,
            name: z.name,
            fee: Math.max(0, Number(z.fee) || 0),
          })),
          freeShippingThreshold: Math.max(0, Number(freeShippingThreshold) || 0),
        },
        { auth: true }
      );
      return res.data;
    }

    const current = this.get();
    const updated = {
      ...current,
      shippingZones: shippingZones.map((z) => ({
        ...z,
        fee: Math.max(0, Number(z.fee) || 0),
      })),
      freeShippingThreshold: Math.max(0, Number(freeShippingThreshold) || 0),
    };
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'shipping',
      action: 'تحديث أسعار الشحن',
      summary: 'تم تحديث تعريفة الشحن والحد الأدنى للشحن المجاني',
      oldValue: `شحن مجاني فوق ${current.freeShippingThreshold} ج.م`,
      newValue: `شحن مجاني فوق ${updated.freeShippingThreshold} ج.م`,
    });
    return updated;
  },

  async updateGiftBox(giftBoxPatch) {
    const normalized = normalizeGiftBoxSettings({
      ...giftBoxPatch,
      updatedAt: new Date().toISOString(),
    });

    if (isApiEnabled()) {
      const res = await apiClient.put('/admin/settings/gift-box', normalized, { auth: true });
      return res.data;
    }

    const current = this.get();
    const prev = current.giftBox || DEFAULT_GIFT_BOX_SETTINGS;
    const updated = {
      ...current,
      giftBox: normalized,
    };
    storage.set(KEY, updated);

    const oldLabel =
      prev.mode === 'fixed' ? `${prev.fixedPercent}%` : `${prev.minPercent}% – ${prev.maxPercent}%`;
    const newLabel =
      normalized.mode === 'fixed'
        ? `${normalized.fixedPercent}%`
        : `${normalized.minPercent}% – ${normalized.maxPercent}%`;

    activityLogService.log({
      entity: 'coupon',
      action: 'تحديث صندوق الهدايا',
      summary: `تعديل صندوق الهدايا (${normalized.enabled ? 'مفعّل' : 'موقوف'} — العرض ${normalized.offerDurationMinutes} د / الصلاحية ${normalized.couponValidityMinutes} د)`,
      oldValue: oldLabel,
      newValue: newLabel,
    });
    return updated;
  },
};
