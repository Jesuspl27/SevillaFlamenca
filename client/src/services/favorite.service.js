// Llamadas a la API de favoritos.
import { api } from './api.js';

export const list = () => api.get('/favorites').then((r) => r.products);
export const add = (productId) => api.put(`/favorites/${productId}`);
export const remove = (productId) => api.delete(`/favorites/${productId}`);
