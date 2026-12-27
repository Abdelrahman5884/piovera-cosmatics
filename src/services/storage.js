const STORAGE_PREFIX = 'piovera_cosmatics_v3_';
const STATIC_PURGE_FLAG = `${STORAGE_PREFIX}static_purged_v2`;

const LEGACY_ORDER_IDS = new Set(['ord-1001', 'ord-1002', 'ord-1003', 'ord-1004', 'ord-1005']);
const LEGACY_COST_IDS = new Set(['cost-ads-dec', 'cost-pack-dec', 'cost-ship-subsidy']);
const LEGACY_LOG_IDS = new Set(['log-1', 'log-2', 'log-3']);
const LEGACY_PRODUCT_COSTS = {
  'prod-shampoo': 145,
  'prod-conditioner': 155,
  'prod-mask': 185,
  'prod-serum': 160,
};

function purgeLegacyStaticDataOnce() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    if (localStorage.getItem(STATIC_PURGE_FLAG) === '1') return;

    const cleanArray = (key, badIds) => {
      const fullKey = `${STORAGE_PREFIX}${key}`;
      const raw = localStorage.getItem(fullKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        localStorage.setItem(fullKey, JSON.stringify(parsed.filter((item) => !badIds.has(item?.id))));
      }
    };

    cleanArray('orders', LEGACY_ORDER_IDS);
    cleanArray('financial_costs', LEGACY_COST_IDS);
    cleanArray('activity_logs', LEGACY_LOG_IDS);

    const prodKey = `${STORAGE_PREFIX}products`;
    const prodRaw = localStorage.getItem(prodKey);
    if (prodRaw) {
      const parsed = JSON.parse(prodRaw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.map((p) =>
          p && LEGACY_PRODUCT_COSTS[p.id] === Number(p.costPrice)
            ? { ...p, costPrice: 0 }
            : p
        );
        localStorage.setItem(prodKey, JSON.stringify(cleaned));
      }
    }

    const cpnKey = `${STORAGE_PREFIX}coupons`;
    const cpnRaw = localStorage.getItem(cpnKey);
    if (cpnRaw) {
      const parsed = JSON.parse(cpnRaw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.map((c) => {
          if (c?.id === 'cpn-1' && c.usageCount === 24) return { ...c, usageCount: 0 };
          if (c?.id === 'cpn-2' && c.usageCount === 9) return { ...c, usageCount: 0 };
          return c;
        });
        localStorage.setItem(cpnKey, JSON.stringify(cleaned));
      }
    }

    localStorage.setItem(STATIC_PURGE_FLAG, '1');
  } catch {
    // Ignore storage cleanup errors
  }
}

purgeLegacyStaticDataOnce();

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
