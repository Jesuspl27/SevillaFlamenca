// Confirmación tras comprar. Carga el pedido desde el servidor (no se fía de nada local).
import { Link, useParams } from 'react-router-dom';
import OrderDetails from '../components/orders/OrderDetails.jsx';
import { buttonClasses } from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import * as orderService from '../services/order.service.js';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const { data: order, loading, error, reload } = useFetch(() => orderService.getById(id), [id]);

  if (loading && !order) return <Spinner label="Cargando tu pedido..." />;

  if (error) {
    if ([400, 403, 404].includes(error.status)) {
      return (
        <div className="mx-auto max-w-5xl px-4 py-10">
          <EmptyState
            title="Pedido no encontrado"
            action={
              <Link to="/mis-pedidos" className={buttonClasses('primary')}>
                Ver mis pedidos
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
      <div className="mb-8 rounded-lg bg-granate p-6 text-center text-crema">
        <h1 className="text-3xl font-bold">¡Gracias por tu compra!</h1>
        <p className="mt-2 text-crema/90">Hemos registrado tu pedido. Es una compra simulada: no se ha cobrado nada.</p>
      </div>

      <OrderDetails order={order} />

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/mis-pedidos" className={buttonClasses('primary')}>
          Ver mis pedidos
        </Link>
        <Link to="/tienda" className={buttonClasses('secondary')}>
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
