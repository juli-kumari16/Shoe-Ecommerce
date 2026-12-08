const rawBaseUrl =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:5001' : '');

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');
export const SOCKET_SERVER_URL = API_BASE_URL || undefined;

/**
 * Build an API URL that targets the dev server locally and uses same-origin
 * relative paths when served from the backend in production.
 */
export function apiUrl(path) {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
