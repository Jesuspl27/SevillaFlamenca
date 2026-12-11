// Checkout simulado (RF9). El cliente solo envía QUÉ compra (variantId + cantidad) y la dirección.
// Precios, stock, envío y total los calcula el servidor dentro de una transacción.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button, { buttonClasses } from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { useCartPreview } from '../hooks/useCartPreview.js';
import * as orderService from '../services/order.service.js';
import { COUNTRIES } from '../utils/constants.js';
import { formatPrice } from '../utils/formatPrice.js';
import { fieldErrorsFromApi, onlyErrors, validateName, validatePhone } from '../utils/validators.js';

const POSTAL_RULES = {
  ES: { regex: /^\d{5}$/, message: 'Debe tener 5 dígitos (ej. 41001)' },
  PT: { regex: /^\d{4}-\d{3}$/, message: 'Formato 0000-000 (ej. 1000-001)' },
};

function validateForm(form) {
  const rule = POSTAL_RULES[form.country];
  return onlyErrors({
    name: validateName(form.name),
    address: form.address.trim().length < 5 ? 'Escribe tu dirección completa' : '',
    city: form.city.trim().length < 2 ? 'La ciudad es obligatoria' : '',
    postalCode: rule.regex.test(form.postalCode.trim()) ? '' : rule.message,
    phone: validatePhone(form.phone),
  });
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const { clear } = useCart();
  const navigate = useNavigate();
  const { items, preview, loading, error, reload } = useCartPreview();

  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone ?? '',
    address: '',
    city: '',
    postalCode: '',
    country: 'ES',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '', ...(name === 'country' ? { postalCode: '' } : {}) }));
  };

  if (items.length === 0 && !submitting) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <EmptyState
          title="No hay nada que comprar"
          text="Tu carrito está vacío."
          action={
            <Link to="/tienda" className={buttonClasses('primary')}>
              Ir a la tienda
            </Link>
          }
        />
      </div>
    );
  }

  if (loading && !preview) return <Spinner label="Comprobando tu carrito..." />;
  if (error) return <ErrorMessage message={error.message} onRetry={reload} />;
  if (!preview) return null;

  const hasProblems = preview.items.some((line) => !line.available);
  const shippingCents = preview.shippingByCountry[form.country];
  const totalCents = preview.subtotalCents + shippingCents;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const found = validateForm(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const order = await orderService.create({
        items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
        shipping: {
          name: form.name.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country,
          phone: form.phone.trim(),
        },
      });
      clear();
      navigate(`/pedido/confirmado/${order.id}`, { replace: true });
    } catch (err) {
      // Los errores de campo vienen como "shipping.postalCode": se quita el prefijo.
      const apiErrors = fieldErrorsFromApi(err);
      setErrors(Object.fromEntries(Object.entries(apiErrors).map(([key, msg]) => [key.replace('shipping.', ''), msg])));
      setServerError(err.message);
      // Si el problema es de stock, se refresca el carrito para mostrar qué ha cambiado.
      if (err.status === 409) reload();
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-granate">Finalizar compra</h1>

      {hasProblems && (
        <div role="alert" className="mb-6 rounded-lg border-2 border-flamenco bg-white p-4">
          <p className="font-bold text-flamenco">Hay productos de tu carrito que ya no están disponibles en la cantidad elegida.</p>
          <Link to="/carrito" className="mt-2 inline-block font-bold underline">
            Revisar el carrito
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
          <h2 className="text-xl font-bold text-granate">Datos de envío</h2>
          {serverError && (
            <p role="alert" className="rounded-md bg-flamenco/10 p-3 text-sm font-bold text-flamenco">
              {serverError}
            </p>
          )}
          <Input label="Nombre y apellidos" name="name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} />
          <Input label="Dirección" name="address" autoComplete="street-address" value={form.address} onChange={handleChange} error={errors.address} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Ciudad" name="city" autoComplete="address-level2" value={form.city} onChange={handleChange} error={errors.city} />
            <Input
              label="Código postal"
              name="postalCode"
              autoComplete="postal-code"
              value={form.postalCode}
              onChange={handleChange}
              error={errors.postalCode}
              hint={form.country === 'ES' ? '5 dígitos' : 'Formato 0000-000'}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="País" name="country" value={form.country} onChange={handleChange}>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </Select>
            <Input label="Teléfono (opcional)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} error={errors.phone} />
          </div>
          <p className="rounded-md bg-oro/20 p-3 text-sm">Compra simulada: no se realiza ningún cobro real.</p>
          <Button type="submit" loading={submitting} disabled={hasProblems} className="w-full">
            Confirmar pedido · {formatPrice(totalCents)}
          </Button>
        </form>

        <aside aria-label="Resumen del pedido" className="h-fit rounded-lg border-2 border-oro/60 bg-white p-5">
          <h2 className="text-xl font-bold text-granate">Tu pedido</h2>
          <ul className="mt-3 divide-y divide-tinta/10 text-sm">
            {preview.items
              .filter((line) => line.available)
              .map((line) => (
                <li key={line.variantId} className="flex justify-between gap-2 py-2">
                  <span>
                    {line.quantity} × {line.name} <span className="text-tinta/60">(talla {line.size})</span>
                  </span>
                  <span className="font-bold">{formatPrice(line.lineTotalCents)}</span>
                </li>
              ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-tinta/10 pt-3 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(preview.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Envío</dt>
              <dd>{formatPrice(shippingCents)}</dd>
            </div>
            <div className="flex justify-between pt-1 text-lg font-bold text-granate">
              <dt>Total</dt>
              <dd>{formatPrice(totalCents)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
