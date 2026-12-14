/* ==========================================================
   JOSYDES admin â€“ data layer (wired to /api/v1/*)
   ========================================================== */
import {
  CATEGORIES, IMAGE_SLOTS, SEED_URLS,
  seedBookings, seedContent, seedImages, seedMessages, seedOrders,
  seedProducts, seedSessions, seedSettings, seedUsers,
} from './seed.js';

export { CATEGORIES, IMAGE_SLOTS };

/* Defaults to the local backend so the panel works straight after extraction.
   Set VITE_API_URL in .env when the backend runs on another host or port. */
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');
export const usingBackend = Boolean(BASE);

/* ---------- helpers ---------- */

const TOKEN_KEY = 'josydes_admin_token_v2';
const ADMIN_KEY = 'josydes_admin_session_v3';

const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; } };
const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ } };

export const resolveAssetUrl = (url) => {
  if (!url) return null;
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  return BASE ? BASE + (url.startsWith('/') ? url : '/' + url) : url;
};

const stripBase = (url) => {
  if (!url) return null;
  if (BASE && url.startsWith(BASE + '/')) return url.slice(BASE.length);
  return url;
};

function parseProblem(data, status) {
  if (data && typeof data === 'object') {
    if (data.errors && typeof data.errors === 'object') {
      const firstField = Object.values(data.errors)[0];
      if (firstField) return String(firstField);
    }
    if (data.detail) return String(data.detail);
    if (data.message) return String(data.message);
    if (data.title) return String(data.title);
    if (data.error) return String(data.error);
  }
  return 'Something went wrong (' + status + ').';
}

async function http(method, path, body) {
  const headers = { Accept: 'application/json' };
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      credentials: 'include',
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (res.status === 401) {
    setToken(null);
    const err = new Error(parseProblem(data, 401) || 'Your session expired. Please sign in again.');
    err.status = 401;
    throw err;
  }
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
  image: resolveAssetUrl(p.image),
  sizes: Array.isArray(p.sizes) ? p.sizes.map((s) => String(s).toUpperCase()) : [],
});

/* ---------- local mock fallback (when VITE_API_URL is unset) ---------- */

const KEYS = {
  users: 'josydes_admin_users_v3',
  orders: 'josydes_admin_orders_v3',
  bookings: 'josydes_admin_bookings_v3',
  messages: 'josydes_admin_messages_v3',
  products: 'josydes_admin_products_v3',
  images: 'josydes_admin_images_v3',
  sessions: 'josydes_admin_sessions_v3',
  slots: 'josydes_admin_slots_v3',
  content: 'josydes_admin_content_v3',
  settings: 'josydes_admin_settings_v3',
  admin: ADMIN_KEY,
};

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 9);

function read(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v === null || v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (e) { throw new Error('Browser storage is full.'); }
}
const collection = (key, seed) => {
  const v = read(key, null);
  if (v) return v;
  write(key, seed);
  return seed;
};

