// Paginación: anterior, siguiente y una ventana de hasta 5 números alrededor de la página actual.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const itemClass = (active) =>
    `min-w-[2.5rem] rounded-md border-2 px-3 py-2 text-sm font-bold transition-colors ${
      active ? 'border-flamenco bg-flamenco text-crema' : 'border-tinta/20 bg-white hover:border-oro'
    }`;

  return (
    <nav aria-label="Paginación" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={`${itemClass(false)} disabled:opacity-40`} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={itemClass(p === page)}
          aria-current={p === page ? 'page' : undefined}
          aria-label={`Página ${p}`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        className={`${itemClass(false)} disabled:opacity-40`}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}
