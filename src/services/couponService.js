import { SEED_COUPONS } from '../data/seedData';
import { ApiError, apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { activityLogService } from './activityLogService';
import { settingsService } from './settingsService';
import { getCurrentLang } from '../i18n/langState';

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

  async fetchAdmin() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/coupons', { auth: true });
      return res.data || [];
    }
    return this.getAll();
  },

  async validate(rawCode, subtotal) {
    if (isApiEnabled()) {
      try {
        const res = await apiClient.post('/store/coupons/validate', {
          code: String(rawCode || '').trim().toUpperCase(),
          subtotal: Number(subtotal) || 0,
        });
        return res.data;
      } catch (err) {
        if (err instanceof ApiError && err.payload?.data) {
          return err.payload.data;
        }
        return { valid: false, discount: 0, coupon: null, message: err.message || 'كود الخصم غير صالح' };
      }
    }

    return this.validateLocal(rawCode, subtotal);
  },

  validateLocal(rawCode, subtotal) {
    const isEn = getCurrentLang() === 'en';
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      return {
        valid: false,
        discount: 0,
        message: isEn ? 'Please enter a promo code' : 'يرجى إدخال كود الخصم',
      };
    }

    const coupon = this.getAll().find((c) => c.code.toUpperCase() === code);
    if (!coupon) {
      return {
        valid: false,
        discount: 0,
        message: isEn ? 'Invalid promo code' : 'كود الخصم غير صحيح',
      };
    }
    if (!coupon.active) {
      return {
        valid: false,
        discount: 0,
        message: isEn ? 'This promo code is currently inactive' : 'هذا الكود غير مفعل حالياً',
      };
    }

    if (coupon.expiresAt) {
      const expiry = new Date(`${coupon.expiresAt}T23:59:59`);
      if (!Number.isNaN(expiry.getTime()) && expiry < new Date()) {
        return {
          valid: false,
          discount: 0,
          message: isEn ? 'This promo code has expired' : 'انتهت صلاحية كود الخصم',
        };
      }
    }

    if (coupon.minOrder && subtotal < coupon.minOrder) {
      return {
        valid: false,
        discount: 0,
        message: isEn
          ? `Minimum order for this code is ${coupon.minOrder} EGP`
          : `الحد الأدنى لاستخدام هذا الكود هو ${coupon.minOrder} ج.م`,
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
          ? isEn
            ? `Applied ${coupon.value}% discount (${discount} EGP)`
            : `تم تطبيق خصم ${coupon.value}% (${discount} ج.م)`
          : isEn
            ? `Applied instant discount of ${discount} EGP`
            : `تم تطبيق خصم فوري بقيمة ${discount} ج.م`,
    };
  },

  async unboxGift(giftBoxOverride = null) {
    if (isApiEnabled()) {
      const res = await apiClient.post('/store/gift-box/unbox');
      return res.data;
    }

    const cfg = giftBoxOverride || settingsService.get().giftBox;
    if (cfg.enabled === false) {
      throw new Error('صندوق الهدايا غير متاح حالياً');
    }

    const minP = Math.max(1, Math.min(90, Number(cfg.minPercent) || 10));
    const maxP = Math.max(minP, Math.min(90, Number(cfg.maxPercent) || 25));
    const fixedP = Math.max(1, Math.min(90, Number(cfg.fixedPercent) || 15));
    const validityMin = Math.max(1, Number(cfg.couponValidityMinutes) || 30);
    const minOrder = Math.max(0, Number(cfg.minOrder) || 0);

    let percent;
    if (cfg.mode === 'fixed' || minP === maxP) {
      percent = cfg.mode === 'fixed' ? fixedP : minP;
    } else {
      const span = maxP - minP;
      const step = span >= 5 && minP % 5 === 0 && maxP % 5 === 0 ? 5 : 1;
      const candidates = [];
      for (let v = minP; v <= maxP; v += step) candidates.push(v);
      const weights = candidates.map((_, idx) => {
        const dist = Math.abs(idx - (candidates.length - 1) * 0.35);
        return Math.max(10, Math.round(45 - dist * 10));
      });
      const totalWeight = weights.reduce((s, w) => s + w, 0);
      let roll = Math.random() * totalWeight;
      percent = candidates[0];
      for (let i = 0; i < candidates.length; i += 1) {
        roll -= weights[i];
        if (roll <= 0) {
          percent = candidates[i];
          break;
        }
      }
    }

    const code = `GIFT${percent}`;
    const list = this.getAll();
    const existingIdx = list.findIndex((c) => c.code.toUpperCase() === code);
    const couponRecord = {
      id: existingIdx >= 0 ? list[existingIdx].id : `cpn-gift-${percent}`,
      code,
      type: 'percent',
      value: percent,
      minOrder,
      active: true,
      expiresAt: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      usageCount: existingIdx >= 0 ? list[existingIdx].usageCount || 0 : 0,
      description: `هدية صندوق الخصم — خصم ${percent}%`,
    };
    const nextList =
      existingIdx >= 0
        ? list.map((c, idx) => (idx === existingIdx ? couponRecord : c))
        : [...list, couponRecord];
    storage.set(KEY, nextList);

    const isEn = getCurrentLang() === 'en';
    const isVip = cfg.mode === 'range' && percent >= maxP;
    return {
      code,
      percent,
      badge: isVip ? `${percent}% VIP` : `${percent}%`,
      vip: isVip,
      title: isEn
        ? cfg.mode === 'fixed'
          ? 'Your Gift Is Ready!'
          : percent >= maxP
            ? 'Grand Prize!'
            : percent >= (minP + maxP) / 2
              ? 'Exclusive VIP Discount!'
              : 'A Special Gift for You!'
        : cfg.mode === 'fixed'
          ? 'هديتكِ جاهزة!'
          : percent >= maxP
            ? 'الجائزة الكبرى!'
            : percent >= (minP + maxP) / 2
              ? 'خصم VIP مميز!'
              : 'هدية رائعة لكِ!',
      subtitle: isEn
        ? `Instant ${percent}% OFF all PIOVERA products & bundles`
        : `خصم ${percent}% فوري على جميع منتجات وباقات PIOVERA`,
      expiresAt: Date.now() + validityMin * 60 * 1000,
    };
  },

  async create(data) {
    if (isApiEnabled()) {
      const res = await apiClient.post('/admin/coupons', data, { auth: true });
      return res.data;
    }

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

  async update(id, patch) {
    if (isApiEnabled()) {
      const res = await apiClient.patch(`/admin/coupons/${encodeURIComponent(id)}`, patch, {
        auth: true,
      });
      return res.data;
    }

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

  async delete(id) {
    if (isApiEnabled()) {
      await apiClient.delete(`/admin/coupons/${encodeURIComponent(id)}`, { auth: true });
      return true;
    }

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
