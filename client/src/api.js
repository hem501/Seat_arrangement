/**
 * Centralized API configuration for Exam Seating Portal.
 * Supports both local development (via Vite proxy) and production on Render / Vercel
 * via the VITE_API_URL environment variable.
 */

const rawBase = import.meta.env.VITE_API_URL || '';
export const API_BASE = rawBase.replace(/\/+$/, '');

export function apiUrl(endpoint) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE}${cleanEndpoint}`;
}

export async function apiFetch(endpoint, options = {}) {
  const url = apiUrl(endpoint);
  return fetch(url, options);
}
