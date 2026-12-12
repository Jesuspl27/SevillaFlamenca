// Catálogo público (RF6): búsqueda por texto, filtro por categoría, orden y paginación.
// Los filtros viven en la URL (?search=&category=&sort=&page=): se pueden compartir
// y el botón "atrás" del navegador funciona como se espera.
import { useSearchParams } from 'react-router-dom';
import ProductFilters from '../components/products/ProductFilters.jsx';
import ProductGrid from '../components/products/ProductGrid.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Button from '../components/ui/Button.jsx';
import { useFetch } from '../hooks/useFetch.js';
import * as categoryService from '../services/category.service.js';
import * as productService from '../services/product.service.js';
import { SORT_OPTIONS } from '../utils/constants.js';

const PAGE_SIZE = 12;

// Lee la URL y descarta valores raros para no enviar peticiones que la API rechazaría.
function readParams(searchParams) {
  const search = (searchParams.get('search') ?? '').trim();
  const category = /^\d+$/.test(searchParams.get('category') ?? '') ? searchParams.get('category') : '';
  const sortParam = searchParams.get('sort');
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam : 'newest';
  const page = /^\d+$/.test(searchParams.get('page') ?? '') && Number(searchParams.get('page')) > 0 ? searchParams.get('page') : '1';
  return { search, category, sort, page };
}

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { search, category, sort, page } = readParams(searchParams);

  const categories = useFetch(() => categoryService.list(), []);
  const products = useFetch(
    () => productService.list({ search, category, sort, page, limit: PAGE_SIZE }),
    [search, category, sort, page],
  );

  // Actualiza la URL. Al cambiar un filtro se vuelve a la página 1.
  const updateParams = (changes) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const [key, value] of Object.entries(changes)) {
        const isDefault = (key === 'sort' && value === 'newest') || (key === 'page' && String(value) === '1');
        if (!value || isDefault) next.delete(key);
        else next.set(key, value);
      }
      if (!('page' in changes)) next.delete('page');
      return next;
    });
  };

  const goToPage = (newPage) => {
    updateParams({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const result = products.data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-granate">Tienda</h1>

      <ProductFilters categories={categories.data ?? []} values={{ search, category, sort }} onChange={updateParams} />

      <div className="mt-6" aria-live="polite">
        {products.loading && !result && <Spinner label="Cargando productos..." />}
        {products.error && <ErrorMessage message={products.error.message} onRetry={products.reload} />}

        {result && result.data.length === 0 && (
          <EmptyState
            title="No hay productos que coincidan"
            text="Prueba con otra búsqueda o quita algún filtro."
            action={
              <Button variant="secondary" onClick={() => updateParams({ search: '', category: '', sort: 'newest' })}>
                Quitar filtros
              </Button>
            }
          />
        )}

        {result && result.data.length > 0 && (
          <>
            <p className="mb-3 text-sm text-tinta/70">
              {result.meta.total} {result.meta.total === 1 ? 'producto' : 'productos'}
            </p>
            {/* Mientras se carga otra página se mantiene la anterior, atenuada */}
            <div className={products.loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
              <ProductGrid products={result.data} />
            </div>
            <Pagination page={result.meta.page} totalPages={result.meta.totalPages} onChange={goToPage} />
          </>
        )}
      </div>
    </div>
  );
}
