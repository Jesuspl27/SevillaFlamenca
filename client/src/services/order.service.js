// Llamadas a la API de pedidos.
import { api } from './api.js';

// data: { items: [{ variantId, quantity }], shipping: {...} }
export const create = (data) => api.post('/orders', data).then((r) => r.order);
export const listMine = () => api.get('/orders').then((r) => r.orders);
export const listForSeller = () => api.get('/orders/seller').then((r) => r.orders);
export const getById = (id) => api.get(`/orders/${id}`).then((r) => r.order);
export const updateStatus = (id, status) =>
  api.patch(`/orders/${id}/status`, { status }).then((r) => r.order);
