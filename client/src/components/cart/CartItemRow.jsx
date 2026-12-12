// Una línea del carrito, con los datos REALES que devuelve /cart/preview.
// Si hay un problema (sin stock, retirado...) se avisa y se ofrece arreglarlo.
import { Link } from 'react-router-dom';
import { MAX_ITEM_QUANTITY } from '../../utils/constants.js';
import { formatPrice } from '../../utils/formatPrice.js';
import ProductImage from '../products/ProductImage.jsx';
import Button from '../ui/Button.jsx';

export default function CartItemRow({ line, onQuantityChange, onRemove }) {
  // La talla ya no existe: no hay datos que mostrar, solo se puede quitar.
  if (line.problem === 'NO_EXISTE') {
    return (
      <li className="flex items-center justify-between gap-4 rounded-lg border-2 border-flamenco bg-white p-4">
        <p className="font-bold text-flamenco">Un producto de tu carrito ya no existe.</p>
        <Button variant="danger" onClick={() => onRemove(line.variantId)}>
          Quitar
        </Button>
      </li>
    );
  }

  const max = Math.min(line.stock, MAX_ITEM_QUANTITY);
  const mustRemove = line.problem === 'RETIRADO' || line.problem === 'SIN_STOCK';

  return (
    <li className={`rounded-lg border-2 bg-white p-4 ${line.problem ? 'border-flamenco' : 'border-oro/40'}`}>
      <div className="flex gap-4">
        <Link to={`/producto/${line.productId}`} className="shrink-0">
          <ProductImage src={line.image} alt={line.name} className="h-28 w-24 rounded object-cover" />
        </Link>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <Link to={`/producto/${line.productId}`} className="font-display text-lg font-bold hover:text-flamenco">
                {line.name}
              </Link>
              <p className="text-sm text-tinta/70">Talla: {line.size}</p>
              <p className="text-sm text-tinta/70">{formatPrice(line.unitPriceCents)} / unidad</p>
            </div>
            {!mustRemove && <p className="text-lg font-bold text-granate">{formatPrice(line.lineTotalCents)}</p>}
          </div>

          {line.problem && (
            <p role="alert" className="text-sm font-bold text-flamenco">
              {line.problem === 'RETIRADO' && 'Este producto ya no está a la venta.'}
              {line.problem === 'SIN_STOCK' && 'Este producto se ha agotado en esta talla.'}
              {line.problem === 'STOCK_INSUFICIENTE' && `Solo quedan ${line.stock} unidades de esta talla.`}
            </p>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-3">
            {!mustRemove && (
              <div className="inline-flex items-center rounded-md border-2 border-tinta/20">
                <button
                  type="button"
                  className="px-3 py-1 text-lg font-bold hover:bg-tinta/10 disabled:opacity-30"
                  aria-label={`Una unidad menos de ${line.name}`}
                  disabled={line.quantity <= 1}
                  onClick={() => onQuantityChange(line.variantId, line.quantity - 1)}
                >
                  −
                </button>
                <span className="min-w-[2rem] text-center font-bold" aria-live="polite">
                  {line.quantity}
                </span>
                <button
                  type="button"
                  className="px-3 py-1 text-lg font-bold hover:bg-tinta/10 disabled:opacity-30"
                  aria-label={`Una unidad más de ${line.name}`}
                  disabled={line.quantity >= max}
                  onClick={() => onQuantityChange(line.variantId, line.quantity + 1)}
                >
                  +
                </button>
              </div>
            )}

            {line.problem === 'STOCK_INSUFICIENTE' && (
              <Button variant="secondary" className="!py-1.5" onClick={() => onQuantityChange(line.variantId, line.stock)}>
                Ajustar a {line.stock}
              </Button>
            )}

            <Button variant="ghost" className="!py-1.5 text-flamenco" onClick={() => onRemove(line.variantId)}>
              Quitar
            </Button>
          </div>
        </div>
      </div>
    </li>
  );
}
