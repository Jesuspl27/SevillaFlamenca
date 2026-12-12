// Campo de formulario controlado con etiqueta, ayuda y mensaje de error accesibles.
import { useId } from 'react';

export default function Input({ label, error, hint, className = '', ...props }) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-bold text-tinta">
        {label}
      </label>
      <input
        id={id}
        className={`w-full rounded-md border-2 bg-white px-3 py-2 text-tinta placeholder:text-tinta/40 ${
          error ? 'border-flamenco' : 'border-tinta/20 focus:border-oro'
        }`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={[error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-tinta/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-bold text-flamenco" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
