import { apiClient, authTokenStorage, isApiEnabled } from './apiClient';
import { storage } from './storage';

const FALLBACK_AUTH_KEY = 'admin_session';

export const authService = {
  hasSession() {
    if (isApiEnabled()) {
      return Boolean(authTokenStorage.get());
    }
    return Boolean(storage.get(FALLBACK_AUTH_KEY, false));
  },

  async login(email, password) {
    if (!isApiEnabled()) {
      throw new Error('تعذر الاتصال بالخادم، يرجى التأكد من تفعيل رابط الـ API');
    }

    const res = await apiClient.post('/admin/auth/login', {
      email: email.trim(),
      password,
      deviceName: 'piovera-web-admin',
    });
    const token = res?.data?.token;
    if (!token) {
      throw new Error('لم يتم استلام رمز الدخول من الخادم');
    }
    authTokenStorage.set(token);
    return res.data;
  },

  async me() {
    if (!isApiEnabled()) {
      return null;
    }
    if (!authTokenStorage.get()) return null;
    const res = await apiClient.get('/admin/auth/me', { auth: true });
    return res?.data || null;
  },

  async logout() {
    if (isApiEnabled()) {
      try {
        if (authTokenStorage.get()) {
          await apiClient.post('/admin/auth/logout', {}, { auth: true });
        }
      } catch {
        // Always clear local token even if server token already expired
      } finally {
        authTokenStorage.clear();
      }
      return;
    }

    storage.set(FALLBACK_AUTH_KEY, false);
  },

  async changePassword(currentPassword, newPassword) {
    if (!isApiEnabled()) {
      throw new Error('تغيير كلمة المرور يتطلب الاتصال بالخادم');
    }
    const res = await apiClient.put(
      '/admin/auth/password',
      {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: newPassword,
      },
      { auth: true }
    );
    return res;
  },
};
