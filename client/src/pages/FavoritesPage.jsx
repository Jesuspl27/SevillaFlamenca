// Lista de deseos del comprador. Los datos vienen de FavoritesContext, así que si quitas un
// corazón aquí la tarjeta desaparece sin volver a cargar la página.
import { Link } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid.jsx';
import { buttonClasses } from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useFavorites } from '../hooks/useFavorites.js';

export default function FavoritesPage() {
  const { products, loading, error, reload } = useFavorites();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-granate">Mis favoritos</h1>

      {loading && products.length === 0 && <Spinner label="Cargando favoritos..." />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}

      {!loading && !error && products.length === 0 && (
        <EmptyState
          title="Aún no tienes favoritos"
          text="Pulsa el corazón de un producto para guardarlo aquí."
          action={
            <Link to="/tienda" className={buttonClasses('primary')}>
              Explorar la tienda
            </Link>
          }
        />
      )}

      {products.length > 0 && <ProductGrid products={products} />}
    </div>
  );
}
