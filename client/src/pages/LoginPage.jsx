// Inicio de sesión (RF1). Formulario controlado con validación y errores claros.
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { ROLES } from '../utils/constants.js';
import { fieldErrorsFromApi, onlyErrors, validateEmail } from '../utils/validators.js';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Si ya hay sesión no tiene sentido ver el login.
  if (user) return <Navigate to="/" replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const found = onlyErrors({
      email: validateEmail(form.email),
      password: form.password ? '' : 'La contraseña es obligatoria',
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const loggedUser = await login({ email: form.email.trim(), password: form.password });
      // Vuelve a la página que quería visitar; si no, el vendedor va a su panel y el comprador a la tienda.
      const fallback = loggedUser.role === ROLES.SELLER ? '/vendedor/productos' : '/';
      navigate(location.state?.from?.pathname ?? fallback, { replace: true });
    } catch (error) {
      setErrors(fieldErrorsFromApi(error));
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-center text-3xl font-bold text-granate">Entrar</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
        {serverError && (
          <p role="alert" className="rounded-md bg-flamenco/10 p-3 text-sm font-bold text-flamenco">
            {serverError}
          </p>
        )}
        <Input label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" loading={submitting} className="w-full">
          Entrar
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="font-bold text-flamenco underline">
          Regístrate
        </Link>
      </p>
    </div>
  );
}
