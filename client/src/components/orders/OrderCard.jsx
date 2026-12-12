// Resumen de un pedido para los listados: número, fecha, estado, artículos y total.
import { Link } from 'react-router-dom';
import { formatDate, formatPrice } from '../../utils/formatPrice.js';
import StatusBadge from '../ui/StatusBadge.jsx';

export default function OrderCard({ order, to }) {
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <article className="rounded-lg border-2 border-oro/40 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-tinta">Pedido nº {order.id}</h2>
          <p className="text-sm text-tinta/60">{formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ul className="mt-3 space-y-1 text-sm text-tinta/80">
        {order.items.map((item) => (
          <li key={item.id}>
            {item.quantity} × {item.name} <span className="text-tinta/60">(talla {item.size})</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">
          {units} {units === 1 ? 'artículo' : 'artículos'} · <span className="text-lg font-bold text-granate">{formatPrice(order.totalCents)}</span>
        </p>
        <Link to={to} className="font-bold text-flamenco underline">
          Ver detalle
        </Link>
      </div>
    </article>
  );
}
