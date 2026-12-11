// Panel del vendedor: lista de SUS productos (activos y ocultos) con stock por talla.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from '../../components/products/ProductImage.jsx';
import Button, { buttonClasses } from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import * as productService from '../../services/product.service.js';
import { formatPrice } from '../../utils/formatPrice.js';

export default function SellerProductsPage() {
  const { data: products, loading, error, reload } = useFetch(() => productService.listMine(), []);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleDelete = async (product) => {
    const ok = window.confirm(
      `¿Borrar "${product.name}"?\nSi ya tiene pedidos no se borra: se oculta de la tienda para conservar el histórico.`,
    );
    if (!ok) return;

    setDeletingId(product.id);
    setActionError('');
    try {
      await productService.remove(product.id);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-granate">Mis productos</h1>
        <Link to="/vendedor/productos/nuevo" className={buttonClasses('primary')}>
          Nuevo producto
        </Link>
      </div>

      {actionError && (
        <p role="alert" className="mb-4 font-bold text-flamenco">
          {actionError}
        </p>
      )}
      {loading && !products && <Spinner label="Cargando tus productos..." />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}

      {products && products.length === 0 && (
        <EmptyState
          title="Todavía no tienes productos"
          text="Crea el primero para que aparezca en la tienda."
          action={
            <Link to="/vendedor/productos/nuevo" className={buttonClasses('primary')}>
              Crear producto
            </Link>
          }
        />
      )}

      {products && products.length > 0 && (
        <div className="overflow-x-auto rounded-lg border-2 border-oro/40 bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Listado de tus productos</caption>
            <thead className="bg-granate text-crema">
              <tr>
                <th scope="col" className="p-3">Producto</th>
                <th scope="col" className="p-3">Precio</th>
                <th scope="col" className="p-3">Stock por talla</th>
                <th scope="col" className="p-3">Estado</th>
                <th scope="col" className="p-3">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tinta/10">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <ProductImage src={product.image} alt="" className="h-16 w-12 shrink-0 rounded object-cover" />
                      <div>
                        <p className="font-bold">{product.name}</p>
                        <p className="text-xs text-tinta/60">{product.category.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-bold">{formatPrice(product.priceCents)}</td>
                  <td className="p-3">
                    <ul className="flex flex-wrap gap-1">
                      {product.variants.map((variant) => (
                        <li
                          key={variant.id}
                          className={`rounded px-2 py-0.5 text-xs font-bold ${
                            variant.stock === 0 ? 'bg-tinta/10 text-tinta/50' : variant.stock <= 2 ? 'bg-oro/30' : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {variant.size}: {variant.stock}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="p-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-tinta/10 text-tinta/70'}`}>
                      {product.isActive ? 'Visible' : 'Oculto'}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link to={`/vendedor/productos/${product.id}/editar`} className={buttonClasses('secondary', '!px-3 !py-1.5')}>
                        Editar
                      </Link>
                      <Button
                        variant="danger"
                        className="!px-3 !py-1.5"
                        loading={deletingId === product.id}
                        aria-label={`Borrar ${product.name}`}
                        onClick={() => handleDelete(product)}
                      >
                        Borrar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
