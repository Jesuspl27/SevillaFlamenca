// Crear (/vendedor/productos/nuevo) o editar (/vendedor/productos/:id/editar) un producto.
// En edición se pide el producto con /products/mine/:id; el servidor devuelve 403 si no es tuyo.
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductForm from '../../components/products/ProductForm.jsx';
import { buttonClasses } from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import * as categoryService from '../../services/category.service.js';
import * as productService from '../../services/product.service.js';

export default function SellerProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const categories = useFetch(() => categoryService.list(), []);
  const product = useFetch(() => (isEdit ? productService.getMineById(id) : Promise.resolve(null)), [id]);

  if ((categories.loading && !categories.data) || (product.loading && !product.data && isEdit)) {
    return <Spinner label="Cargando formulario..." />;
  }

  const notFound = product.error && [400, 403, 404].includes(product.error.status);
  if (notFound) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <EmptyState
          title="Producto no encontrado"
          text="No existe o no es tuyo."
          action={
            <Link to="/vendedor/productos" className={buttonClasses('primary')}>
              Volver a mis productos
            </Link>
          }
        />
      </div>
    );
  }
  if (product.error) return <ErrorMessage message={product.error.message} onRetry={product.reload} />;
  if (categories.error) return <ErrorMessage message={categories.error.message} onRetry={categories.reload} />;

  // Si falla, ProductForm captura el error y lo muestra; si va bien, se vuelve a la lista.
  const handleSubmit = async (data) => {
    if (isEdit) await productService.update(id, data);
    else await productService.create(data);
    navigate('/vendedor/productos');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/vendedor/productos" className="mb-4 inline-block text-sm font-bold text-flamenco underline">
        ← Mis productos
      </Link>
      <h1 className="mb-6 text-3xl font-bold text-granate">{isEdit ? 'Editar producto' : 'Nuevo producto'}</h1>
      <ProductForm
        key={id ?? 'nuevo'}
        product={product.data}
        categories={categories.data}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Guardar cambios' : 'Crear producto'}
      />
    </div>
  );
}
