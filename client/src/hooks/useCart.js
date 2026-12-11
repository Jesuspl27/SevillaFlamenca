// Atajo para usar el carrito: const { items, addItem, totalItems } = useCart();
import { useContext } from 'react';
import { CartContext } from '../context/CartContext.jsx';

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return context;
}
