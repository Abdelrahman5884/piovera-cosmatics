import { SEED_CATEGORIES } from '../data/seedData';
import { storage, generateId } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'categories';

export const categoryService = {
  getAll() {
    const list = storage.get(KEY, SEED_CATEGORIES);
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  getVisible() {
    return this.getAll().filter((c) => c.visible !== false);
  },

  create(data) {
    const list = this.getAll();
    const nextOrder = list.length ? Math.max(...list.map((c) => c.order ?? 0)) + 1 : 1;
    const item = {
      id: generateId('cat'),
      name: data.name.trim(),
      slug: data.slug?.trim() || generateId('slug'),
      description: data.description?.trim() || '',
      order: nextOrder,
      visible: data.visible ?? true,
    };
    const updated = [...list, item];
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'category',
      action: 'إضافة تصنيف',
      summary: `تمت إضافة تصنيف "${item.name}"`,
      newValue: item.name,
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
      entity: 'category',
      action: 'تعديل تصنيف',
      summary: `تم تحديث تصنيف "${prev.name}"`,
      oldValue: `${prev.name} (${prev.visible ? 'ظاهر' : 'مخفي'})`,
      newValue: `${patch.name ?? prev.name} (${(patch.visible ?? prev.visible) ? 'ظاهر' : 'مخفي'})`,
    });
    return updated.find((c) => c.id === id);
  },

  reorder(orderedIds) {
    const list = this.getAll();
    const map = new Map(list.map((c) => [c.id, c]));
    const updated = orderedIds
      .map((id, idx) => {
        const cat = map.get(id);
        return cat ? { ...cat, order: idx + 1 } : null;
      })
      .filter(Boolean);
    storage.set(KEY, updated);
    activityLogService.log({
      entity: 'category',
      action: 'إعادة ترتيب التصنيفات',
      summary: 'تم تعديل ترتيب ظهور التصنيفات في المتجر',
    });
    return updated;
  },

  delete(id) {
    const list = this.getAll();
    const target = list.find((c) => c.id === id);
    const updated = list.filter((c) => c.id !== id);
    storage.set(KEY, updated);
    if (target) {
      activityLogService.log({
        entity: 'category',
        action: 'حذف تصنيف',
        summary: `تم حذف تصنيف "${target.name}"`,
        oldValue: target.name,
      });
    }
    return updated;
  },
};
