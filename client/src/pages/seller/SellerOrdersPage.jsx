// Pedidos que incluyen productos del vendedor (RF10), con filtro por estado y cambio de estado.
import { useState } from 'react';
import OrderDetails from '../../components/orders/OrderDetails.jsx';
import OrderStatusSelect from '../../components/orders/OrderStatusSelect.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import * as orderService from '../../services/order.service.js';
import { ORDER_STATUS_LABELS } from '../../utils/constants.js';
import { formatDate, formatPrice } from '../../utils/formatPrice.js';

const FILTERS = [{ value: '', label: 'Todos' }, ...Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label }))];

export default function SellerOrdersPage() {
  const { data: orders, loading, error, reload } = useFetch(() => orderService.listForSeller(), []);
  const [filter, setFilter] = useState('');

  const visible = (orders ?? []).filter((order) => !filter || order.status === filter);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-granate">Pedidos recibidos</h1>

      <div role="group" aria-label="Filtrar por estado" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors ${
              filter === option.value ? 'border-flamenco bg-flamenco text-crema' : 'border-tinta/20 bg-white hover:border-oro'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading && !orders && <Spinner label="Cargando pedidos..." />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}

      {orders && visible.length === 0 && (
        <EmptyState
          title={filter ? 'No hay pedidos con ese estado' : 'Todavía no has recibido pedidos'}
        />
      )}

      <ul className="space-y-4">
        {visible.map((order) => (
          <li key={order.id} className="rounded-lg border-2 border-oro/40 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">Pedido nº {order.id}</h2>
                <p className="text-sm text-tinta/60">
                  {formatDate(order.createdAt)} · {order.buyer.name}
                </p>
              </div>
              <div className="text-right">
                <StatusBadge status={order.status} />
                <p className="mt-1 text-lg font-bold text-granate">{formatPrice(order.totalCents)}</p>
              </div>
            </div>

            <div className="mt-3">
              {/* Al cambiar el estado se recarga la lista para ver el resultado real del servidor */}
              <OrderStatusSelect order={order} onUpdated={reload} />
            </div>

            <details className="mt-3 border-t border-tinta/10 pt-3">
              <summary className="cursor-pointer font-bold text-flamenco">Ver detalle</summary>
              <div className="mt-4">
                <OrderDetails order={order} showBuyer />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
