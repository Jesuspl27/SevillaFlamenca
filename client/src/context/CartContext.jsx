// Carrito de la compra. Se guarda en localStorage para que sobreviva a recargas y cierres.
// Solo guarda QUÉ hay (variantId + cantidad). Los precios y el stock reales se piden
// al servidor con /cart/preview, así nunca se muestran ni se envían datos manipulables.
// Se usa useReducer porque hay varias acciones que cambian la misma lista.
import { createContext, useEffect, useMemo, useReducer } from 'react';
import { MAX_ITEM_QUANTITY } from '../utils/constants.js';

export const CartContext = createContext(null);

const STORAGE_KEY = 'sf_cart';

function loadInitialState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(parsed)) return [];
    // Se descarta cualquier línea que no tenga el formato esperado.
    return parsed.filter(
      (i) => Number.isInteger(i?.variantId) && Number.isInteger(i?.productId) && Number.isInteger(i?.quantity) && i.quantity > 0,
    );
  } catch {
    return [];
  }
}

const clampQuantity = (q) => Math.min(Math.max(q, 1), MAX_ITEM_QUANTITY);

function cartReducer(items, action) {
  switch (action.type) {
    case 'ADD': {
      const { productId, variantId, quantity } = action.payload;
      const existing = items.find((i) => i.variantId === variantId);
      if (existing) {
        return items.map((i) =>
          i.variantId === variantId ? { ...i, quantity: clampQuantity(i.quantity + quantity) } : i,
        );
      }
      return [...items, { productId, variantId, quantity: clampQuantity(quantity) }];
    }
    case 'SET_QTY': {
      const { variantId, quantity } = action.payload;
      if (quantity < 1) return items.filter((i) => i.variantId !== variantId);
      return items.map((i) => (i.variantId === variantId ? { ...i, quantity: clampQuantity(quantity) } : i));
    }
    case 'REMOVE':
      return items.filter((i) => i.variantId !== action.payload.variantId);
    case 'CLEAR':
      return [];
    default:
      return items;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadInitialState);

  // Cada cambio se guarda en localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* sin almacenamiento: el carrito vive solo mientras la pestaña esté abierta */
    }
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
      addItem: (productId, variantId, quantity = 1) =>
        dispatch({ type: 'ADD', payload: { productId, variantId, quantity } }),
      setQuantity: (variantId, quantity) => dispatch({ type: 'SET_QTY', payload: { variantId, quantity } }),
      removeItem: (variantId) => dispatch({ type: 'REMOVE', payload: { variantId } }),
      clear: () => dispatch({ type: 'CLEAR' }),
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
