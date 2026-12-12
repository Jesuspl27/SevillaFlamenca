// Resumen del carrito con el botón de finalizar compra.
// El envío exacto depende del país, que se elige en el checkout.
import { Link } from 'react-router-dom';
import { COUNTRIES } from '../../utils/constants.js';
import { formatPrice } from '../../utils/formatPrice.js';
import { buttonClasses } from '../ui/Button.jsx';

export default function CartSummary({ subtotalCents, shippingByCountry, blocked }) {
  return (
    <aside className="h-fit rounded-lg border-2 border-oro/60 bg-white p-5" aria-label="Resumen del pedido">
      <h2 className="text-xl font-bold text-granate">Resumen</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="font-bold">{formatPrice(subtotalCents)}</dd>
        </div>
        <div>
          <dt>Gastos de envío</dt>
          <dd className="text-tinta/70">
            {COUNTRIES.map((c) => `${c.label}: ${formatPrice(shippingByCountry[c.code])}`).join(' · ')}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-tinta/60">El total final se calcula al elegir el país de envío.</p>

      {blocked ? (
        <p role="alert" className="mt-4 text-sm font-bold text-flamenco">
          Revisa los avisos de tu carrito antes de continuar.
        </p>
      ) : (
        <Link to="/checkout" className={buttonClasses('primary', 'mt-4 w-full')}>
          Finalizar compra
        </Link>
      )}
    </aside>
  );
}
