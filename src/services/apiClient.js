import { getCurrentLang } from '../i18n/langState';

const TOKEN_STORAGE_KEY = 'piovera_cosmatics_v3_admin_token';

const rawBaseUrl = (import.meta.env.VITE_API_URL || '').trim();
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export function isApiEnabled() {
  return Boolean(API_BASE_URL);
}

export const authTokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  },
  set(token) {
    try {
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },
  clear() {
    this.set('');
  },
};

export class ApiError extends Error {
  constructor(message, { status = 0, errorCode = 'API_ERROR', errors = {}, payload = null, isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errorCode = errorCode;
    this.errors = errors;
    this.payload = payload;
    this.isNetworkError = isNetworkError;
  }
}

function buildUrl(path, query = null) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${cleanPath}`;
  if (!query) return url;

  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'all') {
      params.append(key, String(val));
    }
  });
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function request(method, path, { body, query, auth = false, headers = {} } = {}) {
  if (!isApiEnabled()) {
    throw new ApiError('API URL is not configured', { errorCode: 'API_DISABLED' });
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const reqHeaders = {
    Accept: 'application/json',
    ...(!isFormData && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...headers,
  };

  if (auth) {
    const token = authTokenStorage.get();
    if (token) {
      reqHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: reqHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    const isEn = getCurrentLang() === 'en';
    throw new ApiError(
      isEn
        ? 'Unable to connect to the server. Please check your connection and try again.'
        : 'تعذر الاتصال بالخادم، يرجى التأكد من تشغيل السيرفر والاتصال بالإنترنت',
      {
        status: 0,
        errorCode: 'NETWORK_ERROR',
        isNetworkError: true,
      }
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (response.status === 401 && auth) {
    authTokenStorage.clear();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('piovera:unauthorized'));
    }
  }

  if (!response.ok) {
    const isEn = getCurrentLang() === 'en';
    const message =
      payload?.message ||
      (isEn
        ? `Server request failed (${response.status})`
        : `حدث خطأ في الاتصال بالخادم (${response.status})`);
    throw new ApiError(message, {
      status: response.status,
      errorCode: payload?.errorCode || 'HTTP_ERROR',
      errors: payload?.errors || {},
      payload,
    });
  }

  return payload;
}

export const apiClient = {
  get(path, options = {}) {
    return request('GET', path, options);
  },
  post(path, body, options = {}) {
    return request('POST', path, { ...options, body });
  },
  put(path, body, options = {}) {
    return request('PUT', path, { ...options, body });
  },
  patch(path, body, options = {}) {
    return request('PATCH', path, { ...options, body });
  },
  delete(path, options = {}) {
    return request('DELETE', path, options);
  },

  async downloadFile(path, { auth = false, fallbackFilename = 'export.csv' } = {}) {
    const reqHeaders = {};
    if (auth) {
      const token = authTokenStorage.get();
      if (token) {
        reqHeaders.Authorization = `Bearer ${token}`;
      }
    }

    const response = await fetch(buildUrl(path), {
      method: 'GET',
      headers: reqHeaders,
    });

    if (response.status === 401 && auth) {
      authTokenStorage.clear();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('piovera:unauthorized'));
      }
    }

    if (!response.ok) {
      throw new ApiError('تعذر تحميل الملف من الخادم', { status: response.status });
    }

    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') || '';
    const match = /filename="?([^"]+)"?/i.exec(disposition);
    const filename = match ? match[1] : fallbackFilename;
    const exportedCount = Number(response.headers.get('x-exported-count') || 0);

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return { filename, count: exportedCount };
  },
};
