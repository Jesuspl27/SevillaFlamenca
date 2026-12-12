// Historial de pedidos del comprador (RF10).
import { Link } from 'react-router-dom';
import OrderCard from '../components/orders/OrderCard.jsx';
import { buttonClasses } from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import * as orderService from '../services/order.service.js';

export default function MyOrdersPage() {
  const { data: orders, loading, error, reload } = useFetch(() => orderService.listMine(), []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-granate">Mis pedidos</h1>

      {loading && !orders && <Spinner label="Cargando tus pedidos..." />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}

      {orders && orders.length === 0 && (
        <EmptyState
          title="Todavía no has hecho ningún pedido"
          action={
            <Link to="/tienda" className={buttonClasses('primary')}>
              Ir a la tienda
            </Link>
          }
        />
      )}

      {orders && orders.length > 0 && (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} to={`/mis-pedidos/${order.id}`} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
