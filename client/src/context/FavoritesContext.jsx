// Favoritos del comprador, compartidos por toda la app: así el corazón de cada tarjeta,
// el del detalle y la página de favoritos siempre muestran lo mismo sin repetir peticiones.
// Se carga una sola vez al iniciar sesión y se vuelve a pedir tras cada cambio.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import * as favoriteService from '../services/favorite.service.js';
import { ROLES } from '../utils/constants.js';

export const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState({ products: [], loading: false, error: null });

  const load = useCallback(async () => {
    setState((previous) => ({ ...previous, loading: true, error: null }));
    try {
      const products = await favoriteService.list();
      setState({ products, loading: false, error: null });
    } catch (error) {
      setState((previous) => ({ ...previous, loading: false, error }));
    }
  }, []);

  // Solo los compradores tienen favoritos. Al cerrar sesión se vacía la lista.
  const userId = user?.id;
  const isBuyer = user?.role === ROLES.BUYER;
  useEffect(() => {
    if (userId && isBuyer) load();
    else setState({ products: [], loading: false, error: null });
  }, [userId, isBuyer, load]);

  const ids = useMemo(() => new Set(state.products.map((p) => p.id)), [state.products]);

  const value = useMemo(
    () => ({
      products: state.products,
      loading: state.loading,
      error: state.error,
      isFavorite: (productId) => ids.has(productId),
      // Añade o quita según el estado actual y refresca la lista.
      toggle: async (productId) => {
        if (ids.has(productId)) await favoriteService.remove(productId);
        else await favoriteService.add(productId);
        await load();
      },
      reload: load,
    }),
    [state, ids, load],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
