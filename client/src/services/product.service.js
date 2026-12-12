// Llamadas a la API de productos.
import { api } from './api.js';

// params: { search, category, sort, page, limit } -> { data, meta }
export const list = (params) => api.get('/products', params);
export const getById = (id) => api.get(`/products/${id}`).then((r) => r.product);

// Zona del vendedor
export const listMine = () => api.get('/products/mine').then((r) => r.products);
export const getMineById = (id) => api.get(`/products/mine/${id}`).then((r) => r.product);
export const create = (data) => api.post('/products', data).then((r) => r.product);
export const update = (id, data) => api.put(`/products/${id}`, data).then((r) => r.product);
export const remove = (id) => api.delete(`/products/${id}`);
