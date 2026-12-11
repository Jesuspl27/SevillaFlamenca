// Indicador de carga accesible: los lectores de pantalla leen el texto oculto.
export default function Spinner({ label = 'Cargando...' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-granate">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-flamenco border-t-transparent" aria-hidden="true" />
      <span className="text-sm font-bold">{label}</span>
    </div>
  );
}
