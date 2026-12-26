import { SEED_COUPONS } from '../data/seedData';
import { storage, generateId } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'coupons';
const GIFT_SEED_FLAG = 'gift_coupons_synced_v1';

export const couponService = {
  getAll() {
    const list = storage.get(KEY, SEED_COUPONS);
    if (!storage.get(GIFT_SEED_FLAG, false)) {
      const existingCodes = new Set(list.map((c) => c.code.toUpperCase()));
      const missingGifts = SEED_COUPONS.filter(
        (c) => c.id.startsWith('cpn-gift-') && !existingCodes.has(c.code.toUpperCase())
      );
      storage.set(GIFT_SEED_FLAG, true);
      if (missingGifts.length > 0) {
        const merged = [...list, ...missingGifts];
        storage.set(KEY, merged);
        return merged;
      }
    }
    return list;
  },

  validate(rawCode, subtotal) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { valid: false, message: 'يرجى إدخال كود الخصم' };

    const coupon = this.getAll().find((c) => c.code.toUpperCase() === code);
    if (!coupon) return { valid: false, message: 'كود الخصم غير صحيح' };
    if (!coupon.active) return { valid: false, message: 'هذا الكود غير مفعل حالياً' };

    if (coupon.expiresAt) {
      const expiry = new Date(`${coupon.expiresAt}T23:59:59`);
      if (!Number.isNaN(expiry.getTime()) && expiry < new Date()) {
        return { valid: false, message: 'انتهت صلاحية كود الخصم' };
      }
    }

    if (coupon.minOrder && subtotal < coupon.minOrder) {
      return {
        valid: false,
        message: `الحد الأدنى لاستخدام هذا الكود هو ${coupon.minOrder} ج.م`,
      };
    }

    const discount =
      coupon.type === 'percent'
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(subtotal, Number(coupon.value) || 0);

    return {
      valid: true,
      coupon,
      discount,
      message:
        coupon.type === 'percent'
          ? `تم تطبيق خصم ${coupon.value}% (${discount} ج.م)`
          : `تم تطبيق خصم فوري بقيمة ${discount} ج.م`,
    };
  },

  create(data) {
    const list = this.getAll();
    const code = String(data.code || '').trim().toUpperCase();
    if (list.some((c) => c.code.toUpperCase() === code)) {
      throw new Error('كود الخصم مستخدم بالفعل');
    }
    const item = {
      id: generateId('cpn'),
      code,
      type: data.type === 'fixed' ? 'fixed' : 'percent',
      value: Number(data.value) || 0,
      minOrder: Number(data.minOrder) || 0,
      active: data.active ?? true,
      expiresAt: data.expiresAt || '',
      usageCount: 0,
      description: data.description?.trim() || '',
    };
    const updated = [item, ...list];
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'coupon',
      action: 'إنشاء كود خصم',
      summary: `تم إنشاء كود الخصم ${item.code}`,
      newValue: item.type === 'percent' ? `${item.value}%` : `${item.value} ج.م`,
    });
    return item;
  },

  update(id, patch) {
    const list = this.getAll();
    const prev = list.find((c) => c.id === id);
    if (!prev) return null;
    const updated = list.map((c) => (c.id === id ? { ...c, ...patch } : c));
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'coupon',
      action: 'تحديث كود خصم',
      summary: `تم تعديل الكود ${prev.code}`,
      oldValue: prev.active ? 'مفعل' : 'متوقف',
      newValue: (patch.active ?? prev.active) ? 'مفعل' : 'متوقف',
    });
    return updated.find((c) => c.id === id);
  },

  delete(id) {
    const list = this.getAll();
    const target = list.find((c) => c.id === id);
    const updated = list.filter((c) => c.id !== id);
    storage.set(KEY, updated);
    if (target) {
      activityLogService.log({
        entity: 'coupon',
        action: 'حذف كود خصم',
        summary: `تم حذف كود الخصم ${target.code}`,
        oldValue: target.code,
      });
    }
    return updated;
  },

  incrementUsage(code) {
    if (!code) return;
    const list = this.getAll();
    const updated = list.map((c) =>
      c.code.toUpperCase() === code.toUpperCase()
        ? { ...c, usageCount: (c.usageCount || 0) + 1 }
        : c
    );
    storage.set(KEY, updated);
  },
};