const withSrc = (i) => ({ ...i, src: i.seed ? SEED_URLS[i.seed] : i.src });
const withImage = (p) => ({ ...p, image: p.imageSeed ? SEED_URLS[p.imageSeed] : p.image });
const getImages = () => collection(KEYS.images, seedImages).map(withSrc);
const saveImages = (list) => write(KEYS.images, list.map((i) => (i.seed ? { ...i, src: null } : i)));
const getProducts = () => collection(KEYS.products, seedProducts).map(withImage);
const saveProducts = (list) => write(KEYS.products, list.map((p) => (p.imageSeed ? { ...p, image: null } : p)));
const byNewest = (a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
const today = () => new Date().toISOString().slice(0, 10);
const freeShipping = (subtotal, settings) => (settings.freeShippingOver > 0 && subtotal >= settings.freeShippingOver ? 0 : Number(settings.shippingFee || 0));

export function fileToDataUrl(file, maxSize = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('Please choose an image file (JPG, PNG or WebP).'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('That file could not be read.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('That image could not be opened.'));
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const c = document.createElement('canvas');
        c.width = Math.round(image.width * scale);
        c.height = Math.round(image.height * scale);
        c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- auth ---------- */

export async function login(email, password) {
  if (BASE) {
    const data = await http('POST', '/api/v1/auth/login', { email: email.trim(), password });
    if (data && data.accessToken) setToken(data.accessToken);
    const admin = (data && data.user) || { name: 'Administrator', email: email.trim(), role: 'ADMIN' };
    write(KEYS.admin, admin);
    return admin;
  }
  await wait(250);
  if (!/^\S+@\S+\.\S+$/.test(email) || (password || '').length < 6) {
    throw new Error('Check your email and password, then try again.');
  }
  const admin = { name: 'Administrator', email };
  write(KEYS.admin, admin);
  return admin;
}

export async function logout() {
  setToken(null);
  try { localStorage.removeItem(KEYS.admin); } catch (e) { /* ignore */ }
}

export function currentAdmin() {
  if (BASE) {
    if (!getToken()) return null;
    http('GET', '/api/v1/auth/me')
      .then((a) => a && write(KEYS.admin, a))
      .catch(() => { setToken(null); localStorage.removeItem(KEYS.admin); });
    return read(KEYS.admin, null);
  }
  return read(KEYS.admin, null);
}

/* ---------- signed-in admin profile (Account settings) ---------- */

export async function getProfile() {
  if (BASE) {
    const profile = await http('GET', '/api/v1/auth/profile');
    write(KEYS.admin, profile);
    return profile;
  }
  await wait(80);
  return read(KEYS.admin, { name: 'Administrator', email: '', role: 'ADMIN' });
}

/** Saves the profile. The backend sends a fresh token, so the session stays valid. */
export async function updateProfile(patch) {
  if (BASE) {
    const data = await http('PATCH', '/api/v1/auth/profile', patch);
    if (data && data.accessToken) setToken(data.accessToken);
    if (data && data.user) write(KEYS.admin, data.user);
    return data.user;
  }
  await wait(200);
  const current = read(KEYS.admin, { name: 'Administrator', email: '', role: 'ADMIN' });
  const next = { ...current, ...patch };
  write(KEYS.admin, next);
  return next;
}

export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  if (BASE) return http('POST', '/api/v1/auth/password', { currentPassword, newPassword, confirmPassword });
  await wait(200);
  if ((currentPassword || '').length < 1) throw new Error('Enter your current password.');
  if ((newPassword || '').length < 8) throw new Error('Your new password must be at least 8 characters.');
  if (newPassword !== confirmPassword) throw new Error('The new password and its confirmation do not match.');
  return { message: 'Your password has been updated.' };
}

/** Sales page link for the owner, used from the profile and order pages. */
export const whatsAppLink = (phone, text) => {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  if (!digits) return null;
  return 'https://wa.me/' + digits + (text ? '?text=' + encodeURIComponent(text) : '');
};

/* ---------- server-local image upload ---------- */

export async function uploadImage(file) {
  if (BASE) {
    const form = new FormData();
    form.append('file', file);
    const res = await http('POST', '/api/v1/uploads', form);
    return res.url;
  }
  return fileToDataUrl(file);
}

/* ---------- user accounts ---------- */

export async function listUsers({ search = '', status = 'all', role = 'all' } = {}) {
  if (BASE) return http('GET', '/api/v1/users' + qs({ search, status, role }));
  await wait();
  const q = search.trim().toLowerCase();
  return collection(KEYS.users, seedUsers)
    .filter((u) => (status === 'all' || u.status === status) && (role === 'all' || u.role === role))
    .filter((u) => !q || String(u.name || '').toLowerCase().includes(q) || String(u.email || '').toLowerCase().includes(q))
    .sort(byNewest);
}

export async function createUser(data) {
  if (BASE) return http('POST', '/api/v1/users', data);
  await wait();
  const users = collection(KEYS.users, seedUsers);
  if (users.some((u) => String(u.email).toLowerCase() === data.email.toLowerCase())) throw new Error('An account with this email already exists.');
  const user = { orders: 0, bookings: 0, avatar: null, status: 'active', role: 'customer', phone: '', ...data, id: uid('u'), createdAt: new Date().toISOString() };
  write(KEYS.users, [user, ...users]);
  return user;
}

export async function updateUser(id, patch) {
  if (BASE) return http('PATCH', '/api/v1/users/' + encodeURIComponent(id), patch);
  await wait();
  const users = collection(KEYS.users, seedUsers);
  const next = users.map((u) => (u.id === id ? { ...u, ...patch } : u));
  write(KEYS.users, next);
  return next.find((u) => u.id === id);
}

export async function deleteUser(id) {
  if (BASE) return http('DELETE', '/api/v1/users/' + encodeURIComponent(id));
  await wait();
  write(KEYS.users, collection(KEYS.users, seedUsers).filter((u) => u.id !== id));
}

export async function sendPasswordReset() {
  await wait(200);
  return { ok: true };
}

/* ---------- orders ---------- */

export async function listOrders({ search = '', status = 'all', payment = 'all' } = {}) {
  if (BASE) return http('GET', '/api/v1/orders' + qs({ search, status, payment }));
  await wait();
  const q = search.trim().toLowerCase();
  return collection(KEYS.orders, seedOrders)
    .filter((o) => (status === 'all' || o.status === status) && (payment === 'all' || o.payment === payment))
    .filter((o) => !q || [o.ref, o.customer && o.customer.name, o.customer && o.customer.email]
      .filter(Boolean).some((v) => String(v).toLowerCase().includes(q)))
    .sort(byNewest);
}

export async function getOrder(id) {
  if (BASE) return http('GET', '/api/v1/orders/' + encodeURIComponent(id));
  await wait(80);
  return collection(KEYS.orders, seedOrders).find((o) => o.id === id) || null;
}

export async function updateOrder(id, patch) {
  if (BASE) return http('PATCH', '/api/v1/orders/' + encodeURIComponent(id), patch);
  await wait();
  const next = collection(KEYS.orders, seedOrders).map((o) => (o.id === id ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o));
  write(KEYS.orders, next);
  return next.find((o) => o.id === id);
}

export async function deleteOrder(id) {
  if (BASE) return http('DELETE', '/api/v1/orders/' + encodeURIComponent(id));
  await wait();
  write(KEYS.orders, collection(KEYS.orders, seedOrders).filter((o) => o.id !== id));
}

/* ---------- wellness bookings, sessions & slots ---------- */

export async function listBookings({ search = '', status = 'all' } = {}) {
  if (BASE) {
    const list = await http('GET', '/api/v1/bookings' + qs({ status }));
    const q = search.trim().toLowerCase();
    return q
      ? list.filter((b) => [b.ref, b.name, b.email, b.session].filter(Boolean).some((v) => String(v).toLowerCase().includes(q)))
      : list;
  }
  await wait();
  const q = search.trim().toLowerCase();
  return collection(KEYS.bookings, seedBookings)
    .filter((b) => status === 'all' || b.status === status)
    .filter((b) => !q || [b.ref, b.name, b.email, b.session].filter(Boolean).some((v) => String(v).toLowerCase().includes(q)));
}

export async function updateBooking(id, patch) {
  if (BASE) return http('PATCH', '/api/v1/bookings/' + encodeURIComponent(id), patch);
  await wait();
  const next = collection(KEYS.bookings, seedBookings).map((b) => (b.id === id ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b));
  write(KEYS.bookings, next);
  return next.find((b) => b.id === id);
}

export async function deleteBooking(id) {
  if (BASE) return http('DELETE', '/api/v1/bookings/' + encodeURIComponent(id));
  await wait();
  write(KEYS.bookings, collection(KEYS.bookings, seedBookings).filter((b) => b.id !== id));
}

export async function listSessions() {
  if (BASE) return http('GET', '/api/v1/sessions');
  await wait(120);
  return collection(KEYS.sessions, seedSessions);
}

export async function createSession(data) {
  if (BASE) return http('POST', '/api/v1/sessions', data);
  await wait();
  const session = { active: true, blurb: '', minutes: 60, ...data, id: uid('s') };
  write(KEYS.sessions, [...collection(KEYS.sessions, seedSessions), session]);
  return session;
}

export async function updateSession(id, data) {
  if (BASE) return http('PUT', '/api/v1/sessions/' + encodeURIComponent(id), data);
  await wait();
  const next = collection(KEYS.sessions, seedSessions).map((s) => (s.id === id ? { ...s, ...data } : s));
  write(KEYS.sessions, next);
  return next.find((s) => s.id === id);
}

export async function deleteSession(id) {
  if (BASE) return http('DELETE', '/api/v1/sessions/' + encodeURIComponent(id));
  await wait();
  write(KEYS.sessions, collection(KEYS.sessions, seedSessions).filter((s) => s.id !== id));
}

export async function listSlots({ availableOnly, from, to } = {}) {
  if (BASE) return http('GET', '/api/v1/slots' + qs({ availableOnly, from, to }));
  await wait();
  return collection(KEYS.slots, []);
}

export async function createSlot(data) {
  if (BASE) return http('POST', '/api/v1/slots', data);
  await wait();
  const slot = { ...data, id: uid('sl'), available: true };
  write(KEYS.slots, [...collection(KEYS.slots, []), slot]);
  return slot;
}

export async function updateSlot(id, data) {
  if (BASE) return http('PUT', '/api/v1/slots/' + encodeURIComponent(id), data);
  await wait();
  const next = collection(KEYS.slots, []).map((s) => (s.id === id ? { ...s, ...data } : s));
  write(KEYS.slots, next);
  return next.find((s) => s.id === id);
}

export async function deleteSlot(id) {
  if (BASE) return http('DELETE', '/api/v1/slots/' + encodeURIComponent(id));
  await wait();
  write(KEYS.slots, collection(KEYS.slots, []).filter((s) => s.id !== id));
}

/* ---------- contact messages ---------- */

export async function listMessages({ status = 'all' } = {}) {
  if (BASE) return http('GET', '/api/v1/messages' + qs({ status }));
  await wait();
  return collection(KEYS.messages, seedMessages)
    .filter((m) => status === 'all' || m.status === status)
    .sort(byNewest);
}

export async function updateMessage(id, patch) {
  if (BASE) return http('PATCH', '/api/v1/messages/' + encodeURIComponent(id), patch);
  await wait();
  const next = collection(KEYS.messages, seedMessages).map((m) => (m.id === id ? { ...m, ...patch } : m));
  write(KEYS.messages, next);
  return next.find((m) => m.id === id);
}

export async function deleteMessage(id) {
  if (BASE) return http('DELETE', '/api/v1/messages/' + encodeURIComponent(id));
  await wait();
  write(KEYS.messages, collection(KEYS.messages, seedMessages).filter((m) => m.id !== id));
}

/* ---------- products ---------- */

export async function listProducts({ category = 'all', size = 'all', search = '', active = 'all' } = {}) {
  if (BASE) {
    const activeParam = active === 'all' ? undefined : active === 'yes' ? true : false;
    const list = (await http('GET', '/api/v1/products' + qs({ category, size, active: activeParam })))
      .map(normalizeProduct);
    const q = search.trim().toLowerCase();
    return q
      ? list.filter((p) => String(p.name || '').toLowerCase().includes(q) || String(p.note || '').toLowerCase().includes(q))
      : list;
  }
  await wait();
  const q = search.trim().toLowerCase();
  return getProducts()
    .filter((p) => category === 'all' || p.category === category)
    .filter((p) => !q || String(p.name).toLowerCase().includes(q) || String(p.note).toLowerCase().includes(q));
}

export async function createProduct({ file, ...data }) {
  if (BASE) {
    let image = stripBase(data.image);
    if (file) image = await uploadImage(file);
    const payload = {
      name: data.name,
      category: data.category,
      price: data.price,
      stock: Number(data.stock) || 0,
      sizes: (data.sizes || []).map((s) => String(s).toLowerCase()),
      note: data.note || '',
      image,
      active: data.active !== false,
    };
    return normalizeProduct(await http('POST', '/api/v1/products', payload));
  }
  const image = file ? await fileToDataUrl(file) : null;
  await wait();
  const product = { stock: 0, sizes: [], active: true, note: '', ...data, id: uid('p'), imageSeed: null, image, createdAt: new Date().toISOString() };
  saveProducts([product, ...getProducts()]);
  return product;
}

export async function updateProduct(id, { file, ...data }) {
  if (BASE) {
    let image = stripBase(data.image);
    if (file) image = await uploadImage(file);
    const payload = {
      name: data.name,
      category: data.category,
      price: data.price,
      stock: Number(data.stock) || 0,
      sizes: (data.sizes || []).map((s) => String(s).toLowerCase()),
      note: data.note || '',
      image,
      active: data.active !== false,
    };
    return normalizeProduct(await http('PUT', '/api/v1/products/' + encodeURIComponent(id), payload));
  }
  const image = file ? await fileToDataUrl(file) : null;
  await wait();
  const next = getProducts().map((p) => (p.id === id ? { ...p, ...data, ...(image ? { image, imageSeed: null } : {}) } : p));
  saveProducts(next);
  return next.find((p) => p.id === id);
}

export async function deleteProduct(id) {
  if (BASE) return http('DELETE', '/api/v1/products/' + encodeURIComponent(id));
  await wait();
  saveProducts(getProducts().filter((p) => p.id !== id));
}

/* ---------- legacy local content/settings helpers ---------- */

export async function listImages({ category = 'all' } = {}) {
  return getImages().filter((i) => category === 'all' || i.category === category).sort(byNewest);
}
export async function addImage({ file, alt, category, slot = '' }) {
  const src = await fileToDataUrl(file);
  const image = { id: uid('img'), seed: null, src, slot: slot || '', alt: alt || '', category, createdAt: new Date().toISOString() };
  saveImages([image, ...getImages()]);
  return image;
}
export async function updateImage(id, patch) {
  const next = getImages().map((i) => (i.id === id ? { ...i, ...patch } : i));
  saveImages(next);
  return next.find((i) => i.id === id);
}
export async function deleteImage(id) { saveImages(getImages().filter((i) => i.id !== id)); }

export async function getContent() { return read(KEYS.content, seedContent); }
export async function updateContent(content) { write(KEYS.content, content); return content; }
export async function getSettings() { return read(KEYS.settings, { ...seedSettings, currency: 'FRw' }); }
export async function updateSettings(settings) { write(KEYS.settings, settings); return settings; }

/* ---------- dashboard stats (computed client-side from existing /api/v1/* endpoints) ---------- */

export async function getStats() {
  const [orders, bookings, users, products, messages] = await Promise.all([
    listOrders().catch(() => []),
    listBookings().catch(() => []),
    listUsers().catch(() => []),
    listProducts().catch(() => []),
    listMessages().catch(() => []),
  ]);

  const live = orders.filter((o) => o.status !== 'cancelled' && o.payment !== 'refunded');
  const revenue = live.reduce((s, o) => s + Number(o.total || 0), 0);
  const upcoming = bookings
    .filter((b) => b.status === 'pending' || b.status === 'confirmed')
    .filter((b) => String(b.date || '') >= today())
    .sort((a, b) => String((a.date || '') + ' ' + (a.time || '')).localeCompare(String((b.date || '') + ' ' + (b.time || ''))));

  const activeProducts = products.filter((p) => p.active !== false);
  const stockOf = (p) => Math.max(0, Number(p.stock) || 0);

  return {
    currency: 'FRw',
    orders: orders.length,
    pendingOrders: orders.filter((o) => o.status === 'pending').length,
    ordersToday: orders.filter((o) => String(o.createdAt || '').slice(0, 10) === today()).length,
    revenue,
    bookings: bookings.length,
    pendingBookings: bookings.filter((b) => b.status === 'pending').length,
    newMessages: messages.filter((m) => m.status === 'new').length,
    users: users.length,
    active: users.filter((u) => u.status === 'active').length,
    suspended: users.filter((u) => u.status === 'suspended').length,
    products: products.length,
    productsInStock: activeProducts.filter((p) => stockOf(p) > 0).length,
    unitsInStock: activeProducts.reduce((sum, p) => sum + stockOf(p), 0),
    lowStock: activeProducts.filter((p) => stockOf(p) > 0 && stockOf(p) <= 3).length,
    outOfStock: activeProducts.filter((p) => stockOf(p) === 0).length,
    recentOrders: [...orders].sort(byNewest).slice(0, 5),
    upcomingBookings: upcoming.slice(0, 5),
    recentUsers: [...users].sort(byNewest).slice(0, 5),
    recentMessages: [...messages].sort(byNewest).slice(0, 4),
  };
}

export { freeShipping };

