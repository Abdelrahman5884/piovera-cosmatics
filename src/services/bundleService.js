import { SEED_BUNDLES } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'bundles';

function normalizeBundle(b, idx = 0) {
  return {
    ...b,
    isActive: b.isActive !== false,
    highlight: Boolean(b.highlight),
    order: b.order !== undefined ? Number(b.order) : idx + 1,
    productIds: Array.isArray(b.productIds) ? b.productIds : [],
    price: Number(b.price) || 0,
    oldPrice: b.oldPrice ? Number(b.oldPrice) : null,
  };
}

function sortBundles(list) {
  return [...list].sort((a, b) => {
    const hDiff = Number(Boolean(b.highlight)) - Number(Boolean(a.highlight));
    if (hDiff !== 0) return hDiff;
    return (Number(a.order) || 0) - (Number(b.order) || 0);
  });
}

export const bundleService = {
  getAll() {
    const list = storage.get(KEY, SEED_BUNDLES);
    return sortBundles(list.map((b, idx) => normalizeBundle(b, idx)));
  },

  getActive() {
    return this.getAll().filter((b) => b.isActive !== false);
  },

  async fetchPublic() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/store/bundles');
      return sortBundles((res.data || []).map((b, idx) => normalizeBundle(b, idx)));
    }
    return this.getActive();
  },

  async fetchAdmin() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/bundles', { auth: true });
      return sortBundles((res.data || []).map((b, idx) => normalizeBundle(b, idx)));
    }
    return this.getAll();
  },

  async create(data) {
    if (isApiEnabled()) {
      const res = await apiClient.post('/admin/bundles', data, { auth: true });
      return normalizeBundle(res.data);
    }

    const list = this.getAll();
    const item = normalizeBundle(
      {
        id: generateId('bundle'),
        name: String(data.name || '').trim(),
        subtitle: String(data.subtitle || '').trim(),
        description: String(data.description || '').trim(),
        productIds: Array.isArray(data.productIds) ? data.productIds : [],
        products: Array.isArray(data.products) ? data.products : [],
        price: Number(data.price) || 0,
        oldPrice: data.oldPrice ? Number(data.oldPrice) : null,
        badge: String(data.badge || '').trim(),
        highlight: Boolean(data.highlight),
        isActive: data.isActive !== false,
        order: data.sortOrder !== undefined ? Number(data.sortOrder) : list.length + 1,
        image: data.image || '/images/gosmooth-collection.jpg',
      },
      list.length
    );

    const updated = sortBundles([item, ...list]);
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'bundle',
      action: 'إضافة باقة',
      summary: `تمت إضافة الباقة "${item.name}"`,
      newValue: `${item.price} ج.م`,
    });
    return item;
  },

  async update(id, patch) {
    if (isApiEnabled()) {
      const res = await apiClient.patch(`/admin/bundles/${encodeURIComponent(id)}`, patch, {
        auth: true,
      });
      return normalizeBundle(res.data);
    }

    const list = this.getAll();
    const prev = list.find((b) => b.id === id);
    if (!prev) return null;

    const normalizedPatch = {
      ...patch,
      ...(patch.price !== undefined ? { price: Number(patch.price) || 0 } : {}),
      ...(patch.oldPrice !== undefined
        ? { oldPrice: patch.oldPrice === '' || patch.oldPrice === null ? null : Number(patch.oldPrice) }
        : {}),
      ...(patch.sortOrder !== undefined ? { order: Number(patch.sortOrder) || 1 } : {}),
    };

    const updated = sortBundles(
      list.map((b, idx) => (b.id === id ? normalizeBundle({ ...b, ...normalizedPatch }, idx) : b))
    );
    storage.set(KEY, updated);

    activityLogService.log({
      entity: 'bundle',
      action: 'تحديث باقة',
      summary: `تم تحديث الباقة "${normalizedPatch.name || prev.name}"`,
      oldValue: `${prev.price} ج.م`,
      newValue: `${normalizedPatch.price ?? prev.price} ج.م`,
    });

    return updated.find((b) => b.id === id);
  },

  async delete(id) {
    if (isApiEnabled()) {
      await apiClient.delete(`/admin/bundles/${encodeURIComponent(id)}`, { auth: true });
      return true;
    }

    const list = this.getAll();
    const target = list.find((b) => b.id === id);
    const updated = list.filter((b) => b.id !== id);
    storage.set(KEY, updated);
    if (target) {
      activityLogService.log({
        entity: 'bundle',
        action: 'حذف باقة',
        summary: `تم حذف الباقة "${target.name}"`,
        oldValue: target.name,
      });
    }
    return updated;
  },
};
