import { SEED_SETTINGS } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'settings';

export const settingsService = {
  get() {
    return storage.get(KEY, SEED_SETTINGS);
  },

  async fetchPublic() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/store/settings');
      return res.data;
    }
    return this.get();
  },

  async fetchAdmin() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/settings', { auth: true });
      return res.data;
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
};
