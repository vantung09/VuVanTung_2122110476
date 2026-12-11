import { request } from './client';

// ----- Catalog -----
export const getCategories = () => request('/categories');
export const getProducts = (params = {}) => request('/products', { query: params });
export const getProduct = (id) => request(`/products/${id}`);
export const getPosts = (params = {}) => request('/posts', { query: params });
export const getPost = (slug) => request(`/posts/${slug}`);

// ----- Auth -----
export const login = (email, password) =>
  request('/auth/login', { method: 'POST', body: { email, password, device_name: 'tung-flower-app' } });
export const register = (payload) =>
  request('/auth/register', { method: 'POST', body: { ...payload, device_name: 'tung-flower-app' } });
export const me = () => request('/auth/me');
export const logout = () => request('/auth/logout', { method: 'POST' });
export const updateProfile = (payload) => request('/me', { method: 'PUT', body: payload });

// ----- Orders -----
export const checkPromotion = (code, subtotal) =>
  request('/promotions/check', { method: 'POST', body: { code, subtotal } });
export const createOrder = (payload) => request('/orders', { method: 'POST', body: payload });
export const getOrders = (page = 1) => request('/orders', { query: { page } });
export const getOrder = (code) => request(`/orders/${code}`);
export const cancelOrder = (code, reason) =>
  request(`/orders/${code}/cancel`, { method: 'POST', body: { reason } });
