// Formulario de producto para el vendedor (crear y editar): datos, imagen y tallas con stock.
// El precio se escribe en euros ("189,50") y se convierte a céntimos antes de enviarlo.
// Si el servidor rechaza algo, los errores se muestran junto al campo correspondiente.
import { useState } from 'react';
import { SIZES } from '../../utils/constants.js';
import { fieldErrorsFromApi } from '../../utils/validators.js';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Textarea from '../ui/Textarea.jsx';
import ProductImage from './ProductImage.jsx';

let keyCounter = 0;
const newKey = () => `variante-${keyCounter++}`; // clave estable para la lista de tallas

const toEuros = (cents) => (cents / 100).toFixed(2).replace('.', ',');

// "189,50" o "189.5" -> 18950. Devuelve null si no es un importe válido.
function parsePrice(text) {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  return Math.round(parseFloat(normalized) * 100);
}

function initialValues(product) {
  return {
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product ? toEuros(product.priceCents) : '',
    categoryId: product ? String(product.category.id) : '',
    color: product?.color ?? '',
    image: product?.image ?? '',
    isActive: product?.isActive ?? true,
    variants: product
      ? product.variants.map((v) => ({ key: newKey(), size: v.size, stock: String(v.stock) }))
      : [{ key: newKey(), size: '', stock: '0' }],
  };
}

function validate(values) {
  const errors = {};
  const variantErrors = {};

  if (values.name.trim().length < 2) errors.name = 'El nombre debe tener al menos 2 caracteres';

  const cents = parsePrice(values.price);
  if (cents === null || cents < 1) errors.price = 'Escribe un precio válido (ej. 189,50)';
  else if (cents > 1_000_000) errors.price = 'El precio es demasiado alto';

  if (!values.categoryId) errors.categoryId = 'Elige una categoría';

  const image = values.image.trim();
  if (image && (!/^(\/images\/[\w\-./]+|https?:\/\/\S+)$/.test(image) || image.includes('..'))) {
    errors.image = 'Usa una ruta como /images/products/traje.jpg o una URL http(s)';
  }

  if (values.variants.length === 0) errors.variants = 'Añade al menos una talla';
  const seen = new Set();
  values.variants.forEach((variant, index) => {
    const size = variant.size.trim();
    if (!size) variantErrors[index] = 'Indica la talla';
    else if (size.length > 10) variantErrors[index] = 'Talla demasiado larga';
    else if (seen.has(size)) variantErrors[index] = 'Talla repetida';
    else if (!/^\d+$/.test(variant.stock.trim()) || Number(variant.stock) > 9999) {
      variantErrors[index] = 'El stock debe ser un número entero entre 0 y 9999';
    }
    seen.add(size);
  });

  return { errors, variantErrors };
}

// Convierte los errores del servidor ("priceCents", "variants.0.stock"...) a los del formulario.
function mapServerErrors(apiError) {
  const errors = {};
  const variantErrors = {};
  for (const [field, message] of Object.entries(fieldErrorsFromApi(apiError))) {
    const variantMatch = field.match(/^variants\.(\d+)\./);
    if (variantMatch) variantErrors[variantMatch[1]] = message;
    else if (field === 'priceCents') errors.price = message;
    else errors[field] = message;
  }
  return { errors, variantErrors };
}

