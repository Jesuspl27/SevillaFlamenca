// Llamadas a la API de categorías.
import { api } from './api.js';

export const list = () => api.get('/categories').then((r) => r.categories);
