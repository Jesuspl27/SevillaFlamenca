// Desplegable con etiqueta y error accesibles. Las <option> se pasan como children.
import { useId } from 'react';

export default function Select({ label, error, className = '', children, ...props }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-bold text-tinta">
        {label}
      </label>
      <select
        id={id}
        className={`w-full rounded-md border-2 bg-white px-3 py-2 text-tinta ${error ? 'border-flamenco' : 'border-tinta/20 focus:border-oro'}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="mt-1 text-sm font-bold text-flamenco" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
