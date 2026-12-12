// Corazón para añadir o quitar un producto de favoritos.
// Sin sesión lleva al login; el vendedor no tiene favoritos, así que no se le muestra.
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useFavorites } from '../../hooks/useFavorites.js';
import { ROLES } from '../../utils/constants.js';

export default function FavoriteButton({ productId, className = '' }) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user?.role === ROLES.SELLER) return null;

  const active = isFavorite(productId);

  const handleClick = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setBusy(true);
    setError('');
    try {
      await toggle(productId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={active}
        aria-label={active ? 'Quitar de favoritos' : 'Añadir a favoritos'}
        className={`rounded-full bg-white/90 p-2 text-flamenco shadow transition hover:scale-110 disabled:opacity-60 ${className}`}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
      {error && (
        <span role="alert" className="sr-only">
          {error}
        </span>
      )}
    </>
  );
}
