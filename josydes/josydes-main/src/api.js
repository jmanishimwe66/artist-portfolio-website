/* ==========================================================
   JOSYDES storefront – API client (/api/v1/*)
   ========================================================== */

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');
const TOKEN_KEY = 'josydes_customer_token_v1';
const USER_KEY = 'josydes_customer_user_v1';

export const resolveAssetUrl = (url) => {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  return BASE + (url.startsWith('/') ? url : '/' + url);
};

export function getCustomerToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch (_) { return null; }
}

export function getCustomerUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (_) { return null; }
}

function saveCustomerSession(data) {
  try {
    if (data && data.accessToken) localStorage.setItem(TOKEN_KEY, data.accessToken);
    if (data && data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  } catch (_) { /* ignore */ }
}

export function logoutCustomer() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch (_) { /* ignore */ }
}

function parseProblem(data, status) {
  if (data && typeof data === 'object') {
    if (data.errors && typeof data.errors === 'object') {
      const first = Object.values(data.errors)[0];
      if (first) return String(first);
    }
    if (data.detail) return String(data.detail);
    if (data.title) return String(data.title);
    if (data.message) return String(data.message);
  }
  return 'Request failed (' + status + ').';
}

async function http(method, path, body) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getCustomerToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (_) {
    throw new Error('Cannot reach the server. Please try again shortly.');
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(parseProblem(data, res.status));
    err.status = res.status;
    if (data && data.errors) err.fieldErrors = data.errors;
    throw err;
  }
  return data;
}

const qs = (params) => {
  const q = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') q.set(k, v);
  });
  const s = q.toString();
  return s ? '?' + s : '';
};

const normalizeProduct = (p) => ({
  ...p,
  sizes: Array.isArray(p.sizes) && p.sizes.length ? p.sizes.map((s) => String(s).toUpperCase()) : null,
  art: { src: resolveAssetUrl(p.image), alt: p.name, focus: '50% 40%' },
});

export async function listProducts({ category, size, active = true } = {}) {
  const list = await http('GET', '/api/v1/products' + qs({ category, size, active }));
  return list.map(normalizeProduct);
}

export async function listSessions({ active = true } = {}) {
  return http('GET', '/api/v1/sessions' + qs({ active }));
}

export async function listSlots({ availableOnly = true, from, to } = {}) {
  return http('GET', '/api/v1/slots' + qs({ availableOnly, from, to }));
}

export async function createBooking(payload) {
  return http('POST', '/api/v1/bookings', payload);
}

export async function createOrder(payload) {
  return http('POST', '/api/v1/orders', payload);
}

export async function createMessage(payload) {
  return http('POST', '/api/v1/messages', payload);
}

export async function registerCustomer(payload) {
  const data = await http('POST', '/api/v1/auth/register', payload);
  saveCustomerSession(data);
  return data;
}

export async function loginCustomer(payload) {
  const data = await http('POST', '/api/v1/auth/customer/login', payload);
  saveCustomerSession(data);
  return data;
}
