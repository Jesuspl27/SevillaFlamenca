// Registro de comprador (RF1). El servidor siempre crea cuentas de tipo comprador.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { fieldErrorsFromApi, onlyErrors, validateEmail, validateName, validatePassword } from '../utils/validators.js';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const found = onlyErrors({
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: form.confirm !== form.password ? 'Las contraseñas no coinciden' : '',
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/', { replace: true });
    } catch (error) {
      setErrors(fieldErrorsFromApi(error));
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-center text-3xl font-bold text-granate">Crear cuenta</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
        {serverError && (
          <p role="alert" className="rounded-md bg-flamenco/10 p-3 text-sm font-bold text-flamenco">
            {serverError}
          </p>
        )}
        <Input label="Nombre" name="name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="Mínimo 8 caracteres, con letras y números"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Input
          label="Repite la contraseña"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={handleChange}
          error={errors.confirm}
        />
        <Button type="submit" loading={submitting} className="w-full">
          Registrarme
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-bold text-flamenco underline">
          Entra aquí
        </Link>
      </p>
    </div>
  );
}
