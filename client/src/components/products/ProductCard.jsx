// Tarjeta de producto del catálogo. El corazón va FUERA del enlace para que no sean
// elementos interactivos anidados (algo inválido en HTML y malo para el teclado).
import { Link } from 'react-router-dom';
import StarRating from '../ui/StarRating.jsx';
import { formatPrice } from '../../utils/formatPrice.js';
import FavoriteButton from './FavoriteButton.jsx';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product }) {
  const soldOut = product.totalStock === 0;

  return (
    <article className="relative overflow-hidden rounded-lg border-2 border-oro/40 bg-white shadow-sm transition hover:shadow-lg">
      <Link to={`/producto/${product.id}`} className="block">
        <div className="relative">
          <ProductImage src={product.image} alt={product.name} className="aspect-[4/5] w-full object-cover" />
          {soldOut && (
            <span className="absolute left-2 top-2 rounded bg-tinta px-2 py-1 text-xs font-bold text-crema">Agotado</span>
          )}
        </div>
        <div className="space-y-1 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-flamenco">{product.category.name}</p>
          <h3 className="font-display text-lg font-bold leading-tight text-tinta">{product.name}</h3>
          <StarRating value={product.avgRating} count={product.reviewCount} />
          <p className="text-lg font-bold text-granate">{formatPrice(product.priceCents)}</p>
        </div>
      </Link>
      <FavoriteButton productId={product.id} className="absolute right-2 top-2" />
    </article>
  );
}
