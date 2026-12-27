import { SEED_PRODUCTS } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'products';

const STATUS_LABELS = {
  approved: 'معروض للعملاء',
  pending: 'قيد المراجعة',
  hidden: 'مخفي',
};

const SEED_COST_BY_ID = Object.fromEntries(
  SEED_PRODUCTS.map((p) => [p.id, Number(p.costPrice) || 0])
);

export const productService = {
  getAll() {
    const list = storage.get(KEY, SEED_PRODUCTS);
    return list.map((p) =>
      p.costPrice === undefined
        ? { ...p, costPrice: SEED_COST_BY_ID[p.id] ?? 0 }
        : p
    );
  },

  getApproved() {
    return this.getAll().filter((p) => p.status === 'approved');
  },

  getById(id) {
    return this.getAll().find((p) => p.id === id) || null;
  },

  async fetchPublic(filters = {}) {
    if (isApiEnabled()) {
      const res = await apiClient.get('/store/products', { query: filters });
      return res.data || [];
    }
    return this.getApproved();
  },

  async fetchAdmin(filters = {}) {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/products', { auth: true, query: filters });
      return res.data || [];
    }
    return this.getAll();
  },

  async create(data) {
    if (isApiEnabled()) {
      const res = await apiClient.post('/admin/products', data, { auth: true });
      return res.data;
    }

    const list = this.getAll();
    const item = {
      id: generateId('prod'),
      name: data.name.trim(),
      englishName: data.englishName?.trim() || '',
      categoryId: data.categoryId,
      shortDescription: data.shortDescription?.trim() || '',
      fullDescription: data.fullDescription?.trim() || '',
      price: Number(data.price) || 0,
      oldPrice: data.oldPrice ? Number(data.oldPrice) : null,
      costPrice: Math.max(0, Number(data.costPrice) || 0),
      stock: Math.max(0, Number(data.stock) || 0),
      size: data.size?.trim() || '150 مل',
      hairType: data.hairType?.trim() || 'جميع أنواع الشعر',
      ingredients: Array.isArray(data.ingredients)
        ? data.ingredients.filter(Boolean)
        : String(data.ingredients || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
      usage: Array.isArray(data.usage)
        ? data.usage.filter(Boolean)
        : String(data.usage || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
      image: data.image || '/images/gosmooth-serum.jpg',
      gallery: data.gallery?.length ? data.gallery : [data.image || '/images/gosmooth-serum.jpg'],
      badge: data.badge?.trim() || '',
      status: data.status || 'pending',
      featured: Boolean(data.featured),
      rating: 5.0,
      reviewsCount: 0,
    };
    const updated = [item, ...list];
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'product',
      action: 'إضافة منتج',
      summary: `تم إنشاء منتج "${item.name}" بحالة (${STATUS_LABELS[item.status] || item.status})`,
      newValue: `${item.price} ج.م`,
    });
    return item;
  },

  async update(id, patch) {
    if (isApiEnabled()) {
      const keys = Object.keys(patch);
      if (keys.length === 1 && keys[0] === 'status') {
        const res = await apiClient.patch(`/admin/products/${encodeURIComponent(id)}/status`, {
          status: patch.status,
        }, { auth: true });
        return res.data;
      }

      if (keys.every((k) => k === 'price' || k === 'oldPrice' || k === 'costPrice') && patch.price !== undefined) {
        const res = await apiClient.patch(`/admin/products/${encodeURIComponent(id)}/price`, patch, {
          auth: true,
        });
        return res.data;
      }

      const res = await apiClient.patch(`/admin/products/${encodeURIComponent(id)}`, patch, {
        auth: true,
      });
      return res.data;
    }

    const list = this.getAll();
    const prev = list.find((p) => p.id === id);
    if (!prev) return null;

    const normalizedPatch = {
      ...patch,
      ...(patch.price !== undefined ? { price: Number(patch.price) || 0 } : {}),
      ...(patch.oldPrice !== undefined
        ? { oldPrice: patch.oldPrice === '' || patch.oldPrice === null ? null : Number(patch.oldPrice) }
        : {}),
      ...(patch.costPrice !== undefined
        ? { costPrice: Math.max(0, Number(patch.costPrice) || 0) }
        : {}),
      ...(patch.stock !== undefined ? { stock: Math.max(0, Number(patch.stock) || 0) } : {}),
    };

    const updated = list.map((p) => (p.id === id ? { ...p, ...normalizedPatch } : p));
    storage.set(KEY, updated);

    if (patch.price !== undefined && Number(patch.price) !== prev.price) {
      activityLogService.log({
        entity: 'product',
        action: 'تحديث سعر',
        summary: `تم تعديل سعر "${prev.name}"`,
        oldValue: `${prev.price} ج.م`,
        newValue: `${Number(patch.price)} ج.م`,
      });
    } else if (patch.costPrice !== undefined && Number(patch.costPrice) !== (prev.costPrice ?? 0)) {
      activityLogService.log({
        entity: 'finance',
        action: 'تحديث تكلفة منتج',
        summary: `تم تعديل تكلفة القطعة لمنتج "${prev.name}"`,
        oldValue: `${prev.costPrice ?? 0} ج.م`,
        newValue: `${Math.max(0, Number(patch.costPrice) || 0)} ج.م`,
      });
    } else if (patch.status && patch.status !== prev.status) {
      activityLogService.log({
        entity: 'product',
        action: 'تغيير حالة منتج',
        summary: `تغيير حالة عرض "${prev.name}"`,
        oldValue: STATUS_LABELS[prev.status] || prev.status,
        newValue: STATUS_LABELS[patch.status] || patch.status,
      });
    } else {
      activityLogService.log({
        entity: 'product',
        action: 'تعديل منتج',
        summary: `تم تحديث بيانات "${prev.name}"`,
      });
    }

    return updated.find((p) => p.id === id);
  },

  async delete(id) {
    if (isApiEnabled()) {
      await apiClient.delete(`/admin/products/${encodeURIComponent(id)}`, { auth: true });
      return true;
    }

    const list = this.getAll();
    const target = list.find((p) => p.id === id);
    const updated = list.filter((p) => p.id !== id);
    storage.set(KEY, updated);
    if (target) {
      activityLogService.log({
        entity: 'product',
        action: 'حذف منتج',
        summary: `تم حذف المنتج "${target.name}"`,
        oldValue: `${target.price} ج.م`,
      });
    }
    return updated;
  },

  deductStock(orderItems) {
    const list = this.getAll();
    const deductions = new Map();

    orderItems.forEach((item) => {
      const qty = Number(item.quantity) || 1;
      if (item.isBundle && Array.isArray(item.bundleProductIds)) {
        item.bundleProductIds.forEach((pid) => {
          deductions.set(pid, (deductions.get(pid) || 0) + qty);
        });
      } else {
        deductions.set(item.id, (deductions.get(item.id) || 0) + qty);
      }
    });

    const updated = list.map((p) => {
      const qty = deductions.get(p.id);
      if (!qty) return p;
      return { ...p, stock: Math.max(0, (p.stock || 0) - qty) };
    });

    storage.set(KEY, updated);
    return updated;
  },
};
