// Perfil del usuario (RF4): editar nombre y teléfono, y cambiar la contraseña.
import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { useAuth } from '../hooks/useAuth.js';
import * as userService from '../services/user.service.js';
import { fieldErrorsFromApi, onlyErrors, validateName, validatePassword, validatePhone } from '../utils/validators.js';

function ProfileForm() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage({ type: '', text: '' });

    const found = onlyErrors({ name: validateName(form.name), phone: validatePhone(form.phone) });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const updated = await userService.updateMe({ name: form.name.trim(), phone: form.phone.trim() });
      updateUser(updated); // refresca el nombre que se ve en la cabecera
      setMessage({ type: 'ok', text: 'Datos actualizados correctamente.' });
    } catch (error) {
      setErrors(fieldErrorsFromApi(error));
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
      <h2 className="text-xl font-bold text-granate">Mis datos</h2>
      {message.text && (
        <p role={message.type === 'error' ? 'alert' : 'status'} className={`text-sm font-bold ${message.type === 'error' ? 'text-flamenco' : 'text-green-700'}`}>
          {message.text}
        </p>
      )}
      <div>
        <p className="mb-1 text-sm font-bold">Email</p>
        <p className="rounded-md bg-tinta/5 px-3 py-2 text-tinta/70">{user.email}</p>
      </div>
      <Input label="Nombre" name="name" value={form.name} onChange={handleChange} error={errors.name} />
      <Input label="Teléfono (opcional)" name="phone" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} />
      <Button type="submit" loading={submitting}>
        Guardar cambios
      </Button>
    </form>
  );
}

function PasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage({ type: '', text: '' });

    const found = onlyErrors({
      currentPassword: form.currentPassword ? '' : 'Escribe tu contraseña actual',
      newPassword: validatePassword(form.newPassword),
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await userService.changePassword(form);
      setForm({ currentPassword: '', newPassword: '' });
      setMessage({ type: 'ok', text: 'Contraseña cambiada correctamente.' });
    } catch (error) {
      setErrors(fieldErrorsFromApi(error));
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-lg border-2 border-oro/60 bg-white p-6">
      <h2 className="text-xl font-bold text-granate">Cambiar contraseña</h2>
      {message.text && (
        <p role={message.type === 'error' ? 'alert' : 'status'} className={`text-sm font-bold ${message.type === 'error' ? 'text-flamenco' : 'text-green-700'}`}>
          {message.text}
        </p>
      )}
      <Input
        label="Contraseña actual"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={handleChange}
        error={errors.currentPassword}
      />
      <Input
        label="Contraseña nueva"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        hint="Mínimo 8 caracteres, con letras y números"
        value={form.newPassword}
        onChange={handleChange}
        error={errors.newPassword}
      />
      <Button type="submit" loading={submitting}>
        Cambiar contraseña
      </Button>
    </form>
  );
}

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold text-granate">Mi perfil</h1>
      <ProfileForm />
      <PasswordForm />
    </div>
  );
}
