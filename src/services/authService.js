import { apiClient, authTokenStorage, isApiEnabled } from './apiClient';
import { storage } from './storage';
import { activityLogService } from './activityLogService';

const FALLBACK_AUTH_KEY = 'admin_session';

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@piovera.com',
  password: 'Piovera@2026',
};

export const authService = {
  hasSession() {
    if (isApiEnabled()) {
      return Boolean(authTokenStorage.get());
    }
    return Boolean(storage.get(FALLBACK_AUTH_KEY, false));
  },

  async login(email, password) {
    if (isApiEnabled()) {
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
    }

    const ok =
      email.trim().toLowerCase() === DEMO_ADMIN_CREDENTIALS.email &&
      password === DEMO_ADMIN_CREDENTIALS.password;
    if (!ok) {
      throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }
    storage.set(FALLBACK_AUTH_KEY, true);
    activityLogService.log({
      entity: 'auth',
      action: 'تسجيل دخول',
      summary: 'تم تسجيل دخول مسؤول النظام إلى لوحة التحكم',
    });
    return {
      user: { name: 'Super Admin', email: DEMO_ADMIN_CREDENTIALS.email, role: 'super_admin' },
      token: 'local-demo-token',
    };
  },

  async me() {
    if (!isApiEnabled()) {
      return storage.get(FALLBACK_AUTH_KEY, false)
        ? { name: 'Super Admin', email: DEMO_ADMIN_CREDENTIALS.email, role: 'super_admin' }
        : null;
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
    if (!isApiEnabled()) return;
    await apiClient.put(
      '/admin/auth/password',
      {
        currentPassword,
        newPassword,
        newPassword_confirmation: newPassword,
      },
      { auth: true }
    );
  },
};
