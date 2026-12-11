// Llamadas a la API del carrito.
import { api } from './api.js';

// items: [{ variantId, quantity }] -> { items, subtotalCents, shippingByCountry }
export const preview = (items) => api.post('/cart/preview', { items });
