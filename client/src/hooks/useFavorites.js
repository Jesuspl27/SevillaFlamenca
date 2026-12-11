// Atajo para los favoritos: const { isFavorite, toggle, products } = useFavorites();
import { useContext } from 'react';
import { FavoritesContext } from '../context/FavoritesContext.jsx';

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites debe usarse dentro de <FavoritesProvider>');
  return context;
}
