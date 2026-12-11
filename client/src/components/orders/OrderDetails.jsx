// Detalle completo de un pedido: estado, líneas, totales y dirección de envío.
// Lo usan la confirmación, el detalle del comprador y (fase 9) el panel del vendedor.
import { Link } from 'react-router-dom';
import ProductImage from '../products/ProductImage.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';
import { COUNTRIES } from '../../utils/constants.js';
import { formatDate, formatPrice } from '../../utils/formatPrice.js';

export default function OrderDetails({ order, showBuyer = false }) {
  const country = COUNTRIES.find((c) => c.code === order.shipping.country)?.label ?? order.shipping.country;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-granate">Pedido nº {order.id}</h2>
          <p className="text-sm text-tinta/60">Realizado el {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ul className="divide-y divide-tinta/10 rounded-lg border-2 border-oro/40 bg-white">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 p-3">
            <ProductImage src={item.image} alt={item.name} className="h-20 w-16 shrink-0 rounded object-cover" />
            <div className="flex-1">
              <Link to={`/producto/${item.productId}`} className="font-bold hover:text-flamenco">
                {item.name}
              </Link>
              <p className="text-sm text-tinta/70">
                Talla {item.size} · {item.quantity} × {formatPrice(item.unitPriceCents)}
              </p>
            </div>
            <p className="font-bold">{formatPrice(item.unitPriceCents * item.quantity)}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 sm:grid-cols-2">
        <section aria-label="Dirección de envío" className="rounded-lg border-2 border-oro/40 bg-white p-4">
          <h3 className="mb-2 font-bold text-granate">Envío a</h3>
          <address className="text-sm not-italic leading-relaxed">
            {order.shipping.name}
            <br />
            {order.shipping.address}
            <br />
            {order.shipping.postalCode} {order.shipping.city}
            <br />
            {country}
            {order.shipping.phone && (
              <>
                <br />
                Tel. {order.shipping.phone}
              </>
            )}
          </address>
          {showBuyer && (
            <p className="mt-3 border-t border-tinta/10 pt-2 text-sm">
              <span className="font-bold">Cliente:</span> {order.buyer.name} ({order.buyer.email})
            </p>
          )}
        </section>

        <section aria-label="Totales" className="rounded-lg border-2 border-oro/40 bg-white p-4">
          <h3 className="mb-2 font-bold text-granate">Importe</h3>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(order.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Envío</dt>
              <dd>{formatPrice(order.shippingCents)}</dd>
            </div>
            <div className="flex justify-between border-t border-tinta/10 pt-2 text-lg font-bold text-granate">
              <dt>Total</dt>
              <dd>{formatPrice(order.totalCents)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
