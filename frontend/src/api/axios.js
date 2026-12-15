import axios from 'axios';

export const AUTH_TOKEN_KEY = 'pingpoint_auth_token';
export const AUTH_USER_KEY = 'pingpoint_auth_user';
export const UNAUTHORIZED_EVENT = 'pingpoint:unauthorized';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/users/login/') ||
      requestUrl.includes('/users/register/');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }

    return Promise.reject(error);
  }
);

/**
 * Extracts a human-readable error message from Django REST Framework responses.
 */
export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection.';
    }
    return 'Unable to reach the PingPoint server. Verify the Django backend is running at ' + API_BASE_URL;
  }

  const data = error.response.data;
  if (!data) return fallback;

  if (typeof data === 'string') return data;
  if (typeof data.error === 'string') return data.error;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data.message === 'string') return data.message;

  if (typeof data === 'object') {
    const fieldMessages = Object.entries(data)
      .map(([field, value]) => {
        const msg = Array.isArray(value) ? value.join(' ') : String(value);
        return field === 'non_field_errors' ? msg : `${field}: ${msg}`;
      })
      .filter(Boolean);

    if (fieldMessages.length > 0) {
      return fieldMessages.join(' | ');
    }
  }

  return fallback;
}

export default apiClient;
