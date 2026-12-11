// Validaciones de formularios en el cliente. Cada función devuelve un mensaje de error
// o una cadena vacía si todo está bien.
// Ojo: esto SOLO mejora la experiencia. El servidor vuelve a validar siempre.

export const validateName = (value) => {
  const v = value.trim();
  if (!v) return 'El nombre es obligatorio';
  if (v.length < 2) return 'El nombre debe tener al menos 2 caracteres';
  return '';
};

export const validateEmail = (value) => {
  const v = value.trim();
  if (!v) return 'El email es obligatorio';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'El email no es válido';
  return '';
};

export const validatePassword = (value) => {
  if (!value) return 'La contraseña es obligatoria';
  if (value.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
  if (!/[A-Za-z]/.test(value)) return 'Debe incluir al menos una letra';
  if (!/\d/.test(value)) return 'Debe incluir al menos un número';
  return '';
};

// Teléfono opcional: vacío es válido.
export const validatePhone = (value) => {
  const v = value.trim();
  if (v && !/^[0-9+\s]{9,15}$/.test(v)) return 'El teléfono no es válido';
  return '';
};

// Recibe un objeto { campo: mensaje } y se queda solo con los campos que tienen error.
export const onlyErrors = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

// Convierte los "details" de un error de la API en { campo: mensaje } para pintarlos
// junto a cada campo del formulario.
export function fieldErrorsFromApi(error) {
  const result = {};
  if (Array.isArray(error?.details)) {
    for (const detail of error.details) {
      if (detail.field && !result[detail.field]) result[detail.field] = detail.message;
    }
  }
  return result;
}