export default function ProductForm({ product, categories, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => initialValues(product));
  const [errors, setErrors] = useState({});
  const [variantErrors, setVariantErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
  };

  const updateVariant = (key, field, value) =>
    setValues((previous) => ({
      ...previous,
      variants: previous.variants.map((v) => (v.key === key ? { ...v, [field]: value } : v)),
    }));

  const addVariants = (sizes) =>
    setValues((previous) => {
      const existing = new Set(previous.variants.map((v) => v.size.trim()));
      // Si solo hay una fila vacía de partida, se sustituye en lugar de dejarla colgando.
      const base = previous.variants.filter((v) => v.size.trim() !== '');
      const added = sizes.filter((s) => !existing.has(s)).map((s) => ({ key: newKey(), size: s, stock: '0' }));
      return { ...previous, variants: [...base, ...added].length ? [...base, ...added] : previous.variants };
    });

  const addEmptyVariant = () =>
    setValues((previous) => ({ ...previous, variants: [...previous.variants, { key: newKey(), size: '', stock: '0' }] }));

  const removeVariant = (key) =>
    setValues((previous) => ({ ...previous, variants: previous.variants.filter((v) => v.key !== key) }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const found = validate(values);
    setErrors(found.errors);
    setVariantErrors(found.variantErrors);
    if (Object.keys(found.errors).length > 0 || Object.keys(found.variantErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description.trim(),
        priceCents: parsePrice(values.price),
        categoryId: Number(values.categoryId),
        color: values.color.trim() || null,
        image: values.image.trim() || null,
        isActive: values.isActive,
        variants: values.variants.map((v) => ({ size: v.size.trim(), stock: Number(v.stock) })),
      });
    } catch (error) {
      const mapped = mapServerErrors(error);
      setErrors(mapped.errors);
      setVariantErrors(mapped.variantErrors);
      setServerError(error.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {serverError && (
        <p role="alert" className="rounded-md bg-flamenco/10 p-3 text-sm font-bold text-flamenco">
          {serverError}
        </p>
      )}

      <section className="space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
        <h2 className="text-xl font-bold text-granate">Datos del producto</h2>
        <Input label="Nombre" name="name" value={values.name} onChange={handleChange} error={errors.name} />
        <Textarea label="Descripción" name="description" value={values.description} onChange={handleChange} error={errors.description} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Precio (€)"
            name="price"
            inputMode="decimal"
            placeholder="189,00"
            value={values.price}
            onChange={handleChange}
            error={errors.price}
          />
          <Select label="Categoría" name="categoryId" value={values.categoryId} onChange={handleChange} error={errors.categoryId}>
            <option value="">Elige una categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
          <Input label="Color (opcional)" name="color" value={values.color} onChange={handleChange} error={errors.color} />
        </div>
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" name="isActive" checked={values.isActive} onChange={handleChange} className="h-5 w-5 accent-flamenco" />
          Visible en la tienda
        </label>
      </section>

      <section className="space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
        <h2 className="text-xl font-bold text-granate">Imagen</h2>
        <div className="flex flex-wrap items-start gap-4">
          <ProductImage src={values.image.trim() || null} alt="Vista previa" className="h-32 w-24 rounded object-cover" />
          <Input
            className="min-w-[16rem] flex-1"
            label="Ruta de la imagen"
            name="image"
            placeholder="/images/products/traje-triana.jpg"
            hint="Archivo dentro de client/public/images/products/ o una URL http(s)"
            value={values.image}
            onChange={handleChange}
            error={errors.image}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
        <h2 className="text-xl font-bold text-granate">Tallas y stock</h2>
        {errors.variants && (
          <p role="alert" className="text-sm font-bold text-flamenco">
            {errors.variants}
          </p>
        )}

        <datalist id="tallas-habituales">
          {SIZES.map((size) => (
            <option key={size} value={size} />
          ))}
        </datalist>

        <ul className="space-y-3">
          {values.variants.map((variant, index) => (
            <li key={variant.key} className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <Input
                label="Talla"
                list="tallas-habituales"
                value={variant.size}
                onChange={(e) => updateVariant(variant.key, 'size', e.target.value)}
                error={variantErrors[index]}
              />
              <Input
                label="Stock"
                inputMode="numeric"
                value={variant.stock}
                onChange={(e) => updateVariant(variant.key, 'stock', e.target.value)}
              />
              <Button
                variant="ghost"
                className="text-flamenco sm:mt-7"
                aria-label={`Quitar la talla ${variant.size || index + 1}`}
                disabled={values.variants.length === 1}
                onClick={() => removeVariant(variant.key)}
              >
                Quitar
              </Button>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={addEmptyVariant}>
            Añadir talla
          </Button>
          <Button variant="ghost" onClick={() => addVariants(['34', '36', '38', '40', '42', '44'])}>
            Tallas 34–44
          </Button>
          <Button variant="ghost" onClick={() => addVariants(['Única'])}>
            Talla única
          </Button>
        </div>
        <p className="text-xs text-tinta/60">
          Si quitas una talla que ya aparece en pedidos, se conserva con stock 0 para no perder el histórico.
        </p>
      </section>

      <Button type="submit" loading={submitting} className="px-10">
        {submitLabel}
      </Button>
    </form>
  );
}
