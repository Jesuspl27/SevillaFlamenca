// Portada: hero, ventajas, categorías y últimos productos.
import { Link } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid.jsx';
import ProductImage from '../components/products/ProductImage.jsx';
import { buttonClasses } from '../components/ui/Button.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import * as categoryService from '../services/category.service.js';
import * as productService from '../services/product.service.js';

const VALUES = [
  { title: 'Envío a España y Portugal', text: 'Gastos de envío fijos y claros desde el carrito.' },
  { title: 'Tallas del 34 al 44', text: 'Elige tu talla y consulta el stock al momento.' },
  { title: 'Moda con duende', text: 'Trajes, mantones y complementos para feria y romería.' },
];

export default function HomePage() {
  const categories = useFetch(() => categoryService.list(), []);
  const latest = useFetch(() => productService.list({ sort: 'newest', limit: 4 }), []);

  return (
    <>
      {/* Si todavía no existe images/hero/hero-1.jpg se ve el fondo de lunares */}
      <section className="bg-lunares relative isolate overflow-hidden">
        <img
          src="/images/hero/hero-1.jpg"
          alt=""
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-tinta/80 to-transparent" aria-hidden="true" />
        <div className="mx-auto max-w-6xl px-4 py-24 sm:py-32">
          <h1 className="max-w-xl text-4xl font-bold leading-tight text-crema sm:text-5xl">
            Moda flamenca <span className="text-oro">desde Sevilla</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-crema/90">
            Descubre trajes de flamenca, mantones y complementos para lucir en cada feria.
          </p>
          <Link to="/tienda" className={buttonClasses('primary', 'mt-8 !bg-oro !text-tinta hover:!bg-crema')}>
            Ver la tienda
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:grid-cols-3">
        {VALUES.map((value) => (
          <div key={value.title} className="rounded-lg border-2 border-oro/60 bg-white p-6 text-center">
            <h2 className="text-xl font-bold text-granate">{value.title}</h2>
            <p className="mt-2 text-sm text-tinta/70">{value.text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="titulo-categorias" className="mx-auto max-w-6xl px-4 pb-12">
        <h2 id="titulo-categorias" className="mb-6 text-3xl font-bold text-granate">
          Categorías
        </h2>
        {categories.loading && !categories.data && <Spinner label="Cargando categorías..." />}
        {categories.error && <ErrorMessage message={categories.error.message} onRetry={categories.reload} />}
        {categories.data && (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {categories.data.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/tienda?category=${category.id}`}
                  className="group relative block overflow-hidden rounded-lg border-2 border-oro/40"
                >
                  <ProductImage src={category.image} alt="" className="aspect-square w-full object-cover transition group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-tinta/90 to-transparent p-3 text-center font-display font-bold text-crema">
                    {category.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="titulo-novedades" className="mx-auto max-w-6xl px-4 pb-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 id="titulo-novedades" className="text-3xl font-bold text-granate">
            Novedades
          </h2>
          <Link to="/tienda" className="font-bold text-flamenco underline">
            Ver todo
          </Link>
        </div>
        {latest.loading && !latest.data && <Spinner label="Cargando novedades..." />}
        {latest.error && <ErrorMessage message={latest.error.message} onRetry={latest.reload} />}
        {latest.data && <ProductGrid products={latest.data.data} />}
      </section>
    </>
  );
}
