// Selector de talla. Las tallas sin stock aparecen tachadas y deshabilitadas.
export default function SizeSelector({ variants, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-tinta">Talla</legend>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const soldOut = variant.stock === 0;
          const selected = value === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              disabled={soldOut}
              aria-pressed={selected}
              aria-label={soldOut ? `Talla ${variant.size}, agotada` : `Talla ${variant.size}`}
              onClick={() => onChange(variant.id)}
              className={`min-w-[3rem] rounded-md border-2 px-3 py-2 text-sm font-bold transition-colors ${
                selected
                  ? 'border-flamenco bg-flamenco text-crema'
                  : 'border-tinta/30 bg-white hover:border-oro disabled:cursor-not-allowed disabled:text-tinta/30 disabled:line-through disabled:hover:border-tinta/30'
              }`}
            >
              {variant.size}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
