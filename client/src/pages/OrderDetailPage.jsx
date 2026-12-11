// Detalle de un pedido del comprador. Si el pedido es de otra persona, el servidor responde
// 403 y aquí se muestra "no encontrado".
import { Link, useParams } from 'react-router-dom';
import OrderDetails from '../components/orders/OrderDetails.jsx';
import { buttonClasses } from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import * as orderService from '../services/order.service.js';

export default function OrderDetailPage() {
  const { id } = useParams();
  const { data: order, loading, error, reload } = useFetch(() => orderService.getById(id), [id]);

  if (loading && !order) return <Spinner label="Cargando el pedido..." />;

  if (error) {
    if ([400, 403, 404].includes(error.status)) {
      return (
        <div className="mx-auto max-w-5xl px-4 py-10">
          <EmptyState
            title="Pedido no encontrado"
            action={
              <Link to="/mis-pedidos" className={buttonClasses('primary')}>
                Volver a mis pedidos
              </Link>
            }
          />
        </div>
      );
    }
    return <ErrorMessage message={error.message} onRetry={reload} />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/mis-pedidos" className="mb-4 inline-block text-sm font-bold text-flamenco underline">
        ← Mis pedidos
      </Link>
      <OrderDetails order={order} />
    </div>
  );
}
