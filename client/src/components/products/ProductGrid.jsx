// Rejilla responsive de productos: 2 columnas en móvil, 3 en tablet y 4 en escritorio.
import ProductCard from './ProductCard.jsx';

export default function ProductGrid({ products }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
