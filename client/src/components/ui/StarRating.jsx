// Estrellas. Dos modos:
//  - Solo lectura (sin onChange): muestra una media, con el número de reseñas opcional.
//  - Interactivo (con onChange): el usuario elige de 1 a 5, también con teclado.
const STARS = [1, 2, 3, 4, 5];

export default function StarRating({ value = 0, onChange, count, className = '' }) {
  if (!onChange) {
    const rounded = Math.round(value ?? 0);
    const label = value ? `Valoración: ${value} de 5` : 'Sin valoraciones todavía';
    return (
      <span className={`inline-flex items-center gap-1 ${className}`}>
        <span role="img" aria-label={label} className="text-lg leading-none tracking-tight">
          {STARS.map((n) => (
            <span key={n} className={n <= rounded ? 'text-oro' : 'text-tinta/20'} aria-hidden="true">
              ★
            </span>
          ))}
        </span>
        {count !== undefined && <span className="text-xs text-tinta/60">({count})</span>}
      </span>
    );
  }

  return (
    <div role="radiogroup" aria-label="Valoración" className={`inline-flex gap-1 ${className}`}>
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
          onClick={() => onChange(n)}
          className={`text-3xl leading-none transition-colors ${n <= value ? 'text-oro' : 'text-tinta/20 hover:text-oro/60'}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
