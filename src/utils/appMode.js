const rawMode = (import.meta.env.VITE_APP_MODE || 'storefront').trim().toLowerCase();

export const APP_MODE =
  rawMode === 'admin' || rawMode === 'all' ? rawMode : 'storefront';

export const IS_STOREFRONT_ONLY = APP_MODE === 'storefront';
export const IS_ADMIN_ONLY = APP_MODE === 'admin';

export const STOREFRONT_URL = (
  import.meta.env.VITE_STOREFRONT_URL || 'https://piovera-cosmatics.vercel.app'
).replace(/\/+$/, '');
