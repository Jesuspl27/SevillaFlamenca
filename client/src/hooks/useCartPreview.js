// Pide al servidor el estado REAL del carrito: precios actuales y stock de cada línea.
// Se vuelve a pedir automáticamente cada vez que cambia el contenido del carrito.
// Lo usan el carrito y el checkout, así nunca se muestran ni se calculan precios en el cliente.
import * as cartService from '../services/cart.service.js';
import { useCart } from './useCart.js';
import { useFetch } from './useFetch.js';

export function useCartPreview() {
  const { items } = useCart();

  // Clave estable que cambia solo si cambian las líneas o las cantidades.
  const key = items.map((i) => `${i.variantId}:${i.quantity}`).join(',');

  const result = useFetch(
    () =>
      items.length > 0
        ? cartService.preview(items.map(({ variantId, quantity }) => ({ variantId, quantity })))
        : Promise.resolve(null),
    [key],
  );

  return { items, preview: result.data, loading: result.loading, error: result.error, reload: result.reload };
}
