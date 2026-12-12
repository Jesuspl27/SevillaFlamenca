// Detalle de producto (RF7): imagen, descripción, información del vendedor, selección de
// talla y cantidad, añadir al carrito, favoritos y valoraciones.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FavoriteButton from '../components/products/FavoriteButton.jsx';
import ProductImage from '../components/products/ProductImage.jsx';
import SizeSelector from '../components/products/SizeSelector.jsx';
import ReviewSection from '../components/reviews/ReviewSection.jsx';
import Button, { buttonClasses } from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Select from '../components/ui/Select.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import StarRating from '../components/ui/StarRating.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { useFetch } from '../hooks/useFetch.js';
import * as productService from '../services/product.service.js';
import { ROLES } from '../utils/constants.js';
import { formatPrice } from '../utils/formatPrice.js';

const MAX_SELECTABLE = 10;

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { data: product, loading, error, reload } = useFetch(() => productService.getById(id), [id]);

  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (loading && !product) return <Spinner label="Cargando producto..." />;

  if (error) {
    if (error.status === 404 || error.status === 400) {
      return (
        <div className="mx-auto max-w-5xl px-4 py-10">
          <EmptyState
            title="Producto no encontrado"
            text="Puede que ya no esté disponible."
            action={
              <Link to="/tienda" className={buttonClasses('primary')}>
                Volver a la tienda
              </Link>
            }
          />
        </div>
      );
    }
    return <ErrorMessage message={error.message} onRetry={reload} />;
  }

  const selected = product.variants.find((v) => v.id === variantId);
  const soldOut = product.totalStock === 0;
  const isSeller = user?.role === ROLES.SELLER;
  const maxQuantity = selected ? Math.min(selected.stock, MAX_SELECTABLE) : 1;

  const handleSelectVariant = (newId) => {
    setVariantId(newId);
    setQuantity(1);
    setAdded(false);
  };

  const handleAdd = () => {
    addItem(product.id, selected.id, quantity);
    setAdded(true);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Migas de pan" className="mb-4 text-sm text-tinta/70">
        <Link to="/tienda" className="underline">
          Tienda
        </Link>
        {' / '}
        <Link to={`/tienda?category=${product.category.id}`} className="underline">
          {product.category.name}
        </Link>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-lg border-2 border-oro/40">
          <ProductImage src={product.image} alt={product.name} className="aspect-[4/5] w-full object-cover" />
          <FavoriteButton productId={product.id} className="absolute right-3 top-3" />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-tinta">{product.name}</h1>
          <StarRating value={product.avgRating} count={product.reviewCount} />
          <p className="text-3xl font-bold text-granate">{formatPrice(product.priceCents)}</p>
          {product.color && (
            <p className="text-sm">
              <span className="font-bold">Color:</span> {product.color}
            </p>
          )}
          {product.description && <p className="whitespace-pre-line text-tinta/80">{product.description}</p>}
          <p className="text-sm text-tinta/70">
            Vendido por <span className="font-bold text-tinta">{product.seller.name}</span>
          </p>

          {soldOut ? (
            <p className="rounded-md bg-tinta px-4 py-3 font-bold text-crema">Producto agotado</p>
          ) : (
            <>
              <SizeSelector variants={product.variants} value={variantId} onChange={handleSelectVariant} />

              {selected && selected.stock <= 3 && (
                <p className="text-sm font-bold text-flamenco">
                  ¡Solo {selected.stock === 1 ? 'queda 1 unidad' : `quedan ${selected.stock} unidades`}!
                </p>
              )}

              {isSeller ? (
                <p className="rounded-md bg-white p-3 text-sm text-tinta/70">Estás como vendedor: solo los compradores pueden añadir productos al carrito.</p>
              ) : (
                <div className="flex flex-wrap items-end gap-3">
                  <Select
                    label="Cantidad"
                    value={quantity}
                    disabled={!selected}
                    onChange={(e) => {
                      setQuantity(Number(e.target.value));
                      setAdded(false);
                    }}
                  >
                    {Array.from({ length: maxQuantity }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                  <Button onClick={handleAdd} disabled={!selected} className="px-8">
                    Añadir al carrito
                  </Button>
                </div>
              )}
              {!selected && !isSeller && <p className="text-sm text-tinta/60">Elige una talla para añadir el producto.</p>}

              <div aria-live="polite">
                {added && (
                  <p className="font-bold text-green-700">
                    Añadido al carrito.{' '}
                    <Link to="/carrito" className="underline">
                      Ver carrito
                    </Link>
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <ReviewSection productId={product.id} onChange={reload} />
    </div>
  );
}
