// Mensaje de error con botón opcional para reintentar la carga.
import Button from './Button.jsx';

export default function ErrorMessage({ message = 'Ha ocurrido un error', onRetry }) {
  return (
    <div role="alert" className="mx-auto my-8 max-w-lg rounded-lg border-2 border-flamenco bg-white p-6 text-center">
      <p className="font-bold text-flamenco">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
