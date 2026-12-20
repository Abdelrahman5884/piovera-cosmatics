import { SEED_ACTIVITY_LOGS } from '../data/seedData';
import { storage, generateId } from './storage';

const KEY = 'activity_logs';

export const activityLogService = {
  getAll() {
    return storage.get(KEY, SEED_ACTIVITY_LOGS);
  },

  log({ action, entity, summary, oldValue = '', newValue = '', actor = 'Super Admin' }) {
    const logs = this.getAll();
    const entry = {
      id: generateId('log'),
      timestamp: new Date().toISOString(),
      actor,
      entity,
      action,
      summary,
      oldValue: String(oldValue ?? ''),
      newValue: String(newValue ?? ''),
    };
    const updated = [entry, ...logs].slice(0, 200);
    storage.set(KEY, updated);
    return entry;
  },
};
