// Carrito (RF8): añadir/quitar ya se hace desde el producto; aquí se cambian cantidades,
// se quitan líneas y se ven los precios y el stock REALES que devuelve el servidor.
import { Link } from 'react-router-dom';
import CartItemRow from '../components/cart/CartItemRow.jsx';
import CartSummary from '../components/cart/CartSummary.jsx';
import Button, { buttonClasses } from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { useCartPreview } from '../hooks/useCartPreview.js';
import { ROLES } from '../utils/constants.js';

export default function CartPage() {
  const { user } = useAuth();
  const { setQuantity, removeItem, clear } = useCart();
  const { items, preview, loading, error, reload } = useCartPreview();

  if (user?.role === ROLES.SELLER) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <EmptyState title="Los vendedores no compran" text="Entra con una cuenta de comprador para usar el carrito." />
      </div>
    );
  }

  const emptyState = (
    <EmptyState
      title="Tu carrito está vacío"
      text="Añade algún producto desde la tienda."
      action={
        <Link to="/tienda" className={buttonClasses('primary')}>
          Ir a la tienda
        </Link>
      }
    />
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-granate">Carrito</h1>
        {items.length > 0 && (
          <Button variant="ghost" onClick={clear}>
            Vaciar carrito
          </Button>
        )}
      </div>

      {items.length === 0 && emptyState}

      {items.length > 0 && loading && !preview && <Spinner label="Comprobando precios y stock..." />}
      {items.length > 0 && error && <ErrorMessage message={error.message} onRetry={reload} />}

      {items.length > 0 && preview && (
        <div className={`grid gap-6 lg:grid-cols-[1fr_20rem] ${loading ? 'opacity-60 transition-opacity' : ''}`}>
          <ul className="space-y-4">
            {preview.items.map((line) => (
              <CartItemRow key={line.variantId} line={line} onQuantityChange={setQuantity} onRemove={removeItem} />
            ))}
          </ul>
          <CartSummary
            subtotalCents={preview.subtotalCents}
            shippingByCountry={preview.shippingByCountry}
            blocked={preview.items.some((line) => !line.available)}
          />
        </div>
      )}
    </div>
  );
}
