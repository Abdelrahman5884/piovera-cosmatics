const STORAGE_PREFIX = 'piovera_cosmatics_v1_';

export const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (raw === null) {
        this.set(key, fallback);
        return structuredClone(fallback);
      }
      return JSON.parse(raw);
    } catch {
      return structuredClone(fallback);
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch (err) {
      console.error('[Piovera Storage] Failed to persist key:', key, err);
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch {
      // Ignore storage errors
    }
  },
};

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
