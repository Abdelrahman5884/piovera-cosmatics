import {
  SEED_BUNDLES,
  SEED_CATEGORIES,
  SEED_FAQS,
  SEED_PRODUCTS,
} from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { reviewService } from './reviewService';
import { normalizePaymentSettings, settingsService } from './settingsService';
import { storage } from './storage';

export const storefrontService = {
  async bootstrap() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/store/bootstrap');
      const data = res.data;
      if (data?.settings) {
        return {
          ...data,
          settings: {
            ...data.settings,
            payment: normalizePaymentSettings(data.settings.payment),
          },
        };
      }
      return data;
    }

    return {
      categories: storage.get('categories', SEED_CATEGORIES),
      products: storage.get('products', SEED_PRODUCTS),
      bundles: SEED_BUNDLES,
      reviews: reviewService.getAllLocal().filter((r) => r.isApproved !== false),
      faqs: SEED_FAQS,
      settings: settingsService.get(),
    };
  },

  async fetchDashboardOverview() {
    if (!isApiEnabled()) return null;
    const res = await apiClient.get('/admin/dashboard/overview', { auth: true });
    return res.data;
  },

  async submitReview(payload) {
    if (!isApiEnabled()) return null;
    const res = await apiClient.post('/store/reviews', payload);
    return res.data;
  },
};
