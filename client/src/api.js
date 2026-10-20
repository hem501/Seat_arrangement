/**
 * Centralized API configuration for Exam Seating Portal.
 * Supports:
 *  1. Environment variable VITE_API_URL or VITE_BACKEND_URL (.env)
 *  2. Runtime live override stored in localStorage (allows switching/testing Render URL in UI)
 *  3. Local dev fallback (Vite proxy forwards /api to http://localhost:5000)
 */

export function getApiBase() {
  // Check runtime override first (if user configured URL in UI modal)
  if (typeof window !== 'undefined') {
    const custom = window.localStorage.getItem('EXAM_PORTAL_API_URL');
    if (custom && custom.trim()) {
      return custom.trim().replace(/\/+$/, '');
    }
  }

  // Check Vite environment variables
  const envUrl =
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    '';

  return envUrl.trim().replace(/\/+$/, '');
}

export function setApiBase(url) {
  if (typeof window !== 'undefined') {
    if (url && url.trim()) {
      window.localStorage.setItem('EXAM_PORTAL_API_URL', url.trim().replace(/\/+$/, ''));
    } else {
      window.localStorage.removeItem('EXAM_PORTAL_API_URL');
    }
  }
}

export function apiUrl(endpoint) {
  const base = getApiBase();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${base}${cleanEndpoint}`;
}

export async function apiFetch(endpoint, options = {}) {
  const url = apiUrl(endpoint);
  return fetch(url, options);
}

export async function pingBackend(testUrl = null) {
  const base = (testUrl !== null ? testUrl : getApiBase()).replace(/\/+$/, '');
  const cleanUrl = `${base}/api/health`;
  const start = performance.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(cleanUrl, { signal: controller.signal });
    clearTimeout(timeoutId);
    const latency = Math.round(performance.now() - start);
    if (!res.ok) {
      return { ok: false, latency, error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    return { ok: true, latency, data };
  } catch (err) {
    const latency = Math.round(performance.now() - start);
    return { ok: false, latency, error: err.message || 'Connection failed' };
  }
}
